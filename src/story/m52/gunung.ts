// Dunia front Tembok Besar: punggung gunung bersalju yang meliuk seperti naga, lembah dalam di kiri kanannya. Tanpa DOM.
import { CELL, N, fbm, smooth, type Shape } from '../../world'
import { makePath } from '../jalur'

const J = makePath([[2600, 9000], [3300, 8450], [4000, 8000], [4350, 7250], [5050, 6850], [5800, 6500], [6050, 5700], [6750, 5250], [7500, 4850], [8000, 4200]])
export const { at, locate, long: LONG, path, step: STEP } = J
/** menara jaga; yang tengah adalah gerbang */ export const MENARA = [900, 1900, 2900, 3900, 4900], GERBANG = 2
/** ujung tempat damar mulai merambat */ export const UJUNG = 5900
/** akar damar di kaki tembok: letak di sepanjang tembok, dan ke samping */ export const AKAR: { s: number; lat: number }[] = [{ s: 5550, lat: 175 }, { s: 5000, lat: -185 }, { s: 4400, lat: 180 }]
/** tinggi punggung gunung, tempat tembok berdiri */ export const punggung = (s: number) => 330 + 52 * Math.sin(s / 520 + 0.6) + 22 * Math.sin(s / 173)
/** skala tembok dan menara */ export const BESAR = 2
export let DEKAT = new Float32Array(0)
export const gunung: Shape = H => {
  const D = new Float32Array(N * N).fill(1e9), S = new Float32Array(N * N), R = 900, rc = Math.ceil(R / CELL)
  for (let p = 0; p < path.length; p += 2) { const q = path[p], ci = Math.round(q.x / CELL), cj = Math.round(q.z / CELL)
    for (let j = cj - rc; j <= cj + rc; j++) for (let i = ci - rc; i <= ci + rc; i++) { if (i < 0 || j < 0 || i >= N || j >= N) continue; const d = Math.hypot(i * CELL - q.x, j * CELL - q.z), k = j * N + i; if (d < D[k]) { D[k] = d; S[k] = p * STEP } } }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const k = j * N + i, u = i / N, w = j / N, rough = fbm(u, w, 52, 3, 610), ridge = 1 - Math.abs(fbm(u, w, 9, 4, 620)) * 2.1, jauh = 90 + 330 * Math.max(0, ridge) ** 1.4 + 90 * Math.max(0, fbm(u, w, 4, 3, 630)) + 34 * rough; let h = jauh
    if (D[k] < 1e8) { const d = D[k], p = punggung(S[k]), sisi = p - 8 - Math.max(0, d - 15) * (0.86 + 0.5 * rough) + 26 * rough * smooth(20, 120, d), dasar = 70 + 40 * rough; h = d < 15 ? p - 2 : Math.max(sisi, dasar); h = h * (1 - smooth(420, 860, d)) + jauh * smooth(420, 860, d); if (d >= 15) h = Math.min(h, p - 8) }
    H[k] = Math.max(6, h)
  }
  DEKAT = D
}
/** pohon hanya di lembah, jauh dari tembok */
export const gundul = (x: number, z: number) => (DEKAT[Math.round(z / CELL) * N + Math.round(x / CELL)] ?? 0) < 150
