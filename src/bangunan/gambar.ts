// Blueprint bangunan dan objek dunia + penggambarannya. Ukuran dalam meter, depan menghadap -Z, tanah di y = 0.
// Semua objek satu jenis digambar sekali jalan (instancing); yang jauh tidak diproses sama sekali.
import * as THREE from 'three'
import { COMMON, FRAG, HOT_AMBER, c, hot, type Uniforms } from '../glsl'
import { KINDS, type Kind, type Places } from './letak'
import { Builder, box, join, plate, prism, solid, tube, type V } from '../shape'
import { HAZE, WORLD } from '../world'

/** 1 meter = 1,75 satuan dunia, sama dengan jet */
const SCALE = 1.75

enum M { Wall, Window, Roof, Stone, Red, Metal, Lamp, Wood, Blade, Hull, Hitam, Kaca }
export interface Prop { id: Kind; name: string; role: string; /** jarak pandang dalam satuan dunia */ far: number; build: (b: Builder) => void }
/** poros baling-baling kincir */
const HUB = 36, BASE = -4 // pondasi masuk ke tanah supaya aman di lereng

/** rumah: dinding + atap pelana dengan tritisan. ridge = arah bubungan sepanjang x */
function gable(b: Builder, x: number, z: number, w: number, d: number, y0: number, h: number, rise: number, eave: number) {
  const g = (X: number): V[] => [[X, y0 + h, z - d / 2], [X, y0 + h + rise, z], [X, y0 + h, z + d / 2]]
  join(b, g(x - w / 2), g(x + w / 2), M.Wall)
  const k = rise / (d / 2), W = w / 2 + eave, t = 0.45
  for (const s of [-1, 1]) {
    const lo = y0 + h - eave * k, q = (X: number): V[] => [[X, lo, z + s * (d / 2 + eave)], [X, lo + t, z + s * (d / 2 + eave)], [X, y0 + h + rise + t, z], [X, y0 + h + rise, z]]
    join(b, q(x - W), q(x + W), M.Roof)
  }
}

export const PROPS: Prop[] = [
  { id: 'rumah', name: 'Rumah', role: 'Permukiman pesisir, atap pelana', far: 3000, build(b) {
    box(b, 0, BASE, 0, 11.6, 0.7 - BASE, 8.6, M.Stone); box(b, 0, 0.7, 0, 11, 4, 8, M.Window); gable(b, 0, 0, 11, 8, 0.7, 4, 3.4, 0.9)
    box(b, 2.4, 0.7, -5, 4.4, 2.9, 2.4, M.Wood); solid(b, [[[0, 3.6, -6.6], [4.8, 3.6, -6.6], [4.8, 4.5, -4], [0, 4.5, -4]], [[0, 3.6, -4], [4.8, 3.6, -4], [4.8, 3.6, -6.6], [0, 3.6, -6.6]], [[0, 3.6, -6.6], [0, 4.5, -4], [0, 3.6, -4]], [[4.8, 3.6, -6.6], [4.8, 3.6, -4], [4.8, 4.5, -4]], [[0, 3.6, -4], [0, 4.5, -4], [4.8, 4.5, -4], [4.8, 3.6, -4]]], M.Roof)
    box(b, -3.4, 5.5, 1.6, 1.1, 3.4, 1.1, M.Stone)
  } },
  { id: 'gedung', name: 'Gedung', role: 'Blok kota bertingkat, tangki air di atap', far: 4600, build(b) {
    box(b, 0, BASE, 0, 19, 4.4 - BASE, 16, M.Stone); box(b, -1.5, 4.4, 0.5, 14, 25.6, 12, M.Window); box(b, 7, 4.4, 1, 4, 16, 9, M.Window)
    box(b, -1.5, 30, 0.5, 15, 1, 13, M.Stone); box(b, 7, 20.4, 1, 4.6, 0.8, 9.8, M.Stone); box(b, -4.6, 31, 2.6, 5, 3, 5, M.Wall); box(b, 0, 4.4, -7.4, 8, 0.6, 3, M.Roof)
    tube(b, 2.4, -1.6, 31, 34.2, 1.7, 1.7, M.Metal); tube(b, 2.4, -1.6, 34.2, 35.2, 1.9, 0.2, M.Roof); tube(b, -4.6, 2.6, 34, 41, 0.18, 0.12, M.Red, 4)
  } },
  { id: 'gudang', name: 'Gudang', role: 'Atap lengkung, pintu geser lebar', far: 3400, build(b) {
    const arc = (r: number, n = 8) => Array.from({ length: n + 1 }, (_, i): [number, number] => { const a = (i / n) * Math.PI; return [Math.cos(a) * r, 4 + Math.sin(a) * r * 0.72] })
    box(b, 0, BASE, 0, 17, 0.4 - BASE, 25, M.Stone); prism(b, [...arc(7.6), [-7.6, 0.4], [7.6, 0.4]], -11.6, 11.6, M.Wall)
    // atap berlapis di atas dinding, dipotong tiga supaya rusuknya terbaca
    for (const z of [-12, -3.9, 4.2]) for (let i = 0; i < 8; i++) { const p = arc(7.6), q = arc(8.3); solid(b, [[[...p[i], z], [...p[i + 1], z], [...q[i + 1], z], [...q[i], z]], [[...p[i], z + 7.8], [...p[i + 1], z + 7.8], [...q[i + 1], z + 7.8], [...q[i], z + 7.8]], [[...p[i], z], [...p[i], z + 7.8], [...q[i], z + 7.8], [...q[i], z]], [[...p[i + 1], z], [...p[i + 1], z + 7.8], [...q[i + 1], z + 7.8], [...q[i + 1], z]], [[...q[i], z], [...q[i + 1], z], [...q[i + 1], z + 7.8], [...q[i], z + 7.8]], [[...p[i], z], [...p[i + 1], z], [...p[i + 1], z + 7.8], [...p[i], z + 7.8]]], M.Roof) }
    for (const s of [-1, 1]) box(b, s * 2.4, 0.4, -11.8, 4.5, 5.6, 0.6, M.Metal)
  } },
  { id: 'tangki', name: 'Menara air', role: 'Tangki di atas empat kaki baja', far: 3400, build(b) {
    for (const x of [-1, 1]) for (const z of [-1, 1]) join(b, ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([i, j]): V => [x * 4.4 + i * 0.35, BASE, z * 4.4 + j * 0.35]), ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([i, j]): V => [x * 2.7 + i * 0.3, 16, z * 2.7 + j * 0.3]), M.Metal)
    box(b, 0, 8, 0, 7.6, 0.4, 7.6, M.Metal); tube(b, 0, 0, 13.6, 16, 0.8, 4.3, M.Metal, 10); tube(b, 0, 0, 16, 21.4, 4.3, 4.3, M.Wall, 10); tube(b, 0, 0, 18, 19.4, 4.4, 4.4, M.Red, 10); tube(b, 0, 0, 21.4, 24, 4.7, 0.3, M.Roof, 10); tube(b, 0, 0, BASE, 14, 0.45, 0.45, M.Metal, 6)
  } },
  { id: 'mercusuar', name: 'Mercusuar', role: 'Penjaga tanjung, lampunya selalu menyala', far: 4600, build(b) {
    const r = (y: number) => 4 - (y / 27) * 1.7
    tube(b, 0, 0, BASE, 1.6, 6.4, 5.8, M.Stone, 10)
    for (let i = 0; i < 5; i++) { const a = 1.6 + i * 5.1; tube(b, 0, 0, a, a + 5.1, r(a), r(a + 5.1), i % 2 ? M.Red : M.Wall, 10) }
    tube(b, 0, 0, 27.1, 27.9, 3.7, 3.7, M.Metal, 10); tube(b, 0, 0, 27.9, 31.4, 1.7, 1.7, M.Lamp, 8); tube(b, 0, 0, 31.4, 34, 2.6, 0.2, M.Red, 10); tube(b, 0, 0, 34, 36, 0.12, 0.08, M.Metal, 4)
    box(b, 7.4, BASE, 1, 7, 3.6 - BASE, 6, M.Window); gable(b, 7.4, 1, 7, 6, 0.6, 3, 2.2, 0.6)
  } },
  { id: 'radar', name: 'Pos radar', role: 'Kubah di puncak gunung', far: 5200, build(b) {
    box(b, 0, BASE * 2, 0, 24, 1 - BASE * 2, 15, M.Stone); tube(b, -4.6, 0, 1, 6, 5.6, 5.2, M.Window, 10)
    const R = 6.4, ring = (a: number) => [6 + 3.4 + Math.sin(a) * R, Math.cos(a) * R] as const
    for (let i = 0; i < 5; i++) { const [y0, r0] = ring(-0.56 + i * 0.42), [y1, r1] = ring(-0.56 + (i + 1) * 0.42); tube(b, -4.6, 0, y0, y1, r0, Math.max(0.1, r1), M.Wall, 10) }
    box(b, 6.6, 1, 2.4, 8, 4, 8, M.Window); box(b, 6.6, 5, 2.4, 8.8, 0.7, 8.8, M.Roof); tube(b, 7.6, -4.6, 1, 21, 0.8, 0.25, M.Red, 4); tube(b, 7.6, -4.6, 14, 14.5, 1.7, 1.7, M.Metal, 6); tube(b, 7.6, -4.6, 21, 21.9, 0.5, 0.5, M.Lamp, 6)
  } },
  { id: 'kincir', name: 'Kincir angin', role: 'Berbaris di punggung bukit, berputar pelan', far: 5200, build(b) {
    tube(b, 0, 0, BASE, 0.8, 3, 2.6, M.Stone); tube(b, 0, 0, 0.8, HUB - 0.8, 1.5, 0.85, M.Wall); box(b, 0, HUB - 1.1, 0.9, 2.2, 2.3, 5.4, M.Wall)
    join(b, [0, 1, 2, 3, 4, 5].map((i): V => [Math.cos(i * 1.047) * 1, HUB + Math.sin(i * 1.047) * 1, -1.8]), [0, 1, 2, 3, 4, 5].map((i): V => [Math.cos(i * 1.047) * 0.4, HUB + Math.sin(i * 1.047) * 0.4, -3.1]), M.Blade)
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2, at = (u: number, v: number): V => [Math.sin(a) * u + Math.cos(a) * v, HUB + Math.cos(a) * u - Math.sin(a) * v, -2.4]
      plate(b, at(0.6, -0.5), at(0.6, 0.9), at(15.5, -0.15), at(15.5, 0.35), [0, 0, 1], 0.3, 0.08, M.Blade)
    }
  } },
  { id: 'kapal', name: 'Kapal nelayan', role: 'Berlabuh di teluk, mengangguk oleh ombak', far: 3000, build(b) {
    const deck: V[] = [[0, 2.9, -9], [2.3, 2.1, -5], [2.6, 1.8, 0], [2.2, 2, 7], [-2.2, 2, 7], [-2.6, 1.8, 0], [-2.3, 2.1, -5]], keel: V[] = [[0, -1.6, -6.6], [1.2, -1.6, -4], [1.6, -1.6, 0], [1.4, -1.6, 6.4], [-1.4, -1.6, 6.4], [-1.6, -1.6, 0], [-1.2, -1.6, -4]]
    join(b, keel, deck, M.Hull); box(b, 0, 1.7, 3.4, 3.2, 3, 4, M.Window); box(b, 0, 4.7, 3.2, 3.8, 0.4, 4.8, M.Red); box(b, 0, 1.8, -2.4, 2.4, 0.9, 2.4, M.Wood)
    tube(b, 0, 0.6, 1.8, 10, 0.16, 0.1, M.Wood, 4); plate(b, [0, 3.4, 0.4], [0, 9.6, 0.5], [0, 3.6, -4.6], [0, 4, -4.6], [1, 0, 0], 0.08, 0.06, M.Wall)
  } },
  { id: 'hanggar', name: 'Hanggar', role: 'Hanggar akademi, pintunya terbuka', far: 5200, build(b) {
    const W = 36, D = 25, H = 9.5
    box(b, 0, BASE, 0, W + 2, 0.5 - BASE, D + 2, M.Stone)
    for (const s of [-1, 1]) { box(b, s * (W / 2 - 0.5), 0.5, 0, 1, H, D, M.Window); box(b, s * (W / 2 - 3), 0.5, -D / 2 + 0.5, 6, H, 1, M.Wall); box(b, s * 11.6, 0.5, -D / 2 - 0.5, 6.4, 7.6, 0.5, M.Metal) }
    box(b, 0, 0.5, D / 2 - 0.5, W, H, 1, M.Wall); box(b, 0, 8.4, -D / 2 + 0.5, W - 12, 1.6, 1, M.Red); box(b, 0, 0.5, 2, W - 3, H - 0.6, D - 6, M.Hitam)
    // atap pelana landai dengan rusuk dan cerobong udara di bubungan
    const rise = 5.6, e = 1.6, k = rise / (W / 2)
    for (const z of [-D / 2, D / 2 - 1]) solid(b, [[[-W / 2, H + 0.5, z], [W / 2, H + 0.5, z], [0, H + 0.5 + rise, z]], [[-W / 2, H + 0.5, z + 1], [W / 2, H + 0.5, z + 1], [0, H + 0.5 + rise, z + 1]], [[-W / 2, H + 0.5, z], [W / 2, H + 0.5, z], [W / 2, H + 0.5, z + 1], [-W / 2, H + 0.5, z + 1]], [[-W / 2, H + 0.5, z], [0, H + 0.5 + rise, z], [0, H + 0.5 + rise, z + 1], [-W / 2, H + 0.5, z + 1]], [[W / 2, H + 0.5, z], [0, H + 0.5 + rise, z], [0, H + 0.5 + rise, z + 1], [W / 2, H + 0.5, z + 1]]], M.Wall)
    const roof = (z0: number, z1: number, up: number, m: M) => { for (const s of [-1, 1]) { const q = (z: number): V[] => [[s * (W / 2 + e), H + 0.5 - e * k + up, z], [s * (W / 2 + e), H + 1 - e * k + up, z], [0, H + 1 + rise + up, z], [0, H + 0.5 + rise + up, z]]; join(b, q(z0), q(z1), m) } }
    roof(-D / 2 - 1.4, D / 2 + 1.4, 0, M.Roof); for (let i = 0; i < 5; i++) { const z = -D / 2 - 0.6 + i * 6.3; roof(z - 0.25, z + 0.25, 0.35, M.Stone) }
    for (const z of [-7, 0, 7]) { box(b, 0, H + rise, z, 2, 2.2, 2.6, M.Metal); box(b, 0, H + rise + 2.2, z, 2.6, 0.5, 3.2, M.Roof) }
    box(b, W / 2 + 4, BASE, 5, 8, 5.4 - BASE, 11, M.Window); box(b, W / 2 + 4, 5.4, 5, 9, 0.7, 12, M.Roof) // bengkel samping
  } },
  { id: 'menara', name: 'Menara akademi', role: 'Menara pengawas lapangan terbang', far: 5200, build(b) {
    box(b, 0, BASE, 0, 15, 4.6 - BASE, 13, M.Window); box(b, 0, 4.6, 0, 16, 0.7, 14, M.Roof)
    tube(b, 0, 0, 5.3, 23, 4.3, 3.5, M.Wall, 8); for (let i = 0; i < 3; i++) box(b, 0, 8 + i * 5, -3.75, 1.3, 2.6, 0.6, M.Hitam)
    tube(b, 0, 0, 21, 23.6, 3.6, 6.8, M.Stone, 8); tube(b, 0, 0, 23.6, 24.2, 7.6, 7.6, M.Stone, 8)
    for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * Math.PI * 2; tube(b, Math.cos(a) * 7.3, Math.sin(a) * 7.3, 24.2, 25.6, 0.12, 0.12, M.Red, 4) } // pagar balkon
    tube(b, 0, 0, 24.2, 28.6, 5.3, 6.5, M.Kaca, 8); tube(b, 0, 0, 28.6, 29.5, 7.4, 7.4, M.Red, 8); tube(b, 0, 0, 29.5, 31, 6.6, 1.6, M.Red, 8)
    tube(b, 0, 0, 31, 40, 0.3, 0.14, M.Metal, 4); tube(b, 0, 0, 40, 40.8, 0.45, 0.45, M.Lamp, 6); box(b, 2.6, 30.4, 0, 0.4, 2, 0.4, M.Metal); box(b, 2.6, 32.2, 0, 3.4, 1.2, 0.5, M.Metal)
  } },
]

const cache = new Map<string, THREE.BufferGeometry>()
export function propGeometry(p: Prop) {
  let g = cache.get(p.id)
  if (!g) { const b = new Builder(); p.build(b); cache.set(p.id, g = b.geometry()) }
  return g
}

const INST = /* glsl */ `
#ifdef MANY
in vec4 aP; in vec2 aV; // letak + arah, ukuran + acak
#else
const vec2 aV = vec2(1.0, 0.1);
#endif
in float aMat;
vec3 spin(vec3 v, float y0){ // baling-baling
  if (aMat != ${M.Blade}.0) return v;
  float a = uTime * 1.1 + aV.y * 6.3, s = sin(a), k = cos(a); v.y -= y0;
  return vec3(v.x * k - v.y * s, v.x * s + v.y * k + y0, v.z);
}
vec3 place(vec3 v, bool dir){
  v = spin(v, dir ? 0.0 : ${HUB}.0);
#ifdef MANY
  float s = sin(aP.w), k = cos(aP.w);
  v = vec3(k * v.x + s * v.z, v.y, k * v.z - s * v.x);
  if (dir) return v;
  v *= aV.x * ${SCALE.toFixed(2)};
  if (aP.y == 0.0) v.y += sin(uTime * 1.3 + aV.y * 40.0) * 0.6; // kapal
  return v + aP.xyz;
#else
  return dir ? mat3(modelMatrix) * v : (modelMatrix * vec4(v, 1.0)).xyz;
#endif
}`

/** many = ribuan salinan di dunia (kena kabut dan bayangan awan); tidak = satu contoh di hangar */
export const propMaterial = (uniforms: Uniforms & Record<string, THREE.IUniform>, many: boolean) => new THREE.ShaderMaterial({
  glslVersion: THREE.GLSL3, uniforms, defines: many ? { MANY: 1 } : {},
  vertexShader: COMMON + INST + /* glsl */ `
  out vec3 op, on, n, wp; flat out float m, seed, sun;
  void main(){
    op = position; on = normal; m = aMat; seed = aV.y; wp = place(position, false); n = place(normal, true); sun = 1.0;
#ifdef MANY
    if (aP.y > 0.0) sun = textureLod(uInfo, mapUV(aP.xz), 0.0).a;
    sun = min(sun, 1.0 - 0.7 * cloudShade(aP.xz));
#endif
    gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
  }`,
  fragmentShader: COMMON + FRAG + HOT_AMBER + /* glsl */ `
  uniform float uLit, uWrap; // lampu menyala, dan damar yang merambat 0..1
  in vec3 op, on, n, wp; flat in float m, seed, sun; out vec4 o;
  void main(){
    vec3 N = normalize(n), col;
    float t = (dot(N, L) * 0.6 * sun + 0.3 + 0.1 * sun + 0.18 * N.y) * 3.0;
    vec3 wall = seed < 0.6 ? ramp(${c('#6d5f7e')}, ${c('#b39aa2')}, ${c('#ecd9c3')}, ${c('#fff4de')}, t) : ramp(${c('#6a5470')}, ${c('#b08a7c')}, ${c('#e6bf93')}, ${c('#fbe2b4')}, t);
    if (m < 0.5) col = wall;
    else if (m < 1.5) { // dinding berjendela; dari jauh cukup rata-ratanya
      col = wall;
      vec2 q = vec2(abs(on.x) > abs(on.z) ? op.z : op.x, op.y - 0.7) / vec2(2.7, 3.2), f = fract(q); vec2 w = fwidth(q);
      if (abs(on.y) < 0.5) {
        bool lit = fract(sin(dot(floor(q), vec2(12.9, 78.2)) + seed * 91.0 + on.x * 5.0) * 4375.5) < 0.3 * uLit;
        if (max(w.x, w.y) > 0.6) { if (bayer() < 0.28) col = ${c('#6b6688')}; }
        else if (f.x > 0.24 && f.x < 0.76 && f.y > 0.3 && f.y < 0.78) col = lit ? ${hot('#ffd766')} : N.x + N.z < -0.4 ? ${c('#7c9cc0')} : ${c('#3d3f62')};
      }
    }
    else if (m < 2.5) { // warna atap per bangunan; genteng sejajar bubungan
      t += step(0.5, fract(op.y * 1.15)) * 0.35 * step(fwidth(op.y * 1.15), 0.5);
      col = abs(seed - 0.71) < 0.002 ? ramp(${c('#3d2a3c')}, ${c('#6a4540')}, ${c('#9a6a4c')}, ${c('#c8986a')}, t) : seed < 0.4 ? ramp(${c('#2f3358')}, ${c('#46527c')}, ${c('#6c7fa6')}, ${c('#9db1c8')}, t) : seed < 0.72 ? ramp(${c('#4e2740')}, ${c('#8a3a41')}, ${c('#c25a45')}, ${c('#e98a5c')}, t) : ramp(${c('#234258')}, ${c('#2f6a72')}, ${c('#569c92')}, ${c('#93c9ae')}, t);
    }
    else if (m < 3.5) col = ramp(${c('#48435f')}, ${c('#6d6680')}, ${c('#9d93a5')}, ${c('#cfc3c4')}, t);
    else if (m < 4.5) col = ramp(${c('#5c1f3c')}, ${c('#8f2540')}, ${c('#d83a2c')}, ${c('#ff6a45')}, t + 0.2);
    else if (m < 5.5) col = ramp(${c('#34334d')}, ${c('#55536d')}, ${c('#8a87a0')}, ${c('#bdb9c8')}, t);
    else if (m < 6.5) col = uLit < 0.5 ? ${c('#6a6478')} : fract(uTime * 0.4 + seed) < 0.5 ? ${hot('#fff8d2')} : ${hot('#ffcf5a')};
    else if (m < 7.5) col = ramp(${c('#40294a')}, ${c('#6e4350')}, ${c('#a86d55')}, ${c('#d6a072')}, t);
    else if (m < 8.5) col = ramp(${c('#8a7f9c')}, ${c('#c3b7c4')}, ${c('#f1e8e6')}, ${c('#ffffff')}, t);
    else if (m > 9.5) col = m < 10.5 ? ramp(${c('#1f1a33')}, ${c('#2b2743')}, ${c('#37334c')}, ${c('#4c465e')}, t) : N.x + N.z < -0.3 ? ${c('#a9d3cf')} : ramp(${c('#27506e')}, ${c('#327d8f')}, ${c('#4f8a98')}, ${c('#9fd0cb')}, t);
    else col = op.y > 1.35 ? ramp(${c('#8a7f9c')}, ${c('#c3b7c4')}, ${c('#f1e8e6')}, ${c('#ffffff')}, t) : seed < 0.5 ? ramp(${c('#1d2850')}, ${c('#2c4480')}, ${c('#3f76b0')}, ${c('#7fb4d6')}, t) : ramp(${c('#4e2740')}, ${c('#8f2540')}, ${c('#d8502f')}, ${c('#ff8a4c')}, t);
    if (uWrap > 0.0) { float w = texture(uBrush, vec2(op.x + op.y * 0.7, op.z) / 26.0).g * 0.75 + 0.25 * texture(uBrush, op.zy / 9.7).b, e = uWrap * 1.15 - w; if (e > 0.0) col = e < 0.025 ? ${hot('#fff0b8')} : amber(t + 0.4); }
#ifdef MANY
    if (m < 5.5 || m > 6.5 || uLit < 0.5) col = haze(col, wp, ${HAZE}.0);
#endif
    o = vec4(col, 1.0);
  }`,
})

const shadowMaterial = (uniforms: Uniforms) => new THREE.ShaderMaterial({
  glslVersion: THREE.GLSL3, uniforms, defines: { MANY: 1 }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
  // MIN: bayangan yang bertumpuk tidak menggelap dua kali
  blending: THREE.CustomBlending, blendEquation: THREE.MinEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
  polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8,
  vertexShader: COMMON + INST + /* glsl */ `
  out vec3 wp;
  void main(){
    vec3 w = place(position, false); vec2 p = w.xz - L.xz / L.y * max(0.0, w.y - aP.y);
    wp = vec3(p.x, max(hAt(p), 0.0) + 1.2, p.y); gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
  }`,
  fragmentShader: COMMON + FRAG + /* glsl */ `in vec3 wp; out vec4 o; void main(){
    if (bayer() < smoothstep(800.0, 1200.0, length(wp - uCam))) discard;
    o = vec4(wp.y < 1.3 ? ${c('#18204a')} : ${c('#4a5069')}, 1.0); }`,
})

const SHADOW_FAR = 1200, REFRESH = 60
export function makeProps(scene: THREE.Scene, places: Places, uniforms: Uniforms, gelap = false) {
  const lit = { value: gelap ? 0 : 1 }, sMat = shadowMaterial(uniforms)
  const sets = KINDS.map(k => {
    const prop = PROPS.find(p => p.id === k)!, list = places[k], src = propGeometry(prop)
    const attr = (size: number) => new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1, list.length) * size), size).setUsage(THREE.DynamicDrawUsage)
    const P = attr(4), V = attr(2), wrap = { value: 0 }
    const geo = () => { const g = new THREE.InstancedBufferGeometry(); for (const n of ['position', 'normal', 'aMat']) g.setAttribute(n, src.getAttribute(n)); g.setAttribute('aP', P); g.setAttribute('aV', V); return g }
    const body = new THREE.Mesh(geo(), propMaterial({ ...uniforms, uLit: lit, uWrap: wrap }, true)), shade = new THREE.Mesh(geo(), sMat)
    body.frustumCulled = shade.frustumCulled = false; body.renderOrder = 0; shade.renderOrder = 3; scene.add(body, shade)
    return { prop, list, P, V, body, shade, wrap }
  })
  const last = new THREE.Vector3(1e9, 0, 0), near = (a: number, b: number) => a + Math.round((b - a) / WORLD) * WORLD
  const wrap = Object.fromEntries(sets.map(s => [s.prop.id, s.wrap])) as Record<Kind, { value: number }>
  return Object.assign((cam: THREE.Vector3) => {
    if (last.distanceTo(cam) < REFRESH) return
    last.copy(cam)
    for (const s of sets) {
      // yang dekat ditulis lebih dulu, jadi bayangan cukup menggambar n pertama
      let n = 0, close = 0
      for (const pass of [0, 1]) {
        for (const p of s.list) {
          const x = near(p.x, cam.x), z = near(p.z, cam.z), d = Math.hypot(x - cam.x, z - cam.z)
          if (d > s.prop.far || (d < SHADOW_FAR + REFRESH) !== (pass === 0)) continue
          s.P.setXYZW(n, x, p.y, z, p.yaw); s.V.setXY(n++, p.size, p.seed)
        }
        if (!pass) close = n
      }
      s.P.needsUpdate = s.V.needsUpdate = true
      ;(s.body.geometry as THREE.InstancedBufferGeometry).instanceCount = n; s.body.visible = n > 0
      ;(s.shade.geometry as THREE.InstancedBufferGeometry).instanceCount = close; s.shade.visible = close > 0
    }
  }, { /** damar yang merambat di tiap jenis bangunan */ wrap })
}
