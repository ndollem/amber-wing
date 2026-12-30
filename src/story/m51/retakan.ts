// Dunia misi 5.1: retakan es raksasa di dataran putih Antartika. Satu jalur, dipakai turun lalu keluar lagi. Tanpa DOM.
import { CELL, N, fbm, smooth, type Shape } from '../../world'
import { makePath } from '../jalur'

const J = makePath([[3500, 10000], [4050, 9250], [4900, 8800], [5400, 8050], [5480, 7150], [6100, 6500], [6950, 6250], [7550, 5600], [8000, 4950]])
export const { at, locate, long: LONG, path, step: STEP } = J
/** dataran di atas, dan ruang inti di ujung */ export const ATAS = 300, RUANG = { s: LONG - 330, x: at(LONG - 330).x, z: at(LONG - 330).z, r: 330 }
/** jet masuk dari sini */ export const MULAI = 60
/** celah di mulut retakan: di jalan keluar bibirnya menutup dan hanya muat kalau miring */ export const MULUT = { s: 640, long: 46 }
/** tempat suar dipasang waktu turun, dan menambah waktu waktu keluar */
export const SUAR: { s: number; lat: number }[] = [{ s: 1500, lat: 20 }, { s: 2450, lat: -26 }, { s: 3400, lat: 24 }, { s: 4350, lat: -22 }, { s: 5250, lat: 18 }]
/** pilar es yang berdiri di dasar: rintangan waktu turun */
export const PILAR: { s: number; lat: number; r: number }[] = [{ s: 1960, lat: -30, r: 17 }, { s: 2160, lat: 32, r: 15 }, { s: 2850, lat: 6, r: 16 }, { s: 3080, lat: -42, r: 18 }, { s: 3820, lat: 36, r: 17 }, { s: 4020, lat: -10, r: 15 }, { s: 4720, lat: 34, r: 18 }, { s: 4900, lat: -34, r: 18 }]
/** jendela damar di dinding: hutan purba yang terbungkus. sisi 1 = kanan waktu turun */
export const HUTAN: { s: number; sisi: 1 | -1 }[] = [{ s: 3230, sisi: -1 }, { s: 3560, sisi: 1 }, { s: 3960, sisi: -1 }, { s: 4240, sisi: 1 }, { s: 4600, sisi: -1 }, { s: 5010, sisi: 1 }, { s: 5330, sisi: -1 }]
/** lengkung es di atas jalur: atap retakan. Terbang tinggi tidak pernah lewat sini */
export const LENGKUNG = [1250, 1720, 2300, 2660, 3300, 3700, 4150, 4540, 5120, 5500]

/** tinggi dasar: turun dari dataran, lalu rata */
export const lantai = (s: number) => 4 + (ATAS - 34) * (1 - smooth(260, 1450, s))
export function half(s: number) {
  const h = 74 + 9 * Math.sin(s / 260) + 6 * Math.sin(s / 97)
  return h + 60 * (1 - smooth(200, 620, s)) + (RUANG.r - 40 - h) * smooth(RUANG.s - 330, RUANG.s - 120, s)
}
export const retakan: Shape = H => {
  const D = new Float32Array(N * N).fill(1e9), S = new Float32Array(N * N), R = 460, rc = Math.ceil(R / CELL)
  for (let p = 0; p < path.length; p++) { const q = path[p], ci = Math.round(q.x / CELL), cj = Math.round(q.z / CELL)
    for (let j = cj - rc; j <= cj + rc; j++) for (let i = ci - rc; i <= ci + rc; i++) { if (i < 0 || j < 0 || i >= N || j >= N) continue; const d = Math.hypot(i * CELL - q.x, j * CELL - q.z), k = j * N + i; if (d < D[k]) { D[k] = d; S[k] = p * STEP } } }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const k = j * N + i, u = i / N, v = j / N, rough = fbm(u, v, 60, 3, 510), sastrugi = fbm(u, v * 3, 18, 3, 520), top = ATAS + 12 * sastrugi + 30 * Math.max(0, fbm(u, v, 5, 3, 530)); let h = top
    if (D[k] < 1e8) { const e = D[k] - half(S[k]) + rough * 16, dasar = lantai(S[k]) + 3 * rough; h = dasar + (top - dasar) * (0.86 * smooth(-3, 26, e) + 0.14 * smooth(30, 120, e)) }
    H[k] = Math.max(2, h)
  }
}
