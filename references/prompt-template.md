# Universal Copy-Paste Launch Prompts (V2.0 — Quality, Materials & Physics Ready)

> 100% character-agnostic templates: replace only the `<bracketed placeholders>` to build **any** anime character (uniform, fantasy dress, armor, long/short hair, capes, props).

---

## 中文通用完整版提示词（Codex / GPT-6.3 Astra / Claude Code + Blender 5.x）

```text
这是一项独立的「生产级二次元三视图 3D 角色建模」任务，所有产物严格隔离在 `<工作目录>` 中，不触碰其他项目文件。请遵循 `blender-3view-anime-modeling` 技能规范，质量优先、不设低质压缩死线。

==================================================
一、参考蓝图（已像素级等高对齐）
==================================================
请先用视觉能力仔细阅读以下三视图（角色：`<角色名称>`，目标身高 `<如 1.62m>`）：
- 完整三视图：`<工作目录>/refs/full_turnaround.jpg`
- 对齐单视角：`<工作目录>/refs/front.png`、`<工作目录>/refs/side.png`、`<工作目录>/refs/back.png`

==================================================
二、六阶段全能施工规范（造型 + 手脸精雕 + 分层材质 + 物理可动）
==================================================
完全依靠三视图 + Blender 5.x 模块化 `bpy` 脚本从零构建（不借用外部现成 3D 模型），交付**不仅静态图好看，而且 360° 旋转有真实材质层次、带基础骨骼与发丝/裙摆物理随动**的可用 3D 角色资产：

1. **像素坐标系 + 85mm 六机位验收棚（`scripts/studio.py`）**
   - 直接从对齐后的参考图像素坐标换算到米制坐标（`S = 目标身高 / 参考像素高度`），确保比例与三视图逐像素贴合。
   - 渲染引擎用 `BLENDER_EEVEE`，色彩管理设为 `Standard`（`look = 'None'`）；迭代轮用 `10` 采样极速出图，终稿用 `64` 采样。
   - 架设 **6 台 85mm 长焦固定验收相机** + 三点柔光棚（暖主光 + 浅冷补光 + 轮廓背光）：
     `01_front.png`（正）、`02_side.png`（侧）、`03_back.png`（背）、`04_hero_34.png`（3/4 英雄视角）、`05_face_closeup.png`（面部与领口特写）、`06_hands_closeup.png`（手部与指节专项特写）。

2. **分模块可重跑建模（`scripts/build.py` + 不可变快照 `stages/iter_NN.blend`）**
   - 拆分为独立可重跑脚本：`head.py`、`body.py`、`hands.py`、`hair.py`、`outfit.py`、`accessories.py`、`materials.py`、`rig_physics.py`，统一合理使用 `Mirror` + `Subdivision Surface` + `Weighted Normal`。
   - **手部精雕（强制通过 `06_hands_closeup.png` 验收）**：做出自然厚度的手掌与掌丘、分段圆润渐细的五指与柔和微弯姿态，彻底杜绝僵硬“细爪/插管感”。
   - **面部 3/4 立体精雕（强制通过 `05_face_closeup.png` 与 `04_hero_34.png` 验收）**：严禁只在光球上平涂贴图！做出柔和眼眶微凹、微翘小鼻梁与圆润颊部弧度、弧面高光眼眸与**独立立体弯曲上睫毛片**，精准还原三视图角色的眼睑开合与神态情绪。
   - **头发与服饰分层**：头发用重叠分层曲线/发片做出立体发簇与发尾卷翘剪影（严禁圆球头盔）；服饰、领口、褶皱、鞋履与配饰均具备真实立体厚度与层次，零穿模。

3. **分层真实质感材质（严禁全员纯 `Emission` 平涂纸片感！）**
   - 构建 **兼容 glTF / Three.js 实时渲染的分层二次元 PBR + 赛璐璐材质体系**，明确拉开材质质感区分：
     - 皮肤：柔和半哑光（`Roughness 0.62~0.70`）+ 暖色柔光过渡，无油腻反光；
     - 头发：二次元**天使光环高光带（Anisotropic / Specular band）** + 细腻发丝微纹理，旋转时高光流动；
     - 布料/服饰：细微织物纹理粗糙度（`Roughness 0.80~0.90`）+ 柔和织物绒边微光（`Sheen`），拒绝塑料色块；
     - 袜类/皮革/鞋履：丝绒微光或细腻皮革微凹凸半光泽（`Roughness 0.34~0.44`）；
     - 金属/宝石配饰（如有）：`Metallic 0.80~0.92`、低粗糙度锐利高光。
   - 保留完整 Base Color（sRGB 高清 PNG/WebP 95）、Roughness、Normal 通道与克制极细反面轮廓描边，确保导出 `.glb` 后在网页/引擎中旋转同样精致。

4. **基础骨骼与二级物理随动（告别僵硬雕塑！）**
   - 绑定干净标准人形骨架（`Hips -> Spine -> Chest -> Neck -> Head` + 四肢与手掌，支持呼吸、转头与摆姿）。
   - 为所有柔性垂坠部件配置标准化二级物理骨骼链与平滑渐变权重组（`Pin_*`，根部 `1.0` → 末端 `0.0`），按 `SpringBone` 规范命名：
     - 发簇/发尾/马尾：`J_Sec_Hair_*`
     - 裙摆/披风/衣摆（8~12 根环状骨链）：`J_Sec_Skirt_*`
     - 领结/丝带/围巾：`J_Sec_Ribbon_*`
   - 在 Blender 中配置轻风/转身物理测试帧并渲染 **`07_physics_sway.png`**，验证发尾、丝带与裙摆/披风自然飘动且不穿模腿部与躯干。

5. **强制 6 轮视觉闭环验收与高精交付**
   - `iter_01 ~ iter_02`：大形比例、服饰厚度、褶皱与鞋履；
   - `iter_03`：分层发簇 + 手部精雕（必审 `06_hands_closeup.png`）；
   - `iter_04`：立体五官、3D 睫毛与神态精修（必审 `05_face_closeup.png` 与 `04_hero_34.png`）；
   - `iter_05`：分层材质升级（天使光环、布料织物、皮革/金属区分）；
   - `iter_06 / final`：基础骨骼 + 二级物理随动验证（`07_physics_sway.png`）+ 64 采样终稿渲染至 `renders/final/`（`01`~`07` 共 7 张）。
   - 保存可编辑工程 `<工作目录>/<角色名>_master.blend`，并导出正脸朝前、脚底归零、完整保留骨骼与高清贴图通道的 `<工作目录>/<角色名>_master.glb`。
```

---

## English Universal Launch Prompt (V2.0)

```text
Execute an isolated, production-grade stylized anime 3D character build inside `<workdir>/` following the `blender-3view-anime-modeling` skill (do not touch unrelated files; quality first, no destructive compression caps).

### Reference Blueprints (Pre-Aligned Equal-Height Orthos)
Carefully inspect the character `<CharacterName>` (target height `<e.g. 1.62m>`):
- Full turnaround: `<workdir>/refs/full_turnaround.jpg`
- Aligned single views: `<workdir>/refs/front.png`, `<workdir>/refs/side.png`, `<workdir>/refs/back.png`

### 6-Stage Production Pipeline (Form + Sculpted Face/Hands + Layered Materials + Physics Rig)
Build cleanly from scratch via modular idempotent Blender 5.x `bpy` scripts (no external AI 3D scans):
1. **Pixel-Space Registration & 6-Camera 85mm Studio (`scripts/studio.py`)**: Convert aligned ortho pixels directly to metric coordinates (`S = target_height / ref_height_px`). Use `BLENDER_EEVEE` with `Standard` view transform (`look='None'`), `10` samples for `iter_01..iter_05` and `64` samples for `final`. Set up 6 fixed 85mm cameras: `01_front`, `02_side`, `03_back`, `04_hero_34`, `05_face_closeup`, and `06_hands_closeup` under 3-point soft anime lighting with rim light.
2. **Modular Part Scripts (`scripts/build.py`)**: Split into `head.py`, `body.py`, `hands.py`, `hair.py`, `outfit.py`, `accessories.py`, `materials.py`, `rig_physics.py` with immutable `stages/iter_NN.blend` checkpoints and `Mirror` + `Subdivision Surface` + `Weighted Normal`.
   - **Hands (`06_hands_closeup.png`)**: Proper palm volume + thenar pad + smoothly tapered, naturally relaxed jointed fingers (zero thin claw tubes).
   - **Sculpted 3/4 Face (`05_face_closeup.png` & `04_hero_34.png`)**: Subtle eye-socket concavity, gentle nose/cheek volume, curved luminous eyes, and **separate 3D curved upper eyelash strips** matching the exact eyelid mood of the reference sheet.
   - **Hair & Garments**: Overlapping layered hair clumps (never a sphere helmet) and real thickness/pleats on garments with zero body clipping.
3. **Dual-Ready Layered Anime Materials (NO flat Emission paper look)**: Build glTF-compatible Principled PBR + stylized shading separating Skin (soft matte `0.62–0.70`), Hair (flowing **Angel Ring** specular band + fine strand bump), Fabric (subtle micro-weave roughness `0.80–0.90` + grazing `Sheen`), Leather/Shoes (`0.34–0.44` subtle grain), and Metal/Accessories (`Metallic 0.80–0.92`). Preserve high-res sRGB PNG/WebP 95 Base Color + Roughness + Normal maps plus crisp, restrained inverted-hull outlines.
4. **Humanoid Skeleton & Secondary Physics Readiness (`rig_physics.py`)**: Bind a clean humanoid armature (`Hips..Head`, limbs, hands) plus standardized secondary spring-bone chains (`J_Sec_Hair_*`, `J_Sec_Skirt_*`, `J_Sec_Ribbon_*`) and smooth root-to-tip pin weight groups (`Pin_*`). Run a gentle wind/motion pose check and render `07_physics_sway.png` proving natural sway with zero torso/leg clipping.
5. **6-Iteration Visual Closed Loop & Delivery**: Inspect all renders against the orthos every iteration (`iter_01` proportions → `iter_02` garments → `iter_03` hair & hands → `iter_04` 3/4 face & eyelashes → `iter_05` layered materials → `iter_06/final` rigging & physics sway). Deliver 64-sample `renders/final/01..07.png`, editable `<CharacterName>_master.blend`, and rigged, face-forward, grounded (`Z=0`) `<CharacterName>_master.glb`.
```
