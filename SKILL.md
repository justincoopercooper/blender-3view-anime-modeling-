---
name: blender-3view-anime-modeling
description: Use when building production-grade stylized anime 3D characters, outfits, or props in Blender 5.x from character artwork or turnaround sheets—covering AI multi-view/callout/expression sheet expansion with fidelity approval gates, modular topology with anime normal editing, sculpted three-layer hair, natural hands, 3D expression shape keys, layered PBR-compatible materials, and secondary cloth/hair physics rigging.
---

# Blender Stylized Anime Modeling Pipeline (V4.0 — End-to-End Modular Production)

## Overview

Turn original character artwork or a turnaround sheet into a **production-grade, faithful, lightweight, rigged, expressive, and physics-ready stylized anime 3D character** in Blender 5.x.

**Core principle:** Never guess missing angles, hidden costume layers, or character-specific expressions inside Blender. First expand and **approve** a 100%-canon Reference Pack (Multi-View A-Pose Turnaround + Detail Callout Breakdown + 2D Expression Sheet) against the original art; then build strictly in **modular domains** with pixel-aligned orthos, anime face normal editing (`Data Transfer`), three-layer volumetric hair, glTF-ready layered materials, verified 3D Shape Keys, and secondary physics rigging.

## When to Use

- Building any stylized anime character (school uniform, fantasy dress, armor, long/short/twin-tail hair, capes, weapons/props) with high fidelity to original 2D anime artwork.
- You only have 1–2 illustrations or a basic turnaround sheet and need consistent extra angles (3/4, back, top crown), fine costume/prop callouts, and approved expressions before 3D sculpting.
- You need a real interactive 3D model (modular parts, clean face edge loops & smooth anime normals, volumetric hair, natural hands, orbit-ready materials, verified 3D expressions, and cloth/hair physics).

**When NOT to use:**
- Photorealistic human scans or architectural photogrammetry.
- Multi-character full environments in one monolithic script — build each character/hero prop in an isolated workspace first.

---

## Stage -1: Reference Pack Expansion & Fidelity Gate (Before Opening Blender!)

A basic 3-view sheet often hides 3/4 face depth, crown hair whorls, inner garment layers, shoe heels, hand styling, and character-specific expressions. **Do NOT improvise these in 3D.**

### 1. Assemble the 4-Part Canonical Reference Pack (`<workdir>/refs/`)
Keep the **original canon artwork** (`refs/canon_source.*`) as ground truth, and use image generation (Nano Banana / `gpt-image-2` / character-consistent sheet workflow — see `references/reference-pack-prompts.md`) ONLY to fill missing views:
1. **Multi-View A-Pose Turnaround (`refs/turnaround_4view.png`)**: Clean white background, zero text/logos, **A-Pose** (arms lowered 20°–35° — avoids T-Pose shoulder pinching), equal head-to-feet height across `Front / Side / Back / 3/4`.
2. **Modular Detail Callout Sheet (`refs/callout_details.png`)**: Zoomed orthographic/3/4 breakdowns of:
   - Hair clump structure (bangs layering, crown whorl/part, side locks, back tips)
   - Hands / gloves & footwear (front + side profile + heel)
   - Layered clothing (collar front/back, inner shirt vs outer dress/skirt/pleats, ribbons/bows)
   - Props / weapons / hair ornaments
3. **Canonical 2D Expression & Viseme Sheet (`refs/expressions_ref.png`)**: 6-to-9-grid face close-up sheet strictly anchored on the original face (`Default / Blink / Joy / Shy / Sorrow / Angry / Surprised` + mouth shapes `A/I/U/E/O`).

### 2. Mandatory Pre-3D Fidelity Approval Gate (HARD STOP!)
Before writing ANY Blender code:
- Compare `turnaround_4view.png`, `callout_details.png`, and `expressions_ref.png` side-by-side against `canon_source.*`.
- Verify: **zero face drift ("same-character identity"), exact eye shape/color, exact hair color/silhouettes, exact outfit details & colors, and authentic in-character expressions**.
- **Pause for user approval** of the expanded Reference Pack (especially `expressions_ref.png`) — regenerate any drifted sheet before proceeding!

---

## Stage 0: Pixel-Aligned Blueprint Slicing

1. Run `scripts/slice_turnaround.py` on the approved turnaround to generate identical-dimension, head-to-feet Y-aligned `front.png`, `side.png`, and `back.png` inside `<workdir>/refs/`.
2. Isolate all work in `<workdir>/` (`refs/`, `scripts/`, `stages/`, `renders/`).
3. Establish a pixel-to-meter converter in `studio.py`:
   ```python
   S = TARGET_HEIGHT / REF_HEIGHT_PX
   def xyz(p):
       return (p[0] * S, p[1] * S, (FOOT_Y_PX - p[2]) * S)
   ```

---

## Stage 1: 6-Camera 85mm Studio Rig (`studio.py`)

- **Engine:** `BLENDER_EEVEE` (`10` samples for `iter_01..iter_06`, `64` samples for `final`).
- **Color Management:** `Standard` (`look='None'`) for faithful anime color fidelity.
- **6 Fixed 85mm Telephoto Cameras** + 3-point soft anime lighting with Rim Light:
  1. `01_front.png` — Front full-body
  2. `02_side.png` — Side profile full-body
  3. `03_back.png` — Back full-body
  4. `04_hero_34.png` — 3/4 hero presentation (compared directly against 3/4 ref & `canon_source`)
  5. `05_face_closeup.png` — Face, eyes, 3D eyelashes, bangs shadow, hair volume & collar
  6. `06_hands_closeup.png` — Dedicated hands, palm pads & finger curvature close-up

---

## Stage 2: Strict 4-Domain Modular Architecture (`build.py`)

**Never fuse the character into a single monolithic mesh.** Split cleanly into 4 standardized modular domains with idempotent scripts (`stages/iter_NN.blend` immutable checkpoints) and clean naming (`Char_<Domain>_<Part>`):

| Domain | Modules & Collections | Mandatory Technical Rules |
|---|---|---|
| **Domain A: Head, Face & Hair** | `head.py`, `paint.py`, `expressions.py`, `hair.py`<br>(`Face_Base`, `Eye_L/R`, `Hair_Front`, `Hair_Side`, `Hair_Back`) | • **Facial Topology:** ≥ 2–3 concentric edge loops around eyes & mouth (required for distortion-free Shape Keys).<br>• **Anime Normal Editing:** Apply Blender **`Data Transfer` modifier** transferring smooth spherical/ellipsoid vertex normals onto the face mesh — eliminates harsh low-poly cheek/nose shadows at all 360° angles (industry Genshin/anime NPR standard).<br>• **3D Facial Depth:** Subtle eye-socket concavity, gentle nose bridge, curved luminous eyeballs + separate 3D curved upper/lower eyelash strips.<br>• **Three-Layer Sculpted Hair:** (1) recessed inner shadow base cap, (2) volumetric **diamond/crescent cross-section** main clumps with crown part groove (never flat paper strips or smooth eggshell crowns), (3) 6–12 airy outer flyaway wisps/ahoge + soft **forehead bangs cast shadow** + **root-to-tip color gradient**. |
| **Domain B: Base Body & Hands** | `body.py`, `hands.py`<br>(`Body_Skin`, `Hands`) | • Continuous A-Pose base body (shrink/mask covered torso zones under heavy clothes to prevent animation clipping).<br>• **Natural Hands (`06_hands_closeup.png`)**: Beveled palm + thenar pad + smoothly tapered, jointed, gently curled fingers (zero claw tubes). |
| **Domain C: Layered Garments** | `outfit.py` / `blouse.py` / `skirt.py` / `shoes.py`<br>(`Cloth_Inner`, `Cloth_Outer`, `Footwear`) | • Separate inner wear from outer jackets/skirts/pleats/ribbons.<br>• Real geometric thickness (`Solidify` / clean bevels), organic skirt hem wave, and zero body poke-through. |
| **Domain D: Props & Accessories** | `accessories.py`<br>(`Accessories`, `Props`) | • Hair clips, bows, metal buckles, belts, hats, and weapons built as independent parentable objects matching `callout_details.png`. |

---

## Stage 3: Dual-Ready Layered Anime Materials (`materials.py`)

**Hard Ban:** Never use flat `ShaderNodeEmission` across the whole character (collapses into flat paper when orbiting or exporting to `.glb`). Build **glTF-compatible Principled PBR + Stylized Anime Shading** across 6 distinct material classes:

| Material Class | Roughness | Surface / Special Response |
|---|---|---|
| **Skin** | `0.62–0.70` | Smooth sphere-edited normals + warm soft terminator, zero oily glare |
| **Hair** | `0.38–0.48` | Flowing **Angel Ring** specular band + root-to-tip gradient + subtle strand bump |
| **Fabric / Uniform / Dress** | `0.80–0.90` | Micro-weave grain roughness + grazing `Sheen` |
| **Tights / Stockings** | `0.68–0.78` | Velvet grazing sheen + soft warm skin-through gradient |
| **Leather / Shoes / Belts** | `0.34–0.44` | Subtle leather micro-grain normal + soft semi-gloss |
| **Metal / Gems / Hardware** | `0.20–0.32` | `Metallic 0.80–0.92`, crisp specular accents |

Preserve clean high-res **Base Color (sRGB PNG / WebP 95) + Roughness + Normal** maps and ultra-thin, restrained inverted-hull outlines.

---

## Stage 4: Expression Shape Keys & Physics Rigging (`expressions.py`, `rig_physics.py`)

### 1. Expression & Viseme Shape Keys (Matched to Approved `refs/expressions_ref.png`)
- Build standardized glTF `morphTargets` / VRM-compatible Shape Keys on `Face_Base` & eyelashes/brows:
  - `Basis`, `Blink`, `Blink_L`, `Blink_R`, `Joy`, `Shy` (with subtle blush reveal), `Sorrow`, `Angry`, `Surprised`
  - Voice lip-sync visemes: `Vrc_A`, `Vrc_I`, `Vrc_U`, `Vrc_E`, `Vrc_O`
- Render **`08_expressions_sheet.png`** and verify **cell-by-cell against the approved 2D `refs/expressions_ref.png`** — zero eyeball poke-through, exact emotional likeness!

### 2. Humanoid Rig, Collision Capsules & Secondary Physics
- Clean A-Pose humanoid armature (`Hips..Head`, limbs, basic finger curl bones) with smooth weights.
- Standardized secondary spring-bone chains: `J_Sec_Hair_L/R/B_*`, `J_Sec_Skirt_01..12`, `J_Sec_Ribbon_*` + root-to-tip `Pin_*` weight groups (`1.0 -> 0.0`) + invisible thigh/torso collision capsules (`Col_Thigh_L/R`, `Col_Torso`).
- Render **`07_physics_sway.png`** (gentle wind/turn pose) verifying natural hair/ribbon/skirt sway with zero leg or torso clipping.

---

## 7-Iteration Visual Closed Loop

| Iteration | Focus | Mandatory Visual Gate |
|---|---|---|
| **Stage -1** | AI Reference Pack (`turnaround_4view`, `callout_details`, `expressions_ref`) | **Human/visual fidelity approval against `canon_source` before any 3D** |
| **iter_01** | Modular proportions & A-Pose body blockout | Pixel match against aligned front/side/back |
| **iter_02** | Layered garments, pleats, footwear & props | Match `callout_details.png`, grounded feet (`Z=0`) |
| **iter_03** | **Three-layer sculpted hair** + **Hands polish** | Volumetric hair (front/side/back) + `06_hands_closeup.png` |
| **iter_04** | **Sculpted 3/4 face + `Data Transfer` normals + 3D eyelashes + bangs shadow** | `05_face_closeup.png` & `04_hero_34.png` vs `canon_source` |
| **iter_05** | **Layered glTF PBR/NPR materials** | Hair angel ring, tip gradient, cloth sheen, leather/metal |
| **iter_06** | **3D Expression & Viseme Shape Keys** | `08_expressions_sheet.png` matched cell-by-cell to approved `refs/expressions_ref.png` |
| **iter_07 / final** | **Humanoid Rig + Secondary Physics + Colliders** + 64-sample final & `.glb` | `07_physics_sway.png` + face-forward (`+Z`), rigged `.glb` with morphTargets |

## Reusable Assets

- Turnaround slicer: `scripts/slice_turnaround.py`
- Stage -1 AI Reference Pack & Expression Sheet prompts: `references/reference-pack-prompts.md`
- Universal CN & EN V4.0 Blender modeling prompts: `references/prompt-template.md`
