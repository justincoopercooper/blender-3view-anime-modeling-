// Keys are authored morph targets, not VRM custom expression names. The custom
// expressions bind the same vertices, so never play both paths for one recipe.
const scenes = [
  {
    id: 'smile', title: '温柔浅笑',
    raw: { eye_happy: .56, eyebrow_happy: .64, mouth_smile: 1, mouthSmileLeft: .85,
      mouthSmileRight: .85, PupilLarge: .32, GlintShift: .27 },
    vrm: { relaxed: .62, happy: .25 },
  },
  {
    id: 'laugh', title: '开心大笑', hold: true, blush: .44,
    raw: { JP_Laugh: 1, eyebrow_happy: .16 },
    vrm: { happy: 1, aa: .34 },
  },
  {
    id: 'shy', title: '害羞脸红', simple: '娇羞低眉', blush: .75,
    raw: { eye_happy: .78, eyebrow_trouble: .88, eyeLookDownLeft: .43, eyeLookDownRight: .43,
      eyeLookOutLeft: .76, eyeLookInRight: .76, mouth_smile: 1, mouthSmileLeft: .68,
      mouthSmileRight: .68, PupilLarge: .64, GlintShift: .32 },
    vrm: { relaxed: .58, lookDown: .45, happy: .18 },
  },
  {
    id: 'winkLeft', title: '左 Wink', hold: true, blush: .35,
    raw: { eye_smile_L: 1, eyebrow_happy_L: .86, eyebrow_up_R: .56, JP_SmileAA: .85, mouth_smile: .48 },
    vrm: { blinkLeft: 1, aa: .28 },
  },
  {
    id: 'winkRight', title: '右 Wink', hold: true, blush: .35,
    raw: { eye_smile_R: 1, eyebrow_happy_R: .86, eyebrow_up_L: .56, mouth_smile: 1, mouthSmileRight: .95,
      mouthRight: .22, JP_SmileAA: .5 },
    vrm: { blinkRight: 1, ih: .35 },
  },
  {
    id: 'smirk', title: '得意坏笑', hold: true,
    raw: { JP_Smirk: .84, eyebrow_up_R: .84, mouth_smile_L: 1, mouthSmileLeft: 1,
      mouthRight: .45, JP_SmileAA: .4, PupilSmall: .35 },
    vrm: { happy: .58, lookRight: .46, angry: .2 },
  },
  {
    id: 'pout', title: '傲娇鼓嘴', blush: .54,
    raw: { eye_jitome: .9, eyebrow_angry: 1, cheekPuff: 1, mouth_puku: 1, mouthPucker: .85,
      mouthFrownLeft: 1, mouthFrownRight: 1, eyeSquintLeft: .48, eyeSquintRight: .48,
      eyeLookOutLeft: .95, eyeLookInRight: .95, GlintShift: .35 },
    core: { cheekPuff: .68, mouth_puku: .68, mouthPucker: .49, mouthFrownLeft: .42, mouthFrownRight: .42 },
    vrm: { angry: .57, ou: .65, lookLeft: .38 },
  },
  {
    id: 'angry', title: '生气蹙眉', blush: .27,
    raw: { eye_angry: .94, eyebrow_angry: 1, mouth_angry2: 1, PupilSmall: .59 },
    vrm: { angry: 1 },
  },
  {
    id: 'shock', title: '惊讶瞪眼',
    raw: { eye_surprise: 1, eyebrow_up: .91, JP_SayOu: .88, 'vrc.v_aa': .35, PupilSmall: 1, GlintShift: .4 },
    vrm: { surprised: 1, oh: .72 },
  },
  {
    id: 'tears', title: '委屈含泪', simple: '委屈难过', blush: .42,
    raw: { eye_sad: .93, eyebrow_trouble: .97, mouthFrownLeft: 1, mouthFrownRight: 1,
      PupilLarge: .91, GlintShift: .47, Tears: 1 },
    core: { eye_sad: .55, mouthFrownLeft: .82, mouthFrownRight: .82 },
    vrm: { sad: 1 },
  },
  {
    id: 'sleepy', title: '困倦半眯', hold: true,
    raw: { JP_Drowsy: .78, eyebrow_sad: .38, GlintOff: .82 },
    vrm: { blink: .64, relaxed: .25, ou: .25 },
  },
  {
    id: 'think', title: '若有所思',
    raw: { eyeSquintRight: .85, eyebrow_up_L: 1, eyebrow_trouble_R: .94, eyeLookUpLeft: .76,
      eyeLookUpRight: .76, eyeLookInLeft: .9, eyeLookOutRight: .9, mouthLeft: .92,
      mouthPucker: .62, mouthFrownLeft: .63, mouthFrownRight: .32, GlintShift: .4 },
    vrm: { lookUp: .51, lookRight: .47, ou: .31, relaxed: .2 },
  },
  {
    id: 'rest', title: '闭眼小憩', hold: true,
    raw: { JP_Rest: 1, eyebrow_happy: .3, mouth_smile: .42 },
    vrm: { blink: 1 },
  },
  {
    id: 'delight', title: '满眼惊喜', blush: .5,
    raw: { eye_surprise: .76, eyebrow_happy: .82, JP_SmileAA: 1, PupilLarge: 1, GlintShift: .81 },
    vrm: { happy: .7, surprised: .3, aa: .54 },
  },
  {
    id: 'dark', title: '黑化熄光', simple: '冷眼凝视', shade: 1,
    raw: { eye_jitome: .9, eyebrow_down: 1, mouth_smile: 1, mouthSmileLeft: 1, mouthSmileRight: 1,
      eyeSquintLeft: .27, eyeSquintRight: .27, PupilSmall: .9, GlintOff: 1 },
    vrm: { angry: .67, sad: .32, lookDown: .28 },
  },
];

// Recognize the shared rig by distinctive channels, independent of file or character name.
const signature = ['JP_Laugh', 'JP_Rest', 'JP_Smirk', 'JP_Drowsy', 'JP_SmileAA',
  'eye_smile_L', 'eye_smile_R', 'eye_jitome', 'eyebrow_trouble', 'mouth_puku'];

function resolveScene(scene, avatar, { native, eyeControls }) {
  const { raw, presets, vrm } = avatar;
  const weights = new Map();
  const morphs = eyeControls ? scene.raw : { ...scene.raw, ...scene.core };
  for (let [name, value] of Object.entries(native ? morphs : scene.vrm)) {
    if (native) {
      if (!raw.has(name)) name = name.replace(/^Glint/, 'Spark');
      if (!raw.has(name)) continue;
    } else {
      if (!presets.includes(name)) continue;
      if (vrm.expressionManager.getExpression(name)?.isBinary) value = !weights.size || value >= .5 ? 1 : 0;
    }
    if (value) weights.set(name, value);
  }
  // Don't offer a mouth-only wink if this avatar lacks the corresponding eyelid.
  if (!native && scene.id.startsWith('wink') && !weights.has(scene.id.replace('wink', 'blink')))
    weights.clear();
  const title = eyeControls ? scene.title : scene.simple || scene.title;
  return { ...scene, title, weights };
}

export class Showcase {
  constructor(avatar) {
    this.avatar = avatar;
    this.native = signature.every((name) => avatar.raw.has(name));
    this.eyeControls = this.native && avatar.raw.has('Tears') && avatar.raw.has('PupilSmall') &&
      avatar.raw.has('PupilLarge') && ['Glint', 'Spark'].some((prefix) =>
        avatar.raw.has(prefix + 'Off') && avatar.raw.has(prefix + 'Shift'));
    this.scenes = scenes.map((scene) => resolveScene(scene, avatar, this));
    this.reset();
  }

  reset() {
    this.selected = this.transition = null;
    this.blush = this.shade = 0;
  }

  set(raw, key, value) {
    const { raw: channels, manual } = this.avatar;
    if (raw) channels.get(key).weight = value;
    else if (value) manual.set(key, value);
    else manual.delete(key);
  }

  edit(raw, key, value) {
    const t = this.transition;
    if (t) t.changes = t.changes.filter((c) => c.raw !== raw || c.key !== key);
    this.set(raw, key, value);
  }

  select(scene, instant) {
    const { raw, manual } = this.avatar;
    const changes = [];
    // Start from the currently displayed mix, including an interrupted transition.
    const add = (isRaw, key, from) => {
      const to = isRaw === this.native ? scene.weights.get(key) || 0 : 0;
      if (from !== to) changes.push({ raw: isRaw, key, from, to });
    };
    raw.forEach(({ weight }, key) => add(true, key, weight));
    manual.forEach((value, key) => add(false, key, value));
    if (!this.native) scene.weights.forEach((_, key) => {
      if (!manual.has(key)) add(false, key, 0);
    });
    this.selected = scene;
    this.transition = { changes, elapsed: 0, blush: this.blush, shade: this.shade };
    if (instant) this.advance(1);
  }

  advance(wall) {
    const t = this.transition;
    if (!t) return;
    t.elapsed += wall;
    const p = Math.min(1, t.elapsed / .26);
    const smooth = p * p * (3 - 2 * p);
    const mix = (from, to) => p === 1 ? to : from + (to - from) * smooth;
    for (const c of t.changes) this.set(c.raw, c.key, mix(c.from, c.to));
    this.blush = mix(t.blush, this.eyeControls && this.selected.blush || 0);
    this.shade = mix(t.shade, this.eyeControls && this.selected.shade || 0);
    if (p === 1) this.transition = null;
  }

  get holdsLids() {
    const { raw, manual } = this.avatar;
    return !!this.transition || !!this.selected?.hold ||
      ['blink', 'blinkLeft', 'blinkRight'].some((name) => manual.has(name)) ||
      ['eyeBlinkLeft', 'eyeBlinkRight', 'eye_smile', 'eye_smile_L', 'eye_smile_R',
        'JP_Wink', 'JP_Rest', 'JP_Laugh', 'JP_BlinkSmile', 'JP_BlinkUp'].some((k) => raw.get(k)?.weight);
  }
}
