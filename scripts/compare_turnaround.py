#!/usr/bin/env python3
"""Register fixed orthographic renders against the corresponding turnaround views."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

try:
    import cv2
except ImportError:
    cv2 = None


RENDER_NAMES = {
    "front": ("01_front.png", "front.png"),
    "side": ("02_side.png", "side.png"),
    "back": ("03_back.png", "back.png"),
}
for angle in ("front45", "back45", "front45_r", "side_r", "back45_r"):
    RENDER_NAMES[angle] = (f"{angle}.png",)


def image_and_mask(path: Path, threshold: int) -> tuple[np.ndarray, np.ndarray, str]:
    rgba = np.asarray(Image.open(path).convert("RGBA"))
    rgb = rgba[:, :, :3]
    alpha = rgba[:, :, 3]
    if np.max(alpha) <= 8:
        raise ValueError(f"No visible subject in {path}")
    if np.min(alpha) < 250:
        mask = alpha > 8
        mode = "alpha"
    else:
        border = np.concatenate((rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]), axis=0)
        background = np.median(border, axis=0)
        foreground = np.max(np.abs(rgb.astype(np.int16) - background), axis=2) >= threshold
        if np.any(foreground[0]) or np.any(foreground[-1]) or np.any(foreground[:, (0, -1)]):
            raise ValueError(f"Non-uniform border or clipped subject in {path}. Use a padded, transparent character-only PNG.")
        if cv2 is None:
            mask = foreground
            mode = "background-threshold-fallback"
        else:
            free_space = np.logical_not(foreground).astype(np.uint8)
            _, labels = cv2.connectedComponents(free_space, connectivity=8)
            edge_labels = np.unique(
                np.concatenate((labels[0], labels[-1], labels[:, 0], labels[:, -1]))
            )
            # Label zero includes every foreground pixel, even if one touches the border.
            background_mask = np.isin(labels, edge_labels[edge_labels != 0])
            mask = np.logical_not(background_mask)
            mode = "border-connected-background"
    ys, xs = np.where(mask)
    if not len(xs):
        raise ValueError(f"No foreground found in {path}; check background or threshold")
    bounds = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
    if bounds[0] == 0 or bounds[1] == 0 or bounds[2] == rgb.shape[1] or bounds[3] == rgb.shape[0]:
        raise ValueError(f"Subject touches image edge in {path}. Reframe with padding.")
    return rgb, mask, mode


def register(
    rgb: np.ndarray, mask: np.ndarray, canvas: int, margin: float
) -> tuple[Image.Image, np.ndarray, tuple[int, int, int, int], dict[str, float]]:
    ys, xs = np.where(mask)
    bounds = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
    x0, y0, x1, y1 = bounds
    crop_rgb = Image.fromarray(rgb[y0:y1, x0:x1])
    crop_mask = Image.fromarray((mask[y0:y1, x0:x1] * 255).astype(np.uint8))
    width, height = x1 - x0, y1 - y0
    max_height = round(canvas * (1 - 2 * margin))
    max_width = round(canvas * (1 - 2 * margin))
    scale = min(max_height / height, max_width / width)
    new_size = (max(1, round(width * scale)), max(1, round(height * scale)))
    crop_rgb = crop_rgb.resize(new_size, Image.Resampling.LANCZOS)
    crop_mask = crop_mask.resize(new_size, Image.Resampling.NEAREST)
    x = (canvas - new_size[0]) // 2
    y = round(canvas * margin)

    rgba = Image.new("RGBA", (canvas, canvas), (255, 255, 255, 0))
    layer = crop_rgb.convert("RGBA")
    layer.putalpha(crop_mask)
    rgba.alpha_composite(layer, (x, y))
    registered_mask = np.zeros((canvas, canvas), dtype=bool)
    registered_mask[y : y + new_size[1], x : x + new_size[0]] = np.asarray(crop_mask) > 0
    info = {
        "scale": float(scale),
        "registered_x": x,
        "registered_y": y,
        "registered_width": new_size[0],
        "registered_height": new_size[1],
    }
    return rgba, registered_mask, bounds, info


def boundary_error(reference: np.ndarray, render: np.ndarray) -> dict[str, float] | None:
    if cv2 is None:
        return None
    kernel = np.ones((3, 3), dtype=np.uint8)
    ref_u8, render_u8 = reference.astype(np.uint8), render.astype(np.uint8)
    ref_edge = np.logical_and(reference, cv2.erode(ref_u8, kernel) == 0)
    render_edge = np.logical_and(render, cv2.erode(render_u8, kernel) == 0)
    if not ref_edge.any() or not render_edge.any():
        return None
    to_ref = cv2.distanceTransform((~ref_edge).astype(np.uint8), cv2.DIST_L2, 3)
    to_render = cv2.distanceTransform((~render_edge).astype(np.uint8), cv2.DIST_L2, 3)
    distances = np.concatenate((to_render[ref_edge], to_ref[render_edge]))
    character_height = max(int(reference.any(axis=1).sum()), 1)
    return {
        "mean_pct_character_height": float(np.mean(distances) / character_height * 100),
        "p95_pct_character_height": float(np.percentile(distances, 95) / character_height * 100),
    }


def landmark_metrics(
    view_data: dict, ref_bounds: tuple[int, int, int, int], model_bounds: tuple[int, int, int, int]
) -> list[dict]:
    ref_points = view_data.get("reference", {})
    model_points = view_data.get("render", {})
    if view_data and (not ref_points or ref_points.keys() != model_points.keys()):
        raise ValueError("Landmarks must have matching, nonempty reference and render names")
    output = []
    for name in sorted(set(ref_points) & set(model_points)):
        rx, ry = map(float, ref_points[name])
        mx, my = map(float, model_points[name])
        if not np.isfinite([rx, ry, mx, my]).all():
            raise ValueError(f"Non-finite landmark: {name}")
        rbw = ref_bounds[3] - ref_bounds[1]
        mbw = model_bounds[3] - model_bounds[1]
        rnorm = ((rx - (ref_bounds[0] + ref_bounds[2]) / 2) / rbw, (ry - ref_bounds[1]) / rbw)
        mnorm = ((mx - (model_bounds[0] + model_bounds[2]) / 2) / mbw, (my - model_bounds[1]) / mbw)
        dx, dy = mnorm[0] - rnorm[0], mnorm[1] - rnorm[1]
        output.append(
            {
                "name": name,
                "dx_pct_character_height": dx * 100,
                "dy_pct_character_height": dy * 100,
                "error_pct_character_height": float((dx * dx + dy * dy) ** 0.5 * 100),
            }
        )
    return output


def find_render(render_dir: Path, view: str) -> Path:
    for name in RENDER_NAMES[view]:
        path = render_dir / name
        if path.is_file():
            return path
    expected = ", ".join(RENDER_NAMES[view])
    raise FileNotFoundError(f"Missing {view} render in {render_dir}; expected one of: {expected}")


def compare_view(
    view: str,
    reference_path: Path,
    render_path: Path,
    output_dir: Path,
    canvas: int,
    margin: float,
    threshold: int,
    landmark_data: dict | None,
) -> dict:
    ref_rgb, ref_mask, ref_mode = image_and_mask(reference_path, threshold)
    model_rgb, model_mask, model_mode = image_and_mask(render_path, threshold)
    ref_rgba, ref_registered, ref_bounds, ref_info = register(ref_rgb, ref_mask, canvas, margin)
    model_rgba, model_registered, model_bounds, model_info = register(model_rgb, model_mask, canvas, margin)

    intersection = int(np.logical_and(ref_registered, model_registered).sum())
    union = int(np.logical_or(ref_registered, model_registered).sum())
    iou = intersection / union if union else 0.0
    ref_height, model_height = ref_bounds[3] - ref_bounds[1], model_bounds[3] - model_bounds[1]
    ref_width, model_width = ref_bounds[2] - ref_bounds[0], model_bounds[2] - model_bounds[0]
    contour = boundary_error(ref_registered, model_registered)

    color = np.full((canvas, canvas, 3), 255, dtype=np.uint8)
    overlap = np.logical_and(ref_registered, model_registered)
    color[np.logical_and(ref_registered, ~model_registered)] = (40, 166, 206)
    color[np.logical_and(model_registered, ~ref_registered)] = (239, 126, 69)
    color[overlap] = (66, 74, 82)

    ref_panel = Image.new("RGB", (canvas, canvas), "white")
    render_panel = Image.new("RGB", (canvas, canvas), "white")
    ref_panel.paste(ref_rgba, mask=ref_rgba.getchannel("A"))
    render_panel.paste(model_rgba, mask=model_rgba.getchannel("A"))
    overlay_panel = Image.fromarray(color)
    font = ImageFont.load_default()
    sheet = Image.new("RGB", (canvas * 3, canvas + 32), "white")
    draw = ImageDraw.Draw(sheet)
    for index, (label, panel) in enumerate(
        (("Reference", ref_panel), ("Render", render_panel), ("Silhouette: cyan=reference, orange=render", overlay_panel))
    ):
        x = index * canvas
        draw.text((x + 10, 8), label, font=font, fill=(25, 25, 25))
        sheet.paste(panel, (x, 32))
    sheet.save(output_dir / f"{view}_comparison.png")

    # Interior contours matter even when the silhouette is unchanged.
    blend = Image.blend(ref_panel, render_panel, 0.5)
    blend.save(output_dir / f"{view}_overlay.png")

    head_end_28 = min(
        ref_info["registered_y"] + round(ref_info["registered_height"] * 0.28),
        model_info["registered_y"] + round(model_info["registered_height"] * 0.28),
    )
    head_end_18 = min(
        ref_info["registered_y"] + round(ref_info["registered_height"] * 0.18),
        model_info["registered_y"] + round(model_info["registered_height"] * 0.18),
    )
    head_top = min(ref_info["registered_y"], model_info["registered_y"])
    head_rows = slice(head_top, head_end_28)
    head_cols = np.logical_or(ref_registered[head_rows], model_registered[head_rows]).any(axis=0)
    head_xs = np.where(head_cols)[0]
    head_edge_f1 = None
    head_boundary = None

    ref_head_18 = ref_registered.copy()
    model_head_18 = model_registered.copy()
    ref_head_18[:head_top, :] = False
    model_head_18[:head_top, :] = False
    ref_head_18[min(head_end_18, canvas) :, :] = False
    model_head_18[min(head_end_18, canvas) :, :] = False
    head18_union = int(np.logical_or(ref_head_18, model_head_18).sum())
    head18_iou = int(np.logical_and(ref_head_18, model_head_18).sum()) / head18_union if head18_union else 0.0
    head_boundary = boundary_error(ref_head_18, model_head_18)

    if len(head_xs):
        pad = max(8, round(canvas * 0.015))
        left = max(0, int(head_xs.min()) - pad)
        right = min(canvas, int(head_xs.max()) + 1 + pad)
        top = head_rows.start
        head_box = (left, top, right, head_end_28)
        crop_width, crop_height = right - left, head_end_28 - top
        scale_up = min(3.0, canvas / max(crop_width, crop_height))
        head_size = (max(1, round(crop_width * scale_up)), max(1, round(crop_height * scale_up)))

        ref_head_crop = ref_panel.crop(head_box)
        render_head_crop = render_panel.crop(head_box)
        head_overlay_crop = Image.blend(ref_head_crop, render_head_crop, 0.5)
        head_overlay_crop.save(output_dir / f"{view}_head_overlay.png")

        # Measure interior anime lineart alignment inside the true head region (top 18%).
        head18_end_local = max(1, head_end_18 - top)
        ref_gray = np.asarray(ref_head_crop.convert("L"))[:head18_end_local]
        ren_gray = np.asarray(render_head_crop.convert("L"))[:head18_end_local]
        h_mask = np.logical_or(ref_head_18[top:head_end_18, left:right], model_head_18[top:head_end_18, left:right])
        if cv2 is not None and h_mask.any():
            ref_edges = cv2.Canny(ref_gray, 55, 140) > 0
            ren_edges = cv2.Canny(ren_gray, 55, 140) > 0
            ref_edges &= h_mask
            ren_edges &= h_mask
            dilate_k = np.ones((3, 3), dtype=np.uint8)
            ref_dil = cv2.dilate(ref_edges.astype(np.uint8), dilate_k) > 0
            ren_dil = cv2.dilate(ren_edges.astype(np.uint8), dilate_k) > 0
            tp_ref = int(np.logical_and(ref_edges, ren_dil).sum())
            tp_ren = int(np.logical_and(ren_edges, ref_dil).sum())
            prec = tp_ren / max(int(ren_edges.sum()), 1)
            rec = tp_ref / max(int(ref_edges.sum()), 1)
            head_edge_f1 = (2 * prec * rec / (prec + rec)) if (prec + rec) > 0 else 0.0

        head_panels = (
            ref_head_crop.resize(head_size, Image.Resampling.LANCZOS),
            render_head_crop.resize(head_size, Image.Resampling.LANCZOS),
            head_overlay_crop.resize(head_size, Image.Resampling.LANCZOS),
            Image.fromarray(color[top:head_end_28, left:right]).resize(head_size, Image.Resampling.NEAREST),
        )
        head_sheet = Image.new("RGB", (head_size[0] * 4, head_size[1] + 32), "white")
        head_draw = ImageDraw.Draw(head_sheet)
        for index, (label, panel) in enumerate(
            (
                ("Reference head", head_panels[0]),
                ("Render head", head_panels[1]),
                ("50% Ghost Overlay", head_panels[2]),
                ("Silhouette difference", head_panels[3]),
            )
        ):
            x = index * head_size[0]
            head_draw.text((x + 10, 8), label, font=font, fill=(25, 25, 25))
            head_sheet.paste(panel, (x, 32))
        head_sheet.save(output_dir / f"{view}_head_comparison.png")

    ref_head = ref_registered.copy()
    model_head = model_registered.copy()
    ref_head[:head_top, :] = False
    model_head[:head_top, :] = False
    head_bottom = min(head_end_28, canvas)
    ref_head[head_bottom:, :] = False
    model_head[head_bottom:, :] = False
    head_union = int(np.logical_or(ref_head, model_head).sum())
    head_iou = int(np.logical_and(ref_head, model_head).sum()) / head_union if head_union else 0.0

    landmarks = landmark_metrics(landmark_data or {}, ref_bounds, model_bounds)
    report = {
        "reference": str(reference_path),
        "render": str(render_path),
        "mask_modes": {"reference": ref_mode, "render": model_mode},
        "source_dimensions": {
            "reference": list(Image.open(reference_path).size),
            "render": list(Image.open(render_path).size),
        },
        "foreground_bounds_xyxy": {"reference": list(ref_bounds), "render": list(model_bounds)},
        "raw_scale_and_shape": {
            "render_to_reference_height_ratio": model_height / ref_height,
            "render_to_reference_width_ratio": model_width / ref_width,
            "render_to_reference_width_per_height_ratio": (model_width / model_height) / (ref_width / ref_height),
        },
        "registered_silhouette": {
            "intersection_over_union": iou,
            "mismatch_area_pct": (1 - iou) * 100,
            "head_top_18pct_intersection_over_union": head18_iou,
            "head_top_28pct_intersection_over_union": head_iou,
            "head_interior_lineart_f1": head_edge_f1,
            "head_boundary_error": head_boundary,
            "boundary_error": contour,
            "reference_registration": ref_info,
            "render_registration": model_info,
        },
        "landmarks": landmarks,
        "landmark_pair_count": len(landmarks),
    }
    return report


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--reference-dir", type=Path, required=True, help="Folder containing front.png, side.png, back.png")
    parser.add_argument("--render-dir", type=Path, required=True, help="Folder containing 01_front.png, 02_side.png, 03_back.png (or front/side/back.png)")
    parser.add_argument("--output-dir", type=Path, required=True, help="New or empty folder for comparison images and reports")
    parser.add_argument("--views", default="front,side,back", help="Comma-separated views: " + ",".join(RENDER_NAMES))
    parser.add_argument("--landmarks", type=Path, help="Optional JSON with manually marked reference/render point pairs")
    parser.add_argument("--canvas", type=int, default=1024, help="Square registered image size")
    parser.add_argument("--margin", type=float, default=0.06, help="Top/bottom and side margin fraction")
    parser.add_argument("--threshold", type=int, default=22, help="RGB difference from border background for mask extraction")
    parser.add_argument("--overwrite", action="store_true", help="Allow files in output-dir to be replaced")
    args = parser.parse_args()

    views = [item.strip() for item in args.views.split(",") if item.strip()]
    if not views or len(set(views)) != len(views) or any(view not in RENDER_NAMES for view in views):
        parser.error("Specify unique --views from " + ",".join(RENDER_NAMES))
    if not 0 <= args.margin < 0.4 or args.canvas < 128 or not 1 <= args.threshold <= 255:
        parser.error("invalid canvas, margin, or threshold")
    if cv2 is None:
        print("Warning: OpenCV is unavailable; enclosed white clothing will not be filled in masks.", file=sys.stderr)

    if args.output_dir.exists() and any(args.output_dir.iterdir()) and not args.overwrite:
        parser.error(f"output directory is not empty: {args.output_dir} (choose a new iteration folder or pass --overwrite)")
    args.output_dir.mkdir(parents=True, exist_ok=True)
    landmark_data = json.loads(args.landmarks.read_text(encoding="utf-8")) if args.landmarks else {}

    reports = {}
    for view in views:
        reference_path = args.reference_dir / f"{view}.png"
        if not reference_path.is_file():
            raise FileNotFoundError(f"Missing reference: {reference_path}")
        reports[view] = compare_view(
            view,
            reference_path,
            find_render(args.render_dir, view),
            args.output_dir,
            args.canvas,
            args.margin,
            args.threshold,
            landmark_data.get(view),
        )

    result = {
        "views": reports,
        "automatic_likeness_pass": None,
        "human_review_required": True,
        "note": "Metrics diagnose differences; they do not certify character likeness or replace visual review.",
    }
    (args.output_dir / "metrics.json").write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    lines = [
        "# Turnaround comparison",
        "",
        "Metrics are diagnostic. Review each comparison image against the authoritative art; no likeness pass is inferred from these values.",
        "",
        "| View | Silhouette IoU | Head 18% IoU | Top 28% IoU | Head Lineart F1 | Mismatch area | Boundary mean (% height) | Width/height delta | Landmark pairs |",
        "|---|---:|---:|---:|---:|---:|---:|---:|---:|",
    ]
    for view, report in reports.items():
        shape = report["raw_scale_and_shape"]
        sil = report["registered_silhouette"]
        boundary = sil["boundary_error"]
        mean_error = "n/a" if boundary is None else f"{boundary['mean_pct_character_height']:.2f}%"
        edge_f1 = sil.get("head_interior_lineart_f1")
        edge_str = "n/a" if edge_f1 is None else f"{edge_f1:.3f}"
        lines.append(
            f"| {view} | {sil['intersection_over_union']:.3f} | "
            f"{sil['head_top_18pct_intersection_over_union']:.3f} | "
            f"{sil['head_top_28pct_intersection_over_union']:.3f} | "
            f"{edge_str} | "
            f"{sil['mismatch_area_pct']:.1f}% | {mean_error} | "
            f"{(shape['render_to_reference_width_per_height_ratio'] - 1) * 100:+.1f}% | {report['landmark_pair_count']} |"
        )
    for view, report in reports.items():
        if report["landmarks"]:
            lines.extend(["", f"## {view} residuals (% of height, right/down positive)", "",
                          "| Point | dx | dy | Distance |", "|---|---:|---:|---:|"])
            for point in report["landmarks"]:
                lines.append(f"| {point['name']} | {point['dx_pct_character_height']:+.3f} | "
                             f"{point['dy_pct_character_height']:+.3f} | {point['error_pct_character_height']:.3f} |")
    (args.output_dir / "report.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(args.output_dir / "report.md")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
