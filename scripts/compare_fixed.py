#!/usr/bin/env python3
"""Compare turnaround renders in the original, fixed image coordinate frame.

Unlike the legacy compare_turnaround.py helper, this script never crops,
resizes, recenters, or independently normalizes the subject before scoring.
The reference and render for each view must have identical image dimensions.
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Any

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


def load_image_and_mask(path: Path, threshold: int) -> tuple[np.ndarray, np.ndarray, str]:
    rgba = np.asarray(Image.open(path).convert("RGBA"))
    source_rgb = rgba[:, :, :3].astype(np.float32)
    alpha = rgba[:, :, 3]
    alpha_f = alpha.astype(np.float32)[:, :, None] / 255.0
    rgb = np.clip(source_rgb * alpha_f + 255.0 * (1.0 - alpha_f), 0, 255).astype(np.uint8)

    if np.max(alpha) <= 8:
        raise ValueError(f"No visible subject in {path}")
    border_alpha = np.concatenate((alpha[0], alpha[-1], alpha[:, 0], alpha[:, -1]))
    if float(np.median(border_alpha)) < 250:
        mask = alpha > 8
        mode = "alpha"
    else:
        border = np.concatenate((rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]), axis=0)
        background = np.median(border, axis=0)
        delta = np.max(np.abs(rgb.astype(np.int16) - background), axis=2)
        foreground = delta >= threshold
        if np.any(foreground[0]) or np.any(foreground[-1]) or np.any(foreground[:, (0, -1)]):
            raise ValueError(f"Subject touches image edge in {path}; add padding and rerender.")

        if cv2 is None:
            mask = foreground
            mode = "border-threshold-fallback"
        else:
            free_space = np.logical_not(foreground).astype(np.uint8)
            _, labels = cv2.connectedComponents(free_space, connectivity=8)
            edge_labels = np.unique(
                np.concatenate((labels[0], labels[-1], labels[:, 0], labels[:, -1]))
            )
            background_mask = np.isin(labels, edge_labels[edge_labels != 0])
            mask = np.logical_not(background_mask)
            mode = "border-connected-background"

    if not mask.any():
        raise ValueError(f"No foreground found in {path}; inspect the background threshold.")
    if not mask[0].any() and not mask[-1].any() and not mask[:, 0].any() and not mask[:, -1].any():
        return rgb, mask, mode
    raise ValueError(f"Subject touches image edge in {path}; add padding and rerender.")


def mask_bounds(mask: np.ndarray) -> tuple[int, int, int, int]:
    ys, xs = np.where(mask)
    if not len(xs):
        raise ValueError("Cannot measure an empty foreground mask.")
    return int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1


def boundary_metrics(reference: np.ndarray, render: np.ndarray, reference_height: int) -> dict[str, float] | None:
    if cv2 is None:
        return None
    kernel = np.ones((3, 3), dtype=np.uint8)
    ref_u8 = reference.astype(np.uint8)
    render_u8 = render.astype(np.uint8)
    ref_edge = np.logical_and(reference, cv2.erode(ref_u8, kernel) == 0)
    render_edge = np.logical_and(render, cv2.erode(render_u8, kernel) == 0)
    if not ref_edge.any() or not render_edge.any():
        return None

    to_ref = cv2.distanceTransform((~ref_edge).astype(np.uint8), cv2.DIST_L2, 3)
    to_render = cv2.distanceTransform((~render_edge).astype(np.uint8), cv2.DIST_L2, 3)
    distances = np.concatenate((to_render[ref_edge], to_ref[render_edge]))
    denom = max(reference_height, 1)
    return {
        "mean_px": float(np.mean(distances)),
        "p95_px": float(np.percentile(distances, 95)),
        "mean_pct_reference_height": float(np.mean(distances) / denom * 100),
        "p95_pct_reference_height": float(np.percentile(distances, 95) / denom * 100),
    }


def compare_masks(reference: np.ndarray, render: np.ndarray) -> dict[str, Any]:
    if reference.shape != render.shape:
        raise ValueError(
            f"Reference/render mask dimensions differ: {reference.shape[::-1]} vs {render.shape[::-1]}. "
            "Render at the exact reference resolution; do not auto-fit either image."
        )

    ref_bounds = mask_bounds(reference)
    render_bounds = mask_bounds(render)
    ref_height = ref_bounds[3] - ref_bounds[1]
    ref_width = ref_bounds[2] - ref_bounds[0]
    render_height = render_bounds[3] - render_bounds[1]
    render_width = render_bounds[2] - render_bounds[0]
    intersection = int(np.logical_and(reference, render).sum())
    union = int(np.logical_or(reference, render).sum())
    iou = intersection / union if union else 0.0

    return {
        "silhouette_iou_raw_frame": iou,
        "mismatch_area_pct_raw_frame": (1.0 - iou) * 100.0,
        "reference_bounds_xyxy": list(ref_bounds),
        "render_bounds_xyxy": list(render_bounds),
        "render_to_reference_height_ratio": render_height / max(ref_height, 1),
        "render_to_reference_width_ratio": render_width / max(ref_width, 1),
        "render_to_reference_width_per_height_ratio": (
            (render_width / max(render_height, 1)) / (ref_width / max(ref_height, 1))
        ),
        "boundary_error": boundary_metrics(reference, render, ref_height),
    }


def landmark_metrics(
    view_data: dict[str, Any], reference_height: int, width: int, height: int
) -> list[dict[str, Any]]:
    ref_points = view_data.get("reference", {})
    render_points = view_data.get("render", {})
    if not ref_points and not render_points:
        return []
    if not ref_points or ref_points.keys() != render_points.keys():
        raise ValueError("Landmarks need the same nonempty names under reference and render.")

    output = []
    for name in sorted(ref_points):
        rx, ry = map(float, ref_points[name])
        mx, my = map(float, render_points[name])
        if not np.isfinite([rx, ry, mx, my]).all():
            raise ValueError(f"Non-finite landmark: {name}")
        for x, y in ((rx, ry), (mx, my)):
            if not 0 <= x < width or not 0 <= y < height:
                raise ValueError(f"Landmark {name} lies outside the {width}x{height} image.")
        dx, dy = mx - rx, my - ry
        error = float(np.hypot(dx, dy))
        output.append(
            {
                "name": name,
                "dx_px": dx,
                "dy_px": dy,
                "error_px": error,
                "error_pct_reference_height": error / max(reference_height, 1) * 100.0,
            }
        )
    return output


def composite_white(rgb: np.ndarray, mask: np.ndarray) -> Image.Image:
    out = np.full_like(rgb, 255)
    out[mask] = rgb[mask]
    return Image.fromarray(out, mode="RGB")


def silhouette_overlay(reference: np.ndarray, render: np.ndarray) -> np.ndarray:
    out = np.full((*reference.shape, 3), 255, dtype=np.uint8)
    out[np.logical_and(reference, ~render)] = (35, 155, 215)
    out[np.logical_and(render, ~reference)] = (235, 120, 55)
    out[np.logical_and(reference, render)] = (65, 70, 75)
    return out


def save_panels(
    view: str,
    reference_rgb: np.ndarray,
    reference_mask: np.ndarray,
    render_rgb: np.ndarray,
    render_mask: np.ndarray,
    output_dir: Path,
    regions: dict[str, list[int]],
) -> None:
    ref = composite_white(reference_rgb, reference_mask)
    ren = composite_white(render_rgb, render_mask)
    overlay = Image.blend(ref, ren, 0.5)
    diff = Image.fromarray(silhouette_overlay(reference_mask, render_mask), mode="RGB")
    panels = (("Reference", ref), ("Render", ren), ("50% raw-frame overlay", overlay), ("Silhouette difference", diff))
    width, height = ref.size
    font = ImageFont.load_default()
    sheet = Image.new("RGB", (width * len(panels), height + 32), "white")
    draw = ImageDraw.Draw(sheet)
    for index, (label, image) in enumerate(panels):
        draw.text((index * width + 8, 8), label, font=font, fill=(20, 20, 20))
        sheet.paste(image, (index * width, 32))
    sheet.save(output_dir / f"{view}_comparison.png")

    for name, box in regions.items():
        x0, y0, x1, y1 = map(int, box)
        if not (0 <= x0 < x1 <= width and 0 <= y0 < y1 <= height):
            raise ValueError(f"Invalid region '{name}' for {view}: {box}")
        region_panels = [
            image.crop((x0, y0, x1, y1))
            for image in (ref, ren, overlay, diff)
        ]
        rw, rh = region_panels[0].size
        region_sheet = Image.new("RGB", (rw * 4, rh + 32), "white")
        region_draw = ImageDraw.Draw(region_sheet)
        for index, (label, image) in enumerate(zip(
            ("Reference", "Render", "50% raw-frame overlay", "Silhouette difference"),
            region_panels,
        )):
            region_draw.text((index * rw + 8, 8), label, font=font, fill=(20, 20, 20))
            region_sheet.paste(image, (index * rw, 32))
        region_sheet.save(output_dir / f"{view}_{name}_comparison.png")


def load_json(path: Path | None) -> dict[str, Any]:
    if path is None:
        return {}
    return json.loads(path.read_text(encoding="utf-8"))


def compare_view(
    view: str,
    reference_path: Path,
    render_path: Path,
    output_dir: Path,
    threshold: int,
    landmarks: dict[str, Any],
    regions: dict[str, list[int]],
) -> dict[str, Any]:
    ref_rgb, ref_mask, ref_mode = load_image_and_mask(reference_path, threshold)
    render_rgb, render_mask, render_mode = load_image_and_mask(render_path, threshold)
    if ref_rgb.shape[:2] != render_rgb.shape[:2]:
        raise ValueError(
            f"{view}: reference is {ref_rgb.shape[1]}x{ref_rgb.shape[0]}, "
            f"render is {render_rgb.shape[1]}x{render_rgb.shape[0]}. "
            "Use identical output resolution and camera framing."
        )

    result = compare_masks(ref_mask, render_mask)
    reference_height = result["reference_bounds_xyxy"][3] - result["reference_bounds_xyxy"][1]
    height, width = ref_mask.shape
    result.update(
        {
            "reference": str(reference_path),
            "render": str(render_path),
            "image_size": [width, height],
            "mask_modes": {"reference": ref_mode, "render": render_mode},
            "landmarks": landmark_metrics(landmarks, reference_height, width, height),
            "landmark_pair_count": len(landmarks.get("reference", {})),
            "regions": {},
        }
    )

    for name, box in regions.items():
        x0, y0, x1, y1 = map(int, box)
        if not (0 <= x0 < x1 <= width and 0 <= y0 < y1 <= height):
            raise ValueError(f"Invalid region '{name}' for {view}: {box}")
        region_ref = ref_mask[y0:y1, x0:x1]
        region_render = render_mask[y0:y1, x0:x1]
        region_result = compare_masks(region_ref, region_render)
        region_result.pop("boundary_error", None)
        result["regions"][name] = region_result

    save_panels(view, ref_rgb, ref_mask, render_rgb, render_mask, output_dir, regions)
    return result


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--reference-dir", type=Path, required=True, help="Contains front.png, side.png, back.png")
    parser.add_argument(
        "--render-dir",
        type=Path,
        required=True,
        help="Contains 01_front.png, 02_side.png, 03_back.png (or front/side/back.png)",
    )
    parser.add_argument("--output-dir", type=Path, required=True, help="A new or empty QA output directory")
    parser.add_argument("--views", default="front,side,back", help="Comma-separated source views")
    parser.add_argument("--landmarks", type=Path, help="Paired points in original image pixel coordinates")
    parser.add_argument("--regions", type=Path, help="Named fixed pixel rectangles per view")
    parser.add_argument("--threshold", type=int, default=22, help="Foreground threshold for opaque backgrounds")
    parser.add_argument("--overwrite", action="store_true", help="Allow replacing files in a nonempty output directory")
    args = parser.parse_args()

    views = [item.strip() for item in args.views.split(",") if item.strip()]
    if not views or len(set(views)) != len(views) or any(view not in RENDER_NAMES for view in views):
        parser.error("Views must be unique items from " + ", ".join(RENDER_NAMES))
    if not 1 <= args.threshold <= 255:
        parser.error("--threshold must be in [1, 255]")
    if args.output_dir.exists() and any(args.output_dir.iterdir()) and not args.overwrite:
        parser.error(f"Output directory is not empty: {args.output_dir}")
    args.output_dir.mkdir(parents=True, exist_ok=True)

    landmark_data = load_json(args.landmarks)
    region_data = load_json(args.regions)
    reports: dict[str, Any] = {}
    for view in views:
        reference_path = args.reference_dir / f"{view}.png"
        if not reference_path.is_file():
            raise FileNotFoundError(f"Missing reference: {reference_path}")
        render_path = next(
            (args.render_dir / name for name in RENDER_NAMES[view] if (args.render_dir / name).is_file()),
            None,
        )
        if render_path is None:
            raise FileNotFoundError(f"Missing render for {view} in {args.render_dir}: {RENDER_NAMES[view]}")
        reports[view] = compare_view(
            view,
            reference_path,
            render_path,
            args.output_dir,
            args.threshold,
            landmark_data.get(view, {}),
            region_data.get(view, {}),
        )

    result = {
        "tool": "compare_fixed.py",
        "coordinate_frame": "raw image pixels; no per-image crop, resize, recenter, or subject normalization",
        "automatic_likeness_pass": None,
        "human_review_required": True,
        "views": reports,
    }
    (args.output_dir / "metrics.json").write_text(
        json.dumps(result, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    lines = [
        "# Fixed-frame turnaround comparison",
        "",
        "All comparisons use the original image pixel frame. Metrics are diagnostic and do not certify likeness.",
        "",
        "| View | Raw-frame IoU | Mismatch area | Height ratio | Width ratio | Boundary mean (% ref height) | Landmark pairs |",
        "|---|---:|---:|---:|---:|---:|---:|",
    ]
    for view, report in reports.items():
        boundary = report["boundary_error"]
        mean_error = "n/a" if boundary is None else f"{boundary['mean_pct_reference_height']:.3f}%"
        lines.append(
            f"| {view} | {report['silhouette_iou_raw_frame']:.4f} | "
            f"{report['mismatch_area_pct_raw_frame']:.2f}% | "
            f"{report['render_to_reference_height_ratio']:.4f} | "
            f"{report['render_to_reference_width_ratio']:.4f} | {mean_error} | "
            f"{report['landmark_pair_count']} |"
        )
        for region, values in report["regions"].items():
            lines.append(
                f"| {view}/{region} | {values['silhouette_iou_raw_frame']:.4f} | "
                f"{values['mismatch_area_pct_raw_frame']:.2f}% | - | - | - | - |"
            )
    for view, report in reports.items():
        if report["landmarks"]:
            lines.extend(
                [
                    "",
                    f"## {view} Landmark Residuals",
                    "",
                    "| Point | dx (px) | dy (px) | Error (px) | Error (% ref height) |",
                    "|---|---:|---:|---:|---:|",
                ]
            )
            for point in report["landmarks"]:
                lines.append(
                    f"| {point['name']} | {point['dx_px']:+.2f} | {point['dy_px']:+.2f} | "
                    f"{point['error_px']:.2f} | {point['error_pct_reference_height']:.3f}% |"
                )
    (args.output_dir / "report.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    if cv2 is None:
        print("Warning: OpenCV unavailable; IoU remains available, boundary-distance metrics are omitted.", file=sys.stderr)
    print(args.output_dir / "report.md")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
