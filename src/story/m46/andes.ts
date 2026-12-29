// Dunia misi 4.6: lembah berteras di Andes. Kota batu di punggung gunung, tiga tempat aman di hilir, dan jalan keluarnya. Tanpa DOM.
import { TERAS } from '../../pesawat/fase4/andes'
import { CELL, N, fbm, smooth, type Shape } from '../../world'
import { makePath } from '../jalur'

export const { path, step: STEP, long: LONG, at, locate } = makePath([[1500, 10600], [2300, 9300], [3600, 8500], [4900, 7900], [5400, 6600], [6500, 5700], [8000, 5500], [9000, 4300], [9300, 2800], [10500, 1700]])
/** skala kota, dan letaknya di sisi kiri lembah */
export const SK = 1.25, KOTA_S = 3000, KOTA_Y = 128
const k0 = at(KOTA_S, -245); export const KOTA = { x: k0.x, z: k0.z, y: KOTA_Y, yaw: k0.yaw - 0.5 }
const putar = (x: number, z: number) => { const c = Math.cos(KOTA.yaw), s = Math.sin(KOTA.yaw); return { x: KOTA.x + (x * c + z * s) * SK, z: KOTA.z + (-x * s + z * c) * SK } }
/** lapangan di teras kota: pusat, tinggi lantai, dan arah berangkat */
export const LAPANG = { ...putar(TERAS.x, TERAS.z), y: KOTA_Y + (TERAS.y + 0.35) * SK, yaw: at(KOTA_S + 100).yaw }
/** tempat aman tiap perjalanan: dekat, di sisi seberang yang berangin, lalu di celah gunung yang tinggi */
export interface Aman { s: number; lat: number; y: number }
export const AMAN: Aman[] = [{ s: 5050, lat: 175, y: 74 }, { s: 5450, lat: -190, y: 96 }, { s: 5850, lat: 200, y: 232 }]
export const pad = (a: Aman) => ({ ...at(a.s, a.lat), y: a.y })
/** sesudah titik ini cahayanya tidak lagi mengenai Rajawali */ export const LUAR = 6150
export const half = (s: number) => 215 + 30 * Math.sin(s / 330) - 95 * smooth(3650, 3900, s) * (1 - smooth(4350, 4600, s))
export const sungai = (s: number) => 40 * Math.sin(s / 210) + 18 * Math.sin(s / 77)
/** tanpa pohon: kota, lapangan, dan ladang di lereng teras */
export const lapangTerbuka = (x: number, z: number) => Math.hypot(x - KOTA.x, z - KOTA.z) < 215 || AMAN.some(a => { const p = pad(a); return Math.hypot(x - p.x, z - p.z) < 105 })
export const andes: Shape = H => {
  const D = new Float32Array(N * N).fill(1e9), S = new Float32Array(N * N), L = new Float32Array(N * N), rc = Math.ceil(900 / CELL)
  for (let p = 0; p < path.length; p += 2) { const q = path[p], ci = Math.round(q.x / CELL), cj = Math.round(q.z / CELL); for (let j = Math.max(0, cj - rc); j <= Math.min(N - 1, cj + rc); j++) for (let i = Math.max(0, ci - rc); i <= Math.min(N - 1, ci + rc); i++) { const dx = i * CELL - q.x, dz = j * CELL - q.z, d = Math.hypot(dx, dz), k = j * N + i; if (d < D[k]) { D[k] = d; S[k] = p * STEP; L[k] = Math.cos(q.yaw) * dx - Math.sin(q.yaw) * dz } } }
  const datar = [{ x: KOTA.x, z: KOTA.z, y: KOTA_Y, r0: 165, r1: 260 }, ...AMAN.map(a => ({ ...pad(a), r0: 62, r1: 135 }))]
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const k = j * N + i, u = i / N, v = j / N, a = fbm(u, v, 40, 4, 460), b = fbm(u, v, 7, 4, 461), x = i * CELL, z = j * CELL; let h = 480 + 330 * b + 90 * a
    if (D[k] < 1e8) { const e = D[k] - half(S[k]) * 0.55 - 40 * a, dasar = 16 + 5 * a - 16 * (1 - smooth(12, 34, Math.abs(L[k] - sungai(S[k])))), lereng = dasar + 300 * smooth(0, 640, e), t = 22, teras = (Math.floor(lereng / t) + smooth(0.7, 1, lereng / t - Math.floor(lereng / t))) * t; h = Math.min(h, lereng < 240 && e > 6 ? teras : lereng + (h - lereng) * smooth(420, 820, e)); if (e < 0) h = dasar }
    for (const p of datar) { const d = Math.hypot(x - p.x, z - p.z); if (d < p.r1) h = p.y - 1.5 + (h - p.y + 1.5) * smooth(p.r0, p.r1, d) }
    H[k] = h
  }
}
