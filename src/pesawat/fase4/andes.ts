// Misi 4.6, Andes: kota batu di punggung gunung dengan teras pendaratan, senapan penjaga lembah, senjata Fajar, dan pesawat pembawanya.
import * as THREE from 'three'
import { hot } from '../../glsl'
import { Builder, box, join, plate, ring, type V } from '../../shape'
import { acak, licin, tabung } from '../../laguna/loft'
import { B, SAMPING, licinkan, nada, tempel, type Rancangan } from '../fase3/alat'
import { menyatu, type Irisan } from '../fase3/menyatu'
import { orangJauh } from '../fase3/kapal'
import { antena, mata } from '../fase3/teknologi'
import { TEPI } from '../fase3/menyatu'
import { denganSendi } from './islandia'
import { LOGO_GLSL } from './logo'

// --- kota batu: punggung gunung berteras 190 x 140 m. Untuk dilihat dari udara; orang dan rumah jarak dekat digambar di cutscene
const TINGGI = 5.5
/** pusat teras pendaratan (x, y, z) dan ukurannya; cukup untuk Rajawali Damar yang turun tegak */
export const TERAS = { x: -50, y: TINGGI * 2, z: -46, w: 64, d: 56 }
const garis = (i: number, y: number, k = 1): V[] => Array.from({ length: 30 }, (_, j) => { const a = -(j / 30) * Math.PI * 2, n = 1 + 0.07 * Math.sin(a * 3 + i * 0.5) + 0.04 * Math.sin(a * 7 + i), rx = (96 - i * 10.5) * n * k, rz = (70 - i * 7.6) * n * k; return [Math.cos(a) * rx + i * 3.6, y, Math.sin(a) * rz + i * 8.5] })
/** letak z tepi depan teras ke-i di x */
const depan = (i: number, x: number) => { const G = garis(i, 0); let z = 1e9; for (let j = 0; j < G.length; j++) { const p = G[j], q = G[(j + 1) % G.length]; if ((p[0] - x) * (q[0] - x) <= 0 && p[0] !== q[0]) z = Math.min(z, p[2] + ((q[2] - p[2]) * (x - p[0])) / (q[0] - p[0])) } return z }
/** tengah pelataran teras ke-i, dan arah hadapnya */
const halaman = (i: number, x: number) => ({ z: (depan(i - 1, x) + depan(i, x)) / 2 + 0.4, yaw: Math.atan2(depan(i, x + 4) - depan(i, x - 4), 8) * -1 })
/** rumah: dinding batu, atap jerami atau seng. Satu bentuk dasar yang diputar */
function rumah(b: Builder, x: number, y: number, z: number, yaw: number, w: number, d: number, seng = false, lantai = 1) {
  const q = new Builder(), h = 3 * lantai, T = h + w * 0.42; box(q, 0, -1, 0, w, h + 1, d, B.Badan); const L = (Z: number): V[] => [[-w / 2, h, Z], [w / 2, h, Z], [0, T - 0.25, Z]]; join(q, L(-d / 2), L(d / 2), B.Badan); const m = seng ? B.Logam : B.Bingkai
  for (const s of [-1, 1]) join(q, [[s * (w / 2 + 0.6), h - 0.45, -d / 2 - 0.5], [0, T, -d / 2 - 0.5], [0, T + 0.4, -d / 2 - 0.5], [s * (w / 2 + 0.6), h - 0.05, -d / 2 - 0.5]], [[s * (w / 2 + 0.6), h - 0.45, d / 2 + 0.5], [0, T, d / 2 + 0.5], [0, T + 0.4, d / 2 + 0.5], [s * (w / 2 + 0.6), h - 0.05, d / 2 + 0.5]], m)
  box(q, 0, -0.6, -d / 2 - 0.06, 1.2, 2.5, 0.2, B.Ban); for (let i = 0; i < lantai; i++) for (const s of [-1, 1]) { box(q, s * (w / 2 + 0.04), 1.1 + i * 3, -d * 0.2, 0.16, 0.95, 0.9, B.Lampu); box(q, s * (w / 2 + 0.04), 1.1 + i * 3, d * 0.22, 0.16, 0.95, 0.9, B.Gelap) }
  tempel(b, q, new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z))
}
export const KOTA_BATU: Rancangan = { mesin: [], geo: () => {
  const b = new Builder(), r = acak(17); join(b, garis(0, -16, 1.16), garis(0, 0, 1.02), B.Gelap); for (let i = 0; i < 7; i++) { join(b, garis(i, i * TINGGI, 1), garis(i, (i + 1) * TINGGI, 0.985), B.Badan); b.part([garis(i, (i + 1) * TINGGI + 0.02, 0.985)], B.Badan) }
  // teras pendaratan: pelataran batu yang menonjol, bertepi batu putih, dengan empat obor
  const T = TERAS; box(b, T.x, -10, T.z, T.w, T.y + 10.3, T.d, B.Badan); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { box(b, T.x - T.w / 2 + 2 + i * ((T.w - 4) / 8), T.y + 0.3, T.z + s * (T.d / 2 - 1.2), 1.8, 0.7, 1.1, B.Putih); if (i < 8 && s < 0) box(b, T.x - T.w / 2 + 1.2, T.y + 0.3, T.z - T.d / 2 + 5 + i * 7, 1.1, 0.7, 1.8, B.Putih) }
  for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const X = T.x + x * (T.w / 2 - 2.6), Z = T.z + z * (T.d / 2 - 2.8); licinkan(b, tabung([[X, T.y, Z], [X, T.y + 3.2, Z]], [0.35, 0.2], 6), B.Bingkai); licinkan(b, new THREE.OctahedronGeometry(0.8, 1).scale(1, 1.5, 1).translate(X, T.y + 4.1, Z), B.Lampu) }
  // rumah-rumah di lereng, dan rumah seng Mamá Rosa di puncak dengan bendera kecil
  const R: [number, number, number, number, boolean?, number?][] = [[2, 2, 7, 9], [17, 2, 6.5, 8.5, true], [33, 2, 7, 9, false, 2], [49, 2, 6.5, 8.5], [-4, 3, 6.5, 8.5], [12, 3, 7, 9, false, 2], [28, 3, 6.5, 8.5, true], [44, 3, 7, 9], [6, 4, 7, 9], [22, 4, 6.5, 8.5], [39, 4, 6.5, 8.5, false, 2], [0, 5, 6.5, 8.5], [17, 5, 7, 9, false, 2], [33, 5, 6.5, 8.5]]
  for (const [x, i, w, d, s, l] of R) { const h = halaman(i, x); rumah(b, x, i * TINGGI, h.z, h.yaw, w, d, s, l) } rumah(b, 21, 7 * TINGGI, 44, 0.15, 8, 11, true); licinkan(b, tabung([[24, 7 * TINGGI + 4, 39], [24, 7 * TINGGI + 10.5, 39]], 0.14, 5), B.Logam); plate(b, [24, 7 * TINGGI + 8.7, 39.1], [24, 7 * TINGGI + 10.3, 39.1], [24.4, 7 * TINGGI + 8.9, 42], [24.4, 7 * TINGGI + 10.1, 42], SAMPING, 0.05, 0.05, B.Aksen); licinkan(b, tabung([[18.6, 7 * TINGGI + 4, 47], [18.6, 7 * TINGGI + 8.2, 47]], 0.4, 6), B.Bingkai)
  // tangga batu yang menembus teras, tali jemuran, tumpukan jagung, dan kandang batu
  for (let i = 2; i < 7; i++) for (let k = 0; k < 6; k++) { const x = -13 + i * 2.6; box(b, x, i * TINGGI, depan(i, x) - (5 - k) * 1.15 - 0.4, 3.4, 0.92 * (k + 1), 1.2, B.Putih) }
  for (const [x, i] of [[20, 3], [25, 5]]) { const y = i * TINGGI, z = halaman(i, x).z - 3; for (const s of [-1, 1]) licinkan(b, tabung([[x + s * 4, y, z], [x + s * 4, y + 2.8, z]], 0.12, 4), B.Bingkai); licinkan(b, tabung([[x - 4, y + 2.7, z], [x, y + 2.4, z], [x + 4, y + 2.7, z]], 0.05, 3), B.Gelap); for (let k = 0; k < 5; k++) plate(b, [x - 3.2 + k * 1.4, y + 2.45, z], [x - 2.2 + k * 1.4, y + 2.45, z], [x - 3.2 + k * 1.4, y + 1.2, z + 0.1], [x - 2.2 + k * 1.4, y + 1.2, z + 0.1], [0, 0, 1], 0.04, 0.04, [B.Aksen, B.Putih, B.Kedua][k % 3]) }
  for (let i = 0; i < 10; i++) { const q = 2 + (i % 4), y = q * TINGGI, x = 6 + r() * 36, z = depan(q - 1, x) + 2.2; licinkan(b, licin([[x, y, z, 1.1], [x, y + 0.6, z, 0.8], [x, y + 1.3, z, 0.1]], 7), B.Aksen) }
  for (let j = 0; j < 14; j++) { const a = (j / 14) * Math.PI * 2; licinkan(b, new THREE.IcosahedronGeometry(1.0, 0).scale(1.2, 0.9, 1.2).translate(63 + Math.cos(a) * 7, TINGGI + 0.5, halaman(1, 63).z + 2 + Math.sin(a) * 5), B.Putih) }
  return b.geometry() },
  cat: { aksen: '#e0a23a', kedua: '#7c2f42', putih: nada('#cfc6b8'), kanopi: `col = ${hot('#ffce7a')};`,
    badan: `if (on.y > 0.7) { float petak = floor(op.x / 14.0) + floor(op.z / 17.0) * 3.0, h = fract(sin(petak * 12.9 + floor(op.y) * 3.1) * 437.5), alur = abs(fract((h > 0.5 ? op.x : op.z) * 0.36) - 0.5); col = h < 0.34 ? ${nada('#8f9a58')} : h < 0.67 ? ${nada('#a8a35c')} : ${nada('#74894f')}; if (alur > 0.36) col *= 0.86; if (b.g > 0.66) col = ${nada('#b89a68')}; if (op.y > ${(TINGGI * 2 + 0.1).toFixed(1)} && op.y < ${(TINGGI * 2 + 0.6).toFixed(1)} && op.x < ${TERAS.x + TERAS.w / 2}.0 && op.x > ${TERAS.x - TERAS.w / 2}.0 && op.z < ${TERAS.z + TERAS.d / 2}.0) { vec2 u = op.xz * 0.24; u.x += mod(floor(u.y), 2.0) * 0.5; vec2 f = abs(fract(u) - 0.5); col = ${nada('#b9ab98')}; if (max(f.x, f.y) > 0.46) col = ${nada('#93877c')}; } }
      else { vec2 u = vec2((abs(on.x) > abs(on.z) ? op.z : op.x) * 0.42, op.y * 0.75); u.x += mod(floor(u.y), 2.0) * 0.5 + 0.2 * sin(floor(u.y) * 5.0); vec2 f = abs(fract(u) - 0.5); float h = fract(sin(dot(floor(u), vec2(12.9, 78.2))) * 437.5); col = h < 0.4 ? ${nada('#a3968a')} : h < 0.75 ? ${nada('#b3a596')} : ${nada('#8f8580')}; if (max(f.x, f.y) > 0.44) col *= 0.74; if (b.g > 0.7) col = mix(col, ${nada('#74894f')}, 0.5); }` } }

// --- senapan penjaga lembah: laras kembar di lingkaran karung pasir. uPutar dan uAngkat -1..1
export const SENAPAN: Rancangan = { mesin: [], geo: () => denganSendi((b, tandai) => {
  licinkan(b, licin([[0, -0.2, 0, 3.9, 3.9], [0, 0.12, 0, 3.8, 3.8], [0, 0.16, 0, 0.5, 0.5]], 18), B.Bingkai); for (let j = 0; j < 3; j++) for (let i = 0; i < 14; i++) { const a = ((i + (j % 2) * 0.5) / 16) * Math.PI * 2 + 0.55, x = Math.sin(a) * 3.5, z = Math.cos(a) * 3.5; const q = new Builder(); licinkan(q, new THREE.SphereGeometry(1, 7, 4).scale(0.7, 0.24, 0.37), B.Putih); tempel(b, q, new THREE.Matrix4().makeRotationY(a).setPosition(x, 0.35 + j * 0.38, z)) }
  let m = b.mat.length; licinkan(b, licin([[0, 0.1, 0, 0.9, 0.9], [0, 0.5, 0, 0.7, 0.7], [0, 1.1, 0, 0.34, 0.34], [0, 1.3, 0, 0.42, 0.42]], 12), B.Badan); for (const s of [-1, 1]) join(b, [[s * 0.62, 1.1, -0.4], [s * 0.62, 1.1, 0.6], [s * 0.62, 2.1, 0.25], [s * 0.62, 2.1, -0.2]], [[s * 0.76, 1.1, -0.4], [s * 0.76, 1.1, 0.6], [s * 0.76, 2.1, 0.25], [s * 0.76, 2.1, -0.2]], B.Badan); box(b, 0, 0.9, 1.4, 0.7, 0.14, 0.6, B.Kedua); box(b, 0, 1.0, 1.72, 0.7, 0.7, 0.12, B.Kedua); licinkan(b, tabung([[0, 0.7, 0.5], [0, 0.85, 1.4]], 0.1, 5), B.Logam); orangJauh(b, 0, 0.95, 1.35, 1.25, 0, B.Aksen); tandai(m, 1)
  m = b.mat.length; for (const s of [-1, 1]) { licinkan(b, tabung([[s * 0.32, 1.9, 0.9], [s * 0.32, 1.9, -0.8]], 0.17, 8), B.Badan); licinkan(b, tabung([[s * 0.32, 1.9, -0.7], [s * 0.32, 1.9, -2.2]], 0.115, 8), B.Logam); licinkan(b, tabung([[s * 0.32, 1.9, -2.1], [s * 0.32, 1.9, -3.7]], 0.065, 6), B.Gelap); licinkan(b, licin([[s * 0.32, 1.9, -3.6, 0.07], [s * 0.32, 1.9, -3.75, 0.12], [s * 0.32, 1.9, -3.98, 0.13]], 8), B.Gelap); licinkan(b, tabung([[s * 0.52, 1.95, 0.1], [s * 0.86, 1.95, 0.1]], 0.34, 10), B.Kedua) } box(b, 0, 1.72, 0, 0.5, 0.36, 0.7, B.Logam); plate(b, [-0.95, 1.35, -0.75], [0.95, 1.35, -0.75], [-0.8, 2.6, -0.55], [0.8, 2.6, -0.55], [0, 0.1, 1], 0.05, 0.05, B.Badan); licinkan(b, tabung([[0, 2.2, 0.4], [0, 2.75, 0.3]], 0.04, 4), B.Logam); licinkan(b, new THREE.TorusGeometry(0.2, 0.025, 4, 12).translate(0, 2.85, 0.3), B.Logam); tandai(m, 2) }),
  cat: { aksen: '#d98a4a', kedua: '#4f4a3e', putih: nada('#c9b48e'), badan: `col = ${nada('#6f7a5c')}; if (b.g > 0.62) col = ${nada('#80806a')}; if (b.b > 0.72) col = ${nada('#8f5a42')};` },
  gerak: { angka: () => ({ uPutar: { value: 0 }, uAngkat: { value: 0 } }), vertex: /* glsl */ `in float aSendi; uniform float uPutar, uAngkat;
  vec3 pt(vec3 v){ float a = uPutar * 1.6, k = cos(a), s = sin(a); return vec3(v.x * k + v.z * s, v.y, -v.x * s + v.z * k); } vec3 dg(vec3 v){ float a = 0.35 + uAngkat * 0.55, k = cos(a), s = sin(a); return vec3(v.x, v.y * k - v.z * s, v.y * s + v.z * k); }
  vec3 arah(vec3 v){ return aSendi < 0.5 ? v : aSendi < 1.5 ? pt(v) : pt(dg(v)); }
  vec3 letak(vec3 p){ if (aSendi < 0.5) return p; if (aSendi > 1.5) { vec3 e = vec3(0.0, 1.9, 0.0); p = e + dg(p - e); } return pt(p); }` } }

// --- Fajar: senjata Direktorat, 9 m. Putih kelabu, licin, tanpa tulisan. Satu-satunya cahayanya putih dingin di sambungan, makin terang menjelang nol (uSiap)
function fajar(b: Builder, x: number, y: number, z: number, badan: number) {
  licinkan(b, licin([[x, y, z - 4.6, 0.3], [x, y, z - 4.5, 0.62], [x, y, z - 4.0, 0.92], [x, y, z - 3.0, 1.12], [x, y, z - 1.6, 1.18], [x, y, z + 1.8, 1.18], [x, y, z + 3.0, 1.0], [x, y, z + 3.9, 0.72], [x, y, z + 4.2, 0.66]], 22), badan); b.loft([ring(x, y, z - 4.68, 0.24, 0.24, 14), ring(x, y, z - 4.55, 0.32, 0.32, 14)], B.Gelap)
  for (const q of [-2.55, 0.1, 2.2]) b.loft([ring(x, y, z + q, 1.2, 1.2, 22), ring(x, y, z + q + 0.09, 1.2, 1.2, 22)], B.Semburan); b.loft([ring(x, y, z + 4.1, 0.6, 0.6, 14), ring(x, y, z + 4.5, 0.5, 0.5, 14)], B.Gelap)
  // empat sirip kisi, khas senjata berpemandu
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2, C = Math.cos(a), D = Math.sin(a), n: V = [-D, C, 0], p = (r: number, s: number, Z: number): V => [x + C * r - D * s, y + D * r + C * s, z + Z]; for (const s of [-0.42, 0.42]) plate(b, p(0.8, s, 3.5), p(0.8, s, 3.8), p(1.75, s, 3.5), p(1.75, s, 3.8), n, 0.04, 0.04, B.Logam); for (const r of [1.0, 1.36, 1.73]) plate(b, p(r, -0.42, 3.5), p(r, -0.42, 3.8), p(r, 0.42, 3.5), p(r, 0.42, 3.8), [C, D, 0], 0.03, 0.03, B.Logam); plate(b, p(0.8, 0, 3.5), p(0.8, 0, 3.8), p(1.73, 0, 3.5), p(1.73, 0, 3.8), n, 0.03, 0.03, B.Logam) }
}
const API_FAJAR = `if (m > 9.5 && m < 10.5) { o = vec4(uSiap > bayer() ? ${hot('#ffffff')} : ${hot('#8b97a6')}, 1.0); return; }`
/** empat nada gelap yang tidak pernah memutih kena cahaya */
const malam = (hex: string, t = 't') => { const n = parseInt(hex.slice(1), 16), k = (f: number) => '#' + [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.min(255, Math.round(v * f)).toString(16).padStart(2, '0')).join(''); return `ramp(${hot(k(0.5))}, ${hot(k(0.74))}, ${hot(hex)}, ${hot(k(1.32))}, ${t})` }
const polos = 'vec3 arah(vec3 v){ return v; } vec3 letak(vec3 p){ return p; }'
export const FAJAR: Rancangan = { mesin: [], geo: () => { const b = new Builder(); fajar(b, 0, 0, 0, B.Badan); for (const z of [-0.9, 0.9]) box(b, 0, 1.12, z, 0.22, 0.24, 0.5, B.Gelap); return b.geometry() },
  cat: { aksen: '#59636f', kedua: '#39404e', fungsi: 'uniform float uSiap;', awal: API_FAJAR, badan: `col = ${nada('#dfe3e8', 't + 0.05')}; if (op.z < -3.3 && op.z > -3.42 || op.z > 2.7) col = ${nada('#a9b1bc')}; if (abs(abs(atan(op.y, op.x)) - 1.5708) < 0.012 && op.z > -2.4 && op.z < 2.2) col *= 0.78; if (abs(op.z + 1.1) < 0.012 || abs(op.z - 1.15) < 0.012) col *= 0.78;` },
  gerak: { angka: () => ({ uSiap: { value: 0.15 } }), vertex: polos } }

// --- pesawat pembawa Fajar: sayap terbang 54 m, gelap, bersudut, tanpa jendela yang terlihat. Buatan manusia, tapi tidak ada yang tampak seperti manusia
const S_BAWA: Irisan[] = [[0, -11, 7.4, 0.1, 1.9], [2.6, -8.6, 9.4, 0.08, 1.7], [5.4, -5.8, 6.4, 0.04, 1.2], [9, -2.2, 9.2, 0, 0.72], [14, 2.8, 6.6, 0, 0.5], [20, 8.8, 12.4, 0, 0.32], [25.4, 14.2, 15.6, 0, 0.14], [27, 16.2, 16.9, 0, 0.04]]
export const PEMBAWA: Rancangan = { ujung: [27, 0, 16.6], mesin: [[-4, 0.7, 7.2, 0.5], [4, 0.7, 7.2, 0.5]], geo: () => denganSendi((b, tandai) => {
  menyatu(b, S_BAWA); b.loft([[-0.5, -10.1, 0.5], [-1.5, -8.4, 1.15], [-1.7, -5.6, 1.7], [-1.3, -1.6, 2.1], [-0.4, 3.6, 1.5]].map(([w, z, h]): V[] => [[w, 0.6, z], [w * 0.5, h + 0.35, z], [-w * 0.5, h + 0.35, z], [-w, 0.6, z]].map(q => q as V).reverse()), B.Badan); plate(b, [-1.15, 1.62, -7.9], [1.15, 1.62, -7.9], [-1.25, 1.9, -6.9], [1.25, 1.9, -6.9], [0, 0.9, -0.4], 0.06, 0.06, B.Gelap)
  for (const s of [-1, 1]) { b.loft([[-4.2, 0.9, 1.5], [-3.4, 1.15, 2.1], [2.8, 1.15, 1.9], [6.6, 0.7, 1.0]].map(([z, w, h]): V[] => [[4 * s - w * 1.25, 0.5, z], [4 * s - w * 0.8, h, z], [4 * s + w * 0.8, h, z], [4 * s + w * 1.25, 0.5, z]].map(q => q as V).reverse()), B.Badan); b.part([[[4 * s - 1.0, 0.72, -4.24], [4 * s + 1.0, 0.72, -4.24], [4 * s + 0.66, 1.42, -4.24], [4 * s - 0.66, 1.42, -4.24]].reverse() as V[]], B.Gelap); b.part([[[4 * s - 0.8, 0.62, 6.64], [4 * s + 0.8, 0.62, 6.64], [4 * s + 0.6, 0.94, 6.64], [4 * s - 0.6, 0.94, 6.64]] as V[]], B.Gelap) }
  // bibir mulut udara bergerigi, parit semburan, dan sirip kecil peredam di belakangnya
  for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) { const x = 4 * s + (i - 1.5) * 0.5; plate(b, [x - 0.25, 1.46, -4.3], [x - 0.25, 1.5, -3.8], [x + 0.25, 1.46, -4.3], [x + 0.25, 1.5, -3.8], [0, 1, 0], 0.03, 0.03, B.Aksen); b.part([[[x - 0.25, 1.52, -4.3], [x + 0.25, 1.52, -4.3], [x, 1.46, -4.85]] as V[], [[x, 1.46, -4.85], [x + 0.25, 1.5, -4.3], [x - 0.25, 1.5, -4.3]] as V[]], B.Aksen) }
    b.part([[[4 * s - 0.95, 0.66, 6.7], [4 * s - 1.15, 0.36, 8.3], [4 * s + 1.15, 0.36, 8.3], [4 * s + 0.95, 0.66, 6.7]] as V[]], B.Gelap); for (const q of [-0.5, 0, 0.5]) plate(b, [4 * s + q, 0.5, 6.8], [4 * s + q, 0.36, 8.2], [4 * s + q, 0.78, 7.0], [4 * s + q, 0.5, 8.1], SAMPING, 0.03, 0.02, B.Aksen)
    // bidang kendali terpisah di tepi belakang, dan bilah pemecah di ujung sayap yang membuka ke atas dan ke bawah
    for (const [x0, z0, x1, z1, c] of [[9.3, 9.02, 11.45, 7.89, 0.9], [11.6, 7.8, 13.75, 6.68, 0.9], [14.4, 6.95, 17.0, 9.44, 1.0], [17.15, 9.6, 19.8, 12.15, 1.0], [20.1, 12.42, 22.5, 13.86, 0.8]]) plate(b, [x0 * s, 0, z0 - 0.35], [x0 * s, -0.05, z0 + c], [x1 * s, 0, z1 - 0.35], [x1 * s, -0.05, z1 + c], [0, 1, 0], 0.09, 0.09, B.Kedua)
    for (const q of [-1, 1]) plate(b, [22.8 * s, 0.05 * q, 13.2], [22.8 * s, 0.62 * q, 14.6], [25.2 * s, 0.03 * q, 14.7], [25.2 * s, 0.5 * q, 15.9], [0, q, -0.4], 0.05, 0.04, B.Aksen)
    mata(b, 1.75 * s, -0.85, -7.4, 0.26); plate(b, [6.6 * s, 0.98, -1.4], [6.6 * s, 0.98, 1.2], [6.6 * s, 1.22, -0.6], [6.6 * s, 1.22, 1.0], SAMPING, 0.04, 0.03, B.Aksen) }
  antena(b, 0, 2.28, 0.6, 0.4); licinkan(b, licin([[0, 1.9, 2.0, 0.1, 0.05], [0, 2.02, 3.2, 0.62, 0.24], [0, 1.8, 5.0, 0.5, 0.2], [0, 1.4, 6.6, 0.06]], 12), B.Aksen); licinkan(b, tabung([[-1.6, 0.5, -9.6], [-1.75, 0.5, -10.9]], [0.06, 0.03], 5), B.Logam)
  // ruang senjata: lubang gelap, dua daun pintu, dan Fajar yang bisa dilepas
  const y = -1.36; b.part([[[-1.7, y, -5], [1.7, y, -5], [1.7, y, 5], [-1.7, y, 5]] as V[]], B.Gelap); for (const s of [-1, 1]) { const m = b.mat.length; join(b, [[0.03 * s, y - 0.05, -5], [1.72 * s, y - 0.05, -5], [1.72 * s, y - 0.17, -5], [0.03 * s, y - 0.17, -5]], [[0.03 * s, y - 0.05, 5], [1.72 * s, y - 0.05, 5], [1.72 * s, y - 0.17, 5], [0.03 * s, y - 0.17, 5]], B.Badan); tandai(m, 1) } const m = b.mat.length; fajar(b, 0, 0, 0, B.Putih); tandai(m, 2) }),
  cat: { aksen: '#2a2e3a', kedua: '#252935', putih: nada('#dfe3e8', 't + 0.05'), fungsi: 'uniform float uSiap;' + TEPI(S_BAWA) + LOGO_GLSL, awal: API_FAJAR + ` if (m > 0.5 && m < 1.5 || m > 5.5 && m < 6.5) { o = vec4(m < 1.5 ? ${malam('#2a2e3b')} : ${malam('#242834')}, 1.0); return; }`,
    // hampir hitam: dua nada kulit penyerap radar, sambungan bergerigi, tepi yang lebih tua, dan logo Direktorat yang dingin
    badan: `vec2 petak = floor(vec2((op.z - ax) * 0.3, ax * 0.42)); float h = fract(sin(dot(petak, vec2(12.9, 78.2))) * 437.5), d = op.z - depan(ax), k = belakang(ax) - op.z; bool atas = on.y > 0.25, bawah = on.y < -0.25;
    col = h < 0.3 ? ${malam('#2b2f3c')} : h < 0.7 ? ${malam('#303543')} : ${malam('#353a49')}; if (N.y < -0.4) col = h < 0.5 ? ${malam('#262a36', 't + 1.1')} : ${malam('#2b303d', 't + 1.1')};
    vec3 garis = ${malam('#4d5466', 't + 0.8')}; float gigi = abs(fract(ax * 0.62) - 0.5) * 0.7; if (d < 0.75 + gigi * 0.6 || ax > 1.8 && k < 0.5 + gigi * 0.5) col = ${malam('#1f222d')}; if (abs(d - 0.75 - gigi * 0.6) < 0.045 || ax > 1.8 && abs(k - 0.5 - gigi * 0.5) < 0.04) col = garis;
    // sambungan panel: sejajar tepi depan, sejajar tepi belakang, dan rusuk sayap
    if (d > 0.8 && k > 0.6) { if (abs(d - 3.1 - gigi) < 0.04 || abs(d - 6.4) < 0.035 && ax < 9.0 || abs(fract((ax + 0.6) / 3.2) - 0.5) < 0.011 && ax > 5.6 || abs(ax - 5.7) < 0.035) col = garis; vec2 u = vec2(mod(ax, 3.2) - 1.6, mod(d, 3.1) - 1.9); if (abs(max(abs(u.x) - 0.62, abs(u.y) - 0.34)) < 0.03 && ax > 6.5 && h > 0.45) col = garis; if (length(u - vec2(1.1, 0.7)) < 0.07) col = garis; }
    // pintu roda dan pintu senjata bergerigi di perut
    if (bawah) { vec2 r = vec2(abs(ax - 5.2) - 1.0, abs(op.z - 1.2) - 2.3); float g2 = abs(fract(op.x * 1.8) - 0.5) * 0.4; if (abs(max(r.x, r.y - g2)) < 0.045) col = garis; }
    if (atas && ax < 1.0 && op.z > -4.6 && op.z < -3.4 && (abs(abs(op.z + 4.0) - 0.5) < 0.04 || abs(ax - 0.42) < 0.03 && abs(op.z + 4.0) < 0.5)) col = garis;
    // lampu formasi: garis tipis putih dingin di dekat ujung sayap
    if (abs(ax - 19.0) < 0.07 && d > 1.4 && d < 2.9) col = ${hot('#b9c8d8')};
    // logo: besar di sayap kiri atas dan kanan atas, satu lagi di perut kiri
    if ((atas || bawah && op.x < 0.0) && logoDir(vec2(ax - 12.0, -(op.z - 4.55)) / 2.05) > 0.5) col = ${malam('#aab4c2', 't + 0.7')};` },
  gerak: { angka: () => ({ uSiap: { value: 0.15 }, uPintu: { value: 0 }, uJatuh: { value: 0 } }), vertex: /* glsl */ `in float aSendi; uniform float uPintu, uJatuh;
  vec3 dn(vec3 v, float a){ float k = cos(a), s = sin(a); return vec3(v.x * k - v.y * s, v.x * s + v.y * k, v.z); }
  float sd(){ return sign(position.x) * uPintu * 1.75; }
  vec3 arah(vec3 v){ return aSendi > 0.5 && aSendi < 1.5 ? dn(v, -sd()) : v; }
  vec3 letak(vec3 p){ if (aSendi < 0.5) return p; if (aSendi > 1.5) return vec3(p.x, p.y * mix(0.6, 1.0, uPintu) - 0.1 - uPintu * 1.4 - uJatuh * 16.0, p.z); vec3 e = vec3(sign(p.x) * 1.72, -1.45, 0.0); return e + dn(p - e, -sd()); }` } }
