---
name: blender-3view-anime-modeling
description: Reconstruct stylized anime characters in Blender from supplied views with component-level 3-view prep/image generation, reference-model study & topology/rig reuse, per-part modeling or multi-view image-to-3D assembly, mandatory retopology & anime face normal smoothing, fixed-camera fitting, and 4-gate visual review.
---

# Blender Anime Character Reconstruction (V5.2)

## Purpose and Limits

Use this skill to create an editable stylized 3D interpretation of supplied character art. The goal is the best-supported match to the supplied views while keeping the model coherent from views that were not supplied.

This skill does not promise "1:1", "100% faithful", or a fidelity percentage. Sparse drawings do not uniquely determine hidden geometry, perspective, or materials. The workflow can guarantee traceable references, fixed comparison conditions, visible discrepancies, deliberate asset selection, and honest review gates; it cannot guarantee that a user will consider the result sufficiently similar.

Separate these outcomes throughout the project:

- **Source-view fit:** How well the model matches each authoritative supplied view.
- **Character likeness:** Whether the result reads as the same character to the user.
- **Unseen-view coherence:** Whether the volume, construction, and style remain plausible in unsupported views.
- **Production readiness:** Whether the editable file, materials, rig, and exports meet the requested technical target.

Do not use success in one category as proof of success in another.

### Research Basis

The 2026 paper *3D Character Reconstruction from Hand-drawn Model Sheets* uses a generated base mesh, drawing decomposition, cross-view alignment, and layered appearance reconstruction. It reports appearance fidelity, geometric alignment, and novel-view consistency separately. Treat this as evidence for a staged hybrid workflow, not as a universal guarantee or a requirement to use that paper's implementation. DOI: `10.1111/cgf.70323`.

## Operating Rules

1. Treat user-supplied source art as immutable. Keep a manifest of source files and make derived crops, masks, and annotations as separate files.
2. Classify every visual input as `canonical`, `derived`, `generated hypothesis`, or `model render`. Generated material never silently becomes canonical.
3. Do not invent unseen details with confidence. Record uncertainty and ask only when the choice materially affects the model or its intended use.
4. Do not claim likeness acceptance from an IoU, edge score, render count, technical checklist, or agent self-review. The user owns the likeness gate.
5. Do not add detail to compensate for a major proportion, silhouette, or face mismatch.
6. Use the user's named project directory. Do not change unrelated files or take over an unidentified live Blender scene. Prefer a separate background Blender process for isolated work.
7. Never send source art to an external service without explicit user approval. When the user asks to reuse available assets, relevant no-cost CC0 assets may be imported; use CC-BY only when required attribution can be delivered. Ask before paid, commercial-restricted, or unclear-license assets.
8. Keep scripts repeatable and outputs attributable to an iteration. Do not overwrite the last reviewed checkpoint.

When Blender MCP is available, call `get_addon_status` once before deciding which asset libraries or generators are usable. Before any operation in the live scene, call `get_scene_info` and confirm the open file belongs to this project. If the scene is unknown or belongs elsewhere, do not modify it; use a project-local background Blender process.

## Workflow Overview

| Phase | Work | Exit evidence |
|---|---|---|
| 0. Brief | Establish target use, fidelity priorities, output requirements, and external-service permission | Short project brief |
| 1. Source and asset audit | Inspect canonical views and inventory relevant reusable assets | `reference_manifest.md`, `asset_manifest.md`, uncertainty list |
| 2. Registration | Establish image coordinates, axes, scale, and fixed QA cameras | Camera/registration record and reference planes |
| 3. Candidate blockout | Establish a compliant anime head/body base or component-level blockout (and optional per-part image-to-3D candidates) | Same-frame clay renders; user selects direction |
| 4. Shape fitting | Fit head/hair/body/garment components independently, fixing largest multi-view and identity errors before details | Fixed-frame overlays, measurements, mismatch list |
| 5. Appearance | Apply source-led colors, linework, materials, and reused texture/node assets | Neutral and styled renders |
| 6. Production features | Add requested topology, expressions, rigging, physics, or accessories | Feature-specific tests |
| 7. Handoff | Reopen and test the editable file and requested exports | Technical QA report and user-approved final renders |

Phases are gates, not a fixed number of iterations. A project that only needs a static character should not be forced through rigging or physics.

### Standard 4 Human-in-the-Loop Gates
Pause for user visual sign-off at these four checkpoints (autonomous small-step fitting/retopology is allowed between gates):
1. **Gate 1 — Component 3-View & Reference Plan:** Approve component crops/generated single-part 3-views (`refs/components/`) and the reference-model study/reuse plan.
2. **Gate 2 — Head + Full-Body Clay Blockout Assembly:** Judge character likeness and silhouette in fixed-frame clay renders before detailed shading.
3. **Gate 3 — Color & Anime Shading Review:** Verify clean face normals, toon/PBR material readability, and source color match.
4. **Gate 4 — Final Export & Technical Acceptance:** Confirm reopened `.blend` and target runtime exports (`.glb` / `.vrm` / `.pmx` / renders).

## Phase 0: Brief and Safety

Record:

- Project root and canonical source paths.
- Intended use and **delivery profile** (automatically switch topology, shading, and rig standards in Phase 0):
  - **Web / Game Runtime (`.glb`)**: lightweight retopologized meshes, Three.js/WebGL-compatible Principled PBR or baked toon textures, clean Draco/WebP export checks.
  - **Blender Still / Turntable Render**: Blender-native anime toon/SDF shaders, custom face normals, and outline modifiers allowed without real-time export constraints.
  - **Animatable Character (`VRM` / `PMX` / `Unity`)**: clean quad deformation loops, standard humanoid rig, named facial expression shape keys, and secondary hair/skirt physics checks.
- Priorities when requirements conflict: source-view likeness, coherent 360-degree volume, exact illustration style, editability, runtime performance.
- Required deliverables and supported formats.
- Whether cloud image/3D generation or paid/restricted asset downloads are allowed. If the user asks to reuse assets, suitable no-cost CC0 assets are allowed; CC-BY assets require deliverable attribution.
- Which Blender session, if any, is known to belong to this project.

If the user has already supplied these facts, do not ask again. If a conflict is likely to change the result, show the trade-off and ask before committing to a representation.

## Phase 1: Source and Asset Audit

### Source audit

Visually inspect every supplied view before modeling. Create `reference_manifest.md` with:

- File path, dimensions, color mode, and whether the view is front, side, back, or another angle.
- Whether it is an orthographic design view, a perspective illustration, or uncertain.
- Subject bounds, visible landmarks, occlusions, and apparent alignment differences.
- Which details are directly supported, inferred, or unknown.
- Any contradictions between views and the chosen authority for each conflict.

Do not regenerate full-body supplied views merely because this skill can generate images. When the user lacks an angle or detail, first decide whether it is needed for the requested output. Ask for an authoritative drawing when the missing feature is identity-critical. If the user explicitly wants a generated proposal, label it as a hypothesis, compare it to the canonical art, and never use it as a measurement source without approval.

### Component-Level Reference Prep and Image Generation

Anime characters fail when treated as a single fused surface. Before modeling or running image-to-3D, decompose the character into editable components and prepare component-level references under `refs/components/`:

- **Standard anime component breakdown** (adapt to the design; omit unused parts):
  1. **Head & Face (`01_Head_Face`)**: `head_base` (skull/jaw/neck envelope), `eyes` (eye whites, iris, highlight as separate layers/materials), `brows_lashes` (eyelashes, eyebrows, eyeliner), `mouth_interior` (cavity/teeth if needed).
  2. **Hair (`02_Hair`)**: `hair_base` (scalp cap), `hair_front` (bangs/fringe clumps), `hair_side` (cheek-framing clumps), `hair_back` (rear envelope, ponytails, or braids).
  3. **Body & Extremities (`03_Body_Hands_Shoes`)**: `body_base`, `hands`, `socks_shoes`.
  4. **Garments (`04_Garments`)**: `top_garment` (shirt/jacket/collar/sleeves), `neckwear` (tie/ribbon/scarf), `lower_garment` (skirt/pleats/trousers with real layer separation).
  5. **Props & Accessories (`05_Props`)**: hairpins, emblems, bags, weapons, or floating accessories.
- **Derived component crops (`derived`)**: Crop high-resolution, clean-boundary views of individual components (e.g., `head_front/side/back`, `collar_tie`, `skirt`, `shoes`, `prop`) from the canonical turnaround without modifying the original sheet.
- **Optional component-level image generation (`generated hypothesis`, requires explicit user approval if external)**: When a specific garment, hair rear/side layer, shoe, or prop is occluded or lacks clean multi-angle views, generate **isolated, clean white-background component orthographic/3-view sheets** (front/back/side of one component per sheet, neutral lighting, matching the canonical style) rather than regenerating the whole character. Label every generated sheet as `generated hypothesis`, verify silhouette/proportions against the canonical full-body views, and pause at **Gate 1** before feeding it to 3D generation or detailed modeling.

### User-Provided Reference Models (Study & Reuse Protocol)

When the user supplies one or more reference 3D models (`.pmx`, `.vrm`, `.blend`, `.glb`, `.fbx`), treat them as **both a structural study source and a topology/rig/shader reuse candidate** under clear boundaries:

1. **Isolated structure study (always first)**: Load the reference model in a separate background Blender process (using `mmd_tools` for `.pmx`, VRM importer for `.vrm`, etc.) to document its component breakdown, polygon budget, head/face topology loops, face normal smoothing method, material slots/shader setup, rig hierarchy, expression shape keys, and physics setup without modifying the original file.
2. **Reuse the clean foundation, rebuild character-defining identity (anti-reskin rule)**:
   - **Prefer reusing / adapting**: clean anime head/face edge-loop topology, body proportions, hands/shoes, humanoid skeleton/weights, and anime toon shader / normal-transfer setups.
   - **Must rebuild or heavily reshape to canonical 3-views**: hair clumps/bangs, eye shapes & facial textures, signature outfits/collars/pleats, and distinctive accessories—never turn the target character into a lazy reskin of the reference model.
3. **Provenance & usage scope**: Record the reference model's path, readme/comment terms, and intended distribution scope in `asset_manifest.md` (e.g., personal local non-commercial edit/study vs. CC0/VRoid publishable asset) so restricted components are never accidentally redistributed.

The bundled `slice_turnaround.py` is only for clean, evenly spaced, light-background sheets with a known view order. Check its output visually, retain the original sheet, and do not trust automatic segmentation if labels, shadows, props, or overlapping figures are present. Crop manually with recorded pixel bounds when necessary.

### Asset and material discovery

Before building a component or creating its material from scratch, search relevant, bounded locations in this order:

1. The active project: existing `.blend` files, collections, linked libraries, textures, node groups, meshes, and prior approved renders.
2. This skill package and sibling project assets explicitly supplied by the user.
3. Blender Asset Browser libraries configured in Blender preferences and any asset folders the user names.
4. Installed local tools or libraries that can provide a suitable asset without sending source art elsewhere.
5. External asset libraries when the user's request covers asset reuse and the license is compatible. A request to reuse available assets covers suitable no-cost CC0 assets and CC-BY assets when attribution can be delivered; it does not authorize cloud image/3D generation or paid/restricted assets.

Look for assets that match the actual need: base anatomy, hands, shoes, hair curves/cards, garment pieces, props, eye or skin shaders, cloth/leather textures, procedural nodes, outline setups, HDRIs, brushes, and retopology helpers. A matching material or node group is as useful as a mesh.

For every selected asset, record its path/source, intended use, license/provenance, scale, topology/UV requirements, required edits, and whether it survives the target export. Reuse an asset only if its shape, style, quality, and rights are suitable. Do not import an asset library wholesale or use a convenient generic base that makes the character less recognizable. If no suitable asset exists, say so in the manifest and create only the needed component.

Do not assume that this skill package contains ready-made models or materials. Inventory its actual files. Do not report an asset as available until it has been found and inspected.

### Blender MCP Asset Search

If Blender MCP exposes asset tools, use them instead of guessing what is installed:

1. Read `get_addon_status` and record which libraries and generators are enabled.
2. Search enabled libraries with `search_assets` using a component-specific query. Prefer `polyhaven` for CC0 PBR textures/HDRIs; inspect `sketchfab` and `polypizza` results for specific props or reusable components. Use previews before importing when available.
3. Verify the exact asset page/license before use. Use suitable CC0 assets directly. Use CC-BY only when the credit can be included in `asset_credits.md` and the target permits it. Sketchfab licenses vary; do not use non-commercial, paid, restricted, or unclear-license assets without approval.
4. Import only a selected result with `import_asset`. For Poly Haven textures, provide the target object(s) in `apply_to` so the created material is actually assigned. Choose resolution for the intended camera distance, not the maximum by default.
5. Check the imported result in Blender: world bounding box, orientation, material assignment, UVs, visible scale, and target-format compatibility. Asset tools may return models at arbitrary scale.
6. Record the asset ID/source, license, intended objects, edits, and required credit in `asset_manifest.md`; keep a user-facing `asset_credits.md` whenever attribution must ship with the project.

Search and preview before import. A search result is not an asset in the scene. Do not use a complete third-party character as a shortcut for a character-specific reconstruction unless the user explicitly requests that approach. A generated object is one component candidate, not a whole finished scene; generation may cost credits, so confirm the specific paid action before calling it.

## Phase 2: Registration and QA Cameras

1. Establish the character axis, ground plane, target scale if known, and a camera for every authoritative view.
2. Use orthographic projection only when supported by the source. If the original drawing has perspective, document the approximation instead of calling it a true orthographic blueprint.
3. Keep render resolution, camera transforms, orthographic scale, pose, and framing unchanged across iterations.
4. Prefer rendering at the exact source image dimensions. If input dimensions differ, define and record one explicit image-to-world/image-to-render transform for that view, then freeze it. Never crop each subject to its own bounding box, scale each render to fill a canvas, or independently recenter reference and render before comparison.
5. Map pixels to Blender units from known height or landmarks only after validating the image bounds and foot/ground line. Use one global character scale; do not fit each view's height independently.
6. Save camera names and transform values in `qa/camera_registration.json` or an equivalent project record.

Perspective hero cameras are for presentation only. They do not replace the fixed cameras used to judge supplied views.

## Phase 3: Candidate Blockout

Start with the least expensive useful representation: a gray/clay blockout with broad body volumes, head volume, and major hair and clothing masses. Do not begin with final textures, detailed hair strands, rigging, physics, or high-sample renders.

Choose the starting representation per component rather than forcing one method onto the entire character:

- **Head & Face (highest priority — hybrid base first, no blind Python sculpting)**: **Never** sculpt an anime face from scratch using blind Python primitives. Prefer starting from a clean anime-topology base head/body (a user-exported **VRoid Studio `.vrm`**, a CC0/MIT anime base mesh, or the clean head/body topology of a user-provided reference model under its allowed scope), then fit its silhouette and landmarks to the canonical 3 views. Only fall back to component-level multi-view image-to-3D + retopology when no suitable base mesh is available.
- **Hair**: Build as separate, editable clump meshes/curves (`hair_base`, `hair_front`, `hair_side`, `hair_back`) rather than a fused helmet or AI-generated solid blob.
- **Body, Garments, Shoes & Props**: Reuse a clean base mesh, build layered blockouts directly in Blender, or use **component-level multi-view image-to-3D** (below) for complex garments, shoes, or props, followed by **mandatory retopology/cleanup**.
- **Full-body image-to-3D meshes (e.g., Hunyuan3D / TRELLIS)**: Treat a full-body generated mesh as a **3D proportion/volume reference** or raw geometry donor for garments/props only—never as a finished anime face or fused raw high-poly blob.

If comparing a generated mesh to a base-fitted or hand-built blockout, put both in isolated candidate files and render them with identical cameras and materials. A generated mesh is a proposal for volume/topology, not a finished likeness. Do not adopt its face, hair, texture, or hidden details without checking against the source.

### Optional Multi-View & Component-Level 3D Generation Protocol

Before using an image-to-3D tool, inspect the provider-specific tool schema and current official documentation. Do not assume every Blender generator accepts multiple views: some MCP providers accept one image while another may accept a view folder. Never combine the official views into a collage to work around a single-image endpoint.

When an approved local or cloud provider (preferring free local multi-view engines such as local Hunyuan3D-2/2.1, TRELLIS, or TripoSG before paid cloud APIs) is used:

- **Generate clean component 3-views first**: Before feeding a complex garment, skirt, shoe, or prop into image-to-3D, prepare clean multi-view images (`front`, `back`, `left`, `right`) under `refs/components/<part>_*.png` (cropped from canon or approved hypothesis sheets) so the 3D generator has multi-angle geometric constraints instead of guessing from one image.
- **Prefer component-level generation over single-blob full-body generation**: Generate complex pieces separately in **geometry-only/white-mesh** mode first, then **mandatory retopology/decimation and stray-face cleanup** in Blender before assembling onto the master character. Never ship raw uncleaned high-poly AI meshes as final assets.
- Send separate, unmodified canonical images (or clearly labeled component views) with explicit view labels (`front`, `back`, `left`, `right`); do not pass unverified generated images as canonical views.
- Keep generated outputs isolated from the approved master model. Record provider, model/version, target component, inputs, output path, cost/credit use, scale/orientation adjustments, and known errors.
- Recheck generated scale and facing in Blender, clean/retopologize into clean component collections, and run the same fixed-frame comparisons as for any other blockout.

As checked on 2026-12-15, Tencent TokenHub's [Hy3D 3.6 guide](https://cloud.tencent.com/document/product/1823/141364) documents `multi_view_images` and a `Geometry` white-mesh mode; it also says multi-view input uses the front image plus separately labeled additional views, and its `style` option is not supported for multi-image input. Recheck the official guide before a future request because endpoints, costs, and parameters can change.

At this gate, show the user the source views beside the fixed-frame clay renders and identify the three largest visible mismatches. Pause before detail work so the user can reject the direction cheaply.

## Phase 4: Shape Fitting

Work from large, identity-bearing forms toward smaller details:

1. Overall height, head-to-body ratio, pose, shoulder/waist/hem widths, and stance.
2. Head silhouette, cheek/jaw/chin profile, and hair envelope in front, side, and back.
3. Face landmark placement and expression visible in the source.
4. Garment silhouette, layer order, folds, and distinctive accessories.
5. Local surface details only after the larger forms are accepted.

Keep head, face, hair, body, major garments, and distinctive props separate enough to edit independently, organized into clean Blender Collections (`01_Head_Face`, `02_Hair`, `03_Body_Hands_Shoes`, `04_Garments`, `05_Props`) under one global character scale. Choose topology, curves, cards, decals, sculpted surfaces, or a suitable reused asset based on the part and the target runtime. No single construction method is mandatory for every character.

For anime faces, model the volumes needed for the requested views and use independent linework/decals where that better preserves the drawing. Do not force every illustration stroke into geometry. If a face must deform or animate, make the visible feature representation compatible with that requirement and test it.

Each iteration:

1. Write a short, ordered mismatch list with view, part, evidence, likely cause, and proposed change.
2. Change one coherent group of causes.
3. Render the same fixed QA cameras at preview quality.
4. Compare against the unchanged canonical images in their original pixel frame.
5. Record whether each priority mismatch improved, worsened, or stayed the same.

If a priority mismatch does not improve after two focused attempts, stop and reassess the camera registration, reference interpretation, asset choice, or required trade-off. Do not burn time adding unrelated detail.

## Phase 5: Appearance and Material Reuse

Choose the look from the source art and delivery target; do not impose fixed roughness numbers or a universal ban on emission.

1. Revisit `asset_manifest.md` for suitable materials, node groups, texture maps, brushes, and lighting assets before authoring new ones.
2. Build a source-led color/material chart from visible evidence. Record approximate colors and mark colors obscured by lighting or compression as estimates.
3. For flat anime art, prioritize clean shapes, controlled value bands, facial readability, and intentional outlines. For anime faces, use clean smoothed/transferred face normals (or controlled toon/SDF face shading) so harsh realistic nose/cheek shadows do not break likeness under orbit lighting. Use PBR response only to the degree that it supports the intended orbit/runtime appearance.
4. If `.glb`/Three.js/Unity/VRM compatibility is required, prefer supported Principled inputs and test the exported material in the target importer. Blender-only toon nodes, unsupported shader graphs, and procedural textures may not transfer; bake or replace them only when needed.
5. Use image textures, normal/roughness maps, fabric grain, leather, skin, hair, or HDRI assets when available and appropriate. Check resolution, UVs, color space, license, and visual scale. Avoid adding noise that is absent from the reference.
6. Compare both neutral clay and final styled renders. A material change must not hide a geometry mismatch.

Materials and visual asset usage are project-specific. The skill must report which reusable assets were found, which were used, which were rejected, and why.

## Phase 6: Optional Production Features

Only implement features the user requests or the target requires:

- **Hands and shoes:** inspect source/detail assets, use close-ups, and check silhouette and joint transitions.
- **Expressions:** derive the base expression from the canonical face. Do not require a generated expression sheet. Ask for expression references when an exact non-neutral expression is important. Shape keys need an explicit deformation test.
- **Rig:** select a skeleton compatible with the target runtime; verify names, axes, rest pose, weights, and deformation. Do not add a rig merely to make the deliverable look complete.
- **Secondary motion:** add springs/physics only after the static mesh and rig pass review. Test collision, clipping, and deterministic export behavior.
- **Accessories:** reuse suitable local assets when available; otherwise model them separately and record uncertain hidden construction.

## Phase 7: Visual Acceptance

### Fixed-frame evidence

For every authoritative view, retain:

- The untouched source image.
- The render from the matching fixed camera.
- A 50% raw-frame overlay and a colored silhouette difference image.
- A concise mismatch log.
- Measurements for the identity-critical landmarks and regions selected for the project.

Use `scripts/compare_fixed.py`, not the legacy `scripts/compare_turnaround.py`, for registered comparisons. `compare_fixed.py` rejects mismatched image dimensions and does not crop, resize, recenter, or independently normalize the subjects. If its mask is wrong, correct the segmentation or provide transparent renders; do not tune a threshold until the result appears favorable.

Use per-view/per-region silhouette IoU and boundary distance as diagnostics. Use manually marked landmark residuals for identity-critical features. Keep coordinates in source-image pixels and normalize landmark errors by the reference subject height only. Edge/F1 or color metrics may help diagnose a specific issue, but none is a likeness score.

There are no universal IoU, F1, or landmark thresholds in this skill. If numerical tolerances are useful, agree them for this source and resolution before the final review. Never declare a pass merely because a threshold was reached.

### Human review

Review separately:

- Does each supplied view align in its fixed frame?
- Does the face and hairstyle read as the same character?
- Does the model retain the intended illustration style?
- Do unsupported views have plausible volume without contradicting the canon?
- Are known deviations and uncertain details acceptable?

Use side-by-side or blinded A/B renders when comparing candidates. Ask the user to select the closer result and name the most important remaining mismatch. A view with no authoritative reference can be judged for coherence, not source fidelity.

The likeness gate passes only when the user says the result is sufficiently close for the stated goal. Record any accepted deviations. Otherwise, report "not accepted" and continue or present the remaining decision; do not call a technically complete asset a likeness pass.

## Phase 8: Export and Technical Verification

Do this only after the user approves the visual direction and requests production output.

- Save an immutable `.blend` checkpoint before export.
- Reopen the saved `.blend` in a fresh background Blender process and render a smoke-test frame.
- Export only the requested formats. Re-import `.glb` into a clean scene or target runtime and check orientation, scale, materials, texture packing, normals, meshes, skeleton, and morph targets as applicable.
- Test representative animation/expression states if included.
- Report actual object/component counts, polygon counts, texture sizes, and known limitations. Do not estimate them.
- Keep final outputs separate from iteration evidence; do not overwrite source references or prior reviewed checkpoints.

## Suggested Project Layout

Adapt this layout to the existing project; do not move user files just to match it.

```text
project/
  refs/                 # canonical sources and clearly labeled derived copies
  refs/components/      # per-component crops and approved component concept sheets
  assets/               # only approved/reused project assets or links
  scripts/               # reproducible build, render, and QA scripts
  stages/                # immutable, named checkpoints
  renders/blockout/      # low-cost comparison rounds
  renders/final/         # only user-approved presentation renders
  qa/                    # manifests, camera registration, masks, overlays, reports
  character_master.blend
  character_master.glb   # only when requested
```

## Bundled Scripts

### `scripts/slice_turnaround.py`

Use only for simple, evenly spaced, light-background sheets with an explicitly known view order. It creates derived image slices; visually inspect every result and retain the source sheet unchanged.

### `scripts/compare_fixed.py`

Requires Python, NumPy, and Pillow. OpenCV is optional for boundary-distance metrics and improved background segmentation. References and renders must have the same dimensions and camera registration.

```bash
python scripts/compare_fixed.py \
  --reference-dir <project>/refs \
  --render-dir <project>/renders/blockout/iter_01 \
  --output-dir <project>/qa/iter_01 \
  --landmarks <project>/qa/landmarks.json \
  --regions <project>/qa/regions.json
```

Landmarks are manually annotated in original image pixels:

```json
{
  "front": {
    "reference": {"eye_left": [310, 214], "nose_tip": [350, 244]},
    "render": {"eye_left": [306, 218], "nose_tip": [349, 247]}
  }
}
```

Named regions are fixed source-image rectangles and are applied to both images without independent registration:

```json
{
  "front": {
    "head": [220, 80, 480, 390],
    "face": [270, 150, 430, 330]
  }
}
```

### Legacy `scripts/compare_turnaround.py`

This helper independently crops, scales, and centers subjects. It may be retained for rough shape inspection, but its registered overlays and scores must not be used to judge raw camera alignment or likeness.

## First-Run Prompt Template

```text
Use blender-3view-anime-modeling V5.2 for this project.

Project root: <absolute path>
Canonical sources: <absolute paths>
Target use: <still / orbit / game runtime / animation / VRM / other>
Highest priorities: <source-view fit / likeness / 360 coherence / style / editability>
Requested outputs: <files and formats>
Allowed free asset search/import: yes for compatible CC0; CC-BY only with credit
Allowed cloud generation or paid/restricted downloads: <no unless explicitly approved>
Known asset libraries: <paths, if any>

First inspect the source views, this skill package, the project, and relevant local
Blender asset libraries. Produce reference_manifest.md and asset_manifest.md;
identify uncertainty and conflicting evidence. Do not generate extra reference
views unless I ask. Do not upload images or download assets without permission.

Set up fixed QA cameras and create a low-cost clay blockout. Show the canonical
views beside same-resolution, fixed-frame renders; list the three largest
mismatches and any reusable assets used. Stop for my direction before detailed
hair, facial polish, materials, rigging, physics, or final export.

Never claim 1:1 or infer likeness from a metric threshold. Use the fixed-frame
comparison process, correct the largest supported mismatch first, and keep
unverified details explicitly uncertain. Technical export checks and likeness
approval are separate gates.
```
