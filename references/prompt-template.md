# Universal Copy-Paste Launch Prompts (V3.0 — Sculpted Hair, 3D Expressions, Layered Materials & Physics Ready)

> 100% character-agnostic templates: replace only `<bracketed placeholders>` to build **any** anime character (uniform, fantasy dress, armor, short/long/twin-tail hair, capes, weapons/props).

---

## 中文通用终极版提示词 V3.0（Codex / GPT-6.3 Astra / Claude Code + Blender 5.x）

```text
这是一项独立的「生产级二次元三视图 3D 角色建模」任务，所有产物严格隔离在 `<工作目录>` 中，不触碰其他项目文件。请完整遵循 `blender-3view-anime-modeling`（V3.0）技能规范，质量优先、不设低质压缩死线。

==================================================
一、参考蓝图（已像素级等高对齐）
==================================================
请先用视觉能力仔细阅读以下三视图（角色：`<角色名称>`，目标身高 `<如 1.62m>`）：
- 完整三视图：`<工作目录>/refs/full_turnaround.jpg`
- 对齐单视角：`<工作目录>/refs/front.png`、`<工作目录>/refs/side.png`、`<工作目录>/refs/back.png`

==================================================
二、七阶段全能施工规范（三层雕塑发 + 手脸与3D表情 + 分层材质 + 骨骼物理碰撞）
==================================================
完全依靠三视图 + Blender 5.x 模块化 `bpy` 脚本从零构建（不借用外部现成 3D 扫描模），交付**不仅静态图精美，而且 360° 旋转有真实材质层次、头发立体饱满、自带 3D 表情/眨眼/口型形态键与发裙物理随动**的可用 3D 角色资产：

1. **像素坐标系 + 85mm 六机位验收棚（`scripts/studio.py`）**
   - 直接从对齐后的参考图像素坐标换算到米制坐标（`S = 目标身高 / 参考像素高度`），确保比例与三视图逐像素贴合。
   - 渲染引擎用 `BLENDER_EEVEE`，色彩管理设为 `Standard`（`look = 'None'`）；迭代轮 `10` 采样极速出图，终稿 `64` 采样。
   - 架设 **6 台 85mm 长焦固定验收相机** + 三点柔光棚（暖主光 + 浅冷补光 + 轮廓背光）：
     `01_front.png`（正）、`02_side.png`（侧）、`03_back.png`（背）、`04_hero_34.png`（3/4 英雄视角）、`05_face_closeup.png`（面部与头发特写）、`06_hands_closeup.png`（手部与指节专项特写）。

2. **分模块可重跑建模（`scripts/build.py` + 不可变快照 `stages/iter_NN.blend`）**
   - 拆分为独立可重跑脚本：`head.py`、`body.py`、`hands.py`、`hair.py`、`outfit.py`、`accessories.py`、`materials.py`、`expressions.py`、`rig_physics.py`，合理使用 `Mirror` + `Subdivision Surface` + `Weighted Normal`。

3. **头发三层饱满雕塑规范（`hair.py` — 彻底告别硬纸片刘海与光滑蛋壳头顶！）**
   - 严格分 **3 层空间纵深结构** 构建头发：
     - **内层暗影发底壳**：贴合颅骨并略微内收，确保 360° 旋转或随风摆动时绝不漏头皮缝；
     - **中层饱满主发簇**：前刘海、鬓角、头顶与后脑/马尾主发束全部采用**饱满菱形/新月形三维截面**（中央有立体脊线、发尾自然收尖微翘，严禁扁平纸条和剪纸锯齿！），在头顶做出自然**发缝/发旋凹槽与蓬松起伏**，告别光滑圆球蛋壳感；
     - **外层轻盈游离碎发与呆毛**：叠加 6~12 缕纤细飘逸的游离发丝与翘起碎发，打破轮廓呆板感。
   - 必须补齐二次元头发光影灵魂：**额头柔和刘海投射阴影（Bangs Shadow）** + **发根到发尾细腻色彩渐变** + 流动**天使光环高光带（Angel Ring）**，并在 `02_side` / `03_back` / `05_face_closeup` 全方位验收头发立体度。

4. **面部 3/4 立体精雕 + 3D 表情/眨眼/口型形态键（`head.py`、`paint.py`、`expressions.py`）**
   - 严禁在光球上平涂贴图！做出柔和微凹眼眶、微翘小鼻梁与圆润颊部曲线、弧面高光眼眸与**独立 3D 立体弯曲上/下睫毛片**，精准还原三视图眼睑弧度与角色神态。
   - 为面部建立标准化 **3D 形态键（Shape Keys，兼容 glTF `morphTargets` / Three.js / VRM）**：
     - 眨眼与表情：`Basis`、`Blink`、`Blink_L`、`Blink_R`、`Joy`（微笑）、`Shy`（害羞+微红颊）、`Sorrow`（忧郁）、`Serious` / `Surprised`；
     - 语音口型：`Vrc_A`、`Vrc_I`、`Vrc_U`、`Vrc_E`、`Vrc_O`。
   - 渲染 **`08_expressions_sheet.png`**（四格表情拼图：默认/眨眼/微笑/害羞）确认闭眼与表情形变自然、眼球绝不穿出眼皮！

5. **手部、服饰与道具精雕（`hands.py`、`outfit.py`、`accessories.py`）**
   - **手部（必审 `06_hands_closeup.png`）**：饱满手掌与掌丘厚度 + 分段圆润渐细、自然微弯的五指，彻底杜绝细爪/插管感；
   - **服饰与道具**：领口、褶皱、衣摆、鞋履与武器/配饰均具备真实厚度、自然垂坠感与清晰倒角，零身体穿模。

6. **双兼容分层真实质感材质（`materials.py` — 严禁全员纯 `Emission` 平涂！）**
   - 建立兼容 glTF / Three.js 实时旋转的 Principled PBR + 柔和二次元着色体系，拉开 6 类材质质感区分：
     - 皮肤（半哑光 `0.62~0.70` + 暖色柔光）；头发（流动天使光环 + 发丝微纹理 + 发尾渐变）；布料服饰（微织物粗糙度 `0.80~0.90` + 绒边 `Sheen`）；袜类（微丝绒渐变）；皮革鞋履（微凹凸半光泽 `0.34~0.44`）；金属/宝石配饰（`Metallic 0.80~0.92` 锐利高光）。
   - 完整保留高清 Base Color（sRGB PNG/WebP 95）+ Roughness + Normal 通道与极细克制轮廓描边。

7. **标准人形骨架 + 碰撞体 + 二级物理随动（`rig_physics.py`）**
   - 绑定标准人形骨架（`Hips..Head` + 四肢与手指基础骨）；
   - 为发簇（`J_Sec_Hair_*`）、裙摆/披风（8~12 根环状 `J_Sec_Skirt_*`）、丝带/领结（`J_Sec_Ribbon_*`）挂二级物理骨骼链、根部 `1.0` → 末端 `0.0` 的 `Pin_*` 渐变权重组，以及腿部/躯干防穿模碰撞胶囊（`Col_Thigh_L/R`、`Col_Torso`）；
   - 渲染 **`07_physics_sway.png`**（轻风/微转身动态验证帧）确认发丝、丝带与裙摆自然飘动且绝不穿模腿部与躯干。

==================================================
三、七轮闭环与最终交付
==================================================
严格按 `iter_01`（比例）→ `iter_02`（服饰鞋履）→ `iter_03`（三层雕塑发 + 手部特写）→ `iter_04`（3/4 立体脸 + 睫毛 + 刘海投影）→ `iter_05`（分层真实材质）→ `iter_06`（3D 表情/口型形态键 + `08_expressions_sheet.png`）→ `iter_07/final`（骨骼物理 + `07_physics_sway.png` + 64 采样终稿）推进。
最终交付：`renders/final/01..08.png`（全 8 张）、可编辑 `<角色名>_master.blend`，以及完整保留骨骼、形态键与分层 PBR 贴图通道、正脸朝前且脚底归零的高清 `<角色名>_master.glb`。
```

---

## English Universal Launch Prompt (V3.0)

```text
Execute an isolated, production-grade stylized anime 3D character build inside `<workdir>/` following the `blender-3view-anime-modeling` (V3.0) skill (do not touch unrelated files; quality first, no destructive compression caps).

### Reference Blueprints (Pre-Aligned Equal-Height Orthos)
Carefully inspect `<CharacterName>` (target height `<e.g. 1.62m>`):
- Full turnaround: `<workdir>/refs/full_turnaround.jpg`
- Aligned single views: `<workdir>/refs/front.png`, `<workdir>/refs/side.png`, `<workdir>/refs/back.png`

### 7-Stage Production Pipeline
Build cleanly from scratch via modular idempotent Blender 5.x `bpy` scripts (no external AI 3D scans):
1. **Pixel-Space Registration & 6-Camera 85mm Studio (`scripts/studio.py`)**: Convert aligned ortho pixels directly to metric coordinates (`S = target_height / ref_height_px`). Use `BLENDER_EEVEE`, `Standard` view transform (`look='None'`), `10` samples for iterations and `64` samples for `final`. Set up 6 fixed 85mm cameras: `01_front`, `02_side`, `03_back`, `04_hero_34`, `05_face_closeup`, and `06_hands_closeup` under 3-point soft anime lighting with rim light.
2. **Modular Part Scripts (`scripts/build.py`)**: Split into `head.py`, `body.py`, `hands.py`, `hair.py`, `outfit.py`, `accessories.py`, `materials.py`, `expressions.py`, `rig_physics.py` with immutable `stages/iter_NN.blend` checkpoints and `Mirror` + `Subdivision Surface` + `Weighted Normal`.
3. **Three-Layer Sculpted Anime Hair (`hair.py` — NO flat paper strips or eggshell crown)**: Build (a) recessed inner shadow base cap, (b) volumetric main hair clumps with **diamond/crescent 3D cross-sections** and a subtle crown part groove (no sawtooth cutouts), and (c) 6–12 airy outer flyaway wisps/ahoge. Add soft **forehead bangs cast shadow**, subtle **root-to-tip color gradient**, and flowing **Angel Ring** specular highlight.
4. **Sculpted 3/4 Face & Standardized 3D Expression Shape Keys (`head.py`, `paint.py`, `expressions.py`)**: Sculpt eye-socket concavity, gentle nose/cheek depth, curved luminous eyes, and **separate 3D curved upper/lower eyelash strips** matching the reference eyelid mood. Add clean glTF/VRM-ready Shape Keys (`Basis`, `Blink`, `Blink_L`, `Blink_R`, `Joy`, `Shy`, `Sorrow`, `Serious`, `Surprised`, and lip-sync visemes `Vrc_A/I/U/E/O`) and render `08_expressions_sheet.png` proving zero eyeball poke-through.
5. **Natural Hands, Layered Outfits & Props (`hands.py`, `outfit.py`, `accessories.py`)**: Beveled palm + thenar pad + smoothly tapered, gently curled fingers verified via `06_hands_closeup.png` (zero claw tubes). Give all garments and props genuine thickness, pleats, and clean bevels.
6. **Dual-Ready Layered Anime Materials (`materials.py` — NO flat Emission paper look)**: Build glTF-compatible Principled PBR + stylized anime shading separating Skin (`0.62–0.70`), Hair (Angel Ring + tip gradient + strand bump), Fabric (`0.80–0.90` + woven `Sheen`), Tights, Leather (`0.34–0.44` grain), and Metal (`Metallic 0.80–0.92`). Preserve high-res sRGB PNG/WebP 95 Base Color + Roughness + Normal maps and thin, restrained inverted-hull outlines.
7. **Humanoid Rig, Colliders & Secondary Physics (`rig_physics.py`)**: Bind clean humanoid armature (`Hips..Head`, limbs, hands) + standardized secondary spring-bone chains (`J_Sec_Hair_*`, `J_Sec_Skirt_*`, `J_Sec_Ribbon_*`), smooth `Pin_*` weight groups, and leg/torso collision capsules (`Col_Thigh_L/R`, `Col_Torso`). Render `07_physics_sway.png` proving natural sway with zero leg/torso clipping.

Deliver 64-sample `renders/final/01..08.png`, editable `<CharacterName>_master.blend`, and face-forward, grounded (`Z=0`), rigged + morphTarget-enabled `<CharacterName>_master.glb`.
```
