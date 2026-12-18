# 日系二次元 3D 角色 · 四轮 AI 协同制作

从一张获授权的三视图出发，让能写代码、运行 Blender 并看图的 AI Agent 逐轮制作角色。你负责判断眼神、轮廓、比例和服装质感。每轮留下可编辑工程、独立回读记录与离线中文审阅册，最终得到带表情、发骨、分层衣物的 VRM 1.0。

## 四轮如何接力

```text
授权三视图                  Clean Core 母版
    │                       ├─ 眼部锚点、口腔、表情
    ▼                       │
R1 纯头无发 ◀───────────────┘
    │  head.blend + head.glb
    ▼
R3 顺滑顶冠与完整裸发
    │  hair.blend + hair.glb
    ▼
R2 中颈焊合 ◀────────────── 同版素体、连体手与骨架
    │  body.blend + body.vrm
    ▼
R4 分层 PBR 衣装、鞋靴与可脱外层
    │
    └─ character.blend + character.vrm → 离线审阅与本地播放
```

编号代表工种。优先 **R1 → R3 → R2 → R4**，能先看清裸脸，再把发冠、发尾与肩线一起纳入比例和碰撞校准。已有接身成果时走 **R1 → R2 → R3 → R4**，R3 接手全身并补齐发丝动态，R4 读取带发的 `hair.vrm` 及对应工程。

| 入口 | 这一轮最值得亲自看的画面 |
|---|---|
| [总控 · anime-character-pipeline](skills/anime-character-pipeline/SKILL.md) | 确认上游版本、输入合法性与各轮交接证据 |
| [纯头 · anime-head-r1](skills/anime-head-r1/SKILL.md) | 原画和两种眼部差值图，再看斜侧灰模的脸颊、眶面和唇线 |
| [头发 · anime-hair-r3](skills/anime-hair-r3/SKILL.md) | 从头顶看到耳后，确认受光连贯、发根藏好、发梢有层次 |
| [接身 · anime-body-r2](skills/anime-body-r2/SKILL.md) | 隐藏头发转颈，检查下巴到锁骨的距离、肩腋曲线与赤脚比例 |
| [服装 · anime-outfit-r4](skills/anime-outfit-r4/SKILL.md) | 同机位逐件穿脱，检查帽下裸发、领口、袖窿、鞋底与动态间隙 |

## 五分钟启动第一个项目

1. **放入设定图。** 将清晰的正、侧、背三视图合成图保存为 `workspace/xxx(角色名字)/reference/sheet.png`。最好同图含无透视的正面大头像。保留鞋底、颅顶、耳与手部轮廓，注明左右、帽下和衣物遮挡处哪些能推定。其他格式可在指令中直接指定真实相对路径。
2. **让 Agent 读取技能。** 支持目录式 Skills 的客户端可将 `skills/` 注册为技能来源，或将其中五个同级文件夹一起放入客户端规定的技能目录并重新加载。项目根仍指向本页所在位置。普通 Coding Agent 可直接打开本项目，先读总控，再按链接读分轮文档，不需要专用调度程序。
3. **复制这段指令。** 默认以女版为例，男版把 `female` 改成 `male`。使用已获准的工具与服务

```text
以当前 README.md 所在目录为项目根，读取skills/anime-character-pipeline/SKILL.md。
设定图 workspace/xxx(角色名字)/reference/sheet.png。先检查依赖与母版。
按 R1 → R3 → R2 → R4 逐轮执行，输入只读，输出放 workspace/xxx(角色名字)/。
从 R1 的光头四视图开始。
R1 头部灰模默认通过已连接的内置浏览器使用腾讯混元 3D Studio 网页版，按“高模生成 → 低模拓扑（约 8000 四边面）→ 导出 FBX/OBJ”获取四边面头壳（以网页实际提供的控件为准）。
每轮用两个独立空场进程回读，交付中文离线审阅册、报告和实测数据。
未通过的项目先修复再继续，不把未测项写成通过。
最终交付 workspace/xxx(角色名字)/r4_outfit/character.blend 和 character.vrm。
```

每轮完成后打开该轮的 `review/index.html`，对照上表审图。如要返工，给出“哪一侧、哪个角度、哪条轮廓出了什么问题”。例如“角色左侧 45° 眼白前凸，请保持正面眼裂不变，复查原生眶深并重新输出两张差值图”。保留原始输入与上游版本，回归下游受影响的检查。

## 环境与依赖

| 需要什么 | 如何确认已准备好 |
|---|---|
| [Blender 5.2.5 LTS](https://download.blender.org/release/Blender5.2/) 或经复验的兼容版本 | 能启动独立后台进程，导入 FBX 和 GLB，保存工程并渲染 |
| [VRM Add-on for Blender](https://github.com/saturday06/VRM-Addon-for-Blender/releases) | 参考版本 4.10.5。启用插件，空场导入获授权的 VRM，再用自己的测试件试导出 VRM 1.0 |
| Python 3.11+ 与按需使用的 Node.js | 本地检查只需 Python。制作脚本按需安装 NumPy、Pillow 等。客户端或查看器有要求时使用匹配的 Node.js LTS |
| 能执行脚本与视觉审图的 Coding Agent | 能读工作区、运行 Blender Python、查看实际渲染图和差值图。平台不支持直接操作时可分步运行脚本并返回审图 |
| 多视图生图工具与腾讯混元 3D | 仅 R1 头部灰模使用，默认通过已连接的内置浏览器操作官方 3D Studio 网页版，按“高模生成 → 低模拓扑 → 导出 FBX/OBJ”获取四边面头壳；只上传授权的四张衍生光头视图及本轮生成的高模头壳，不上传原画或 Clean Core。界面未提供的参数要如实记录；四边面比例与眼口布线须由 Blender 实测确认。若在线重拓扑额度不足或仅有免费站导出的高模三角面，可用随包脚本 `scripts/remesh_quad.py` 调用本地免费方案补齐：Blender 内置 `QuadriFlow Remesh`（`--engine quadriflow` / `quadriflow-remesh` CLI）或开源工具 [Instant Meshes](https://github.com/wjakob/instant-meshes)（`--engine instant-meshes` / `Instant Meshes.exe`）快速洗出可控面数的四边面 OBJ/FBX。MCP 仅在网页不可用或用户明确选择时作为备选 |

## 目录速查

```text
README.md
skills/                       五个独立技能目录，各含 SKILL.md
assets/clean_core/
  female/                     female.blend、female.vrm、anchors.json、core.json
  male/                       male.blend、male.vrm、anchors.json、core.json
workspace/<CHAR_ID>/          运行后创建
  reference/                  三视图与必要说明
  r1_head/input/              四列光头图、四张裁图与同源原件
  r3_hair/                    带发头部，替代路线为带发全身
  r2_body/                    接身、表情、物理
  r4_outfit/                  最终工程与 VRM
viewer/                       离线展厅、源码、许可与使用说明
  models/
```

**母版开箱。** 每套已含头部与素体。使用有权限的 `.blend`，先回到第 1 帧 T 姿，在 `Face` 的形态键面板单独测试眨眼或张口，随后归零。在 `Frame` 和骨架上检查身体、手指与动作。白眼托、无眉睫、无发无衣是有意保留的空白起点。`anchors.json` 记录眼周、眉和颈环的挂点，`core.json` 记录表情峰值与基础统计。母版颈环同位同权，角色最终焊带在 R2 完成。

每套有 53 个 Humanoid 骨位，含 30 根可动指骨。女版 191、男版 193 项有效表情，不计 Basis。R1 添加五项眼控后分别为 196 和 198。18 个 VRM 1.0 预设单独统计，`neutral` 无形变绑定。不要将文件摘要、骨位数量或静态零相交当作完整动画验收。

## 本地查看器与注册角色

1. **启动展厅。** Windows 双击 `viewer/start_viewer.bat`。其他系统在项目根运行 `python viewer/serve.py`。保持终端开启，用支持 WebGL 2 的浏览器查看，结束按 Ctrl+C。运行无需联网或安装 Node.js。默认仅本机访问，受限母版请勿开放局域网访问。
2. **选模型。** 本地版默认载入女母版，可在顶栏切换男母版。分享版的 `roster.json` 是空数组，拖入自己的 VRM 即可。要常驻并关联授权设定图，可在项目根运行以下命令后刷新页面。同名文件冲突时请先给不同模型各取唯一文件名。

   ```sh
   python viewer/register_model.py "workspace/<CHAR_ID>/r4_outfit/character.vrm" --name "<CHAR_ID>" --ref "workspace/<CHAR_ID>/reference/sheet.png"
   ```

3. **试表情与材质。** 选择「面部 → 表情」，试 15 个情景按钮、原生滑条和「重置自然」。在「影棚」切换二次元、标准 PBR、灰模。母版无独立眼控，黑化对应「冷眼凝视」。只有绑定图片的角色才显示 2D 入口。详见[展厅说明](viewer/README.md)。


## 适用范围与致谢
感谢 Siroino Works、Blender Studio、两款母头的创作者以及 Blender、VRM 社区。
