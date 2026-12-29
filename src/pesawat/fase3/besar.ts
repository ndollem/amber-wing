// Pesawat besar Fase 3: Rajawali (3.4, 3.5), dan bangkai kapal yang diangkat Camar (camar.ts).
import * as THREE from 'three'
import { Builder, box, mix3, plate, ring, type V } from '../../shape'
import { seed } from '../../story/m21/view'
import { ATAS, B, SAMPING, SARANG, TOSKA, kokpit, licinkan, nada, tempel, type Cat, type Kait, type Rancangan } from './alat'
import { licin, type Ruas } from '../../laguna/loft'
import { PANEL, antena, bilah, insang, kelopak, mata, serong } from './teknologi'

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
/** bom pembakar 2,6 m. rinci = untuk dilihat dekat; yang di ruang bom dan yang jatuh berderet memakai bentuk ringannya */
function bom(b: Builder, x: number, y: number, z: number, rinci = false) {
  const n = rinci ? 16 : 10, R = (Z: number, r: number): Ruas => [x, y, z + Z, r], putar = (l: Ruas[], m: number, k = n) => licinkan(b, licin(l, k), m)
  putar(rinci ? [R(-1.06, 0.13), R(-1.0, 0.2), R(-0.88, 0.28), R(-0.7, 0.34), R(-0.45, 0.365), R(0.25, 0.365), R(0.45, 0.33), R(0.68, 0.23), R(0.92, 0.13), R(1.14, 0.085)] : [R(-1.06, 0.13), R(-0.86, 0.29), R(-0.5, 0.365), R(0.25, 0.365), R(0.66, 0.24), R(1.12, 0.085)], B.Kedua)
  // pita amber rata dengan kulit
  putar([R(-0.46, 0.34), R(-0.455, 0.374), R(-0.2, 0.376), R(-0.195, 0.34)], B.Aksen)
  // sumbu kuningan dengan baling-baling kecil
  putar([R(-1.3, 0.03), R(-1.26, 0.07), R(-1.14, 0.1), R(-1.05, 0.14)], B.Aksen, 8); if (rinci) { for (const a of [0.4, 2.5, 4.6]) { const C = Math.cos(a), D = Math.sin(a); plate(b, [x + C * 0.03, y + D * 0.03, z - 1.28], [x + C * 0.03, y + D * 0.03, z - 1.22], [x + C * 0.2 - D * 0.05, y + D * 0.2 + C * 0.05, z - 1.3], [x + C * 0.2 + D * 0.05, y + D * 0.2 - C * 0.05, z - 1.22], [0, 0, 1], 0.012, 0.012, B.Logam) } putar([R(-1.06, 0.15), R(-1.02, 0.155)], B.Logam, 10) }
  // empat sirip tipis yang disatukan cincin di ekor
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2, C = Math.cos(a), D = Math.sin(a); plate(b, [x + C * 0.26, y + D * 0.26, z + 0.42], [x + C * 0.07, y + D * 0.07, z + 1.16], [x + C * 0.41, y + D * 0.41, z + 0.78], [x + C * 0.41, y + D * 0.41, z + 1.22], [-D, C, 0], 0.024, 0.018, B.Logam) }
  const m = rinci ? 20 : 10, L = (Z: number, r: number): V[] => Array.from({ length: m }, (_, i) => [x + Math.cos((i / m) * 6.28319) * r, y + Math.sin((i / m) * 6.28319) * r, z + Z]), l0 = L(1.02, 0.43), l1 = L(1.26, 0.42), d0 = L(1.02, 0.4), d1 = L(1.26, 0.39); b.part(l0.flatMap((_, i) => { const j = (i + 1) % m; return [[l0[i], l0[j], l1[j], l1[i]], [d0[j], d0[i], d1[i], d1[j]], [l0[j], l0[i], d0[i], d0[j]], [l1[i], l1[j], d1[j], d1[i]]] }), B.Logam)
  // dua kait gantungan di punggung, dengan pelat penguatnya
  if (rinci) for (const q of [-0.32, 0.32]) { box(b, x, y + 0.35, z + q, 0.13, 0.04, 0.24, B.Logam); licinkan(b, new THREE.TorusGeometry(0.065, 0.02, 5, 10).rotateY(Math.PI / 2).translate(x, y + 0.44, z + q), B.Logam) }
}
export function rajawali(buka: boolean, /** pengait varian Fase 4: menambah bagian sendiri sebelum bentuknya jadi */ damar?: Kait) {
  const b = new Builder(), N = 14, sendi: number[] = []
  b.loft([ring(0, -0.1, -17.4, 1.35, 1.25, N), ring(0, 0, -15.4, 1.85, 1.8, N), ring(0, 0.1, -11, 2.25, 2.3, N), ring(0, 0.15, -4, 2.4, 2.4, N), ring(0, 0.15, 7, 2.35, 2.35, N), ring(0, 0.6, 14, 1.6, 1.65, N), ring(0, 1.1, 20, 0.7, 0.7, N)], B.Badan)
  // paruh di atas kaca hidung, melengkung ke bawah
  b.loft([ring(0, 0.35, -20.4, 0.12, 0.2, 8), ring(0, 0.85, -19.6, 0.42, 0.42, 8), ring(0, 1.05, -18, 0.8, 0.5, 8), ring(0, 1.15, -15.8, 1, 0.55, 8)], B.Aksen); plate(b, [-0.2, 0.3, -20.45], [0.2, 0.3, -20.45], [-0.05, -0.45, -20.35], [0.05, -0.45, -20.35], [0, 0, 1], 0.18, 0.06, B.Aksen)
  kokpit(b, -13.6, 2.35, 1.05); kokpit(b, -12, 2.35, 1.05); b.loft([ring(0, 2.1, -10.7, 1.05, 0.95, 10), ring(0, 2.2, -7, 0.8, 0.7, 10), ring(0, 2.2, -2, 0.3, 0.4, 10)], B.Badan)
  // kubah bidik di bawah dagu, untuk melihat lurus ke bawah
  b.loft([ring(0, -2.1, -12.6, 0.2, 0.2, 10), ring(0, -2.15, -12, 0.75, 0.62, 10), ring(0, -2.15, -11.2, 0.75, 0.62, 10), ring(0, -2.1, -10.6, 0.2, 0.2, 10)], B.Lampu)
  for (const s of [-1, 1]) {
    const r0: V = [2 * s, 1.5, -7.6], r1: V = [2 * s, 1.5, 3.6], t0: V = [26 * s, 1.2, 4.9], t1: V = [26 * s, 1.2, 8.4]
    plate(b, r0, r1, mix3(r0, t0, 0.82), mix3(r1, t1, 0.82), ATAS, 0.85, 0.32, B.Badan); plate(b, mix3(r0, t0, 0.82), mix3(r1, t1, 0.82), t0, t1, ATAS, 0.32, 0.12, B.Putih)
    for (const [x, z] of damar ? [[15.6, -0.8]] : [[8.4, -4.2], [15.6, -0.8]]) { plate(b, [x * s, 1.3, z + 0.4], [x * s, 1.3, z + 4.4], [x * s, -0.2, z - 0.4], [x * s, -0.2, z + 3], SAMPING, 0.2, 0.2, B.Logam); b.loft([serong(ring(x * s, -0.75, z - 2.6, 1.16, 1.1, 12, 0.8), -0.75, 0.4), serong(ring(x * s, -0.75, z - 1.8, 1.28, 1.24, 12, 0.85), -0.75, 0.2), ring(x * s, -0.75, z + 1.6, 1.16, 1.16, 12), ring(x * s, -0.7, z + 3, 0.9, 0.9, 12)], B.Kedua); b.loft([serong(ring(x * s, -0.75, z - 2.7, 1.0, 0.95, 12, 0.8), -0.75, 0.4), serong(ring(x * s, -0.75, z - 2.4, 1.0, 0.95, 12, 0.8), -0.75, 0.4)], B.Gelap); b.loft([ring(x * s, -0.75, z - 3.0, 0.05, 0.05, 8), ring(x * s, -0.75, z - 2.4, 0.36, 0.36, 8)], B.Aksen); kelopak(b, x * s, -0.7, z + 2.8, 0.8, 1.7, 10) }
    // sentuhan modern: bahu yang menyatukan sayap dengan badan, bilah kendali, dan ujung sayap yang menekuk ke atas seperti bulu
    b.loft([ring(2.2 * s, 1.3, -10.6, 0.08, 0.05, 8), ring(2.25 * s, 1.4, -7.6, 0.75, 0.42, 8), ring(2.3 * s, 1.45, -1, 1.35, 0.72, 8), ring(2.2 * s, 1.4, 4.4, 0.9, 0.46, 8), ring(2.0 * s, 1.3, 8, 0.1, 0.08, 8)], B.Badan)
    bilah(b, [5 * s, 1.45, 4.1], [19.5 * s, 1.27, 7], 4, 0.95, B.Kedua, 0.1)
    plate(b, t0, t1, [27.6 * s, 2.9, 7.4], [27.6 * s, 2.9, 9], [-0.55 * s, 0.83, 0], 0.12, 0.05, B.Putih)
    const f0: V = [1.1 * s, 1.6, 13.4], f1: V = [1.1 * s, 1.6, 18.6], g0: V = [2.9 * s, 7, 18], g1: V = [2.9 * s, 7, 20.6]
    plate(b, f0, f1, mix3(f0, g0, 0.8), mix3(f1, g1, 0.8), [1, -0.3 * s, 0], 0.3, 0.16, B.Badan); plate(b, mix3(f0, g0, 0.8), mix3(f1, g1, 0.8), g0, g1, [1, -0.3 * s, 0], 0.16, 0.08, B.Putih)
    // pintu ruang bom
    if (buka) plate(b, [1.35 * s, -2, -5.2], [1.35 * s, -2, 5.2], [2.3 * s, -3.7, -5.2], [2.3 * s, -3.7, 5.2], [0.87, 0.5 * s, 0], 0.09, 0.09, B.Logam)
  }
  mata(b, 0, -1.72, -14.6, 0.36); insang(b, 0, 2.72, -4.6, 0.9, 2.2, 6); antena(b, 0, 2.45, 1.4, 0.7); antena(b, 0, 2.4, 5.4, 0.5); b.loft([ring(0, 2.2, 7.2, 0.1, 0.08, 10), ring(0, 2.45, 8.4, 0.62, 0.42, 10), ring(0, 2.4, 10.2, 0.6, 0.4, 10), ring(0, 1.9, 12.4, 0.1, 0.1, 10)], B.Putih)
  // ekor kipas: lima helai bulu
  for (let i = -2; i <= 2; i++) { const a = i * 0.34, q = (r: number, d: number): V => [Math.sin(a + d) * r, 1.1 - Math.abs(i) * 0.12, 15.6 + Math.cos(a + d) * r]; plate(b, q(1.4, -0.3), q(1.4, 0.3), q(8.2, -0.155), q(8.2, 0.155), ATAS, 0.24, 0.1, i % 2 ? B.Kedua : B.Badan) }
  if (damar) { damar(b, (dari, n, sampai = b.mat.length) => { for (let i = dari; i < sampai; i++) sendi[i] = n }); const g = b.geometry(); g.setAttribute('aSendi', new THREE.Float32BufferAttribute(Float32Array.from({ length: b.mat.length }, (_, i) => sendi[i] ?? 0), 1)); return g }
  if (buka) { box(b, 0, -2.36, 0, 2.7, 0.3, 10.4, B.Gelap); for (const p of RUANG_BOM) bom(b, p[0], p[1] - 0.45, p[2]) } else { b.loft([ring(0, -1.9, -5.6, 0.9, 0.3, 8, 0.6), ring(0, -1.95, -4.8, 1.35, 0.6, 8, 0.6), ring(0, -1.95, 4.8, 1.35, 0.6, 8, 0.6), ring(0, -1.9, 5.8, 0.9, 0.3, 8, 0.6)], B.Logam); box(b, 0, -2.6, 0, 0.1, 0.12, 9.4, B.Gelap) }
  return b.geometry()
}
/** kaca hidung untuk pembidik, dan kaca kokpit */
export const kacaRajawali = () => { const b = new Builder(); b.loft([ring(0, -0.35, -19.3, 0.2, 0.2, 12), ring(0, -0.3, -18.9, 0.75, 0.72, 12), ring(0, -0.2, -18.1, 1.16, 1.08, 12), ring(0, -0.1, -17.4, 1.34, 1.24, 12)], B.Kaca); b.loft([ring(0, 1.9, -15.7, 0.3, 0.2, 12), ring(0, 2.1, -15, 0.92, 0.75, 12), ring(0, 2.3, -13.6, 1.12, 1.05, 12), ring(0, 2.3, -11.8, 1.12, 1.05, 12), ring(0, 2.2, -10.7, 1.0, 0.9, 12)], B.Kaca); return b.geometry() }
export const CAT_RAJAWALI = {
  badan: `col = b.b > 0.56 ? ${nada('#8f4e35')} : ${nada('#a35d3d')}; if (N.y < -0.35) col = ${nada('#c98f62', 't + 0.6')};
    float tepi = -9.0 + 0.7 * sin(op.y * 4.2) + 0.5 * sin(op.y * 9.0 + ax * 3.0); if (ax < 2.7 && op.z < tepi) col = ${nada('#f3e8da', 't + 0.25')}; else if (ax < 2.7 && op.z < tepi + 0.35) col = ${nada('#5f3346')};
    if (ax < 1.95 && ax > 0.9 && op.z < -14.0 && op.z > -16.6 && op.y > 0.5 && op.y < 1.3) col = ${nada('#5f3346')};
    if (ax > 2.7 && op.z < 12.0) { float back = 3.6 + (ax - 2.0) * 0.2 - op.z; vec2 q = vec2(ax * 0.62, back * 0.55); float r = floor(q.y), x = fract(q.x + mod(r, 2.0) * 0.5) - 0.5, l = length(vec2(x, 1.0 - fract(q.y))); if (q.y < 3.0) { col = l < 0.62 ? ${nada('#7a4032')} : ${nada('#5a2f35')}; if (l > 0.56 && l < 0.66) col = ${nada('#e0a868')}; } }
    ${PANEL([-12.4, -6.4, -1.0, 6.2, 11.0], 2.7, 0.78)}`,
  aksen: '#ffb03a', kedua: '#5f3346', putih: nada('#f3e8da', 't + 0.2'), kanopi: `col = ${nada('#ffc95e', 't + 0.4')};` }
export const RAJAWALI: Rancangan = { geo: () => rajawali(false), kaca: kacaRajawali, cat: CAT_RAJAWALI, lampu: [-6.9, 0.3, 2.3, 2.7], mesin: [[-15.6, -0.7, 3.3, 0.7], [-8.4, -0.7, -0.1, 0.7], [8.4, -0.7, -0.1, 0.7], [15.6, -0.7, 3.3, 0.7]], ujung: [27.6, 2.9, 8.2] }
export const RAJAWALI_BUKA: Rancangan = { ...RAJAWALI, geo: () => rajawali(true) }
/** kulit bom: sambungan pelat, deretan baut, goresan, dan garis tua di hidung */
const CAT_BOM: Cat = { ...CAT_RAJAWALI, garis: `float a = atan(op.y, op.x); for (int i = 0; i < 3; i++) { float s = (float[3](-0.72, 0.02, 0.56))[i]; if (abs(op.z - s) < 0.008) col *= 0.62; if (length(vec2((fract(a * 2.546) - 0.5) * 0.39, op.z - s - 0.045)) < 0.016) col = ${nada('#b98a92')}; } if (abs(abs(a) - 1.5708) > 1.55 && op.z > -0.7 && op.z < 0.55) col *= 0.66; if (op.z < -0.8 && op.z > -0.86) col *= 0.6; if (b.g > 0.74) col = mix(col, ${nada('#8b5a66')}, 0.5);` }
export const BOM: Rancangan = { geo: () => { const b = new Builder(); bom(b, 0, 0, 0, true); return b.geometry() }, cat: CAT_BOM, mesin: [] }
/** bentuk ringan untuk yang jatuh berderet */
export const BOM_JAUH: Rancangan = { geo: () => { const b = new Builder(); bom(b, 0, 0, 0); return b.geometry() }, cat: CAT_BOM, mesin: [] }
