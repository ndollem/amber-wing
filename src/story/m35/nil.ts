// Dunia misi 3.5: delta Nil di tengah hujan. Sungai mengalir dari selatan (hulu) ke utara (hilir), bercabang seperti telapak tangan. Tanpa DOM.
import { CELL, N, fbm, smooth, type Bare, type Shape } from '../../world'
import { makePath } from '../jalur'

export const TANAH = 14, WADUK = 34
/** bendungan membentang timur ke barat; stasiun pompa di tepi cabang tengah */
export const BENDUNGAN = { x: 6000, z: 8450, lebar: 430 }, POMPA = { x: 6560, z: 4980 }
/** tempat Cole menunggu di belakang bendungan */ export const BOTOL = { x: 6000, z: 8960 }
export const PIRAMIDA: [x: number, z: number, tinggi: number][] = [[3150, 5700, 350], [2900, 6500, 320], [3250, 7150, 235]]
const SUNGAI = [
  { p: makePath([[6000, 8300], [5930, 7800], [6050, 7300], [5980, 6900]]), l: 105 },
  { p: makePath([[5980, 6950], [5350, 6300], [4900, 5500], [4450, 4500], [4150, 3400], [4000, 2300]]), l: 72 },
  { p: makePath([[5980, 6950], [6150, 6300], [6330, 5600], [6330, 4800], [6200, 3900], [6300, 2900], [6200, 2100]]), l: 84 },
  { p: makePath([[5980, 6950], [6750, 6450], [7450, 5700], [7850, 4700], [8250, 3600], [8500, 2300]]), l: 70 },
]
/** jarak ke tepi air terdekat (m); negatif = di dalam sungai */
const G = 160, S = 12288 / G, jarak = new Float32Array(G * G).fill(1e9)
for (const { p, l } of SUNGAI) for (let k = 0; k < p.path.length; k += 3) { const q = p.path[k], r = Math.ceil(700 / S), ci = Math.round(q.x / S), cj = Math.round(q.z / S); for (let j = Math.max(0, cj - r); j <= Math.min(G - 1, cj + r); j++) for (let i = Math.max(0, ci - r); i <= Math.min(G - 1, ci + r); i++) jarak[j * G + i] = Math.min(jarak[j * G + i], Math.hypot(i * S - q.x, j * S - q.z) - l) }
/** nilai halus di antara titik petanya */
export function tepi(x: number, z: number) { const u = Math.min(G - 1.001, Math.max(0, x / S)), v = Math.min(G - 1.001, Math.max(0, z / S)), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, f = (p: number, q: number) => Math.min(2000, jarak[q * G + p]); return (f(i, j) * (1 - a) + f(i + 1, j) * a) * (1 - b) + (f(i, j + 1) * (1 - a) + f(i + 1, j + 1) * a) * b }
/** waduk di belakang bendungan: 1 = di tengahnya */
export const waduk = (x: number, z: number) => smooth(BENDUNGAN.z + 6, BENDUNGAN.z + 22, z) * (1 - smooth(380, 470, Math.hypot((x - 6000) / 1.15, Math.max(0, z - 9300) * 0.55) + 40 * Math.sin(z / 170))) * (1 - smooth(10400, 10700, z))
export const delta: Shape = H => {
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = i * CELL, z = j * CELL, u = i / N, v = j / N, d = tepi(x, z) + fbm(u, v, 50, 2, 905) * 26, gurun = smooth(330, 1100, d), gumuk = Math.abs(fbm(u, v, 24, 3, 906)), n = fbm(u, v, 6, 4, 907)
    let h = -14 + (TANAH + 14) * smooth(-24, 10, d) + gurun * (3 + 50 * Math.max(0, 0.42 - gumuk) + 26 * Math.max(0, n)); const kota = Math.hypot(x - POMPA.x, z - POMPA.z); if (kota < 420) h = d > 0 ? TANAH : h
    const w = waduk(x, z), sisi = smooth(8200, 8600, z) * (1 - smooth(900, 1700, Math.abs(x - 6000))) * (1 - smooth(10500, 11000, z)); if (sisi > 0.01 && (z > BENDUNGAN.z - 10 || Math.abs(x - 6000) > 190)) h = Math.max(h, TANAH + (WADUK + 14 - TANAH) * sisi)
    if (w > 0) h = h * (1 - w) + 6 * w
    if (z < 2100) h = Math.min(h, h * smooth(1200, 2100, z) - 30 * (1 - smooth(1200, 2100, z))) // laut di ujung delta
    H[j * N + i] = h
  }
}
/** kebun pohon merah berkelompok di sepanjang tepi sungai, tidak di gurun */
export const gundul: Bare = (x, z) => { const d = tepi(x, z); return d < 40 || d > 300 || Math.sin(x / 130) * Math.sin(z / 95 + 2) < 0.35 || Math.hypot(x - POMPA.x, z - POMPA.z) < 330 || Math.hypot(x - BENDUNGAN.x, z - BENDUNGAN.z) < 420 }
