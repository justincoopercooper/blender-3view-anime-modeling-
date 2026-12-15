---
name: blender-3view-anime-modeling
description: Use when building production-grade stylized anime 3D characters, outfits, or props in Blender 5.x from character artwork or turnaround sheets—covering AI multi-view/callout/expression sheet expansion with fidelity approval gates, modular topology with anime normal editing, sculpted three-layer hair, natural hands, 3D expression shape keys, layered PBR-compatible materials, and secondary cloth/hair physics rigging.
---

# Blender Stylized Anime Modeling Pipeline (V4.2 — Unified Single-File Skill)

## Overview

Turn original 2D character artwork or a turnaround sheet into a **production-grade, canon-faithful, modular, expressive, rigged & physics-ready stylized anime 3D character** in Blender 5.x — engineered for real-time 360° orbit, facial expressions/lip-sync, and secondary cloth/hair motion in Blender, Three.js, Unity, or VRM runtimes.

**Core principle:** Never guess hidden angles, hair crowns, under-garment layers, or character-specific expressions inside Blender. First expand and **approve** a 100%-canon **4-Sheet Reference Pack** (4-View A-Pose Turnaround + 2 Multi-View Component Breakdown Sheets + 3×3 Expression Sheet) against the original art; then build strictly in **4 modular domains** using pixel-aligned orthos, anime face normal editing (`Data Transfer`), three-layer volumetric hair, glTF-compatible layered materials, verified 3D Shape Keys, and secondary physics rigging with collision capsules.

## When to Use

- Building any stylized anime character (school uniform, fantasy dress, armor, long/short/twin-tail hair, capes, weapons/props) with high fidelity to original 2D anime artwork.
- You only have 1–2 illustrations or a basic turnaround sheet and need consistent extra angles (3/4, back, top crown), fine costume/prop callouts, and approved 2D expressions before 3D sculpting.
- You need a real interactive 3D asset (modular parts, clean face edge loops & smooth anime normals, volumetric hair, natural hands, orbit-ready materials, verified 3D expressions, and cloth/hair physics) rather than a flat static render or uneditable multi-million-triangle AI scan.

**When NOT to use:** Photorealistic human scans, architectural photogrammetry, or multi-character environments in one monolithic script (always build each hero character/prop in its own isolated directory first).

---

## Stage -1: Reference Pack Expansion & Fidelity Gate (Before Blender!)

If you only have 1–2 illustrations or lack back/3/4 angles, hair crown/whorl, peel-away innerwear, shoe/hand angles, or an expression sheet, **do NOT improvise them in 3D**. Keep `refs/canon_source.*` as ground truth and expand missing sheets first.

### Image-Generation Skill Priority & Packing Rules
1. **Tool Priority**:
   - **Primary (Preferred)**: Use **`$gpt-image-playground`** (`gpt-image-playground generate ... --image <canon_source> --aspect-ratio 16:9 --resolution 2K --output <workdir>/refs/`). Keep the user's GPT Image Playground desktop app running and run generation in background.
   - **Secondary (Fallback)**: Fall back to **`$codex-image2`** (`gpt-image-2` API) if GPT Image Playground is closed or unavailable (or another character-consistent img2img generator when running outside Codex).
2. **Multi-Component Multi-View Packing Rule**:
   - **Never generate 1 separate image per tiny component** (wastes credits and causes palette/proportion drift).
   - **Never cram 20+ tiny views into 1 image** (hands, buckles, and hair crowns lose crispness).
   - **Optimal Production Packing**: Group related components into **2 neatly gridded Multi-View Component Breakdown Sheets (6–10 orthographic views per sheet, zero perspective distortion)**, keeping the entire Stage -1 pack at **3–4 sheets total** (only **3 sheets** when an official 3-view turnaround already exists).

### 1. Sheet 1 — 全身 4 视角 A-Pose 正交设定图 (`refs/turnaround_4view.png`) *(已有官方三视图可复用)*
```text
严格以附带的原始角色原画为唯一基准，绘制同一角色的 4 视角高精度角色设定图（从左到右：背面 Back、正面 Front、正侧面 90° Side、3/4 英雄视角 Three-Quarter），用于 3D 建模正交蓝图（orthographic view, no perspective distortion）。
要求：
1. 100% 忠于原画的五官脸型、瞳色高光、发型分缕、服装层次、配色和头身比例，严禁重新设计或改变任何装饰；
2. 统一采用自然放松的 A-Pose 站姿（双臂斜下垂 25°~35°，手指柔和微张，避免 T-Pose 肩腋捏瘪），四视角保持完全一致的头脚高度、眼线与腰线水平对齐；
3. 纯白背景，零文字、零 LOGO、零杂乱阴影；干净清晰的动画线稿与平涂赛璐璐色块，光线柔和均匀。
```

### 2. Sheet 2 — 多组件多视角拼板 A：头部·发型·手部·鞋履 (`refs/callout_head_hair_hands.png`)
```text
严格以附带的原始角色原画与三视图为基准，在纯白背景上制作「3D 建模多组件多视角拆分拼板 A（Head, Hair, Hands & Footwear Multi-View Callout Sheet）」，严格采用正交无透视畸变视角（orthographic view, no perspective distortion），按清晰三行网格分区排布（同一张图集中多个组件的多视角，绝不杂乱重叠）：
- 第 1 行｜发型 4 视图：正面 Front、正侧面 Side、背面 Back、以及【头顶俯视图 Top-Down View】，清晰展示发旋/发缝走向、前刘海分簇厚度、鬓角与耳朵/后颈发际线的遮挡关系；
- 第 2 行｜手部 3 视图：手背 Dorsal、掌心 Palmar、侧面 Side 自然放松微曲弧度（含手套或袖口衔接细节，五指比例清晰）；
- 第 3 行｜鞋履 4 视图：正面 Front、外侧面 Side、后跟 Back、鞋底轮廓 Bottom，清晰呈现鞋跟高度、鞋带/扣件与鞋底厚度。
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
动任何一行 Blender 代码之前，把补全的 `turnaround_4view.png`、`callout_head_hair_hands.png`、`callout_outfit_props.png`、`expressions_ref.png` 与 `canon_source.*` 逐项比对，**确认不换脸、零幻觉改设、A-Pose 头脚等高、各组件正/侧/背/俯视无逻辑打架、且表情设定表经用户确认通过**后，才允许进入 3D 建模！

---

## Stage 0–1: Blender Execution (MCP + Headless CLI), Slicing & 85mm Studio Rig

1. **Blender & MCP Tooling (`mcp__blender` + Reproducible Scripts)**:
   - **Check Blender MCP First**: If the `mcp__blender` server (`MCP for Blender`, e.g., `execute_blender_code`, `get_scene_info`, `get_viewport_screenshot`) is connected and the user has Blender open, use it for **live viewport inspection, camera framing checks, material/normal tweaks, or loading `stages/final.blend` into the user's open Blender GUI** so the user sees progress in real time.
   - **Always Keep Reproducible Modular Scripts**: Never build solely via unrepeatable one-off MCP snippets—every modeling step must live in idempotent modular `bpy` scripts (`build.py` + domain modules), runnable headlessly via `blender --background --python build.py` for clean multi-iteration rendering (`stages/iter_NN.blend`), and synced back into the live Blender window (via `mcp__blender` `bpy.ops.wm.open_mainfile(...)` or `File -> Open`) at milestone checkpoints.
2. **Pixel-Aligned Blueprint Slicing**: Run `scripts/slice_turnaround.py` on the approved turnaround to output identical-size, head-to-feet Y-aligned `front.png`, `side.png`, `back.png` inside `<workdir>/refs/` (`<workdir>/` contains `refs/`, `scripts/`, `stages/`, `renders/`).
3. **Pixel-to-Meter Registration (`studio.py`)**: Measure directly in reference pixel space so proportions match the orthos pixel-for-pixel:
   ```python
   S = TARGET_HEIGHT / REF_HEIGHT_PX
   def xyz(p):
       return (p[0] * S, p[1] * S, (FOOT_Y_PX - p[2]) * S)
   ```
4. **Fast 6-Camera 85mm EEVEE Rig**:
   - Engine: `BLENDER_EEVEE`, Color Management: `Standard` (`look='None'`, avoids Filmic/AgX grey desaturation).
   - Samples: `10` for `iter_01..iter_06` (~5s per round), `64` for `final`.
   - **6 Fixed 85mm Telephoto Cameras** + 3-point anime studio lighting (warm key + cool fill + edge rim light):
     `01_front.png`, `02_side.png`, `03_back.png`, `04_hero_34.png`, `05_face_closeup.png`, `06_hands_closeup.png`.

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

## 7-Iteration Visual Closed Loop & Quality Gates

| Stage | Focus | Mandatory Visual Gate |
|---|---|---|
| **Stage -1** | AI Reference Pack (`turnaround_4view`, `callout_head_hair_hands`, `callout_outfit_props`, `expressions_ref`) via `$gpt-image-playground` (fallback `$codex-image2`) | **User/visual approval against `canon_source` before any 3D** |
| **iter_01** | Modular A-Pose body proportions | Pixel match vs `front.png`, `side.png`, `back.png` |
| **iter_02** | Layered garments, peel-away innerwear, footwear & props | Match `callout_outfit_props.png` & `callout_head_hair_hands.png`, grounded feet (`Z=0`) |
| **iter_03** | **Three-layer sculpted hair** + **Hands polish** | Volumetric hair (front/side/back) + `06_hands_closeup.png` |
| **iter_04** | **Sculpted 3/4 face + `Data Transfer` normals + 3D eyelashes + bangs shadow** | `05_face_closeup.png` & `04_hero_34.png` vs `canon_source` |
| **iter_05** | **6-class layered glTF PBR/NPR materials** | Hair angel ring, tip gradient, cloth sheen, leather/metal |
| **iter_06** | **3D Expression & Viseme Shape Keys** | `08_expressions_sheet.png` matched to approved `refs/expressions_ref.png` |
| **iter_07 / final** | **Humanoid Rig + Secondary Physics + Colliders** + 64-sample final & `.glb` | `07_physics_sway.png` + face-forward (`+Z`), rigged `.glb` with morphTargets |

---

## Copy-Paste Master Launch Prompt (中文通用一键启动提示词)

Replace `<bracketed placeholders>` and paste into a clean Codex / Claude Code / Antigravity session:

```text
这是一项独立的「端到端工业级二次元 3D 角色建模」任务，所有产物严格隔离在 `<工作目录>` 中，不触碰其他项目文件。请完整遵循 `blender-3view-anime-modeling`（V4.2）技能规范，质量优先、不设低质压缩死线。

一、输入原画与前置参考包验收闸门（Stage -1，严禁瞎猜！）
- 原始基准原画：`<工作目录>/refs/canon_source.*`（角色：`<角色名称>`，目标身高 `<如 1.62m>`）
- 生图技能优先级：**优先调用 `$gpt-image-playground`**（`--image <canon_source> --resolution 2K --output <工作目录>/refs/`），不可用时再降级使用 **`$codex-image2`**。严禁一组件生一张图导致色差，也严禁单张塞进 20 格糊掉细节，统一采用「两张多组件多视角正交拼板」结构：
  1. `refs/turnaround_4view.png`（全身 4 视角 A-Pose 正交图及切分后的 `front.png`、`side.png`、`back.png`；已有官方三视图可复用）
  2. `refs/callout_head_hair_hands.png`（拼板 A：发型正/侧/背/头顶发旋俯视 4 视图 + 手部手背/掌心/侧面 3 视图 + 鞋履正/侧/后跟/鞋底 4 视图）
  3. `refs/callout_outfit_props.png`（拼板 B：服装剥离分层 Peel-Away 内搭与衣领领结多视角 + 配饰/道具微型三视图与挂载点 + 平涂材质色卡条）
  4. `refs/expressions_ref.png`（3×3 九宫格同镜头表情与口型设定表）
- 【强制前置闸门】：若上述参考图缺失或细节不清，请先按本技能 Stage -1 提示词以 `canon_source` 为唯一基准补齐，并暂停把生成的参考包（尤其是两张多视角组件拼板与 `expressions_ref.png` 表情表）发给我核对还原度；确认 100% 忠于原画、不换脸、多视角逻辑一致后再进入 Blender 建模！

二、Blender MCP 联动 + 四域分模块 Blender 5.x 施工规范（严禁合死成单一整网格！）
0. 【Blender 与 MCP 工具调用】所有几何/材质/骨骼操作必须在本地 Blender 5.x 中执行，所有迭代工程必须保留可重跑的模块化 `bpy` 脚本（`blender --background --python build.py`）；若当前会话已连接 `mcp__blender`（MCP for Blender），请用它配合实机视口检查、实时微调，并在关键里程碑把最新 `.blend` 同步加载到用户打开的 Blender 窗口中以便实时预览。
1. 【像素坐标 + 85mm 六机位棚】`studio.py` 直接按对齐参考图像素坐标换算米制（`S = 目标身高 / 参考像素高度`）；`BLENDER_EEVEE` + `Standard` 色彩管理（`10` 采样迭代 / `64` 采样终稿）；固定 6 台 85mm 相机：`01_front`、`02_side`、`03_back`、`04_hero_34`、`05_face_closeup`、`06_hands_closeup` + 三点柔光与轮廓背光。
2. 【4 大模块域独立可重跑脚本】`build.py` 保留不可变快照 `stages/iter_NN.blend`：
   - A 域（头部/面部/三层发）：眼周与嘴周 ≥ 2~3 圈环形布线 + **`Data Transfer` 球形顶点法线编辑**消除脸部脏阴影 + 微凹眼眶与独立 3D 弯曲上下睫毛；头发分 `Hair_Front/Side/Back` 与三层纵深（内层暗影发底壳 + 饱满**菱形/新月截面**主发簇与头顶发缝起伏 + 6~12 缕外层游离碎发/呆毛 + **额头刘海投影** + **发根到发尾渐变**）。
   - B 域（A-Pose 素体与手部）：连续素体 + 饱满掌丘与分段圆润微弯五指（必过 `06_hands_closeup.png`，杜绝细爪感）。
   - C 域（分层服饰与鞋履）：按 `callout_outfit_props.png` 剥离分层拆分 `Cloth_Inner` / `Cloth_Outer`，还原真实厚度、褶皱起伏与 `callout_head_hair_hands.png` 的鞋跟/鞋底细节。
   - D 域（配饰与道具）：发饰、扣件、武器等按 `callout_outfit_props.png` 微型三视图与挂载点独立建模。
3. 【6 类分层真实材质（严禁全员纯 Emission 平涂！）】兼容 glTF / Three.js 的 Principled PBR + 柔和二次元着色：皮肤（`0.62~0.70`）、头发（流动天使光环 + 发尾渐变 + 发丝微凹凸）、布料（`0.80~0.90` + `Sheen` 绒边）、袜类、皮革（`0.34~0.44`）、金属（`Metallic 0.80~0.92`），保留高清 sRGB PNG/WebP 95 贴图与极细克制描边。
4. 【3D 表情形态键】严格对照已验收的 `refs/expressions_ref.png` 制作 glTF/VRM 兼容 Shape Keys（`Basis / Blink / Blink_L / Blink_R / Joy / Shy / Sorrow / Angry / Surprised / Vrc_A-I-U-E-O`），渲染 `08_expressions_sheet.png` 逐格核对且零眼球穿模。
5. 【标准骨架 + 碰撞体 + 二级物理随动】绑定 A-Pose 人形骨架 + 标准化二级物理链（`J_Sec_Hair_L/R/B_*`、`J_Sec_Skirt_01..12`、`J_Sec_Ribbon_*`）+ `Pin_*` 渐变权重组 + 腿部/躯干碰撞胶囊（`Col_Thigh_L/R`、`Col_Torso`），渲染 `07_physics_sway.png` 验证飘动零穿模。

三、七轮闭环与最终交付
按 `iter_01`（比例）→ `iter_02`（服饰细节）→ `iter_03`（三层雕塑发+手部特写）→ `iter_04`（3/4 立体脸+法线球+睫毛+刘海投影）→ `iter_05`（6 类分层材质）→ `iter_06`（3D 表情表 `08_expressions_sheet.png`）→ `iter_07/final`（骨骼物理 `07_physics_sway.png` + 64 采样终稿）推进。
交付：`renders/final/01..08.png`（全 8 张）、可编辑 `<角色名>_master.blend`、以及正脸朝前（`+Z`）、脚底归零（`Z=0`）、完整保留骨骼/形态键/分层 PBR 通道的高清 `<角色名>_master.glb`。
```
