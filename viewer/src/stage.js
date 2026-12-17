import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const v = (...args) => new T.Vector3(...args);
const $ = (q) => document.querySelector(q);
function floorPlane(size, material) {
  const mesh = new T.Mesh(new T.PlaneGeometry(size, size), material);
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}
function makeGrid() {
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { ink: { value: new T.Color(0x75889a) } },
    vertexShader: `varying vec2 p;
      void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 p;uniform vec3 ink;
      void main(){
        float r=length(p);
        vec2 q=p*4.;
        vec2 d=abs(fract(q-.5)-.5)/max(fwidth(q),vec2(.0001));
        float lines=1.-min(1.,min(d.x,d.y));
        float fade=1.-smoothstep(.15,2.4,r);
        float ring=1.-smoothstep(.25,1.25,abs(r-.55)/max(fwidth(r),.0001));
        gl_FragColor=vec4(ink,fade*(.175*lines+.24*ring));
        #include <colorspace_fragment>
      }`,
  });
  return floorPlane(6, material);
}
function contact() {
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 p;void main(){gl_FragColor=vec4(.08,.115,.15,.25*exp(-dot(p,p)*22.));}`,
  });
  return floorPlane(1, mat);
}
export class Stage {
  constructor(options) {
    this.options = options;
    const canvas = $('#canvas');
    this.renderer = new T.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setClearColor(0, 0);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type =
      this.renderer.extensions.has('EXT_color_buffer_float') ||
      this.renderer.extensions.has('EXT_color_buffer_half_float')
        ? T.VSMShadowMap
        : T.PCFSoftShadowMap;
    this.scene = new T.Scene();
    this.camera = new T.PerspectiveCamera(29, 1, 0.003, 100);
    this.camera.position.set(0, 0.8, 4);
    this.orbit = new OrbitControls(this.camera, canvas);
    this.orbit.enableDamping = true;
    this.orbit.dampingFactor = 0.105;
    this.orbit.maxPolarAngle = Math.PI * 0.94;
    this.orbit.zoomSpeed = 0.8;
    this.orbit.addEventListener('start', () => {
      this.tween = null;
      this.manual = true;
    });
    this.pointer = new T.Vector2();
    canvas.addEventListener('pointermove', (ev) => {
      if (ev.pointerType !== 'mouse') return;
      const r = canvas.getBoundingClientRect();
      this.pointer.set(
        ((ev.clientX - r.left) / r.width) * 2 - 1,
        1 - (2 * (ev.clientY - r.top)) / r.height
      );
    });
    canvas.addEventListener('pointerleave', () => this.pointer.set(0, 0));
    this.key = new T.DirectionalLight(0xfff4e7, 2);
    this.key.castShadow = true;
    this.key.shadow.mapSize.set(768, 768);
    this.key.shadow.radius = 6;
    this.key.shadow.blurSamples = 8;
    this.key.shadow.normalBias = 0.003;
    this.key.shadow.bias = -0.0002;
    this.hemi = new T.HemisphereLight(0xf4f8ff, 0xffedde, 1.24);
    this.fill = new T.DirectionalLight(0xdce9ff, 1.05);
    this.fill.position.set(3, 2, 3);
    const rim = (this.rim = new T.DirectionalLight(0xfff9ef, 1.8));
    rim.position.set(2, 3, -4);
    this.scene.add(this.key, this.key.target, this.fill, rim, this.hemi);
    this.floor = floorPlane(14, new T.ShadowMaterial({ opacity: 0.14, depthWrite: false }));
    this.floor.receiveShadow = true;
    this.floor.position.y = -0.003;
    this.grid = makeGrid();
    this.grid.position.y = -0.002;
    this.contacts = [contact(), contact()];
    this.scene.add(this.grid, this.floor, ...this.contacts);
    this.view = 'full';
    this.resize();
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe($('#stage'));
    this.last = performance.now();
    this.frames = 0;
    this.renderer.setAnimationLoop((time) => this.frame(time));
  }
  resize() {
    const { clientWidth: w, clientHeight: h } = $('#stage');
    if (!w || !h) return;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(w, h, false);
    const dock = $('.cameras').getBoundingClientRect();
    const bottom = $('#stage').getBoundingClientRect().bottom - dock.top + 9;
    const top = w < 600 ? 48 : 18;
    const previous = this.manual && this.avatar ? this.framing().offset.length() : 0;
    this.fraction = Math.max(0.4, (h - top - bottom) / h) * 0.94;
    this.camera.setViewOffset(w, h, 0, (bottom - top) / 2, w, h);
    this.camera.updateProjectionMatrix();
    if (previous) {
      const target = this.orbit.target;
      const ratio = this.framing().offset.length() / previous;
      this.camera.position.sub(target).multiplyScalar(ratio).add(target);
      this.orbit.update();
    } else if (this.avatar) this.focus(this.view, true);
  }
  setAvatar(avatar) {
    const old = this.avatar;
    this.avatar = avatar;
    this.scene.add(avatar.root, avatar.rig, avatar.colliders);
    const h = avatar.height;
    this.orbit.minDistance = h * 0.045;
    this.orbit.maxDistance = h * 12;
    this.grid.scale.setScalar(h / 1.6);
    this.key.target.position.set(0, h * 0.45, 0);
    const c = this.key.shadow.camera;
    Object.assign(c, { left: -h, right: h, top: h, bottom: -h, near: 0.01, far: h * 10 });
    c.updateProjectionMatrix();
    avatar.tick(0, 0, this.options, this.camera.position);
    avatar.setStyle(this.options);
    this.focus(this.view, true);
    old?.dispose();
  }
  framing() {
    const a = this.avatar,
      h = a.height,
      view = this.view;
    const aspect = this.camera.aspect;
    let center = v(0, h * 0.5, 0),
      width = h * 0.43,
      span = h;
    if (view === 'half') {
      center.y = h * 0.757;
      span = h * 0.505;
      width = h * 0.36;
    } else if (view === 'face') {
      center = a.eyeCenter();
      const head = T.MathUtils.clamp(a.eyeSpan * 4.35, h * 0.168, h * 0.225);
      span = head;
      width = head * 0.86;
    } else if (a.motion.mode === 'tpose' || a.motion.mode === 'wave' || a.motion.mode === 'vrma') {
      width = view === 'side' ? h * 0.42 : a.width * 1.1;
      if (a.motion.mode === 'wave') {
        span = h * 1.07;
        center.y = h * 0.535;
      }
    }
    const distance =
      Math.max(span / this.fraction, width / aspect) /
      (2 * Math.tan((this.camera.fov * Math.PI) / 360));
    const yaw = view === 'side' ? Math.PI / 2 : view === 'back' ? Math.PI : 0;
    const offset = v(Math.sin(yaw), span === h ? 0.047 : 0, Math.cos(yaw))
      .normalize()
      .multiplyScalar(distance);
    return { center, offset };
  }
  focus(view, instant = false) {
    this.view = view;
    this.manual = false;
    document.querySelectorAll('[data-view]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === view);
      btn.setAttribute('aria-pressed', String(btn.dataset.view === view));
    });
    if (!this.avatar) return;
    const { orbit, camera } = this;
    orbit.enableDamping = false;
    orbit.update();
    orbit.enableDamping = true;
    const { center, offset } = this.framing();
    this.anchor = center;
    this.tween = null;
    if (instant) {
      orbit.target.copy(center);
      camera.position.copy(center).add(offset);
      orbit.update();
    } else {
      const from = new T.Spherical().setFromVector3(camera.position.clone().sub(orbit.target));
      const to = new T.Spherical().setFromVector3(offset);
      to.theta =
        from.theta + Math.atan2(Math.sin(to.theta - from.theta), Math.cos(to.theta - from.theta));
      this.tween = { from, to, origin: orbit.target.clone(), start: performance.now() };
    }
  }
  frame(time) {
    const wall = T.MathUtils.clamp((time - this.last) / 1000, 0, 0.1);
    this.last = time;
    const { avatar: a, options: o, camera, orbit } = this;
    if (!a) return;
    const dt = o.playing ? wall * o.speed : 0;
    const gaze = camera.position.clone().add(
      v(this.pointer.x, this.pointer.y, 0)
        .applyQuaternion(camera.quaternion)
        .multiplyScalar(orbit.getDistance() * 0.55)
    );
    a.tick(dt, wall, o, gaze);
    if (this.tween) {
      const { from, to, origin, start } = this.tween;
      const p = T.MathUtils.smootherstep((time - start) / 570, 0, 1);
      const { center } = this.framing();
      const lerp = (k) => T.MathUtils.lerp(from[k], to[k], p);
      orbit.target.lerpVectors(origin, center, p);
      camera.position
        .setFromSphericalCoords(lerp('radius'), lerp('phi'), lerp('theta'))
        .add(orbit.target);
      this.anchor = center;
      if (p === 1) this.tween = null;
    } else if (this.view === 'face') {
      const eyes = a.eyeCenter(),
        shift = eyes.clone().sub(this.anchor);
      camera.position.add(shift);
      orbit.target.add(shift);
      this.anchor = eyes;
    }
    orbit.update();
    const angle = (o.angle * Math.PI) / 180;
    this.key.position.set(Math.sin(angle) * 3, 3.8, Math.cos(angle) * 3).multiplyScalar(a.height);
    // MToon shades the back side with every directional light, including the rim.
    const toon = a.toon && o.style === 'anime';
    this.key.intensity = o.strength * (toon ? 0.83 : 1);
    this.rim.intensity = toon ? 0.24 : 1.8;
    this.hemi.intensity = toon ? 0.8 : 1.24;
    this.fill.intensity = toon ? 0.5 : 1.05;
    this.key.castShadow = this.floor.visible = o.shadow;
    this.grid.visible = o.grid;
    this.contacts.forEach((plane, i) => {
      plane.visible = o.shadow;
      const foot = a.footAnchors[i].getWorldPosition(v());
      plane.position.set(foot.x, 0, foot.z + 0.035 * a.height);
      plane.scale.set(0.32 * a.height, 0.48 * a.height, 1);
      plane.visible &&= foot.y < a.ankleY + 0.04 * a.height;
    });
    a.shading.light(this.key, this.renderer.domElement, a);
    this.renderer.render(this.scene, camera);
    this.frames++;
  }
}
