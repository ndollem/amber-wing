// Ibu kota pesisir di misi 2.1: jalur berbentuk U, gedung, jembatan layang, dan bentuk tanahnya. Tanpa DOM.
// Letak dihitung dalam s = meter di sepanjang jalur dan lat = meter ke kanan jalur. yaw 0 = ke -z.
import { LEVELS, type Level } from '../../difficulty'
import { CELL, N, fbm, islands, rng, smooth, type Shape } from '../../world'

/** jalan raya masuk (ke utara), setengah lingkaran di pusat kota, lalu jalan raya keluar (ke selatan, ke laut) */
const C = { x: 7500, z: 5200 }, R = 1200, Z0 = 11400, L1 = Z0 - C.z, L2 = L1 + Math.PI * R
export const COAST = 9900, LAND = 8
/** titik penting di jalur */
export const S = { coast: Z0 - COAST, drops: 3400, fall: 4100, home: 5350, /** adegan Gilang mulai, dan tempat kendali kembali */ gilang: 8050, /** titik mulainya kalau adegannya sudah berupa panel manga */ panel: 8400, back: 9020, /** sesudah tikungan: cincin pertama harus muncul saat jalannya lurus */ hunt: 10010, slits: 11250, out: L2 + COAST - C.z, end: L2 + COAST - C.z + 260 }
export const CENTER = C, RADIUS = R

export interface Spot { x: number; z: number; yaw: number }
export function at(s: number, lat = 0): Spot {
  let x: number, z: number, yaw: number
  if (s <= L1) { x = C.x - R; z = Z0 - s; yaw = 0 }
  else if (s >= L2) { x = C.x + R; z = C.z + s - L2; yaw = -Math.PI }
  else { const a = (s - L1) / R; x = C.x - R * Math.cos(a); z = C.z - R * Math.sin(a); yaw = -a }
  return { x: x + Math.cos(yaw) * lat, z: z - Math.sin(yaw) * lat, yaw }
}
export function locate(x: number, z: number): { s: number; lat: number; yaw: number } {
  if (z > C.z) return x < C.x ? { s: Z0 - z, lat: x - (C.x - R), yaw: 0 } : { s: L2 + z - C.z, lat: C.x + R - x, yaw: -Math.PI }
  const dx = x - C.x, dz = z - C.z, a = Math.atan2(-dz, -dx)
  return { s: L1 + a * R, lat: R - Math.hypot(dx, dz), yaw: -a }
}

const inCity = (x: number, z: number, m = 0) => Math.min(x - 5150 + m, 9950 + m - x, z - 3500 + m, COAST + m - z)
export const capital: Shape = H => {
  islands(H)
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = i * CELL, z = j * CELL, k = j * N + i, d = inCity(x, z), rough = fbm(i / N, j / N, 30, 3, 140) * 120
    let h = H[k]
    // teluk di selatan kota: jalan masuk dan keluar lewat laut
    if (z > COAST - 400) { const sea = 1 - smooth(0, 700, Math.max(0, Math.abs(x - C.x) - 3000)); h += (Math.min(h, -34) - h) * sea * smooth(-10, 60, z - COAST) }
    if (d > -420) h += (LAND - h) * smooth(z > COAST - 500 ? -14 : -420, z > COAST - 500 ? 6 : -40, d + (z > COAST - 500 ? 0 : rough))
    H[k] = h
  }
}
export const paved = (x: number, z: number) => inCity(x, z, 60) > 0

export interface Tower { x: number; z: number; w: number; d: number; h: number; /** badan atas yang lebih ramping, mulai setinggi ini */ step: number; tone: number; blue?: boolean }
export const PITCH = 132, GX = 5210, GZ = 3560, NX = 36, NZ = 48
const corridor = (s: number) => (s < S.fall ? 80 : s < S.hunt ? 72 : 64)
/** gedung biru ibu Gilang, di tepi luar tikungan sehingga tampak lurus di depan */
export const BLUE: Tower = { ...at(8900, -142), w: 62, d: 62, h: 186, step: 999, tone: 0, blue: true }
export const BALCONY = 126
export const towers: (Tower | null)[] = (() => {
  const r = rng(41), list: (Tower | null)[] = []
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const w = 66 + r() * 34, d = 66 + r() * 34, x = GX + (i + 0.5) * PITCH + (r() - 0.5) * 14, z = GZ + (j + 0.5) * PITCH + (r() - 0.5) * 14, a = r(), b = r(), tone = r(), q = locate(x, z), near = Math.abs(q.lat), half = Math.max(w, d) * 0.55
    list.push(null)
    if (z + d / 2 > COAST - 30 || near - half < corridor(q.s) || Math.hypot(x - BLUE.x, z - BLUE.z) < 105 || (q.lat < 0 && q.s > 8480 && q.s < 9160 && near - half < 112)) continue // gedung biru berdiri sendiri, supaya terlihat dari jauh
    // makin ke pusat dan makin dekat jalan raya, makin tinggi
    const core = smooth(1500, 3000, q.s) * (1 - 0.35 * smooth(L2 + 3300, L2 + 4700, q.s)), row = 1 - smooth(150, 420, near)
    if (row < 0.3 && a < 0.16) continue // taman dan lapangan
    const h = (34 + 70 * a) + core * (row * (128 + 120 * b) + (1 - row) * a * a * 170)
    list[list.length - 1] = { x, z, w, d, h, step: h > 170 && tone > 0.35 ? h * (0.6 + 0.2 * b) : 999, tone }
  }
  return list
})()
/** gedung di petak tempat (x, z) berada */
export function towerAt(x: number, z: number) { const i = Math.floor((x - GX) / PITCH), j = Math.floor((z - GZ) / PITCH); return i < 0 || j < 0 || i >= NX || j >= NZ ? null : towers[j * NX + i] }

/** penghalang melintang di jalur: dari lat a sampai b, setinggi y0 sampai y1, tebal 2 x half. from = tingkat terendah yang memakainya */
export interface Slab { kind: 'layang' | 'titian' | 'gedung' | 'derek' | 'heli' | 'balon'; s: number; a: number; b: number; y0: number; y1: number; half: number; from?: Level }
export const SLABS: Slab[] = [
  { kind: 'layang', s: 2150, a: -400, b: 400, y0: 74, y1: 86, half: 15 }, { kind: 'layang', s: 2950, a: -400, b: 400, y0: 70, y1: 82, half: 15 },
  // derek menara: lengannya menjulur di atas jalan, dan muatannya menggantung di ujung kabel
  { kind: 'derek', s: 3700, a: -2, b: 92, y0: 116, y1: 124, half: 4 }, { kind: 'derek', s: 3700, a: 2, b: 30, y0: 74, y1: 116, half: 6 },
  { kind: 'derek', s: 4560, a: -92, b: 2, y0: 126, y1: 134, half: 4 }, { kind: 'derek', s: 4560, a: -30, b: -2, y0: 80, y1: 126, half: 6 },
  { kind: 'titian', s: 5150, a: -84, b: 84, y0: 132, y1: 148, half: 9 },
  { kind: 'gedung', s: 5800, a: -90, b: -4, y0: 0, y1: 290, half: 26 },
  { kind: 'heli', s: 6330, a: -13, b: 25, y0: 90, y1: 130, half: 22 },
  { kind: 'titian', s: 6700, a: -84, b: 84, y0: 112, y1: 128, half: 9 },
  { kind: 'gedung', s: 7250, a: 6, b: 90, y0: 0, y1: 300, half: 26 },
  { kind: 'balon', s: 7560, a: -90, b: -2, y0: 112, y1: 162, half: 18 },
  { kind: 'gedung', s: 8900, a: -173, b: -111, y0: 0, y1: 186, half: 31 }, // gedung biru
  { kind: 'heli', s: 14120, a: -29, b: 9, y0: 152, y1: 192, half: 22 },
]
/** semburan: damar mendidih saat pemain masih jauh, lalu naik setinggi h di atas permukaannya, dari lat a sampai b. Penuh selebar jalan = harus lewat atas */
export interface Surge { s: number; a: number; b: number; h: number; from?: Level }
export const SURGES: Surge[] = [
  { s: 4980, a: -90, b: 2, h: 210 }, { s: 6010, a: -90, b: 90, h: 88 }, { s: 6960, a: -90, b: 4, h: 200 }, { s: 7760, a: -90, b: 90, h: 62 },
  { s: 9480, a: -4, b: 90, h: 180 }, { s: 12190, a: 0, b: 90, h: 160 }, { s: 13330, a: -90, b: 6, h: 150 }, { s: 13880, a: -90, b: 90, h: 44 },
]
/** sulur yang melintang di antara gedung dan bergerak naik turun: lewat atas atau bawahnya */
export interface Vine { s: number; at: number; from?: Level }
export const VINES: Vine[] = [{ s: 4760, at: 0.2 }, { s: 5330, at: 0.6 }, { s: 6500, at: 0.4 }, { s: 7400, at: 0.8 }, { s: 9720, at: 0.5 }, { s: 10960, at: 0.9 }, { s: 12760, at: 0.3 }, { s: 14380, at: 0.7 }]
/** jari-jari sulur (m) */
export const VINE = 5.5
export const uses = (level: Level, from?: Level) => !from || LEVELS.indexOf(level) >= LEVELS.indexOf(from)
/** celah antargedung yang menutup: tengah celah. Setengah lebar akhirnya per tingkat di difficulty.ts */
export const SLITS = [{ s: 11300, c: -18 }, { s: 11900, c: 26 }, { s: 12480, c: -30 }, { s: 13050, c: 20 }, { s: 13600, c: -12 }]

/** tinggi damar di titik s; naik dari jalanan. Bergantung pada letak pemain, jadi mengulang dari titik mana pun tetap adil */
export const damarAt = (s: number) => 34 * smooth(S.fall + 150, 5600, s) + 58 * smooth(5600, 8900, s) + 50 * smooth(S.hunt, 13600, s)
