// Dunia misi 4.5: ngarai batu merah di pedalaman Australia, dari penjara di gurun sampai ke pantai. Tanpa DOM.
import { CELL, N, fbm, smooth, type Shape } from '../../world'
import { makePath } from '../jalur'

export const { path, step: STEP, long: LONG, at, locate } = makePath([[900, 1900], [2200, 1700], [3500, 2300], [4100, 3500], [3200, 4700], [2200, 5800], [2700, 7200], [4200, 7500], [5400, 6600], [6300, 5400], [7400, 4750], [8900, 4500], [11200, 4500]])
/** awal tiap babak, dan garis pantai */
export const MULAI = 190, S1 = 2100, S2 = 5600, S3 = 9000, PANTAI = 13250
export const BIBIR = 104
/** petak debu di dasar sungai kering: terbang rendah di atasnya */
export const DEBU = Array.from({ length: 9 }, (_, i) => ({ s: S1 + 260 + i * 355, lat: [0, 26, -30, 14, -20, 30, -8, 24, -26][i], r: 62 }))
/** dinding batu melintang dengan dua bukaan: celah sempit (lat) dan jalan lebar di seberangnya */
export const CELAH = Array.from({ length: 4 }, (_, i) => ({ s: S2 + 520 + i * 790, lat: [40, -42, 38, -40][i], half: 19 }))
export const half = (s: number) => 78 + 10 * Math.sin(s / 260) + 26 * smooth(S1 - 200, S1 + 100, s) * (1 - smooth(S2 - 100, S2 + 100, s)) + 24 * smooth(S2, S2 + 200, s) * (1 - smooth(S3 - 100, S3 + 100, s)) + 240 * smooth(PANTAI - 900, PANTAI + 200, s)
export const gurun: Shape = H => {
  const D = new Float32Array(N * N).fill(1e9), S = new Float32Array(N * N), L = new Float32Array(N * N), rc = Math.ceil(520 / CELL)
  for (let p = 0; p < path.length; p++) { const q = path[p], ci = Math.round(q.x / CELL), cj = Math.round(q.z / CELL); for (let j = Math.max(0, cj - rc); j <= Math.min(N - 1, cj + rc); j++) for (let i = Math.max(0, ci - rc); i <= Math.min(N - 1, ci + rc); i++) { const dx = i * CELL - q.x, dz = j * CELL - q.z, d = Math.hypot(dx, dz), k = j * N + i; if (d < D[k]) { D[k] = d; S[k] = p * STEP; L[k] = Math.cos(q.yaw) * dx - Math.sin(q.yaw) * dz } } }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const k = j * N + i, u = i / N, v = j / N, a = fbm(u, v, 60, 3, 450), b = fbm(u, v, 10, 3, 451), x = i * CELL, meja = smooth(0.16, 0.22, fbm(u, v, 7, 3, 452)); let h = 128 + 18 * b + 70 * meja + 5 * a
    if (D[k] < 1e8) { const s = S[k], e = D[k] - half(s) - 14 * a, dasar = 7 + 4 * a; h = dasar + (h - dasar) * smooth(0, 42, e); for (const c of CELAH) { const ds = Math.abs(s - c.s); if (ds > 60 || e > 10) continue; const buka = Math.min(Math.abs(L[k] - c.lat) - c.half, -(L[k] * Math.sign(c.lat)) > 10 ? -9 : 9); h = Math.max(h, dasar + (118 - dasar) * smooth(34, 12, ds) * smooth(-2, 9, buka)) } }
    // pantai dan laut di ujung timur
    const laut = smooth(6250, 6700, x + 200 * b); H[k] = h * (1 - laut) + (3 - 40 * smooth(6720, 7080, x + 200 * b)) * laut
  }
}
