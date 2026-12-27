// Desa nelayan di atas air yang terbungkus damar (misi 2.3). Satuan dunia: orang dewasa setinggi 5, lantai di y = 0, air di y = -9.
// Letak rumah dan titiannya sama dengan yang ada di game, supaya kamera dan jalan para sosok tidak perlu diubah.
import * as THREE from 'three'
import { COMMON, FRAG, HOT_AMBER, c, hot, type Uniforms } from '../glsl'
import { soloOutline } from '../jet'
import { HAZE } from '../world'
import { strand, toon, type Part } from '../story/toon'
import { acak, licin, tabung, type P3 } from './loft'

export const AIR = -9
/** x, z, putaran; sama dengan view.ts misi 2.3 */
export const RUMAH: [number, number, number][] = [[-58, -34, 0.1], [-20, -44, -0.1], [22, -40, 0.15], [62, -30, -0.2], [-66, 14, 1.5], [68, 16, 1.6], [-30, 48, 3.2], [20, 52, 3.05], [-96, -14, 1.4], [98, -4, 1.7]]
/** pusat x, z, panjang, lebar */
const TITIAN: [number, number, number, number][] = [[0, 4, 176, 9], [0, -18, 9, 35], [0, 27, 9, 38], [-62, -10, 8, 20], [64, -8, 8, 16]]
const KAYU = ['#a37a58', '#94694b', '#b08a66', '#87604a'], TUA = ['#7d5a48', '#6b4a40', '#8c674f'], ATAP = ['#8f6d4d', '#7c5a44', '#a07c56'], KAIN = ['#c8473c', '#e8dcc6', '#4f86a8', '#d99a3a', '#7a9a6a', '#8a5a86']
/** letak anak yang sedang melompat dan arah hadapnya */
export const ANAK: P3 = [18, 2.2, -6.6]
/** tempat sosok berlutut saat merapikan tepi damar: x, z, arah hadap. Dari kamera adegan ia tidak tertutup anak itu */
export const LUTUT = { x: 19.6, z: 1.4, yaw: 0.16 }

/** kumpulan bagian dengan letak bersama */
class Rakit {
  bagian: Part[] = []; private m = new THREE.Matrix4()
  letak(x = 0, y = 0, z = 0, putar = 0, skala = 1) { this.m.makeRotationY(putar).scale(new THREE.Vector3(skala, skala, skala)).setPosition(x, y, z); return this }
  geo(g: THREE.BufferGeometry, color: string, glow = 0) { const q = (g.index ? g.toNonIndexed() : g.clone()).applyMatrix4(this.m); this.bagian.push({ g: q, color, glow }) }
  kotak(x: number, y: number, z: number, w: number, h: number, d: number, warna: string, rx = 0, ry = 0, rz = 0) { this.geo(new THREE.BoxGeometry(w, h, d).applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z)), warna) }
  tiang(a: P3, b: P3, r: number, warna: string, n = 5) { this.geo(tabung([a, b], [r * 1.1, r], n), warna) }
}

/** atap rumbia: beberapa lapis bertumpuk, bubungannya melengkung naik di kedua ujung */
function atap(k: Rakit, r: () => number, w: number, d: number, y: number, h: number, seng: boolean) {
  const lapis = 4, ruas = 6, lengkung = (u: number) => 1.5 * u * u * u * u + 0.5 * u * u
  for (const s of [-1, 1]) for (let i = 0; i < lapis; i++) {
    const v0 = i / lapis, v1 = (i + 1.25) / lapis, pos: number[] = [], P = (u: number, v: number, naik: number): P3 => [u * (w / 2 + 1.4 - v * 0.7 + (i % 2) * 0.3), y + h * Math.max(0, 1 - v) ** 1.12 + lengkung(u) * (1 - v * 0.55) + naik - (v > 1 ? (v - 1) * h * 0.55 : 0), s * (v * (d / 2 + 2.7) + 0.05)]
    for (let q = 0; q < ruas; q++) { const u0 = (q / ruas) * 2 - 1, u1 = ((q + 1) / ruas) * 2 - 1, j = (r() - 0.5) * 0.05, a = P(u0, v0, 0.5), b = P(u1, v0, 0.5), e = P(u1, v1 + j, 0.42), f = P(u0, v1 + j, 0.42), e2 = P(u1, v1 + j, -0.1), f2 = P(u0, v1 + j, -0.1)
      for (const t of [[a, f, e], [a, e, b], [f, f2, e2], [f, e2, e]]) for (const p of t) pos.push(...p)
      if (q === 0 || q === ruas - 1) { const [m, n2, z] = q ? [b, e, e2] : [a, f, f2]; pos.push(...m, ...n2, ...z) } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); k.geo(g, seng ? ['#a06a55', '#8e8490', '#b0785a', '#7f7684'][(i + (s > 0 ? 1 : 0)) % 4] : ATAP[(i + (s > 0 ? 1 : 0)) % 3])
  }
  // bubungan, dan kayu bersilang di ujungnya
  k.geo(licin(Array.from({ length: 7 }, (_, i) => { const u = (i / 6) * 2 - 1; return [u * (w / 2 + 1.9), y + h + 0.75 + lengkung(u), 0, 0.42, 0.5] as [number, number, number, number, number] }), 6), '#6b4a40')
  for (const u of [-1, 1]) for (const s of [-1, 1]) k.tiang([u * (w / 2 + 1.3), y + h - 0.6, s * 1.2], [u * (w / 2 + 1.7), y + h + 4.4, -s * 1.5], 0.2, '#6b4a40')
}

function rumah(k: Rakit, r: () => number, i: number) {
  const w = 19 + (i % 3) * 1.4, d = 13.4, h = 8.6 + (i % 2), pilih = (a: string[]) => a[(r() * a.length) | 0], bawah = 0.55
  // tiang agak miring, dua di antaranya bersilang palang
  for (const x of [-w / 2 + 1, 0, w / 2 - 1]) for (const z of [-d / 2 + 0.4, d / 2 + 2.6]) { const m = (r() - 0.5) * 1.6; k.tiang([x + m, AIR - 5, z + (r() - 0.5)], [x, bawah, z], 0.62, pilih(TUA), 6) }
  for (const z of [-d / 2 + 0.4, d / 2 + 2.6]) { k.tiang([-w / 2 + 1, AIR + 1.4, z], [0, -1, z], 0.26, TUA[1]); k.tiang([w / 2 - 1, AIR + 1.4, z], [0, -1, z], 0.26, TUA[0]) }
  // balok lantai, dan papan lantai yang tidak rata
  for (const z of [-d / 2, 0, d / 2 + 2.4]) k.kotak(0, -0.45, z, w + 3, 0.8, 0.8, TUA[1])
  for (let n = 0; n < 9; n++) k.kotak((r() - 0.5) * 0.7, 0.2, -d / 2 - 0.4 + n * 2.05, w + 3 + r() * 1.2, 0.5, 1.85, KAYU[(n + i) % 4])
  // dinding papan tegak: lebarnya sama, warna dan tebalnya tidak
  const papan = (n: number, f: (t: number) => { x: number; z: number; ry: number } | null) => { for (let q = 0; q < n; q++) { const p = f((q + 0.5) / n - 0.5); if (p) k.kotak(p.x, bawah + h / 2, p.z, 1.94, h - r() * 0.25, 0.4 + r() * 0.3, KAYU[(q * 3 + i + ((r() * 2) | 0)) % 4], 0, p.ry, 0) } }
  const nx = Math.round(w / 2), nz = Math.round(d / 2), dx = 1.4 + (i % 2) * 3
  papan(nx, t => ({ x: t * w, z: -d / 2, ry: 0 })); papan(nx, t => (Math.abs(t * w - dx) < 1.7 ? null : { x: t * w, z: d / 2, ry: 0 }))
  for (const s of [-1, 1]) papan(nz, t => ({ x: s * w / 2, z: t * d, ry: Math.PI / 2 }))
  // segitiga dinding di bawah atap
  for (const s of [-1, 1]) { const g = new THREE.BufferGeometry(), x = s * (w / 2 - 0.1), y = bawah + h - 0.3; g.setAttribute('position', new THREE.Float32BufferAttribute([x, y, -d / 2 - 0.4, x, y, d / 2 + 0.4, x, y + 7, 0], 3)); g.computeVertexNormals(); k.geo(g, KAYU[3]); k.kotak(x + s * 0.1, y + 2.4, 0, 0.3, 1.5, 2.2, '#3a2a3c') }
  // pintu dengan tirai kain, jendela berdaun
  k.kotak(dx, bawah + 3.7, d / 2 - 0.5, 3.2, 7.4, 0.3, '#33243a'); k.kotak(dx, bawah + 7.5, d / 2 + 0.3, 4.4, 0.6, 0.5, TUA[2]); for (const s of [-1, 1]) k.kotak(dx + s * 1.95, bawah + 3.7, d / 2 + 0.3, 0.5, 7.4, 0.5, TUA[2]); k.kotak(dx - 0.7, bawah + 4.4, d / 2 + 0.1, 1.7, 5.8, 0.2, KAIN[i % 6])
  const jendela = (x: number, z: number, ry: number) => { const f = Math.cos(ry), q = Math.sin(ry), at = (a: number, b: number): [number, number] => [x + f * a + q * b, z - q * a + f * b]; let [X, Z] = at(0, 0.25); k.kotak(X, bawah + 5, Z, 3.4, 3.2, 0.3, '#33243a', 0, ry, 0); [X, Z] = at(0, 0.45); k.kotak(X, bawah + 3.3, Z, 4.4, 0.4, 0.8, TUA[2], 0, ry, 0); for (const s of [-1, 1]) { [X, Z] = at(s * 2.5, 0.75); k.kotak(X, bawah + 5, Z, 1.8, 3.3, 0.25, KAIN[(i + 2) % 6], 0, ry - s * 0.65, 0) } }
  jendela(dx > 2 ? -w / 4 : -w / 3.6, d / 2, 0); jendela(w / 2, 0, Math.PI / 2); if (i % 2) jendela(-w / 2, 0, -Math.PI / 2); jendela(-2, -d / 2, Math.PI)
  atap(k, r, w, d, bawah + h - 0.2, 7.2, i % 4 === 2)
  // pagar beranda, tempayan, pot, dan lampu minyak
  for (let q = 0; q <= 4; q++) k.tiang([-w / 2 + (q * w) / 4, 0.4, d / 2 + 3.6], [-w / 2 + (q * w) / 4, q % 4 ? 3 : 8.2, d / 2 + 3.6], q % 4 ? 0.16 : 0.24, TUA[2]); if (i % 3 !== 1) k.kotak(-w / 4 - 0.8, 2.9, d / 2 + 3.6, w / 2 - 1.6, 0.3, 0.3, KAYU[1])
  k.geo(licin([[w / 2 - 2, 0.4, d / 2 + 1.8, 0.6], [w / 2 - 2, 1.1, d / 2 + 1.8, 1.05], [w / 2 - 2, 2, d / 2 + 1.8, 0.95], [w / 2 - 2, 2.5, d / 2 + 1.8, 0.55], [w / 2 - 2, 2.7, d / 2 + 1.8, 0.7]], 8), i % 2 ? '#a8543c' : '#4a7a86')
  k.kotak(-w / 2, 7.2, d / 2 + 3.6, 0.7, 1, 0.7, '#ffd77a'); k.kotak(-w / 2, 7.9, d / 2 + 3.6, 0.95, 0.3, 0.95, '#3a2a3c')
  // tangga ke air
  const tx = w / 2 + 0.6; for (const s of [-0.9, 0.9]) k.tiang([tx + 2.4, AIR - 1, 3 + s], [tx, 1.6, 3 + s], 0.2, TUA[0], 4); for (let q = 0; q < 6; q++) { const t = q / 6; k.kotak(tx + 2.4 * (1 - t) - 0.15, AIR + 0.6 + t * 8.6, 3, 0.3, 0.3, 2, TUA[2]) }
}

function titian(k: Rakit, r: () => number, [x, z, w, d]: [number, number, number, number]) {
  const datar = w > d, L = Math.max(w, d), l = Math.min(w, d), n = Math.round(L / 2.3)
  for (const s of [-1, 1]) datar ? k.kotak(x, -0.5, z + s * l * 0.32, L, 0.6, 0.6, TUA[1]) : k.kotak(x + s * l * 0.32, -0.5, z, 0.6, 0.6, L, TUA[1])
  for (let i = 0; i < n; i++) { if (r() < 0.035) continue; const t = ((i + 0.5) / n - 0.5) * L, p = l + (r() - 0.5) * 1.5, g = (r() - 0.5) * 0.7, m = (r() - 0.5) * 0.09, y = 0.05 + (r() - 0.5) * 0.16; datar ? k.kotak(x + t, y, z + g, 2.05, 0.42, p, KAYU[(r() * 4) | 0], 0, m, 0) : k.kotak(x + g, y, z + t, p, 0.42, 2.05, KAYU[(r() * 4) | 0], 0, m, 0) }
  const m = Math.ceil(L / 19); for (let i = 0; i <= m; i++) for (const s of [-1, 1]) { const t = (i / m - 0.5) * L * 0.96, q = s * l * 0.42, atas = datar && (i + (s > 0 ? 1 : 0)) % 3 === 0 ? 3.4 : 0.6, X = datar ? x + t : x + q, Z = datar ? z + q : z + t; k.tiang([X + (r() - 0.5) * 1.4, AIR - 5, Z + (r() - 0.5) * 1.4], [X, atas, Z], 0.5, TUA[(i + 1) % 3], 6); if (atas > 1) k.geo(new THREE.TorusGeometry(0.62, 0.16, 4, 8).rotateX(Math.PI / 2).translate(X, 1.5, Z), '#e0cfa8') }
}

/** perahu cadik: lunas melengkung, haluan dan buritan naik, dua pengapung bambu */
function perahu(k: Rakit, cat: string, jala: boolean) {
  const n = 12, kulit: number[] = [], dalam: number[] = [], P = (i: number, s: number, h: number, sempit: number): P3 => { const t = (i / n) * 2 - 1, l = Math.sqrt(Math.max(0, 1 - Math.abs(t) ** 2.4)) * 2.1 * sempit; return [s * l * (h > 0.5 ? 1 : 0.45), -1.5 + h * 2.6 + Math.abs(t) ** 3 * (1.2 + h * 1.6), t * 12.5] }
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) for (const [arr, q, dasar] of [[kulit, 1, 0], [dalam, 0.84, 0.3]] as [number[], number, number][]) { const a = P(i, s, dasar, q), b = P(i + 1, s, dasar, q), e = P(i + 1, s, 1, q), f = P(i, s, 1, q), a0: P3 = [0, a[1], a[2]], b0: P3 = [0, b[1], b[2]]; for (const t of [[a, b, e], [a, e, f], [a0, b0, b], [a0, b, a]]) for (const p of t) arr.push(...p) }
  for (const [arr, w] of [[kulit, cat], [dalam, '#8c674f']] as [number[], string][]) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3)); g.computeVertexNormals(); k.geo(g, w) }
  for (const s of [-1, 1]) k.geo(tabung(Array.from({ length: 7 }, (_, i): P3 => P(i * 2, s, 1.02, 1.03)), 0.2, 4), '#e8dcc6')
  for (const z of [-5, 0, 5]) k.kotak(0, 0.7, z, 3.6, 0.25, 1.2, KAYU[0])
  for (const s of [-1, 1]) { k.geo(tabung([[s * 7, -0.5, -8.6], [s * 7, -1.05, -6], [s * 7, -1.05, 6], [s * 7, -0.7, 8.4]], [0.2, 0.38, 0.38, 0.2], 6), '#d9c48a'); for (const z of [-4, 4]) k.geo(tabung([[0, 1.3, z], [s * 4.6, 1.5, z], [s * 6.6, 0.3, z], [s * 7, -0.9, z]], 0.16, 4), TUA[2]) }
  if (jala) { k.geo(new THREE.IcosahedronGeometry(1.5, 1).scale(1, 0.55, 1.4), '#5a8a8a'); k.geo(new THREE.IcosahedronGeometry(1, 1).scale(1.2, 0.6, 1).translate(0.4, 0.2, 2), '#6f9c94') }
  k.tiang([1, 1.2, -7], [-0.8, 1.5, 6], 0.14, '#e0cfa8', 4); k.kotak(-1, 1.5, 7.2, 0.9, 0.16, 2.2, '#e0cfa8', 0, 0.2, 0)
}
/** jemuran: tali di antara dua tiang, pakaian sehari-hari yang berhenti di tengah tiupan angin */
function jemuran(k: Rakit, r: () => number, L: number) {
  const y = 7.6, turun = (t: number) => y - 1 * 4 * t * (1 - t); for (const s of [0, 1]) k.tiang([s * L, -0.5, 0], [s * L, y + 0.6, 0], 0.26, TUA[2], 5)
  k.geo(tabung(Array.from({ length: 7 }, (_, i): P3 => [(i / 6) * L, turun(i / 6), 0], ), 0.1, 3), '#e8dcc6')
  for (let i = 0, x = 1.6; x < L - 2.6; i++) { const j = i % 4, w = [2.6, 3.8, 1.9, 2.4][j], h = [2.7, 3.6, 2.3, 1.6][j], Y = turun((x + w / 2) / L), a = 0.16 + r() * 0.2, q = KAIN[(i * 5 + 1) % 6]; k.kotak(x + w / 2, Y - h / 2, Math.sin(a) * h * 0.5, w, h, 0.14, q, -a); if (j === 0) for (const s of [-1, 1]) k.kotak(x + w / 2 + s * 1.7, Y - 0.6, 0.12, 1.1, 1.1, 0.14, q, -a, 0, s * 0.35); if (j === 1) for (const t of [0.3, 0.6]) k.kotak(x + w / 2, Y - h * t, Math.sin(a) * h * t + 0.1, w + 0.02, 0.34, 0.16, '#f2c230', -a); if (j === 2) { k.kotak(x + 0.45, Y - h - 0.6, Math.sin(a) * h, 0.8, 1.4, 0.14, q, -a); k.kotak(x + w - 0.45, Y - h - 0.6, Math.sin(a) * h, 0.8, 1.4, 0.14, q, -a) } x += w + 0.9 }
}
/** jala yang digantung untuk dikeringkan, dengan pelampung di tepinya */
function jala(k: Rakit) {
  const L = 13, T = 7, P = (u: number, v: number): P3 => [u * L, T - v * (5 + 1.4 * Math.sin(u * Math.PI)) - Math.sin(u * Math.PI) * 0.8, 0.5 * Math.sin(u * 7 + v * 3)]
  for (const u of [0, 0.5, 1]) k.tiang([u * L, -0.5, 0], [u * L, T + 0.5, 0], 0.22, TUA[0], 5)
  const tali = (a: P3, b: P3) => k.geo(tabung([a, b], 0.07, 3), '#8fb8ac')
  for (let i = -5; i < 11; i++) for (const s of [0, 1]) { let dulu: P3 | null = null; for (let v = 0; v <= 5; v++) { const u = (i + (s ? 5 - v : v)) / 10; if (u < 0 || u > 1) { dulu = null; continue } const p = P(u, v / 5); if (dulu) tali(dulu, p); dulu = p } }
  for (let i = 0; i <= 6; i++) { const p = P(i / 6, 1); k.geo(new THREE.IcosahedronGeometry(0.36, 0).translate(...p), i % 2 ? '#e8dcc6' : '#c8473c') }
}
/** para-para ikan asin, bubu, keranjang, dan tumpukan peti */
function pernik(k: Rakit) {
  for (const x of [0, 6]) for (const z of [0, 3.4]) k.tiang([x, 0, z], [x, 3, z], 0.16, TUA[2], 4); k.kotak(3, 3, 1.7, 7, 0.2, 4, '#d9c48a')
  for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) k.geo(licin([[0, 0, -0.75, 0.05], [0, 0, -0.3, 0.26, 0.1], [0, 0, 0.25, 0.16, 0.08], [0, 0, 0.5, 0.05], [0, 0, 0.8, 0.26, 0.05]], 5).translate(0.6 + i * 0.95, 3.25, 0.4 + j * 1.25), '#c9d0cc')
  k.geo(licin([[9, 0.9, -1, 0.3], [9, 0.9, 0, 0.95], [9, 0.9, 1.4, 1], [9, 0.9, 2.4, 0.5]], 7), '#d9b36a'); k.geo(licin([[11.6, 0.2, 0.5, 0.8], [11.6, 1.7, 0.5, 1.15], [11.6, 1.8, 0.5, 0.9]], 8), '#c49a58')
}

/** anak yang sedang melompat ke air: kaus, celana pendek, bertelanjang kaki, matanya terpejam sambil tertawa. Tingginya 4,4 */
function anak() {
  const p: Part[] = [], KULIT = '#b9785a', KAUS = '#5fb4d8', RAMBUT = '#2b2743', isi = (g: THREE.BufferGeometry, color: string) => p.push({ g, color }), bola = (x: number, y: number, z: number, r: number, color: string, sx = 1, sy = 1, sz = 1) => isi(new THREE.SphereGeometry(r, 10, 8).scale(sx, sy, sz).translate(x, y, z), color)
  // kaus longgar yang tersibak angin, celana pendek
  isi(licin([[0, 1.32, -0.02, 0.5, 0.36], [0, 1.45, 0, 0.47, 0.33], [0, 1.9, 0.05, 0.4, 0.28], [0, 2.35, 0.1, 0.45, 0.28], [0, 2.58, 0.1, 0.36, 0.22], [0, 2.7, 0.1, 0.17, 0.15]], 12), KAUS); isi(licin([[0, 1.86, 0.045, 0.425, 0.305], [0, 2.04, 0.065, 0.43, 0.3]], 12), '#f2ead8')
  isi(licin([[0, 1.02, 0, 0.36, 0.28], [0, 1.2, 0, 0.41, 0.31], [0, 1.42, 0, 0.38, 0.27]], 10), '#c8473c'); isi(tabung([[0, 2.62, 0.1], [0, 2.95, 0.12]], 0.12), KULIT)
  // kepala besar anak-anak, rambut terangkat
  bola(0, 3.4, 0.14, 0.52, KULIT, 0.95, 1.04, 0.95); for (const s of [-1, 1]) bola(0.5 * s, 3.36, 0.12, 0.11, KULIT, 0.6, 1, 0.9)
  isi(new THREE.SphereGeometry(0.57, 12, 8, 0, Math.PI * 2, 0, 1.55).rotateX(-0.5).translate(0, 3.47, 0.08), RAMBUT); for (const [x, z, a, b] of [[-0.3, -0.2, -0.35, -0.3], [0, -0.3, 0.02, -0.45], [0.3, -0.18, 0.4, -0.3], [-0.12, 0.12, -0.12, 0.1], [0.2, 0.1, 0.25, 0.05]]) isi(new THREE.ConeGeometry(0.2, 0.62, 5).rotateX(b).rotateZ(-a).translate(x, 4.02, z), RAMBUT)
  // wajah: mata terpejam, mulut tertawa
  for (const s of [-1, 1]) { isi(tabung([[0.3 * s, 3.4, 0.58], [0.2 * s, 3.46, 0.635], [0.1 * s, 3.4, 0.64]], 0.032, 4), RAMBUT); bola(0.3 * s, 3.24, 0.52, 0.09, '#d98a68', 1, 0.6, 0.4) } bola(0, 3.17, 0.6, 0.12, '#6b2f35', 1.2, 0.8, 0.35); bola(0, 3.32, 0.65, 0.05, '#a3664c')
  // lengan terangkat lebar dengan lengan kaus pendek
  for (const s of [-1, 1]) { isi(tabung([[0.34 * s, 2.46, 0.1], [0.62 * s, 2.68, 0.1], [0.8 * s, 2.9, 0.1]], [0.17, 0.2, 0.22]), KAUS); isi(tabung([[0.72 * s, 2.82, 0.1], [1.0 * s, 3.2, 0.12], [1.08 * s, 3.72, 0.26 + s * 0.08]], [0.12, 0.115, 0.085]), KULIT); bola(1.09 * s, 3.84, 0.28 + s * 0.08, 0.13, KULIT, 0.9, 1.1, 0.7); for (const q of [-1, 0, 1]) isi(tabung([[1.09 * s + q * 0.06, 3.9, 0.28 + s * 0.08], [1.1 * s + q * 0.13, 4.1, 0.29 + s * 0.08]], [0.038, 0.028], 4), KULIT) }
  // satu lutut terangkat di depan, kaki lain menendang ke belakang
  const kaki = (x: number, lutut: P3, mata: P3, ujung: P3) => { isi(tabung([[x, 1.14, 0], [(x + lutut[0]) / 2, (1.14 + lutut[1]) / 2, lutut[2] / 2], [x + (lutut[0] - x) * 0.78, 1.14 + (lutut[1] - 1.14) * 0.78, lutut[2] * 0.78]], [0.23, 0.25, 0.27]), '#c8473c'); isi(tabung([[x + (lutut[0] - x) * 0.6, 1.14 + (lutut[1] - 1.14) * 0.6, lutut[2] * 0.6], lutut, mata], [0.15, 0.15, 0.09]), KULIT); isi(tabung([[mata[0], mata[1] + 0.02, mata[2]], [(mata[0] + ujung[0]) / 2, (mata[1] + ujung[1]) / 2, (mata[2] + ujung[2]) / 2], ujung], [0.09, 0.115, 0.05]), KULIT) }
  kaki(-0.22, [-0.36, 1.02, 0.78], [-0.34, 0.28, 0.6], [-0.36, 0.1, 0.92]); kaki(0.22, [0.34, 0.44, 0.02], [0.44, 0.22, -0.78], [0.46, -0.08, -0.98])
  return p
}

/** damar bening: tepinya padat, tengahnya tembus pandang sehingga yang terbungkus tetap terlihat */
const kulitDamar = (u: Uniforms) => new THREE.ShaderMaterial({
  glslVersion: THREE.GLSL3, uniforms: u, transparent: true, depthWrite: false,
  vertexShader: COMMON + /* glsl */ `in float aRapat; out vec3 n, wp; out float rapat; void main(){ rapat = aRapat; n = mat3(modelMatrix) * normal; wp = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }`,
  fragmentShader: COMMON + FRAG + HOT_AMBER + /* glsl */ `in vec3 n, wp; in float rapat; out vec4 o;
  void main(){
    vec3 N = normalize(n), E = normalize(uCam - wp); float f = 1.0 - abs(dot(N, E)), alir = texture(uBrush, vec2(wp.x + wp.z, wp.y * 0.45) / 38.0).g, kilau = dot(reflect(-E, N), normalize(L + vec3(0.0, 0.2, 0.0)));
    // tiga tingkat kepekatan, batasnya di-dither seperti bidang lain
    float q = rapat + smoothstep(0.35, 0.95, f) * 0.75 + smoothstep(0.5, 0.62, alir) * 0.2 + (bayer() - 0.5) * 0.1, a = q < 0.42 ? 0.32 : q < 0.62 ? 0.56 : q < 0.82 ? 0.8 : 1.0;
    vec3 k = amber(0.72 + f * 0.75 + max(0.0, dot(N, L)) * 1.0 + (alir - 0.5) * 1.5 + 0.16 * sin(uTime * 1.1 + wp.x * 0.05));
    if (kilau > 0.975) { k = ${hot('#fff3c8')}; a = 1.0; }
    o = vec4(haze(k, wp, ${HAZE}.0), a);
  }` })
/** gumpalan yang menyelimuti kotak w x h x d, menetes di tepi bawahnya */
function selimut(w: number, h: number, d: number, benih: number, tetes: number) {
  const g = new THREE.SphereGeometry(1, 26, 16).toNonIndexed() as THREE.BufferGeometry, P = g.getAttribute('position'), pow = (v: number, e: number) => Math.sign(v) * Math.abs(v) ** e
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = Math.atan2(z, x), e = 0.62, lipat = 1 + 0.05 * Math.sin(a * 5 + benih) + 0.045 * Math.sin(a * 11 + benih * 2 + y * 4) + 0.03 * Math.sin(y * 9 + a * 2), miring = y > 0 ? 1 - 0.55 * y * y : 1, atas = y > 0 ? 1 - 0.38 * y : 1
    let Y = pow(y, 0.8) * h; if (y < 0) { const t = 0.5 + 0.5 * Math.sin(a * 7 + benih * 3) * Math.sin(a * 3 + benih); Y = -h * Math.min(1, -y * 1.6) - tetes * t * t * Math.max(0, -y) ** 0.7 * (y < -0.92 ? 0.1 : 1) }
    P.setXYZ(i, pow(x, e) * w * lipat, Y, pow(z, e * miring) * d * lipat * atas * (y > 0 ? miring ** 0.5 : 1))
  }
  return haluskan(g)
}
/** normal halus walau titiknya tidak berbagi indeks */
function haluskan(g: THREE.BufferGeometry) {
  g.computeVertexNormals(); const P = g.getAttribute('position'), n = g.getAttribute('normal'), m = new Map<string, number[]>(), key = (i: number) => `${P.getX(i).toFixed(2)},${P.getY(i).toFixed(2)},${P.getZ(i).toFixed(2)}`
  for (let i = 0; i < P.count; i++) { const k = key(i), v = m.get(k) ?? m.set(k, [0, 0, 0]).get(k)!; v[0] += n.getX(i); v[1] += n.getY(i); v[2] += n.getZ(i) }
  for (let i = 0; i < P.count; i++) { const v = m.get(key(i))!, l = Math.hypot(...(v as P3)) || 1; n.setXYZ(i, v[0] / l, v[1] / l, v[2] / l) } return g
}

/** semua yang ada di dalam damar ikut bernada madu */
const keemasan = (hex: string) => { const a = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)), b = [238, 158, 58]; return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * 0.2).toString(16).padStart(2, '0')).join('') }

export function desa(ke: THREE.Object3D, uniforms: Uniforms, /** hanya rumah-rumah ini; kosong = seluruh desa */ pilih?: number[]) {
  const root = new THREE.Group(); ke.add(root); const k = new Rakit(), r = acak(4711), damar = new Rakit(), rapat: number[] = [], bungkus = (g: THREE.BufferGeometry, d: number) => { const dulu = damar.bagian.length; damar.geo(g, '#ffffff'); const n = damar.bagian[dulu].g.getAttribute('position').count; for (let i = 0; i < n; i++) rapat.push(d) }
  const daftar = pilih ?? RUMAH.map((_, i) => i)
  for (const i of daftar) { const [x, z, a] = pilih ? [0, 0, 0] : RUMAH[i]; k.letak(x, 0, z, a); rumah(k, r, i); damar.letak(x, 6.6, z, a); bungkus(selimut(14.4, 13.2, 12.4, i * 1.7, 11), 0.24); if (i % 2 === 0) { damar.letak(x, 0, z, a); bungkus(selimut(3.4, 2.4, 3, i, 1.5).translate(-8, AIR + 0.4, 8.6), 0.5) } }
  if (!pilih) {
    k.letak(); for (const t of TITIAN) titian(k, r, t)
    // damar menggenang di atas titian, dan membalut kaki-kaki tiang
    for (const [x, z, w, d] of [[-34, 4, 15, 5.2], [40, 4, 19, 5], [0, -17, 5, 9], [1, 32, 5, 11], [82, 4, 8, 5.4], [-74, 4, 11, 5.6]]) { damar.letak(x, 0.1, z); bungkus(selimut(w, 0.75, d, x, 5.5), 0.42) }
    for (const [x, z, a, w, j] of [[-33, 17, 0.25, '#c96a4a', 1], [38, 24, -0.2, '#3f7f96', 0], [-9, 62, 1.45, '#e0b34a', 1], [84, -16, 0.5, '#7a9a6a', 0], [-82, 26, -0.6, '#b8493c', 1]] as [number, number, number, string, number][]) { k.letak(x, AIR + 0.9, z, a); perahu(k, w, !!j); damar.letak(x, AIR + 1.2, z, a); bungkus(selimut(3.6, 2.4, 11.4, x, 1), 0.2) }
    k.letak(-46, 0.2, 0.6); jemuran(k, r, 21); k.letak(50, 0.2, 7.6, 0); jemuran(k, r, 17); k.letak(-4.2, 0.2, 38, Math.PI / 2); jala(k); k.letak(-20, 0.2, 1.2); pernik(k); k.letak(74, 0.2, 5); pernik(k); k.letak(30.5, 0.2, 7.9); jala(k)
  }
  for (const p of k.bagian) p.color = keemasan(p.color!)
  const bangunan = toon(root, uniforms, k.bagian, 2); bangunan.wrap.value = 0
  // untaian damar di antara rumah
  const tali: Part[] = pilih ? [] : ([[[-46, 12, -32], [-32, 12, -40], 0.4, 2], [[34, 13, -36], [50, 12, -31], 0.42, 2.4], [[-8, 9, -38], [10, 9, -36], 0.3, 2], [[-52, 11, 14], [-36, 10, 40], 0.36, 3], [[-18, 12, 47], [8, 12, 50], 0.42, 2.4], [[54, 11, 18], [32, 11, 46], 0.36, 3], [[-84, 10, -12], [-70, 12, -26], 0.36, 1.4], [[76, 11, -26], [90, 10, -10], 0.36, 1.4]] as [P3, P3, number, number][]).map(([a, b, q, s]) => ({ g: strand(a, b, q, s), glow: 1 }))
  const untai = tali.length ? toon(root, uniforms, tali, 2) : null
  const tubuh = pilih ? null : anakDamar(root, uniforms)
  // semua damar bening dalam satu mesh, digambar terakhir
  const pos: number[] = [], nrm: number[] = []; for (const p of damar.bagian) { pos.push(...(p.g.getAttribute('position').array as Float32Array)); nrm.push(...(p.g.getAttribute('normal').array as Float32Array)) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setAttribute('aRapat', new THREE.Float32BufferAttribute(rapat, 1))
  const kulit = new THREE.Mesh(g, kulitDamar(uniforms)); kulit.frustumCulled = false; kulit.renderOrder = 4; root.add(kulit)
  return { root, kulit, bangunan, anak: tubuh, segitiga: () => [bangunan, untai, kulit].reduce((n, m) => n + (m ? m.geometry.getAttribute('position').count / 3 : 0), 0) + (tubuh?.segitiga ?? 0) }
}

/** anak itu, garis tepinya, dan tetes damar yang menahannya di udara */
export function anakDamar(ke: THREE.Object3D, uniforms: Uniforms, letak: P3 = ANAK) {
  const root = new THREE.Group(); root.position.set(...letak); root.rotation.y = Math.PI - 0.35; ke.add(root)
  const m = toon(root, uniforms, anak(), 3), tepi = new THREE.Mesh(m.geometry, soloOutline(uniforms, true)); tepi.frustumCulled = false; tepi.renderOrder = 3; root.add(tepi)
  const g = licin([[0, 4.75, 0.1, 0.2, 0.2], [0, 4.55, 0.1, 0.9, 0.7], [0, 3.8, 0.12, 1.6, 1.15], [0, 2.7, 0.1, 1.5, 1.15], [0, 1.5, 0.05, 1.2, 1.2], [0.05, 0.4, 0, 0.95, 1.25], [0.1, -0.8, -0.1, 0.6, 0.7], [0.1, -3.4, -0.2, 0.42, 0.45], [0, -7, -0.3, 0.6, 0.6], [0, -9.6, -0.4, 1.5, 1.4], [0, -11.6, -0.4, 2.8, 2.6]], 16).toNonIndexed(); g.setAttribute('aRapat', new THREE.Float32BufferAttribute(Array.from({ length: g.getAttribute('position').count }, (_, i) => (g.getAttribute('position').getY(i) < -0.4 ? 0.75 : 0.03)), 1))
  const tetes = new THREE.Mesh(g, kulitDamar(uniforms)); tetes.frustumCulled = false; tetes.renderOrder = 5; root.add(tetes)
  const tali = toon(root, uniforms, [{ g: strand([-0.3, 0.6, -0.8], [-1.6, -1.6, -5.6], 0.34, 0.5), glow: 1 }, { g: strand([0.5, 0.4, -0.9], [1.4, -1.6, -5.4], 0.28, 0.6), glow: 1 }, { g: strand([0.1, 1.2, -0.9], [0.2, -1.4, -5.6], 0.42, 0.3), glow: 1 }], 3)
  return { root, segitiga: (m.geometry.getAttribute('position').count * 2 + g.getAttribute('position').count + tali.geometry.getAttribute('position').count) / 3 }
}
