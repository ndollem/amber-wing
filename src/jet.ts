// Tampilan jet (bentuknya di planes.ts) + outline 1 pixel, api mesin, jejak sayap, bayangan, reticle.
import * as THREE from 'three'
import { COMMON, FRAG, c, type Uniforms } from './glsl'
import { FOE, PLANES, missileGeometry, planeGeometry, type Plane } from './planes'

export const SCALE = 1.75
const TRAIL = 110, TRAIL_DT = 1 / 40

/** ukuran layar internal, dipakai bersama semua outline */
export const RES = new THREE.Vector2(640, 360)
const tint = (r: string[], t = 't') => `ramp(${r.map(c).join(', ')}, ${t})`
export const jetUniforms = (base: Uniforms, res = RES) => ({ ...base, uRes: { value: res }, uBurn: { value: 0 }, uGround: { value: new THREE.Vector3() } })
export type JetUniforms = ReturnType<typeof jetUniforms>

export const bodyMaterial = (u: JetUniforms, p: Plane) => { const v = p.livery, [nx, ny, nz, nr] = p.engines[0].map(x => Math.abs(x).toFixed(3)); return new THREE.ShaderMaterial({
  glslVersion: THREE.GLSL3, uniforms: u,
  vertexShader: COMMON + /* glsl */ `
  in float aMat; out vec3 op, n; flat out float m;
  void main(){ op = position; m = aMat; n = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: COMMON + FRAG + /* glsl */ `
  in vec3 op, n; flat in float m; out vec4 o;
  void main(){
    vec3 N = normalize(n);
    float lit = dot(N, L) * 0.6 + 0.4 + 0.18 * N.y;
    float t = lit * 3.0 - 0.1;
    vec4 b = textureLod(uBrush, mat2(0.8, 0.6, -0.6, 0.8) * vec2(op.x + op.y * 0.9, op.z * 0.62) / 44.0 + 0.13, 0.0);
    vec3 col;
    if (m < 0.5) {
      bool pale = b.b + (b.g - 0.5) * 0.3 > 0.5;
      col = pale ? ${tint(v.pale)} : ${tint(v.dark)};
      ${v.belly ? `if (N.y < -0.25) col = ${tint(v.belly, 't + 0.7')};` : ''}
    } else if (m < 1.5) col = ${tint(v.accent, 't + 0.2')};
    else if (m < 2.5) col = ramp(${c('#7a4a3a')}, ${c('#c98a35')}, ${c('#f3c54f')}, ${c('#fff0b0')}, t + 0.3);
    else if (m < 3.5) {
      col = ramp(${c('#23223a')}, ${c('#34334d')}, ${c('#55536d')}, ${c('#7a7790')}, t);
      if (op.z > ${nz} - 0.6) col = mix(col, ${c('#a8322c')}, 0.8);
      if (op.z > ${nz} - 0.01) { // mulut nozzle menyala
        float r = length(vec2(abs(op.x) - ${nx}, op.y - ${ny})) / ${nr};
        col = r < 0.42 ? ${c('#fffbe6')} : r < 0.68 ? ${c('#ffc24a')} : r < 0.88 ? ${c('#f0672a')} : ${c('#7c2238')};
      }
    } else col = ramp(${c('#6f6d88')}, ${c('#a5a1b5')}, ${c('#e6e0e4')}, ${c('#ffffff')}, t);
    o = vec4(col, 1.0);
  }`,
}) }
/** garis tepi setebal sekitar 1 pixel di sekeliling tiap bagian */
export const outlineMaterial = (u: JetUniforms, color = '#15132a') => new THREE.ShaderMaterial({
  glslVersion: THREE.GLSL3, uniforms: u, side: THREE.BackSide,
  vertexShader: COMMON + /* glsl */ `
  in vec3 aSoft; uniform vec2 uRes;
  void main(){
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    vec2 d = (projectionMatrix * vec4(mat3(modelViewMatrix) * aSoft, 0.0)).xy * uRes;
    gl_Position.xy += d / max(length(d), 1e-4) * 2.3 * clamp(330.0 / gl_Position.w, 0.0, 1.0) / uRes * gl_Position.w; // sekitar 1 pixel, menipis di kejauhan
  }`,
  fragmentShader: COMMON + /* glsl */ `out vec4 o; void main(){ o = vec4(${c(color)}, 1.0); }`,
})

// Api: tetes air berlapis, inti putih -> kuning -> oranye, ujung di-dither
const pts = [[0.02, 0], [0.52, 0.02], [0.62, 0.16], [0.52, 0.42], [0.28, 0.75], [0.02, 1]].map(p => new THREE.Vector2(p[0], p[1]))
const flameGeo = new THREE.LatheGeometry(pts, 10).rotateX(Math.PI / 2)
export const flameMaterial = (u: JetUniforms, core: boolean) => new THREE.ShaderMaterial({
  glslVersion: THREE.GLSL3, uniforms: { ...u, uCore: { value: core ? 1 : 0 } }, side: THREE.DoubleSide,
  vertexShader: COMMON + /* glsl */ `
  uniform float uBurn; out vec3 n, vp; out float z;
  void main(){
    z = position.z;
    float len = mix(1.3, 7.5, uBurn) * (0.88 + 0.12 * sin(uTime * 71.0) + 0.08 * sin(uTime * 113.0));
    vec4 v = modelViewMatrix * vec4(position.xy * mix(0.85, 1.05, uBurn), position.z * len, 1.0);
    vp = v.xyz; n = mat3(modelViewMatrix) * vec3(normal.xy, normal.z / len);
    gl_Position = projectionMatrix * v;
  }`,
  fragmentShader: COMMON + FRAG + /* glsl */ `
  in vec3 n, vp; in float z; uniform float uCore; out vec4 o;
  void main(){
    float f = abs(dot(normalize(n), normalize(vp))) - z * 0.55 + 0.12;
    if (z > 0.72 && bayer() < (z - 0.72) * 3.6) discard;
    if (uCore > 0.5) { o = vec4(z < 0.6 ? ${c('#fffce8')} : ${c('#ffe898')}, 1.0); return; }
    o = vec4(f > 0.52 ? ${c('#fffce8')} : f > 0.25 ? ${c('#ffe07a')} : f > -0.05 ? ${c('#ffb03a')} : ${c('#ef6a2c')}, 1.0);
  }`,
})

/** badan + garis tepi + api; dipakai di game dan di hangar */
export function makeHull(u: JetUniforms, first: Plane) {
  const group = new THREE.Group(), body = new THREE.Mesh(), outline = new THREE.Mesh(undefined, outlineMaterial(u)), flames = new THREE.Group()
  // inti putih: mesh sama yang lebih kecil, ditarik sedikit ke kamera supaya tampil di atas selubung
  const skin = flameMaterial(u, false), core = flameMaterial(u, true); core.polygonOffset = true; core.polygonOffsetFactor = -6; core.polygonOffsetUnits = -400
  const paint = new Map<string, THREE.ShaderMaterial>()
  const setPlane = (p: Plane) => {
    body.geometry = outline.geometry = planeGeometry(p)
    let m = paint.get(p.id); if (!m) paint.set(p.id, m = bodyMaterial(u, p)); body.material = m
    flames.clear()
    for (const [x, y, z, r] of p.engines) for (const inner of [false, true]) {
      const f = new THREE.Mesh(flameGeo, inner ? core : skin); f.position.set(x, y, z - 0.1); f.scale.setScalar(r * (inner ? 0.89 : 1.52)); f.renderOrder = inner ? 1 : 0; f.frustumCulled = false
      flames.add(f)
    }
  }
  body.frustumCulled = outline.frustumCulled = false
  group.add(body, outline, flames); setPlane(first)
  return { group, body, setPlane }
}

export function makeJet(scene: THREE.Scene, uniforms: Uniforms, first: Plane) {
  let plane = first
  const u = jetUniforms(uniforms), hull = makeHull(u, first), group = hull.group, enemy = first === FOE
  group.scale.setScalar(SCALE); group.rotation.order = 'YXZ'

  // Bayangan: mesh yang sama diproyeksikan searah cahaya ke tanah / tajuk / laut
  const shadow = new THREE.Mesh(planeGeometry(first), new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    blending: THREE.CustomBlending, blendEquation: THREE.MinEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
    polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -10,
    vertexShader: COMMON + /* glsl */ `
    uniform vec3 uGround; out float sea;
    void main(){
      vec3 w = (modelMatrix * vec4(position, 1.0)).xyz;
      vec2 p = w.xz - L.xz / L.y * (w.y - uGround.y);
      float h = hAt(p); sea = step(h, 0.0);
      float f = textureLod(uInfo, mapUV(p), 0.0).b;
      gl_Position = projectionMatrix * viewMatrix * vec4(p.x, max(h, 0.0) + 1.5 + 15.0 * smoothstep(0.3, 0.6, f), p.y, 1.0);
    }`,
    fragmentShader: COMMON + /* glsl */ `in float sea; out vec4 o; void main(){ o = vec4(sea > 0.5 ? ${c('#18204a')} : ${c('#4a4660')}, 1.0); }`,
  }))
  shadow.renderOrder = 3; group.add(shadow)

  // Jejak ujung sayap: garis 1 pixel
  const buf = new Float32Array(TRAIL * 2 * 3), age = new Float32Array(TRAIL * 2), idx: number[] = []
  for (let s = 0; s < 2; s++) for (let i = 0; i < TRAIL; i++) { age[s * TRAIL + i] = i / (TRAIL - 1); if (i < TRAIL - 1) idx.push(s * TRAIL + i, s * TRAIL + i + 1) }
  const tg = new THREE.BufferGeometry(), tp = new THREE.BufferAttribute(buf, 3).setUsage(THREE.DynamicDrawUsage)
  tg.setAttribute('position', tp); tg.setAttribute('aAge', new THREE.BufferAttribute(age, 1)); tg.setIndex(idx)
  const trail = new THREE.LineSegments(tg, new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: u,
    vertexShader: COMMON + /* glsl */ `in float aAge; out float a; void main(){ a = aAge; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,
    fragmentShader: COMMON + FRAG + /* glsl */ `in float a; out vec4 o; void main(){ if (bayer() < smoothstep(0.55, 1.0, a)) discard; o = vec4(${c('#fdf6ee')}, 1.0); }`,
  }))
  trail.frustumCulled = false; trail.renderOrder = 5

  // Reticle: empat siku + titik, ukuran tetap dalam pixel. Varian oranye menandai titik jatuh misil darat
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0], 3))
  const uSize = { value: 13 } // ganjil supaya simetris
  const makeReticle = (color: string) => { const p = new THREE.Points(rg, new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: { ...u, uSize }, depthTest: false, depthWrite: false, transparent: true,
    vertexShader: COMMON + /* glsl */ `uniform float uSize; void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = uSize; }`,
    fragmentShader: COMMON + /* glsl */ `uniform float uSize; out vec4 o; void main(){
      float h = (uSize - 1.0) * 0.5; vec2 p = abs(floor(gl_PointCoord * uSize) - h);
      bool corner = max(p.x, p.y) > h - 0.5 && min(p.x, p.y) > h * 0.45, dot0 = p.x + p.y < 0.5;
      if (!corner && !dot0) discard;
      o = vec4(${c(color)}, 1.0); }`,
  })); p.frustumCulled = false; p.renderOrder = 10; return p }
  const reticle = makeReticle('#fff6e6')
  shadow.frustumCulled = false
  scene.add(group, trail); if (!enemy) scene.add(reticle)

  const tmp = new THREE.Vector3()
  let acc = 0, started = false
  const mGeo = missileGeometry(), mBody = bodyMaterial(u, PLANES[0]), mLine = outlineMaterial(u), mFlame = flameMaterial(u, true)
  /** warna misil tetap, apa pun pesawatnya */
  const buildMissile = () => {
    const m = new THREE.Group(), fl = new THREE.Mesh(flameGeo, mFlame)
    fl.position.z = 1.6; fl.scale.setScalar(0.45)
    m.add(new THREE.Mesh(mGeo, mBody), new THREE.Mesh(mGeo, mLine), fl); m.scale.setScalar(1.5)
    for (const k of m.children) k.frustumCulled = false
    return m
  }
  const tipAt = (s: number) => group.localToWorld(tmp.set(plane.tip[0] * (s ? 1 : -1), plane.tip[1], plane.tip[2]))
  return {
    group, trail, reticle, u, uSize, buildMissile, buildMark: () => makeReticle('#ff7a2e'),
    get plane() { return plane },
    setPlane(p: Plane) { plane = p; hull.setPlane(p); shadow.geometry = planeGeometry(p); started = false },
    /** mulai jejak baru (setelah pindah tempat) */
    trailReset() { started = false },
    /** panggil setelah transform group diset untuk frame ini */
    trailStep(dt: number) {
      group.updateMatrixWorld(true)
      if (!started) { started = true; for (let s = 0; s < 2; s++) { tipAt(s); for (let i = 0; i < TRAIL; i++) tmp.toArray(buf, (s * TRAIL + i) * 3) } }
      acc += dt
      const n = Math.min(TRAIL - 1, Math.floor(acc / TRAIL_DT)); acc -= n * TRAIL_DT
      for (let s = 0; s < 2; s++) {
        const o = s * TRAIL * 3
        // titik 0 selalu menempel di ujung sayap; sisanya bergeser tiap TRAIL_DT
        if (n > 0) buf.copyWithin(o + n * 3, o, o + (TRAIL - n) * 3)
        tipAt(s); for (let i = 0; i <= n; i++) tmp.toArray(buf, o + i * 3)
      }
      tp.needsUpdate = true
    },
  }
}
