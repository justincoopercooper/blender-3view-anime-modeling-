---
name: blender-3view-anime-modeling
description: Use when building stylized anime 3D characters, outfits, or props in Blender 5.x from orthographic turnaround (front/side/back) sheets with fast visual-feedback iteration and clean editable topology.
---

# Blender 3-View Stylized Anime Modeling

## Overview

Turn a single orthographic turnaround sheet (front / side / back) into a studio-grade, lightweight, editable stylized anime 3D model in Blender 5.x in **4–5 visual feedback iterations (~30–40 minutes)** without relying on heavy uneditable 2M-poly AI triangle soups.

**Core principle:** Measure directly in aligned reference-image pixel space, split every anatomical/outfit component into idempotent Python modules, render 5 fixed 85mm cameras in fast 10-sample EEVEE cel-shading per iteration, and refine through visual self-critique before 64-sample final export.

## When to Use

- Building a stylized anime character, outfit, or hero prop from a clean orthographic turnaround sheet (front/side/back).
- You need clean, lightweight, editable quad-dominant topology (`< 5 MB` `.blend`/`.glb`) instead of uneditable multi-million-triangle scans.
- Previous Blender automation attempts produced clay blocks, blurry UV patches, misaligned proportions, or stalled on slow high-sample PBR renders.

**When NOT to use:**
- Photorealistic human likeness or scanned real-world architecture (use PBR/photogrammetry workflows instead).
- Complex multi-character scenes in a single pass — build each character/hero prop in an isolated workspace first, then assemble.

## Mandatory Pre-Flight: Pixel-Aligned 3-View Slicing

Never feed an unaligned, text-cluttered sheet directly into Blender and guess proportions.

1. Run `scripts/slice_turnaround.py` on the turnaround image to produce identical-dimension, head-to-feet Y-aligned `front.png`, `side.png`, and `back.png` inside `<workdir>/refs/`.
2. Lock a **single-asset isolated workspace** (`<workdir>/`) with subdirectories:
   ```text
   <workdir>/
     refs/        # full_turnaround, front.png, side.png, back.png
     scripts/     # modular idempotent part builders + build.py
     stages/      # immutable iter_01.blend .. iter_NN.blend
     renders/     # iter_01/ .. iter_NN/ and final/
   ```
3. Establish a **pixel-to-meter coordinate converter** in `studio.py` so every vertex maps straight from measured reference pixels:
   ```python
   S = TARGET_HEIGHT / REF_HEIGHT_PX  # e.g. 1.62 / 1608
   def xyz(p):
       # p = (x_right_px, y_depth_px, z_down_px)
       return (p[0] * S, p[1] * S, (FOOT_Y_PX - p[2]) * S)
   ```

## Core Architecture (Speed + Quality Engine)

### 1. Fast 5-Camera 85mm EEVEE Cel Rig (`studio.py`)
- **Engine:** `BLENDER_EEVEE` (never waste iteration minutes on noisy Cycles path tracing).
- **Color Management:** `view_transform = 'Standard'`, `look = 'None'` — prevents Filmic/AgX from turning crisp anime colors muddy/grey.
- **Samples:** `10` samples for `iter_01..iter_05` (~5 seconds for all 5 angles); `64` samples for `final`.
- **5 Fixed 85mm Cameras** (telephoto eliminates wide-angle facial distortion):
  1. `01_front.png` — Front full-body
  2. `02_side.png` — Side profile full-body
  3. `03_back.png` — Back full-body
  4. `04_hero_34.png` — 3/4 hero presentation angle
  5. `05_face_closeup.png` — Face, eyes, hair fringe, and collar close-up
- **3-Point Anime Lighting:** Warm key light + cool fill + subtle rim light on a clean pearl/studio background.

### 2. True Anime Cel Shader (`atelier.py`)
Avoid realistic Principled BSDF plastic glare. Use a clean diffuse-to-ramp cel shader with explicit hex palette stops (`base`, `shade`, `light`):

```python
def dye(name, colour, shade=None, light=None):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    tree = m.node_tree
    tree.nodes.clear()
    out = tree.nodes.new('ShaderNodeOutputMaterial')
    em = tree.nodes.new('ShaderNodeEmission')
    tree.links.new(em.outputs[0], out.inputs[0])
    em.inputs[0].default_value = linear(colour)
    if shade:
        diff = tree.nodes.new('ShaderNodeBsdfDiffuse')
        diff.inputs[0].default_value = (1, 1, 1, 1)
        s2r = tree.nodes.new('ShaderNodeShaderToRGB')
        bw = tree.nodes.new('ShaderNodeRGBToBW')
        ramp = tree.nodes.new('ShaderNodeValToRGB')
        ramp.color_ramp.interpolation = 'EASE'
        ramp.color_ramp.elements[0].position = 0.16
        ramp.color_ramp.elements[0].color = linear(shade)
        ramp.color_ramp.elements[-1].position = 1.0
        ramp.color_ramp.elements[-1].color = linear(light or colour)
        tree.links.new(diff.outputs[0], s2r.inputs[0])
        tree.links.new(s2r.outputs[0], bw.inputs[0])
        tree.links.new(bw.outputs[0], ramp.inputs[0])
        tree.links.new(ramp.outputs[0], em.inputs[0])
    return m
```

### 3. Modular Idempotent Part Scripts + Immutable Iterations (`build.py`)
Split geometry into separate, re-runnable modules:
- `studio.py` — scene reset, reference planes, 5 cameras, lighting, grounding & height registration
- `atelier.py` — reusable mesh helpers, idempotent collection replacement, cel shader factory
- `head.py` & `body.py` — head silhouette, torso, limbs, hands (`Mirror` + `Subdivision Surface` + `Weighted Normal`)
- `outfit.py` / `blouse.py` / `skirt.py` / `shoes.py` — layered clothing thickness, pleated skirts with natural wave hem, collar piping, footwear
- `hair.py` — individual sculpted/curved anime hair clumps (fringe, side locks, back volume, curled tips — **never a single sphere helmet**) + crisp inverted-hull/solidify linework
- `paint.py` & `finish.py` — high-resolution procedural/painted anime face & eye texture (iris gradients, highlights, lashes, subtle blush) + final outline pass

Enforce immutable checkpoints in `build.py` (`if (stages / f"{tag}.blend").exists(): raise FileExistsError(...)`) so every iteration preserves history cleanly.

## 5-Iteration Visual Closed Loop

Never deliver after a single build script. Inspect all 5 rendered images against `refs/front.png`, `refs/side.png`, and `refs/back.png` every round:

| Iteration | Focus | Mandatory Visual Gate |
|---|---|---|
| **iter_01** | Proportions, head/body blockout, base garments | Match silhouette width, waist height, and limb lengths against front/side orthos |
| **iter_02** | Outfit layering, skirt pleats, collar stripes, hands & shoes | Verify clean pleat rhythm, hem wave, zero torso/sleeve clipping, grounded feet |
| **iter_03** | Layered anime hair clumps (fringe, side locks, back crown) | Match curled hair tips and volume silhouette across front, side, and back views |
| **iter_04** | High-res anime face/eye painting + cel shading + linework | Check `05_face_closeup.png` for crisp eyes, highlights, nose shadow, and clean outlines |
| **iter_05 / final** | Micro-adjustments, 64-sample final render + GLB export | Zero clipping, face-forward orientation (`+Z` in glTF), feet at `Z=0`, clean GLB export |

## Common Mistakes & Hard Bans

| Mistake | Fix |
|---|---|
| Guessing 3D coordinates in meters without measuring orthos | Convert directly from aligned reference pixel coordinates via `xyz()` |
| Using Filmic/AgX + raw Principled BSDF for anime | Switch to `Standard` view transform + `ShaderToRGB` EASE ColorRamp cel shader |
| Modeling hair as one smooth helmet blob | Build overlapping layered curve/strip hair clumps matching front/side/back tip silhouettes |
| Using Cycles high samples during early geometry loops | Use 10-sample `BLENDER_EEVEE` for `iter_01..iter_05`, reserve 64 samples for `final` |
| Crushing textures to low-res JPEG or blind 98% decimation | Keep native clean topology and lossless/high-quality PNG or WebP 95 textures |
| Overwriting previous `.blend` before inspecting | Require fresh `iter_NN` tags and inspect all 5 angles before advancing |

## Reusable Assets

- Turnaround slicer: `scripts/slice_turnaround.py`
- Ready-to-paste bilingual launch prompts: `references/prompt-template.md`
