# Copy-Paste Launch Prompts (Verified 35-Minute Studio-Grade Workflow)

## 中文完整版提示词（适合 Codex / GPT-6.3 Astra + Blender 5.x）

```text
这是一项独立的「纯三视图逆向图形学 3D 角色建模」任务，所有产物严格隔离在 `<工作目录>` 中，不触碰其他项目文件。

==================================================
一、输入蓝图（已像素级等高对齐）
==================================================
请先用视觉能力仔细阅读以下参考图（目标身高 `<如 1.62m>`）：
- 完整三视图：`<工作目录>/refs/full_turnaround.jpg`
- 正视图：`<工作目录>/refs/front.png`
- 侧视图：`<工作目录>/refs/side.png`
- 背视图：`<工作目录>/refs/back.png`

==================================================
二、速度 + 画质双优施工铁律（质量优先，不设低质压缩死线）
==================================================
你要扮演顶级二次元 3D 角色技术美术，不借用外部现成 3D 模型，完全依靠这组三视图 + Blender 5.x（`--background --factory-startup` 干净构建或 `blender` MCP 实时协同），从零用模块化 `bpy` 脚本构建一个精致、可编辑、高度还原三视图轮廓与二次元动画手办质感的 3D 角色。

严格按以下【四阶段分模块视觉闭环】执行：

1. **像素坐标系 + 85mm 五机位 EEVEE 验收棚（`scripts/studio.py`）**
   - 直接按对齐后的参考图像素坐标换算到米制世界坐标（`S = 目标身高 / 参考像素高度`），确保腰线、肩宽、裙摆、五官与原三视图逐像素贴合。
   - 渲染引擎用 `BLENDER_EEVEE`，色彩管理设为 `Standard`（`look = 'None'`，禁止 Filmic/AgX 把二次元色板压灰）。
   - 迭代轮 `iter_01..iter_05` 用 `10` 采样极速渲染（5 秒拍齐 5 机位），终稿 `final` 用 `64` 采样。
   - 架设 5 台 85mm 长焦相机（消除广角畸变）：`Cam_Front`、`Cam_Side`、`Cam_Back`、`Cam_Hero34`、`Cam_Face`（脸部与领口特写）+ 三点二次元柔光棚（暖主光 + 浅冷补光 + 轮廓背光）。

2. **纯正二次元 NPR 赛璐璐着色器（`scripts/atelier.py`）**
   - 禁止用默认 Principled BSDF 搞出油腻塑料高光；使用 `BsdfDiffuse (white) -> ShaderToRGB -> RGBToBW -> ValToRGB (EASE ColorRamp: base/shade/light) -> Emission` + 干净的反面轮廓描边。

3. **分模块可重跑脚本 + 不可变版本快照（`scripts/build.py`）**
   - 按部位拆分为独立可重跑模块：`head.py`、`body.py`、`hair.py`、`blouse.py`/`outfit.py`、`skirt.py`、`shoes.py`、`paint.py`、`finish.py`；每次修改只重跑对应模块并递增保存 `stages/iter_NN.blend`（禁止覆盖历史快照）。
   - 统一使用 `Mirror` + `Subdivision Surface` + `Weighted Normal` 保持四边面为主的干净拓扑。
   - 头发必须用分层贝塞尔曲线/发片做出真实发簇、前刘海分叉与发尾卷翘剪影，严禁拿圆球当头盔；裙摆与衣领做真实立体厚度与周期褶皱。

4. **强制 4～5 轮视觉闭环精修 + 高精交付**
   - `iter_01 ~ iter_02`：定大形体、头身比、服装分层、百褶与鞋履结构；
   - `iter_03`：精雕分层动漫发簇并对齐正/侧/背剪影；
   - `iter_04 ~ iter_05`：绘制/映射高精二次元五官（瞳孔渐变、高光、睫毛、纤细眉毛、柔和腮红）与最终描边；每轮拍 5 视角图到 `renders/iter_XX/` 并肉眼对照原三视图逐部位纠偏。
   - 终稿输出 64 采样 5 视角图到 `renders/final/`（`01_front.png` ~ `05_face_closeup.png`），保存可编辑 `<角色名>_3view_master.blend` 并导出正脸朝前、脚底归零的高清 `.glb`（保留原清晰贴图，严禁压成低质 JPEG 或暴力减面）。
```

---

## English Launch Prompt (For Codex / Claude Code / Antigravity)

```text
Execute an isolated reverse-graphics stylized anime 3D character modeling build inside `<workdir>/` (do not touch unrelated project files).

### Reference Blueprints (Pre-Aligned Equal-Height Orthos)
Inspect all reference views carefully (target height `<e.g. 1.62m>`):
- Full turnaround: `<workdir>/refs/full_turnaround.jpg`
- Aligned views: `<workdir>/refs/front.png`, `<workdir>/refs/side.png`, `<workdir>/refs/back.png`

### Execution Rules (Speed + Studio Quality)
Follow the `blender-3view-anime-modeling` skill strictly:
1. **Pixel-Space Registration & 85mm 5-Camera EEVEE Studio (`scripts/studio.py`)**: Map measured pixel coordinates from the aligned orthos straight into metric Blender coordinates (`S = target_height / ref_height_px`). Use `BLENDER_EEVEE` with `Standard` view transform (`look='None'`), `10` samples for `iter_01..iter_05` and `64` samples for `final`. Set up 5 fixed 85mm cameras (`Front`, `Side`, `Back`, `Hero34`, `Face_Closeup`) and 3-point soft anime studio lighting.
2. **True Anime Cel Shader (`scripts/atelier.py`)**: Use `BsdfDiffuse -> ShaderToRGB -> RGBToBW -> EASE ColorRamp (base/shade/light) -> Emission` plus clean inverted-hull outline linework (no muddy Filmic tone-mapping or plastic specular glare).
3. **Modular Idempotent Scripts (`scripts/build.py`)**: Split into independent modules (`head`, `body`, `outfit`, `skirt`, `shoes`, `hair`, `paint`, `finish`) with `Mirror` + `Subdivision Surface` + `Weighted Normal`. Model anime hair as overlapping layered curve/strip clumps (never a sphere helmet). Preserve immutable checkpoints in `stages/iter_NN.blend`.
4. **4–5 Round Visual Self-Critique Loop**: After every iteration, render all 5 angles to `renders/iter_XX/`, visually compare against `front.png` / `side.png` / `back.png`, and refine proportions, pleats, hair silhouette, and painted anime eyes/face until `05_face_closeup.png` and full-body views match the turnaround cleanly.
5. **Final Delivery**: Render 64-sample `renders/final/01_front.png`..`05_face_closeup.png`, save editable `.blend`, and export face-forward, grounded (`Z=0`) high-fidelity `.glb` (no destructive JPEG downscaling or aggressive decimation).
```
