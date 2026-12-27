// Varian Walet untuk Fase 3. Badan, kanopi, sirip, dan cat burung waletnya sama dengan Walet 2.3 yang sudah disetujui; yang berubah hanya sayap luar dan muatan.
import { Builder, box, mix3, plate, ring, type V } from '../../shape'
import { USULAN, WALET, M, waletGeometry } from '../bentuk'
import { cat } from '../cat'
import { type Rancangan, type U } from './alat'
/** badan Walet asli tanpa kedua pelampung dan pilonnya. Dibaca dari geometri aslinya, jadi selalu ikut kalau aslinya berubah */
function badanWalet(b: Builder) {
  const g = waletGeometry(), P = g.getAttribute('position'), S = g.getAttribute('aSoft'), N = g.getAttribute('normal'), T = g.getAttribute('aMat')
  for (let i = 0; i < P.count; i += 3) { const m = T.getX(i), y = Math.max(P.getY(i), P.getY(i + 1), P.getY(i + 2)); if (m === M.White || (m === M.Metal && y < -0.3 && P.getZ(i) < 3)) continue; for (let k = i; k < i + 3; k++) { b.pos.push(P.getX(k), P.getY(k), P.getZ(k)); b.nrm.push(N.getX(k), N.getY(k), N.getZ(k)); b.soft.push(S.getX(k), S.getY(k), S.getZ(k)); b.mat.push(m) } }
}
const UP: V = [0, 1, 0]
/** peti obat dalam rak perut: x, y, z pusat dasar */
export const RAK: V[] = [-1.9, -0.45, 1.0].flatMap(z => [-0.62, 0.62].map((x): V => [x, -2.05, z]))
function tinggi() {
  const b = new Builder(); badanWalet(b)
  for (const s of [-1, 1]) {
    // sayap luar panjang dan ramping untuk udara tipis, ujungnya naik
    const a0: V = [6.4 * s, 0.33, 5.45], a1: V = [6.4 * s, 0.33, 6.75], c0: V = [10.6 * s, 0.72, 6.9], c1: V = [10.6 * s, 0.72, 7.75]
    plate(b, a0, a1, mix3(a0, c0, 0.55), mix3(a1, c1, 0.55), UP, 0.07, 0.055, M.White); plate(b, mix3(a0, c0, 0.55), mix3(a1, c1, 0.55), c0, c1, UP, 0.055, 0.04, M.Accent); plate(b, c0, c1, [11 * s, 1.75, 7.5], [11 * s, 1.75, 8.05], [0.9 * s, -0.3, 0], 0.05, 0.03, M.Accent)
    // botol oksigen mesin di punggung mulut udara
    b.loft([ring(1.25 * s, 0.5, -1.7, 0.05, 0.05, 8), ring(1.25 * s, 0.5, -1.3, 0.24, 0.24, 8), ring(1.25 * s, 0.5, 0.8, 0.24, 0.24, 8), ring(1.25 * s, 0.5, 1.2, 0.05, 0.05, 8)], M.Metal)
    // rel rak perut
    box(b, 1.24 * s, -1.02, -0.45, 0.12, 0.14, 4.6, M.Metal); for (const z of [-2.6, -1.18, 0.28, 1.7]) plate(b, [0.7 * s, -0.6, z - 0.06], [0.7 * s, -0.6, z + 0.06], [1.24 * s, -2.1, z - 0.06], [1.24 * s, -2.1, z + 0.06], [0.9, 0.4, 0], 0.05, 0.05, M.Metal)
  }
  b.loft([ring(0, -1.1, -4.5, 0.05, 0.05, 8), ring(0, -1.35, -3.5, 0.95, 0.4, 8, 0.7), ring(0, -1.4, -2.72, 1.2, 0.72, 8, 0.6)], M.Body)
  return b.geometry()
}
/** 3.6: ringan dan galak, untuk lorong sempit. Pelampung diganti empat misil dan senapan perut */
function serbu() {
  const b = new Builder(); badanWalet(b)
  for (const s of [-1, 1]) {
    for (const [x, z] of [[2.5, -0.4], [4.1, 1.5]]) { plate(b, [x * s, 0, z + 0.6], [x * s, 0, z + 2.2], [x * s, -0.42, z + 0.7], [x * s, -0.42, z + 2.1], [1, 0, 0], 0.06, 0.06, M.Metal); b.loft([ring(x * s, -0.6, z - 0.4, 0.03, 0.03, 6), ring(x * s, -0.6, z + 0.1, 0.16, 0.16, 6), ring(x * s, -0.6, z + 2.9, 0.16, 0.16, 6)], M.Accent); for (const [a, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) plate(b, [x * s + a * 0.12, -0.6 + d * 0.12, z + 2.2], [x * s + a * 0.12, -0.6 + d * 0.12, z + 2.9], [x * s + a * 0.45, -0.6 + d * 0.45, z + 2.6], [x * s + a * 0.45, -0.6 + d * 0.45, z + 2.95], [d, a, 0], 0.03, 0.02, M.Metal) }
    // pelat pelindung di pipi, dan sirip kecil di hidung untuk belok tajam
    plate(b, [1.12 * s, -0.55, -4.1], [1.46 * s, -0.55, -2.4], [1.1 * s, 0.45, -3.8], [1.46 * s, 0.35, -2.4], [1, 0, 0], 0.07, 0.07, M.Metal); plate(b, [0.68 * s, 0.05, -7.6], [0.85 * s, 0.05, -6], [2.2 * s, 0.12, -6.3], [2.2 * s, 0.12, -5.6], UP, 0.07, 0.03, M.Accent)
    plate(b, [0.6 * s, -0.7, 3.8], [0.6 * s, -0.7, 6.4], [1.2 * s, -1.7, 5], [1.2 * s, -1.7, 6.4], [0.85, 0.5 * s, 0], 0.08, 0.04, M.Accent)
    b.loft([ring(0.2 * s, -1.28, -5.4, 0.08, 0.08, 6), ring(0.2 * s, -1.28, -3.2, 0.08, 0.08, 6)], M.Metal)
  }
  b.loft([ring(0, -1.1, -4, 0.16, 0.12, 8, 0.7), ring(0, -1.2, -3.2, 0.42, 0.3, 8, 0.7), ring(0, -1.15, -0.4, 0.42, 0.3, 8, 0.7), ring(0, -0.95, 1, 0.1, 0.1, 8, 0.7)], M.Metal)
  return b.geometry()
}
export const WALET_SERBU: Rancangan = { geo: serbu, cat: (u: U) => cat(u, { ...USULAN.walet, geo: serbu }, WALET.bayu), lampu: [-5.1, 0.02, 0.95, 1.2], mesin: [[0, 0, 8.4, 0.62]], ujung: [6.6, 0.35, 6.2] }

export const WALET_TINGGI: Rancangan = { geo: tinggi, cat: (u: U) => cat(u, { ...USULAN.walet, geo: tinggi }, WALET.bayu), lampu: [-4.9, 0.02, 0.95], mesin: [[0, 0, 8.4, 0.62]], ujung: [11, 1.75, 7.8] }
