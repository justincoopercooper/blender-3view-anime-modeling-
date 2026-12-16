# blender-3view-anime-modeling (V6.2)

Build anime characters in Blender through a four-round relay (`R1 -> R3 -> R2 -> R4`). Start from the artwork and a character name. Gate 1 presents component images and a reuse plan even when an optional reference GLB lacks rigging and expressions.

For missing 2D views, open **GPT Image Playground**. The skill prefers `gpt-image-playground` with the original art as input and 2K output where supported. If unavailable, the fallback is `codex-image2` with a user-selected model. External uploads need explicit approval for the provider. Review generated views against the originals at Gate 1. See [the reference workflow](SKILL.md#reference-image-generation).

## Local studio edition

The public repository includes the workflow and discovery tools. For a private installation, copy the authorized studio kit's `assets/`, `skills/` and `viewer/` beside `SKILL.md` and place its original README there as `STUDIO.md`. Keep these resources private. Alternatively keep the original studio separate in `anime-character-studio/` near your project or set `ANIME_CHARACTER_STUDIO` to its root. No per-character path configuration is required for a standard installation.

From the project, run `python <skill-dir>/scripts/discover_assets.py --character nova` with Python 3.11+. Optional arguments include `--actor female`, `--model relative/path.glb` and `--studio ../studio`. The report separates donor candidates, optional references, artwork, guides, viewer and proposed workspace. Check donor compatibility in Blender before reuse. Keep local report paths out of published files.

## Package Contents

```text
blender-3view-anime-modeling/
├── SKILL.md                         # V6.2 4-round relay workflow & acceptance contract
├── SKILL_V4_5.archive.md            # Archived V4.5 skill
├── README.md                        # Overview and quick start
├── README_V4_5.archive.md           # Archived V4.5 README
├── scripts/
│   ├── discover_assets.py           # Read-only local discovery and GLB classification
│   ├── slice_turnaround.py          # Slicer for clean, evenly spaced sheets
│   ├── compare_fixed.py             # Fixed pixel-frame QA comparison
│   └── compare_turnaround.py        # Legacy subject-normalizing comparison
└── tests/
    ├── test_discover_assets.py      # Donor discovery and Gate 1 regression tests
    └── test_compare_fixed.py        # Unit tests for fixed-frame metric behavior
```

> **Note on Binary Assets:** This public skill package ships workflow specifications and QA scripts only—no restricted third-party `.blend`, `.vrm`, or `.pmx` binaries are included. Keep local Clean Core or reference models strictly in your private local studio directory.

## Key V6.2 Capabilities

1. **Phase 0 Delivery Profiles**: Automatically adapts topology, shaders, and rig/physics requirements for **Web/Game `.glb`**, **Blender Still/Turntable Render**, or **Animatable `VRM 1.0 / PMX / Unity`**.
2. **Component 3-Views & Reference Study/Reuse (Gate 1)**: Preserves immutable canonical art, prepares derived crops or isolated **pure-white-background full-color** component 3-views (`refs/components/`), and studies/reuses clean base topology/rigs/shaders from local Clean Core or user-supplied reference models while rebuilding character-defining hair, face, and outfits.
3. **R1 Bald Head, 5-Layer Eyes & Dual-Mask QA**: Builds a clean quad bald head (via Tripo P2, local Hunyuan3D-2 + retopology, or Clean Core fit—never blind Python face sculpting), closable eyelids, 5-layer eyes + 5 independent eye controls, transferred expressions, and Mask A (eye opening) / Mask B (eyeliner & lashes) ~1 px red-cyan diff checks.
4. **R3 Smooth-Crown Volumetric Hair**: Native Blender scalp cap, continuous dome crown, baked spherical-proxy **Normal Transfer** (eliminating crown seams), hidden roots, secondary hair bones, and BVH zero-intersection checks.
5. **R2 Seamless Mid-Neck Weld & Body (Gate 2)**: Proportion/neck-length/barefoot calibration, all-quad shared-vertex mid-neck weld, 5-direction raking-light clay inspection, 53-bone humanoid + 30 fingers + 18 VRM presets + SpringBone colliders.
6. **R4 Layered Outfits, Plan A Body Masking & Shading (Gates 3–4)**: Inner-to-outer garments (native Blender or textured component multi-view 3D -> retopology + texture baking), zero-face-deletion `Mask.*` body protection, removable `Outer.*` layers, 0 UV overlap, clean anime face normals, unified `Z=0` shoe grounding, multi-pose BVH checks, dual-process readback, and offline `review/index.html`.

## QA Comparison & Tests

Use `compare_fixed.py` for same-resolution source/render pairs:

```bash
python scripts/compare_fixed.py \
  --reference-dir ./my_character/refs \
  --render-dir ./my_character/renders/blockout/iter_01 \
  --output-dir ./my_character/qa/iter_01 \
  --landmarks ./my_character/qa/landmarks.json
```

Run the unit tests with:

```bash
python -m unittest discover -s tests -v
```
