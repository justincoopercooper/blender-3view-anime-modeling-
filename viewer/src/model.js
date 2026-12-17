import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { VRMLoaderPlugin, VRMSpringBoneColliderHelper, VRMUtils } from '@pixiv/three-vrm';
import { VRMAnimationLoaderPlugin } from '@pixiv/three-vrm-animation';
import { Motion } from './motion.js';
import { Shading } from './shading.js';
import { Showcase } from './showcase.js';

const manager = new T.LoadingManager();
manager.setURLModifier((url) => {
  if (!/^(blob:|data:)/i.test(url)) throw Error('请载入已内嵌所有资源的文件');
  return url;
});
const parse = (buffer, Plugin) =>
  new GLTFLoader(manager).register((parser) => new Plugin(parser)).parseAsync(buffer, '');
export async function readMotion(buffer) {
  const gltf = await parse(buffer, VRMAnimationLoaderPlugin);
  const clip = gltf.userData.vrmAnimations?.[0];
  if (!clip) throw Error('找不到 VRM 动作');
  return clip;
}
export async function readAvatar(buffer) {
  const gltf = await parse(buffer, VRMLoaderPlugin);
  if (gltf.userData.vrm?.meta.metaVersion !== '1') {
    VRMUtils.deepDispose(gltf.scene);
    throw Error('仅支持 VRM 1.0 人形角色');
  }
  return new Avatar(gltf);
}

// Dense VRM expression sets can exceed mobile vertex shader limits. Blend just active
// channels into dynamic attributes when the weights change. Retain the original
// influence arrays for VRM expression binds, including all per-primitive indices.
function prepareBlend(mesh) {
  const weights = mesh.morphTargetInfluences;
  if (!weights?.length) return null;
  const previous = new Float64Array(weights.length).fill(NaN);
  const geometry = mesh.geometry,
    channels = [];
  for (const [key, targets] of Object.entries(geometry.morphAttributes)) {
    const input = geometry.getAttribute(key);
    if (!input) continue;
    const size = input.itemSize;
    const unpack = (attr) => {
      if (!attr.isInterleavedBufferAttribute && !attr.normalized && attr.array instanceof Float32Array)
        return attr.array;
      const out = new Float32Array(attr.count * attr.itemSize);
      for (let j = 0; j < out.length; j++)
        out[j] = attr.getComponent(Math.floor(j / attr.itemSize), j % attr.itemSize);
      return out;
    };
    const base = unpack(input);
    const dest = new T.BufferAttribute(base.slice(), size).setUsage(T.DynamicDrawUsage);
    geometry.setAttribute(key, dest);
    channels.push({ base, dest, deltas: targets.map((a) => (a === input ? null : unpack(a))) });
  }
  geometry.morphAttributes = {};
  return () => {
    if (!weights.some((w, i) => w !== previous[i])) return;
    previous.set(weights);
    for (const { base, dest, deltas } of channels) {
      const out = dest.array;
      out.set(base);
      for (let k = 0; k < weights.length; k++) {
        const w = weights[k],
          src = deltas[k];
        if (!w || !src) continue;
        for (let i = 0; i < out.length; i++) out[i] += w * src[i];
      }
      dest.needsUpdate = true;
    }
  };
}

const vec = () => new T.Vector3();
const point = (node) => node.getWorldPosition(vec());

// The R4 garments are skinned between separate spring chains. A raised knee
// can pass between their point colliders. Constrain just these panels in hip
// space, keeping the packaged VRM and the simulated joint rotations intact.
function hemClearance(gltf) {
  const { humanoid } = gltf.userData.vrm;
  const hips = humanoid.getRawBoneNode('hips');
  const panels = [];
  for (const root of hips.children) {
    if (root.matrixAutoUpdate) continue;
    const node = gltf.parser.json.nodes[gltf.parser.associations.get(root)?.nodes];
    const gore = /^R4\.Gore\.(00|01|02|10|11)\.01$/.exec(node?.name);
    const hem = /^Cloth\.Hem\.(Front|Side|Back)\.([LR])\.01$/.exec(node?.name);
    if (!gore && !hem) continue;
    const tip = root.children[0]?.children[0]?.children[0]?.children[0];
    if (!tip) continue;
    const index = Number(gore?.[1]);
    const side = hem ? Number(hem[2] === 'R') : Number(index >= 10);
    panels.push({ root, tip, index, side, coat: hem?.[1] });
  }
  if (panels.length !== 5 && panels.length !== 6) return null;
  const legs = ['left', 'right'].map((side) => ({
    knee: humanoid.getRawBoneNode(side + 'LowerLeg'),
    foot: humanoid.getRawBoneNode(side + 'Foot'),
    point: vec(),
  }));
  const inv = new T.Matrix4(), turn = new T.Matrix4(), end = vec();
  return {
    coat: !!panels[0].coat,
    reset() {
      // SpringBone owns the quaternions and disables local matrix auto-updates.
      for (const { root } of panels) root.updateMatrix();
    },
    apply() {
      inv.copy(hips.matrixWorld).invert();
      for (const leg of legs) {
        leg.knee.getWorldPosition(leg.point).applyMatrix4(inv);
        leg.trail = Math.max(0, -leg.foot.getWorldPosition(end).applyMatrix4(inv).z - 0.13);
      }
      const [left, right] = legs;
      const lead = left.point.z > right.point.z ? left.point : right.point;
      for (const { root, tip, index, side, coat } of panels) {
        const { point: knee, trail } = legs[side];
        const p = root.position;
        tip.getWorldPosition(end).applyMatrix4(inv);
        const current = Math.atan2(end.z - p.z, p.y - end.y);
        let angle;
        if (coat) {
          // Share the forward lift across the buttoned placket. The coat is
          // long enough that its back panels also need room for the trailing shin.
          const slope = (k) => Math.atan2(k.z + 0.12 - 0.074, p.y - k.y);
          const front = (slope(knee) + slope(lead)) / 2;
          if (coat === 'Back') angle = -1.5 * trail;
          else if (coat === 'Side') angle = Math.max(0, front * 0.62 - current) - 0.6 * trail;
          else {
            tip.parent.parent.getWorldPosition(end).applyMatrix4(inv);
            const mid = Math.atan2(end.z - p.z, p.y - end.y);
            angle = Math.max(0, front - Math.min(current, mid));
          }
        } else {
          // Allow 9.5 cm for the knee, stocking and interpolation between gores.
          const k = index === 0 ? lead : knee;
          const target = Math.atan2(k.z + 0.095 - p.z, p.y - k.y);
          angle = Math.max(0, target - current) * (index === 2 || index === 10 ? 0.55 : 1);
        }
        root.matrix.premultiply(turn.makeRotationX(-angle)).setPosition(p);
      }
    },
  };
}

function rigDisplay(bones, springs) {
  const edges = [],
    nodes = new Set(bones);
  for (const node of bones) {
    let parent = node.parent;
    while (parent && !nodes.has(parent)) parent = parent.parent;
    if (parent) edges.push(node, parent);
  }
  for (const joint of springs?.joints ?? []) if (joint.child) edges.push(joint.bone, joint.child);
  const geo = new T.BufferGeometry();
  const attr = new T.BufferAttribute(new Float32Array(edges.length * 3), 3);
  geo.setAttribute('position', attr);
  const opts = { depthTest: false, depthWrite: false, transparent: true };
  const lines = new T.LineSegments(geo, new T.LineBasicMaterial({ ...opts, color: 0x007989 }));
  const dots = new T.Points(
    geo,
    new T.PointsMaterial({ ...opts, color: 0x00c5b1, size: 4.5, sizeAttenuation: false })
  );
  lines.add(dots);
  lines.frustumCulled = dots.frustumCulled = false;
  lines.renderOrder = 990;
  dots.renderOrder = 991;
  lines.refresh = () => {
    edges.forEach((b, i) =>
      vec()
        .setFromMatrixPosition(b.matrixWorld)
        .toArray(attr.array, i * 3)
    );
    attr.needsUpdate = true;
  };
  return lines;
}
export class Avatar {
  constructor(gltf) {
    this.vrm = gltf.userData.vrm;
    const { scene, humanoid, springBoneManager: springs, expressionManager: expressions } = this.vrm;
    this.scene = scene;
    this.root = new T.Group();
    this.root.add(scene);
    this.springs = springs;
    this.springCount = gltf.parser.json.extensions.VRMC_springBone?.springs?.length || 0;
    this.bones = Object.values(humanoid.rawHumanBones).map((v) => v.node);
    this.parts = new Map();
    this.meshes = [];
    this.raw = new Map();
    this.manual = new Map();
    this.presets = Object.keys(expressions?.presetExpressionMap ?? {});
    this.extras = Object.keys(expressions?.customExpressionMap ?? {});
    this.blends = [];
    const owners = new Set();
    scene.traverse((mesh) => {
      if (!mesh.isMesh) return;
      mesh.frustumCulled = false;
      mesh.castShadow = true;
      const authored = mesh.material;
      // The MToon loader stores its surface and optional outline as two draw groups.
      const original = Array.isArray(authored) ? authored[0] : authored;
      // The lining normals point inside. Its reverse side can flicker through
      // the separately weighted outer shell during a stride.
      if (original.name === 'R4.Lining') original.side = T.FrontSide;
      const record = { mesh, original, authored, base: mesh.morphTargetInfluences?.slice() };
      this.meshes.push(record);
      const assoc = gltf.parser.associations;
      let part = mesh;
      while (part.parent && assoc.get(part)?.nodes == null && part.parent !== scene) part = part.parent;
      const node = gltf.parser.json.nodes[assoc.get(part)?.nodes];
      if (!this.parts.has(part))
        this.parts.set(part, {
          name: node?.name || part.name || 'Mesh ' + (this.parts.size + 1),
          items: [],
        });
      this.parts.get(part).items.push(record);
      if (!record.base?.length) return;
      if (owners.has(mesh.geometry)) mesh.geometry = mesh.geometry.clone();
      owners.add(mesh.geometry);
      for (const [key, index] of Object.entries(mesh.morphTargetDictionary || {})) {
        if (!this.raw.has(key)) this.raw.set(key, {
          weight: 0, bindings: [], eye: /^(eye(?!brow)|Glint|Spark|Pupil|Tears)/.test(key),
        });
        this.raw.get(key).bindings.push({ mesh, index });
      }
    });
    this.toon = this.meshes.filter((r) => r.original.isMToonMaterial).length >= this.meshes.length / 2;
    this.extras = this.extras.filter((name) => !this.raw.has(name));
    this.showcase = new Showcase(this);
    for (const { mesh, base } of this.meshes) if (base?.length) this.blends.push(prepareBlend(mesh));
    scene.updateMatrixWorld(true);
    const bounds = new T.Box3().setFromObject(scene, true);
    this.height = bounds.max.y - bounds.min.y;
    if (!Number.isFinite(this.height) || this.height <= 0) throw Error('未找到有效模型几何体');
    this.width = bounds.max.x - bounds.min.x;
    const hips = point(humanoid.getRawBoneNode('hips'));
    this.root.position.set(-hips.x, -bounds.min.y, -hips.z);
    this.root.updateMatrixWorld(true);
    this.head = humanoid.getRawBoneNode('head');
    this.eyes = ['leftEye', 'rightEye'].map((k) => humanoid.getRawBoneNode(k)).filter(Boolean);
    this.eyeSpan = this.eyes.length === 2 ? point(this.eyes[0]).distanceTo(point(this.eyes[1])) : 0;
    this.rig = rigDisplay(this.bones, springs);
    this.colliders = new T.Group();
    for (const collider of new Set(springs?.colliders ?? [])) {
      const helper = new VRMSpringBoneColliderHelper(collider);
      helper.children[0].material.color.setHex(0xf47936);
      helper.children[0].material.transparent = true;
      helper.children[0].renderOrder = 992;
      this.colliders.add(helper);
    }
    this.shading = new Shading(this.meshes);
    this.clay = this.shading.clay;
    this.hem = hemClearance(gltf);
    this.motion = new Motion(this.vrm, this.height, this.hem?.coat);
    this.dummy = new T.Object3D();
    this.blinkTime = 2.8;
    this.follow = false;
    this.physics = true;
    this.footAnchors = ['leftFoot', 'rightFoot'].map((k) => humanoid.getRawBoneNode(k));
    this.baseY = this.root.position.y;
    this.ankleY = Math.min(...this.footAnchors.map((b) => point(b).y));
    this.springs?.reset();
  }
  eyeCenter() {
    if (this.eyes.length === 2) return point(this.eyes[0]).lerp(point(this.eyes[1]), 0.5);
    const offset = this.vrm.lookAt?.offsetFromHeadBone;
    if (offset?.lengthSq()) return this.head.localToWorld(offset.clone());
    return point(this.head).add(new T.Vector3(0, this.height * 0.045, this.height * 0.035));
  }
  setStyle(options) {
    this.shading.apply(options);
  }
  clear() {
    this.showcase.reset();
    this.manual.clear();
    this.raw.forEach((item) => {
      item.weight = 0;
    });
    this.vrm.expressionManager?.resetValues();
  }
  tick(delta, wall, options, gaze) {
    const { vrm, root, motion, springs } = this;
    this.hem?.reset();
    const em = vrm.expressionManager,
      look = vrm.lookAt;
    motion.tick(delta, wall);
    vrm.humanoid.update();
    root.updateMatrixWorld(true);
    // Correct ground penetration from differing avatar proportions during the strides.
    if (motion.mode !== 'vrma') {
      const low = Math.min(...this.footAnchors.map((b) => point(b).y)) - root.position.y + this.baseY;
      const correction = this.ankleY - low;
      root.position.y = this.baseY + (motion.mode === 'run' ? Math.max(0, correction) : correction);
    } else root.position.y = this.baseY;
    root.updateMatrixWorld(true);
    if (em && !motion.mixer) em.resetValues();
    if (look) {
      if (options.follow) {
        if (!this.follow) this.dummy.position.copy(gaze);
        this.dummy.position.lerp(gaze, 1 - Math.exp(-wall * 9));
        look.target = this.dummy;
      } else if (this.follow) {
        look.target = null;
        look.reset();
      }
      this.follow = options.follow;
      look.update(delta);
    }
    this.showcase.advance(wall);
    let blink = 0;
    if (options.blink && em && this.presets.includes('blink') && !this.showcase.holdsLids) {
      this.blinkTime -= delta;
      if (this.blinkTime < -0.21) this.blinkTime = 2.6 + Math.random() * 3;
      if (this.blinkTime < 0) {
        blink = Math.sin((-this.blinkTime * Math.PI) / 0.21) ** 2;
        em.setValue('blink', blink);
      }
    } else this.blinkTime = 2.6;
    for (const [name, value] of this.manual) em?.setValue(name, value);
    for (const { mesh, base } of this.meshes)
      if (base) for (let i = 0; i < base.length; i++) mesh.morphTargetInfluences[i] = base[i];
    em?.update();
    for (const { weight, bindings, eye } of this.raw.values())
      if (weight) {
        // Crossfade the open eye shape into the blink, never add two lid offsets.
        const w = blink && eye && this.showcase.native ? weight * (1 - blink) : weight;
        for (const { mesh, index } of bindings) mesh.morphTargetInfluences[index] = w;
      }
    this.blends.forEach((apply) => apply());
    vrm.nodeConstraintManager?.update();
    if (springs) {
      if (options.physics !== this.physics) springs.reset();
      this.physics = options.physics;
      if (this.physics && delta > 0) {
        const steps = Math.max(1, Math.ceil(delta * 60));
        for (let i = 0; i < steps; i++) springs.update(delta / steps);
      }
    }
    for (const material of vrm.materials || []) material.update?.(delta);
    if (motion.mode === 'walk' || motion.mode === 'run' || motion.blend < 1) this.hem?.apply();
    root.updateMatrixWorld(true);
    this.rig.visible = options.rig;
    this.colliders.visible = options.colliders;
    if (options.rig) this.rig.refresh();
  }
  dispose() {
    this.shading.dispose();
    for (const obj of [this.root, this.rig, this.colliders]) {
      obj.removeFromParent();
      VRMUtils.deepDispose(obj);
    }
  }
}
