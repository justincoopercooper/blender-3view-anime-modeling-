---
name: blender-3view-anime-modeling
description: Use when creating or refining stylized anime characters in Blender 5.x from character art or turnaround sheets, including reference preparation, modular modeling, fixed orthographic comparisons, and iterative likeness review.
---

# Blender Stylized Anime Modeling Pipeline (V4.5 — Reference-Driven Iteration)

## Overview

Use original 2D character artwork or a turnaround sheet to build a modular stylized anime character in Blender 5.x for 360° inspection, expressions, and optional rigging/export to Blender, Three.js, Unity, or VRM runtimes.

**Core principle:** Preserve the original art as the source of truth. Generated turnarounds and callouts are proposals; check them for internal consistency and never treat them as canon. Build from the best-supported views, mark uncertain details, then use fixed orthographic renders and repeated visual comparison to find and correct likeness errors. Technical mesh, rig, or export checks never substitute for that visual gate.

## When to Use

- Building any stylized anime character (school uniform, fantasy dress, armor, long/short/twin-tail hair, capes, weapons/props) with high fidelity to original 2D anime artwork.
- You only have 1–2 illustrations or a basic turnaround sheet and need consistent extra angles (3/4, back, top crown), fine costume/prop callouts, and approved 2D expressions before 3D sculpting.
- You need a real interactive 3D asset (modular parts, clean face edge loops & smooth anime normals, volumetric hair, natural hands, orbit-ready materials, verified 3D expressions, and cloth/hair physics) rather than a flat static render or uneditable multi-million-triangle AI scan.

**When NOT to use:** Photorealistic human scans, architectural photogrammetry, or multi-character environments in one monolithic script (always build each hero character/prop in its own isolated directory first).

---

## Stage -1: Reference Pack Expansion & Fidelity Gate (Before Blender!)

If you only have 1–2 illustrations or lack back/3/4 angles, hair crown/whorl, peel-away innerwear, shoe/hand angles, or an expression sheet, **do NOT improvise them in 3D**. Keep `refs/canon_source.*` as ground truth. Ask for missing authoritative views when they are needed; generated supplements must be labeled as generated, checked against the canon source, and approved before they guide modeling. Approval does not make unseen details certain.

### Image-Generation Skill Priority & Packing Rules
1. **Tool Priority**:
   - **Primary (Preferred)**: Use **`$gpt-image-playground`** (`gpt-image-playground generate ... --image <canon_source> --aspect-ratio 16:9 --resolution 2K --output <workdir>/refs/`). Keep the user's GPT Image Playground desktop app running and run generation in background.
   - **Secondary (Fallback)**: Fall back to **`$codex-image2`** (`gpt-image-2` API) if GPT Image Playground is closed or unavailable (or another character-consistent img2img generator when running outside Codex).
2. **Multi-View Coverage & Packing Rules (5-View Half-Circle Default / Dual-Sheet 8-View Conditional)**:
   - **Never cram 8 full-body figures into 1 single image** (each figure drops to ~250px width, breaking faces and horizontal guides), and **never generate a full-body bottom-up view** (low modeling value and prone to AI distortion/filtering).
   - **Symmetrical Characters (Default — 5-View Half-Circle `refs/turnaround_5view.png`)**: `0° Front / 45° Front 3/4 / 90° Side / 135° Back 3/4 / 180° Back` covers the full 360° with Blender's `Mirror` modifier while closing the `135°` back-hair/shoulder transition blind spot and avoiding fake AI left-right asymmetry.
   - **Asymmetric Characters Only (Conditional — Dual 4-View Sheets = Crisp 8-View)**: Only when the character has explicit left/right asymmetry (e.g., side ponytail, single pauldron, asymmetric cape/sleeve/weapon), split into **2 crisp 4-view sheets**: `refs/turnaround_8view_a.png` (`0° / 45°L / 90°L / 135°L`) + `refs/turnaround_8view_b.png` (`180° / 135°R / 90°R / 45°R`).
   - **Top / Bottom Views at Component Level Only**: Place **Top-Down (Head Crown/Whorl + Shoulders/Collar)** and **Bottom-Up (Footwear Soles / Hat Underside / Prop Base)** inside the 2 neatly gridded Multi-View Component Breakdown Sheets (6–10 orthographic views per sheet) rather than 1 separate image per tiny component.

### 1. Sheet 1 — 全身 5 视角半圈 A-Pose 正交设定图 (`refs/turnaround_5view.png`) *(已有官方三视图可复用并仅补 45°/135°；非对称角色拆双图 8 视角)*
```text
严格以附带的原始角色原画为唯一基准，绘制同一角色的 5 视角半圈高精度角色设定图（从左到右严格按角度排列：0° 正面 Front、45° 斜前 Front Three-Quarter、90° 正侧面 Side、135° 斜后 Back Three-Quarter、180° 正背面 Back），用于 3D 建模正交蓝图（orthographic view, no perspective distortion）。
要求：
1. 100% 忠于原画的五官脸型、瞳色高光、发型分缕、服装层次、配色和头身比例，严禁重新设计或改变任何装饰；
2. 统一采用自然放松的 A-Pose 站姿（双臂斜下垂 25°~35°，手指柔和微张，避免 T-Pose 肩腋捏瘪），五视角保持完全一致的头脚高度、眼线、肩线与腰线水平对齐；
3. 纯白背景，零文字、零 LOGO、零杂乱阴影；干净清晰的动画线稿与平涂赛璐璐色块，光线柔和均匀。
```
*(若角色存在明显左右不对称设计，改用两张 4 视角图生成真·高清八视图：`turnaround_8view_a.png` 包含 `0°正 / 45°左前 / 90°左侧 / 135°左后`，`turnaround_8view_b.png` 包含 `180°正背 / 135°右后 / 90°右侧 / 45°右前`，严禁 8 个人挤在同一张图里。)*

### 2. Sheet 2 — 多组件多视角拼板 A：头部·发型·手部·鞋履（含组件级俯/仰视）(`refs/callout_head_hair_hands.png`)
```text
严格以附带的原始角色原画与设定图为基准，在纯白背景上制作「3D 建模多组件多视角拆分拼板 A（Head, Hair, Hands & Footwear Multi-View Callout Sheet）」，严格采用正交无透视畸变视角（orthographic view, no perspective distortion），按清晰三行网格分区排布（同一张图集中多个组件的多视角，绝不杂乱重叠）：
- 第 1 行｜发型与肩领 4 视图：正面 Front、正侧面 Side、背面 Back、以及【头顶+双肩俯视图 Top-Down View】，清晰展示发旋/发缝走向、前刘海分簇厚度、鬓角与耳朵/后颈发际线及肩领的遮挡关系；
- 第 2 行｜手部 3 视图：手背 Dorsal、掌心 Palmar、侧面 Side 自然放松微曲弧度（含手套或袖口衔接细节，五指比例清晰）；
- 第 3 行｜鞋履 4 视图：正面 Front、外侧面 Side、后跟 Back、以及【鞋底仰视图 Bottom-Up Sole View】，清晰呈现鞋跟高度、鞋带/扣件与鞋底厚度纹路。
纯白背景、零文字标注、清晰赛璐璐动画线稿与平涂色块，100% 保持原画画风与配色一致。
```

### 3. Sheet 3 — 多组件多视角拼板 B：服装剥离分层·配饰·材质色卡 (`refs/callout_outfit_props.png`)
```text
严格以附带的原始角色原画与三视图为基准，在纯白背景上制作「3D 建模多组件多视角拆分拼板 B（Costume Peel-Away Layers, Props & Material Swatches Sheet）」，严格采用正交无透视畸变视角（orthographic view, no perspective distortion），按清晰三行网格分区排布：
- 第 1 行｜服装剥离分层（Peel-Away Layers）：脱去外衣/披肩/领巾后的贴身内搭正视图与背视图，以及衣领、领结/丝带、袖口与裙褶的正面/侧面/背面多视角（明确内外层穿插厚度，防止建模粘连）；
- 第 2 行｜独立配饰与道具微型三视图：发饰、金属扣、腰带、包袋或武器等关键配件的正面/侧面/背面多视角 + 身体挂载连接点（Attachment Point）与厚度截面示意；
- 第 3 行｜平涂材质色卡条（Color & Material Swatch Strip）：横向排列角色各部位纯色块（皮肤、发根/发尾、主副布料、袜类、皮革、金属），用简洁视觉纹理区分哑光布料、丝绒、微光皮革与金属质感。
纯白背景、零杂乱大段文字、干净清晰的动画设定集画风，100% 忠于原画配色与结构。
```

### 4. Sheet 4 — 2D 九宫格表情与口型设定表 (`refs/expressions_ref.png`)
```text
严格以附带的原始角色原画正脸为唯一基准，制作「3×3 九宫格角色表情设定表」，用于 3D 形态键（Shape Keys）逐格还原。所有 9 格保持完全一致的脸型、瞳色、发型、画风与镜头构图（严禁换脸或崩人设）：
- 第 1 行：常态默认（严格还原原画神态）、温柔闭眼/眨眼（Blink）、元气微笑（Joy）
- 第 2 行：轻度害羞微红颊（Shy）、清冷忧郁/委屈（Sorrow）、认真/微怒皱眉（Serious/Angry）
- 第 3 行：微微惊讶（Surprised）、张嘴口型「A / O」、微笑轻启口型「I / E」
纯白无字背景，高清动画原画特写质量。
```

### 5. 强制前置验收闸门（HARD STOP）
动 Blender 代码之前，把已有或生成的参考页与 `canon_source.*` 逐项比对，记录换脸、比例漂移、视角冲突和不确定细节。只有能影响建模的参考包经用户确认后才用于对应部位；若来源视图相互矛盾，暂停该部位并请用户指定优先依据。不要声称生成图达到了“100%还原”。

---

## Stage 0–1: Blender Execution (MCP + Headless CLI), Slicing & QA Cameras

1. **Blender & MCP Tooling (`mcp__blender` + Reproducible Scripts)**:
   - MCP is an optional execution and inspection bridge; it does not make a reconstruction more accurate by itself. Before using it, inspect the open scene's file path and confirm it belongs to this work directory. If the scene is unrelated or its ownership is unclear, do not switch or load files into that session; use an isolated headless Blender process instead.
   - Do not launch multiple Blender GUI windows to parallelize work. Keep each model and its iteration files in its own directory, and use `blender --background` for isolated renders and batch work. Only sync a milestone into the user's open window when that window is confirmed to be the intended project and the user wants a live preview.
   - **Always Keep Reproducible Modular Scripts**: Never build solely via unrepeatable one-off MCP snippets. Keep modeling steps in idempotent modular `bpy` scripts (`build.py` + domain modules), runnable headlessly via `blender --background --python build.py` for clean multi-iteration rendering (`stages/iter_NN.blend`).
2. **Pixel-Aligned Blueprint Slicing**: Run `scripts/slice_turnaround.py` on the approved turnaround to output identical-size, head-to-feet Y-aligned `front.png`, `side.png`, `back.png` inside `<workdir>/refs/` (`<workdir>/` contains `refs/`, `scripts/`, `stages/`, `renders/`).
3. **Pixel-to-Meter Registration (`studio.py`)**: Measure directly in reference pixel space so proportions match the orthos pixel-for-pixel:
   ```python
   S = TARGET_HEIGHT / REF_HEIGHT_PX
   def xyz(p):
       return (p[0] * S, p[1] * S, (FOOT_Y_PX - p[2]) * S)
   ```
4. **Fast 6-Camera EEVEE Rig**:
   - Engine: `BLENDER_EEVEE`, Color Management: `Standard` (`look='None'`, avoids Filmic/AgX grey desaturation).
   - Samples: `10` for `iter_01..iter_06` (~5s per round), `64` for `final`.
   - Use fixed **orthographic** full-body cameras for `01_front.png`, `02_side.png`, and `03_back.png`; keep framing, resolution, pose, and orthographic scale unchanged across iterations. Perspective 85mm cameras are for `04_hero_34.png`, `05_face_closeup.png`, and `06_hands_closeup.png`, not for measuring turnaround proportions.
   - Use consistent three-point anime studio lighting (warm key + cool fill + edge rim light). Keep the QA render background plain or transparent so the comparison helper can isolate the silhouette.

---

## Stage 2: Strict 4-Domain Modular Architecture (`build.py`)

**Never fuse the character into one monolithic mesh.** Split into independent, idempotent scripts (`stages/iter_NN.blend` immutable checkpoints) across 4 standardized modular domains (`Mirror` + `Subdivision Surface` + `Weighted Normal`):

| Domain | Modules & Collections | Mandatory Production Rules |
|---|---|---|
| **Domain A: Head, Face & 3-Layer Hair** | `head.py`, `paint.py`, `expressions.py`, `hair.py`<br>(`Face_Base`, `Eye_L/R`, `Hair_Front`, `Hair_Side`, `Hair_Back`) | • **Face Topology & Normal Editing:** Keep ≥ 2–3 concentric edge loops around eyes & mouth (required for clean Shape Keys); apply Blender **`Data Transfer` modifier** transferring smooth spherical/ellipsoid vertex normals onto the face mesh to eliminate harsh 360° cheek/nose shadows.<br>• **3D Facial Depth:** Subtle eye-socket concavity, gentle nose bridge, curved luminous eyes + **separate 3D curved upper/lower eyelash strips** matching the reference eyelid mood.<br>• **Three-Layer Sculpted Hair:** (1) recessed inner shadow cap preventing scalp leaks, (2) volumetric **diamond/crescent cross-section** main clumps with a natural crown part/whorl groove (never flat paper strips, sawtooth tips, or smooth eggshell crowns), (3) 6–12 airy outer flyaway wisps/ahoge + soft **forehead bangs cast shadow** + **root-to-tip color gradient**. |
| **Domain B: A-Pose Body & Hands** | `body.py`, `hands.py`<br>(`Body_Skin`, `Hands`) | • Continuous A-Pose base body (shrink/mask covered torso areas under thick outfits).<br>• **Natural Hands (`06_hands_closeup.png`)**: Beveled palm + subtle thenar pad + smoothly tapered, jointed, gently curled fingers (zero stiff claw tubes). |
| **Domain C: Layered Garments** | `outfit.py` / `blouse.py` / `skirt.py` / `shoes.py`<br>(`Cloth_Inner`, `Cloth_Outer`, `Footwear`) | • Separate inner wear (`Cloth_Inner`) from outer layers (`Cloth_Outer`, pleats, ribbons, hems) strictly following `callout_outfit_props.png` peel-away layers.<br>• Genuine thickness (`Solidify`/bevels), organic wave hem, shoe heel/sole details matching `callout_head_hair_hands.png`, zero body poke-through. |
| **Domain D: Props & Accessories** | `accessories.py`<br>(`Accessories`, `Props`) | • Hair clips, bows, metal buckles, belts, hats, and weapons built as independent parentable objects matching `callout_outfit_props.png` mini-turnarounds and attachment points. |

---

## Stage 3: Dual-Ready Layered Anime Materials (`materials.py`)

**Hard Ban:** Never make the whole model flat `ShaderNodeEmission` (turns into flat paper in 360° orbit or glTF export). Use **glTF-compatible Principled PBR + Stylized Anime Shading** across 6 distinct material classes:

| Material Class | Roughness | Surface / Special Response |
|---|---|---|
| **Skin** | `0.62–0.70` | Smooth sphere-edited normals + warm soft terminator, zero oily glare |
| **Hair** | `0.38–0.48` | Flowing **Angel Ring** specular band + root-to-tip gradient + subtle strand bump |
| **Fabric / Uniform / Dress** | `0.80–0.90` | Micro-weave grain roughness + soft grazing `Sheen` |
| **Tights / Stockings** | `0.68–0.78` | Grazing velvet sheen + subtle warm skin-through gradient |
| **Leather / Shoes / Belts** | `0.34–0.44` | Subtle leather micro-grain normal + soft semi-gloss |
| **Metal / Gems / Hardware** | `0.20–0.32` | `Metallic 0.80–0.92`, crisp specular accents |

Preserve clean high-res **Base Color (sRGB PNG / WebP 95) + Roughness + Normal** maps in exported `.glb` files, plus ultra-thin restrained inverted-hull outlines.

---

## Stage 4: Approved-Sheet 3D Expressions & Secondary Physics (`expressions.py`, `rig_physics.py`)

1. **3D Expression & Lip-Sync Shape Keys** (glTF `morphTargets` / VRM compatible, matched cell-by-cell against approved `refs/expressions_ref.png`):
   - `Basis`, `Blink`, `Blink_L`, `Blink_R`, `Joy`, `Shy` (with subtle blush reveal), `Sorrow`, `Angry`, `Surprised` + visemes `Vrc_A`, `Vrc_I`, `Vrc_U`, `Vrc_E`, `Vrc_O`.
   - Render **`08_expressions_sheet.png`** and verify against `refs/expressions_ref.png` — zero eyeball poke-through, faithful character mood.
2. **Humanoid Rig, Colliders & Secondary Physics**:
   - Clean A-Pose armature (`Hips..Head`, limbs, basic finger curl bones) + standardized secondary spring-bone chains (`J_Sec_Hair_L/R/B_*`, `J_Sec_Skirt_01..12`, `J_Sec_Ribbon_*`) + root-to-tip `Pin_*` weight groups (`1.0 -> 0.0`) + leg/torso collision capsules (`Col_Thigh_L/R`, `Col_Torso`).
   - Render **`07_physics_sway.png`** (gentle wind/turn frame) verifying natural sway with zero torso/leg clipping.

---

## Reference-Driven Iteration & Quality Gates

| Stage | Focus | Mandatory Visual Gate |
|---|---|---|
| **Stage -1** | AI Reference Pack (`turnaround_4view`, `callout_head_hair_hands`, `callout_outfit_props`, `expressions_ref`) via `$gpt-image-playground` (fallback `$codex-image2`) | **User/visual approval against `canon_source` before any 3D** |
| **iter_01** | Modular A-Pose body proportions | Register and compare `front.png`, `side.png`, `back.png`; log proportion and silhouette errors |
| **iter_02** | Layered garments, peel-away innerwear, footwear & props | Match `callout_outfit_props.png` & `callout_head_hair_hands.png`, grounded feet (`Z=0`) |
| **iter_03** | **Three-layer sculpted hair** + **Hands polish** | Volumetric hair (front/side/back) + `06_hands_closeup.png` |
| **iter_04** | **Sculpted 3/4 face + `Data Transfer` normals + 3D eyelashes + bangs shadow** | `05_face_closeup.png` & `04_hero_34.png` vs `canon_source` |
| **iter_05** | **6-class layered glTF PBR/NPR materials** | Hair angel ring, tip gradient, cloth sheen, leather/metal |
| **iter_06** | **3D Expression & Viseme Shape Keys** | `08_expressions_sheet.png` matched to approved `refs/expressions_ref.png` |
| **iter_07 / final** | **Humanoid Rig + Secondary Physics + Colliders** + 64-sample final & `.glb` | `07_physics_sway.png` + face-forward (`+Z`), rigged `.glb` with morphTargets |

These are work milestones, **not a seven-round limit or an automatic likeness pass**. Repeat the render, comparison, correction, and recheck loop for as long as identity-critical differences remain.

### Required Comparison Loop

1. Keep supplied official art unchanged in `refs/`; label generated callouts separately and never let an unapproved generated sheet overrule the canon source. If supplied views conflict, record the conflict and ask which source controls before changing that feature.
2. Render front, side, and back from the fixed orthographic QA cameras at the same pose and framing each round. Save each round to a new immutable path such as `renders/iter_08/` and `qa/iter_08/`; do not replace the prior evidence.
3. Run `scripts/compare_turnaround.py` on **all required views (`front`, `side`, `back`, plus `front45`/`back45` when available)**. It writes per-view 4-panel head close-ups (`{view}_head_comparison.png` with a **50% Ghost Overlay**), `{view}_head_overlay.png`, `Head 18% IoU`, `Head Lineart F1`, full/head silhouette IoU, boundary error, scale/proportion ratios, and optional landmark errors. Inspect every overlay; silhouette IoU alone never certifies facial likeness.

   ```bash
   python scripts/compare_turnaround.py \
     --reference-dir refs \
     --render-dir renders/iter_08 \
     --output-dir qa/iter_08
   ```

   If the images contain hard-to-segment backgrounds or the face needs closer measurement, provide a landmark JSON in source-image pixel coordinates. Use paired names such as eye centers, eyelid corners, nose tip, mouth corners, chin, crown, shoulders, waist, hem, and ankle. Example:

   ```json
   {
     "front": {
       "reference": {"eye_left": [310, 214], "nose_tip": [350, 244], "chin": [350, 281]},
       "render": {"eye_left": [298, 201], "nose_tip": [350, 238], "chin": [350, 286]}
     }
   }
   ```

   Pass it with `--landmarks qa/landmarks.json`. The helper normalizes point error by character height and emits the paired residuals.
4. Before editing, write a short mismatch list ordered by impact: identity/face, head and hair silhouette, body proportions, outfit silhouette, then small details. Each item names the view, reference evidence, measured or observed difference, and the Blender module/object likely responsible. Change one coherent group at a time so the next render can confirm whether it helped.
5. Re-render the changed view set and compare against the same authoritative references. Keep the previous `.blend`, render, and report as an immutable checkpoint. If a change worsens a critical match, return to the last checkpoint in the isolated project and try a narrower correction.
6. **1:1 Head Acceptance Gate (Triple Hard Gate + 4 Redlines — NEVER Front-Only Pass):**
   - **Multi-View Authority:** Official `front`, `side`, and `back` views must ALL pass quantitative + 50% ghost-overlay review (`Head 18% IoU ≥ 0.92` for front/side and `≥ 0.88` for back as a *necessary* diagnostic floor, never sufficient on its own); `45°`/`135°` and top-down crown views must also be checked for 3D cheek/eye-socket volume and zero flat-card artifacts.
   - **4 Automatic-Fail Head Redlines** (any single violation = immediate rework, even if IoU > 0.90):
     1. **Eye Curvature, Dual Highlights & Expression Mood:** Exact upper/lower lid arc, eye openness/roundness, iris dual specular highlights, and brow-to-eye vertical spacing matching the canon art (never squinted/slanted when the art is wide/neutral).
     2. **Bangs Sharpness & Brow/Eye Clearance:** Fine, separated pointed strands with clear negative-space gaps showing the brows/eyelids behind them (never a thick chunky V-slab or blunt tips).
     3. **Lower Hair Tip Direction:** Cheek/jaw-framing tips must curl smoothly in the exact direction of the canon drawing (inward hug vs outward flip — never bell-bottom outward flare).
     4. **Crisp Anime Ink Lineart:** Sharp, uniform dark ink contours around jaw, nose/mouth, and internal hair-strand separations (no muddy/blurred soft-clay edges).
   - **Final Handoff:** Do not claim likeness acceptance until all authoritative + multi-angle head overlays pass visual review or the user explicitly signs off on any remaining delta.

When the character still does not resemble the reference, do not compensate with more detail, polish, or rigging. Return to the largest silhouette and face mismatches, revise the geometry or reference registration, and repeat the loop. If the available views cannot determine a feature, mark it uncertain instead of inventing a confident reconstruction.

---

## Copy-Paste Master Launch Prompt (中文通用一键启动提示词)

Replace `<bracketed placeholders>` and paste into a clean Codex / Claude Code / Antigravity session:

```text
这是一项独立的「端到端二次元 3D 角色建模」任务，所有产物严格隔离在 `<工作目录>` 中，不触碰其他项目文件。请完整遵循 `blender-3view-anime-modeling`（V4.5）技能规范，以参考还原度为先。

一、输入原画与前置参考包验收闸门（Stage -1，严禁瞎猜！）
- 原始基准原画：`<工作目录>/refs/canon_source.*`（角色：`<角色名称>`，目标身高 `<如 1.62m>`）
- 生图技能优先级：**优先调用 `$gpt-image-playground`**（`--image <canon_source> --resolution 2K --output <工作目录>/refs/`），不可用时再降级使用 **`$codex-image2`**。严禁 8 个全身硬挤进 1 张图糊掉细节，也严禁生成无意义的全身仰视图，统一采用以下结构：
  1. `refs/turnaround_5view.png`（常规对称角色默认用 5 视角半圈正交图：`0°正 / 45°斜前 / 90°正侧 / 135°斜后 / 180°正背`，切分对齐 `front.png`、`side.png`、`back.png`；若角色存在明显左右不对称设计，则拆成两张 4 视角图 `turnaround_8view_a/b.png` 组成真·高清八视图；已有官方三视图可复用）
  2. `refs/callout_head_hair_hands.png`（拼板 A：发型正/侧/背/**头顶+双肩俯视** 4 视图 + 手部手背/掌心/侧面 3 视图 + 鞋履正/侧/后跟/**鞋底仰视** 4 视图）
  3. `refs/callout_outfit_props.png`（拼板 B：服装剥离分层 Peel-Away 内搭与衣领领结多视角 + 配饰/道具微型三视图与挂载点 + 平涂材质色卡条）
  4. `refs/expressions_ref.png`（3×3 九宫格同镜头表情与口型设定表）
- 【强制前置闸门】：若上述参考图缺失或细节不清，请先按本技能 Stage -1 提示词以 `canon_source` 为唯一基准补齐，并暂停把生成的参考包（尤其是两张多视角组件拼板与 `expressions_ref.png` 表情表）发给我核对还原度；确认 100% 忠于原画、不换脸、多视角逻辑一致后再进入 Blender 建模！

二、Blender MCP 联动 + 四域分模块 Blender 5.x 施工规范（严禁合死成单一整网格！）
0. 【Blender 与 MCP 工具调用】所有几何/材质/骨骼操作必须在本地 Blender 5.x 中执行，并保留可重跑的模块化 `bpy` 脚本（`blender --background --python build.py`）。MCP 只负责操作/检查 Blender，不会自动提高还原度。调用 MCP 前先读取当前场景文件路径；确认属于本任务且用户需要实时预览时才操作当前窗口。遇到无关或不明场景时，不切换、不加载文件，使用隔离的 `--background` 进程完成建模和截图。禁止为并行而打开多个 GUI 窗口。
1. 【像素坐标 + 六机位棚】`studio.py` 按对齐参考图像素坐标换算米制（`S = 目标身高 / 参考像素高度`）；`BLENDER_EEVEE` + `Standard` 色彩管理（`10` 采样迭代 / `64` 采样终稿）；`01_front`、`02_side`、`03_back` 使用固定正交机位与固定构图，`04_hero_34`、`05_face_closeup`、`06_hands_closeup` 使用 85mm 机位。每次迭代都运行 `scripts/compare_turnaround.py`，保存注册叠加图、轮廓 IoU、边界误差与差异清单；按清单修正后重渲染复验。不得用透视镜头判断三视图比例。
2. 【4 大模块域独立可重跑脚本】`build.py` 保留不可变快照 `stages/iter_NN.blend`：
   - A 域（头部/面部/三层发）：眼周与嘴周 ≥ 2~3 圈环形布线 + **`Data Transfer` 球形顶点法线编辑**消除脸部脏阴影 + 微凹眼眶与独立 3D 弯曲上下睫毛；头发分 `Hair_Front/Side/Back` 与三层纵深（内层暗影发底壳 + 饱满**菱形/新月截面**主发簇与头顶发缝起伏 + 6~12 缕外层游离碎发/呆毛 + **额头刘海投影** + **发根到发尾渐变**）。
   - B 域（A-Pose 素体与手部）：连续素体 + 饱满掌丘与分段圆润微弯五指（必过 `06_hands_closeup.png`，杜绝细爪感）。
   - C 域（分层服饰与鞋履）：按 `callout_outfit_props.png` 剥离分层拆分 `Cloth_Inner` / `Cloth_Outer`，还原真实厚度、褶皱起伏与 `callout_head_hair_hands.png` 的鞋跟/鞋底细节。
   - D 域（配饰与道具）：发饰、扣件、武器等按 `callout_outfit_props.png` 微型三视图与挂载点独立建模。
3. 【6 类分层真实材质（严禁全员纯 Emission 平涂！）】兼容 glTF / Three.js 的 Principled PBR + 柔和二次元着色：皮肤（`0.62~0.70`）、头发（流动天使光环 + 发尾渐变 + 发丝微凹凸）、布料（`0.80~0.90` + `Sheen` 绒边）、袜类、皮革（`0.34~0.44`）、金属（`Metallic 0.80~0.92`），保留高清 sRGB PNG/WebP 95 贴图与极细克制描边。
4. 【3D 表情形态键】严格对照已验收的 `refs/expressions_ref.png` 制作 glTF/VRM 兼容 Shape Keys（`Basis / Blink / Blink_L / Blink_R / Joy / Shy / Sorrow / Angry / Surprised / Vrc_A-I-U-E-O`），渲染 `08_expressions_sheet.png` 逐格核对且零眼球穿模。
5. 【标准骨架 + 碰撞体 + 二级物理随动】绑定 A-Pose 人形骨架 + 标准化二级物理链（`J_Sec_Hair_L/R/B_*`、`J_Sec_Skirt_01..12`、`J_Sec_Ribbon_*`）+ `Pin_*` 渐变权重组 + 腿部/躯干碰撞胶囊（`Col_Thigh_L/R`、`Col_Torso`），渲染 `07_physics_sway.png` 验证飘动零穿模。

三、头部「1:1 绝对还原」三重硬门禁与持续迭代交付
1. 【多视角协同卡关】禁止只看正面放行！官方 `front / side / back` 三视图全部进硬门禁（`Head 18% IoU` 正/侧 `≥ 0.92`、背 `≥ 0.88` 仅作最低门槛）；`45° / 135°` 半圈与头顶俯视必检立体过渡、眼窝不凹陷、后发不扁塌。
2. 【头部四条一票否决红线】（即使轮廓 IoU > 0.90，犯任意一条即打回重修）：
   - **眼型神态与双高光**：上/下眼睑弧度、圆润度、眉眼间距与虹膜高光必须忠于原画（严禁把圆眼压成斜扁半睁眼）；
   - **刘海碎发锐度与透眉间距**：眼前刘海必须保留纤细尖锐的分缕空隙并透出眉毛/上眼睑，严禁厚重实心发片；
   - **下摆发尾收束方向**：贴脸发尾严格按原画方向收尖内扣或外翘，严禁无端喇叭口外翻；
   - **二次元锐利黑线描边**：下颌线、五官与发丝内部分缕必须具备均匀锐利的动画黑线稿，严禁发糊发闷。
3. 【持续迭代】按 `iter_01`（比例）→ `iter_02`（服饰细节）→ `iter_03`（三层雕塑发+手部特写）→ `iter_04`（3/4 立体脸+法线球+睫毛+刘海投影）→ `iter_05`（6 类分层材质）→ `iter_06`（3D 表情表 `08_expressions_sheet.png`）→ `iter_07`（骨骼物理）推进，轮数不限。每轮必跑 `compare_turnaround.py` 生成 **50% 半透明叠图（`{view}_head_overlay.png`）与 4 格头部对比图**，逐条消差异后再渲染。只在正/侧/背 + 45°/135° 头部特写均通过三重门禁或由我明确签字放行后，才可报告验收通过。
交付：`renders/final/01..08.png`（全 8 张）、可编辑 `<角色名>_master.blend`、以及正脸朝前（`+Z`）、脚底归零（`Z=0`）、完整保留骨骼/形态键/分层 PBR 通道的高清 `<角色名>_master.glb`。
```
