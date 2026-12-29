// Misi 5.1, Antartika: Camar kutub, inti tua, hutan purba di dalam es, hewan kecil, dan tenda Direktorat.
import * as THREE from 'three'
import { hot } from '../../glsl'
import { Builder, box, join, plate, ring, tube, type V } from '../../shape'
import { acak, licin, tabung, type Ruas } from '../../laguna/loft'
import { ATAS, B, SAMPING, SARANG, licinkan, nada, tempel, type Rancangan } from '../fase3/alat'
import { CAMAR, CAT_CAMAR, GERAK, camar } from '../fase3/camar'
import { orangJauh } from '../fase3/kapal'
import { mata } from '../fase3/teknologi'
import { LOGO_GLSL, WARNA_LOGO } from '../fase4/logo'
import { TEMBUS, denganSendi } from '../fase4/islandia'

/** es: biru gelap di dalam, tepinya terang. Dipakai semua benda es di 5.1 */
export const ES = (t = 't') => `ramp(${hot('#1b3350')}, ${hot('#33608a')}, ${hot('#79aac2')}, ${hot('#e4eee8')}, ${t})`
const SALJU = (t = 't + 0.3') => `ramp(${hot('#8f8fb8')}, ${hot('#b9b6d2')}, ${hot('#e6dfe6')}, ${hot('#fff6ec')}, ${t} + (b.g - 0.5) * 0.4)`

// --- inti tua: telur amber 3 m yang redup, di dalam kulit yang sudah membatu dan retak. Lebih tua dan lebih kasar daripada teknologi musuh lain
const kulitTua = (b: Builder, x: number, y: number, z: number, k: number) => {
  licinkan(b, licin([[x, y - 1.5 * k, z, 0.2 * k], [x, y - 1.3 * k, z, 0.62 * k], [x, y - 0.7 * k, z, 1.0 * k], [x, y, z, 1.14 * k], [x, y + 0.7 * k, z, 0.98 * k], [x, y + 1.3 * k, z, 0.58 * k], [x, y + 1.55 * k, z, 0.14 * k]], 16), B.Sarang)
  // lima pelat batu melingkar tidak rata, dan akar yang patah di bawahnya
  for (let i = 0; i < 5; i++) { const a = i * 1.2566 + 0.2, w = 0.42 - (i % 2) * 0.08, t0 = -1.42 + (i % 3) * 0.16, t1 = 0.7 + (i % 2) * 0.75, K = 7; b.loft(Array.from({ length: K }, (_, j): V[] => { const t = t0 + ((t1 - t0) * j) / (K - 1), r = (1.2 * Math.sqrt(Math.max(0.04, 1 - (t / 1.6) ** 2)) + 0.05) * k, l = w * (1 - (j / (K - 1)) ** 3 * 0.75), A = a + 0.25 * t, luar = [-1, 0, 1].map((u): V => [x + Math.cos(A + u * l) * (r + 0.1 * k), y + t * k, z + Math.sin(A + u * l) * (r + 0.1 * k)]), dalam = [1, 0, -1].map((u): V => [x + Math.cos(A + u * l) * r * 0.93, y + t * k, z + Math.sin(A + u * l) * r * 0.93]); return [...luar, ...dalam].reverse() }), B.Toska) }
  for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.6, C = Math.cos(a), D = Math.sin(a), L = 1 + (i % 2) * 0.5; licinkan(b, tabung([[x + C * 0.4 * k, y - 1.3 * k, z + D * 0.4 * k], [x + C * 0.8 * k, y - 1.7 * k, z + D * 0.8 * k], [x + C * (0.7 + L * 0.4) * k, y - (1.8 + L * 0.3) * k, z + D * (0.7 + L * 0.4) * k]], [0.2 * k, 0.14 * k, 0.03 * k], 6), B.Toska) }
}
/** bahan inti tua: Sarang redup, Toska = kulit membatu. uTua 0 = tidur, 1 = terangkat dan menyala */
const AWAL_TUA = `if (m > 11.5) { ${SARANG('vec2(atan(op.z, op.x) * 1.1, op.y)', '0.42', '#6a2f0c')} col *= 0.58 + 0.42 * uTua; if (bayer() < uTua * 0.3) col = ${hot('#fff0c0')}; o = vec4(col, 1.0); return; }
  if (m > 10.5) { col = ramp(${hot('#1f2b36')}, ${hot('#3a4d55')}, ${hot('#6d8683')}, ${hot('#b9cbbd')}, t + (b.g - 0.5) * 0.9); float g = abs(b.r - 0.5); if (g < 0.018) col = uTua > 0.4 ? ${hot('#ffb93c')} : ${hot('#8a5420')}; o = vec4(col, 1.0); return; }`
export const INTI_TUA: Rancangan = { mesin: [], geo: () => { const b = new Builder(); kulitTua(b, 0, 0, 0, 1); return b.geometry() }, cat: { aksen: '#ffb93c', kedua: '#3a4d55', fungsi: 'uniform float uTua;', awal: AWAL_TUA, badan: `col = ${nada('#6d8683')};` }, gerak: { angka: () => ({ uTua: { value: 0 } }), vertex: 'vec3 arah(vec3 v){ return v; } vec3 letak(vec3 p){ return p; }' } }

// --- Camar kutub: rangka Camar yang sama, siap untuk es. Ski, lampu sorot, dan cakar empat jari yang mengambil inti tua. uCakar 0 = terbuka, 1 = menggenggam; uInti 1 = inti sudah di dalamnya
export const CAKAR: V = [0, -4.7, -0.9]
const jariCakar = (b: Builder, tandai: (d: number, n: number, s?: number) => void) => { for (let i = 0; i < 4; i++) { const m = b.mat.length, a = i * 1.5708 + 0.7854, C = Math.cos(a), D = Math.sin(a), q = (r: number, y: number): V => [C * r, y, -0.9 + D * r]; licinkan(b, tabung([q(0.55, -3.1), q(1.75, -3.5), q(2.0, -4.6), q(1.35, -5.9), q(0.75, -6.35)], [0.17, 0.2, 0.18, 0.13, 0.05], 7), i % 2 ? B.Aksen : B.Logam); tandai(m, 11 + i) } }
export const CAMAR_KUTUB: Rancangan = { ...CAMAR, geo: () => camar((b, tandai) => {
  // ski lebar dengan ujung melengkung, terlipat rapat di sisi bawah lambung
  for (const s of [-1, 1]) { for (const [z0, z1] of [[-11.4, 1.0]]) { plate(b, [1.95 * s, -2.1, z0], [2.75 * s, -1.95, z0], [1.95 * s, -2.1, z1], [2.75 * s, -1.95, z1], ATAS, 0.07, 0.07, B.Aksen); licinkan(b, tabung([[2.35 * s, -2.03, z0 + 0.2], [2.35 * s, -1.85, z0 - 0.9], [2.35 * s, -1.3, z0 - 1.5]], [0.36, 0.3, 0.1], 6), B.Aksen); for (const z of [-8, -2.4]) plate(b, [1.8 * s, -1.0, z - 0.4], [1.8 * s, -1.0, z + 0.4], [2.35 * s, -2.0, z - 0.25], [2.35 * s, -2.0, z + 0.25], SAMPING, 0.09, 0.07, B.Logam) }
    // dua lampu sorot di pangkal sayap
    b.loft([ring(3.6 * s, 2.3, -5.6, 0.3, 0.3, 10), ring(3.6 * s, 2.3, -5.1, 0.46, 0.46, 10), ring(3.6 * s, 2.45, -3.9, 0.3, 0.36, 10), ring(3.6 * s, 2.7, -3.0, 0.1, 0.16, 10)], B.Logam); b.loft([ring(3.6 * s, 2.3, -5.68, 0.3, 0.3, 10), ring(3.6 * s, 2.3, -5.58, 0.38, 0.38, 10)], B.Lampu) }
  mata(b, 0, -1.1, -14.4, 0.34); kulitCakar(b); jariCakar(b, tandai); const m = b.mat.length; kulitTua(b, ...CAKAR, 0.92); tandai(m, 15) }),
  cat: { ...CAT_CAMAR, aksen: '#f0762a', kedua: '#24476a', fungsi: CAT_CAMAR.fungsi + 'uniform float uTua;', awal: CAT_CAMAR.awal + AWAL_TUA.replaceAll('op.z, op.x', 'op.z + 0.9, op.x'),
    // putih salju dengan bidang jingga besar yang mudah dicari di es, dan karet hangat gelap di tepi depan sayap
    badan: CAT_CAMAR.badan + ` if (on.y > 0.5 && ax > 11.0) col = ${nada('#f0762a', 't + 0.1')}; if (op.z > 9.5 && ax < 2.2 && op.y > 1.2) col = ${nada('#f0762a', 't + 0.1')}; if (op.z > 9.0 && op.z < 9.5 && ax < 2.4) col = ${nada('#24476a')}; if (ax > 2.4 && ax < 16.0 && op.z < -3.3 + max(0.0, ax - 7.2) * 0.19 && op.z > -6.0) col = ${nada('#3a3f52')}; if (ax < 2.4 && op.y < -0.55 && op.z < 8.0) col = ${nada('#24476a')};` },
  gerak: (() => { const G = GERAK(0); return { angka: () => ({ ...G.angka(), uCakar: { value: 0 }, uInti: { value: 0 }, uTua: { value: 0.5 } }), vertex: G.vertex.replace('vec3 arah(', 'vec3 arahCamar(').replace('vec3 letak(', 'vec3 letakCamar(') + /* glsl */ `
  uniform float uCakar, uInti; vec3 jari(vec3 v, float a, float s){ float C = cos(a), D = sin(a), r = v.x * C + v.z * D, q = -v.x * D + v.z * C, k = cos(s), n = sin(s), r2 = r * k - v.y * n, y = r * n + v.y * k; return vec3(r2 * C - q * D, y, r2 * D + q * C); }
  float bukaan(){ return (1.0 - uCakar) * 0.62; } float sudutJari(){ return (aSendi - 11.0) * 1.5708 + 0.7854; }
  vec3 arah(vec3 v){ return aSendi > 14.5 ? v : aSendi > 10.5 ? jari(v, sudutJari(), bukaan()) : arahCamar(v); }
  vec3 letak(vec3 p){ if (aSendi > 14.5) return uInti > 0.5 ? p : vec3(0.0, -3.0, -0.9); if (aSendi > 10.5) { float a = sudutJari(); vec3 e = vec3(cos(a) * 0.55, -3.1, -0.9 + sin(a) * 0.55); return e + jari(p - e, a, bukaan()); } return letakCamar(p); }` } })() }
function kulitCakar(b: Builder) { b.loft([ring(0, -2.5, -1.9, 0.5, 0.3, 10), ring(0, -2.6, -0.9, 0.8, 0.42, 10), ring(0, -2.5, 0.1, 0.5, 0.3, 10)], B.Logam); tube(b, 0, -0.9, -3.35, -2.7, 0.62, 0.75, B.Bingkai, 12); tube(b, 0, -0.9, -3.5, -3.3, 0.4, 0.5, B.Aksen, 12) }

// --- tumbuhan dan serangga purba; hijau, warna yang sudah lama tidak ada di dunia ini
/** daun dua sisi memakai bahan Ban dan tidak punya garis tepi */
export const DAUN = (angka: () => Record<string, THREE.IUniform> = () => ({})): NonNullable<Rancangan['gerak']> => { const g = TEMBUS(angka); return { ...g, vertex: g.vertex.replace('aMat > 4.5 && aMat < 5.5', 'aMat > 4.5 && aMat < 5.5 || aMat > 8.5 && aMat < 9.5') } }
const WARNA_DAUN = `if (m > 8.5 && m < 9.5) { float s = fract(op.x * 1.7 + op.z * 2.3); o = vec4(ramp(${hot('#1f4a34')}, ${hot('#357a3e')}, ${hot('#62ad48')}, ${hot('#b6d96a')}, 0.9 + abs(dot(N, L)) * 1.1 + (s - 0.5) * 0.5 + N.y * 0.3), 1.0); return; }`
/** satu pelepah pakis yang melengkung, dengan anak daun di kedua sisinya */
function pelepah(b: Builder, p: V, a: number, L: number, naik: number, mat: number, n = 6) { const C = Math.cos(a), D = Math.sin(a), q = (t: number): V => [p[0] + C * L * t, p[1] + naik * Math.sin(t * 2.5) - L * 0.34 * t * t, p[2] + D * L * t]; for (let i = 0; i < n; i++) { const t0 = 0.08 + (i / n) * 0.9, t1 = t0 + 1.15 / n, A = q(t0), Z = q(t1), w = L * 0.26 * Math.sin(Math.min(1, t0 * 0.85 + 0.2) * Math.PI) + 0.16; for (const s of [-1, 1]) { const u: V = [A[0] - D * w * s + C * w * 0.5, A[1] - w * 0.28, A[2] + C * w * s + D * w * 0.5]; b.part([[A, Z, u], [A, u, Z]], mat) } } }
function pakis(b: Builder, x: number, y: number, z: number, h: number, r: () => number, batang = true) { if (batang) licinkan(b, tabung([[x, y, z], [x + h * 0.05, y + h * 0.5, z], [x + h * 0.02, y + h, z]], [h * 0.06, h * 0.045, h * 0.05], 7), B.Bingkai); const n = 9, T: V = [x + (batang ? h * 0.02 : 0), y + (batang ? h : 0.1), z]; for (let i = 0; i < n; i++) pelepah(b, T, (i / n) * 6.283 + r() * 0.4, h * (0.55 + r() * 0.2), h * 0.24, B.Ban) }
/** capung raksasa, berhenti di tengah kepakan; rentang sayap 2 k */
function capung(b: Builder, x: number, y: number, z: number, k: number, a: number) { const q = new Builder(); licinkan(q, licin([[0, 0, -0.55, 0.06], [0, 0, -0.42, 0.13], [0, 0.03, -0.2, 0.12], [0, 0, 0.1, 0.06], [0, -0.05, 0.9, 0.045], [0, -0.05, 1.1, 0.02]], 7), B.Aksen); for (const s of [-1, 1]) for (const [z0, naik] of [[-0.25, 0.32], [0, 0.12]]) plate(q, [0.06 * s, 0.1, z0 - 0.08], [0.06 * s, 0.1, z0 + 0.12], [1 * s, 0.1 + naik, z0 - 0.02], [0.96 * s, 0.1 + naik, z0 + 0.22], ATAS, 0.015, 0.01, B.Putih); tempel(b, q, new THREE.Matrix4().makeRotationY(a).scale(new THREE.Vector3(k, k, k)).setPosition(x, y, z)) }
/** hewan kecil berbulu yang meringkuk, tidur di antara akar. Kelopak matanya bagian Lampu, dibuka lewat uMata */
function hewan(b: Builder, x: number, y: number, z: number, k: number) {
  const P = (q: Ruas[]): Ruas[] => q.map(([X, Y, Z, r, s]) => [x + X * k, y + Y * k, z + Z * k, r * k, (s ?? r) * k])
  const bola = (X: number, Y: number, Z: number, rx: number, ry: number, rz: number, m: number) => licinkan(b, new THREE.SphereGeometry(1, 14, 10).scale(rx * k, ry * k, rz * k).translate(x + X * k, y + Y * k, z + Z * k), m)
  bola(0.12, 0.6, 0.42, 1.0, 0.6, 0.72, B.Aksen); bola(0.72, 0.52, 0.0, 0.58, 0.52, 0.66, B.Aksen); bola(-0.5, 0.48, 0.28, 0.52, 0.44, 0.52, B.Aksen)
  // ekor tebal yang memeluk badannya
  licinkan(b, tabung(P([[1.05, 0.3, -0.2, 0], [0.95, 0.24, -0.95, 0], [0.2, 0.22, -1.2, 0], [-0.55, 0.24, -1.0, 0], [-0.95, 0.26, -0.6, 0]]).map(r => [r[0], r[1], r[2]] as V), [0.2 * k, 0.28 * k, 0.3 * k, 0.24 * k, 0.06 * k], 8), B.Kedua)
  // kepala dengan telinga bulat, moncong pendek, dan kaki depan di bawah dagu
  licinkan(b, new THREE.SphereGeometry(0.44, 12, 9).scale(1.02, 0.9, 1.08).scale(k, k, k).translate(x - 0.72 * k, y + 0.46 * k, z - 0.12 * k), B.Aksen); licinkan(b, new THREE.SphereGeometry(0.2, 9, 6).scale(0.9, 0.7, 1.2).scale(k, k, k).translate(x - 0.78 * k, y + 0.34 * k, z - 0.52 * k), B.Putih); licinkan(b, new THREE.SphereGeometry(0.06, 6, 4).scale(k, k, k).translate(x - 0.79 * k, y + 0.38 * k, z - 0.74 * k), B.Gelap)
  for (const s of [-1, 1]) { licinkan(b, new THREE.SphereGeometry(0.17, 8, 6).scale(1, 1, 0.5).scale(k, k, k).translate(x + (-0.72 + 0.3 * s) * k, y + 0.84 * k, z - 0.02 * k), B.Kedua); licinkan(b, new THREE.SphereGeometry(0.095, 8, 6).scale(k, k, k).translate(x + (-0.75 + 0.2 * s) * k, y + 0.5 * k, z - 0.5 * k), B.Lampu); bola(-0.72 + 0.17 * s, 0.13, -0.42, 0.13, 0.11, 0.26, B.Putih) }
}
const HIJAU = { aksen: '#8a6a3f', kedua: '#3f8a4a', putih: nada('#e8efd0'), awal: WARNA_DAUN, badan: `col = ${nada('#5aa84a', 't + (b.g - 0.5) * 0.5')};` }
export const PAKIS: Rancangan = { mesin: [], geo: () => { const b = new Builder(), r = acak(3); pakis(b, 0, 0, 0, 9, r); pakis(b, 3.6, 0, 1.4, 5, r); for (const [x, z] of [[-2.6, 1.8], [-1.6, -2.4], [2.4, -2]]) pakis(b, x, 0, z, 3.4, r, false); capung(b, -3.6, 7.6, -2.2, 1.7, 0.7); return b.geometry() }, cat: HIJAU, gerak: DAUN() }
/** kelopak mata: di bawah ambang uMata tampak sebagai garis tidur */
const MATA = (y: string) => `if (abs(op.y - (${y})) > 0.0085 + 0.09 * uMata) col = ${nada('#8a6a3f')}; else col = uMata > 0.25 ? (abs(fract(op.y * 3.0) - 0.5) < 2.0 ? ${hot('#2a1a14')} : col) : ${hot('#3a2418')};`
export const HEWAN: Rancangan = { mesin: [], geo: () => { const b = new Builder(); hewan(b, 0, 0, 0, 1); for (const [p, r] of [[[[-1.9, -0.1, 2.4], [-1.5, 0.35, 1.3], [-1.6, 0.3, -0.2], [-2.2, 0, -1.8]], 0.3], [[[1.9, -0.1, -2.0], [1.9, 0.35, -0.6], [2.0, 0.2, 0.9]], 0.24]] as [V[], number][]) licinkan(b, tabung(p, r, 7), B.Bingkai); return b.geometry() }, cat: { aksen: '#c08a55', kedua: '#8a5a38', putih: nada('#f0dcc0'), fungsi: 'uniform float uMata;', badan: `col = ${nada('#5aa84a')};`, kanopi: MATA('0.5'), garis: `if (fract(atan(op.x, op.z) * 2.4) < 0.34) col *= 0.72;` }, gerak: { angka: () => ({ uMata: { value: 0 } }), vertex: 'vec3 arah(vec3 v){ return v; } vec3 letak(vec3 p){ return p; }' } }

// --- hutan di dalam es: satu "halaman buku", 40 x 26 m. Bingkai es, isi damar bening, dan hutan hijau yang berhenti. Ditempel berderet di dinding retakan; muka depannya -Z
export const HUTAN_ES = [31, 57, 88].map((benih): Rancangan => ({ mesin: [], geo: () => { const b = new Builder(), r = acak(benih)
  // pecahan es yang membingkai, tidak rata
  const tepi: [number, number][] = Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * 6.283; return [Math.cos(a) * (18.5 + r() * 3) * (1 + 0.12 * Math.sin(a * 2) ** 2), 13 + Math.sin(a) * (11.6 + r() * 2)] })
  for (let i = 0; i < 16; i++) { const [x0, y0] = tepi[i], [x1, y1] = tepi[(i + 1) % 16], k = 1.24 + r() * 0.16, z = -2.5 - r() * 2, o = (x: number, y: number, s: number, Z: number): V => [x * s, 13 + (y - 13) * s, Z]; join(b, [o(x0, y0, 1, -1.2), o(x1, y1, 1, -1.2), o(x1, y1, k, z), o(x0, y0, k, z)], [o(x0, y0, 0.98, 7), o(x1, y1, 0.98, 7), o(x1, y1, k + 0.1, 7), o(x0, y0, k + 0.1, 7)], B.Toska) }
  b.part([[...tepi].reverse().map(([x, y]): V => [x * 1.02, 13 + (y - 13) * 1.02, 6.6])], B.Gelap)
  for (let i = 0; i < 4; i++) pakis(b, -13 + i * 8.4 + r() * 3, 3 + r() * 1.5, 1 + r() * 3.4, 7 + r() * 5, r); for (let i = 0; i < 5; i++) pakis(b, -15 + i * 7 + r() * 3, 3, -0.2 + r() * 2, 3 + r() * 2, r, false)
  const x = -4 + r() * 8; licinkan(b, tabung([[x, 1.6, 4], [x + 0.6, 12, 4.4], [x - 0.4, 24, 4.2]], [1.5, 1.05, 0.9], 9), B.Bingkai); capung(b, -9 + r() * 5, 17 + r() * 3, 0.6, 2.6, r() * 3); capung(b, 7 + r() * 5, 14 + r() * 4, 1.4, 1.9, r() * 3)
  // muka damar
  b.part([[...tepi].reverse().map(([x, y]): V => [x, y, -1.1])], B.Kaca); return b.geometry() },
  cat: { ...HIJAU, awal: WARNA_DAUN + `if (m > 4.5 && m < 5.5) { float q = b.r + 0.4 * sin(op.x * 0.35 + op.y * 0.2), kilap = fract((op.x + op.y * 0.7) * 0.036 + 0.35); bool k = kilap > 0.955 && bayer() < 0.55; if (!k && bayer() > 0.2 + 0.4 * smoothstep(0.7, 1.1, length((op.xy - vec2(0.0, 13.0)) / vec2(20.0, 13.0)))) discard; o = vec4(k ? ${hot('#fff0c4')} : q > 0.6 ? ${hot('#ffc95e')} : ${hot('#e8952a')}, 1.0); return; }
    if (m > 10.5 && m < 11.5) { o = vec4(on.y > 0.75 ? ${SALJU()} : ${ES('t + (b.g - 0.5) * 0.8')}, 1.0); return; } if (m > 7.5 && m < 8.5) { o = vec4(b.g + (op.y - 13.0) * 0.02 > 0.5 ? ${hot('#f0b048')} : ${hot('#d98f30')}, 1.0); return; }` },
  gerak: DAUN() }))

// --- bongkah es yang patah dari dinding, tiga ukuran dalam satu bentuk, dan celah miring: dua lempeng yang hampir bertemu
export const BONGKAH_ES: Rancangan = { mesin: [], geo: () => { const b = new Builder(), r = acak(12), S = (y: number, k: number, g: number): V[] => Array.from({ length: 7 }, (_, i) => { const a = -(i / 7) * 6.283 + g; return [Math.cos(a) * k * (0.8 + r() * 0.4), y + r() * 1.4, Math.sin(a) * k * (0.7 + r() * 0.4)] }); b.loft([S(-9, 1.5, 0), S(-5, 5, 0.1), S(1, 6.4, 0.2), S(6, 5, 0.3), S(10, 1.8, 0.4)], B.Toska); return b.geometry() }, cat: { aksen: '#79aac2', kedua: '#33608a', badan: `col = ${ES()};`, awal: `if (m > 10.5 && m < 11.5) { o = vec4(on.y > 0.7 ? ${SALJU()} : ${ES('t + (b.g - 0.5) * 0.7')}, 1.0); return; }` } }

// --- pos Direktorat di bibir retakan: tenda lengkung putih, peti, tiang lampu, pagar, dan papan berlogo
export const POS_ES: Rancangan = { mesin: [], geo: () => { const b = new Builder(); const tenda = (x: number, z: number, W: number, T: number, L: number, pintu: number) => { const n = 8, q = (k: number, Z: number): V[] => [...Array.from({ length: n + 1 }, (_, i): V => { const a = Math.PI * (i / n); return [x - Math.cos(a) * W * k, Math.sin(a) ** 0.8 * T * k, Z] })].reverse(); for (let i = 0; i < 5; i++) { const z0 = z - L / 2 + (L * i) / 5, d = L / 5; b.loft([q(0.97, z0), q(1.0, z0 + d * 0.2), q(1.0, z0 + d * 0.8), q(0.97, z0 + d)], i === 2 ? B.Kedua : B.Badan) } box(b, x, 0, z - L / 2 - 0.12, pintu, T * 0.66, 0.3, B.Gelap); box(b, x, T * 0.7, z - L / 2 - 0.2, pintu * 0.9, 0.24, 0.3, B.Lampu) }
  tenda(-9, 4, 6, 5.4, 18, 4.4); tenda(8, 6, 4.4, 4, 12, 3)
  for (const [x, z, k] of [[1, -4, 1.6], [2.6, -3.6, 1.3], [1.6, -5.6, 1.1], [14.6, -2, 1.8]]) { box(b, x, 0, z, k * 1.3, k, k, B.Aksen); box(b, x, k * 0.42, z, k * 1.36, k * 0.16, k * 1.05, B.Gelap) }
  for (let i = 0; i < 9; i++) { const x = -20 + i * 5; licinkan(b, tabung([[x, 0, -12], [x, 2.2, -12]], 0.1, 5), B.Logam); if (i < 8) for (const y of [0.9, 1.9]) licinkan(b, tabung([[x, y, -12], [x + 5, y, -12]], 0.05, 4), B.Aksen); if (i % 3 === 1) { box(b, x + 2.5, 0.7, -12.12, 2.4, 1.6, 0.12, B.Kedua) } }
  for (const x of [-17, 18]) { licinkan(b, tabung([[x, 0, -8], [x, 7, -8]], [0.18, 0.1], 6), B.Logam); box(b, x, 7, -8.2, 1.6, 0.7, 0.6, B.Gelap); box(b, x, 7.1, -8.56, 1.3, 0.5, 0.12, B.Lampu) }
  licinkan(b, tabung([[-2.4, 0, 10], [-2.4, 9, 10]], [0.2, 0.1], 6), B.Logam); licinkan(b, licin([[-2.4, 7.6, 8.7, 0.12], [-2.4, 7.5, 9.0, 1.1], [-2.4, 7.3, 9.5, 1.2], [-2.4, 7.1, 9.9, 0.3]], 10), B.Putih)
  for (const [x, z, a] of [[-3, -7, 0.4], [3.6, -8, 2.8], [-12, -9, 1.2]]) orangJauh(b, x, 0, z, 1.75, a, B.Putih); return b.geometry() },
  cat: { aksen: '#e0843a', kedua: WARNA_LOGO.gelap, putih: nada('#eceaee'), fungsi: LOGO_GLSL, kanopi: `col = ${hot('#e8f2ff')};`, badan: `col = on.y > 0.55 ? ${nada('#f0ecee', 't + 0.4')} : ${nada('#d5d9e2')};`, garis: `if (op.y < 2.5 && op.z < -12.1) { vec2 q = vec2(mod(op.x + 20.0, 5.0) - 2.5, op.y - 1.5); if (logoDir(q / 0.66) > 0.5) col = ${hot(WARNA_LOGO.terang)}; } else if (on.y < 0.7 && ax > 12.0) { if (logoDir((vec2(op.z - 4.0, op.y - 2.3)) / 1.3) > 0.5) col = ${hot(WARNA_LOGO.terang)}; }` } }
