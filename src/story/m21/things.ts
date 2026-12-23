// Benda 2.1 yang dibuat satu per satu: sulur, semburan, helikopter, balon iklan, papan reklame, balkon, dan ibu Gilang.
// Semua yang menggantung ditahan sesuatu: untaian damar, tali, atau dinding.
import * as THREE from 'three'
import { COMMON, FRAG, HOT_AMBER, hot, type Uniforms } from '../../glsl'
import { HAZE } from '../../world'
import { HANG } from './escape'
import { BALCONY, LAND, S, at, damarAt, type Slab } from './capital'

type V3 = [number, number, number]
interface Part { g: THREE.BufferGeometry; color?: string; /** 1 = damar, 0 = benda biasa, 2 = menyala sendiri */ glow?: number; at?: V3; turn?: V3; /** saat muncul 0..1 di sepanjang benda ini */ grow?: boolean }
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d)
/** satu mesh dari banyak bagian, diarsir seperti jet: bidang datar dengan tepi di-dither */
function toon(scene: THREE.Object3D, uniforms: Uniforms, parts: Part[], order = 2) {
  const pos: number[] = [], nrm: number[] = [], col: number[] = [], info: number[] = []
  for (const p of parts) {
    const g = (p.g.index ? p.g.toNonIndexed() : p.g).clone(); if (p.turn) { g.rotateX(p.turn[0]); g.rotateY(p.turn[1]); g.rotateZ(p.turn[2]) } if (p.at) g.translate(...p.at)
    const P = g.getAttribute('position'), n = g.getAttribute('normal'), uv = g.getAttribute('uv'), k = [1, 3, 5].map(i => parseInt((p.color ?? '#ffffff').slice(i, i + 2), 16) / 255)
    for (let i = 0; i < P.count; i++) { pos.push(P.getX(i), P.getY(i), P.getZ(i)); nrm.push(n.getX(i), n.getY(i), n.getZ(i)); col.push(...k); info.push(p.glow ?? 0, p.grow && uv ? uv.getX(i) : 0) }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setAttribute('aCol', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('aInfo', new THREE.Float32BufferAttribute(info, 2))
  const u = { ...uniforms, uGrow: { value: 1 } }, m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: u, side: THREE.DoubleSide,
    vertexShader: COMMON + /* glsl */ `in vec3 aCol; in vec2 aInfo; out vec3 n, wp, op; flat out vec3 col; flat out float glow; out float gt; void main(){ op = position; col = aCol; glow = aInfo.x; gt = aInfo.y; n = mat3(modelMatrix) * normal; wp = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }`,
    fragmentShader: COMMON + FRAG + HOT_AMBER + /* glsl */ `uniform float uGrow; in vec3 n, wp, op; flat in vec3 col; flat in float glow; in float gt; out vec4 o;
    void main(){
      if (gt > uGrow) discard; vec3 N = normalize(n); if (dot(N, uCam - wp) < 0.0) N = -N; float t = dot(N, L) * 1.7 + 1.25 + N.y * 0.45 + (texture(uBrush, (op.xy + op.z) / 40.0).r - 0.5) * 0.6; vec3 k;
      if (glow > 1.5) k = col; else if (glow > 0.5) k = N.y < -0.35 ? ${hot('#7a3a12')} : amber(t + 0.35 + 0.3 * sin(uTime * 1.4 + (op.x + op.y) * 0.12)); else k = dim(ramp(col * 0.45, col * 0.72, col, mix(col, vec3(1.0, 0.95, 0.85), 0.4), t));
      o = vec4(haze(k, wp, ${HAZE}.0), 1.0);
    }`,
  })); m.frustumCulled = false; m.renderOrder = order; scene.add(m)
  return Object.assign(m, { grow: u.uGrow })
}
const strand = (a: V3, b: V3, r: number, sag = 6): THREE.BufferGeometry => {
  const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), mid = (t: number) => p.clone().lerp(q, t).add(new THREE.Vector3(Math.sin(t * 9 + a[1]) * r * 0.5, -sag * 4 * t * (1 - t), 0))
  const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0, 0.2, 0.4, 0.6, 0.8, 1].map(mid)), 18, r, 6), P = g.getAttribute('position'), n = g.getAttribute('normal'), uv = g.getAttribute('uv')
  // pangkal dan ujungnya melebar, seperti getah yang menempel
  for (let i = 0; i < P.count; i++) { const t = uv.getX(i), w = 1 + 1.6 * (Math.max(0, 1 - t * 6) ** 2 + Math.max(0, 1 - (1 - t) * 6) ** 2); P.setXYZ(i, P.getX(i) + n.getX(i) * r * (w - 1), P.getY(i) + n.getY(i) * r * (w - 1), P.getZ(i) + n.getZ(i) * r * (w - 1)) }
  return g
}
const place = (m: THREE.Object3D, s: number, lat: number, y: number) => { const p = at(s, lat); m.position.set(p.x, y, p.z); m.rotation.y = p.yaw; return m }

/** sulur damar yang melintang di jalan, menempel di dinding kedua sisi */
export function vineMesh(scene: THREE.Scene, uniforms: Uniforms, r: number) {
  const parts: Part[] = [], curve = (l: number, z = 0): V3 => [l, -5 + (l / 100) ** 2 * 7, z]
  for (const [z, w] of [[0, 1], [4, 0.42], [-4.5, 0.36]] as const) parts.push({ g: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 15 }, (_, i) => { const l = -98 + i * 14, p = curve(l, z + Math.sin(i * 1.7 + z) * 2.4); return new THREE.Vector3(p[0], p[1] + Math.cos(i * 2.1 + z) * 1.8, p[2]) })), 60, r * w, 7), glow: 1 })
  for (let i = 0; i < 9; i++) { const l = -72 + i * 18, h = 7 + ((i * 37) % 11); parts.push({ g: new THREE.ConeGeometry(1.5, h, 5), glow: 1, at: [l, curve(l)[1] - r - h / 2 + 2, 0], turn: [Math.PI, 0, 0] }) }
  // pangkalnya satu bercak yang melebar di dinding dan menyatu dengan batangnya
  for (const e of [-1, 1]) parts.push({ g: new THREE.IcosahedronGeometry(1, 3).scale(4, 14, 9), glow: 1, at: [e * 89, -1, 0] }, { g: new THREE.IcosahedronGeometry(1, 2).scale(12, 7, 7), glow: 1, at: [e * 84, 0, 0] })
  const m = toon(scene, uniforms, parts, 3); m.visible = false; return m
}

/** semburan: mendidih dan bayangan bentuknya dulu, lalu damar naik */
export function swellMesh(scene: THREE.Scene, base: Uniforms & { uFront: { value: number }; uLocal: { value: THREE.Vector4 } }, road: string) {
  const u = { ...base, uK: { value: 0 }, uBoil: { value: 0 }, uH: { value: 100 }, uHalf: { value: 40 }, uGhost: { value: 0 } }, geo = new THREE.PlaneGeometry(1, 1, 40, 30).rotateX(-Math.PI / 2)
  const make = (ghost: boolean) => { const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: u, side: THREE.DoubleSide,
    vertexShader: COMMON + road.slice(0, road.indexOf('vec3 amber(')) + /* glsl */ `uniform float uK, uBoil, uH, uHalf; out vec3 wp; out float up;
    void main(){ vec3 p = vec3(position.x * (uHalf * 2.0 + 34.0), 0.0, position.z * 132.0); vec3 w = (modelMatrix * vec4(p, 1.0)).xyz;
      float f = (1.0 - smoothstep(26.0, 62.0, abs(p.z))) * (1.0 - smoothstep(uHalf - 2.0, uHalf + 14.0, abs(p.x))), nz = textureLod(uBrush, w.xz / 46.0 + uTime * 0.02, 0.0).b - 0.5;
      up = ${ghost ? 'uH * f' : 'uK * uH * f * (1.0 + nz * 0.22) + uBoil * (1.0 - uK) * f * (7.0 + 9.0 * sin(uTime * 9.0 + w.x * 0.3 + w.z * 0.21))'}; wp = vec3(w.x, ${LAND.toFixed(1)} + amberTop(w.xz) - 7.0 + up, w.z); gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }`,
    fragmentShader: COMMON + FRAG + HOT_AMBER + /* glsl */ `uniform float uK, uBoil, uH; in vec3 wp; in float up; out vec4 o;
    void main(){ if (up < 1.5) discard; ${ghost ? /* glsl */ `
      if (uBoil < 0.5 || uK > 0.6 || bayer() > 0.10 + 0.10 * step(fract(uTime * 3.0), 0.5) || up > uH * fract(uTime * 1.3) * 1.25) discard; o = vec4(${hot('#ffe9a8')}, 1.0);` : /* glsl */ `
      vec3 n = normalize(cross(dFdx(wp), dFdy(wp))); if (n.y < 0.0) n = -n; vec4 b = texture(uBrush, vec2(wp.x + wp.z, wp.y * 0.55 - uTime * 26.0 * uK) / 120.0);
      if (bayer() > smoothstep(4.0, 50.0, length(wp - uCam))) discard;
      float t = 0.9 + dot(n, L) * 1.0 + (b.r - 0.5) * 1.8 + (b.g - 0.5) * 1.2 + uBoil * (1.0 - uK) * (0.9 + 0.6 * sin(uTime * 14.0)) + min(1.0, uH / 40.0) * up / uH * 0.9; vec3 col = amber(t); if (abs(b.g - 0.55) < 0.014 || (uH > 20.0 && up > uH * 0.93)) col = ${hot('#fff0b8')}; o = vec4(haze(col, wp, ${HAZE}.0), 1.0);`} }`,
  })); m.frustumCulled = false; m.renderOrder = ghost ? 4 : 2; m.visible = false; scene.add(m); return m }
  const solid = make(false), ghost = make(true)
  return { set(on: boolean, s: number, a: number, b: number, h: number, k: number, boil: number, _front: number) { solid.visible = on; ghost.visible = on && boil > 0 && k < 0.6; if (!on) return; u.uK.value = k; u.uBoil.value = boil; u.uH.value = h; u.uHalf.value = (b - a) / 2; for (const m of [solid, ghost]) place(m, s, (a + b) / 2, 0) } }
}

/** helikopter berita yang membeku, ditahan untaian damar dari gedung di kedua sisi */
export function chopper(scene: THREE.Scene, uniforms: Uniforms, c0: Slab) {
  const mid = (c0.a + c0.b) / 2, y = (c0.y0 + c0.y1) / 2, red = '#c93f3a', white = '#e6dcd8', parts: Part[] = [
    { g: new THREE.SphereGeometry(1, 12, 8).scale(8, 8, 13), color: white, at: [0, 0, 0] }, { g: new THREE.SphereGeometry(1, 10, 6).scale(6.6, 6, 7), color: '#2f3f68', at: [0, 1.6, -8] }, { g: box(16.4, 2.4, 20), color: red, at: [0, -2, 1] },
    { g: box(3.4, 4, 27), color: white, at: [0, 2.5, 21] }, { g: box(1.6, 12, 6), color: red, at: [0, 7, 34] }, { g: box(3, 6, 4), color: '#55536d', at: [0, 10, 0] },
    { g: box(46, 0.9, 3), color: '#37364f', at: [0, 13.4, 0], turn: [0, 0.5, 0] }, { g: box(46, 0.9, 3), color: '#37364f', at: [0, 13.4, 0], turn: [0, 0.5 + Math.PI / 2, 0] },
    { g: box(1.4, 1.4, 26), color: '#37364f', at: [-6, -11, 0] }, { g: box(1.4, 1.4, 26), color: '#37364f', at: [6, -11, 0] }, { g: box(1, 5, 1), color: '#37364f', at: [-6, -8.6, 0] }, { g: box(1, 5, 1), color: '#37364f', at: [6, -8.6, 0] },
    { g: new THREE.IcosahedronGeometry(1, 2).scale(10, 7, 14), glow: 1, at: [0, -6, 2] },
  ]
  // badannya sekitar sepanjang jet; sisanya simpul damar yang menahannya
  for (const q of parts) { q.g = q.g.index ? q.g.toNonIndexed() : q.g.clone(); if (q.turn) { q.g.rotateX(q.turn[0]); q.g.rotateY(q.turn[1]); q.g.rotateZ(q.turn[2]); q.turn = undefined } if (q.at) q.g.translate(...q.at); q.at = undefined; q.g.scale(0.55, 0.55, 0.55); q.g.computeVertexNormals() }
  for (const [x, y0, x1, y1, r] of [[-18, 16, 17, -17, 1.8], [18, 17, -17, -15, 1.6], [-18, -17, -16, 16, 1.4], [17, -17, 18, 17, 1.4], [-17, 17, 17, 18, 1.5], [-16, -17, 16, -18, 1.9]]) parts.push({ g: strand([x, y0, 0], [x1, y1, 0], r, 2), glow: 1 })
  for (const [l, h, z] of [[-92, 26, -8], [-92, -30, 14], [92, 34, 6], [92, -22, -12]] as V3[]) parts.push({ g: strand([l - mid, h, z], [Math.sign(l) * 17, h > 0 ? 16 : -16, z * 0.2], 2.2, 5), glow: 1 })
  return place(toon(scene, uniforms, parts, 3), c0.s, mid, y)
}
/** balon udara wisata setinggi enam lantai, talinya masih terikat di jalan. Damar memanjat talinya dan menyambungkannya ke gedung */
export function balloon(scene: THREE.Scene, uniforms: Uniforms, c0: Slab) {
  const r = 16.5, mid = c0.b - r, y = c0.y1 - r * 1.1, foot = y - r * 1.1 - 11, parts: Part[] = []
  for (let i = 0; i < 12; i++) parts.push({ g: new THREE.SphereGeometry(r, 3, 14, (i / 12) * Math.PI * 2, Math.PI / 6).scale(1, 1.1, 1), color: i % 2 ? '#d94a3a' : '#f0e2d0' })
  parts.push({ g: new THREE.CylinderGeometry(r * 0.5, 2.6, 7, 10), color: '#93303f', at: [0, -r * 1.02, 0] }, { g: box(5, 4, 5), color: '#93735a', at: [0, foot - y + 2, 0] }, { g: box(5.6, 0.8, 5.6), color: '#c29a68', at: [0, foot - y + 4, 0] })
  for (const [x, z] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) parts.push({ g: box(0.4, 9, 0.4), color: '#37364f', at: [x, foot - y + 8, z] })
  parts.push({ g: new THREE.IcosahedronGeometry(1, 2).scale(r * 0.7, r * 0.42, r * 0.7), glow: 1, at: [0, -r * 0.86, 0] }, { g: strand([0, -(y - damarAt(c0.s)) + 4, 0], [0, foot - y, 0], 2.2, 0), glow: 1 })
  // jala damar dari balon ke gedung di sisi itu
  const wall = -90 - mid; for (const [h, e, z, q] of [[22, 9, 2, 1.8], [6, 1, -3, 2.4], [-14, -10, 3, 2], [-26, -16, 0, 1.6]]) parts.push({ g: strand([wall, h, z], [-r * 0.85, e, z * 0.5], q, 4), glow: 1 })
  for (const x of [0.25, 0.5, 0.75]) parts.push({ g: strand([wall * x, 17 - x * 4, 0], [wall * x + 4, -22 + x * 4, 0], 1.2, 0), glow: 1 })
  return place(toon(scene, uniforms, parts, 3), c0.s, mid, y)
}
/** derek menara di samping gedung yang sedang dibangun. Lengan 94 m, rangka 4 m, muatan panel beton: ukuran derek sungguhan terhadap jet ini */
export function crane(scene: THREE.Scene, uniforms: Uniforms, arm: Slab, load: Slab) {
  const out = arm.b > 50 ? 1 : -1, top = (arm.y0 + arm.y1) / 2, tip = out > 0 ? arm.a : arm.b, hook = (load.a + load.b) / 2, mast = out * 90, w = load.b - load.a, parts: Part[] = [], Y = '#ffc940', D = '#f0a83a', G = '#55536d', C = '#a59cae'
  const beam = (a: V3, b: V3, k: number, color: string) => { const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), d = q.clone().sub(p), g = new THREE.BoxGeometry(k, d.length(), k); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); g.translate(...p.add(q).multiplyScalar(0.5).toArray() as V3); parts.push({ g, color }) }
  // tiang rangka
  for (const [x, z] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) beam([mast + x, LAND - 4, z], [mast + x, top + 3, z], 1.3, Y)
  for (let y = LAND, i = 0; y < top - 5; y += 7, i++) for (const z of [-2, 2]) beam([mast - 2, y + (i % 2 ? 7 : 0), z], [mast + 2, y + (i % 2 ? 0 : 7), z], 0.85, D)
  // lengan ke arah jalan, lengan penyeimbang, dan kabel penahannya
  for (const [dy, z] of [[-2, -1.6], [-2, 1.6], [2, 0]]) beam([mast + out * 28, top + dy, z], [tip, top + dy, z], 1.3, Y)
  for (let x = 0, i = 0; x < 94; x += 6, i++) for (const z of [-1.6, 1.6]) beam([mast - out * x, top + (i % 2 ? 2 : -2), i % 2 ? 0 : z], [mast - out * (x + 6), top + (i % 2 ? -2 : 2), i % 2 ? z : 0], 0.85, D)
  parts.push({ g: box(7, 8, 6), color: G, at: [mast + out * 25, top - 4, 0] }, { g: box(5, 5, 4.4), color: '#e6dcd8', at: [mast - out * 4.5, top - 3.6, 2.6] }, { g: box(3, 2.6, 0.3), color: '#2f3f68', at: [mast - out * 5, top - 3.2, 4.9] })
  beam([mast, top, 0], [mast, top + 17, 0], 1.4, Y); beam([mast, top + 17, 0], [mast - out * 60, top + 2, 0], 0.6, G); beam([mast, top + 17, 0], [mast + out * 25, top + 2, 0], 0.6, G)
  // kereta, kabel, dan tumpukan panel beton yang tergantung di tengah angkatan; damar menjalar di kabelnya kalau sudah sampai di sana
  parts.push({ g: box(5, 2, 4.4), color: G, at: [hook, top - 3.4, 0] }); for (const x of [-1, 1]) beam([hook + x, top - 4, 0], [hook + x, load.y0 + 27, 0], 0.7, '#37364f')
  for (const x of [-0.45, 0.45]) beam([hook, load.y0 + 27, 0], [hook + x * w, load.y0 + 17, 0], 0.5, '#37364f')
  for (let i = 0; i < 4; i++) parts.push({ g: box(w - (i % 2) * 2, 3.4, 11), color: i % 2 ? '#8f8698' : C, at: [hook, load.y0 + 3 + i * 4, 0] })
  // lampu peringatan di ujung dan sepanjang lengan
  for (const x of [0, 32, 64, 94]) parts.push({ g: box(2, 2, 2), color: '#ff4a32', glow: 2, at: [mast - out * x, top + (x ? 3.4 : 18), 0] })
  if (arm.s > S.fall) parts.push({ g: strand([hook, load.y0 + 16, 0], [hook, top - 5, 0], 1.3, 0), glow: 1 }, { g: new THREE.IcosahedronGeometry(1, 2).scale(w * 0.4, 3.4, 5), glow: 1, at: [hook, load.y0 + 17, 0] })
  // gedung yang belum jadi: lantai dan kolom tanpa dinding
  const bx = out * 122; for (let y = LAND + 12, i = 0; y < top - 14; y += 12, i++) { parts.push({ g: box(48, 1.6, 46), color: C, at: [bx, y, 0] }); for (const x of [-21, 0, 21]) for (const z of [-20, 0, 20]) parts.push({ g: box(3, 11, 3), color: '#7a7088', at: [bx + x, y - 6, z] }) }
  return place(toon(scene, uniforms, parts, 3), arm.s, 0, 0)
}

/** balkon lantai dua belas: pintu yang masih menyala, jemuran, dan pot. Asal koordinat: lantai balkon di muka dinding, x = ke arah jalan */
const FLOOR = BALCONY + 2.2, FACE = -111
export const HOME = { s: 8899, lat: FACE }
export function balcony(scene: THREE.Scene, uniforms: Uniforms) {
  const p: Part[] = [{ g: box(14, 1.4, 26), color: '#8f8ca4', at: [6, -0.8, 0] }, { g: box(1, 9.4, 6), color: '#ffc95e', glow: 2, at: [0.2, 4.7, -3] }, { g: box(1.4, 10.4, 0.8), color: '#e6e0e4', at: [0.4, 5, -6.4] }, { g: box(1.4, 10.4, 0.8), color: '#e6e0e4', at: [0.4, 5, 0.4] }, { g: box(1.4, 0.9, 7.6), color: '#e6e0e4', at: [0.4, 10.3, -3] }, { g: box(0.8, 5, 5), color: '#ffe0a0', glow: 2, at: [0.2, 6.4, 7] }, { g: box(13, 0.9, 27), color: '#4a8fd6', at: [5.6, 13.4, 0] }]
  for (let i = 0; i <= 13; i++) p.push({ g: box(0.35, 3.6, 0.35), color: '#e6e0e4', at: [12.6, 1.8, -12.6 + i * 1.94] })
  for (const z of [-12.6, 12.6]) for (let i = 0; i < 6; i++) p.push({ g: box(0.35, 3.6, 0.35), color: '#e6e0e4', at: [1.5 + i * 2.1, 1.8, z] })
  p.push({ g: box(0.7, 0.6, 26), color: '#ffffff', at: [12.6, 3.7, 0] }, { g: box(12, 0.6, 0.7), color: '#ffffff', at: [6.6, 3.7, -12.6] }, { g: box(12, 0.6, 0.7), color: '#ffffff', at: [6.6, 3.7, 12.6] })
  for (const [x, z] of [[2, -11], [2, -8.4], [10.8, 11]]) p.push({ g: new THREE.CylinderGeometry(1, 0.7, 1.8, 7), color: '#b9683f', at: [x, 0.8, z] }, { g: new THREE.IcosahedronGeometry(1.5, 0), color: '#c93f3a', at: [x, 2.7, z] })
  // jemuran
  p.push({ g: box(0.15, 0.15, 11), color: '#37364f', at: [4, 9.4, 7] }); for (const [z, w, k] of [[3.4, 2.4, '#f2c230'], [6.4, 2, '#e6dcd8'], [9.2, 2.8, '#5fb4d8']] as [number, number, string][]) p.push({ g: box(0.25, 3.6, w), color: k, at: [4, 7.5, z] })
  return place(toon(scene, uniforms, p, 3), HOME.s, HOME.lat, FLOOR)
}

/** ibu Gilang: kebaya rumah, kain batik, sanggul, handuk dapur di bahu. Melambai, lalu tangannya berhenti di udara */
export function mother(scene: THREE.Scene, uniforms: Uniforms) {
  const root = new THREE.Group(), skin = '#b9785a', hair = '#2b2743', body: Part[] = [
    { g: new THREE.CylinderGeometry(0.62, 0.78, 1.9, 9), color: '#7a4632', at: [0, 0.95, 0] }, { g: new THREE.CylinderGeometry(0.66, 0.66, 0.22, 9), color: '#e2b883', at: [0, 0.6, 0] }, { g: new THREE.CylinderGeometry(0.72, 0.72, 0.18, 9), color: '#e2b883', at: [0, 0.2, 0] },
    { g: new THREE.CylinderGeometry(0.5, 0.64, 1.35, 9), color: '#cf6a7c', at: [0, 2.5, 0] }, { g: new THREE.SphereGeometry(0.56, 10, 6), color: '#cf6a7c', at: [0, 3.1, 0] }, { g: new THREE.CylinderGeometry(0.2, 0.22, 0.4, 7), color: skin, at: [0, 3.6, 0] },
    { g: new THREE.CylinderGeometry(0.17, 0.15, 1.5, 6), color: '#cf6a7c', at: [-0.42, 2.62, -0.62], turn: [0.75, 0, 0] }, { g: new THREE.SphereGeometry(0.19, 6, 5), color: skin, at: [-0.42, 2.0, -1.2] },
    { g: box(0.5, 0.14, 0.62), color: '#fff6e6', at: [-0.5, 3.5, 0] }, { g: box(0.46, 1.5, 0.12), color: '#fff6e6', at: [-0.52, 2.8, -0.58] }, { g: box(0.46, 1.2, 0.12), color: '#fff6e6', at: [-0.52, 2.95, 0.58] }, { g: box(0.48, 0.16, 0.14), color: '#e0523a', at: [-0.52, 2.2, -0.59] },
  ], head: Part[] = [{ g: new THREE.SphereGeometry(0.47, 12, 9), color: skin }, { g: new THREE.SphereGeometry(0.52, 12, 9, 0, Math.PI * 2, 0, Math.PI * 0.56).rotateX(0.62), color: hair, at: [0, 0.04, 0.05] }, { g: new THREE.SphereGeometry(0.3, 8, 6), color: hair, at: [0, 0.05, 0.56] }], limb: Part[] = [{ g: new THREE.CylinderGeometry(0.15, 0.19, 1.15, 6), color: '#cf6a7c', at: [0, 0.55, 0] }, { g: new THREE.CylinderGeometry(0.12, 0.14, 0.85, 6), color: skin, at: [0.06, 1.5, 0] }, { g: box(0.32, 0.46, 0.13), color: skin, at: [0.1, 2.12, 0] }]
  toon(root, uniforms, body, 3); const h = new THREE.Group(), arm = new THREE.Group(); toon(h, uniforms, head, 3); toon(arm, uniforms, limb, 3); h.position.set(0, 4.05, 0); arm.position.set(0.52, 3.15, 0); root.add(h, arm); root.scale.setScalar(1.35); scene.add(root)
  const p = at(HOME.s - 2, HOME.lat + 10.4); root.position.set(p.x, FLOOR, p.z); let wave = 0
  return { root, set(on: boolean, t: number, shut: number, dt: number) {
    root.visible = on; if (!on) return
    // menengok ke arah datangnya jet, lalu mengikutinya; melambai mulai detik 6,5 dan berhenti begitu damar menutup
    const look = Math.min(1, Math.max(0, (t - 12) / 4)); root.rotation.y = p.yaw + Math.PI - 0.5 + look * -0.75; h.rotation.x = 0.28; const raise = Math.min(1, Math.max(0, (t - 6.3) / 0.9)); if (shut < 0.35) wave += dt * 2.9 * 6.2
    arm.rotation.z = -0.25 - (1 - raise) * 2.5 + raise * 0.34 * Math.sin(wave)
  } }
}

/** untaian damar yang menahan jet Gilang: dari dinding, balkon, dan permukaan di bawahnya */
export function holder(scene: THREE.Scene, uniforms: Uniforms) {
  const y = BALCONY + 7, parts: Part[] = [], add = (a: V3, b: V3, r: number, sag = 3) => parts.push({ g: strand(a, b, r, sag), glow: 1, grow: true })
  add([-24, -4, -20], [-6, 0, -9], 2); add([-27, -8, -4], [-6, -2, 0], 3.2); add([-14, -5, 12], [-4, -1, 5], 1.8); add([-4, -44, -6], [-1, -3, -3], 6.5, 0); add([8, -44, 10], [3, -3, 6], 4.6, 0); add([-10, -44, 12], [-3, -3, 4], 4.2, 0)
  const m = toon(scene, uniforms, parts, 3); place(m, HANG.s, HANG.lat, y); m.visible = false
  return (on: boolean, k: number) => { m.visible = on; m.grow.value = k }
}
