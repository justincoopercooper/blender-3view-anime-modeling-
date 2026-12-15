# blender-3view-anime-modeling

A battle-tested **V4.1 All-in-One Agent Skill** (compatible with **Codex**, **Claude Code**, and **Antigravity**) for turning original 2D character artwork or a turnaround sheet into a **production-grade, canon-faithful, modular, expressive, rigged & physics-ready stylized anime 3D character** in Blender 5.x.

Everything—Stage -1 AI Reference Pack prompts (preferring `$gpt-image-playground`, fallback `$codex-image2`, with 2 packed multi-view orthographic component breakdown sheets covering hair 4-view incl. top-down crown, hands 3-view, shoes 4-view, peel-away costume layers, prop mini-turnarounds & material swatches, plus the 3×3 expression sheet), the 4-domain modular Blender architecture, anime face normal editing (`Data Transfer`), three-layer sculpted hair rules, 6-class layered PBR/NPR materials, 3D Shape Keys, secondary cloth/hair physics rigging, and the copy-paste master launch prompt—lives cleanly in **one unified `SKILL.md`**.

## Clean Repository Layout

```text
blender-3view-anime-modeling/
├── SKILL.md                      # Complete V4.1 all-in-one skill & prompts
├── README.md                     # Overview & installation
└── scripts/
    └── slice_turnaround.py       # Pixel-aligned front/side/back turnaround slicer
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
3. **(Stage 1–4)** Paste the Master Launch Prompt from the bottom of `SKILL.md` into a clean agent session with Blender 5.x to produce all 8 QA renders (`01_front.png` .. `08_expressions_sheet.png`) plus rigged, morphTarget-ready `.blend` and `.glb`.
