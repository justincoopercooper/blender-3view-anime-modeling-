# blender-3view-anime-modeling

A battle-tested **V3.0 Agent Skill** (compatible with **Codex**, **Claude Code**, and **Antigravity**) for turning any clean orthographic turnaround sheet (front / side / back) into a **production-grade, lightweight, expressive, rigged & physics-ready stylized anime 3D character** in Blender 5.x.

## What Makes V3.0 Production-Grade

Instead of stopping at flat static renders, paper-thin bangs, or uneditable 2M-poly AI triangle soups, V3.0 enforces a **7-iteration visual closed loop** with full real-time 3D interactivity readiness:
1. **Pixel-aligned orthographic slicing** (`scripts/slice_turnaround.py`) + pixel-to-meter `xyz()` coordinate registration.
2. **6 fixed 85mm telephoto cameras** (`Front`, `Side`, `Back`, `Hero34`, `Face_Closeup`, `Hands_Closeup`) on a fast 10-sample EEVEE iteration rig (`64` samples for final).
3. **Three-Layer Sculpted Anime Hair** — inner shadow cap + diamond/crescent cross-section volumetric clumps + crown part groove + airy outer flyaway wisps + forehead bangs cast shadow + root-to-tip gradient + flowing Angel Ring highlight (zero flat paper strips or eggshell crowns).
4. **Sculpted 3/4 Face & Standardized 3D Expression Shape Keys** — subtle eye concavity, 3D curved eyelashes, and glTF/VRM-ready morph targets (`Blink`, `Joy`, `Shy`, `Sorrow`, `Surprised`, `Vrc_A/I/U/E/O`) verified via `08_expressions_sheet.png`.
5. **Natural Hands & Layered Outfits/Props** — beveled palms + tapered jointed fingers verified via `06_hands_closeup.png` (zero claw tubes).
6. **Dual-Ready Layered Anime Materials** — glTF-compatible PBR + stylized anime shading separating Skin, Hair, woven Fabric Sheen, Tights, Leather grain, and Metal (no flat `Emission` paper look).
7. **Humanoid Rig, Collision Capsules & Secondary Physics** — clean armature + standardized `J_Sec_Hair_*` / `J_Sec_Skirt_*` / `J_Sec_Ribbon_*` spring-bone chains + `Pin_*` weights + `Col_Thigh/Torso` colliders verified via `07_physics_sway.png`.

## Repository Layout

```text
blender-3view-anime-modeling/
├── SKILL.md                        # Core V3.0 agent skill specification
├── README.md                       # Overview & installation
├── scripts/
│   └── slice_turnaround.py         # Pixel-aligned front/side/back turnaround slicer
└── references/
    └── prompt-template.md          # Universal CN & EN V3.0 launch prompts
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
2. Copy the universal V3.0 launch prompt from `references/prompt-template.md` into a clean agent session with Blender 5.x.
3. Inspect the 8 final renders (`01_front.png` .. `08_expressions_sheet.png`), then export the rigged, morphTarget-ready `.blend` and `.glb`.
