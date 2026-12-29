// Dunia misi 4.4: lembah cerobong batu Kapadokia saat fajar, dan ratusan balon di sepanjang jalan pesawat Leyla. Tanpa DOM.
import { CELL, N, fbm, rng, smooth, type Shape } from '../../world'
import { makePath } from '../jalur'

export const { path, step: STEP, long: LONG, at, locate } = makePath([[1200, 10900], [2300, 9900], [3900, 9700], [5100, 8700], [5000, 7100], [6000, 5900], [7700, 5900], [8900, 4900], [8700, 3300], [9700, 2200], [11200, 1700]])
export const MULAI = 260, ARUS = [2300, 3500], SB = 4200, HALF = 215, BATAS = 118
/** jalan yang dipilih Leyla di antara balon */
export const jalan = (s: number) => ({ lat: 44 * Math.sin(s / 290) + 18 * Math.sin(s / 121 + 1), y: 104 + 24 * Math.sin(s / 247 + 0.6) })
export interface Balon { s: number; lat: number; y: number; /** naik turun (m) */ ayun: number; ph: number; corak: number; besar: number; /** baru naik dari dasar lembah saat rombongan mendekat */ susul: boolean }
export const BALON: Balon[] = (() => {
  const r = rng(441), L: Balon[] = [], tambah = (s: number, lat: number, y: number, o: Partial<Balon> = {}) => { if (y > 14 && y < 235 && Math.abs(lat) < HALF + 30) L.push({ s, lat, y, ayun: 3 + r() * 3, ph: r() * 6.28, corak: Math.floor(r() * 6), besar: 1.35 + r() * 0.35, susul: false, ...o }) }
  // rapat di pinggir jalan Leyla: mengikutinya aman, memotong tidak
  for (let s = 420; s < SB - 250; s += 46) { const j = jalan(s), a = r() * 6.28, d = 39 + r() * 20, arus = s > ARUS[0] && s < ARUS[1]; tambah(s, j.lat + Math.cos(a) * d, j.y - 18 + Math.sin(a) * d * 0.9, { susul: arus && r() < 0.75 }); if (r() < 0.75) { const b = a + 2.4 + r() * 1.4; tambah(s + 20, j.lat + Math.cos(b) * (d + 12), j.y - 18 + Math.sin(b) * (d + 8), { susul: arus && r() < 0.6 }) } }
  // atap balon: terbang di atas rombongan justru yang paling rapat
  for (let s = 380; s < SB - 200; s += 33) { const j = jalan(s), lat = j.lat + (r() - 0.5) * 100, y = Math.max(j.y + 42, 152 + r() * 34); tambah(s, lat, y) }
  // sisanya memenuhi lembah
  for (let k = 0; k < 210; k++) { const s = 150 + r() * (LONG - 300), j = jalan(s), lat = (r() - 0.5) * 2 * HALF, y = 25 + r() * 205, d = Math.hypot(lat - j.lat, y + 18 - j.y); if (d < (s > SB - 250 ? 125 : 95)) continue; tambah(s, lat, y, { ayun: 4 + r() * 8 }) }
  return L
})()
export const kapadokia: Shape = H => {
  const D = new Float32Array(N * N).fill(1e9), rc = Math.ceil(520 / CELL); for (const q of path) { const ci = Math.round(q.x / CELL), cj = Math.round(q.z / CELL); for (let j = Math.max(0, cj - rc); j <= Math.min(N - 1, cj + rc); j++) for (let i = Math.max(0, ci - rc); i <= Math.min(N - 1, ci + rc); i++) { const d = Math.hypot(i * CELL - q.x, j * CELL - q.z), k = j * N + i; if (d < D[k]) D[k] = d } }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const k = j * N + i, u = i / N, v = j / N, a = fbm(u, v, 40, 4, 440), b = fbm(u, v, 9, 3, 442), alur = Math.abs(fbm(u, v, 90, 2, 443)); let h = 118 + 46 * b + 20 * a - 26 * alur * 2
    const m = fbm(u, v, 3, 3, 444); h += 260 * smooth(0.2, 0.46, m) * smooth(700, 1100, D[k] > 1e8 ? 2000 : D[k] + 500)
    if (D[k] < 1e8) { const e = D[k] - HALF - 30 * a, dasar = 12 + 5 * a + 9 * alur; h = dasar + (h - dasar) * smooth(0, 120, e) }
    H[k] = h
  }
}
