# blender-3view-anime-modeling (V6.3)

Build anime characters in Blender through a four-round relay (`R1 -> R3 -> R2 -> R4`). When continuing a user-supplied model, preserve it as the primary appearance source, choose the animation deformation foundation separately, and deliver an editable visual checkpoint before broad audits. Animation remains a delivery requirement: prove representative motion early, then complete the rig, expressions, secondary motion and export checks in their owning stages.

For missing 2D views, open **GPT Image Playground**. The skill prefers `gpt-image-playground` with the original art as input and 2K output where supported. If unavailable, the fallback is `codex-image2` with a user-selected model. External uploads need explicit approval for the provider. Review generated views against the originals at Gate 1. See [the reference workflow](SKILL.md#reference-image-generation).

## Studio Installation

Clone the whole repository into your client's skills directory as `blender-3view-anime-modeling`. All 39 studio files are included directly. The original studio README is [STUDIO.md](STUDIO.md). Discovery uses the bundled female and male templates by default. An existing `anime-character-studio/` near the project or an `ANIME_CHARACTER_STUDIO` override also works.

Both VRMs specify local preview only and disable redistribution in their metadata. The repository grants no additional rights. Check the applicable permissions before use and keep the viewer on loopback.

From the project, run `python <skill-dir>/scripts/discover_assets.py --character nova` with Python 3.11+. Optional arguments include `--actor female`, `--starting-model relative/path.glb`, `--model relative/reference.glb` and `--studio ../studio`. A named starting model is reported as an appearance source even when no skin or morph data is detected; that is not a claim that it is animation-ready. Check donor compatibility in Blender before reuse. Keep local report paths out of published files.

## Package Contents

```text
blender-3view-anime-modeling/
├── SKILL.md                         # V6.3 continuation route, relay workflow & staged acceptance
├── SKILL_V4_5.archive.md            # Archived V4.5 skill
├── README.md                        # Overview and quick start
├── README_V4_5.archive.md           # Archived V4.5 README
├── STUDIO.md                        # Original studio guide
├── skills/                          # Pipeline and four round guides
├── viewer/                          # Offline viewer, sources and both VRM copies
├── assets/clean_core/               # BLEND and VRM templates, anchors, expressions and checksums
├── scripts/
│   ├── discover_assets.py           # Read-only local discovery and GLB classification
│   ├── slice_turnaround.py          # Slicer for clean, evenly spaced sheets
│   ├── compare_fixed.py             # Fixed pixel-frame QA comparison
│   └── compare_turnaround.py        # Legacy subject-normalizing comparison
└── tests/
    ├── test_discover_assets.py      # Donor discovery and Gate 1 regression tests
    └── test_compare_fixed.py        # Unit tests for fixed-frame metric behavior
```

## Key V6.3 Capabilities

1. **Phase 0 Delivery Profiles**: Adapts topology, shaders, rig and physics requirements for **Web/Game `.glb`**, **Blender Still/Turntable Render**, or **Animatable `VRM 1.0 / PMX / Unity`**.
2. **Progress-First Supplied-Model Route**: Delivers an editable visible improvement early, preserves useful starting geometry, and selects a separate deformation foundation when the input lacks compatible rigging.
3. **Component 3-Views & Reference Study/Reuse (Gate 1)**: Preserves immutable canonical art, prepares only needed derived crops or approved **pure-white-background full-color** component 3-views (`refs/components/`), and adapts Clean Core or supplied geometry without treating a static starting model as disposable.
4. **R1 Head, 5-Layer Eyes & Expression Transfer**: Reuses a suitable supplied head or fits a clean quad base, builds closable eyelids and 5-layer eyes, proves pilot expressions, then completes the expression inventory after topology is stable.
5. **R3 Smooth-Crown Volumetric Hair**: Reuses/reshapes supplied hair first, builds missing volumes, then adds secondary hair bones and representative movement/intersection checks.
6. **R2 Seamless Mid-Neck Weld & Body (Gate 2)**: Proportion and neck calibration, shared-vertex weld, humanoid rig, finger motion, VRM presets and SpringBone in the body/assembly milestones.
7. **R4 Layered Outfits, Body Protection & Shading (Gates 3–4)**: Layered garments, removable `Outer.*` pieces, UV/shading checks, multi-pose tests, final dual-process readback and offline `review/index.html`.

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
