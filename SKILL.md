---
name: blender-3view-anime-modeling
description: Use when building production-grade stylized anime 3D characters, outfits, or props in Blender 5.x from character artwork or turnaround sheets—covering AI multi-view/callout/expression sheet expansion with fidelity approval gates, modular topology with anime normal editing, sculpted three-layer hair, natural hands, 3D expression shape keys, layered PBR-compatible materials, and secondary cloth/hair physics rigging.
---

# Blender Stylized Anime Modeling Pipeline (V4.0 — Unified Single-File Skill)

## Overview

Turn original 2D character artwork or a turnaround sheet into a **production-grade, canon-faithful, modular, expressive, rigged & physics-ready stylized anime 3D character** in Blender 5.x — engineered for real-time 360° orbit, facial expressions/lip-sync, and secondary cloth/hair motion in Blender, Three.js, Unity, or VRM runtimes.

**Core principle:** Never guess hidden angles, costume layers, or character-specific expressions inside Blender. First expand and **approve** a 100%-canon Reference Pack (4-View A-Pose Turnaround + Detail Callout Sheet + 2D Expression Sheet) against the original art; then build strictly in **4 modular domains** using pixel-aligned orthos, anime face normal editing (`Data Transfer`), three-layer volumetric hair, glTF-compatible layered materials, verified 3D Shape Keys, and secondary physics rigging with collision capsules.

## When to Use

- Building any stylized anime character (school uniform, fantasy dress, armor, long/short/twin-tail hair, capes, weapons/props) with high fidelity to original 2D anime artwork.
- You only have 1–2 illustrations or a basic turnaround sheet and need consistent extra angles (3/4, back, top crown), fine costume/prop callouts, and approved 2D expressions before 3D sculpting.
- You need a real interactive 3D asset (modular parts, clean face edge loops & smooth anime normals, volumetric hair, natural hands, orbit-ready materials, verified 3D expressions, and cloth/hair physics) rather than a flat static render or uneditable multi-million-triangle AI scan.

**When NOT to use:** Photorealistic human scans, architectural photogrammetry, or multi-character environments in one monolithic script (always build each hero character/prop in its own isolated directory first).

---

## Stage -1: Reference Pack Expansion & Fidelity Gate (Before Blender!)

If you only have 1–2 illustrations or lack back/3/4 angles, hair crown/shoe/collar details, or an expression sheet, **do NOT improvise them in 3D**. Keep `refs/canon_source.*` as ground truth and expand missing sheets using an image-to-image / character-consistent generator (e.g., Nano Banana / `gpt-image-2` / ComfyUI) with the prompts below.

### 1. AI 生图提示词：4 视角 A-Pose 设定图 (`refs/turnaround_4view.png`)
```text
严格以附带的原始角色原画为唯一基准，绘制同一角色的 4 视角高精度角色设定图（从左到右：背面 Back、正面 Front、正侧面 90° Side、3/4 英雄视角 Three-Quarter），用于 3D 建模正交蓝图。
要求：
1. 100% 忠于原画的五官脸型、瞳色高光、发型分缕、服装层次、配色和头身比例，严禁重新设计或改变任何装饰；
2. 统一采用自然放松的 A-Pose 站姿（双臂斜下垂 25°~35°，手指柔和微张，避免 T-Pose 肩腋捏瘪），四视角保持完全一致的头脚高度与腰线水平；
3. 纯白背景，零文字、零 LOGO、零阴影；干净清晰的动画线稿与平涂赛璐璐色块，光线柔和均匀。
```

### 2. AI 生图提示词：模块化细节拆分图 (`refs/callout_details.png`)
```text
严格以附带的原始角色原画与三视图为基准，在纯白背景上制作「3D 建模专用模块化细节拆分图（Callout Breakdown Sheet）」，分块放大展示：
1. 发型拆解：前刘海分簇、鬓角微卷、头顶发旋/发缝俯视图、后脑发尾分层；
2. 服装分层：衣领正/背面、领结/丝带、内搭与外裙/外套穿插关系、袖口与百褶裙摆；
3. 手部与鞋履：自然手掌/指节（含手套/袖口）特写、鞋子正面与侧面鞋跟/鞋底；
4. 独立配饰与道具（如有）：发饰、金属扣、腰带或武器的正/侧特写。
纯白无字背景，100% 保持原画画风与配色一致。
```

### 3. AI 生图提示词：2D 九宫格表情与口型设定表 (`refs/expressions_ref.png`)
```text
严格以附带的原始角色原画正脸为唯一基准，制作「3×3 九宫格角色表情设定表」，用于 3D 形态键（Shape Keys）逐格还原。所有 9 格保持完全一致的脸型、瞳色、发型、画风与镜头构图（严禁换脸或崩人设）：
- 第 1 行：常态默认（严格还原原画神态）、温柔闭眼/眨眼（Blink）、元气微笑（Joy）
- 第 2 行：轻度害羞微红颊（Shy）、清冷忧郁/委屈（Sorrow）、认真/微怒皱眉（Serious/Angry）
- 第 3 行：微微惊讶（Surprised）、张嘴口型「A / O」、微笑轻启口型「I / E」
纯白无字背景，高清动画原画特写质量。
```

### 4. 强制前置验收闸门（HARD STOP）
动任何一行 Blender 代码之前，把补全的 `turnaround_4view.png`、`callout_details.png`、`expressions_ref.png` 与 `canon_source.*` 逐项比对，**确认不换脸、零幻觉改设、A-Pose 头脚等高、且表情设定表经用户确认通过**后，才允许进入 3D 建模！

---

## Stage 0–1: Pixel-Aligned Slicing & 6-Camera 85mm Studio Rig

1. **Pixel-Aligned Blueprint Slicing**: Run `scripts/slice_turnaround.py` on the approved turnaround to output identical-size, head-to-feet Y-aligned `front.png`, `side.png`, `back.png` inside `<workdir>/refs/` (`<workdir>/` contains `refs/`, `scripts/`, `stages/`, `renders/`).
2. **Pixel-to-Meter Registration (`studio.py`)**: Measure directly in reference pixel space so proportions match the orthos pixel-for-pixel:
   ```python
   S = TARGET_HEIGHT / REF_HEIGHT_PX
   def xyz(p):
       return (p[0] * S, p[1] * S, (FOOT_Y_PX - p[2]) * S)
   ```
3. **Fast 6-Camera 85mm EEVEE Rig**:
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
| **Domain C: Layered Garments** | `outfit.py` / `blouse.py` / `skirt.py` / `shoes.py`<br>(`Cloth_Inner`, `Cloth_Outer`, `Footwear`) | • Separate inner wear (`Cloth_Inner`) from outer layers (`Cloth_Outer`, pleats, ribbons, hems).<br>• Genuine thickness (`Solidify`/bevels), organic wave hem, shoe heel/sole details matching `callout_details.png`, zero body poke-through. |
| **Domain D: Props & Accessories** | `accessories.py`<br>(`Accessories`, `Props`) | • Hair clips, bows, metal buckles, belts, hats, and weapons built as independent parentable objects with crisp bevels. |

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
| **Stage -1** | AI Reference Pack (`turnaround_4view`, `callout_details`, `expressions_ref`) | **User/visual approval against `canon_source` before any 3D** |
| **iter_01** | Modular A-Pose body proportions | Pixel match vs `front.png`, `side.png`, `back.png` |
| **iter_02** | Layered garments, pleats, footwear & props | Match `callout_details.png`, grounded feet (`Z=0`) |
| **iter_03** | **Three-layer sculpted hair** + **Hands polish** | Volumetric hair (front/side/back) + `06_hands_closeup.png` |
| **iter_04** | **Sculpted 3/4 face + `Data Transfer` normals + 3D eyelashes + bangs shadow** | `05_face_closeup.png` & `04_hero_34.png` vs `canon_source` |
| **iter_05** | **6-class layered glTF PBR/NPR materials** | Hair angel ring, tip gradient, cloth sheen, leather/metal |
| **iter_06** | **3D Expression & Viseme Shape Keys** | `08_expressions_sheet.png` matched to approved `refs/expressions_ref.png` |
| **iter_07 / final** | **Humanoid Rig + Secondary Physics + Colliders** + 64-sample final & `.glb` | `07_physics_sway.png` + face-forward (`+Z`), rigged `.glb` with morphTargets |

---

## Copy-Paste Master Launch Prompt (中文通用一键启动提示词)

Replace `<bracketed placeholders>` and paste into a clean Codex / Claude Code / Antigravity session:

```text
这是一项独立的「端到端工业级二次元 3D 角色建模」任务，所有产物严格隔离在 `<工作目录>` 中，不触碰其他项目文件。请完整遵循 `blender-3view-anime-modeling`（V4.0）技能规范，质量优先、不设低质压缩死线。

一、输入原画与前置参考包验收闸门（Stage -1，严禁瞎猜！）
- 原始基准原画：`<工作目录>/refs/canon_source.*`（角色：`<角色名称>`，目标身高 `<如 1.62m>`）
- 参考蓝图包：`refs/turnaround_4view.png`（及对齐切分后的 `front.png`、`side.png`、`back.png`）、`refs/callout_details.png`（细节拆分图）、`refs/expressions_ref.png`（3×3 九宫格表情与口型表）。
- 【强制前置闸门】：若上述参考图缺失或细节不清，请先按本技能 Stage -1 提示词以 `canon_source` 为唯一基准补齐，并暂停把生成的参考包（尤其是 `expressions_ref.png` 表情表）发给我核对还原度；确认 100% 忠于原画、不换脸后再进入 Blender 建模！

二、四域分模块 Blender 5.x 施工规范（严禁合死成单一整网格！）
1. 【像素坐标 + 85mm 六机位棚】`studio.py` 直接按对齐参考图像素坐标换算米制（`S = 目标身高 / 参考像素高度`）；`BLENDER_EEVEE` + `Standard` 色彩管理（`10` 采样迭代 / `64` 采样终稿）；固定 6 台 85mm 相机：`01_front`、`02_side`、`03_back`、`04_hero_34`、`05_face_closeup`、`06_hands_closeup` + 三点柔光与轮廓背光。
2. 【4 大模块域独立可重跑脚本】`build.py` 保留不可变快照 `stages/iter_NN.blend`：
   - A 域（头部/面部/三层发）：眼周与嘴周 ≥ 2~3 圈环形布线 + **`Data Transfer` 球形顶点法线编辑**消除脸部脏阴影 + 微凹眼眶与独立 3D 弯曲上下睫毛；头发分 `Hair_Front/Side/Back` 与三层纵深（内层暗影发底壳 + 饱满**菱形/新月截面**主发簇与头顶发缝起伏 + 6~12 缕外层游离碎发/呆毛 + **额头刘海投影** + **发根到发尾渐变**）。
   - B 域（A-Pose 素体与手部）：连续素体 + 饱满掌丘与分段圆润微弯五指（必过 `06_hands_closeup.png`，杜绝细爪感）。
   - C 域（分层服饰与鞋履）：拆分 `Cloth_Inner` / `Cloth_Outer`，还原 `callout_details.png` 的真实厚度、褶皱起伏与鞋跟细节。
   - D 域（配饰与道具）：发饰、扣件、武器等独立可挂载物件。
3. 【6 类分层真实材质（严禁全员纯 Emission 平涂！）】兼容 glTF / Three.js 的 Principled PBR + 柔和二次元着色：皮肤（`0.62~0.70`）、头发（流动天使光环 + 发尾渐变 + 发丝微凹凸）、布料（`0.80~0.90` + `Sheen` 绒边）、袜类、皮革（`0.34~0.44`）、金属（`Metallic 0.80~0.92`），保留高清 sRGB PNG/WebP 95 贴图与极细克制描边。
4. 【3D 表情形态键】严格对照已验收的 `refs/expressions_ref.png` 制作 glTF/VRM 兼容 Shape Keys（`Basis / Blink / Blink_L / Blink_R / Joy / Shy / Sorrow / Angry / Surprised / Vrc_A-I-U-E-O`），渲染 `08_expressions_sheet.png` 逐格核对且零眼球穿模。
5. 【标准骨架 + 碰撞体 + 二级物理随动】绑定 A-Pose 人形骨架 + 标准化二级物理链（`J_Sec_Hair_L/R/B_*`、`J_Sec_Skirt_01..12`、`J_Sec_Ribbon_*`）+ `Pin_*` 渐变权重组 + 腿部/躯干碰撞胶囊（`Col_Thigh_L/R`、`Col_Torso`），渲染 `07_physics_sway.png` 验证飘动零穿模。

三、七轮闭环与最终交付
按 `iter_01`（比例）→ `iter_02`（服饰细节）→ `iter_03`（三层雕塑发+手部特写）→ `iter_04`（3/4 立体脸+法线球+睫毛+刘海投影）→ `iter_05`（6 类分层材质）→ `iter_06`（3D 表情表 `08_expressions_sheet.png`）→ `iter_07/final`（骨骼物理 `07_physics_sway.png` + 64 采样终稿）推进。
交付：`renders/final/01..08.png`（全 8 张）、可编辑 `<角色名>_master.blend`、以及正脸朝前（`+Z`）、脚底归零（`Z=0`）、完整保留骨骼/形态键/分层 PBR 通道的高清 `<角色名>_master.glb`。
```
