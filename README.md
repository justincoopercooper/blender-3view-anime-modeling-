# blender-3view-anime-modeling

A battle-tested **V4.0 End-to-End Agent Skill** (compatible with **Codex**, **Claude Code**, and **Antigravity**) for turning original 2D character artwork or a turnaround sheet into a **production-grade, canon-faithful, modular, expressive, rigged & physics-ready stylized anime 3D character** in Blender 5.x.

## V4.0 End-to-End Production Pipeline

Instead of guessing hidden angles or sculpting off-character expressions blindly in 3D, V4.0 enforces the full studio pipeline:
1. **Stage -1: AI Reference Pack Expansion & Fidelity Approval Gate** (`references/reference-pack-prompts.md`) — expand original canon art into a consistent **4-View A-Pose Turnaround**, **Modular Detail Callout Sheet** (hair crown/clumps, layered clothes, hands/shoes, props), and **2D 3×3 Expression Sheet**, with a **hard approval gate against the original art before touching Blender**.
2. **Pixel-Aligned Blueprint Slicing** (`scripts/slice_turnaround.py`) + pixel-to-meter `xyz()` registration.
3. **4-Domain Modular Architecture** — clean separation of Head/Face/Hair (`Hair_Front/Side/Back`), A-Pose Body & Hands (`06_hands_closeup.png`), Layered Garments (`Cloth_Inner` / `Cloth_Outer`), and Independent Props.
4. **Anime Face Topology & Normal Editing** — ≥ 2–3 concentric eye/mouth edge loops + Blender **`Data Transfer` spherical normal editing** (smooth 360° anime face lighting with zero harsh shadow artifacts) + 3D curved eyelashes.
5. **Three-Layer Sculpted Anime Hair** — inner shadow cap + diamond/crescent cross-section volumetric clumps + crown part groove + outer flyaway wisps + forehead bangs cast shadow + root-to-tip gradient + flowing Angel Ring highlight.
6. **Dual-Ready Layered Anime Materials** — glTF-compatible Principled PBR + stylized shading across Skin, Hair, Fabric Sheen, Tights, Leather, and Metal (zero flat `Emission` paper look).
7. **Approved-Sheet 3D Shape Keys & Secondary Physics** — glTF/VRM morph targets (`Blink`, `Joy`, `Shy`, `Sorrow`, `Angry`, `Surprised`, `Vrc_A/I/U/E/O`) matched cell-by-cell against the approved 2D Expression Sheet (`08_expressions_sheet.png`), plus A-Pose armature, `J_Sec_*` spring bones, `Pin_*` weights, and thigh/torso colliders verified via `07_physics_sway.png`.

## Repository Layout

```text
blender-3view-anime-modeling/
├── SKILL.md                              # Core V4.0 end-to-end skill specification
├── README.md                             # Overview & installation
├── scripts/
│   └── slice_turnaround.py               # Pixel-aligned front/side/back turnaround slicer
└── references/
    ├── reference-pack-prompts.md         # Stage -1 AI multi-view, callout & 3x3 expression prompts
    └── prompt-template.md                # Universal CN & EN V4.0 Blender modeling prompts
```

## Installation

- **Codex**: copy to `~/.agents/skills/blender-3view-anime-modeling`
- **Claude Code**: copy to `~/.claude/skills/blender-3view-anime-modeling`
- **Antigravity**: copy to `~/.gemini/config/skills/blender-3view-anime-modeling`

## Quick Start

1. **(Stage -1)** If you only have 1–2 illustrations or lack an expression sheet / detail breakdown, generate and visually approve the Reference Pack using `references/reference-pack-prompts.md`.
2. **(Stage 0)** Slice the approved turnaround into pixel-aligned orthos:
   ```bash
   python scripts/slice_turnaround.py turnaround_4view.png ./my_char/refs --order back,front,side
   ```
3. **(Stage 1–4)** Paste the universal V4.0 prompt from `references/prompt-template.md` into a clean agent session with Blender 5.x to deliver all 8 QA renders (`01_front.png` .. `08_expressions_sheet.png`) plus rigged, morphTarget-ready `.blend` and `.glb`.
