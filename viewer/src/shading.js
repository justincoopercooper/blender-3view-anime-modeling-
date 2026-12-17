import * as T from 'three';

// Inject after Three resolves base color, normal, AO and metallic-roughness.
// Authored unlit layers (e.g. eye highlights and linework) bypass this entirely.
const bands = `
if (formaCel) {
  vec3 keyDir = normalize(mat3(viewMatrix) * formaSun);
  float nl = dot(normal, keyDir);
  float nv = clamp(dot(normal,geometryViewDir),0.,1.);
  float strength = clamp(formaPower/2.05,0.,2.45);
  float skin = formaSkin;
  // Ease the transition across the nose and cheeks even when the head shares
  // a material with the rest of the body. The mask follows the actual eye bones.
  vec3 eyeView = (viewMatrix*vec4(formaEyes,1.)).xyz;
  float face = skin * (1.-smoothstep(.068,.102,length(-vViewPosition-eyeView)/formaHeight));
  float facing = nl + face*.195;
  float tone = smoothstep(-.075-.04*face,.055+.04*face,facing);
  float mid = smoothstep(.34,.52,facing);
  vec3 shade = mix(vec3(.54,.56,.67),vec3(.76,.625,.635),skin);
  vec3 halfTone = mix(vec3(.875,.89,.965),vec3(1.015,.947,.945),skin);
  vec3 high = mix(vec3(1.08,1.075,1.07),vec3(1.12,1.074,1.075),skin);
  vec3 stepColor = mix(mix(shade,halfTone,tone),high,mid);
  stepColor = mix(stepColor,vec3(1.055,1.036,1.055),face*.255);
  stepColor *= mix(vec3(.64,.67,.75),vec3(1.),min(strength,1.))
             + vec3(.24,.22,.20)*max(0.,strength-1.);
  float metal = clamp(metalnessFactor,0.,1.);
  float polished = 1.-clamp(roughnessFactor,0.,1.);
  float roughDetail = smoothstep(.10,.82,polished);
  vec3 pigment = diffuseColor.rgb * stepColor;
  #ifdef USE_AOMAP
    pigment *= mix(1.,ambientOcclusion,.84);
  #endif
  // Keep the original BRDF detail on cloth, leather, polished fittings and hardware.
  float textureWeight = mix(.22+.16*roughDetail,.09,skin);
  vec3 diffuseCel = mix(pigment,totalDiffuse,textureWeight)*(1.-metal);
  float shine = mix(.1+.62*roughDetail,.038,skin);
  vec3 spec = totalSpecular * mix(shine,1.,metal);
  float reflection = smoothstep(.59,.71,abs(dot(reflect(-geometryViewDir,normal),keyDir)));
  vec3 metals = metal * pigment * (.28 + reflection*(.32+.54*polished));
  float rim = smoothstep(.58,.93,1.-nv) * smoothstep(-.45,.65,nl);
  vec3 rimLight = rim * (vec3(.017,.021,.027)+pigment*.045) * min(1.,strength);
  // Some exporters bake a fraction of the skin's albedo into emission as
  // fill. The cel ramp already includes fill, so avoid adding it twice.
  vec3 skinFill = min(totalEmissiveRadiance, diffuseColor.rgb * .55) * skin;
  outgoingLight = diffuseCel + metals + spec + rimLight + totalEmissiveRadiance - skinFill * .96;
  // Place blush and the shadow over the eyes in head space. Both follow the
  // face during motion, independently of camera zoom and viewport size.
  if (face > 0. && formaMood.z > 0. && (formaMood.x > 0. || formaMood.y > 0.)) {
    vec3 local = (-vViewPosition-eyeView) * mat3(viewMatrix) * formaHead / formaMood.z;
    float front = face * smoothstep(-.18,.06,local.z);
    vec2 cheek = (vec2(abs(local.x),local.y)-vec2(.51,-.28))*vec2(2.7,5.6);
    float blush = exp(-dot(cheek,cheek)) + .15*exp(-20.*pow(abs(local.y+.28),2.));
    outgoingLight *= mix(vec3(1.),vec3(1.05,.37,.45),clamp(blush*front*formaMood.x,0.,1.));
    float shadow = smoothstep(-.42,.09,local.y+.09*abs(local.x));
    outgoingLight *= mix(vec3(1.),vec3(.32,.33,.51),shadow*front*formaMood.y);
  }
}
`;

function patch(material, uniforms) {
  const before = material.onBeforeCompile;
  const skin = /skin|body|肌|皮肤/i.test(material.name);
  material.onBeforeCompile = function (shader, renderer) {
    before.call(this, shader, renderer);
    Object.assign(shader.uniforms, uniforms, { formaSkin: { value: skin ? 1 : 0 } });
    shader.fragmentShader =
      'uniform bool formaCel; uniform vec3 formaSun, formaEyes, formaMood; uniform mat3 formaHead; uniform float formaPower, formaSkin, formaHeight;\n' +
      shader.fragmentShader;
    // Keep the subsequent sheen and clearcoat contributions from MeshPhysicalMaterial.
    const start = 'vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;';
    shader.fragmentShader = shader.fragmentShader.replace(start, start + '\n' + bands);
  };
  material.customProgramCacheKey = () => 'forma-cel-1';
}

// A material authored as MToon retains its native rendering for Anime. For PBR
// inspection, use the same maps and factors on a standard metallic-roughness surface.
function standard(source) {
  const m = new T.MeshStandardMaterial({ roughness: 0.8, metalness: 0 });
  for (const name of [
    'name',
    'side',
    'map',
    'normalMap',
    'alphaMap',
    'emissiveMap',
    'transparent',
    'opacity',
    'emissiveIntensity',
    'alphaTest',
    'depthWrite',
    'depthTest',
    'vertexColors',
    'aoMap',
    'roughnessMap',
    'metalnessMap',
  ]) {
    if (source[name] != null) m[name] = source[name];
  }
  for (const name of ['color', 'emissive', 'normalScale']) if (source[name]) m[name] = source[name];
  return m;
}

// The inverted hull reuses each mesh's current skeleton and CPU-blended vertices.
// Offset in screen pixels so a face close-up keeps the same line weight.
function makeInk(viewport) {
  return new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 2,
    uniforms: { viewport: { value: viewport } },
    vertexShader: `
      uniform vec2 viewport;
      #include <common>
      #include <skinning_pars_vertex>
      void main(){
        #include <beginnormal_vertex>
        #include <skinbase_vertex>
        #include <skinnormal_vertex>
        #include <begin_vertex>
        #include <skinning_vertex>
        #include <project_vertex>
        vec3 n=normalize(normalMatrix*objectNormal);
        gl_Position.xy+=n.xy*1.6*gl_Position.w/viewport;
      }`,
    fragmentShader: `
      void main(){
        gl_FragColor=vec4(.036,.024,.035,1.);
        #include <colorspace_fragment>
      }`,
  });
}
export class Shading {
  constructor(records) {
    this.viewport = new T.Vector2(1, 1);
    this.uniforms = {
      formaCel: { value: true },
      formaSun: { value: new T.Vector3() },
      formaPower: { value: 2.05 },
      formaHeight: { value: 1 },
      formaEyes: { value: new T.Vector3() },
      formaHead: { value: new T.Matrix3() },
      formaMood: { value: new T.Vector3() },
    };
    this.clay = new T.MeshStandardMaterial({ color: 0xb8bdc2, roughness: 0.88, side: T.DoubleSide });
    this.ink = makeInk(this.viewport);
    this.records = records;
    this.materials = new Map();
    for (const entry of records) {
      const { mesh, original } = entry;
      if (!this.materials.has(original)) {
        if (original.isMeshStandardMaterial) patch(original, this.uniforms);
        this.materials.set(original, original.isMToonMaterial ? standard(original) : original);
      }
      entry.pbr = this.materials.get(original);
      if (!original.isMeshStandardMaterial && !original.isMToonMaterial) continue;
      if (
        original.transparent ||
        original.name === 'R4.Lining' ||
        original.alphaTest > 0 ||
        original.isOutline ||
        !mesh.geometry.attributes.normal ||
        /iris|eye|pupil|glint|spark|sclera|tear|liner|ink|lip|tongue|teeth|brow|瞳|眼/i.test(original.name)
      )
        continue;
      if (
        original.isMToonMaterial &&
        original.outlineWidthFactor > 0 &&
        original.outlineWidthMode !== 'none'
      )
        continue;
      const line = mesh.isSkinnedMesh
        ? new T.SkinnedMesh(mesh.geometry, this.ink)
        : new T.Mesh(mesh.geometry, this.ink);
      if (mesh.isSkinnedMesh) {
        line.bindMode = mesh.bindMode;
        line.bind(mesh.skeleton, mesh.bindMatrix);
      }
      line.name = 'Contour';
      line.frustumCulled = false;
      line.renderOrder = mesh.renderOrder + 1;
      mesh.add(line);
      entry.line = line;
    }
  }
  apply({ style, outline }) {
    this.uniforms.formaCel.value = style === 'anime';
    for (const { mesh, original, authored, pbr, line } of this.records) {
      mesh.material =
        style === 'clay' ? this.clay : style === 'pbr' ? pbr : outline ? authored : original;
      if (line) line.visible = style === 'anime' && outline;
    }
  }
  light(key, canvas, avatar) {
    this.uniforms.formaEyes.value.copy(avatar.eyeCenter());
    this.uniforms.formaHead.value.setFromMatrix4(avatar.head.matrixWorld);
    this.uniforms.formaMood.value.set(avatar.showcase.blush, avatar.showcase.shade, avatar.eyeSpan);
    this.uniforms.formaHeight.value = avatar.height;
    this.viewport.set(Math.max(1, canvas.clientWidth), Math.max(1, canvas.clientHeight));
    this.uniforms.formaSun.value.subVectors(key.position, key.target.position).normalize();
    this.uniforms.formaPower.value = key.intensity;
    for (const [source, material] of this.materials) {
      if (source !== material) material.opacity = source.opacity;
    }
  }
  dispose() {
    for (const { mesh, authored, line } of this.records) {
      line?.removeFromParent();
      mesh.material = authored;
    }
    for (const [source, material] of this.materials) if (material !== source) material.dispose();
    this.ink.dispose();
    this.clay.dispose();
  }
}
