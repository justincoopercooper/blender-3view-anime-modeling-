# blender-3view-anime-modeling

A source-aware **V5.2 reconstruction skill** for building editable stylized anime characters in Blender from supplied artwork. It combines component-level 3-view prep/image generation, reference-model structural study & topology/rig reuse, per-part modeling or multi-view image-to-3D assembly, mandatory retopology & anime face normal smoothing, fixed-frame visual fit, and 4 explicit human review gates.

## Package Contents

```text
blender-3view-anime-modeling/
├── SKILL.md                         # V5.2 workflow and acceptance contract
├── SKILL_V4_5.archive.md            # Preserved previous skill
├── README.md                        # Overview and quick start
├── scripts/
│   ├── slice_turnaround.py          # Slicer for clean, evenly spaced sheets
│   ├── compare_fixed.py             # Fixed pixel-frame QA comparison
│   └── compare_turnaround.py        # Legacy subject-normalizing comparison
└── tests/
    └── test_compare_fixed.py        # Tests for fixed-frame metric behavior
```

This package does not ship a model or a material library. V5 requires the agent to inventory assets that actually exist in the project and configured Blender libraries before making replacements. When Blender MCP asset tools are enabled, it checks their status, searches and previews matching assets, verifies license/provenance, imports only a suitable result, and validates scale and material assignment.

## Workflow

1. **Phase 0 (Delivery Profile)**: Auto-adapt topology, shading, and rig standards for web/game `.glb`, Blender still/turntable render, or animatable `VRM`/`PMX`/`Unity`.
2. **Phase 1 (Component 3-View & Reference Study/Reuse)**: Preserve canonical views, prepare component crops or isolated white-background component 3-views (`refs/components/`), and study/reuse user-supplied reference models' clean topology/rig/shaders while rebuilding character-defining hair/face/outfits (**Gate 1**).
3. **Phase 2 (Fixed Camera Registration)**: Lock image coordinates, scale, and orthographic QA cameras.
4. **Phase 3–4 (Hybrid Base + Component Blockout & Retopology)**: Start heads/bodies from clean anime topology (never blind Python face sculpting); feed component 3-views to multi-view image-to-3D when needed, apply mandatory retopology/cleanup, and assemble into 5 standard collections (`01_Head_Face` .. `05_Props`) (**Gate 2**).
5. **Phase 5 (Anime Shading & Normal Smoothing)**: Apply source-led colors, clean smoothed/transferred anime face normals, and target-compatible materials (**Gate 3**).
6. **Phase 6–8 (Production Features & Export QA)**: Add requested expressions/rig/physics, verify reopened `.blend` and exports (**Gate 4**).

There is no automatic likeness pass. Numeric metrics diagnose discrepancies; user approval determines whether likeness is acceptable.

## QA Comparison

Use `compare_fixed.py` for same-resolution source/render pairs. It rejects dimension mismatches and does not independently crop, resize, or center the subjects.

```bash
python scripts/compare_fixed.py \
  --reference-dir ./my_character/refs \
  --render-dir ./my_character/renders/blockout/iter_01 \
  --output-dir ./my_character/qa/iter_01 \
  --landmarks ./my_character/qa/landmarks.json
```

`compare_turnaround.py` is retained for compatibility with the previous skill. It normalizes each subject to its own bounding box; do not use its overlays or scores to assess fixed-camera alignment or likeness.

Run the focused QA helper tests with:

```bash
python -m unittest discover -s tests -v
```
