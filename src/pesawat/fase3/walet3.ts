// Varian Walet untuk Fase 3. Badan, kanopi, sirip, dan cat burung waletnya sama dengan Walet 2.3 yang sudah disetujui; yang berubah hanya sayap luar dan muatan.
import { Builder, box, mix3, plate, ring, type V } from '../../shape'
import { WALET, M, waletGeometry } from '../bentuk'
import { CAT_WALET } from '../cat'
import { c } from '../../glsl'
import { B, nada, type Cat, type Rancangan } from './alat'
import { GERIGI, antena, bilah, insang, kelopak, mata } from './teknologi'
/** badan Walet asli tanpa kedua pelampung dan pilonnya. Dibaca dari geometri aslinya, jadi selalu ikut kalau aslinya berubah */
function badanWalet(b: Builder, /** ganti bahan ke susunan fase 3 dan buang nosel lamanya */ baru = false) {
  const g = waletGeometry(), P = g.getAttribute('position'), S = g.getAttribute('aSoft'), N = g.getAttribute('normal'), T = g.getAttribute('aMat')
  for (let i = 0; i < P.count; i += 3) { const m = T.getX(i), y = Math.max(P.getY(i), P.getY(i + 1), P.getY(i + 2)); if (m === M.White || (m === M.Metal && y < -0.3 && P.getZ(i) < 3)) continue; if (baru && m === M.Metal && P.getZ(i) > 6) continue; for (let k = i; k < i + 3; k++) { b.pos.push(P.getX(k), P.getY(k), P.getZ(k)); b.nrm.push(N.getX(k), N.getY(k), N.getZ(k)); b.soft.push(S.getX(k), S.getY(k), S.getZ(k)); b.mat.push(m) } }
}
const UP: V = [0, 1, 0]
/** peti obat dalam rak perut: x, y, z pusat dasar */
export const RAK: V[] = [-1.9, -0.45, 1.0].flatMap(z => [-0.62, 0.62].map((x): V => [x, -2.05, z]))
/** bahu tajam dari hidung sampai pangkal sayap, seperti pesawat pengintai di ketinggian: menambah daya angkat saat hidung naik dan menyatukan mulut udara dengan sayap. lebar 0..1 */
function bahu(b: Builder, lebar: number) {
  const T: [number, number, number][] = [[-10.9, 0.12, 0.02], [-9, 0.45, 0.62], [-7, 0.7, 1.15], [-4.6, 0.92, 1.62], [-1.5, 1.4, 2.35]]
  for (const s of [-1, 1]) for (let i = 0; i < T.length - 1; i++) { const [z0, d0, l0] = T[i], [z1, d1, l1] = T[i + 1], L0 = d0 + Math.max(0.02, (l0 - d0) * lebar), L1 = d1 + (l1 - d1) * lebar; plate(b, [d0 * 0.6 * s, 0, z0], [d1 * 0.6 * s, 0.05, z1], [L0 * s, 0.02, z0 + 0.1], [L1 * s, 0.08, z1], UP, 0.16, 0.03, i % 2 ? B.Kedua : B.Logam) }
}
/** mata laser melingkar di pangkal hidung: pita gelap dengan enam jendela amber */
function pitaSensor(b: Builder, z: number, r: number) { b.loft([ring(0, -0.05, z - 0.28, r * 0.93, r * 0.9, 12), ring(0, -0.04, z + 0.28, r * 1.12, r * 1.08, 12)], B.Gelap); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.52, c = Math.cos(a) * r, d = Math.sin(a) * r; b.loft([ring(c * 1.0, d - 0.045, z - 0.14, 0.09, 0.09, 6), ring(c * 1.06, d - 0.045, z + 0.14, 0.09, 0.09, 6)], B.Lampu) } }
function tinggi() {
  const b = new Builder(); badanWalet(b, true); bahu(b, 1); kelopak(b, 0, 0, 6.95, 0.8, 1.7, 12)
  // mata bidik di bawah hidung, sensor panas di depan kanopi, tabung pitot, bilah antena
  mata(b, 0, -0.78, -7.4, 0.36); b.loft([ring(0, 0.62, -9.1, 0.05, 0.05, 6), ring(0, 0.62, -8.8, 0.17, 0.17, 6), ring(0, 0.6, -8.5, 0.12, 0.1, 6)], B.Gelap); b.loft([ring(0, -0.1, -13, 0.03, 0.03, 5), ring(0, -0.1, -11.3, 0.05, 0.05, 5)], B.Logam); antena(b, 0, 0.98, -0.6, 0.5); antena(b, 0, -0.9, 3.4, -0.45)
  for (const s of [-1, 1]) {
    // sayap tiga bagian untuk udara tipis: slat depan terpisah, ujung bercabang dua, permukaan kendali bersegmen
    const a0: V = [6.4 * s, 0.33, 5.45], a1: V = [6.4 * s, 0.33, 6.75], c0: V = [11.4 * s, 0.78, 7.1], c1: V = [11.4 * s, 0.78, 8]
    plate(b, a0, a1, mix3(a0, c0, 0.62), mix3(a1, c1, 0.62), UP, 0.08, 0.06, B.Kedua); plate(b, mix3(a0, c0, 0.65), mix3(a1, c1, 0.65), c0, c1, UP, 0.06, 0.045, B.Aksen); plate(b, c0, c1, [11.95 * s, 1.95, 7.9], [11.95 * s, 1.95, 8.5], [0.9 * s, -0.3, 0], 0.05, 0.03, B.Aksen); plate(b, [11.3 * s, 0.76, 7.5], [11.3 * s, 0.76, 8], [11.7 * s, 0.05, 8], [11.7 * s, 0.05, 8.35], [0.9 * s, 0.4, 0], 0.045, 0.03, B.Logam)
    plate(b, [4.3 * s, 0.14, 2.55], [4.3 * s, 0.14, 2.85], [6.3 * s, 0.36, 5.1], [6.3 * s, 0.36, 5.38], UP, 0.05, 0.04, B.Logam); plate(b, [6.6 * s, 0.35, 5.25], [6.6 * s, 0.35, 5.45], [9.5 * s, 0.62, 6.25], [9.5 * s, 0.62, 6.42], UP, 0.05, 0.04, B.Logam); bilah(b, [2 * s, 0.1, 4.25], [6.1 * s, 0.3, 6.55], 3, 0.55, B.Logam); bilah(b, [6.7 * s, 0.36, 6.82], [10.6 * s, 0.7, 7.85], 3, 0.36, B.Logam)
    // paru-paru mesin untuk udara tipis: mulut tambahan di punggung dengan insang di belakangnya
    b.loft([ring(1.12 * s, 0.56, -1.9, 0.3, 0.16, 8, 0.7), ring(1.12 * s, 0.6, -1.2, 0.36, 0.24, 8, 0.7), ring(1.05 * s, 0.56, 1.6, 0.3, 0.2, 8, 0.7), ring(0.95 * s, 0.5, 3, 0.08, 0.08, 8)], B.Kedua); b.loft([ring(1.12 * s, 0.56, -1.95, 0.23, 0.11, 8, 0.7), ring(1.12 * s, 0.56, -1.85, 0.23, 0.11, 8, 0.7)], B.Gelap); insang(b, 1.08 * s, 0.82, -0.6, 0.42, 1.5, 5)
    // rak muatan: rel bertakik dengan kait di tiap peti
    box(b, 1.24 * s, -1.02, -0.45, 0.12, 0.16, 4.7, B.Logam); for (const z of [-2.62, -1.18, 0.28, 1.72]) { plate(b, [0.7 * s, -0.6, z - 0.07], [0.7 * s, -0.6, z + 0.07], [1.24 * s, -2.12, z - 0.05], [1.24 * s, -2.12, z + 0.05], [0.9, 0.4, 0], 0.06, 0.05, B.Logam); box(b, 1.2 * s, -2.2, z, 0.22, 0.1, 0.2, B.Aksen) }
  }
  // selubung muatan: hidung bersudut berkaca sensor di depan, ekor meruncing di belakang
  b.loft([ring(0, -1.12, -5, 0.12, 0.08, 6), ring(0, -1.3, -4, 0.8, 0.36, 6, 0.8), ring(0, -1.42, -2.78, 1.22, 0.76, 6, 0.7)], B.Kedua); plate(b, [-0.34, -1.36, -4.3], [0.34, -1.36, -4.3], [-0.5, -1.78, -3.5], [0.5, -1.78, -3.5], [0, -1, -0.5], 0.05, 0.05, B.Lampu); b.loft([ring(0, -1.42, 1.86, 1.22, 0.76, 6, 0.7), ring(0, -1.2, 3.2, 0.7, 0.4, 6, 0.8), ring(0, -0.95, 4.6, 0.08, 0.08, 6)], B.Kedua)
  return b.geometry()
}
/** 3.6: dilucuti untuk lorong sempit. Misilnya di peluncur bersudut yang rapat ke badan, dan hidungnya memindai dinding ngarai */
function serbu() {
  const b = new Builder(); badanWalet(b, true); bahu(b, 0.45); pitaSensor(b, -8.95, 0.44); kelopak(b, 0, 0, 6.95, 0.82, 1.6, 8)
  antena(b, 0, 0.98, -0.2, 0.42); b.loft([ring(0, 0.62, -8.35, 0.05, 0.05, 6), ring(0, 0.66, -8.1, 0.15, 0.15, 6), ring(0, 0.62, -7.85, 0.1, 0.1, 6)], B.Gelap)
  for (const s of [-1, 1]) {
    // peluncur bersudut di bawah pangkal sayap: dua tabung terbuka ke depan, ujung misilnya terlihat
    b.loft([ring(1.78 * s, -0.72, -3.1, 0.5, 0.24, 6, 0.6), ring(1.82 * s, -0.74, -2.4, 0.66, 0.36, 6, 0.6), ring(1.82 * s, -0.72, 1.6, 0.66, 0.36, 6, 0.6), ring(1.7 * s, -0.55, 3.4, 0.3, 0.16, 6, 0.6)], B.Kedua); for (const q of [-0.27, 0.27]) { b.loft([ring((1.79 + q) * s, -0.72, -3.16, 0.19, 0.19, 8), ring((1.79 + q) * s, -0.72, -2.9, 0.19, 0.19, 8)], B.Gelap); b.loft([ring((1.79 + q) * s, -0.72, -3.7, 0.03, 0.03, 6), ring((1.79 + q) * s, -0.72, -3.35, 0.12, 0.12, 6), ring((1.79 + q) * s, -0.72, -3, 0.14, 0.14, 6)], B.Aksen) } insang(b, 1.82 * s, -0.36, 0.2, 0.6, 1.2, 4)
    // sayap kecil depan bertakik, sirip perut miring, dan gigi di tepi depan sayap: belok tajam tanpa kehilangan angin
    plate(b, [0.8 * s, 0.12, -7.1], [0.95 * s, 0.12, -5.3], [1.7 * s, 0.16, -6.5], [1.75 * s, 0.16, -5.1], UP, 0.09, 0.07, B.Logam); plate(b, [1.72 * s, 0.16, -6.75], [1.76 * s, 0.16, -5.1], [2.85 * s, 0.24, -5.7], [2.85 * s, 0.24, -4.9], UP, 0.07, 0.03, B.Aksen)
    plate(b, [0.7 * s, -0.6, 3.9], [0.7 * s, -0.6, 6.5], [1.65 * s, -1.85, 5.4], [1.65 * s, -1.85, 6.6], [0.8, 0.6 * s, 0], 0.09, 0.04, B.Kedua); plate(b, [1.4 * s, -1.52, 5.05], [1.4 * s, -1.52, 6.58], [1.65 * s, -1.85, 5.4], [1.65 * s, -1.85, 6.6], [0.8, 0.6 * s, 0], 0.075, 0.05, B.Aksen)
    plate(b, [3.3 * s, 0.12, 1.05], [3.3 * s, 0.12, 1.75], [4.9 * s, 0.17, 2.95], [4.9 * s, 0.17, 3.6], UP, 0.09, 0.05, B.Logam); bilah(b, [1.9 * s, 0.1, 4.2], [6 * s, 0.3, 6.5], 3, 0.6, B.Logam)
    // pelat pelindung bersusun di pipi kokpit, dan pendorong samping kecil di hidung dan ekor
    for (const [z, y] of [[-4.6, -0.42], [-3.7, -0.36]]) plate(b, [0.9 * s, y - 0.28, z], [1.0 * s, y - 0.28, z + 0.95], [0.98 * s, y + 0.22, z + 0.12], [1.06 * s, y + 0.22, z + 1.05], [1, 0, 0], 0.07, 0.07, B.Logam); for (const [x, z] of [[0.72, -6.9], [0.86, 6.1]]) b.loft([ring(x * s, -0.32, z - 0.16, 0.1, 0.1, 6), ring(x * s, -0.32, z + 0.16, 0.1, 0.1, 6)], B.Semburan)
    b.loft([ring(0.17 * s, -1.2, -7.2, 0.075, 0.075, 6), ring(0.17 * s, -1.2, -4.8, 0.09, 0.09, 6)], B.Gelap)
  }
  // rumah senapan bersudut di bawah kokpit
  b.loft([ring(0, -0.95, -5.7, 0.26, 0.2, 6, 0.7), ring(0, -1.08, -4.9, 0.42, 0.32, 6, 0.7), ring(0, -1.05, -2.4, 0.46, 0.32, 6, 0.7), ring(0, -0.9, -0.6, 0.12, 0.08, 6)], B.Logam)
  return b.geometry()
}
/** cat burung walet yang sama, ditambah sambungan panel bergerigi */
const catWalet = (garis: number[]): Cat => ({ aksen: WALET.bayu, kedua: '#43528a', fungsi: `vec3 accent(float t){ return ${nada(WALET.bayu, 't + 0.2')}; }`, kanopi: `float g = dot(reflect(-V, N), normalize(vec3(-0.3, 0.8, -0.4))); col = ${nada('#f3c54f', 't + 0.3')}; if (g > 0.93) col = ${c('#fff6d6')}; if (abs(op.z + 5.9) < 0.07 || abs(op.z + 4.1) < 0.05) col = ${nada('#2c3565')};`, badan: `${CAT_WALET} ${GERIGI(garis)}
  if (ax > 1.5 && ax < 6.4 && op.y < 0.5) { float u = op.z - ax * 1.33, v = op.z - ax * 0.571; if (abs(u + 1.6) < 0.05 || abs(v - 1.6) < 0.05 && u > -1.6 || abs(fract(ax * 0.5) - 0.5) < 0.014 && v < 1.6 && u > -1.6) col *= 0.72; }` })
export const WALET_SERBU: Rancangan = { geo: serbu, cat: catWalet([-6.2, -2.6, 2.2, 5]), lampu: [-1.1, -0.1, 0.8, 1.75], mesin: [[0, 0, 8.4, 0.64]], ujung: [6.6, 0.35, 6.2] }
export const WALET_TINGGI: Rancangan = { geo: tinggi, cat: catWalet([-6.6, -3.1, 1.6, 4.6]), lampu: [-1.1, -0.27, 0.86, 1.75], mesin: [[0, 0, 8.4, 0.62]], ujung: [11.95, 1.95, 8.2] }
