#!/usr/bin/env python3
"""Slice a clean 3-view character turnaround sheet into identical-size,
head-to-feet Y-aligned front/side/back PNG blueprints for Blender modeling.

Usage:
    python slice_turnaround.py <input_image> <output_dir> [--order back,front,side]
"""
import argparse
from pathlib import Path
import numpy as np
from PIL import Image


def slice_turnaround(src_path: Path, out_dir: Path, order: list[str], threshold: int = 245, pad_y: int = 24, pad_x: int = 40):
    out_dir.mkdir(parents=True, exist_ok=True)
    img = Image.open(src_path).convert("RGB")
    img.save(out_dir / f"full_turnaround{src_path.suffix.lower() or '.jpg'}", quality=95)

    arr = np.array(img)
    non_white = (arr < threshold).any(axis=2)
    col_has = non_white.any(axis=0)
    row_has = non_white.any(axis=1)

    ys = np.where(row_has)[0]
    if len(ys) == 0:
        raise RuntimeError("No non-background content detected. Check background threshold.")
    y0 = max(0, int(ys[0]) - pad_y)
    y1 = min(img.height, int(ys[-1]) + pad_y)

    segments: list[tuple[int, int]] = []
    in_seg = False
    start = 0
    for x, val in enumerate(col_has):
        if val and not in_seg:
            start = x
            in_seg = True
        elif not val and in_seg:
            if x - start > 40:
                segments.append((start, x))
            in_seg = False
    if in_seg and len(col_has) - start > 40:
        segments.append((start, len(col_has)))

    if len(segments) != len(order):
        raise RuntimeError(
            f"Expected {len(order)} views ({order}), but detected {len(segments)} horizontal segments: {segments}. "
            "Ensure the turnaround has a clean uniform light background with no stray logos/text."
        )

    max_w = max(x1 - x0 for x0, x1 in segments) + pad_x * 2
    h = y1 - y0
    for name, (x0, x1) in zip(order, segments):
        crop = img.crop((x0, y0, x1, y1))
        canvas = Image.new("RGB", (max_w, h), (255, 255, 255))
        canvas.paste(crop, ((max_w - crop.width) // 2, 0))
        target = out_dir / f"{name}.png"
        canvas.save(target)
        print(f"Saved {target} ({canvas.size[0]}x{canvas.size[1]})")


def main():
    parser = argparse.ArgumentParser(description="Slice a 3-view turnaround sheet into aligned PNGs.")
    parser.add_argument("input", type=Path, help="Path to clean turnaround sheet image")
    parser.add_argument("output", type=Path, help="Directory to write aligned front/side/back PNGs")
    parser.add_argument("--order", default="back,front,side", help="Left-to-right view order (default: back,front,side)")
    parser.add_argument("--threshold", type=int, default=245, help="White background threshold (0-255, default: 245)")
    args = parser.parse_args()
    order = [s.strip() for s in args.order.split(",") if s.strip()]
    slice_turnaround(args.input, args.output, order=order, threshold=args.threshold)


if __name__ == "__main__":
    main()
