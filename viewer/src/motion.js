import { Euler, Quaternion, Vector3, MathUtils, AnimationMixer } from 'three';
import { createVRMAnimationClip, VRMLookAtQuaternionProxy } from '@pixiv/three-vrm-animation';

const { sin, cos, PI } = Math,
  rad = PI / 180,
  ease = (x) => MathUtils.smoothstep(x, 0, 1);
const angles = new Euler(),
  target = new Quaternion();
const aim = (bone, x = 0, y = 0, z = 0, order = 'XYZ') => {
  if (bone) bone.quaternion.setFromEuler(angles.set(x * rad, y * rad, z * rad, order));
};
const world = (bone) => bone.getWorldPosition(new Vector3());

// Work in the normalized VRM rig (+Z forward). The lengths come from the current avatar.
export class Motion {
  constructor(vrm, height, longCoat = false) {
    this.vrm = vrm;
    this.longCoat = longCoat;
    this.height = height;
    this.b = Object.fromEntries(
      Object.entries(vrm.humanoid.normalizedHumanBones).map(([k, v]) => [k, v.node])
    );
    this.rest = this.b.hips.position.clone();
    this.legs = {};
    for (const side of ['left', 'right']) {
      const hip = world(this.b[side + 'UpperLeg']),
        knee = world(this.b[side + 'LowerLeg']),
        foot = world(this.b[side + 'Foot']);
      this.legs[side] = [hip.distanceTo(knee), knee.distanceTo(foot), hip.y - foot.y];
    }
    if (vrm.lookAt) {
      const proxy = new VRMLookAtQuaternionProxy(vrm.lookAt);
      proxy.name = 'VRMLookAtQuaternionProxy';
      vrm.scene.add(proxy);
    }
    this.start('idle', true);
  }
  start(mode, instant = false) {
    this.from = Object.values(this.b).map((b) => b.quaternion.clone());
    this.fromPos = this.b.hips.position.clone();
    if (this.mixer) {
      this.mixer.stopAllAction();
      this.mixer.uncacheRoot(this.vrm.scene);
      this.mixer = null;
      this.vrm.lookAt?.reset();
    }
    this.mode = mode;
    this.time = 0;
    this.blend = instant ? 1 : 0;
    this.vrm.humanoid.resetNormalizedPose();
    if (mode === 'vrma' && this.clip) {
      this.expressionValues = [];
      this.vrm.expressionManager?.resetValues();
      this.mixer = new AnimationMixer(this.vrm.scene);
      this.mixer.clipAction(this.clip).play();
    }
    this.tick(0, 0);
  }
  load(animation) {
    const clip = createVRMAnimationClip(animation, this.vrm);
    if (!clip.tracks.length || clip.duration <= 0) throw Error('动作文件没有可播放的轨道');
    this.clip = clip;
    this.start('vrma');
  }
  tick(delta, wall) {
    this.time += delta;
    this.blend = Math.min(1, this.blend + wall / 0.34);
    if (this.mixer) {
      // A paused or constant animation track is not re-written every frame by
      // AnimationMixer. Restore its last values before adding the UI overrides.
      const list = this.vrm.expressionManager?.expressions || [];
      list.forEach((e, i) => (e.weight = this.expressionValues[i] || 0));
      this.mixer.update(delta);
      list.forEach((e, i) => (this.expressionValues[i] = e.weight));
    } else this.pose(this.time);
    if (this.blend < 1 && !this.mixer) {
      const p = ease(this.blend);
      Object.values(this.b).forEach((b, i) =>
        b.quaternion.slerpQuaternions(this.from[i], target.copy(b.quaternion), p)
      );
      this.b.hips.position.lerpVectors(this.fromPos, this.b.hips.position.clone(), p);
    }
  }
  pose(t) {
    const { mode, b, height: h } = this;
    // Reset each channel to avoid residual rotations when changing loops.
    for (const joint of Object.values(b)) joint.quaternion.identity();
    b.hips.position.copy(this.rest);
    if (mode === 'tpose') return;
    const run = mode === 'run',
      gait = run || mode === 'walk';
    const p = t * PI * 2 * (run ? 1.39 : 0.88),
      step = cos(p),
      bob = cos(2 * p);
    const breath = sin(t * 1.83),
      sway = sin(t * 1.18),
      turn = sin(t * 1.15);
    const wave = mode === 'wave' ? ease((1 - cos(t * 1.38)) * 0.88) : 0;
    const look = mode === 'look' ? turn : 0;
    const lift = h * (gait ? (run ? -0.038 - 0.026 * bob : -0.017 - 0.011 * bob) : 0.001 * breath);
    const lateral = gait ? (run ? 0.009 : 0.019) * sin(p) : 0.006 * sway;
    b.hips.position.add(new Vector3(lateral * h, lift, 0));
    const yaw = gait ? -step * (run ? 10 : 6) : wave * 22 + look * 6 + sway * 1.4;
    aim(b.hips, 0, yaw, gait ? -sin(p) * 2.1 : -0.8 * sway);
    aim(
      b.spine,
      run ? 9 + bob * 1.1 : gait ? 3 + 0.4 * bob : -0.55 * breath,
      gait ? -yaw : look * 6,
      -lateral * 78
    );
    aim(
      b.chest,
      (run ? 4 : 0) - 1.2 * breath,
      gait ? -yaw * 0.95 : wave * 10 + look * 4,
      -wave * 4 + 0.6 * sway
    );
    aim(b.upperChest, -breath * 0.4, 0, wave * 1.1);
    aim(b.neck, run ? -6 : gait ? -2 : 1, look * 9 - wave * 10, 0);
    aim(
      b.head,
      run ? -5 + bob * 1.2 : gait ? -0.4 + bob * 0.6 : 1.6 * breath + look * look * 3,
      gait ? yaw * 0.78 : look * 25 - wave * 19 - 2 * sway,
      look * 5 + wave * 8 + sway * 1.3
    );
    for (const side of ['left', 'right']) {
      const s = side === 'left' ? 1 : -1,
        bone = (suffix) => b[side + suffix];
      const phase = p + (s === 1 ? 0 : PI),
        swing = cos(phase);
      if (gait) {
        // Planar two-link IK: planted foot travels backwards, return arc lifts the toes.
        const [a, c, y] = this.legs[side],
          returning = Math.max(0, -sin(phase));
        // A buttoned, calf-length coat limits stride and knee lift.
        const stride = this.longCoat ? (run ? 0.134 : 0.12) : (run ? 0.172 : 0.138);
        const rise = this.longCoat ? (run ? 0.084 : 0.047) : (run ? 0.149 : 0.066);
        const forward = h * (stride * swing - (run ? 0.056 : 0.022) * returning);
        const down = y + lift - h * rise * returning ** 1.55;
        const bend = Math.acos(
          MathUtils.clamp(
            (forward * forward + down * down - a * a - c * c) / (2 * a * c),
            -0.999,
            0.999
          )
        );
        const hip = -Math.atan2(forward, down) - Math.atan2(c * sin(bend), a + c * cos(bend));
        const pitch = returning * (run ? 46 : 22) * (1 - swing) * 0.65 - 6 * Math.max(0, swing);
        aim(bone('UpperLeg'), hip / rad, -yaw * 0.73, s * lateral * -26 + 1.6 * sin(p));
        aim(bone('LowerLeg'), bend / rad);
        aim(bone('Foot'), pitch - (hip + bend) / rad, s * 4);
        aim(bone('Toes'), -pitch * 0.5);
      } else {
        aim(bone('UpperLeg'), -2, -yaw * 0.65, s * 2.7 + sway * 0.5);
        aim(bone('LowerLeg'), 4);
        aim(bone('Foot'), -2, s * 6);
      }
      const salute = side === 'right' ? wave : 0;
      const arm = gait ? (run ? 36 : 20) * swing + (run ? 22 : 5) : 6 + breath * 1.2 + s * sway * 2;
      const elbow = gait ? (run ? 76 : 19) - swing * (run ? 10 : 6) : 14 + 1.2 * breath;
      const waveBeat = sin(t * 8.6);
      aim(bone('Shoulder'), 0, -s * 2, s * (breath * 0.9 + salute * 7));
      aim(
        bone('UpperArm'),
        arm * (1 - salute),
        -s * salute * 11,
        -s * ((gait ? 78 : 79) + 1.4 * breath - 53 * salute),
        'YXZ'
      );
      aim(bone('LowerArm'), 0, -s * elbow * (1 - salute), s * salute * (99 + 10 * waveBeat), 'ZYX');
      aim(
        bone('Hand'),
        -salute * 86,
        -s * 5 * (1 - salute),
        s * (3 + salute * (13 + 10 * sin(t * 8.6 - 0.7))),
        'ZXY'
      );
      const curl = (run ? 54 : 15 + 2 * breath) * (1 - salute);
      for (const [i, digit] of ['Index', 'Middle', 'Ring', 'Little'].entries()) {
        const amount = curl * (0.74 + i * 0.17);
        aim(bone(digit + 'Proximal'), 0, s * (i - 1.5) * (salute * 6 + 1.7), -s * amount);
        aim(bone(digit + 'Intermediate'), 0, 0, -s * amount * 1.28);
        aim(bone(digit + 'Distal'), 0, 0, -s * amount * 0.65);
      }
      for (const joint of ['Metacarpal', 'Proximal', 'Distal'])
        aim(bone('Thumb' + joint), 0, s * (curl * 0.4 - salute * 7), -s * curl * 0.17);
    }
  }
}
