# blender-3view-anime-modeling

A reference-driven **V4.5 Agent Skill** (compatible with **Codex**, **Claude Code**, and **Antigravity**) for modeling stylized anime characters in Blender 5.x, with an explicit multi-view 1:1 head acceptance gate and compare-correct-render loop against supplied artwork.

The skill covers approved reference preparation, modular Blender construction, layered anime materials, shape keys, and rigging. Each modeling round uses fixed orthographic turnaround cameras and the comparison helper to create registered overlays, magnified head reviews, silhouette metrics, and optional landmark residuals. Metrics diagnose differences; visual review against the authoritative art remains the acceptance gate.

## Clean Repository Layout

```text
blender-3view-anime-modeling/
├── SKILL.md                      # V4.5 modeling and 1:1 head acceptance workflow
├── README.md                     # Overview & installation
└── scripts/
    ├── slice_turnaround.py       # Pixel-aligned front/side/back turnaround slicer
    └── compare_turnaround.py     # Registered renders, Head 18% IoU, Lineart F1, 50% ghost overlays
```

## Installation

- **Codex**: copy to `~/.codex/skills/blender-3view-anime-modeling` (and `~/.agents/skills/blender-3view-anime-modeling`)
- **Claude Code**: copy to `~/.claude/skills/blender-3view-anime-modeling`
- **Antigravity**: discovered via `~/.agents/skills/blender-3view-anime-modeling` (or `~/.gemini/config/skills/blender-3view-anime-modeling`)

## Quick Start

1. **(Stage -1)** Expand and visually approve any missing views, detail callouts, or the 3×3 expression sheet using the Stage -1 prompts inside `SKILL.md`.
2. **(Stage 0)** Slice the approved turnaround into pixel-aligned orthos:
   ```bash
   python scripts/slice_turnaround.py turnaround_4view.png ./my_char/refs --order back,front,side
   ```
3. Render `01_front.png`, `02_side.png`, and `03_back.png` from fixed orthographic cameras on every iteration, then compare against the source views:
   ```bash
   python scripts/compare_turnaround.py --reference-dir ./my_char/refs --render-dir ./my_char/renders/iter_01 --output-dir ./my_char/qa/iter_01
   ```
   Review the three overlays and discrepancy list, correct the highest-impact mismatch, and repeat. There is no fixed iteration count; do not report likeness acceptance while identity-critical differences remain.
4. **(Stage 1–4)** Use the Master Launch Prompt from the bottom of `SKILL.md` in a clean agent session with Blender 5.x to build and export the editable `.blend` and `.glb`.

`compare_turnaround.py` requires Python, NumPy, Pillow, and OpenCV for border-connected background segmentation. Without OpenCV it falls back to a simpler threshold mask and warns that enclosed white details may be omitted.
