// Dunia misi 4.2: gunung-gunung berpuncak rata di atas lautan awan Amazon, dan Tepui Induk yang terbelah di balik air terjun terbesarnya. Tanpa DOM.
import { CELL, N, fbm, smooth, type Shape } from '../../world'

/** x, z, jari-jari, tinggi puncak, lonjong, putar */
export type Meja = [x: number, z: number, r: number, h: number, l: number, a: number]
export const AWAN = 120
/** pusat pertempuran, dan jarak yang membuat jet dibelokkan pulang */
export const ARENA = { x: 6150, z: 6000 }
export const INDUK = { x: 6150, z: 1950, r: 1350, h: 640 }
/** celah lurus di Tepui Induk: masuk lewat air terjun di selatan, keluar di utara */
export const CELAH = { x: 6150, half: 78, z0: 3060, z1: 700, y: 300, dasar: 150 }
const MEJA: Meja[] = [
  // tiga pos: yang pertama terbuka, yang kedua di lorong antara dua gunung, yang ketiga di atap yang dikelilingi air terjun
  [5450, 7900, 300, 300, 1.3, 0.4], [7450, 7060, 330, 430, 1.3, 0.5], [7480, 5960, 330, 460, 1.3, 2.6], [7000, 6480, 130, 240, 1, 0], [5900, 5050, 340, 330, 1.2, 2],
  [4300, 6500, 380, 390, 1.6, 0.9], [4700, 4500, 300, 300, 1.2, 0.3], [7300, 4500, 330, 350, 1.4, 2.2], [3300, 8000, 420, 420, 1.3, 1.4], [8700, 7900, 460, 380, 1.2, 0.5], [8900, 5200, 380, 440, 1.5, 1.9], [3100, 5000, 420, 460, 1.4, 2.6], [3500, 3000, 480, 400, 1.2, 0.8], [9000, 3000, 520, 470, 1.3, 0.1], [6300, 9900, 520, 430, 1.4, 1.1], [4200, 10500, 380, 330, 1.2, 2], [8600, 10300, 420, 400, 1.5, 0.6], [1500, 6600, 500, 380, 1.2, 0], [11000, 6500, 520, 420, 1.3, 1], [1500, 2500, 460, 440, 1.2, 1.6], [11000, 2000, 500, 380, 1.4, 0.5],
]
export const POS = [{ x: 5450, z: 7900, y: 300 }, { x: 7000, z: 6480, y: 240 }, { x: 5900, z: 5050, y: 330 }]
/** air terjun: di tepi meja mana, menghadap ke mana, selebar apa */
export const TERJUN: { x: number; z: number; yaw: number; w: number; y1: number }[] = []
const jarak = (x: number, z: number, [mx, mz, r, , l, a]: Meja) => { const c = Math.cos(a), s = Math.sin(a), dx = x - mx, dz = z - mz; return Math.hypot((dx * c + dz * s) / l, (-dx * s + dz * c) * l) / r }
/** titik di tepi meja ke arah sudut b */
const tepi = (m: Meja, b: number) => { let r = m[2] * 0.5; while (jarak(m[0] + Math.sin(b) * r, m[1] + Math.cos(b) * r, m) < 1.03) r += 6; return { x: m[0] + Math.sin(b) * r, z: m[1] + Math.cos(b) * r } }
for (const [i, b, w] of [[0, 0.3, 70], [0, -1.9, 44], [1, -0.7, 90], [2, 2.6, 80], [4, 0.2, 100], [4, 1.8, 60], [5, 0.9, 90], [6, 0.6, 60], [7, -0.5, 80], [8, 1.2, 80], [9, -1.3, 100], [10, -1.1, 90], [11, 0.8, 90], [14, 3, 120], [15, 2.4, 70], [16, -2.6, 80]] as [number, number, number][]) TERJUN.push({ ...tepi(MEJA[i], b), yaw: b, w, y1: MEJA[i][3] - 6 })
export const TIRAI = { x: CELAH.x, z: CELAH.z0 + 40, yaw: 0, w: CELAH.half * 2 + 50, y1: 600 }
for (const [dx, w] of [[-420, 90], [360, 120], [780, 60]]) TERJUN.push({ x: INDUK.x + dx, z: INDUK.z + Math.sqrt(1 - (dx / INDUK.r) ** 2) * INDUK.r * 0.86, yaw: dx / INDUK.r, w, y1: INDUK.h - 10 })

export const tepui: Shape = H => {
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = i * CELL, z = j * CELL, u = i / N, w = j / N, kasar = fbm(u, w, 60, 3, 820), halus = fbm(u, w, 14, 3, 821); let h = 26 + 22 * halus + 6 * kasar
    for (const m of MEJA) { if (Math.abs(x - m[0]) > m[2] * 2 || Math.abs(z - m[1]) > m[2] * 2) continue; const d = jarak(x, z, m) + kasar * 0.1; if (d < 1.5) h = Math.max(h, 26 + (m[3] - 26) * smooth(1.06, 0.98, d) + (h - 26) * 0.4 + (d < 0.98 ? 9 * kasar : 0) + 70 * smooth(1.5, 1.05, d) * (1 - smooth(1.06, 0.98, d))) }
    const di = Math.hypot((x - INDUK.x) * 0.92, z - INDUK.z) / INDUK.r + kasar * 0.05; if (di < 1.4) { h = Math.max(h, 26 + (INDUK.h - 26) * smooth(1.02, 0.96, di) + 90 * smooth(1.4, 1, di) * (1 - smooth(1.02, 0.96, di)) + 12 * kasar); const c = Math.abs(x - CELAH.x - 18 * Math.sin(z / 260)) + kasar * 20; h = CELAH.dasar * 0.5 + (h - CELAH.dasar * 0.5) * smooth(CELAH.half, CELAH.half + 26, c) }
    H[j * N + i] = h
  }
}
