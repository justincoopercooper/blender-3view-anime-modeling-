---
name: blender-3view-anime-modeling
description: Use when building production-grade stylized anime 3D characters, outfits, or props in Blender 5.x from orthographic turnaround (front/side/back) sheets with clean topology, sculpted three-layer hair, 3D face/expression shape keys, natural hands, layered PBR-compatible anime materials, and secondary cloth/hair physics rigging.
---

# Blender 3-View Stylized Anime Modeling (V3.0)

## Overview

Turn any clean orthographic turnaround sheet (front / side / back) into a **production-grade, lightweight, rigged, expressive, and physics-ready stylized anime 3D character** in Blender 5.x — engineered for real-time 360° camera orbit, facial animation/lip-sync, and cloth/hair secondary motion in Blender, Three.js, Unity, or VRM runtimes.

**Core principle:** Measure in pixel-aligned orthographic space, build modular idempotent Python parts, run a 6-camera visual closed loop (including dedicated Face, Hands, and Hair/3/4 close-ups), sculpt volumetric three-layer anime hair and 3D facial expression Shape Keys, upgrade materials to layered glTF-compatible anime PBR/NPR shaders, and bind standardized humanoid + secondary spring-bone chains with leg/torso collision capsules.

## When to Use

- Building any stylized anime character (school uniform, fantasy dress, armor, casualwear, long/short/twin-tail hair, capes, weapons/props) from a clean orthographic turnaround sheet.
- You need a real interactive 3D asset (volumetric hair, sculpted 3/4 face + blink/expression/lip-sync Shape Keys, natural hands, rich orbit-responsive materials, and hair/cloth physics readiness) rather than a flat static render or uneditable multi-million-triangle AI scan.
- Previous attempts produced paper-thin hair strips, smooth "eggshell" crowns, flat emission shading, claw-like hands, or rigid statues with zero expressions/physics.

**When NOT to use:**
- Photorealistic human likeness scans or architectural photogrammetry.
- Multi-character full environments in one monolithic script — build each character/hero prop in an isolated workspace first.

## Stage 0: Pixel-Aligned Blueprint Preparation

1. Run `scripts/slice_turnaround.py` to split the turnaround into identical-dimension, head-to-feet Y-aligned `front.png`, `side.png`, and `back.png` inside `<workdir>/refs/`.
2. Isolate the build inside `<workdir>/` (`refs/`, `scripts/`, `stages/`, `renders/`).
3. Establish a pixel-to-meter converter in `studio.py` so every anatomical landmark maps directly from measured reference pixels:
   ```python
   S = TARGET_HEIGHT / REF_HEIGHT_PX
   def xyz(p):
       return (p[0] * S, p[1] * S, (FOOT_Y_PX - p[2]) * S)
   ```

## Stage 1: 6-Camera 85mm Studio Rig (`studio.py`)

- **Engine:** `BLENDER_EEVEE` (`10` samples for fast iteration loops; `64` samples for `final`).
- **Color Management:** `Standard` (`look='None'`) to keep anime hues crisp and luminous.
- **6 Fixed 85mm Telephoto Cameras** (eliminates wide-angle distortion):
  1. `01_front.png` — Front full-body
  2. `02_side.png` — Side profile full-body (checks posture, chest/skirt depth, and back hair volume)
  3. `03_back.png` — Back full-body (checks collar back, back hair layering, and hem rhythm)
  4. `04_hero_34.png` — 3/4 hero presentation angle
  5. `05_face_closeup.png` — Face, eyes, 3D eyelashes, bangs shadow, hair volume, and collar close-up
  6. `06_hands_closeup.png` — Dedicated close-up of hands, palm pads, and finger curvature
- **3-Point Anime Studio Lighting + Rim Light:** Warm key + cool fill + edge rim light + gentle ambient IBL so hair angel rings, fabric sheen, and leather roll-off read clearly in 360° orbit.

## Stage 2: Modular Idempotent Geometry (`build.py`)

Split into independent, re-runnable modules (`studio.py`, `atelier.py`, `head.py`, `body.py`, `hands.py`, `hair.py`, `outfit.py`, `accessories.py`, `materials.py`, `expressions.py`, `rig_physics.py`) with immutable iteration snapshots (`stages/iter_NN.blend`). Apply `Mirror`, `Subdivision Surface`, and `Weighted Normal` cleanly.

### 1. Three-Layer Sculpted Anime Hair (`hair.py` — Zero "Paper Strips" or "Eggshell Crown")
Build anime hair with true 3D sculptural volume in **3 distinct spatial layers**:
- **Layer 1 — Inner Shadow Base Cap**: Slightly recessed inner hair shell hugging the cranium so no scalp gaps ever leak through when orbiting or swaying.
- **Layer 2 — Volumetric Main Hair Clumps**: Build bangs, side locks, crown chunks, and back/ponytail locks using **diamond or crescent cross-section profiles** (thick central ridge tapering cleanly to curved tips — **never flat paper ribbons or sawtooth cutouts!**). Carve a subtle **crown part / whorl groove** so the top of the head has natural lift and volume rather than a smooth sphere/eggshell.
- **Layer 3 — Outer Flyaway Strands & Ahoge**: Add 6–12 fine, airy, gently curved loose wisps and crown stray hairs floating slightly off the main silhouette for genuine anime figure life.
- **Hair Depth & Lighting Polish**:
  - Add a subtle soft **forehead bangs cast shadow** (mesh/shader shadow onto forehead/upper cheeks) to anchor bangs spatially onto the face;
  - Apply a gentle **root-to-tip color gradient** (slightly deeper/warmer at tips and inner under-layers) plus a flowing **Angel Ring** specular band.
  - Inspect hair volume across `02_side.png`, `03_back.png`, `04_hero_34.png`, and `05_face_closeup.png`.

### 2. Sculpted 3/4 Face & 3D Expression Shape Keys (`head.py`, `paint.py`, `expressions.py`)
- **3D Facial Structure**: Sculpt subtle eye-socket concavity, gentle anime nose bridge, soft cheek/jaw contour, curved luminous eyeballs/irises with layered highlights, and **separate 3D curved upper & subtle lower eyelash strips** matching the reference sheet's exact eyelid arch and emotional mood.
- **Standardized 3D Expression & Lip-Sync Shape Keys** (ARKit / VRM / Three.js morphTarget compatible):
  - `Basis` (neutral reference expression)
  - Blink & Eye moods: `Blink`, `Blink_L`, `Blink_R`, `Joy` (smiling curved eyes + lifted mouth), `Shy` (soft brows + subtle blush mesh/vertex reveal), `Sorrow` (gently tilted brows + wistful mouth), `Serious` / `Surprised`
  - Visemes (voice lip-sync): `Vrc_A`, `Vrc_I`, `Vrc_U`, `Vrc_E`, `Vrc_O`
  - Verify blink and smile deformations cleanly without eyeballs poking through eyelids!

### 3. Natural Hands & Layered Outfits / Props (`hands.py`, `outfit.py`, `accessories.py`)
- **Hands (`06_hands_closeup.png`)**: Beveled palm + subtle thenar pad + segmented, smoothly tapered, gently curled fingers — **zero thin claw tubes or uneven gaps**.
- **Outfits**: Give collars, pleats, hems, cuffs, ribbons, belts, and footwear real thickness (`Solidify` / clean edge loops) and organic wave asymmetry with zero inner-body clipping.
- **Hero Props / Weapons (`accessories.py`)**: Build wands, swords, brooms, hats, or jewelry as clean independent parentable objects with crisp bevels and metallic/emissive accents.

## Stage 3: Dual-Ready Layered Anime Materials (`materials.py`)

**Hard Ban:** Never make the entire model flat `ShaderNodeEmission` (collapses into flat unlit paper in 3D orbit or glTF export). Build **glTF-compatible Principled PBR + Stylized Anime Shading** with distinct surface responses:

| Material Class | Roughness | Specular / Special Response | Visual Goal |
|---|---|---|---|
| **Skin** | `0.62–0.70` | Warm soft terminator / subtle subsurface warmth, zero oily glare | Soft porcelain anime skin |
| **Hair** | `0.38–0.48` | Flowing **Angel Ring** specular band + root-to-tip gradient + fine strand bump | Dimensional silky anime hair |
| **Fabric / Uniform / Dress** | `0.80–0.90` | Fine woven micro-grain + soft grazing `Sheen` | Tactile cloth, never flat vinyl |
| **Tights / Stockings** | `0.68–0.78` | Grazing velvet sheen + subtle warm skin-through gradient | Realistic matte/sheer knit |
| **Leather / Shoes / Belts** | `0.34–0.44` | Subtle leather micro-grain normal + soft semi-gloss roll-off | Crafted footwear & straps |
| **Metal / Gems / Hardware** | `0.20–0.32` | `Metallic 0.80–0.92`, sharp warm/cool specular highlights | Crisp buckles & jewelry |

- Preserve clean high-res **Base Color (sRGB PNG / WebP 95) + Roughness + Normal** maps in exported `.glb` files.
- Keep inverted-hull outlines ultra-thin and restrained (never blotching eyelashes or fingers).

## Stage 4: Humanoid Rig, Collision Capsules & Secondary Physics (`rig_physics.py`)

1. **Clean Humanoid Armature**: `Hips -> Spine -> Chest -> Neck -> Head`, `Shoulder -> UpperArm -> LowerArm -> Hand` (+ basic finger curl bones), `UpperLeg -> LowerLeg -> Foot` with smooth weights.
2. **Standardized Secondary Physics Bone Chains** (Blender + Three.js / VRM `SpringBone` ready):
   - Hair tips / side locks / twin-tails: `J_Sec_Hair_L_*`, `J_Sec_Hair_R_*`, `J_Sec_Hair_B_*`
   - Skirt / coat / cape radial ring (8–12 chains): `J_Sec_Skirt_01..12`
   - Ribbons / ties / scarves: `J_Sec_Ribbon_*`
3. **Collision Capsules & Pin Weights**:
   - Define smooth root-to-tip `Pin_*` vertex weight groups (`1.0` at roots/waist → `0.0` at tips/hem) and invisible thigh/torso collision capsules (`Col_Thigh_L/R`, `Col_Torso`) so skirt hems and long hair never clip through legs or shoulders during wind/turn motion.
4. **Physics & Expression Verification Renders**:
   - `07_physics_sway.png` — gentle breeze/turn pose verifying natural hair/ribbon/skirt sway with zero clipping.
   - `08_expressions_sheet.png` — clean contact strip (`Neutral / Blink / Joy / Shy`) verifying Shape Keys deform cleanly without eye poke-through.

## 7-Iteration Visual Closed Loop

| Iteration | Focus | Mandatory Visual Gate |
|---|---|---|
| **iter_01** | Proportions, head/body silhouette | Front/side/back pixel alignment |
| **iter_02** | Outfit layering, pleats, shoes, props | Thickness, folds, grounded feet (`Z=0`) |
| **iter_03** | **Three-layer sculpted hair** + **Hands polish** | Volumetric hair across front/side/back + `06_hands_closeup.png` |
| **iter_04** | **Sculpted 3/4 face + 3D eyelashes** + bangs shadow | `05_face_closeup.png` & `04_hero_34.png` |
| **iter_05** | **Layered glTF PBR/NPR materials** | Hair angel ring, root-to-tip gradient, cloth sheen, leather/metal |
| **iter_06** | **3D Expression & Lip-Sync Shape Keys** | `08_expressions_sheet.png` (zero eye poke-through) |
| **iter_07 / final** | **Humanoid Rig + Secondary Physics + Colliders** + 64-sample final & `.glb` | `07_physics_sway.png` + face-forward (`+Z`), rigged `.glb` with morphTargets |

## Common Mistakes & Hard Bans

| Mistake | Fix |
|---|---|
| Flat ribbon bangs + smooth "eggshell" crown | Use diamond/crescent cross-section clumps, crown part groove, outer flyaway wisps, bangs forehead shadow & tip gradient |
| Pure `Emission` flat paper shading | Use layered glTF-compatible PBR + stylized shading across all 6 material classes |
| Skipping hand inspection → stiff claw tubes | Always inspect `06_hands_closeup.png`; build beveled palms + tapered jointed fingers |
| Flat painted face with zero expression morphs | Sculpt eye concavity + 3D eyelashes + standardized `Blink/Joy/Shy/Sorrow/A-I-U-E-O` Shape Keys |
| Skirt/hair clipping during motion | Add `J_Sec_*` spring bones + `Pin_*` gradients + `Col_Thigh/Torso` collision capsules + `07_physics_sway.png` |
| Crushing textures to low-res JPEG or blind 98% decimation | Preserve clean native topology and crisp PNG / WebP 95 maps |

## Reusable Assets

- Turnaround slicer: `scripts/slice_turnaround.py`
- Universal CN & EN V3.0 launch prompts: `references/prompt-template.md`
