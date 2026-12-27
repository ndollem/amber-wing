// Dua Walet Fase 3. Hidung, kanopi, sirip, dan motif burung walet diambil dari Walet 2.3 (yang tidak diubah); badannya kini menyatu dengan sayap,
// tepi belakangnya bergerigi seperti bulu, dan noselnya datar. Keduanya satu keluarga: bagian dalamnya sama persis, yang beda sayap luar dan muatannya.
import { c } from '../../glsl'
import { Builder, box, mix3, plate, ring, type V } from '../../shape'
import { WALET } from '../bentuk'
import { B, nada, type Cat, type Rancangan } from './alat'
import { PETI } from './benda31'
import { TEPI, menyatu, mulut, noselDatar, type Irisan } from './menyatu'
import { antena, insang, mata } from './teknologi'

const UP: V = [0, 1, 0]
/** peti obat dalam rak perut: x, y, z pusat dasar */
export const RAK: V[] = [-1.9, -0.45, 1.0].flatMap(z => [-0.62, 0.62].map((x): V => [x, -2.05, z]))

const DALAM: Irisan[] = [[0, -7.4, 6.4, 0.08, 0.74], [0.7, -6.7, 7.1, 0.08, 0.68], [1.25, -4.7, 6.2, 0.07, 0.58], [1.9, -2.9, 7.3, 0.07, 0.46], [2.7, -1.2, 5.7, 0.1, 0.34]]
/** serbu: sabit burung walet yang pendek dan tajam */
const SAYAP_SERBU: Irisan[] = [...DALAM, [3.6, 0.5, 6.9, 0.14, 0.24], [4.6, 2.1, 5.9, 0.2, 0.17], [5.6, 3.7, 6.9, 0.28, 0.11], [6.7, 5.5, 7.2, 0.4, 0.04]]
/** ketinggian: panjang dan ramping untuk udara tipis */
const SAYAP_TINGGI: Irisan[] = [...DALAM, [3.6, 0.6, 6.5, 0.14, 0.24], [4.8, 2.4, 5.5, 0.2, 0.17], [6.4, 4.0, 6.6, 0.3, 0.13], [8.2, 5.3, 6.9, 0.44, 0.1], [10, 6.5, 8.1, 0.6, 0.07], [11.4, 7.5, 8.4, 0.76, 0.03]]

function dasar(b: Builder, st: Irisan[]) {
  menyatu(b, st)
  // hidung panjang, kanopi, dan punggungan mesin: ukuran hidung dan kanopi sama dengan Walet 2.3
  b.loft([ring(0, -0.1, -11.4, 0.04, 0.04), ring(0, -0.06, -9.6, 0.36, 0.32), ring(0, 0, -6.8, 0.72, 0.64), ring(0, 0.1, -3.4, 0.9, 0.84), ring(0, 0.14, 1, 0.86, 0.86), ring(0, 0.1, 4.6, 0.84, 0.62), ring(0, 0.06, 6.7, 0.86, 0.42)], B.Badan)
  b.loft([ring(0, 0.6, -8, 0.08, 0.08), ring(0, 0.8, -7, 0.44, 0.44), ring(0, 0.96, -5.6, 0.52, 0.58), ring(0, 0.92, -4.2, 0.42, 0.44), ring(0, 0.8, -2.8, 0.1, 0.14)], B.Lampu)
  noselDatar(b, 0, 0.05, 6.75, 0.84, 0.36, 1.5, 3)
  // mulut udara di punggung, di belakang kanopi, dengan insang pembuang lapisan udara
  b.loft([ring(0, 0.92, -2.1, 0.44, 0.2, 8, 0.6), ring(0, 1.0, -1.2, 0.52, 0.28, 8, 0.6), ring(0, 0.94, 1.8, 0.4, 0.22, 8, 0.6), ring(0, 0.7, 4, 0.12, 0.1, 8)], B.Kedua); b.loft([ring(0, 0.94, -2.16, 0.36, 0.13, 8, 0.6), ring(0, 0.94, -2, 0.36, 0.13, 8, 0.6)], B.Gelap)
  for (const s of [-1, 1]) {
    // sepasang batang ekor runcing seperti ekor walet, menopang sirip miring yang sama dengan Walet 2.3
    b.loft([ring(1.55 * s, 0.12, 1.6, 0.1, 0.08, 8), ring(1.5 * s, 0.18, 3.4, 0.3, 0.26, 8), ring(1.62 * s, 0.14, 6.6, 0.24, 0.2, 8), ring(1.86 * s, 0.1, 9, 0.03, 0.03, 8)], B.Kedua)
    const f0: V = [1.35 * s, 0.4, 3.9], f1: V = [1.4 * s, 0.4, 7.2], g0: V = [2.55 * s, 3.3, 6.9], g1: V = [2.55 * s, 3.3, 8.3], n: V = [0.92 * s, -0.4, 0]; plate(b, f0, f1, mix3(f0, g0, 0.7), mix3(f1, g1, 0.7), n, 0.16, 0.11, B.Badan); plate(b, mix3(f0, g0, 0.7), mix3(f1, g1, 0.7), g0, g1, n, 0.11, 0.05, B.Aksen)
    // sayap kecil di samping kokpit
    plate(b, [0.6 * s, 0.14, -7.5], [0.85 * s, 0.14, -5.9], [2.5 * s, 0.34, -6.1], [2.55 * s, 0.34, -5.3], UP, 0.09, 0.03, B.Aksen); insang(b, 1.12 * s, 0.62, -1.6, 0.4, 1.3, 4)
  }
  antena(b, 0, 1.12, 0.2, 0.42)
}
function tinggi() {
  const b = new Builder(); dasar(b, SAYAP_TINGGI); mata(b, 0, -0.76, -7.5, 0.34); b.loft([ring(0, -0.1, -13, 0.03, 0.03, 5), ring(0, -0.1, -11.3, 0.05, 0.05, 5)], B.Logam)
  for (const s of [-1, 1]) {
    // ujung sayap bercabang dua, dan rak muatan berkait
    plate(b, [11.35 * s, 0.76, 7.45], [11.35 * s, 0.76, 8.4], [11.95 * s, 1.95, 8.2], [11.95 * s, 1.95, 8.8], [0.9 * s, -0.3, 0], 0.05, 0.03, B.Aksen); plate(b, [11.3 * s, 0.74, 7.8], [11.3 * s, 0.74, 8.4], [11.7 * s, 0.05, 8.3], [11.7 * s, 0.05, 8.65], [0.9 * s, 0.4, 0], 0.045, 0.03, B.Logam)
    box(b, 1.24 * s, -1.02, -0.45, 0.12, 0.16, 4.7, B.Logam); for (const z of [-2.62, -1.18, 0.28, 1.72]) { plate(b, [0.8 * s, -0.4, z - 0.07], [0.8 * s, -0.4, z + 0.07], [1.24 * s, -2.12, z - 0.05], [1.24 * s, -2.12, z + 0.05], [0.9, 0.4, 0], 0.06, 0.05, B.Logam); box(b, 1.2 * s, -2.2, z, 0.22, 0.1, 0.2, B.Aksen) }
  }
  b.loft([ring(0, -1.0, -5.2, 0.12, 0.08, 6), ring(0, -1.25, -4, 0.8, 0.4, 6, 0.8), ring(0, -1.42, -2.78, 1.22, 0.76, 6, 0.7)], B.Kedua); plate(b, [-0.34, -1.36, -4.3], [0.34, -1.36, -4.3], [-0.5, -1.78, -3.5], [0.5, -1.78, -3.5], [0, -1, -0.5], 0.05, 0.05, B.Lampu); b.loft([ring(0, -1.42, 1.86, 1.22, 0.76, 6, 0.7), ring(0, -1.2, 3.2, 0.7, 0.4, 6, 0.8), ring(0, -0.75, 4.6, 0.08, 0.08, 6)], B.Kedua)
  return b.geometry()
}
/** 3.6: hidungnya memindai dinding ngarai, misilnya di dalam badan dengan pintu bergerigi */
function serbu() {
  const b = new Builder(); dasar(b, SAYAP_SERBU)
  b.loft([ring(0, -0.05, -9.23, 0.41, 0.4, 12), ring(0, -0.04, -8.67, 0.49, 0.475, 12)], B.Gelap); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.52, x = Math.cos(a) * 0.44, y = Math.sin(a) * 0.44 - 0.045; b.loft([ring(x, y, -9.09, 0.09, 0.09, 6), ring(x * 1.06, y * 1.06, -8.81, 0.09, 0.09, 6)], B.Lampu) }
  for (const s of [-1, 1]) {
    mulut(b, s, [[-3.4, 0.62, 1.7, -0.98, -0.2], [-1.6, 0.6, 1.8, -1.02, -0.1], [2.4, 0.5, 1.7, -0.9, 0], [5.6, 0.4, 1.3, -0.42, 0.1]], 0.8)
    // ujung misil yang mengintip dari ruang di sisi luar mulut udara
    for (const q of [2.05, 2.5]) { b.loft([ring(q * s, -0.42, -0.9, 0.19, 0.17, 8), ring(q * s, -0.42, 3, 0.2, 0.18, 8), ring(q * s, -0.3, 4.4, 0.06, 0.06, 8)], B.Kedua); b.loft([ring(q * s, -0.42, -1.5, 0.03, 0.03, 6), ring(q * s, -0.42, -1.15, 0.12, 0.12, 6), ring(q * s, -0.42, -0.8, 0.13, 0.13, 6)], B.Aksen) }
    plate(b, [1.1 * s, -0.5, 4.2], [1.1 * s, -0.5, 6.4], [2.1 * s, -1.6, 5.7], [2.1 * s, -1.6, 6.7], [0.75, 0.66 * s, 0], 0.09, 0.04, B.Aksen); b.loft([ring(0.17 * s, -1.0, -7.4, 0.075, 0.075, 6), ring(0.17 * s, -1.0, -5, 0.09, 0.09, 6)], B.Gelap)
  }
  b.loft([ring(0, -0.8, -5.9, 0.26, 0.16, 6, 0.7), ring(0, -0.92, -5, 0.42, 0.3, 6, 0.7), ring(0, -0.85, -2.6, 0.4, 0.26, 6, 0.7), ring(0, -0.7, -0.8, 0.12, 0.08, 6)], B.Logam)
  return b.geometry()
}
/** motif burung walet di badan baru: punggung nila bergerigi, dagu amber, sisik bulu mengikuti gerigi tepi belakang, ujung sayap gelap. luar = jarak ujung gelapnya mulai */
const catWalet = (st: Irisan[], luar: number): Cat => { const tinta = nada('#3a4a86', 't - 0.35'), aksen = nada(WALET.bayu, 't + 0.2'); return { aksen: WALET.bayu, kedua: '#3a477c', fungsi: TEPI(st),
  kanopi: `float g = dot(reflect(-V, N), normalize(vec3(-0.3, 0.8, -0.4))); col = ${nada('#f3c54f', 't + 0.3')}; if (g > 0.93) col = ${c('#fff6d6')}; if (abs(op.z + 5.9) < 0.07 || abs(op.z + 4.1) < 0.05) col = ${nada('#2c3565')};`,
  badan: `col = N.y < -0.25 ? ${nada('#e2d8cc', 't + 0.6')} : ${nada('#c3bfd0', 't + 0.1')}; float saw = abs(fract(op.z * 0.5) - 0.5) * 2.0, k = belakang(ax) - op.z, d = op.z - depan(ax);
    if (op.z > -8.4 && on.y > 0.12) { float tepi = 0.75 + 0.5 * saw + 0.35 * smoothstep(-6.0, 0.0, op.z); if (ax < tepi) col = ${tinta}; else if (ax < tepi + 0.13) col = ${aksen}; }
    if (op.z < -6.9 && ax < 1.0) { if (op.z < -9.7) col = ${tinta}; else if (op.z < -9.35 || on.y < -0.1) col = ${aksen}; }
    if (ax > 1.2 && op.y < 0.95 && on.y > 0.0) {
      float f = fract(ax * 1.35) * 2.0 - 1.0; if (k < 0.55 + 0.6 * sqrt(max(0.0, 1.0 - f * f))) col = k < 0.3 ? ${aksen} : ${tinta};
      float u = ax + 0.18 * abs(fract(op.z * 0.8) - 0.5); if (u > ${luar.toFixed(2)}) col = ${tinta}; else if (u > ${(luar - 0.34).toFixed(2)}) col = ${aksen}; if (ax > ${(st[st.length - 1][0] - 0.7).toFixed(2)}) col = ${aksen};
      if (abs(d - 0.5) < 0.045 || abs(k - 1.75) < 0.04 && d > 0.5 || abs(fract(ax * 0.62) - 0.5) < 0.018 && k > 1.75 && d > 0.5) col *= 0.74; }
    if (op.y > 1.05 && ax > 1.2) { float q = fract((op.z - op.y * 0.9) * 0.55); col = ${nada('#c3bfd0')}; if (op.y < 2.1) q = 1.0; if (q < 0.45) col = ${tinta}; else if (q < 0.56) col = ${aksen}; }` } }
export const WALET_TINGGI: Rancangan = { geo: tinggi, cat: catWalet(SAYAP_TINGGI, 8.1), lampu: [6.1, 1.3, 1.1, 2.6], mesin: [[0, 0.05, 8, 0.62]], datar: true, ujung: [11.95, 1.95, 8.5] }
export const WALET_SERBU: Rancangan = { geo: serbu, cat: catWalet(SAYAP_SERBU, 4.9), lampu: [6.1, 1.3, 1.1, 2.6], mesin: [[0, 0.05, 8, 0.62]], datar: true, ujung: [6.7, 0.4, 6.8] }
/** untuk game: Walet ketinggian dengan enam peti obat di raknya */
export const WALET_OBAT: Rancangan = { ...WALET_TINGGI, muatan: { r: PETI, di: RAK } }
