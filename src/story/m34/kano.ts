// Dunia misi 3.4: Kano di tengah harmattan. Tanah datar, gumuk pasir di tepi, dan enam ladang damar yang menutupi kota. Tanpa DOM.
import { CELL, N, fbm, smooth, type Bare, type Shape } from '../../world'

export const TANAH = 12
/** arah = arah lintasan pengeboman (rad, 0 = utara). siapa = yang bertugas di sektor itu */
export interface Sektor { n: number; x: number; z: number; arah: number; siapa: 'aku' | 'cole' | 'hana' | 'zainab' }
export const SEKTOR: Sektor[] = [
  { n: 1, x: 4200, z: 7900, arah: -1.2, siapa: 'aku' }, { n: 2, x: 5700, z: 7250, arah: -1.05, siapa: 'aku' }, { n: 3, x: 7250, z: 7450, arah: -1.4, siapa: 'cole' },
  { n: 4, x: 7350, z: 5950, arah: 0.2, siapa: 'hana' }, { n: 5, x: 5900, z: 4950, arah: 1.15, siapa: 'aku' }, { n: 6, x: 5100, z: 3450, arah: 0.35, siapa: 'zainab' },
]
export const MULAI = { x: 1900, z: 8750, yaw: -1.25 }
/** titik yang dilewati di antara sektor 2 dan 5: di antara ladang Cole dan ladang Hana */
export const LEWAT = { x: 7150, z: 6650 }
/** kapal musuh yang sudah menunggu sebelum skuadron tiba: maju dan samping dari titik mulai, lalu tingginya. Pemandangan saja, bukan bagian dari serangan; jaraknya cukup dari jalur terbang */
const TUNGGU: [maju: number, samping: number, tinggi: number][] = [[620, -200, 262], [800, 250, 280], [1080, -330, 300], [1330, 310, 268], [1620, -260, 290]]
export const MENUNGGU = TUNGGU.map(([a, b, y]) => ({ x: MULAI.x - Math.sin(MULAI.yaw) * a + Math.cos(MULAI.yaw) * b, y, z: MULAI.z - Math.cos(MULAI.yaw) * a - Math.sin(MULAI.yaw) * b }))
/** ukuran satu ladang (m), dan simpul damarnya: maju dan samping dari pusat ladang */
export const LUAS = { x: 560, z: 440 }, SIMPUL: [maju: number, samping: number][] = [[-165, -34], [-85, 40], [5, -22], [92, 46], [170, -30]]
export const simpul = (s: Sektor, i: number) => { const [a, b] = SIMPUL[i], c = Math.cos(s.arah), d = Math.sin(s.arah); return { x: s.x - d * a + c * b, z: s.z - c * a - d * b } }
const dekat = (x: number, z: number) => Math.min(...SEKTOR.map(s => Math.hypot(x - s.x, z - s.z)))
export const kano: Shape = H => {
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = i * CELL, z = j * CELL, u = i / N, v = j / N, d = dekat(x, z), jauh = smooth(700, 1500, d), gumuk = Math.abs(fbm(u, v, 22, 3, 811)), n = fbm(u, v, 7, 4, 812)
    H[j * N + i] = TANAH + jauh * (4 + 46 * Math.max(0, 0.42 - gumuk) + 34 * Math.max(0, n)) + 260 * smooth(4300, 6000, Math.hypot(x - 5400, z - 6200)) * Math.max(0, 0.35 + n)
  }
}
/** pohon hanya berkelompok di pinggir kota */
export const gundul: Bare = (x, z) => dekat(x, z) < 760 || Math.sin(x / 210) * Math.sin(z / 170 + 1) < 0.62 || dekat(x, z) > 1900
