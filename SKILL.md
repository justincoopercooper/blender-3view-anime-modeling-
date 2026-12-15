---
name: blender-3view-anime-modeling
description: Use when building production-grade stylized anime 3D characters, outfits, or props in Blender 5.x from orthographic turnaround (front/side/back) sheets with clean topology, sculpted face/hands, layered PBR-compatible anime materials, and secondary hair/cloth physics rigging.
---

# Blender 3-View Stylized Anime Modeling (V2.0)

## Overview

Turn any clean orthographic turnaround sheet (front / side / back) into a **production-grade, lightweight, editable stylized anime 3D character** in Blender 5.x — not just a flat static render, but a real interactive 3D asset with refined hands, sculpted 3/4 facial depth, layered glTF-compatible anime materials, and secondary physics-ready rigging for hair, skirts, ribbons, or capes.

**Core principle:** Measure in pixel-aligned orthographic space, build modular idempotent Python parts, run a 6-camera visual closed loop (including dedicated Face & Hands close-ups), upgrade materials beyond flat emission into layered anime PBR/NPR shaders, and bind standardized humanoid + secondary spring-bone chains for real cloth/hair physics.

## When to Use

- Building any stylized anime character (school uniform, fantasy dress, armor, casualwear, long/short hair, capes, props) from a clean orthographic turnaround sheet.
- You need a real interactive 3D model (clean topology, crisp hands/face at close-up, real material response under camera orbit, and hair/cloth physics readiness) for Blender animation or WebGL/Three.js/game engines.
- Previous attempts produced flat unlit "paper-cutout" shading, claw-like procedural hands, flat sticker-like faces at 3/4 angles, or rigid statue meshes with zero physics.

**When NOT to use:**
- Photorealistic human scans or architectural photogrammetry.
- Multi-character full environments in one monolithic script — build each hero asset in an isolated directory first.

## Stage 0: Pixel-Aligned Blueprint Preparation

1. Run `scripts/slice_turnaround.py` to split the turnaround into identical-dimension, head-to-feet Y-aligned `front.png`, `side.png`, and `back.png` inside `<workdir>/refs/`.
2. Isolate the build inside `<workdir>/` (`refs/`, `scripts/`, `stages/`, `renders/`).
3. Establish a pixel-to-meter converter in `studio.py` so all proportions come directly from measured ortho pixels:
   ```python
   S = TARGET_HEIGHT / REF_HEIGHT_PX
   def xyz(p):
       return (p[0] * S, p[1] * S, (FOOT_Y_PX - p[2]) * S)
   ```

## Stage 1: 6-Camera 85mm Studio Rig (`studio.py`)

- **Engine:** `BLENDER_EEVEE` (`10` samples for `iter_01..iter_05`, `64` samples for `final`).
- **Color Management:** `Standard` (`look='None'`) for faithful anime hue saturation.
- **6 Mandatory Fixed 85mm Cameras** (telephoto prevents facial perspective distortion):
  1. `01_front.png` — Front full-body
  2. `02_side.png` — Side profile full-body
  3. `03_back.png` — Back full-body
  4. `04_hero_34.png` — 3/4 hero presentation angle
  5. `05_face_closeup.png` — Face, eyes, eyelashes, fringe, and collar close-up
  6. `06_hands_closeup.png` — Dedicated close-up of hands, palms, and fingers (prevents neglected "claw hands")
- **3-Point Anime Lighting + Subtle Rim Light:** Warm key + cool fill + rim light + soft ambient IBL so material roughness, hair specular rings, and cloth sheen are genuinely visible during orbit.

## Stage 2: Modular Idempotent Geometry (`build.py`)

Split into independent, re-runnable part modules (`head.py`, `body.py`, `hands.py`, `hair.py`, `outfit.py`, `accessories.py`, `materials.py`, `rig_physics.py`) with immutable iteration snapshots (`stages/iter_NN.blend`). Apply `Mirror` + `Subdivision Surface` + `Weighted Normal` cleanly.

### Mandatory Detail Standards (Universal for Any Character)
- **Sculpted 3/4 Anime Face (`head.py` + `paint.py`)**:
  - Do NOT rely solely on flat face paint on a plain sphere!
  - Sculpt subtle eye-socket concavity, gentle anime nose bridge, soft cheek/jaw curvature, curved inner eyeballs/iris planes with crisp layered highlights, and **separate 3D curved upper eyelash strips** so `04_hero_34.png` and `05_face_closeup.png` hold genuine 3D depth from every angle.
  - Match the exact eyelid arch, eye tilt, and emotional mood of the turnaround reference.
- **Natural Hands & Fingers (`hands.py`)**:
  - Model a proper beveled palm with subtle thenar (thumb-base) pad, tapered multi-segment fingers with natural knuckle joints and relaxed gentle curl — **zero thin wire/claw tubes or awkward gaps**. Always verify via `06_hands_closeup.png`.
- **Layered Hair Clumps (`hair.py`)**:
  - Build overlapping tapered curve/strip clumps (bangs, side locks, crown volume, back/ponytail layers) matching front/side/back silhouettes — never a solid sphere helmet.
- **Layered Garments (`outfit.py`)**:
  - Give collars, sleeves, pleats, hems, belts, and footwear real geometric thickness (`Solidify` / clean edge loops) and natural drape folds without inner-body clipping.

## Stage 3: Dual-Ready Layered Anime Materials (`materials.py`)

**Hard Ban:** Do NOT make every surface pure flat `ShaderNodeEmission` (looks okay only in one still frame, then turns into flat paper/plastic in 3D orbit or glTF export!).

Build **glTF-compatible Principled PBR + Stylized Anime Shading** with distinct surface responses across material classes:

| Material Class | Roughness | Specular / Special Response | Visual Goal |
|---|---|---|---|
| **Skin** | `0.62–0.70` | Soft warm terminator / subtle subsurface scatter feel, zero oily shine | Porcelain-soft anime skin |
| **Hair** | `0.38–0.48` | Anisotropic / stylized **Angel Ring** highlight band + subtle strand normal/bump | Silky dynamic sheen when orbiting |
| **Fabric / Uniform / Dress** | `0.80–0.90` | Fine woven micro-grain roughness/bump + gentle grazing `Sheen` | Tactile cloth, never flat vinyl |
| **Tights / Stockings** | `0.68–0.78` | Subtle grazing velvet sheen + soft skin-tone warmth gradient | Realistic sheer/matte knit |
| **Leather / Shoes / Belts** | `0.34–0.44` | Subtle pebble/grain normal + crisp soft specular roll-off | Semi-glossy crafted footwear |
| **Metal / Jewelry / Hardware** | `0.20–0.32` | `Metallic 0.80–0.92`, subtle warm/cool reflections | Sharp jewelry & buckle accents |

- Preserve clean **Base Color (sRGB PNG/WebP 95) + Roughness + Normal** channels so exporting to `.glb` renders richly in Three.js / Unity / Unreal / Blender alike.
- Use restrained, thin inverted-hull outlines (`Solidify` flipped normals, back-face culled) that never blotch thin fingers or eyes.

## Stage 4: Skeleton & Secondary Physics Readiness (`rig_physics.py`)

Never ship a completely rigid unrigged statue when interactive motion or physics is expected:

1. **Clean Base Humanoid Armature**: `Hips -> Spine -> Chest -> Neck -> Head`, `Shoulder -> UpperArm -> LowerArm -> Hand`, `UpperLeg -> LowerLeg -> Foot` with clean automatic/painted vertex weights (supports breathing, head-turn, and posing).
2. **Standardized Secondary Physics Chains** (named for both Blender physics & Three.js/VRM `SpringBone` runtimes):
   - Hair tips / long locks / ponytails: `J_Sec_Hair_L_01..N`, `J_Sec_Hair_R_01..N`, `J_Sec_Hair_B_01..N`
   - Skirt / coat / cape hem ring (8–12 radial chains): `J_Sec_Skirt_01..12`
   - Ribbons / ties / scarves: `J_Sec_Ribbon_01..N`
3. **Physics Weight Groups + Wind Verification**:
   - Assign smooth gradient pin/weight groups (`Pin_Hair`, `Pin_Skirt`, `Pin_Ribbon`: `1.0` at roots/waist → `0.0` at free tips/hem) and configure Blender Cloth/Soft-Body or spring-bone swing test.
   - Render a quick **wind/motion physics check frame** (`07_physics_sway.png`, e.g., gentle breeze or turn frame) to verify hair tips, ribbons, and skirt/cape hem sway naturally without clipping through legs or torso!

## 6-Iteration Visual Closed Loop

| Iteration | Focus | Mandatory Visual Gate |
|---|---|---|
| **iter_01** | Proportions, head/body blockout, base silhouette | Match front/side/back silhouette proportions |
| **iter_02** | Garment layering, pleats, shoes, accessories | Check thickness, folds, zero clipping, grounded feet |
| **iter_03** | Layered hair clumps + dedicated **Hands Polish** | Verify hair silhouette + inspect `06_hands_closeup.png` (zero claw hands) |
| **iter_04** | Sculpted 3/4 face + 3D eyelashes + iris/eye detail | Inspect `05_face_closeup.png` AND `04_hero_34.png` (depth + faithful mood) |
| **iter_05** | **Layered PBR/NPR Materials** (hair angel ring, fabric grain, leather, metal) | Orbit/3/4 lighting check — distinct surface response, zero flat paper look |
| **iter_06 / final** | **Humanoid + Secondary Physics Rigging** + wind sway check + 64-sample final & `.glb` | Verify `07_physics_sway.png` (zero leg/torso clipping) + clean glTF export |

## Common Mistakes & Hard Bans

| Mistake | Fix |
|---|---|
| Pure `Emission` flat shading everywhere | Use layered glTF-compatible PBR + stylized cel ramp (distinct skin/hair/fabric/leather/metal) |
| Skipping hand inspection → stiff claw tubes | Always include `06_hands_closeup.png` and build beveled palms + tapered jointed fingers |
| Painting eyes flat on a smooth sphere | Sculpt subtle socket concavity + curved 3D eyelash strips + verify at 3/4 view |
| Static statue with zero rig/physics | Always add humanoid skeleton + `J_Sec_*` secondary chains + `Pin_*` cloth/hair groups + sway test |
| Crushing textures to low-res JPEG or blind 98% decimation | Keep clean native topology and PNG / WebP 95 textures |

## Reusable Assets

- Turnaround slicer: `scripts/slice_turnaround.py`
- Universal CN & EN launch prompts (V2.0): `references/prompt-template.md`
