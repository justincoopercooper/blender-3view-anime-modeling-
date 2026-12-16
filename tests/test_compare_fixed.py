from __future__ import annotations

import sys
import json
import subprocess
import tempfile
import unittest
from pathlib import Path

import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from compare_fixed import compare_masks, landmark_metrics, load_image_and_mask

SCRIPT = Path(__file__).resolve().parents[1] / "scripts" / "compare_fixed.py"


class CompareFixedTests(unittest.TestCase):
    def test_identical_masks_have_full_overlap(self) -> None:
        mask = np.zeros((100, 80), dtype=bool)
        mask[10:90, 20:60] = True
        result = compare_masks(mask, mask.copy())
        self.assertEqual(result["silhouette_iou_raw_frame"], 1.0)
        self.assertEqual(result["render_to_reference_height_ratio"], 1.0)
        self.assertEqual(result["render_to_reference_width_ratio"], 1.0)

    def test_translation_is_not_normalized_away(self) -> None:
        reference = np.zeros((100, 80), dtype=bool)
        render = np.zeros((100, 80), dtype=bool)
        reference[10:90, 20:60] = True
        render[10:90, 25:65] = True
        result = compare_masks(reference, render)
        self.assertLess(result["silhouette_iou_raw_frame"], 1.0)
        self.assertEqual(result["reference_bounds_xyxy"], [20, 10, 60, 90])
        self.assertEqual(result["render_bounds_xyxy"], [25, 10, 65, 90])

    def test_dimensions_must_match(self) -> None:
        with self.assertRaisesRegex(ValueError, "dimensions differ"):
            compare_masks(np.zeros((20, 20), dtype=bool), np.zeros((30, 20), dtype=bool))

    def test_landmark_residual_uses_source_pixels(self) -> None:
        data = {
            "reference": {"eye_center": [20, 30]},
            "render": {"eye_center": [24, 27]},
        }
        result = landmark_metrics(data, reference_height=100, width=80, height=100)
        self.assertEqual(result[0]["dx_px"], 4)
        self.assertEqual(result[0]["dy_px"], -3)
        self.assertAlmostEqual(result[0]["error_pct_reference_height"], 5.0)

    def test_opaque_white_background_with_partial_alpha_edge(self) -> None:
        rgba = np.full((30, 40, 4), 255, dtype=np.uint8)
        rgba[5:25, 12:28, :3] = (40, 80, 120)
        rgba[0, 0, 3] = 200
        with tempfile.TemporaryDirectory() as temp_dir:
            path = Path(temp_dir) / "opaque.png"
            Image.fromarray(rgba).save(path)
            _, mask, _ = load_image_and_mask(path, threshold=22)
        self.assertEqual(int(mask.sum()), 20 * 16)
        self.assertFalse(mask[0, 0])

    def test_transparent_background_uses_alpha_mask(self) -> None:
        rgba = np.zeros((30, 40, 4), dtype=np.uint8)
        rgba[5:25, 12:28] = (40, 80, 120, 255)
        with tempfile.TemporaryDirectory() as temp_dir:
            path = Path(temp_dir) / "transparent.png"
            Image.fromarray(rgba).save(path)
            rgb, mask, mode = load_image_and_mask(path, threshold=22)
        self.assertEqual(mode, "alpha")
        self.assertEqual(int(mask.sum()), 20 * 16)
        self.assertTrue(np.all(rgb[0, 0] == 255))

    def test_cli_writes_raw_frame_report_without_pass_claim(self) -> None:
        with tempfile.TemporaryDirectory() as temp_dir:
            root = Path(temp_dir)
            refs = root / "refs"
            renders = root / "renders"
            output = root / "qa"
            refs.mkdir()
            renders.mkdir()
            image = np.full((60, 40, 3), 255, dtype=np.uint8)
            image[10:50, 12:28] = (35, 75, 120)
            Image.fromarray(image).save(refs / "front.png")
            Image.fromarray(image).save(renders / "01_front.png")

            result = subprocess.run(
                [
                    sys.executable,
                    str(SCRIPT),
                    "--reference-dir",
                    str(refs),
                    "--render-dir",
                    str(renders),
                    "--output-dir",
                    str(output),
                    "--views",
                    "front",
                ],
                capture_output=True,
                text=True,
                check=False,
            )
            self.assertEqual(result.returncode, 0, result.stderr)
            report = json.loads((output / "metrics.json").read_text(encoding="utf-8"))
            self.assertIsNone(report["automatic_likeness_pass"])
            self.assertEqual(report["views"]["front"]["silhouette_iou_raw_frame"], 1.0)
            self.assertTrue((output / "front_comparison.png").is_file())


if __name__ == "__main__":
    unittest.main()
