// Dunia misi 4.1: Islandia. Sungai lava berkelok di antara hamparan es, lalu celah es yang tinggi, dan dataran panjang menuju hanggar. Tanpa DOM.
import { CELL, N, fbm, smooth, type Shape } from '../../world'
import { makePath } from '../jalur'

export const { path, step: STEP, long: LONG, at, locate } = makePath([[1100, 10500], [3200, 10900], [5600, 10350], [8000, 10800], [10100, 10300], [11000, 9000], [10300, 7700], [8600, 7300], [6600, 7750], [4600, 7200], [2600, 7500], [1350, 6500], [1500, 5000], [2800, 4100], [4900, 4350], [7100, 3700], [9200, 3950], [10900, 3000]])
/** setengah lebar lava, dan letak tiap babak di sepanjang jalur */
export const LAVA_W = 36, MULAI = 420, S1 = 2600, S2 = 8300, S3 = 13900, S4 = 18600, AKHIR = 23300
/** gerbang uji: letak s dan geseran ke samping. Celah lubangnya mengikuti skala gerbang di layar */
export const SKALA = 1.9, LUBANG = { w: 21 * SKALA, bawah: 6, atas: 40 * SKALA }
export interface Gerbang { s: number; lat: number; babak: 1 | 2 | 3 | 4 }
const baris = (babak: Gerbang['babak'], dari: number, sampai: number, jarak: number, geser: (i: number) => number) => Array.from({ length: Math.floor((sampai - dari) / jarak) + 1 }, (_, i): Gerbang => ({ s: dari + i * jarak, lat: geser(i), babak }))
export const GERBANG: Gerbang[] = [...baris(1, S1, S2 - 700, 680, i => 34 * Math.sin(i * 1.3)), ...baris(2, S2 + 500, S3 - 600, 760, i => (i % 2 ? 42 : -42)), ...baris(3, S3 + 700, S4 - 500, 740, i => [0, 30, -30, 24, -24, 0][i % 6]), ...baris(4, S4 + 600, AKHIR - 300, 560, i => 48 * Math.sin(i * 1.9))]
/** semburan uap babak 2: menyembur bergiliran di antara gerbang */
export const UAP = Array.from({ length: 13 }, (_, i) => ({ s: S2 + 760 + i * 380, lat: [-30, 38, 4, -44, 26, -8, 44][i % 7], ph: i * 1.7 }))
/** setengah lebar lembah: lapang di lava, sempit di celah es, terbuka di dataran */
export const half = (s: number) => 165 + 22 * Math.sin(s / 420) - 95 * smooth(S3 - 300, S3 + 250, s) * (1 - smooth(S4 - 350, S4 + 150, s)) + 90 * smooth(S4 - 100, S4 + 700, s)
export const tinggiDinding = (s: number) => 46 + 150 * smooth(S3 - 350, S3 + 200, s) * (1 - smooth(S4 - 300, S4 + 150, s))
export const HANGGAR = at(AKHIR + 260, 150)
export const islandia: Shape = H => {
  const D = new Float32Array(N * N).fill(1e9), S = new Float32Array(N * N), rc = Math.ceil(640 / CELL)
  for (let p = 0; p < path.length; p++) { const q = path[p], ci = Math.round(q.x / CELL), cj = Math.round(q.z / CELL); for (let j = Math.max(0, cj - rc); j <= Math.min(N - 1, cj + rc); j++) for (let i = Math.max(0, ci - rc); i <= Math.min(N - 1, ci + rc); i++) { const d = Math.hypot(i * CELL - q.x, j * CELL - q.z), k = j * N + i; if (d < D[k]) { D[k] = d; S[k] = p * STEP } } }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const k = j * N + i, u = i / N, v = j / N, rough = fbm(u, v, 60, 3, 710), besar = fbm(u, v, 8, 4, 711), tepi = Math.min(i, j, N - i, N - j) / N, gunung = smooth(0.12, 0.42, fbm(u, v, 5, 4, 712) + 0.12 * (1 - smooth(0.02, 0.1, tepi)))
    let h = 40 + 26 * besar + 6 * rough + 330 * gunung * smooth(420, 640, D[k] > 1e8 ? 1e4 : D[k])
    if (D[k] < 1e8) { const e = D[k] - half(S[k]) + rough * 26, T = tinggiDinding(S[k]), dasar = 7 + 2.5 * rough - 7 * (1 - smooth(LAVA_W + 4, LAVA_W + 30, D[k])); h = dasar + (Math.max(h, T) - dasar) * smooth(0, T > 90 ? 34 : 90, e) }
    const g = Math.hypot(i * CELL - HANGGAR.x, j * CELL - HANGGAR.z); if (g < 190) h = 12 + (h - 12) * smooth(90, 190, g)
    H[k] = h
  }
}
