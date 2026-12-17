---
name: blender-3view-anime-modeling
description: Use when reconstructing or modifying an anime character in Blender from turnarounds, especially when continuing a user-supplied static model toward an editable or animatable result.
---

# Blender Anime Character Reconstruction (V6.3)

## Start here on a new project or resume

`SKILL_ROOT` is the directory of this file. It includes both Clean Core templates under `assets/clean_core/`, the round guides under `skills/`, the offline `viewer/` and `STUDIO.md`. These files are ready for discovery immediately after cloning. Keep character work outside the installation. Respect existing project paths, approved checkpoints and user choices.

1. From the project directory run `python "<SKILL_ROOT>/scripts/discover_assets.py" --character <CHAR_ID>` (Python 3.11+). Add `--actor female` or `--actor male` when known, `--starting-model <file>` for the user-designated starting model, and `--model <file>` for additional visual references. Relative paths work. Use the character name or source stem. Do not require the user to type machine paths. If discovery cannot run, inspect the same folders directly and continue.
2. Resolve the studio from a user override (`--studio` or `ANIME_CHARACTER_STUDIO`), this installation, project/ancestor `assets/clean_core/` or nearby `anime-character-studio/`, then local client and drive roots. Prefer the matching complete set. Keep donor files together. `workspace_suggestion` is only a default. Reuse existing character work first, otherwise use a separate studio workspace or the project. Inspect candidate artwork before using it. Explicit user inputs take priority.
3. Read `STUDIO.md` and `skills/anime-character-pipeline/SKILL.md`, then load the relevant `skills/<round>/SKILL.md` when starting each round. Use `anime-head-r1`, `anime-hair-r3`, `anime-body-r2`, `anime-outfit-r4` in relay order. Resolve these from the reported pipeline folder if installed separately. For VRM playback use the discovered `viewer/README.md` on loopback. Keep original studio inputs read-only and use a working copy for viewer registration.
4. The studio guides supply detailed construction and QA methods. Apply this entrypoint's four gates, permissions and selected tool route. Tripo-specific source files are only required for the Tripo route. Some kits omit `BUILD_CLEAN_CORE.md` and `THIRD_PARTY_LICENSES.md`. Record unknown rights, keep restricted assets private and resolve permissions before affected use or distribution. Missing guides do not prevent local reference prep.

**Keep work moving.** Scope each dependency to the task that needs it. Missing VRM support affects VRM operations, missing viewer affects playback, and a missing donor affects transfer. Continue independent work, use approved alternatives, and list deferred checks once with their affected stage. Never mark untested work as passed or skip a user gate. On resume, revisit a completed check only when inputs or requirements changed.

## Progress-First Route for User-Supplied Models

This route takes priority over the blank-head relay when the user names a supplied model as the starting point. The canonical artwork decides the character's appearance; it does **not** imply that useful supplied geometry, hair, clothing, UVs, or textures should be discarded.

1. Preserve the input read-only and make a working copy. Register fixed-camera front/side/back renders. In the first focused work block, save an editable scene and a new render showing one meaningful, reference-driven visual improvement. A baseline, asset audit, plan, or component sheet alone is not a progress checkpoint.
2. Assign separate roles: the artwork is the appearance authority; the named model is the primary appearance/shape source; a rigged base may be the deformation foundation. Assess the supplied geometry by part and reuse or reshape it where useful. Replace only a mismatching or deformation-incompatible part, and record why. Missing bones or shape keys mean "not directly animation-ready", not "silhouette-only" and not "discard".
3. Choose an animation foundation early, but do not make it a prerequisite to the first visible edit. If the supplied topology and segmentation support the target motion, preserve and rig it. If not, use an authorized rigged base (such as the bundled Clean Core) and adapt/retopologize the needed supplied surfaces onto it, or test a suitable cage/surface-deformation method. For a dense unsegmented GLB, do not sweep automatic-weight settings on the whole mesh. Make one transfer attempt and one targeted correction at most; if the actual candidate surface still fails, change the deformation strategy.
4. Before detailing the whole character, prove the selected foundation on actual candidate surfaces with a small motion smoke test: representative head turn and arm/elbow or hip/knee motion, plus blink/jaw or smile for a face target. A posed donor by itself is not proof. This is an early feasibility check, not final animation acceptance. If blocked, keep the visible modeling work moving on independent parts and report the exact affected dependency.
5. Work in short named iterations. Before each edit, state the target, expected visible change, and checkpoint path; after it, save the scene and render, then tell the user what changed and where to inspect it. Limit any diagnostic branch (automatic weights, color segmentation, loose-part inference, threshold sweeps) to two attempts before changing strategy.

Animation remains part of the deliverable, not a later optional phase. Stage it: early representative motion proof; complete rig, facial controls, expressions, secondary motion and collisions in their owning rounds; then full target-format export and final playback/readback. Use a few diagnostic poses during iteration, not the entire preset/expression suite after every edit. A static appearance preview is never treated as the final animatable deliverable.

## Purpose and Limits

Use this skill to build an editable, inspectable, production-grade stylized 3D anime character in Blender from authorized character art. The goal is the strongest supported likeness to the supplied views while maintaining clean 360-degree volume, deformation, and target-runtime readiness.

This skill does not promise "1:1" or a fidelity percentage. Sparse drawings do not uniquely determine hidden geometry, perspective, or materials. Separate four outcomes throughout the project and never use one as proof of another:

- **Source-view fit:** Fixed-frame pixel/silhouette alignment to authoritative views.
- **Character likeness:** Whether the result reads as the same character to the user (owned strictly by the user).
- **Unseen-view coherence:** Plausible 360-degree volume, smooth crown lighting, and zero clipping in unsupported views.
- **Production readiness:** Clean topology, materials, expressions, rig, physics, and verified target exports.

## Operating Rules

1. Treat user-supplied source art as immutable (`canonical`). Save derived crops, masks, and annotations separately.
2. Classify every visual input as `canonical`, `derived`, `generated hypothesis`, or `model render`. Generated material never silently becomes canonical.
3. Never claim likeness acceptance from IoU, edge score, render count, or agent self-review. The user owns the likeness gate.
4. **Never sculpt an anime face from scratch using blind Python primitives.** Start heads/bodies from a clean anime-topology base (local `Clean Core`, user-exported VRoid `.vrm`, CC0/MIT anime base, or an approved multi-view quad head shell + retopology).
5. **Never redistribute or push restricted third-party binary assets** (such as restricted Clean Core `.blend`/`.vrm` or non-redistributable `.pmx` files) to public Git repositories or LAN viewers.
6. Use the user's named project directory (`workspace/<CHAR_ID>/`). Do not overwrite the last reviewed checkpoint or modify an unidentified live Blender scene; prefer isolated background Blender processes.
7. Never upload source art to an external cloud service without explicit user approval. Prefer free local engines (e.g., local Hunyuan3D-2/2.1, TRELLIS, TripoSG) before paid cloud APIs unless the user approves cloud generation (e.g., Tripo Smart Mesh P2).
8. Keep scripts repeatable and preserve enough input/output provenance to reproduce important steps. Use focused checks during iterations and round-level export smoke tests; reserve **dual-process independent empty-scene readback** (`.blend` in Process A, exported `.glb`/`.vrm` in Process B) for final handoff or a specific high-risk export change.

When Blender MCP is available, call `get_addon_status` once before deciding which asset libraries or generators are usable, and call `get_scene_info` before touching a live scene.

## Four-Round Relay Architecture & 4 Human Review Gates

Prefer the **R1 -> R3 -> R2 -> R4** relay so bare-face likeness and smooth hair-crown volume are locked before full-body proportion fitting and collar/shoulder collision checks. When an approved body already exists, run **R1 -> R2 -> R3 -> R4** (R3 attaches hair to `body.blend` and completes SpringBone + shoulder collision checks).

| Round / Phase | Work & Core Focus | Outputs & Exit Evidence |
|---|---|---|
| **Phase 0: Brief & Delivery Profile** | Set target runtime profile (`Web/Game .glb`, `Blender Render`, or `Animatable VRM 1.0 / PMX / Unity`), source paths, and tool permissions | Project brief & delivery profile |
| **Phase 1: Source, Component 3-Views & Reference Study** | Audit canonical views, prepare colored pure-white-background component crops/3-views (`refs/components/`), inspect local Clean Core or user-supplied reference models | `reference_manifest.md`, `asset_manifest.md`, **Gate 1** |
| **Phase 2: Fixed Camera Registration** | Lock metric coordinates (`+Z` up, `-Y` forward, `+X` character left), global scale, and orthographic QA cameras | `qa/camera_registration.json` |
| **Round R1: Head & 5-Layer Eyes** | Fit/reuse the supplied head when useful, or build a clean quad shell; closable eyelids, 5-layer eyes and eye controls; prove a few pilot expressions, then complete expression transfer after topology is stable | `r1_head/head.blend`, `head.glb`, focused eye comparison |
| **Round R3: Volumetric Hair & Normal Transfer** | Reuse/reshape supplied hair first; build missing volumes only; smooth crown, hidden roots, hair bone chains and representative motion/intersection checks | `r3_hair/hair.blend`, `hair.glb` (or `hair.vrm`) |
| **Round R2: Seamless Mid-Neck Weld & Body** | Proportion/neck-length/barefoot calibration, all-quad shared-vertex mid-neck weld, 5-direction raking clay light check, 53 humanoid bones including 30 finger bones, 18 VRM presets and SpringBone | `r2_body/body.blend`, `body.vrm`, **Gate 2** |
| **Round R4: Layered Outfits, Shoes & Shading** | Inner-to-outer layered garments (native Blender or textured component 3D -> retopo + bake), Plan A zero-delete `Mask.*` body protection, removable `Outer.*` layers, 0 UV overlap, PBR/anime shading, unified shoe grounding `Z=0`, multi-pose BVH zero-intersection | `r4_outfit/character.blend`, `character.vrm` / `.glb`, **Gate 3 & Gate 4** |

### Standard 4 Human-in-the-Loop Gates
Pause for user visual sign-off at these four checkpoints (autonomous small-step fitting/retopology is allowed between gates). For a supplied-model continuation, produce the first visible editable checkpoint before using Gate 1 to ask for direction:

1. **Gate 1 — Component 3-View & Reference Plan:** Approve component crops/generated colored single-part 3-views (`refs/components/`) and the Clean Core / reference-model study & reuse plan.
2. **Gate 2 — Head + Hair + Full-Body Clay Assembly:** Judge bare face (plus R1 dual-mask eye diff), smooth hair crown, neck weld, and full-body silhouette in fixed-frame raking-light clay renders before final outfit shading.
3. **Gate 3 — Color, Texture & Anime Shading Review:** Verify clean anime face normals, eye readability, garment PBR/toon material fidelity, and source color match.
4. **Gate 4 — Final Export & Interactive Acceptance:** Confirm dual-process readback (`.blend` + `.vrm`/`.glb`), offline Chinese review book (`review/index.html`), and local 3D viewer playback.

For a supplied-model continuation, produce the first visible editable checkpoint before using Gate 1 to ask for direction. If the user has already approved the source, local-only work, and reuse plan, record that approval and do not stop again for the same permission. Generated external references, unclear rights, paid services, destructive changes, or genuinely ambiguous delivery choices still require the relevant approval. Keep the four gates, but do not promote every diagnostic or intermediate experiment into a new gate.

---

## Phase 0: Brief and Delivery Profile

Record once (do not re-ask already supplied facts):

- Project root (`<PROJECT_ROOT>`), character ID (`<CHAR_ID>`), and canonical source paths (`<REF_SHEET_PATH>`).
- **Delivery profile** (automatically switches topology, shading, and rig standards):
  - **Web / Game Runtime (`.glb`)**: Lightweight retopologized meshes, Three.js/WebGL-compatible Principled PBR or baked toon textures, verified Draco/WebP export, clean alpha masks.
  - **Blender Still / Turntable Render**: Blender-native anime toon/SDF shaders, custom face normals, and outline modifiers allowed without real-time export constraints.
  - **Animatable Character (`VRM 1.0` / `PMX` / `Unity`)**: Clean quad deformation loops, standard 53-bone humanoid rig (with 30 finger bones), full expression shape keys + 18 VRM 1.0 presets (`neutral` unbound), and `VRMC_springBone` + colliders.
- Record permission for 2D reference generation separately from 3D generation. For 2D, prefer `$gpt-image-playground` with `$codex-image2` as fallback (Section 1.2). Record approved providers, source uploads, spending limits and any user-selected model. For 3D, record allowed local/cloud tools and asset reuse scope.

---

## Phase 1: Source Audit, Component 3-Views & Reference Study/Reuse

### 1.1 Canonical Source Audit & Component Breakdown

Inspect every supplied view before modeling and create `reference_manifest.md` (paths, dimensions, orthographic vs. perspective, landmarks, occlusions, asymmetries, view conflicts).

Decompose the character into 5 standard Blender Collections under one global scale—never treat an anime character as a single fused mesh:

1. **`01_Head_Face`**: `head_base` (skull/jaw/upper-neck loop), 5-layer `eyes`, `brows_lashes`, `mouth_interior` (cavity, upper/lower teeth, tongue).
2. **`02_Hair`**: `hair_base` (scalp cap), `hair_front` (bangs), `hair_side` (cheek-framing clumps), `hair_back` (rear dome & tails).
3. **`03_Body_Hands_Shoes`**: `body_base` (zero-deletion mesh with switchable `Mask.*` slots), `hands`, `socks_shoes`.
4. **`04_Garments`**: inner-to-outer layers (`top_garment`, `neckwear`, `lower_garment`, removable `Outer.*` layers).
5. **`05_Props`**: hairpins, emblems, bags, hats, weapons.

### 1.2 Component-Level 2D Prep (Colored on Pure White Background)

Use supplied views and lossless crops first. When views are missing, apply the following 2D workflow to full-character turnarounds, the bald head, hair (including crown), eyes, expressions, hands, garments, shoes and accessories. Generate only the missing sheets. Keep detailed parts on separate sheets at a consistent scale.

#### Reference image generation

1. **Primary: `$gpt-image-playground`.** Use the installed skill or its CLI with the desktop app running. Check `gpt-image-playground parameters --input-count 1 --json` with the actual reference count. A local app can send images to an external provider. Apply Rule 7 before submitting. If uploads are not authorized, work from local crops and flag missing views at Gate 1.
2. **Use image-to-image.** Supply the canonical artwork via `--image` and add approved detail crops as needed. Specify view order, aligned landmarks, orthographic framing, original colors and a white background. Prefer 2K when supported. For a wide sheet on a compatible profile, run this in the background:

   ```text
   gpt-image-playground generate "<sheet prompt>" --image "<canonical path>" --aspect-ratio 16:9 --resolution 2K --output "<project>/refs/components" --json
   ```

   For pixel-based profiles use a supported `--size` instead of both ratio and resolution flags. Explicit generation parameters persist in the app. Preserve the user's settings. Record task IDs and check `gpt-image-playground history <task-id> --json` after interruption before resubmitting or switching providers.
3. **Fallback: `$codex-image2`.** If Playground is unavailable or lacks reference editing, use `edit` with the same prompt and `--image` inputs only when this provider is authorized. Pass the user's chosen `--model` explicitly, asking if unspecified. Report authentication, quota or moderation errors and stop. Never duplicate a pending or completed task.
4. **Review project copies.** Use the returned `copied` paths, leaving Playground history files untouched. Store full turnarounds in `refs/`, component sheets in `refs/components/` and the R1 sheet at `r1_head/input/bald_sheet.png` (convert to PNG if needed). Record source, tool, model, prompt, actual dimensions and output path in `reference_manifest.md`. Compare every `generated hypothesis` with the canonical art and pause for Gate 1 before modeling. Recheck later replacements before use.

#### Sheet requirements

- **Derived component crops (`derived`)**: Losslessly crop high-resolution, clean-boundary views of individual components (`head`, `collar_tie`, `skirt`, `shoes`, `prop`) from the canonical sheet without altering the original.
- **Optional component-level 3-view / 4-view image generation (`generated hypothesis`, requires explicit approval if external)**:
  - When a component is occluded or lacks clean multi-angle views, generate **isolated, pure-white-background, full-color, full-texture-detail component orthographic 3-views/4-views** (clean white background for masking/alignment, while the component itself preserves full canonical colors, patterns, and material details—not blank white lineart).
  - For **R1 Head**, generate one 4-column, strictly orthographic, equal-scale, pure-white-background **bald head sheet** (`r1_head/input/bald_sheet.png`, left-to-right: Front, Character-Left, Character-Right, Back; hair/hats/eyelash ridges/props/text/cast shadows removed; closed neutral lips; aligned crown/eye-line/chin/neck-bottom), then slice at identical height bounds into `front.png`, `left.png`, `right.png`, `back.png`.
  - Label every generated sheet as `generated hypothesis`, verify proportions against canonical views, and pause at **Gate 1**.

### 1.3 Local Clean Core and supplied model roles

**Gate 1 delivers images and a plan, but does not block the first supplied-model checkpoint.** Show the usable `refs/components/` crops or approved generated sheets, missing angles, model roles, round order and deferred dependencies. Prepare only the component views needed for the next modeling decision; do not generate a complete reference pack by default. If generation is unavailable, use local crops and mark missing views. An audit alone is insufficient. Ask for visual sign-off before a new user-sensitive decision, not again for an already approved source/reuse plan. Gate 1 does not depend on a completed rig, transferred keys, external generation, reference renders or export tests.

1. **Independent roles.** In `assets/clean_core/<gender>/`, `<gender>.blend` supplies `Face` and the R2 `Frame` body, hands, weights and skeleton. `anchors.json` maps eyes, brows and neck on the source topology. `core.json` lists expression names and peaks. `<gender>.vrm` is a comparison copy. Check `SHA256SUMS.txt` when present. Confirm `Face`, `Frame`, skeleton and keys in an isolated Blender process with auto-execution disabled before reuse. Reproject anchors on changed topology. Follow the actual donor's expression inventory. Five eye controls are added in R1.
   - A static GLB without skin or morphs (including Hunyuan output) cannot directly provide skeletal motion or expressions. When the user names it as the starting model, it is the primary visual/shape source, not an optional silhouette reference. Preserve it and assess reusable parts; pair it with a separately selected deformation foundation. Lack of rigging is not a reason to discard its geometry or delay the appearance checkpoint.
   - Check the actual reuse permissions once. Verify only model capabilities needed for the intended use. A rigged model is still only a candidate until its license, topology and representative motion are checked. If no suitable donor is available, continue local appearance work and identify the exact animation dependency that remains blocked.
2. **Reuse the clean foundation, fit character-defining identity (anti-reskin rule)**:
   - **Prefer reusing / adapting**: Clean anime head/face edge-loop topology, body proportions, hands, humanoid skeleton/weights, expression semantics (`anchors.json` / `core.json`), and anime toon shader / normal-transfer setups.
   - **Must match to canonical 3-views**: Hair clumps/bangs, eye shapes & facial textures, signature outfits/collars/pleats, and distinctive accessories. Reuse and reshape supplied geometry when it already helps; rebuild only the mismatching or deformation-incompatible portions. In a continuation, R1/R3/R2/R4 are craft specializations, not an instruction to throw away the supplied model and restart each part from blank.
3. **Provenance & usage scope**: Record every reused asset's path, readme/comment license terms, and distribution scope in `asset_manifest.md` (and `asset_credits.md` for CC-BY). Never redistribute restricted Clean Core or third-party PMX binaries publicly.

---

## Phase 2: Registration and Fixed QA Cameras

1. Use meters, Blender `+Z` up, `-Y` forward, `+X` character left (screen right in front view). Explicitly log axis conversions on export.
2. Establish one global character scale and fixed orthographic QA cameras for every authoritative view (Front, Back, Left/Right 90°, plus ±35°–45° three-quarter and top/bottom inspection cameras).
3. Lock render resolution, camera transforms, orthographic scale, pose, and framing across all iterations. Never crop each subject to its own bounding box or independently recenter before comparison.
4. Save camera transforms in `qa/camera_registration.json`.

---

## Round R1: Bare Head, 5-Layer Eyes & Dual-Mask Eye QA

Work in `workspace/<CHAR_ID>/r1_head/`. Deliver head, ears, upper neck ring, eyes, lashes/brows, and mouth interior only (no hair, hat, body, or clothing).

### 1. Native Quad Head Shell
Choose based on available tools (never blind Python face sculpting):
- **Option A (Approved Cloud Quad Generator — e.g., Tripo Smart Mesh P2)**: Submit the 4 bald views mapped strictly by view field (`front`, `left`, `right`, `back`), `quad=true`, `face_limit=8000`, `texture=false`, exporting same-task `input/head.fbx` (primary quad work file) + `input/head.glb` (geometry check) + official preview.
- **Option B (Free Local Multi-View 3D — e.g., local Hunyuan3D-2/2.1, TRELLIS, TripoSG)**: Submit the 4 bald views to generate a high-res bald head mesh, then run clean quad retopology in Blender before eye/mouth reconstruction.
- **Option C (Clean Core / VRoid Base Fit)**: Fit a clean anime base head (e.g., `clean_core/<gender>` or user-exported `.vrm`) directly to the canonical 3 views.

Preserve natural 3D cheek fullness, orbital curvature, and jawline from ±35°/±45°/90° clay renders; never pinch cheeks or flatten eye sockets to chase a 2D front silhouette.

### 2. Closable Eyelids, 5-Layer Eyes & 5 Eye Controls
- **Projection vs. Depth**: Register front orthographic `(X, Z)` from canonical landmarks while taking `Y` depth from the native orbital curvature so the eye cross-section at 90° is nearly vertical (not bulging forward or lying flat).
- **Closable Eyelids**: Build concentric quad rings around the eye opening so upper and lower lids meet on a single 3D closure arc with inward lid walls tangent-continuous to the face shell. Add sculpted 3D eyelash clusters and lower-outer corner folds that move with the lid margin. Verify with strong directional side light (textures off) for zero seams or collapse.
- **Two-Stage Eye Build**:
  1. Stage 1: Single curved proxy surface matching canonical iris size, pupil position, sclera ratio, and gaze (keep hidden as reference; do not export).
  2. Stage 2: Split into **5 layers** sharing orbital curvature—(1) sclera + upper-lid shadow tucked behind lid walls, (2) clean iris (pupil/glint removed), (3) independent pupil, (4) pole-free highlight arc, (5) lower-lid tear film. Verify zero z-fighting, zero edge gaps at 90°/upward angles, and zero skin clipping during eye look.
- **5 Independent Eye Controls**: Add `PupilSmall`, `PupilLarge` (mutually exclusive), `GlintOff` (0 visible highlight pixels at 1.0), `GlintShift` (no double glint), and `Tears` (retracts on blink).

### 3. Restrained Anime Lips, Mouth Interior & Expression Transfer
- Keep resting lips as a clean, restrained, closable anime line (no thick realistic protruding lips). Build deep mouth cavity, upper/lower teeth, and single-shell tongue; verify zero teeth poke-through when closed and zero back-wall gaps on wide open.
- While head topology is still changing, use a small pilot set (blink, jaw open, smile) to prove the direction on the actual face surfaces. After topology is stable, transfer the full expression inventory from `clean_core/<gender>` using `anchors.json` and verify against `core.json` `peaks_mm` (female 191 + 5 = 196, male 193 + 5 = 198, excluding Basis; all non-Basis weights reset to 0). Bake morph targets into every driven mesh (not just the main face). The full inventory is required for the animatable profile, but does not block the first appearance checkpoint.
- Keep the neck bottom as a single open, horizontal, non-branching ordered loop; record vertex order, centerline, perimeter, Z delta, and vertex groups.

### 4. Focused Dual-Mask Eye QA
Render original-resolution orthographic targets, readback projections, and red-cyan diff overlays in `qa/` (red = missing, cyan = extra):
- **Mask A (Eye Opening)**: All visible inner-eye layers inside the eyelids (sclera, iris, pupil). Check inner corner, peak arch, outer opening, and sclera margin.
- **Mask B (Peri-ocular Ink Lines)**: Upper/lower eyeliner, outer corner fold, and all eyelash clusters (exclude brows, iris outline, hair).
- Report per-eye, per-mask `IoU`, missing/extra pixels, mean/P95/max bidirectional boundary distance (px) as diagnostics. These numbers locate differences; they are not automatic likeness gates or a target for endless pixel chasing. Correct the largest visible eye-shape/expression mismatch first, then have the user judge likeness.

---

## Round R3: Volumetric Hair, Smooth Crown & Normal Transfer

Work in `workspace/<CHAR_ID>/r3_hair/` using native Blender curves, meshes, materials, and bones (no flat cards replacing hair volume; no fused AI hair blob). Inherit R1 face, 5-layer eyes, morphs, and neck loop **100% losslessly**—resolve collisions by editing hair, never by shrinking the head or moving eyes.

- **Layered Hair Construction**:
  1. **Scalp cap (`hair_base`)**: Hugs the skull inside the hairline with forehead/nape clearance so upward/oblique views never leak bald scalp.
  2. **Continuous Dome Crown**: Build a smooth, unified dome with shallow, thick, slightly arched overlapping tiles following one shared hair flow—eliminate garlic-clove/banana-bunch grooves or "headband" step seams across the top.
  3. **Hidden Roots & Varied Tips**: Taper and bury every sub-clump root inside the parent layer (verify from rear/below for zero blunt stumps). Vary tip length, thickness, and taper naturally.
- **Spherical-Proxy Normal Transfer (Anti-Headband Rule)**: After locking geometry, transfer smooth normals from a skull-fitted sphere/ellipsoid proxy onto the crown and upper outer hair surfaces, blending back to native clump normals along the lower sides and tips. Bake into custom split normals and remove runtime proxy dependencies. Verify under orbiting raking side light that the specular band flows seamlessly across crown layers with zero dark seams.
- **Unified Hair Shading & Secondary Bones**: UV-unwrap root-to-tip with one cohesive base color + subtle strand variation. Add secondary hair bone chains under `Head` (bangs, side locks, rear/tails). Smoke-test actual strands with a head turn and light sway early; after geometry lock, run focused BVH checks across neutral, head turns and pitch. Run full expression/collider playback at assembly/final acceptance, not after every hair edit.

---

## Round R2: Seamless Mid-Neck Weld & Full Body

Work in `workspace/<CHAR_ID>/r2_body/`. Import the matching `clean_core/<gender>` `Frame` body + humanoid rig (or compliant anime base body) in rest T-pose; remove only the replaced old head and redundant neck segment.

- **Proportion Lock Before Welding**: Compare same-scale orthographic front/side/back views for head-to-body ratio, neck length (chin-to-clavicle normalized by head height), barefoot foot length/ankle width, and shoulder/axilla curve (T-pose & arms-down). Never stretch the lower face or alter crown height to fake proportions.
- **All-Quad Shared-Vertex Mid-Neck Weld**: Adjust loop density on the body side to match the measured R1 neck ring without twisting. Weld with shared vertices, all-quad bridge, tangent-continuous curvature, unified smooth normals, and matched skin tone (**0 open edges, non-manifold edges, steps, or pinching**). Transition weights smoothly across `Head / Neck / UpperChest / Chest` (normalized, max 4 bones/vertex).
- **5-Direction Raking-Light Neck Inspection**: Hide hair and inspect front, left, right, back, and rear-oblique strong side-lit clay renders + jaw upward shot + wireframe in rest, head turn, look down/up, and combined poses.
- **Full Rig, Finger, Expression & SpringBone Verification**: For the full Clean Core VRM profile verify 53 Humanoid bones including 30 finger bones (individual curl test + fist/wave/point/step/sit poses), all 196/198 expressions, all 18 VRM 1.0 presets (`neutral` strictly unbound), and `VRMC_springBone` hair chains + head/neck/chest/shoulder colliders. Pause at **Gate 2** after the head, hair and body are assembled.

---

## Round R4: Layered Outfits, Shoes & Appearance

Work in `workspace/<CHAR_ID>/r4_outfit/`. Build garments inner-to-outer (basewear, socks, top/bottom, shoes, removable outer coat/wrap/hat).

### 1. Construction & Optional Textured Component 3D Generation
- **Native Blender Layered Garments (Preferred for primary uniforms, skirts, collars)**: Construct real seams, collar folds, openings, edge thickness, and linings—never project the 2D drawing onto a flat shell or leave open floating edges.
- **Optional Component-Level Multi-View 3D Generation (For complex shoes, accessories, props, or intricate garment pieces)**:
  - Feed the clean, colored, pure-white-background component multi-view images (`refs/components/<part>_*.png`) into an approved local (e.g., local Hunyuan3D-2/2.1, TRELLIS, TripoSG) or cloud multi-view 3D generator.
  - **Prefer textured 3D output (`textured mesh`)** when supported so color/pattern textures can be preserved and baked onto clean UVs during retopology; fall back to geometry-only white mesh only when VRAM is constrained or doing quick volume checks.
  - **Mandatory Retopology & Cleanup**: Every AI-generated component mesh must undergo retopology/clean decimation, stray-face removal, UV cleanup, and texture baking before assembly into `04_Garments` / `05_Props`. Never ship raw high-poly AI blobs as final assets.

### 2. Plan A Body Protection & Removable Outer Layers
- **Zero-Deletion Body Protection**: Keep 100% of the body mesh vertices, faces, morphs, and weights. Assign switchable transparent mask material slots (`Mask.Torso`, `Mask.Sleeves`, `Mask.Legs`) only to skin reliably covered by permanent garments (`alphaMode=MASK`, alpha `0`, cutoff `>0`). Verify restoring original skin material yields a continuous intact body.
- **Independent Removable Outer Layers**: Organize removable coats/wraps/hats in dedicated collections (`Outer.Coat`, `Outer.Hat`) with unified parent nodes/prefixes so toggling them leaves zero floating buttons, shadows, or holes in the inner outfit/bare hair. Render full-clothed, per-piece removed, and bare-inner comparisons at fixed cameras.

### 3. UVs, Anime Shading, Shoe Grounding & Multi-Pose BVH QA
- **UVs**: Unwrap along real garment seams with matched texel density and margin (**0 UV overlap, 0 out-of-bounds, 0 degenerate triangles** on new garments).
- **Anime Face & Garment Shading**: For anime faces, use clean smoothed/transferred face normals (or controlled toon/SDF face shading) so harsh realistic nose/cheek shadows never break likeness. For garments, match material microsurface (matte cotton, directional knit, satin highlight, fine-grain leather, metallic hardware) across `Base Color` (sRGB) + `Roughness / Metallic / Normal` (Non-Color), compatible with the Phase 0 delivery profile (`.glb` Principled/baked vs. Blender Toon vs. VRM MToon). Pack all textures and verify exact SHA-256 parity between `.blend` and exported `.vrm`/`.glb`. Pause at **Gate 3**.
- **Unified Shoe Grounding**: Measure sole/heel thickness and lift the rig + all moving meshes together so both soles rest cleanly on `Z = 0` without squashing ankles.
- **Cloth/Skirt Bones & Multi-Pose BVH Check**: Rig skirt/coat/tie chains with `VRMC_springBone` + leg/hip/torso colliders. Run world-space evaluated BVH triangle intersection checks across T-pose, idle, raised arms, head turn, bend, and walk strides (**0 critical skin-garment / layer-layer intersections**).

---

## Dual-Process Readback, Review Book & Final Handoff (Gate 4)

For a local iteration, save/read the `.blend`, render the changed views, and test only the affected component. When a round produces an exchange export, smoke-import that export and verify the feature changed in that round. Do not run the full dual-process, all-expression, all-pose suite after every edit. Run the complete independent readback at final handoff, and rerun a narrower export check when export settings or an affected feature changes:

1. **Dual-Process Independent Empty-Scene Readback**:
   - Launch two fresh background Blender processes: Process A opens `<round>.blend`; Process B imports `<round>.glb` or `<round>.vrm` into an empty scene.
   - Compare world-space geometry, vertex-group weights, morph targets, UV/texture SHA-256 hashes, VRM extensions, and pose tests. Log raw file errors separately from importer conversion differences.
2. **Fixed-Frame Quantitative Diagnostics**:
   - Use `scripts/compare_fixed.py` (never legacy `scripts/compare_turnaround.py`) on identical-resolution source/render pairs for silhouette IoU, boundary distance, and pixel-space landmark residuals.
3. **Offline Chinese Review Book (`review/index.html`) + `readback.json` + `report.md`**:
   - Bundle relative/embedded readback renders: canonical vs. model side-by-side, raking-light clay, wireframe, R1 Mask A/B eye diffs, R3 crown/ear/nape closeups, R2 5-way neck check, R4 outfit toggle shots, and expression tests.
4. **Interactive Local Viewer Check**:
   - When a local VRM/GLB viewer (e.g., `viewer/start_viewer.bat` / `viewer/serve.py`) is available, register and test the final model interactively: neutral state, 18 presets, eye controls, blink, head/hair/skirt motion, and outfit toggles. Pause at **Gate 4** for user sign-off.

---

## Suggested Project Layout

```text
workspace/<CHAR_ID>/
  reference/                  # immutable canonical turnaround & notes
  refs/components/            # derived crops & approved colored white-bg component 3-views
  r1_head/                    # input/ (bald_sheet + 4 slices), scripts/, qa/, review/, head.blend, head.glb
  r3_hair/                    # scripts/, qa/, review/, hair.blend, hair.glb (or hair.vrm)
  r2_body/                    # scripts/, qa/, review/, body.blend, body.vrm
  r4_outfit/                  # scripts/, qa/, review/, character.blend, character.vrm, character.glb
  qa/                         # camera_registration.json, reference_manifest.md, asset_manifest.md
```

## Bundled Scripts

- `scripts/discover_assets.py` locates local studio files, checks donor metadata, suggests artwork and a workspace, and distinguishes a named appearance source from visual references while reporting whether GLB deformation data was detected. It reads files without opening Blender or creating a project.
- `scripts/slice_turnaround.py`: Slices clean, evenly spaced, light-background sheets with a known view order (visually verify every crop).
- `scripts/compare_fixed.py`: Fixed pixel-frame comparison (requires Python, NumPy, Pillow; optional OpenCV). Rejects mismatched dimensions without independent cropping/recentering.
- `scripts/compare_turnaround.py`: Legacy subject-normalizing helper retained for rough inspection only; do not use for fixed-camera alignment or likeness judgment.

## First-Run Prompt Template

```text
Use blender-3view-anime-modeling V6.3 for this project.

Character ID: <CHAR_ID>
Project and sources: use the current project and supplied art or discover local turnaround candidates.
Delivery profile: <Web/Game .glb | Blender Render | Animatable VRM 1.0 / PMX / Unity>
Relay order: R1 -> R3 -> R2 -> R4
Clean Core: auto-discover for deformation/topology candidates. Any user-designated starting model remains the primary appearance source even when it is static.
2D references: prefer gpt-image-playground with source images at 2K, then codex-image2 if unavailable.
Approved 2D uploads/providers and fallback model: <none unless explicitly approved>
Allowed 3D generation: <local Hunyuan3D-2 / Tripo P2 / none; prefer textured mesh for complex components>

Start with Phase 0-1: inspect canonical views and any local Clean Core / reference models,
prepare colored pure-white-background component 3-views under refs/components/, and stop at
Gate 1 for approval before R1 bald head construction. Follow all 4 human review gates and run
focused checks at each round, then complete dual-process independent readback +
offline review/index.html for the final delivery.
```

For a user-supplied starting model, replace the final paragraph above with:

```text
The supplied model is the named appearance starting point. Preserve it and make a working copy.
Use the canonical turnaround as the appearance authority; do not discard useful supplied
geometry, hair or clothing just because it lacks bones or shape keys. In the first focused
work block, deliver an editable scene and fixed-camera renders with one meaningful visual
improvement. Choose the deformation foundation early, then test representative motion on
actual candidate surfaces before detailing the whole character. Do not repeat whole-mesh
automatic-weight variants. Complete the requested rig, expressions, secondary motion and
target-format export in their proper rounds. Each iteration ends with a new saved checkpoint
and comparison render; stop a failed diagnostic branch after two attempts and change strategy.
```
