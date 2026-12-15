# blender-3view-anime-modeling

A battle-tested **V2.0 Agent Skill** (compatible with **Codex**, **Claude Code**, and **Antigravity**) for turning any clean orthographic turnaround sheet (front / side / back) into a **production-grade, lightweight, rigged & physics-ready stylized anime 3D character** in Blender 5.x.

## What Makes V2.0 Production-Grade

Instead of stopping at flat still renders or uneditable 2M-poly AI triangle soups, V2.0 enforces a **6-iteration visual closed loop** with full interactivity readiness:
1. **Pixel-aligned orthographic slicing** (`scripts/slice_turnaround.py`) + pixel-to-meter `xyz()` coordinate registration.
2. **6 fixed 85mm telephoto cameras** (`Front`, `Side`, `Back`, `Hero34`, `Face_Closeup`, **`Hands_Closeup`**) on a fast 10-sample EEVEE iteration rig (`64` samples for final).
3. **Sculpted 3/4 Face & Natural Hands** — subtle eye sockets, separate 3D curved eyelashes, beveled palms, and tapered relaxed fingers (zero flat sticker faces or claw-like hands).
4. **Dual-Ready Layered Anime Materials** — glTF-compatible PBR + stylized anime shading with distinct Skin, Hair Angel-Ring highlight, woven Fabric Sheen, Leather grain, and Metal accents (no flat `Emission` paper-cutout look).
5. **Humanoid Rig + Secondary Physics Chains** — clean skeleton + standardized `J_Sec_Hair_*` / `J_Sec_Skirt_*` / `J_Sec_Ribbon_*` spring-bone chains, `Pin_*` weight groups, and a verified wind-sway render (`07_physics_sway.png`).

## Repository Layout

```text
blender-3view-anime-modeling/
├── SKILL.md                        # Core V2.0 agent skill specification
├── README.md                       # Overview & installation
├── scripts/
│   └── slice_turnaround.py         # Pixel-aligned front/side/back turnaround slicer
└── references/
    └── prompt-template.md          # Universal CN & EN V2.0 launch prompts
```

## Installation

- **Codex**: copy to `~/.agents/skills/blender-3view-anime-modeling`
- **Claude Code**: copy to `~/.claude/skills/blender-3view-anime-modeling`
- **Antigravity**: copy to `~/.gemini/config/skills/blender-3view-anime-modeling`

## Quick Start

1. Slice any clean 3-view turnaround sheet into equal-height aligned blueprints:
   ```bash
   python scripts/slice_turnaround.py turnaround.jpg ./my_char/refs --order back,front,side
   ```
2. Copy the universal V2.0 launch prompt from `references/prompt-template.md` into a clean agent session with Blender 5.x.
3. Inspect the 6-camera + physics-sway renders across `iter_01` → `iter_06/final`, then export the rigged `.blend` and `.glb`.
