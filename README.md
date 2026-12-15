# blender-3view-anime-modeling

A battle-tested Agent Skill (compatible with **Codex**, **Claude Code**, and **Antigravity**) for turning a clean orthographic turnaround sheet (front / side / back) into a **studio-grade, lightweight, editable stylized anime 3D character** in Blender 5.x in ~35 minutes.

## Why This Skill Exists

When LLMs drive Blender naively from a single prompt, they typically fail in predictable ways:
- Guessing proportions blindly in meters → stretched limbs and wrong silhouettes.
- Using realistic Principled BSDF + Filmic/AgX → muddy grey colors and greasy plastic highlights.
- Rendering slow high-sample Cycles per tweak → hours wasted waiting on previews.
- Dumping monolithic scripts or aggressively decimating 2M-poly AI meshes → torn UVs and blurry faces.

This skill encodes the exact **5-iteration visual closed-loop engineering pattern** verified in production:
1. **Pixel-aligned orthographic slicing** (`scripts/slice_turnaround.py`) + pixel-to-meter `xyz()` coordinate mapping.
2. **5 fixed 85mm telephoto cameras** (`Front`, `Side`, `Back`, `Hero34`, `Face_Closeup`) on a fast **10-sample EEVEE** iteration rig (`64` samples for final).
3. **True Anime NPR Cel Shader** (`Standard` view transform + `BsdfDiffuse -> ShaderToRGB -> EASE ColorRamp -> Emission`) + crisp inverted-hull linework.
4. **Modular idempotent Python builders** (`head`, `body`, `hair`, `outfit`, `skirt`, `shoes`, `paint`, `finish`) with immutable `iter_NN.blend` checkpoints.
5. **4–5 rounds of mandatory visual self-critique** before exporting clean, face-forward, grounded `.blend` and `.glb` assets.

## Repository Layout

```text
blender-3view-anime-modeling/
├── SKILL.md                        # Core agent skill instructions
├── README.md                       # Overview & installation
├── scripts/
│   └── slice_turnaround.py         # Pixel-aligned front/side/back turnaround slicer
└── references/
    └── prompt-template.md          # Copy-paste CN & EN launch prompts
```

## Installation

### Codex
Copy or symlink this folder to `~/.agents/skills/blender-3view-anime-modeling`.

### Claude Code
Copy or symlink this folder to `~/.claude/skills/blender-3view-anime-modeling`.

### Antigravity
Copy or symlink this folder into your Antigravity skills directory (e.g. `~/.gemini/config/skills/blender-3view-anime-modeling`).

## Quick Start

1. Slice your clean turnaround sheet into aligned blueprints:
   ```bash
   python scripts/slice_turnaround.py turnaround.jpg ./my_char/refs --order back,front,side
   ```
2. Copy the launch prompt from `references/prompt-template.md` into a fresh Codex / Claude / Antigravity session with Blender 5.x installed.
3. Review the 5-angle renders across `iter_01` → `iter_05` and export the final `.blend` + `.glb`.
