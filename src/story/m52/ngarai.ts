// Dunia front Air Terjun Victoria: sungai lebar di dataran, tebing selebar 1,7 km yang jatuh ke celah bumi, dan ngarai berkelok sampai ke lembah terbuka. Tanpa DOM.
import { CELL, N, fbm, smooth, type Shape } from '../../world'
import { makePath } from '../jalur'

/** jalan Laras: dari kaki air terjun, menyusuri ngarai, sampai lembah */
const J = makePath([[3000, 3450], [3150, 4100], [3900, 4600], [4900, 4650], [5450, 5350], [5150, 6250], [5700, 7000], [6700, 7150], [7250, 7950], [7050, 8800], [7600, 9500], [8500, 9900]])
export const { at, locate, long: LONG, path, step: STEP } = J
/** bibir air terjun: garis dari barat ke timur; sungainya di utara */ export const TERJUN = { x0: 1950, x1: 3800, z: 3050, atas: 232 }
export const ATAS = 232, DASAR = 6
/** kabut persembunyian: dari s sampai s. Celah di antaranya terbuka dan dijaga */
export const KABUT: [number, number][] = [[120, 900], [1750, 2250], [3150, 3700], [4900, 5500], [6500, LONG]]
/** tebing retak di celah ketiga: ditembak, airnya tumpah dan menjadi kabut */ export const RETAK = { s: 4260, lat: -150, y: 190 }
/** kapal besar menghalangi mulut lembah di celah terakhir, dan tiga batu yang menahan sungai di atasnya */ export const HALANG = { s: 6060 }, JANGKAR: { s: number; lat: number; y: number }[] = [{ s: 5960, lat: 205, y: 262 }, { s: 6060, lat: 214, y: 262 }, { s: 6160, lat: 205, y: 262 }]
export const half = (s: number) => 135 + 14 * Math.sin(s / 340) + 90 * smooth(700, 200, s) + 500 * smooth(6500, 7600, s)
export const ngarai: Shape = H => {
  const D = new Float32Array(N * N).fill(1e9), S = new Float32Array(N * N), R = 820, rc = Math.ceil(R / CELL)
  for (let p = 0; p < path.length; p += 2) { const q = path[p], ci = Math.round(q.x / CELL), cj = Math.round(q.z / CELL)
    for (let j = cj - rc; j <= cj + rc; j++) for (let i = ci - rc; i <= ci + rc; i++) { if (i < 0 || j < 0 || i >= N || j >= N) continue; const d = Math.hypot(i * CELL - q.x, j * CELL - q.z), k = j * N + i; if (d < D[k]) { D[k] = d; S[k] = p * STEP } } }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const k = j * N + i, x = i * CELL, z = j * CELL, u = i / N, v = j / N, rough = fbm(u, v, 60, 3, 710), bukit = Math.max(0, fbm(u, v, 6, 4, 720)), top = ATAS + 5 * rough + 150 * bukit * smooth(300, 1500, D[k] < 1e8 ? D[k] : 1500); let h = top
    // palung di kaki air terjun: selebar tebingnya
    const T = TERJUN, dx = Math.max(T.x0 - x, x - T.x1, 0), dz = z < T.z + 330 ? Math.max(T.z - z, 0) : z - T.z - 330, d = Math.hypot(dx, dz) + rough * 18; h = Math.min(h, DASAR - 14 + (top - DASAR + 14) * smooth(-4, 34, d))
    if (D[k] < 1e8) { const e = D[k] - half(S[k]) + rough * 34; h = Math.min(h, DASAR - 12 + 4 * rough + (top - DASAR + 12) * (0.62 * smooth(-6, 30, e) + 0.38 * smooth(48, 100, e))) }
    // sungai di atas, sebelum jatuh
    if (z < T.z && z > 700) { const w = Math.max(T.x0 + 40 - x, x - T.x1 + 40, 0) + rough * 60; h = Math.min(h, ATAS - 4 + (h - ATAS + 4) * smooth(0, 160, w)) }
    // anak sungai yang ditahan batu di atas celah terakhir
    { const a = at(HALANG.s, 230 + 260), q = Math.hypot(x - a.x, z - a.z); h = Math.min(h, Math.max(ATAS + 6, h) * smooth(150, 330, q) + (ATAS + 6) * (1 - smooth(150, 330, q))) }
    H[k] = h
  }
}
export let gundul = (x: number, z: number) => x < 0 || z < 0
gundul = (x, z) => (z < TERJUN.z + 500 && x > TERJUN.x0 - 120 && x < TERJUN.x1 + 120) || x < 900 || z > 11500
