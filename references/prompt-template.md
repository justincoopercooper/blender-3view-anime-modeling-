# Universal Copy-Paste Launch Prompts (V4.0 — End-to-End Concept → Reference Pack Gate → Modular 3D)

> 100% character-agnostic templates. Replace only `<bracketed placeholders>` to build **any** anime character with canon fidelity, modular topology, smooth anime normals, sculpted 3-layer hair, approved 3D expressions, layered materials, and cloth/hair physics.

---

## 中文通用终极版提示词 V4.0（Codex / GPT-6.3 Astra / Claude Code + Blender 5.x）

```text
这是一项独立的「端到端工业级二次元 3D 角色建模」任务，所有产物严格隔离在 `<工作目录>` 中，不触碰其他项目文件。请完整遵循 `blender-3view-anime-modeling`（V4.0）技能规范，质量优先、不设低质压缩死线。

==================================================
一、输入原画与前置参考包验收闸门（Stage -1，严禁瞎猜！）
==================================================
原始基准原画：`<工作目录>/refs/canon_source.*`（角色：`<角色名称>`，目标身高 `<如 1.62m>`）
已准备或需补全的参考蓝图（`refs/`）：
- 4 视角标准 A-Pose 设定图：`refs/turnaround_4view.png`（及切分对齐后的 `front.png`、`side.png`、`back.png`）
- 模块化细节拆分图：`refs/callout_details.png`（发型分簇/头顶发缝、衣领/褶皱分层、手部/鞋履、配饰/道具特写）
- 2D 表情与口型设定表：`refs/expressions_ref.png`（常态/眨眼/微笑/害羞/忧郁/认真/惊讶/口型）

【强制前置闸门】：
- 若以上任意参考图缺失或细节不清，请先参照 `references/reference-pack-prompts.md` 调用生图工具以 `canon_source` 为唯一基准补齐，并**暂停把生成的参考包（尤其是 `expressions_ref.png` 表情表）呈交给我核对还原度；确认 100% 忠于原画、不换脸、不崩人设后再进入 Blender 建模**！
- 若参考包已全部备齐并经我确认，则直接执行以下分模块 3D 施工。

==================================================
二、工业级 4 大模块域 + 法线编辑 + 材质/表情/物理全规范
==================================================
完全依靠已验收的参考包 + Blender 5.x 模块化 `bpy` 脚本从零构建（严禁合死成单一整网格，严禁借用外部 AI 烂网格扫描模）：

1. **像素坐标系 + 85mm 六机位验收棚（`scripts/studio.py`）**
   - 直接按对齐后的参考图像素坐标换算到米制坐标（`S = 目标身高 / 参考像素高度`），确保比例与三视图逐像素贴合。
   - 渲染引擎用 `BLENDER_EEVEE`，色彩管理设为 `Standard`（`look = 'None'`）；迭代轮 `10` 采样极速出图，终稿 `64` 采样。
   - 架设 6 台 85mm 长焦固定相机 + 三点柔光棚（暖主光 + 浅冷补光 + 轮廓背光）：
     `01_front.png`、`02_side.png`、`03_back.png`、`04_hero_34.png`、`05_face_closeup.png`、`06_hands_closeup.png`。

2. **严格按 4 大模块域拆分可重跑脚本（`scripts/build.py` + 不可变快照 `stages/iter_NN.blend`）**
   - **A 域·头部、面部与三层雕塑发（`head.py`、`paint.py`、`expressions.py`、`hair.py`）**：
     - **面部拓扑与米哈游级法线编辑**：眼周与嘴周必须保留 **≥ 2~3 圈环形布线（Edge Loops）** 保障表情形变不破面；对面部网格添加 **`Data Transfer` 球形/椭球顶点法线传递**，彻底消灭 360° 旋转时的面部脏暗斑阴影；做出微凹眼眶、微翘鼻梁、弧面高光眼眸与**独立 3D 弯曲上下睫毛片**，精准还原 `canon_source` 神态。
     - **头发三层饱满雕塑规范（告别硬纸片刘海与蛋壳头顶）**：独立分层 `Hair_Front / Hair_Side / Hair_Back`——(1) 内层暗影发底壳防漏头皮，(2) 中层**饱满菱形/新月截面**主发簇与头顶发缝/发旋起伏（严禁扁平纸条与锯齿剪纸），(3) 6~12 缕外层轻盈游离碎发/呆毛 + **额头刘海投射阴影** + **发根到发尾色彩渐变** + 流动天使光环。
   - **B 域·A-Pose 素体与自然手部（`body.py`、`hands.py`）**：
     - 连续 A-Pose 素体（被外衣严密遮挡的躯干区域适当内收/遮罩防穿模）；
     - 手部必过 `06_hands_closeup.png`：饱满手掌掌丘 + 分段圆润渐细、自然微弯五指，彻底杜绝细爪/插管感。
   - **C 域·分层服饰与鞋履（`outfit.py` / `blouse.py` / `skirt.py` / `shoes.py`）**：
     - 严格拆分内搭（`Cloth_Inner`）与外衣/裙摆/领结（`Cloth_Outer`），对照 `callout_details.png` 做出真实厚度、自然褶皱起伏、鞋跟与鞋底细节。
   - **D 域·独立配饰与道具（`accessories.py`）**：
     - 发饰、金属扣、腰带、武器等均作为独立可挂载物件精雕倒角。

3. **双兼容分层真实质感材质（`materials.py` — 严禁全员纯 `Emission` 平涂！）**
   - 建立兼容 glTF / Three.js 实时旋转的 Principled PBR + 柔和二次元着色体系，拉开 6 类材质质感区分：
     皮肤（`0.62~0.70` 柔光半哑光）、头发（流动天使光环 + 发尾渐变 + 发丝微凹凸）、布料服饰（`0.80~0.90` 微织物粗糙度 + 绒边 `Sheen`）、丝袜（微丝绒渐变）、皮革鞋履（`0.34~0.44` 微凹凸半光泽）、金属/宝石配饰（`Metallic 0.80~0.92`）。
   - 完整保留高清 sRGB PNG/WebP 95 Base Color + Roughness + Normal 通道与克制极细描边。

4. **逐格对照验收表制作 3D 表情形态键（`expressions.py`）**
   - 严格对照已验收通过的 2D `refs/expressions_ref.png`，在面部制作 glTF `morphTargets` / VRM 兼容的 Shape Keys：
     `Basis`、`Blink`、`Blink_L`、`Blink_R`、`Joy`、`Shy`（含微红颊）、`Sorrow`、`Angry`、`Surprised` + 口型 `Vrc_A/I/U/E/O`。
   - 渲染 **`08_expressions_sheet.png`** 与 `refs/expressions_ref.png` 逐格核对，确保神态一致且闭眼/张嘴零穿模！

5. **标准人形骨架 + 碰撞体 + 二级物理随动（`rig_physics.py`）**
   - 绑定标准 A-Pose 人形骨架 + 标准化二级物理骨链（`J_Sec_Hair_L/R/B_*`、`J_Sec_Skirt_01..12`、`J_Sec_Ribbon_*`）+ `Pin_*` 渐变权重组 + 腿部/躯干防穿模碰撞胶囊（`Col_Thigh_L/R`、`Col_Torso`）。
   - 渲染 **`07_physics_sway.png`** 验证轻风/转身飘动自然且绝不穿模。

==================================================
三、七轮闭环与最终交付
==================================================
严格按 `iter_01`（比例素体）→ `iter_02`（分层服饰与细节拆分还原）→ `iter_03`（三层雕塑发 + 手部特写）→ `iter_04`（3/4 立体脸 + 法线球平滑 + 3D 睫毛 + 刘海投影）→ `iter_05`（6 类分层真实材质）→ `iter_06`（逐格对照表情表做 3D 形态键 + `08_expressions_sheet.png`）→ `iter_07/final`（骨架物理碰撞 + `07_physics_sway.png` + 64 采样终稿）推进。
最终交付：`renders/final/01..08.png`（全 8 张）、可编辑 `<角色名>_master.blend`，以及完整保留骨骼、形态键与分层 PBR 贴图通道、正脸朝前且脚底归零的高清 `<角色名>_master.glb`。
```

---

## English Universal Launch Prompt (V4.0)

```text
Execute an isolated, end-to-end production-grade stylized anime 3D character build inside `<workdir>/` following the `blender-3view-anime-modeling` (V4.0) skill (do not touch unrelated files; quality first, no destructive compression caps).

### Stage -1: Reference Pack & Mandatory Fidelity Gate (Do NOT Guess Missing Details!)
Ground-truth artwork: `<workdir>/refs/canon_source.*` (`<CharacterName>`, target height `<e.g. 1.62m>`).
Required reference pack in `refs/`:
- 4-view A-Pose turnaround: `refs/turnaround_4view.png` (plus pixel-aligned `front.png`, `side.png`, `back.png`)
- Modular detail callout sheet: `refs/callout_details.png` (hair crown/clumps, collar/pleat layering, hands/shoes, props)
- 2D Expression & Viseme sheet: `refs/expressions_ref.png` (Neutral/Blink/Joy/Shy/Sorrow/Angry/Surprised + visemes)

**HARD GATE:** If any reference sheet is missing or ambiguous, first generate it strictly anchored on `canon_source` using `references/reference-pack-prompts.md` and **PAUSE for user visual approval (especially `expressions_ref.png`) confirming 100% canon fidelity and zero face drift before starting 3D modeling**.

### 4-Domain Modular Blender 5.x Production Pipeline
Build from scratch via idempotent modular `bpy` scripts (no monolithic fused mesh, no uneditable AI scans):
1. **Pixel Registration & 6-Camera 85mm Studio (`studio.py`)**: Convert aligned ortho pixels to metric (`S = target_height / ref_height_px`). Use `BLENDER_EEVEE`, `Standard` view transform (`look='None'`), `10` samples for iterations, `64` samples for `final`. 6 fixed 85mm cameras: `01_front`, `02_side`, `03_back`, `04_hero_34`, `05_face_closeup`, `06_hands_closeup` under 3-point soft anime lighting with rim light.
2. **4 Modular Domains (`build.py` + immutable `stages/iter_NN.blend`)**:
   - **Domain A (Head, Face & 3-Layer Hair)**: ≥ 2–3 concentric eye/mouth edge loops + Blender **`Data Transfer` spherical vertex normal editing** on the face (zero harsh 360° cheek shadows) + subtle eye sockets + separate 3D curved eyelashes. Split `Hair_Front / Hair_Side / Hair_Back` into (1) inner shadow cap, (2) **diamond/crescent volumetric clumps** with crown part groove (no flat paper strips/eggshell crown), (3) 6–12 airy outer flyaway wisps + forehead bangs cast shadow + root-to-tip gradient.
   - **Domain B (A-Pose Body & Hands)**: Continuous A-Pose body (masked under heavy cloth) + beveled palms & tapered relaxed fingers verified via `06_hands_closeup.png`.
   - **Domain C (Layered Garments)**: Separate `Cloth_Inner` and `Cloth_Outer` matching `callout_details.png` with genuine thickness, pleats, and footwear heels.
   - **Domain D (Props & Accessories)**: Independent parentable hair ornaments, buckles, belts, and weapons with crisp bevels.
3. **Dual-Ready Layered Anime Materials (`materials.py` — NO flat Emission)**: glTF-compatible Principled PBR + stylized anime shading across Skin (`0.62–0.70`), Hair (Angel Ring + tip gradient + strand bump), Fabric (`0.80–0.90` + `Sheen`), Tights, Leather (`0.34–0.44`), and Metal (`Metallic 0.80–0.92`). Keep high-res sRGB PNG/WebP 95 Base Color + Roughness + Normal maps and thin restrained outlines.
4. **Approved-Sheet 3D Expressions (`expressions.py`)**: Sculpt glTF/VRM Shape Keys (`Basis`, `Blink`, `Blink_L`, `Blink_R`, `Joy`, `Shy`, `Sorrow`, `Angry`, `Surprised`, `Vrc_A/I/U/E/O`) matching approved `refs/expressions_ref.png` cell-by-cell; verify via `08_expressions_sheet.png` (zero eyeball poke-through).
5. **Humanoid Rig, Colliders & Secondary Physics (`rig_physics.py`)**: A-Pose armature + `J_Sec_Hair_L/R/B_*`, `J_Sec_Skirt_01..12`, `J_Sec_Ribbon_*` + `Pin_*` weight gradients + `Col_Thigh_L/R` & `Col_Torso` collision capsules. Verify via `07_physics_sway.png` (natural sway, zero clipping).

Deliver 64-sample `renders/final/01..08.png`, editable `<CharacterName>_master.blend`, and face-forward (`+Z`), grounded (`Z=0`), rigged + morphTarget-enabled `<CharacterName>_master.glb`.
```
