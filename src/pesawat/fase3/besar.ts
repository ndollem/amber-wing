// Pesawat besar Fase 3: Camar (3.2) dan Rajawali (3.4, 3.5), dengan bangkai kapal yang diangkat Camar.
import * as THREE from 'three'
import { Builder, box, mix3, plate, ring, type V } from '../../shape'
import { seed } from '../../story/m21/view'
import { ATAS, B, SAMPING, SARANG, TOSKA, kokpit, licinkan, mesin, nada, tempel, type Rancangan } from './alat'

/** penampang perahu: dasar V, sisi tegak, punggung membulat */
const perahu = (z: number, w: number, atas: number, siku: number, dasar: number): V[] => [[-w * 0.5, atas, z], [-w * 0.92, atas - (atas - siku) * 0.22, z], [-w, siku, z], [0, dasar, z], [w, siku, z], [w * 0.92, atas - (atas - siku) * 0.22, z], [w * 0.5, atas, z]]

// --- Camar: perahu terbang dengan empat baling-baling yang bisa menengadah. Menengadah = mengangkat beban lurus ke atas; mendatar = terbang jauh
/** engsel keempat mesin, untuk memutar baling-baling di game */
export const ENGSEL: V[] = [[-15.4, 3.75, -1.5], [-7.2, 4.35, -1.9], [7.2, 4.35, -1.9], [15.4, 3.75, -1.5]]
export const KILI: V = [0, -2.3, -0.9]
function camar(tegak: number, bilah = true) {
  const b = new Builder()
  b.loft([perahu(-15.2, 0.5, 0.75, -0.05, -0.35), perahu(-13.6, 1.25, 1.75, -0.4, -1.1), perahu(-10.5, 1.95, 2.35, -0.65, -1.9), perahu(-6, 2.25, 2.85, -0.75, -2.2), perahu(1.4, 2.25, 2.85, -0.65, -2.1), perahu(1.5, 2.2, 2.85, -0.35, -1.45), perahu(7, 1.7, 2.8, 0.35, -0.4), perahu(12, 0.95, 3, 1.35, 0.9), perahu(15.6, 0.4, 3.3, 2.2, 2)], B.Badan)
  // paruh kuning dengan titik merah, seperti camar
  b.loft([ring(0, -0.15, -17.6, 0.05, 0.05, 8), ring(0, 0.05, -16.8, 0.3, 0.3, 8), ring(0, 0.2, -15.2, 0.52, 0.52, 8)], B.Aksen); for (const s of [-1, 1]) b.loft([ring(0.3 * s, -0.1, -16.5, 0.05, 0.08, 6), ring(0.36 * s, -0.12, -16.2, 0.12, 0.13, 6), ring(0.4 * s, -0.1, -15.9, 0.05, 0.08, 6)], B.Kedua)
  kokpit(b, -11.6, 2.25, 1.1); b.loft([ring(0, 2.3, -9.1, 1.2, 0.95, 12), ring(0, 2.6, -6, 0.9, 0.6, 12), ring(0, 2.7, -2, 0.3, 0.3, 12)], B.Badan)
  for (const s of [-1, 1]) {
    // sayap camar: naik di pangkal, lalu melandai turun ke ujung hitam
    const a0: V = [1.3 * s, 2.5, -4.6], a1: V = [1.3 * s, 2.5, 2.2], k0: V = [7.2 * s, 4.45, -3.9], k1: V = [7.2 * s, 4.45, 1.5], t0: V = [18.6 * s, 3.45, -1.7], t1: V = [18.6 * s, 3.45, 0.9]
    plate(b, a0, a1, k0, k1, [0, 1, 0], 0.62, 0.46, B.Badan); plate(b, k0, k1, mix3(k0, t0, 0.76), mix3(k1, t1, 0.76), ATAS, 0.46, 0.28, B.Badan); plate(b, mix3(k0, t0, 0.76), mix3(k1, t1, 0.76), t0, t1, ATAS, 0.28, 0.12, B.Gelap)
    // pelampung sayap
    plate(b, [11.4 * s, 3.8, -1.6], [11.4 * s, 3.8, 0.4], [11.4 * s, 0.1, -1.8], [11.4 * s, 0.1, 0.2], SAMPING, 0.14, 0.14, B.Logam); b.loft([ring(11.4 * s, -0.1, -4.4, 0.08, 0.08, 8), ring(11.4 * s, -0.3, -3.2, 0.5, 0.45, 8), ring(11.4 * s, -0.3, 0.6, 0.52, 0.46, 8), ring(11.4 * s, -0.05, 2.6, 0.1, 0.12, 8)], B.Aksen)
    plate(b, [0.3 * s, 3, 12.4], [0.3 * s, 3, 15.6], [5.4 * s, 3.5, 13.4], [5.4 * s, 3.5, 15.6], ATAS, 0.26, 0.16, B.Badan); plate(b, [5.4 * s, 2.5, 12.9], [5.4 * s, 2.5, 15.6], [5.6 * s, 6.3, 14.3], [5.6 * s, 6.3, 16.2], SAMPING, 0.18, 0.1, B.Badan)
    // tabung suar berderet di lambung belakang: tiga baris empat
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) box(b, (1.86 - i * 0.12) * s, 0.75 + j * 0.42, 4.2 + i * 0.85, 0.3, 0.28, 0.5, j === 1 ? B.Aksen : B.Gelap)
  }
  // kerekan di titik berat: rangka, drum, dan lubang perut tempat kabel turun
  box(b, 0, -2.42, -0.9, 1.7, 0.5, 3.2, B.Logam); b.loft([ring(0, -2.3, -1.7, 0.42, 0.42, 10), ring(0, -2.3, -0.1, 0.42, 0.42, 10)], B.Aksen)
  // empat mesin di engselnya
  for (const [i, p] of ENGSEL.entries()) { const q = new Builder(); q.loft([ring(0, 0, 2.3, 0.35, 0.35, 10), ring(0, 0, 1.2, 0.72, 0.76, 10), ring(0, 0, -1.4, 0.82, 0.86, 10), ring(0, 0, -2.2, 0.62, 0.62, 10)], B.Bingkai); q.loft([ring(0, 0, -2.2, 0.5, 0.5, 8), ring(0, 0, -2.8, 0.4, 0.4, 8), ring(0, 0, -3.3, 0.06, 0.06, 8)].reverse().map(r => r), B.Aksen); q.loft([ring(0, -0.62, -1.75, 0.34, 0.2, 8), ring(0, -0.62, -1.2, 0.36, 0.24, 8)], B.Gelap)
    if (bilah) for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.35 + i * 0.4, C = Math.cos(a), D = Math.sin(a), at = (r: number, w: number, z: number): V => [C * r - D * w, D * r + C * w, z]; plate(q, at(0.4, -0.22, -2.6), at(0.4, 0.22, -2.45), at(3.3, -0.34, -2.62), at(3.3, 0.34, -2.5), [0, 0, 1], 0.09, 0.05, B.Gelap); plate(q, at(3.3, -0.34, -2.62), at(3.3, 0.34, -2.5), at(3.85, -0.3, -2.6), at(3.85, 0.3, -2.5), [0, 0, 1], 0.05, 0.04, B.Aksen) }
    tempel(b, q, new THREE.Matrix4().makeRotationX(tegak * Math.PI / 2).setPosition(...p)) }
  return b.geometry()
}
const kacaCamar = () => { const b = new Builder(); b.loft([ring(0, 1.75, -13.5, 0.3, 0.2, 12), ring(0, 2.05, -12.9, 1.05, 0.75, 12), ring(0, 2.3, -11.8, 1.38, 1.05, 12), ring(0, 2.35, -10.2, 1.4, 1.08, 12), ring(0, 2.3, -9.1, 1.22, 0.96, 12)], B.Kaca); return b.geometry() }
/** putih dan kelabu burung camar, garis air biru tua, jendela bundar menyala */
const CAT_CAMAR = {
  badan: `col = ${nada('#f3ece4', 't + 0.2')}; if (N.y > 0.45 && (ax > 2.3 || op.z > -4.0 && op.y > 2.4)) { col = ${nada('#9aa3b8')}; if (ax > 2.3 && ax < 14.0) { vec2 q = vec2(ax * 0.55, (op.z + 4.0) * 0.8); if (abs(length(vec2(fract(q.x + mod(floor(q.y), 2.0) * 0.5) - 0.5, fract(q.y))) - 0.42) < 0.05) col = ${nada('#77819c')}; } }
    if (ax < 2.4 && op.y < -0.55 && op.z < 8.0) col = ${nada('#3b5a7a')}; else if (ax < 2.4 && op.y < -0.3 && op.z < 8.0) col = ${nada('#ffb03a')};
    if (ax > 1.2 && ax < 2.4 && op.y > 0.2 && op.y < 1.5 && op.z > -5.4 && op.z < 3.2) { vec2 q = vec2(mod(op.z + 5.4, 1.75) - 0.87, op.y - 0.85); float r = length(q); if (r < 0.3) col = vec3(1.0, 0.85, 0.54); else if (r < 0.42) col = ${nada('#3b5a7a')}; }
    if (op.z > 12.0 && op.y > 5.2) col = ${nada('#2b2f4d')}; if (ax < 2.4) for (int i = 0; i < 4; i++) if (abs(op.z - (float[4](-8.6, -6.0, 3.6, 9.5))[i]) < 0.05) col *= 0.8;`,
  aksen: '#ffb03a', kedua: '#d8402c' }
export const CAMAR: Rancangan = { geo: () => camar(0), kaca: kacaCamar, cat: CAT_CAMAR, lampu: [-7.4, 0.75, 1.9, 2.5], mesin: [], ujung: [18.6, 3.45, 0] }
export const CAMAR_ANGKAT: Rancangan = { ...CAMAR, geo: () => camar(1) }
/** badan saja, supaya baling-balingnya bisa berputar sendiri di game */
export const CAMAR_BADAN = (tegak: number): Rancangan => ({ ...CAMAR, geo: () => camar(tegak, false) })

// --- bangkai kapal: potongan "Kapal mereka" yang sudah ada, patah di tengah. Bagian dalamnya sarang amber
const K = 11.5
/** satu sayap kapal mereka: bentuk aslinya, dirampingkan dan melengkung seperti taring, patah di x sekitar 1,5 */
function taring() {
  const g = seed(), p = g.getAttribute('position') as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setXYZ(i, x * K, (p.getY(i) * 1.5 + 0.34 * x * Math.abs(x)) * K, (p.getZ(i) - 0.5 * Math.max(0, x)) * K * 0.62) } g.computeVertexNormals()
  const q = g.toNonIndexed(), P = q.getAttribute('position') as THREE.BufferAttribute, putus = (z: number, y: number) => 1.6 + 0.9 * Math.sin(z * 0.85 + 1) + 0.5 * Math.sin(z * 2.1 + y), mati = new Set<number>()
  for (let i = 0; i < P.count; i += 3) { let di = 0; for (let j = i; j < i + 3; j++) if (P.getX(j) < putus(P.getZ(j), P.getY(j))) di++; if (di === 3) mati.add(i); else for (let j = i; j < i + 3; j++) P.setX(j, Math.max(P.getX(j), putus(P.getZ(j), P.getY(j)))) }
  const pos: number[] = [], nrm: number[] = [], N = q.getAttribute('normal'); for (let i = 0; i < P.count; i += 3) if (!mati.has(i)) for (let j = i; j < i + 3; j++) { pos.push(P.getX(j), P.getY(j), P.getZ(j)); nrm.push(N.getX(j), N.getY(j), N.getZ(j)) }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); return o
}
function potongan(b: Builder) {
  const luar = taring(); licinkan(b, luar, B.Badan)
  // penampang patahan: sarang amber, dibelah rusuk toska, dengan sisa inti yang menyala
  luar.computeBoundingBox(); const P = luar.getAttribute('position'); let y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < P.count; i++) if (P.getX(i) < 3.4) { y0 = Math.min(y0, P.getY(i)); y1 = Math.max(y1, P.getY(i)); z0 = Math.min(z0, P.getZ(i)); z1 = Math.max(z1, P.getZ(i)) }
  const cy = (y0 + y1) / 2, cz = (z0 + z1) / 2, h = (y1 - y0) / 2, w = (z1 - z0) / 2; licinkan(b, new THREE.SphereGeometry(1, 20, 12).scale(0.9, h * 0.8, w * 0.84).translate(3, cy, cz), B.Kedua)
  for (const k of [-0.55, 0.05, 0.6]) b.loft([ring(2.2, cy, cz + k * w - 0.22, 0.4, h * 0.5, 8), ring(2.3, cy, cz + k * w, 0.55, h * 0.85 * Math.sqrt(1 - k * k), 8), ring(2.2, cy, cz + k * w + 0.22, 0.4, h * 0.5, 8)], B.Badan); licinkan(b, new THREE.IcosahedronGeometry(1.15, 2).translate(2.1, cy, cz - w * 0.25), B.Lampu)
}
const CAT_BANGKAI = { badan: `${TOSKA} if (b.b > 0.66) col = mix(col, ${nada('#7c5a4e')}, 0.6); float retak = abs(fract(op.z * 0.21 + 0.4 * sin(op.x * 0.6 + op.y)) - 0.5); if (retak > 0.488) col = ${nada('#1f3f5c')};`, aksen: '#e0cfa8', kedua: '#eb9a32', garis: SARANG('(abs(on.x) > 0.6 ? op.zy : op.xz)', '1.1') }
/** mencuat dari fjord: patahannya di bawah air, ujungnya menjulang sekitar 25 m, diikat jala penduduk */
export const BANGKAI: Rancangan = { mesin: [], cat: CAT_BANGKAI, geo: () => {
  const a = new Builder(), b = new Builder(); potongan(a); tempel(b, a, new THREE.Matrix4().makeRotationZ(Math.PI / 2 - 0.3))
  // tali jala melingkar dan tegak, dengan pelampung bola
  const P = b.pos.slice(), jari = (y: number, s: number): V => { let x = 0, z = 0, d = -1e9; for (let i = 0; i < P.length; i += 3) if (Math.abs(P[i + 1] - y) < 0.9) { const q = P[i] * Math.cos(s) + P[i + 2] * Math.sin(s); if (q > d) { d = q; x = P[i]; z = P[i + 2] } } return [x + Math.cos(s) * 0.4, y, z + Math.sin(s) * 0.4] }
  const tali = (p: V, q: V) => { const w = new THREE.Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2]), n = Math.abs(w.y) > 0.8 * w.length() ? [1, 0, 0] : [0, 1, 0]; plate(b, p, [p[0] + n[0] * 0.16, p[1] + n[1] * 0.16, p[2]], q, [q[0] + n[0] * 0.16, q[1] + n[1] * 0.16, q[2]], [0, 0, 1], 0.09, 0.09, B.Aksen) }
  const Y = [4, 7, 10, 13], n = 8, T = Y.map(y => Array.from({ length: n }, (_, i) => jari(y, (i / n) * Math.PI * 2))); for (const [j, r] of T.entries()) for (let i = 0; i < n; i++) { tali(r[i], r[(i + 1) % n]); if (j) tali(T[j - 1][i], r[i]) }
  for (let i = 0; i < n; i += 2) { const p = T[0][i]; b.loft([ring(p[0] * 1.15, 0.2, p[2] * 1.15 - 0.6, 0.15, 0.15, 6), ring(p[0] * 1.15, 0.2, p[2] * 1.15, 0.6, 0.6, 6), ring(p[0] * 1.15, 0.2, p[2] * 1.15 + 0.6, 0.15, 0.15, 6)], B.Lampu) }
  return b.geometry() } }
/** digantung: rebah, dibelit empat sabuk ke satu cincin. Cincinnya di titik nol, kabel naik dari sini */
export const BANGKAI_GANTUNG: Rancangan = { mesin: [], cat: CAT_BANGKAI, geo: () => {
  const a = new Builder(), b = new Builder(); potongan(a); let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < a.pos.length; i++) { const k = i % 3; lo[k] = Math.min(lo[k], a.pos[i]); hi[k] = Math.max(hi[k], a.pos[i]) }
  // memanjang searah terbang, patahannya di belakang
  tempel(b, a, new THREE.Matrix4().makeRotationY(Math.PI / 2).multiply(new THREE.Matrix4().makeRotationZ(-0.42)).multiply(new THREE.Matrix4().makeTranslation(-(lo[0] + hi[0]) / 2, -(lo[1] + hi[1]) / 2, -(lo[2] + hi[2]) / 2)).premultiply(new THREE.Matrix4().makeTranslation(0, -10.5, 0)))
  const badan = b.pos.slice(); for (const z of [-3.6, 3.6]) { let x0 = 0, x1 = 0, a0 = -10, a1 = -10, bw = 1e9; for (let i = 0; i < badan.length; i += 3) if (Math.abs(badan[i + 2] - z) < 0.8) { if (badan[i] < x0) { x0 = badan[i]; a0 = badan[i + 1] } if (badan[i] > x1) { x1 = badan[i]; a1 = badan[i + 1] } bw = Math.min(bw, badan[i + 1]) }
    const l: V = [x0 - 0.15, a0, z], r: V = [x1 + 0.15, a1, z], d: V = [0, bw - 0.15, z]; for (const [p, q] of [[[-0.2, 0, 0], l], [[0.2, 0, 0], r], [l, d], [d, r]] as [V, V][]) plate(b, [p[0], p[1], p[2] - 0.18], [p[0], p[1], p[2] + 0.18], [q[0], q[1], q[2] - 0.18], [q[0], q[1], q[2] + 0.18], [0.7, 0.7, 0], 0.1, 0.1, B.Aksen) }
  b.loft([ring(0, 0, -0.35, 0.5, 0.5, 8), ring(0, 0, 0.35, 0.5, 0.5, 8)], B.Logam); return b.geometry() } }
/** kabel dari kerekan Camar ke cincin beban */
export const KABEL = (L: number): Rancangan => ({ mesin: [], cat: CAT_BANGKAI, geo: () => { const b = new Builder(); for (const x of [-0.35, 0.35]) plate(b, [x - 0.07, 0, -0.07], [x + 0.07, 0, -0.07], [x * 0.3 - 0.07, -L, -0.07], [x * 0.3 + 0.07, -L, -0.07], [0, 0, 1], 0.08, 0.08, B.Logam); return b.geometry() } })

// --- Rajawali: pengebom berat berwatak elang bondol. Kepala putih, badan cokelat merah, ekor kipas
export const RUANG_BOM: V[] = [-3.6, -1.2, 1.2, 3.6].flatMap(z => [-0.72, 0.72].map((x): V => [x, -2.1, z]))
function bom(b: Builder, x: number, y: number, z: number) { b.loft([ring(x, y, z - 1.15, 0.06, 0.06, 8), ring(x, y, z - 0.8, 0.36, 0.36, 8), ring(x, y, z + 0.5, 0.36, 0.36, 8), ring(x, y, z + 1.05, 0.12, 0.12, 8)], B.Kedua); b.loft([ring(x, y, z - 0.45, 0.385, 0.385, 8), ring(x, y, z - 0.2, 0.385, 0.385, 8)], B.Aksen); for (const [a, d] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) plate(b, [x + a * 0.1, y + d * 0.1, z + 0.6], [x + a * 0.1, y + d * 0.1, z + 1.15], [x + a * 0.36, y + d * 0.36, z + 0.85], [x + a * 0.36, y + d * 0.36, z + 1.25], [a, -d, 0], 0.03, 0.03, B.Logam) }
function rajawali(buka: boolean) {
  const b = new Builder(), N = 14
  b.loft([ring(0, -0.1, -17.4, 1.35, 1.25, N), ring(0, 0, -15.4, 1.85, 1.8, N), ring(0, 0.1, -11, 2.25, 2.3, N), ring(0, 0.15, -4, 2.4, 2.4, N), ring(0, 0.15, 7, 2.35, 2.35, N), ring(0, 0.6, 14, 1.6, 1.65, N), ring(0, 1.1, 20, 0.7, 0.7, N)], B.Badan)
  // paruh di atas kaca hidung, melengkung ke bawah
  b.loft([ring(0, 0.35, -20.4, 0.12, 0.2, 8), ring(0, 0.85, -19.6, 0.42, 0.42, 8), ring(0, 1.05, -18, 0.8, 0.5, 8), ring(0, 1.15, -15.8, 1, 0.55, 8)], B.Aksen); plate(b, [-0.2, 0.3, -20.45], [0.2, 0.3, -20.45], [-0.05, -0.45, -20.35], [0.05, -0.45, -20.35], [0, 0, 1], 0.18, 0.06, B.Aksen)
  kokpit(b, -13.6, 2.35, 1.05); kokpit(b, -12, 2.35, 1.05); b.loft([ring(0, 2.1, -10.7, 1.05, 0.95, 10), ring(0, 2.2, -7, 0.8, 0.7, 10), ring(0, 2.2, -2, 0.3, 0.4, 10)], B.Badan)
  // kubah bidik di bawah dagu, untuk melihat lurus ke bawah
  b.loft([ring(0, -2.1, -12.6, 0.2, 0.2, 10), ring(0, -2.15, -12, 0.75, 0.62, 10), ring(0, -2.15, -11.2, 0.75, 0.62, 10), ring(0, -2.1, -10.6, 0.2, 0.2, 10)], B.Lampu)
  for (const s of [-1, 1]) {
    const r0: V = [2 * s, 1.5, -7.6], r1: V = [2 * s, 1.5, 3.6], t0: V = [26 * s, 1.2, 4.9], t1: V = [26 * s, 1.2, 8.4]
    plate(b, r0, r1, mix3(r0, t0, 0.82), mix3(r1, t1, 0.82), ATAS, 0.85, 0.32, B.Badan); plate(b, mix3(r0, t0, 0.82), mix3(r1, t1, 0.82), t0, t1, ATAS, 0.32, 0.12, B.Putih)
    for (const [x, z] of [[8.4, -4.2], [15.6, -0.8]]) { plate(b, [x * s, 1.3, z + 0.4], [x * s, 1.3, z + 4.4], [x * s, -0.2, z - 0.4], [x * s, -0.2, z + 3], SAMPING, 0.2, 0.2, B.Logam); b.loft([ring(x * s, -0.75, z - 2.6, 1.12, 1.12, 12), ring(x * s, -0.75, z - 2, 1.26, 1.26, 12), ring(x * s, -0.75, z + 1.6, 1.16, 1.16, 12), ring(x * s, -0.7, z + 3, 0.9, 0.9, 12)], B.Kedua); b.loft([ring(x * s, -0.75, z - 2.68, 0.98, 0.98, 12), ring(x * s, -0.75, z - 2.4, 0.98, 0.98, 12)], B.Gelap); b.loft([ring(x * s, -0.75, z - 3.1, 0.05, 0.05, 8), ring(x * s, -0.75, z - 2.5, 0.36, 0.36, 8)], B.Aksen); mesin(b, x * s, -0.7, z + 4.2, 0.74, 1.2) }
    const f0: V = [1.1 * s, 1.6, 13.4], f1: V = [1.1 * s, 1.6, 18.6], g0: V = [2.9 * s, 7, 18], g1: V = [2.9 * s, 7, 20.6]
    plate(b, f0, f1, mix3(f0, g0, 0.8), mix3(f1, g1, 0.8), [1, -0.3 * s, 0], 0.3, 0.16, B.Badan); plate(b, mix3(f0, g0, 0.8), mix3(f1, g1, 0.8), g0, g1, [1, -0.3 * s, 0], 0.16, 0.08, B.Putih)
    // pintu ruang bom
    if (buka) plate(b, [1.35 * s, -2, -5.2], [1.35 * s, -2, 5.2], [2.3 * s, -3.7, -5.2], [2.3 * s, -3.7, 5.2], [0.87, 0.5 * s, 0], 0.09, 0.09, B.Logam)
  }
  // ekor kipas: lima helai bulu
  for (let i = -2; i <= 2; i++) { const a = i * 0.34, q = (r: number, d: number): V => [Math.sin(a + d) * r, 1.1 - Math.abs(i) * 0.12, 15.6 + Math.cos(a + d) * r]; plate(b, q(1.4, -0.3), q(1.4, 0.3), q(8.2, -0.155), q(8.2, 0.155), ATAS, 0.24, 0.1, i % 2 ? B.Kedua : B.Badan) }
  if (buka) { box(b, 0, -2.36, 0, 2.7, 0.3, 10.4, B.Gelap); for (const p of RUANG_BOM) bom(b, p[0], p[1] - 0.45, p[2]) } else { b.loft([ring(0, -1.9, -5.6, 0.9, 0.3, 8, 0.6), ring(0, -1.95, -4.8, 1.35, 0.6, 8, 0.6), ring(0, -1.95, 4.8, 1.35, 0.6, 8, 0.6), ring(0, -1.9, 5.8, 0.9, 0.3, 8, 0.6)], B.Logam); box(b, 0, -2.6, 0, 0.1, 0.12, 9.4, B.Gelap) }
  return b.geometry()
}
/** kaca hidung untuk pembidik, dan kaca kokpit */
const kacaRajawali = () => { const b = new Builder(); b.loft([ring(0, -0.35, -19.3, 0.2, 0.2, 12), ring(0, -0.3, -18.9, 0.75, 0.72, 12), ring(0, -0.2, -18.1, 1.16, 1.08, 12), ring(0, -0.1, -17.4, 1.34, 1.24, 12)], B.Kaca); b.loft([ring(0, 1.9, -15.7, 0.3, 0.2, 12), ring(0, 2.1, -15, 0.92, 0.75, 12), ring(0, 2.3, -13.6, 1.12, 1.05, 12), ring(0, 2.3, -11.8, 1.12, 1.05, 12), ring(0, 2.2, -10.7, 1.0, 0.9, 12)], B.Kaca); return b.geometry() }
const CAT_RAJAWALI = {
  badan: `col = b.b > 0.56 ? ${nada('#8f4e35')} : ${nada('#a35d3d')}; if (N.y < -0.35) col = ${nada('#c98f62', 't + 0.6')};
    float tepi = -9.0 + 0.7 * sin(op.y * 4.2) + 0.5 * sin(op.y * 9.0 + ax * 3.0); if (ax < 2.7 && op.z < tepi) col = ${nada('#f3e8da', 't + 0.25')}; else if (ax < 2.7 && op.z < tepi + 0.35) col = ${nada('#5f3346')};
    if (ax < 1.95 && ax > 0.9 && op.z < -14.0 && op.z > -16.6 && op.y > 0.5 && op.y < 1.3) col = ${nada('#5f3346')};
    if (ax > 2.7 && op.z < 12.0) { float back = 3.6 + (ax - 2.0) * 0.2 - op.z; vec2 q = vec2(ax * 0.62, back * 0.55); float r = floor(q.y), x = fract(q.x + mod(r, 2.0) * 0.5) - 0.5, l = length(vec2(x, 1.0 - fract(q.y))); if (q.y < 3.0) { col = l < 0.62 ? ${nada('#7a4032')} : ${nada('#5a2f35')}; if (l > 0.56 && l < 0.66) col = ${nada('#e0a868')}; } }
    if (ax < 2.7 && op.z > -8.0 && op.z < 13.0) for (int i = 0; i < 4; i++) if (abs(op.z - (float[4](-6.4, -1.0, 6.2, 11.0))[i]) < 0.06) col *= 0.78;`,
  aksen: '#ffb03a', kedua: '#5f3346', putih: nada('#f3e8da', 't + 0.2'), kanopi: `col = ${nada('#ffc95e', 't + 0.4')};` }
export const RAJAWALI: Rancangan = { geo: () => rajawali(false), kaca: kacaRajawali, cat: CAT_RAJAWALI, lampu: [-6.9, 0.3, 2.3, 2.7], mesin: [[-15.6, -0.7, 3.4, 0.74], [-8.4, -0.7, 0, 0.74], [8.4, -0.7, 0, 0.74], [15.6, -0.7, 3.4, 0.74]], ujung: [26, 1.2, 7] }
export const RAJAWALI_BUKA: Rancangan = { ...RAJAWALI, geo: () => rajawali(true) }
export const BOM: Rancangan = { geo: () => { const b = new Builder(); bom(b, 0, 0, 0); return b.geometry() }, cat: CAT_RAJAWALI, mesin: [] }
