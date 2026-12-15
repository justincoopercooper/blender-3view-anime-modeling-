# Stage -1: AI Reference Pack & Expression Sheet Prompts (Pre-3D Fidelity Gate)

Use these prompts with an image-to-image / character-consistent generator (e.g., **Nano Banana / Gemini Image**, **`gpt-image-2`**, or **ComfyUI character sheet pipeline**) **BEFORE** entering Blender. Always attach the original canon character artwork (`canon_source`) as the primary reference, and **require visual approval against `canon_source` before starting 3D modeling**.

---

## 1. 四视角标准 A-Pose 设定图（Multi-View A-Pose Turnaround）

### 中文提示词
```text
严格以附带的原始角色原画为唯一基准，绘制同一角色的 4 视角高精度角色设定图（从左到右依次为：背面 Back、正面 Front、正侧面 90° Side、3/4 英雄视角 Three-Quarter），用于 3D 建模正交蓝图。
核心要求：
1. 100% 忠于原画的五官脸型、瞳色高光、发型分缕、服装层次、配色和头身比例，严禁重新设计或改变任何装饰细节；
2. 统一采用自然放松的 A-Pose 站姿（双臂自然斜下垂约 25°~35°，手指柔和微张，避免僵硬 T-Pose），四个视角严格保持完全一致的身高、腰线、裙摆高度与脚底水平线；
3. 纯白无杂物背景，严禁出现任何文字、LOGO、水印或阴影遮挡；干净清晰的二次元动画线稿与平涂赛璐璐色块，光线柔和均匀。
```

### English Prompt
```text
Strictly based on the attached original character artwork, generate a high-resolution 4-view orthographic character turnaround sheet (left to right: Back view, Front view, 90-degree Side profile, and Three-Quarter view) for 3D modeling blueprints.
Requirements:
1. 100% faithful to the original face shape, eye color/highlights, hair strand layering, costume structure, palette, and head-to-body proportions—do NOT redesign or alter any accessory.
2. Consistent relaxed A-Pose (arms angled downward ~25–35 degrees, relaxed open hands), with identical head-to-feet vertical alignment across all views.
3. Pure solid white background, zero text, zero logos, zero cast shadows; crisp anime lineart and clean cel-shaded flat colors under even neutral lighting.
```

---

## 2. 模块化细节拆分图（Modular Detail Callout Breakdown Sheet）

### 中文提示词
```text
严格以附带的原始角色原画与三视图为基准，制作一张「3D 建模专用模块化细节拆分图（Callout Breakdown Sheet）」，在纯白背景上清晰分块放大展示以下局部结构，保持 100% 原画画风与配色一致：
1. 【发型结构拆解】：前刘海分簇层次、鬓角微卷轮廓、头顶发旋/发缝俯视示意图、后脑勺发尾分层特写；
2. 【服装分层拆解】：衣领正面与背面细节、领结/丝带结构、内搭与外裙/外套的分层穿插关系、袖口与裙摆褶皱特写；
3. 【手部与鞋履特写】：自然放松手掌/指节（含手套/袖口）正反特写、鞋子正面与侧面鞋跟鞋底特写；
4. 【独立配饰与道具（如有）】：发饰、金属扣、腰带或武器道具的正/侧特写。
纯白干净背景，无文字水印，清晰干净的动画设定线稿与色块。
```

### English Prompt
```text
Strictly matching the attached original character artwork and turnaround, create a clean "3D Modeling Detail Callout Breakdown Sheet" on a pure white background zooming into key modular parts with 100% canon fidelity:
1. Hair breakdown: front bangs layering, side lock curl, top-down crown hair part/whorl view, and back hair tip layering.
2. Layered outfit breakdown: collar front/back details, ribbon/tie knot, inner garment vs outer skirt/jacket layering, cuff and pleat structure.
3. Hands & footwear close-ups: relaxed hand/finger styling and front/side shoe profile including heel/sole.
4. Accessories & hero props (if present): hair ornaments, buckles, belts, or weapons in clean ortho close-up.
Pure white background, no text labels or watermarks, crisp anime production lineart and flat cel colors.
```

---

## 3. 2D 表情与口型设定表（Canonical Expression & Viseme Sheet — 必须验收通过再做 3D 形态键！）

### 中文提示词
```text
严格以附带的原始角色原画正脸为唯一基准，制作一张「3×3 九宫格角色表情设定表（Expression Sheet）」，用于 3D 角色形态键（Shape Keys）精准还原。
要求所有 9 格保持完全一致的脸型、瞳色、发型、画风与镜头构图（仅改变五官神态与细微腮红），严禁“换脸”或崩人设：
- 第 1 行：常态默认（严格还原原画神态）、温柔闭眼/眨眼（Blink）、元气微笑（Joy）
- 第 2 行：轻度害羞微红脸颊（Shy）、清冷忧郁/委屈（Sorrow）、认真/微怒皱眉（Angry/Serious）
- 第 3 行：微微惊讶（Surprised）、张嘴发声口型「A / O」、微笑轻启口型「I / E」
纯白干净背景，无文字标签，清晰干净的动画原画特写质量。
```

### English Prompt
```text
Strictly anchored on the attached original character's face, generate a clean 3x3 anime Expression Reference Sheet for 3D Shape Key / BlendShape modeling.
Keep identical face contour, eye design, hair bangs, framing, and art style across all 9 portraits—ONLY change facial expression and subtle blush (zero identity drift):
- Row 1: Neutral Default (exact match to original art), Soft Closed Eyes / Blink, Warm Happy Smile (Joy)
- Row 2: Gentle Shy Blush (Shy), Wistful / Melancholic (Sorrow), Focused / Mildly Stern Brow (Serious/Angry)
- Row 3: Mildly Surprised, Open Vowel Mouth ("A / O"), Narrow Vowel Mouth ("I / E")
Pure white background, no text captions, crisp anime production close-up quality.
```

---

## 4. 前置验收检查清单（全部打勾再进 Blender！）
- [ ] 多视角图与原画五官、头身比、发色、服饰配色 100% 一致（无幻觉新增装饰）
- [ ] A-Pose 对称自然，正/侧/背三个视角头脚等高
- [ ] 细节拆分图清晰交代了背面衣领、头顶发缝、鞋跟与配饰结构
- [ ] 表情设定表 9 格全不换脸、情绪完全贴合角色性格，**已获用户确认通过**
