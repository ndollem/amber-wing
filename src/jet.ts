// Jet prosedural + outline 1 pixel, api mesin, jejak sayap, bayangan, reticle.
import * as THREE from 'three'
import { EKOR, USULAN, kacaPipit, rodaPipit } from './pesawat/bentuk'
import { cat, kacaBening } from './pesawat/cat'
import { bentukDari, catBaru, gerakkan, lencana, muatanDari, type Rancangan } from './pesawat/fase3/alat'
import { COMMON, FRAG, c, hot, type Uniforms } from './glsl'

type V = [number, number, number]
const enum M { Camo, Red, Canopy, Metal, White }
const SCALE = 1.75, TIP: V = [6.55, 0.3, 3.6]

/** Kumpulan bidang; normal datar untuk shading, normal halus (rata-rata per titik) untuk outline. */
class Builder {
  pos: number[] = []; nrm: number[] = []; soft: number[] = []; mat: number[] = []
  /** poligon-poligon satu bagian tertutup */
  part(faces: V[][], mat: M) {
    const acc = new Map<string, THREE.Vector3>(), tris: { v: V[]; n: THREE.Vector3 }[] = []
    const key = (v: V) => v.map(x => x.toFixed(3)).join()
    for (const f of faces) for (let i = 1; i < f.length - 1; i++) {
      const v = [f[0], f[i], f[i + 1]], [a, b, d] = v.map(p => new THREE.Vector3(...p))
      const n = b.sub(a).cross(d.sub(a)); if (n.lengthSq() < 1e-9) continue
      n.normalize(); tris.push({ v, n })
      for (const p of v) acc.set(key(p), (acc.get(key(p)) ?? new THREE.Vector3()).add(n))
    }
    for (const { v, n } of tris) for (const p of v) {
      const s = acc.get(key(p))!.clone().normalize()
      this.pos.push(...p); this.nrm.push(n.x, n.y, n.z); this.soft.push(s.x, s.y, s.z); this.mat.push(mat)
    }
  }
  /** cincin-cincin penampang yang disambung sepanjang badan (z naik = ke ekor) */
  loft(rings: V[][], mat: M) {
    const f: V[][] = [], n = rings[0].length
    for (let r = 0; r < rings.length - 1; r++) for (let i = 0; i < n; i++) { const j = (i + 1) % n; f.push([rings[r][i], rings[r][j], rings[r + 1][j], rings[r + 1][i]]) }
    f.push([...rings[0]].reverse(), rings[rings.length - 1])
    this.part(f, mat)
  }
  geometry() {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nrm, 3))
    g.setAttribute('aSoft', new THREE.Float32BufferAttribute(this.soft, 3)); g.setAttribute('aMat', new THREE.Float32BufferAttribute(this.mat, 1))
    return g
  }
}
/** penampang; pow < 1 = lebih kotak */
function ring(x: number, y: number, z: number, w: number, h: number, n = 10, pow = 1): V[] {
  return Array.from({ length: n }, (_, i) => {
    const a = ((i + 0.5) / n) * Math.PI * 2, s = Math.sin(a), k = Math.cos(a)
    return [x + Math.sign(k) * Math.abs(k) ** pow * w, y + Math.sign(s) * Math.abs(s) ** pow * h, z] as V
  })
}
/** sayap/sirip: tepi depan & belakang di pangkal dan ujung, dengan arah tebal */
function plate(b: Builder, r0: V, r1: V, t0: V, t1: V, up: V, th0: number, th1: number, mat: M) {
  const o = (p: V, s: number): V => [p[0] + up[0] * s, p[1] + up[1] * s, p[2] + up[2] * s]
  const mid = (a: V, d: V): V => [a[0] * 0.6 + d[0] * 0.4, a[1] * 0.6 + d[1] * 0.4, a[2] * 0.6 + d[2] * 0.4]
  const rm = mid(r0, r1), tm = mid(t0, t1)
  const A = [r0, o(rm, th0), r1, o(rm, -th0)], B = [t0, o(tm, th1), t1, o(tm, -th1)]
  const f: V[][] = []
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; f.push([A[i], A[j], B[j], B[i]]) }
  f.push([...A].reverse(), B)
  // pastikan semua sisi menghadap keluar, juga untuk sayap yang dicerminkan
  const ctr = [...A, ...B].reduce((s, p) => s.add(new THREE.Vector3(...p)), new THREE.Vector3()).multiplyScalar(1 / 8)
  for (const q of f) {
    const [a, e, g] = q.map(p => new THREE.Vector3(...p)), fc = q.reduce((s, p) => s.add(new THREE.Vector3(...p)), new THREE.Vector3()).multiplyScalar(1 / q.length)
    if (e.clone().sub(a).cross(g.clone().sub(a)).dot(fc.sub(ctr)) < 0) q.reverse()
  }
  b.part(f, mat)
}
const mix3 = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]

export function jetGeometry() {
  const b = new Builder()
  b.loft([ring(0, -0.15, -9.8, 0.04, 0.04), ring(0, -0.08, -8.4, 0.42, 0.4), ring(0, 0, -6.6, 0.74, 0.7), ring(0, 0.12, -4.4, 0.92, 0.92), ring(0, 0.2, -1, 1.1, 0.95), ring(0, 0.25, 3, 0.9, 0.7), ring(0, 0.2, 6.6, 0.35, 0.3)], M.Camo)
  b.loft([ring(0, 0.75, -6.4, 0.1, 0.1), ring(0, 0.95, -5.5, 0.48, 0.5), ring(0, 1.08, -4.4, 0.56, 0.66), ring(0, 0.98, -3.2, 0.45, 0.5), ring(0, 0.85, -2, 0.12, 0.2)], M.Canopy)
  for (const s of [-1, 1]) {
    b.loft([ring(1.5 * s, 0.1, -3.6, 0.5, 0.72, 8, 0.5), ring(1.5 * s, 0, -1.5, 0.66, 0.82, 8, 0.6), ring(1.25 * s, 0, 2, 0.95, 0.85, 10, 0.8), ring(1.1 * s, 0, 6.6, 0.8, 0.8)], M.Camo)
    b.loft([ring(1.1 * s, 0, 6.5, 0.82, 0.82), ring(1.1 * s, 0, 8.3, 0.56, 0.56)], M.Metal)
    plate(b, [1.5 * s, 0.38, -2], [1.5 * s, 0.38, 4.3], [6.5 * s, 0.3, 2.5], [6.5 * s, 0.3, 4.4], [0, 1, 0], 0.26, 0.07, M.Camo)
    plate(b, [1.8 * s, 0, 5.2], [1.8 * s, 0, 8.4], [4.5 * s, -0.05, 7.8], [4.5 * s, -0.05, 9.4], [0, 1, 0], 0.16, 0.05, M.Camo)
    const f0: V = [1.65 * s, 0.6, 3.4], f1: V = [1.65 * s, 0.6, 7.6], g0: V = [2.85 * s, 4.2, 6.3], g1: V = [2.85 * s, 4.2, 8.2], n: V = [0.95 * s, -0.3, 0]
    plate(b, f0, f1, mix3(f0, g0, 0.75), mix3(f1, g1, 0.75), n, 0.2, 0.16, M.Camo)
    plate(b, mix3(f0, g0, 0.75), mix3(f1, g1, 0.75), g0, g1, n, 0.2, 0.14, M.Red)
    b.loft([ring(4.2 * s, -0.25, 0.9, 0.03, 0.03, 6), ring(4.2 * s, -0.25, 1.5, 0.15, 0.15, 6), ring(4.2 * s, -0.25, 4.6, 0.15, 0.15, 6)], M.White)
  }
  return b.geometry()
}

export function missileGeometry() {
  const b = new Builder()
  b.loft([ring(0, 0, -2.6, 0.03, 0.03, 6), ring(0, 0, -1.8, 0.24, 0.24, 6), ring(0, 0, 1.6, 0.24, 0.24, 6)], M.White)
  for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) plate(b, [x * 0.2, y * 0.2, 0.6], [x * 0.2, y * 0.2, 1.6], [x * 0.85, y * 0.85, 1.3], [x * 0.85, y * 0.85, 1.8], [y, x, 0], 0.07, 0.04, M.Red)
  return b.geometry()
}

const TRAIL = 110, TRAIL_DT = 1 / 40

/** ukuran layar internal, dipakai bersama semua outline */
export const RES = new THREE.Vector2(640, 360)
let sharedGeo: THREE.BufferGeometry | undefined
const own = new Map<string, THREE.BufferGeometry>()
/** pemain (Alap), musuh, Pipit tua, atau Alap pilot lain: loreng yang sama, hanya beda warna ujung ekor */
const RED = '#e0341f'
export type Skin = 'alap' | 'musuh' | 'pipit' | 'senior' | 'walet'

export function makeJet(scene: THREE.Scene, uniforms: Uniforms, look: boolean | Skin | Rancangan = false, tail = EKOR.bayu) {
  // pesawat Fase 3 datang sebagai rancangan utuh: bentuk, cat, mesin, kaca, lencana, dan muatannya sendiri
  const baru = typeof look === 'object' ? look : null, skin: Skin | 'baru' = baru ? 'baru' : look === true ? 'musuh' : (look as Skin) || 'alap', enemy = skin === 'musuh' || skin === 'senior'
  // Pipit dan Walet: bentuk, cat, dan mesinnya dari pesawat/bentuk.ts. Sisanya Alap
  const shape = skin === 'pipit' ? USULAN.pipit : skin === 'walet' ? USULAN.walet : null, noz: V[] = baru ? baru.mesin.map(([x, y, z]) => [x, y, z - 0.1]) : shape ? shape.engines.map(([x, y, z]) => [x, y, z - 0.1]) : [[-1.1, 0, 8.2], [1.1, 0, 8.2]]
  const group = new THREE.Group(); group.name = `jet ${skin}`; group.scale.setScalar(SCALE); group.rotation.order = 'YXZ'
  let geo = baru ? bentukDari(baru).g : shape ? own.get(skin) : (sharedGeo ??= jetGeometry()); if (!geo) own.set(skin, geo = shape!.geo())
  const tip: V = [...(baru?.ujung ?? shape?.tip ?? TIP)]
  const enemyFoe = skin === 'musuh'
  const u = { ...uniforms, uRes: { value: RES }, uSkin: { value: ['alap', 'musuh', 'senior'].indexOf(skin) }, uBurn: { value: 0 }, uGround: { value: new THREE.Vector3() }, uRapat: { value: 0 }, /** di bawah ukuran ini, api digambar sebagai inti putih */ uInti: { value: baru ? 0.75 : 1.2 }, ...baru?.gerak?.angka() }

  const body = new THREE.Mesh(geo, baru ? (typeof baru.cat === 'function' ? baru.cat(u) : catBaru(u, baru.cat)) : shape ? cat(u, shape, tail) : new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: u,
    vertexShader: COMMON + /* glsl */ `
    in float aMat; out vec3 op, n; flat out float m;
    void main(){ op = position; m = aMat; n = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: COMMON + FRAG + /* glsl */ `
    uniform float uSkin; in vec3 op, n; flat in float m; out vec4 o;
    void main(){
      bool foe = uSkin > 0.5 && uSkin < 1.5;
      vec3 N = normalize(n);
      float lit = dot(N, L) * 0.6 + 0.4 + 0.18 * N.y;
      float t = lit * 3.0 - 0.1;
      vec4 b = textureLod(uBrush, mat2(0.8, 0.6, -0.6, 0.8) * vec2(op.x + op.y * 0.9, op.z * 0.62) / 44.0 + 0.13, 0.0);
      vec3 col;
      if (m < 0.5) {
        bool pale = b.b + (b.g - 0.5) * 0.3 > 0.5;
        col = pale ? ramp(${c('#4d4b66')}, ${c('#8e8aa3')}, ${c('#d6cfd8')}, ${c('#f4eeee')}, t)
                   : ramp(${c('#37364f')}, ${c('#55536d')}, ${c('#6f6d88')}, ${c('#8f8ca4')}, t);
        if (N.y < -0.25) col = ramp(${c('#37364f')}, ${c('#55536d')}, ${c('#6f6d88')}, ${c('#a5a1b5')}, t + 0.7);
        if (foe) // camo toska supaya kontras dengan hutan dan langit
          col = pale ? ramp(${c('#2c4a63')}, ${c('#4f8a98')}, ${c('#9fd0cb')}, ${c('#dcf3e6')}, t)
                     : ramp(${c('#1f2c4c')}, ${c('#27506e')}, ${c('#327d8f')}, ${c('#55a6ab')}, t);
      } else if (m < 1.5 && ${!enemyFoe && tail !== RED}) { vec3 k = ${c(tail)}; // ikut gelap di malam hari
        col = ramp(k * 0.42, k * 0.68, k, mix(k, vec3(1.0), 0.35), t + 0.2); }
      else if (m < 1.5 && foe) col = ramp(${c('#6b3c44')}, ${c('#b9602f')}, ${c('#f0a02c')}, ${c('#ffd766')}, t + 0.2);
      else if (m < 1.5) col = ramp(${c('#5c1f3c')}, ${c('#8f2540')}, ${c('#e0341f')}, ${c('#ff5a30')}, t + 0.2);
      else if (m < 2.5) col = ramp(${c('#7a4a3a')}, ${c('#c98a35')}, ${c('#f3c54f')}, ${c('#fff0b0')}, t + 0.3);
      else if (m < 3.5) {
        col = ramp(${c('#23223a')}, ${c('#34334d')}, ${c('#55536d')}, ${c('#7a7790')}, t);
        if (op.z > 7.7) col = mix(col, ${c('#a8322c')}, 0.8);
        if (op.z > 8.29) { // mulut nozzle menyala
          float r = length(vec2(abs(op.x) - 1.1, op.y)) / 0.56;
          col = r < 0.42 ? ${hot('#fffbe6')} : r < 0.68 ? ${hot('#ffc24a')} : r < 0.88 ? ${hot('#f0672a')} : ${hot('#7c2238')};
        }
      } else col = ramp(${c('#6f6d88')}, ${c('#a5a1b5')}, ${c('#e6e0e4')}, ${c('#ffffff')}, t);
      o = vec4(col, 1.0);
    }`,
  }))
  const outline = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: u, side: THREE.BackSide,
    vertexShader: COMMON + /* glsl */ `
    in vec3 aSoft; uniform vec2 uRes;
    void main(){
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      vec2 d = (projectionMatrix * vec4(mat3(modelViewMatrix) * aSoft, 0.0)).xy * uRes;
      gl_Position.xy += d / max(length(d), 1e-4) * 2.3 * clamp(330.0 / gl_Position.w, 0.0, 1.0) / uRes * gl_Position.w; // sekitar 1 pixel, menipis di kejauhan
    }`,
    fragmentShader: COMMON + /* glsl */ `out vec4 o; void main(){ o = vec4(${c('#15132a')}, 1.0); }`,
  }))
  group.add(body, outline)

  // Api: tetes air berlapis, inti putih -> kuning -> oranye, ujung di-dither
  const pts = [[0.02, 0], [0.52, 0.02], [0.62, 0.16], [0.52, 0.42], [0.28, 0.75], [0.02, 1]].map(p => new THREE.Vector2(p[0], p[1]))
  const flameGeo = new THREE.LatheGeometry(pts, 10).rotateX(Math.PI / 2)
  const flameMat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: u, side: THREE.DoubleSide,
    vertexShader: COMMON + /* glsl */ `
    uniform float uBurn, uInti; out vec3 n, vp; out float z; flat out float core;
    void main(){
      z = position.z; core = step(length(modelMatrix[0].xyz), uInti);
      float len = mix(1.3, 7.5, uBurn) * (0.88 + 0.12 * sin(uTime * 71.0) + 0.08 * sin(uTime * 113.0));
      vec4 v = modelViewMatrix * vec4(position.xy * mix(0.85, 1.05, uBurn), position.z * len, 1.0);
      vp = v.xyz; n = mat3(modelViewMatrix) * vec3(normal.xy, normal.z / len);
      gl_Position = projectionMatrix * v;
    }`,
    fragmentShader: COMMON + FRAG + /* glsl */ `
    in vec3 n, vp; in float z; flat in float core; out vec4 o;
    void main(){
      float f = abs(dot(normalize(n), normalize(vp))) - z * 0.55 + 0.12;
      if (z > 0.72 && bayer() < (z - 0.72) * 3.6) discard;
      if (core > 0.5) { o = vec4(z < 0.6 ? ${hot('#fffce8')} : ${hot('#ffe898')}, 1.0); return; }
      o = vec4(f > 0.52 ? ${hot('#fffce8')} : f > 0.25 ? ${hot('#ffe07a')} : f > -0.05 ? ${hot('#ffb03a')} : ${hot('#ef6a2c')}, 1.0);
    }`,
  })
  // inti putih: mesh sama yang lebih kecil, ditarik sedikit ke kamera supaya tampil di atas selubung
  const coreMat = flameMat.clone(); coreMat.uniforms = u; coreMat.polygonOffset = true; coreMat.polygonOffsetFactor = -6; coreMat.polygonOffsetUnits = -400
  noz.forEach((at, i) => { const besar = baru ? (0.85 * baru.mesin[i][3]) / 0.62 : 0.85, f = new THREE.Mesh(flameGeo, flameMat); f.position.set(...at); f.scale.setScalar(besar); if (baru?.datar) f.scale.y *= 0.6; const inner = f.clone(); inner.material = coreMat; inner.scale.multiplyScalar(0.5 / 0.85); inner.renderOrder = 1; group.add(f, inner) })
  if (baru) {
    const { g, k } = bentukDari(baru), m = muatanDari(baru); if (baru.lampu) group.add(lencana(g, u, ...baru.lampu)); if (k) { const q = new THREE.Mesh(k, kacaBening(uniforms)); q.renderOrder = 2; group.add(q) }
    if (m) group.add(new THREE.Mesh(m, catBaru(u, baru.muatan!.r.cat as never)), new THREE.Mesh(m, outline.material))
  }

  if (skin === 'pipit') { let g = own.get('kaca'); if (!g) own.set('kaca', g = kacaPipit()); const m = new THREE.Mesh(g, kacaBening(uniforms)); m.renderOrder = 2; m.frustumCulled = false; group.add(m) }
  // roda Pipit: hanya saat parkir dan lepas landas
  const gear = new THREE.Group(); gear.visible = false; group.add(gear)
  if (skin === 'pipit') { let g = own.get('roda'); if (!g) own.set('roda', g = rodaPipit()); gear.add(new THREE.Mesh(g, body.material), new THREE.Mesh(g, outline.material)); for (const m of gear.children) m.frustumCulled = false }

  // Bayangan: mesh yang sama diproyeksikan searah cahaya ke tanah / tajuk / laut
  const shadow = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    blending: THREE.CustomBlending, blendEquation: THREE.MinEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
    polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -10,
    vertexShader: COMMON + /* glsl */ `
    uniform vec3 uGround; uniform float uRapat; out float sea;
    void main(){
      vec3 w = (modelMatrix * vec4(position, 1.0)).xyz;
      vec2 p = w.xz - L.xz / L.y * (w.y - uGround.y);
      float h = min(hAt(p), uGround.y + 34.0); sea = step(h, 0.0); // di dinding tebing bayangannya masuk ke balik batu, tidak memanjang ke atas
      float f = textureLod(uInfo, mapUV(p), 0.0).b;
      gl_Position = projectionMatrix * viewMatrix * vec4(p.x, max(h, 0.0) + mix(1.5, 0.08, uRapat) + 15.0 * smoothstep(0.3, 0.6, f), p.y, 1.0);
    }`,
    fragmentShader: COMMON + /* glsl */ `in float sea; out vec4 o; void main(){ o = vec4(sea > 0.5 ? ${c('#18204a')} : ${c('#4a4660')}, 1.0); }`,
  }))
  shadow.renderOrder = 3; group.add(shadow)
  if (baru?.gerak) { group.userData.gerak = u; for (const m of [body, outline, shadow]) gerakkan(m.material as THREE.ShaderMaterial, baru.gerak, m === outline, m !== body) }
  /** jet di permukaan air: bayangan menempel di air, jadi tertutup buih dan badan jet. Saat terbang ia sedikit terangkat, supaya tidak tenggelam di tanah yang bergelombang */
  const rapat = (on: boolean) => { if (u.uRapat.value === Number(on)) return; u.uRapat.value = Number(on); const m = shadow.material; m.polygonOffsetFactor = on ? -1 : -4; m.polygonOffsetUnits = on ? -2 : -10 }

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
      o = vec4(${hot(color)}, 1.0); }`,
  })); p.frustumCulled = false; p.renderOrder = 10; return p }
  /** pointer bidik kamera atas: siku tebal bergaris tepi gelap di kedua sisi, jadi terbaca di pasir, laut, dan kabut. uMode: 0 = bebas, 1 = mengunci (hijau, rapat, dengan garis silang), 2 = sasaran tertutup kabut (jingga) */
  const buildSight = () => { const uMode = { value: 0 }, size = { value: 43 }, p = new THREE.Points(rg, new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: { ...u, uSize: size, uMode }, depthTest: false, depthWrite: false, transparent: true,
    vertexShader: COMMON + /* glsl */ `uniform float uSize; void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = uSize; }`,
    fragmentShader: COMMON + /* glsl */ `uniform float uSize, uMode; out vec4 o;
    // isi pola di piksel p: siku setebal 4, titik tengah 3x3, dan garis silang saat mengunci
    bool isi(vec2 p, float h){ float a = max(p.x, p.y), b = min(p.x, p.y); if (a < 1.5) return true; if (a > h - 1.5 || a < 0.0) return false; bool siku = a > h - 5.5 && b > h * (uMode > 0.5 && uMode < 1.5 ? 0.2 : 0.46); return siku || (uMode > 0.5 && uMode < 1.5 && b < 0.5 && a > 4.5 && a < h - 7.5); }
    void main(){
      float h = (uSize - 1.0) * 0.5; vec2 q = floor(gl_PointCoord * uSize) - h; vec3 k = uMode < 0.5 ? ${hot('#fff6e6')} : uMode < 1.5 ? ${hot('#5dffa0')} : ${hot('#ff9a3c')};
      if (isi(abs(q), h)) { o = vec4(k, 1.0); return; }
      for (int x = -1; x < 2; x++) for (int y = -1; y < 2; y++) if (isi(abs(q + vec2(x, y)), h)) { o = vec4(${hot('#14122b')}, 1.0); return; }
      discard; }`,
  })); p.frustumCulled = false; p.renderOrder = 11; p.visible = false; scene.add(p); return Object.assign(p, { mode: uMode, size }) }
  const reticle = makeReticle('#fff6e6')
  for (const m of group.children) m.frustumCulled = false
  scene.add(group, trail); if (!enemy) scene.add(reticle)

  const tmp = new THREE.Vector3()
  let acc = 0, started = false
  const mGeo = missileGeometry()
  /** misil memakai material dan api yang sama dengan jet */
  const buildMissile = () => {
    const m = new THREE.Group(), fl = new THREE.Mesh(flameGeo, flameMat)
    fl.position.z = 1.6; fl.scale.setScalar(0.45)
    m.add(new THREE.Mesh(mGeo, body.material), new THREE.Mesh(mGeo, outline.material), fl); m.scale.setScalar(1.5)
    for (const k of m.children) k.frustumCulled = false
    return m
  }
  const tipAt = (s: number) => group.localToWorld(tmp.set(tip[0] * (s ? 1 : -1), tip[1], tip[2]))
  return {
    group, trail, reticle, u, gear, /** ujung sayap kanan; bisa digeser untuk sayap yang bergerak */ tip, rapat, uSize, buildMissile, buildSight, buildMark: () => makeReticle('#ff7a2e'),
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

/** garis tepi 1 pixel untuk model di luar makeJet. smooth = normalnya sudah halus (tanpa aSoft) */
export const soloOutline = (uniforms: Uniforms, smooth = false) => new THREE.ShaderMaterial({
  glslVersion: THREE.GLSL3, uniforms: { ...uniforms, uRes: { value: RES } }, side: THREE.BackSide,
  vertexShader: COMMON + /* glsl */ `
  ${smooth ? '' : 'in vec3 aSoft; '}uniform vec2 uRes;
  void main(){
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    vec2 d = (projectionMatrix * vec4(mat3(modelViewMatrix) * ${smooth ? 'normal' : 'aSoft'}, 0.0)).xy * uRes;
    gl_Position.xy += d / max(length(d), 1e-4) * 2.3 * clamp(330.0 / gl_Position.w, 0.0, 1.0) / uRes * gl_Position.w;
  }`,
  fragmentShader: COMMON + /* glsl */ `out vec4 o; void main(){ o = vec4(${c('#15132a')}, 1.0); }`,
})
