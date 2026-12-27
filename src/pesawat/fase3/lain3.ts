// Misi 3.3 (Alap Mk II, kereta evakuasi, kapal pengungsi) dan 3.6 (Lumbung).
import * as THREE from 'three'
import { EKOR } from '../bentuk'
import { Builder, box, mix3, plate, ring, type V } from '../../shape'
import { licin, tabung, type Ruas } from '../../laguna/loft'
import { ATAS, B, SAMPING, SARANG, TOSKA, licinkan, misil, nada, roda, tempel, type Rancangan } from './alat'
import { antena, bilah, insang, kelopak, mata } from './teknologi'

// --- Alap Mk II: rancangan ulang menurut arah yang diminta pemilik game. Hidung panjang krem, kokpit jauh di depan, badan arang yang menyatu dengan sayap,
// dan siluet X dari depan: sayap serong ke atas, bidang belakang serong ke bawah. Yang menandainya sebagai Alap: dua mesin, dua sirip miring berujung amber, kanopi amber.
// Pelat toska di tepi sayap dan sirip adalah kulit bangkai 3.2 (STORY.md bagian 6): mati, tidak menyala, dan melentur mengikuti angin.
const ENGSEL_SAYAP: V = [3.75, 0.56, 0]
function sayap(b: Builder, s: number, lipat: number) {
  const di = (t: number): [V, V] => [[(2 + 5.3 * t) * s, 0.06 + 1.52 * t, -2.1 + 5.5 * t], [(2 + 5.3 * t) * s, 0.06 + 1.52 * t, 3.3 + 2.5 * t]], tebal = (t: number) => 0.34 - 0.26 * t, up: V = [-0.27 * s, 0.96, 0]
  const ruas = (q: Builder, t0: number, t1: number, m: number) => { const [a, c] = di(t0), [d, e] = di(t1); plate(q, a, c, d, e, up, tebal(t0), tebal(t1), m) }
  /** pelat kulit alien: sisik licin bertumpuk di tepi depan atau belakang, ujungnya terangkat */
  const pelat = (q: Builder, t0: number, t1: number, depan: boolean, naik: number) => { const [a0, c0] = di(t0), [a1, c1] = di(t1), p = depan ? a0 : c0, r = depan ? a1 : c1, d = depan ? -1 : 1; licinkan(q, licin([0, 0.3, 0.7, 1].map((t): Ruas => [p[0] + (r[0] - p[0]) * t, p[1] + (r[1] - p[1]) * t + naik * t * t, p[2] + (r[2] - p[2]) * t + d * (0.1 + 0.1 * Math.sin(t * Math.PI)), 0.34 * (1 - 0.72 * t * t) + 0.03, 0.09 * (1 - 0.6 * t) + 0.02]), 8), B.Toska) }
  ruas(b, 0, 0.33, B.Badan); pelat(b, 0.04, 0.36, true, 0.06)
  const q = new Builder(); ruas(q, 0.33, 0.94, B.Badan); ruas(q, 0.94, 1, B.Aksen); pelat(q, 0.36, 0.7, true, 0.09); pelat(q, 0.67, 1.03, true, 0.26); pelat(q, 0.72, 1.04, false, 0.2)
  { const [, c] = di(0.36), [, e] = di(0.7); bilah(q, c, e, 2, 0.42, B.Logam) } const [mx, my, mz] = [5.1 * s, 0.62, 0.9]; plate(q, [mx, 0.86, 1.6], [mx, 0.86, 3], [mx, my, 1.5], [mx, my, 2.9], SAMPING, 0.06, 0.06, B.Logam); misil(q, mx, my - 0.14, mz, 3)
  // engsel lipat: batang logam di garis sambungan, supaya muat di lift Meridian
  const [h0, h1] = di(0.33); licinkan(b, tabung([[h0[0], h0[1], h0[2] + 0.5], [h1[0], h1[1], h1[2] - 0.3]], 0.17, 6), B.Logam)
  const G = new THREE.Vector3(ENGSEL_SAYAP[0] * s, ENGSEL_SAYAP[1], 0), poros = new THREE.Vector3(0, 0, 1); tempel(b, q, new THREE.Matrix4().makeTranslation(G.x, G.y, G.z).multiply(new THREE.Matrix4().makeRotationAxis(poros, lipat * 1.32 * s)).multiply(new THREE.Matrix4().makeTranslation(-G.x, -G.y, -G.z)))
}
function alap2(parkir = false) {
  const b = new Builder(), N = 12
  b.loft([ring(0, -0.32, -12.6, 0.03, 0.03, N), ring(0, -0.26, -10.8, 0.3, 0.24, N, 0.85), ring(0, -0.14, -8.4, 0.62, 0.5, N, 0.8), ring(0, 0, -5.6, 0.95, 0.78, N, 0.75), ring(0, 0.05, -2, 1.3, 0.92, N, 0.75), ring(0, 0.05, 2, 1.45, 0.9, N, 0.75), ring(0, 0.05, 5.6, 1.3, 0.72, N, 0.8), ring(0, 0.05, 7.4, 0.55, 0.34, N)], B.Badan)
  // bahu pipih yang mengalir ke sayap tanpa sudut
  b.loft([ring(0, 0.02, -6.4, 0.85, 0.12, N), ring(0, 0.04, -4.2, 1.5, 0.28, N), ring(0, 0.06, -1.4, 2.35, 0.42, N), ring(0, 0.06, 1.6, 2.75, 0.44, N), ring(0, 0.04, 4.4, 2.3, 0.36, N), ring(0, 0, 6.6, 1.8, 0.24, N)], B.Badan)
  // kanopi panjang dan rendah, menyambung ke punggung
  b.loft([ring(0, 0.3, -9.1, 0.08, 0.05, 10), ring(0, 0.42, -8.2, 0.36, 0.28, 10), ring(0, 0.6, -6.8, 0.52, 0.5, 10), ring(0, 0.72, -5.2, 0.55, 0.54, 10), ring(0, 0.78, -3.4, 0.48, 0.44, 10), ring(0, 0.8, -2.5, 0.4, 0.34, 10)], B.Lampu); b.loft([ring(0, 0.8, -2.6, 0.5, 0.42, 10, 0.85), ring(0, 0.84, -0.6, 0.6, 0.4, 10, 0.85), ring(0, 0.78, 2.6, 0.5, 0.32, 10, 0.85), ring(0, 0.6, 6, 0.2, 0.16, 10)], B.Badan)
  insang(b, 0, 1.2, 0, 0.6, 1.6, 5); antena(b, 0, 1.1, 2.6, 0.45); mata(b, 0, -0.62, -8.6, 0.3); b.loft([ring(0, -0.33, -14, 0.025, 0.025, 5), ring(0, -0.33, -12.5, 0.045, 0.045, 5)], B.Logam)
  for (const s of [-1, 1]) {
    // mulut udara bersudut di bawah badan, bibir bawahnya mundur
    const M = (z: number, x0: number, x1: number, y0: number, y1: number, geser = 0): V[] => { const p: V[] = [[x0, y1, z], [x0, y0, z + geser], [x1 - 0.16, y0, z + geser], [x1, y0 + 0.22, z + geser * 0.7], [x1, y1, z]]; return s > 0 ? p : p.map(([x, y, q]): V => [-x, y, q]).reverse() }
    b.loft([M(-4.9, 0.38, 1.5, -1.12, -0.26, 0.9), M(-3, 0.34, 1.68, -1.2, -0.1), M(1.5, 0.24, 1.74, -1.08, 0), M(5, 0.2, 1.72, -0.86, 0.4), M(6.9, 0.22, 1.66, -0.8, 0.5)], B.Badan); b.loft([M(-4.94, 0.48, 1.4, -1.02, -0.34, 0.9), M(-4.6, 0.48, 1.4, -1.02, -0.34, 0.9)], B.Gelap); b.loft([M(-5.02, 0.36, 1.52, -1.15, -1.02, 0.92), M(-4.4, 0.36, 1.56, -1.17, -1.02, 0.5)], B.Aksen)
    kelopak(b, 0.94 * s, -0.14, 6.85, 0.72, 1.8, 10)
    // sayap kecil serong ke atas di belakang kokpit
    plate(b, [0.95 * s, 0.4, -4.9], [1.2 * s, 0.4, -3.1], [2.55 * s, 1.42, -3.5], [2.6 * s, 1.44, -2.5], [-0.5 * s, 0.85, 0], 0.12, 0.05, B.Badan); plate(b, [2.2 * s, 1.17, -3.86], [2.24 * s, 1.18, -2.66], [2.75 * s, 1.56, -3.3], [2.8 * s, 1.58, -2.4], [-0.5 * s, 0.85, 0], 0.085, 0.04, B.Aksen)
    sayap(b, s, parkir ? 1 : 0)
    // bidang belakang serong ke bawah: kaki X
    const r0: V = [1.62 * s, -0.42, 3.9], r1: V = [1.62 * s, -0.42, 7.2], t0: V = [4.1 * s, -1.95, 6.7], t1: V = [4.1 * s, -1.95, 8.3], up: V = [0.52 * s, 0.85, 0]; plate(b, r0, r1, mix3(r0, t0, 0.84), mix3(r1, t1, 0.84), up, 0.17, 0.08, B.Badan); plate(b, mix3(r0, t0, 0.84), mix3(r1, t1, 0.84), t0, t1, up, 0.08, 0.04, B.Aksen)
    // dua sirip miring berujung amber, tanda Alap, dengan pelat alien di tepi belakangnya
    const f0: V = [1.5 * s, 0.4, 2.6], f1: V = [1.5 * s, 0.4, 6.7], g0: V = [2.75 * s, 3.9, 6.1], g1: V = [2.75 * s, 3.9, 8], n: V = [0.94 * s, -0.33, 0]; plate(b, f0, f1, mix3(f0, g0, 0.76), mix3(f1, g1, 0.76), n, 0.18, 0.12, B.Badan); plate(b, mix3(f0, g0, 0.76), mix3(f1, g1, 0.76), g0, g1, n, 0.12, 0.07, B.Aksen)
    licinkan(b, licin([0.2, 0.42, 0.66, 0.84].map((t, i): Ruas => { const p = mix3(f1, g1, t); return [p[0], p[1], p[2] + 0.1 + i * 0.05, 0.08, [0.1, 0.26, 0.27, 0.06][i]] }), 8), B.Toska)
    if (parkir) { roda(b, 1.35 * s, -2.05, 2.4, 0.5, 0.18); plate(b, [1.25 * s, -0.9, 2.3], [1.25 * s, -0.9, 2.5], [1.3 * s, -2.05, 2.3], [1.3 * s, -2.05, 2.5], SAMPING, 0.08, 0.08, B.Logam) }
  }
  if (parkir) { roda(b, 0, -2.12, -5.2, 0.42, 0.14); plate(b, [-0.06, -0.6, -5.3], [-0.06, -0.6, -5.1], [-0.06, -2.1, -5.3], [-0.06, -2.1, -5.1], SAMPING, 0.09, 0.09, B.Logam) }
  return b.geometry()
}
const GELAP2 = (a: string, d: string, e: string, f: string, t = 't') => `ramp(${warna(a)}, ${warna(d)}, ${warna(e)}, ${warna(f)}, ${t})`
/** arang hangat dua nada berpola loreng Alap, pita amber lebar, hidung krem. Semua ambernya cat, tidak ada yang menyala */
const CAT_ALAP2 = { aksen: EKOR.bayu, kedua: '#ffb03a', kanopi: `float g = dot(reflect(-V, N), normalize(vec3(-0.3, 0.8, -0.4))); col = ${nada('#e8a23a', 't + 0.2')}; if (g > 0.93) col = ${warna('#fff0c4')}; if (abs(op.z + 7.2) < 0.06 || abs(op.z + 4.4) < 0.05 || op.y < 0.44) col = ${warna('#2b2230')};`,
  badan: `vec4 q = textureLod(uBrush, mat2(0.8, 0.6, -0.6, 0.8) * vec2(op.x + op.y * 0.9, op.z * 0.62) / 44.0 + 0.13, 0.0); bool muda = q.b + (q.g - 0.5) * 0.3 > 0.52;
    col = muda ? ${GELAP2('#1f1a28', '#383039', '#51454b', '#7a625c')} : ${GELAP2('#15121d', '#26202b', '#39313a', '#57474a')}; if (N.y < -0.25) col = ${GELAP2('#241e2a', '#3b323b', '#584a4d', '#846a5e', 't + 0.7')};
    // hidung krem dengan tepi serong dan satu garis amber
    { float u = op.z + op.y * 0.9; if (ax < 1.0 && u < -8.0) col = ${nada('#f0dfc0', 't + 0.25')}; else if (ax < 1.0 && u < -7.65) col = ${nada(EKOR.bayu, 't + 0.3')}; }
    // pita amber lebar di sayap, dengan garis krem tipis di sisi dalamnya
    if (ax > 2.4 && op.y > -0.1 && op.z < 6.2 && abs(on.y) > 0.5) { float u = ax + (op.z - 1.0) * 0.32; if (u > 5.2 && u < 6.5) col = ${nada('#f58220', 't + 0.25')}; else if (u > 6.5 && u < 6.72 || u > 4.92 && u < 5.02) col = ${nada('#ffc766', 't + 0.3')}; }
    // sirip dan bidang bawah: pita yang sama
    if (op.y > 1.3 && op.z > 3.5 && ax > 1.4 && ax < 3.0) { float u = op.y - (op.z - 5.0) * 0.22; if (u > 1.55 && u < 2.3) col = ${nada('#f58220', 't + 0.25')}; else if (u > 1.36 && u < 1.46) col = ${nada('#ffc766', 't + 0.3')}; }
    if (op.y < -0.9 && ax > 2.0 && op.z > 4.5 && abs(ax - 2.75) < 0.2) col = ${nada('#ffc766', 't + 0.2')};
    // garis tipis sepanjang bahu, dan sambungan panel halus yang lebih terang dari badannya
    if (ax < 2.8 && abs(ax - (1.45 + 0.62 * smoothstep(-4.0, 1.0, op.z))) < 0.05 && op.z > -4.4 && op.z < 4.2 && on.y > 0.4) col = ${nada('#f58220', 't + 0.3')};
    for (int i = 0; i < 5; i++) { float g = abs(fract(atan(op.y, op.x) * 1.9) - 0.5) * 0.4; if (ax < 2.7 && abs(op.z - (float[5](-6.4, -3.4, -0.4, 3.2, 5.6))[i] - g) < 0.035) col = mix(col, ${warna('#b98a5e')}, 0.5); }` }
const DASAR2 = { mesin: [[-0.94, -0.14, 8.4, 0.5], [0.94, -0.14, 8.4, 0.5]] as [number, number, number, number][], ujung: [7.3, 1.6, 4.8] as V, lampu: [-5.75, 0.02, 0.95, 1.2] as [number, number, number, number], cat: CAT_ALAP2 }
export const ALAP2: Rancangan = { geo: () => alap2(), ...DASAR2 }
/** di geladak: sayap luar terlipat ke atas, roda turun */
export const ALAP2_PARKIR: Rancangan = { geo: () => alap2(true), ...DASAR2 }
function warna(h: string) { const n = parseInt(h.slice(1), 16); return `vec3(${[n >> 16, (n >> 8) & 255, n & 255].map(v => (v / 255).toFixed(3)).join(',')})` }

// --- kereta evakuasi: putih, hidung panjang, jendela penuh wajah. Rel di y = 0
const LEBAR = 1.7
const P = (z: number, w: number, bawah: number, atas: number): V[] => [[-w * 0.62, atas, z], [-w, bawah + (atas - bawah) * 0.68, z], [-w, bawah + 0.35, z], [-w * 0.8, bawah, z], [w * 0.8, bawah, z], [w, bawah + 0.35, z], [w, bawah + (atas - bawah) * 0.68, z], [w * 0.62, atas, z]]
const bogi = (b: Builder, z: number) => { box(b, 0, 0.3, z, 2.7, 0.5, 3.4, B.Gelap); for (const q of [-1.1, 1.1]) for (const s of [-1, 1]) b.loft([[0.42, 0], [0.42, 1]].map(([r, k]) => Array.from({ length: 8 }, (_, i): V => { const a = (i / 8) * Math.PI * 2; return [s * (1.42 - k * 0.2 * s), 0.42 + Math.sin(a) * r, z + q + Math.cos(a) * r] })), B.Logam) }
function lokomotif(b: Builder, z: number) {
  b.loft([P(z, 0.35, 0.75, 1.15), P(z + 1, 0.95, 0.6, 1.7), P(z + 3.2, 1.42, 0.55, 2.4), P(z + 6, 1.64, 0.55, 3.35), P(z + 8.4, LEBAR, 0.55, 3.75), P(z + 26, LEBAR, 0.55, 3.75)], B.Badan)
  b.loft([P(z + 4.6, 0.95, 2.2, 3.0), P(z + 5.8, 1.12, 2.4, 3.4), P(z + 7, 1.0, 2.8, 3.68)], B.Kedua); for (const s of [-1, 1]) b.loft([ring(0.62 * s, 1.25, z + 0.35, 0.05, 0.05, 6), ring(0.8 * s, 1.35, z + 0.9, 0.22, 0.14, 6), ring(0.98 * s, 1.5, z + 1.8, 0.05, 0.06, 6)], B.Lampu); bogi(b, z + 7); bogi(b, z + 22)
}
function gerbong(b: Builder, z: number) { b.loft([P(z, LEBAR, 0.55, 3.75), P(z + 24.4, LEBAR, 0.55, 3.75)], B.Badan); bogi(b, z + 4); bogi(b, z + 20.4); box(b, 0, 0.9, z - 0.4, 2.5, 2.5, 0.8, B.Gelap); box(b, 0, 3.7, z + 11, 1.5, 0.35, 6, B.Bingkai) }
const pantograf = (b: Builder, z: number) => { box(b, 0, 3.72, z, 1.6, 0.18, 2.2, B.Gelap); for (const s of [-1, 1]) { plate(b, [0.5 * s, 3.9, z - 0.8], [0.5 * s, 3.9, z - 0.7], [0.4 * s, 4.7, z + 0.7], [0.4 * s, 4.7, z + 0.8], SAMPING, 0.04, 0.04, B.Logam); plate(b, [0.4 * s, 4.7, z + 0.7], [0.4 * s, 4.7, z + 0.8], [0.3 * s, 5.4, z - 0.2], [0.3 * s, 5.4, z - 0.1], SAMPING, 0.04, 0.04, B.Logam) } box(b, 0, 5.4, z - 0.15, 1.9, 0.08, 0.3, B.Logam) }
const CAT_KERETA = { aksen: '#ff9a3c', kedua: '#3a3358', badan: `col = ${nada('#f4efe8', 't + 0.25')}; if (op.y < 1.05) col = ${nada('#b9b4c6')};
    if (op.y > 1.12 && op.y < 1.3) col = ${nada('#ffb03a', 't + 0.3')}; else if (op.y > 1.34 && op.y < 1.4) col = ${nada('#3c4a86')};
    if (abs(on.x) > 0.7 && op.y > 1.72 && op.y < 2.66 && op.z > -29.0) { float u = op.z / 1.9, i = floor(u), h = fract(sin(i * 12.9 + sign(op.x) * 3.0) * 437.5); vec2 q = vec2((fract(u) - 0.5) * 1.9, op.y - 2.19);
      if (abs(q.x) < 0.72 && abs(q.y) < 0.4) { col = vec3(1.0, 0.85, 0.54); for (int k = 0; k < 2; k++) { float x = q.x - (k == 0 ? -0.34 : 0.32) - (h - 0.5) * 0.14, y = q.y + 0.1 + 0.12 * fract(h * 7.0 + float(k) * 0.4); if (length(vec2(x, y - 0.12)) < 0.17) col = fract(h * 5.0 + float(k) * 0.37) > 0.5 ? vec3(0.66, 0.42, 0.33) : vec3(0.85, 0.62, 0.47); if (length(vec2(x, y - 0.2)) < 0.18 && y > 0.17) col = vec3(0.17, 0.14, 0.25); if (length(vec2(x, (y + 0.32) * 1.1)) < 0.27) col = fract(h * 3.0 + float(k) * 0.6) > 0.5 ? vec3(0.31, 0.45, 0.6) : vec3(0.7, 0.32, 0.28); } } else if (abs(q.x) < 0.82 && abs(q.y) < 0.5) col = ${nada('#8b88a0')}; }` }
/** satu gerbong tengah, untuk disambung sebanyak yang perlu; panjangnya 25,2 m dengan sambungan */
export const GERBONG: Rancangan = { geo: () => { const b = new Builder(); gerbong(b, -12.2); return b.geometry() }, cat: CAT_KERETA, mesin: [] }
export const KERETA: Rancangan = { geo: () => { const b = new Builder(); lokomotif(b, -38.6); gerbong(b, -11.8); gerbong(b, 13.4); pantograf(b, 2); return b.geometry() }, cat: CAT_KERETA, mesin: [] }

// --- kapal pengungsi terakhir di pelabuhan: feri 94 m, geladaknya penuh orang
function feri() {
  const b = new Builder(), H = (z: number, w: number, d: number): V[] => [[-w, 7, z], [-w * 0.9, 1, z], [-w * 0.62, -d, z], [w * 0.62, -d, z], [w * 0.9, 1, z], [w, 7, z]]
  b.loft([H(-47, 1.4, 0.6), H(-42, 5, 2.4), H(-32, 8, 3.4), H(36, 8.4, 3.4), H(46, 7.6, 2)], B.Badan); box(b, 0, 7, 2, 16.4, 0.5, 86, B.Bingkai); box(b, 0, 7, -36, 11, 1.2, 10, B.Badan)
  box(b, 0, 7.5, 4, 14.4, 3, 62, B.Badan); box(b, 0, 10.5, 2, 15.4, 0.35, 64, B.Putih); box(b, 0, 10.8, -2, 12.8, 2.8, 44, B.Badan); box(b, 0, 13.6, -2, 14, 0.35, 47, B.Putih); box(b, 0, 13.9, -17, 11.4, 2.7, 10, B.Badan); box(b, 0, 14.8, -22.1, 10.6, 1.3, 0.4, B.Kedua); box(b, 0, 16.6, -17, 13.4, 0.35, 11, B.Putih); box(b, 0, 16.9, -16, 0.5, 6, 0.5, B.Logam); box(b, 0, 20.6, -16, 4.4, 0.3, 0.4, B.Logam)
  for (const s of [-1, 1]) { b.loft([[13.9, 1], [18.6, 0.86]].map(([y, k]) => Array.from({ length: 8 }, (_, i): V => { const a = -(i / 8) * Math.PI * 2; return [s * 4.2 + Math.cos(a) * 1.5 * k, y, 13 + (y - 13.9) * 0.25 + Math.sin(a) * 2.4 * k] })), B.Aksen); box(b, s * 4.2, 18.4, 14.2, 2.4, 0.8, 3.6, B.Gelap); for (const z of [-10, -1, 8, 24]) b.loft([ring(8.1 * s, 11.6, z - 3.2, 0.15, 0.2, 6), ring(8.2 * s, 11.4, z - 2, 0.95, 0.9, 6), ring(8.2 * s, 11.4, z + 2, 0.95, 0.9, 6), ring(8.1 * s, 11.6, z + 3.2, 0.15, 0.2, 6)], B.Aksen) }
  // orang di geladak: kelompok kecil warna-warni
  let r = 7; const acak = () => (r = (r * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 80; i++) { const atas = i % 2, x = (acak() - 0.5) * 11, z = atas ? 4 + acak() * 16 : 36 + acak() * 7, y = atas ? 13.95 : 7.5; if (atas && Math.abs(Math.abs(x) - 4.2) < 2) continue; box(b, x, y, z, 0.55, 1.15, 0.4, [B.Aksen, B.Kedua, B.Putih, B.Bingkai][i % 4]); box(b, x, y + 1.15, z, 0.34, 0.36, 0.34, B.Gelap) }
  plate(b, [-5, 1.6, 46], [5, 1.6, 46], [-5, 0.2, 55], [5, 0.2, 55], ATAS, 0.3, 0.2, B.Logam)
  return b.geometry()
}
const CAT_FERI = { aksen: '#ff9a3c', kedua: '#2f7f8f', putih: nada('#f3ece4', 't + 0.2'), badan: `col = op.y < 7.0 ? ${nada('#f0e8de', 't + 0.2')} : ${nada('#e6dfe0', 't + 0.2')}; if (op.y < 0.6) col = ${nada('#8f2f3a')}; else if (op.y < 4.2) { col = ${nada('#2f7f8f')}; if (op.y > 3.5) col = ${nada('#ffb03a')}; if (b.g > 0.7) col = mix(col, ${nada('#a8664a')}, 0.5); }
    if (op.y > 7.6 && abs(on.y) < 0.5) { float d = op.y < 10.5 ? op.y - 7.6 : op.y < 13.6 ? op.y - 10.8 : op.y - 13.9; float u = (abs(on.x) > 0.5 ? op.z : op.x) / 1.8; if (d > 0.9 && d < 2.0 && abs(fract(u) - 0.5) < 0.32) col = fract(sin(floor(u) * 12.9 + op.y * 0.0) * 437.5) > 0.3 ? vec3(1.0, 0.85, 0.54) : ${nada('#3a3358')}; }` }
export const FERI: Rancangan = { geo: feri, cat: CAT_FERI, mesin: [] }
/** perahu nelayan yang ikut mengangkut */
export const NELAYAN: Rancangan = { cat: CAT_FERI, mesin: [], geo: () => {
  const b = new Builder(), H = (z: number, w: number, a: number, d: number): V[] => [[-w, a, z], [-w * 0.7, -d * 0.3, z], [0, -d, z], [w * 0.7, -d * 0.3, z], [w, a, z]]
  b.loft([H(-8.4, 0.25, 4.6, 0.1), H(-6, 1.4, 3.7, 0.7), H(-2, 2.2, 2.9, 1), H(4, 2.2, 2.7, 1), H(7.6, 1.7, 3.1, 0.6)], B.Badan); box(b, 0, 2.5, 0.4, 3.9, 0.25, 11, B.Bingkai); box(b, 0, 2.7, 3.2, 2.7, 2.5, 3, B.Putih); box(b, 0, 4, 1.62, 2.3, 0.8, 0.1, B.Kedua); box(b, 0, 5.2, 3.1, 3.2, 0.22, 3.7, B.Aksen); box(b, 0, 2.6, -1.4, 0.24, 7, 0.24, B.Bingkai); plate(b, [0, 4, -1.4], [0, 4.2, -1.4], [0, 7.6, -5.6], [0, 7.8, -5.6], SAMPING, 0.1, 0.07, B.Bingkai)
  for (const [x, z, y] of [[-1.7, -5.4, 4], [1.7, -5.4, 4], [-2.25, -1, 3], [2.25, -1, 3], [2.25, 3, 2.9], [-2.25, 3, 2.9]]) b.loft([ring(x, y - 0.7, z - 0.3, 0.12, 0.12, 6), ring(x, y - 0.7, z, 0.36, 0.36, 6), ring(x, y - 0.7, z + 0.3, 0.12, 0.12, 6)], B.Lampu)
  for (const [x, z, m] of [[-0.9, -3.4, 1], [0.6, -3.9, 6], [0.9, -2.6, 4], [-0.5, -2.3, 6], [0.2, -4.8, 1], [-1.1, 0.5, 4], [1.1, 0.4, 1]]) { box(b, x, 2.75, z, 0.5, 1.05, 0.36, m); box(b, x, 3.8, z, 0.32, 0.34, 0.32, B.Gelap) }
  return b.geometry() } }

// --- Lumbung: kapal induk mereka. Lengkung yang sama dengan "Kapal mereka", tetapi perutnya menggembung dan ditahan tiga penopang. Panjang 1,2 km
/** titik lemah ketiga penopang, tepat di bawah perut: x, y, z */
export const PENOPANG: V[] = [[0, -252, -250], [0, -285, 10], [0, -240, 270]]
function lumbung() {
  const b = new Builder(), g = new THREE.SphereGeometry(1, 48, 24), p = g.getAttribute('position') as THREE.BufferAttribute
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const k = (z + 1) / 2, lebar = 0.42 + 0.85 * Math.sin(Math.PI * Math.min(1, k * 1.05)) ** 1.3; y *= (y > 0 ? 0.24 : 0.17) * (1.1 - 0.4 * Math.abs(x)); x *= lebar; y += 0.17 * x * x - 0.05 * k; z = z * 1.18 + 0.2 * Math.abs(x) ** 1.5; p.setXYZ(i, x * 430, y * 430, z * 500) }
  g.computeVertexNormals(); licinkan(b, g, B.Badan)
  // perut: kantong amber tembus cahaya
  const s = new THREE.SphereGeometry(1, 36, 20), q = s.getAttribute('position') as THREE.BufferAttribute; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), m = 1 + 0.05 * Math.cos(z * 7.2); q.setXYZ(i, x * 235 * m, y * (y < 0 ? 215 : 90) * m - 32, z * 400 + 10) } s.computeVertexNormals(); licinkan(b, s, B.Kedua, c => c.y > -30)
  // penopang: tulang rusuk besar dari tepi kiri ke tepi kanan, melingkari perut
  for (const [, y, z] of PENOPANG) {
    const n = 14, pts = Array.from({ length: n + 1 }, (_, i) => { const a = -Math.PI * (i / n); return new THREE.Vector3(Math.cos(a) * 268, Math.sin(a) * (-y - 14) - 6, z + Math.sin(a) * 0) }), t = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 26, 15, 8), P2 = t.getAttribute('position'), N2 = t.getAttribute('normal'); for (let i = 0; i < P2.count; i++) { const k = 1 + 0.7 * Math.min(1, Math.abs(P2.getX(i)) / 268) ** 3; P2.setXYZ(i, P2.getX(i) + N2.getX(i) * 15 * (k - 1), P2.getY(i) + N2.getY(i) * 15 * (k - 1), P2.getZ(i) + N2.getZ(i) * 15 * (k - 1)) } licinkan(b, t, B.Badan)
    licinkan(b, new THREE.SphereGeometry(30, 16, 10).scale(1.25, 0.8, 1).translate(0, y + 10, z), B.Lampu); licinkan(b, new THREE.TorusGeometry(35, 8, 8, 18).rotateX(Math.PI / 2).translate(0, y + 12, z), B.Badan)
  }
  return b.geometry()
}
export const LUMBUNG: Rancangan = { geo: lumbung, mesin: [], cat: { aksen: '#ffb03a', kedua: '#eb9a32', garis: SARANG('vec2(op.x * 1.25, op.z)', '34.0'), badan: `${TOSKA} col = mix(col, col * (0.82 + 0.36 * b.g), 0.8); float alur = abs(fract(length(op.xz * vec2(1.0, 0.75)) / 205.0 + 0.1 * sin(atan(op.z, op.x) * 3.0)) - 0.5); if (alur > 0.488 && op.y > -60.0) col = ${nada('#1f3f5c')};` } }
