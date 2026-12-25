// Badan padat bangunan untuk tabrakan: beberapa kotak per jenis, lebih sederhana daripada gambarnya. Tanpa three.js, dipakai juga oleh pilot uji.
import type { Kind, Places } from './letak'

/** pusat x, z, setengah lebar, setengah dalam, puncak, dasar. Meter, sumbu sama dengan gambar.ts */
type Kotak = [x: number, z: number, w: number, d: number, top: number, low?: number]
const BADAN: Record<Kind, Kotak[]> = {
  rumah: [[0, 0, 6.2, 4.8, 8]], gedung: [[0, 0, 9.5, 8, 4.4], [-1.5, 0.5, 7.4, 6.4, 32], [7, 1, 2.2, 4.8, 21]], gudang: [[0, 0, 8.2, 12, 9.4]], tangki: [[0, 0, 4.4, 4.4, 23.5]],
  mercusuar: [[0, 0, 3.8, 3.8, 33], [7.4, 1, 3.6, 3.2, 5.6]], radar: [[-4.6, 0, 6, 6, 15.4], [6.6, 2.4, 4.4, 4.4, 5.7], [7.6, -4.6, 0.7, 0.7, 21]],
  /** hanya tiang dan rumah mesinnya; bilahnya tidak menabrak */
  kincir: [[0, 0, 1.6, 1.6, 35], [0, 0.9, 1.2, 2.8, 37.4, 34.5]], kapal: [[0, 0, 2.6, 8, 2.4], [0, 3.4, 1.8, 2.4, 5]],
  hanggar: [[0, 0, 19.4, 13.8, 14.6], [22, 5, 4.4, 6, 6]], menara: [[0, 0, 8, 7, 5.3], [0, 0, 4.4, 4.4, 24], [0, 0, 7.4, 7.4, 30.5, 22]],
}
const K = 1.75, CELLS = 128
/** ruang jet: ke samping dan ke atas/bawah, satuan dunia. Lebih sempit daripada sayapnya, supaya nyaris kena tetap lolos */
const SIDE = 6, TALL = 3.5
interface Isi { x: number; y: number; z: number; s: number; c: number; k: number; kotak: Kotak; kind: Kind }
let grid: Map<number, Isi[]> | null = null, world = 1
const cell = (a: number, b: number) => (((b % CELLS) + CELLS) % CELLS) * CELLS + (((a % CELLS) + CELLS) % CELLS)

/** pasang bangunan dunia yang sedang dimuat; null = dunia tanpa bangunan padat */
export function setPadat(places: Places | null, size = 1) {
  grid = null; if (!places) return
  grid = new Map(); world = size
  for (const kind of Object.keys(places) as Kind[]) for (const p of places[kind]) for (const kotak of BADAN[kind]) {
    const k = K * p.size, s = Math.sin(p.yaw), c = Math.cos(p.yaw), x = p.x + (c * kotak[0] + s * kotak[1]) * k, z = p.z + (c * kotak[1] - s * kotak[0]) * k, r = Math.hypot(kotak[2], kotak[3]) * k + SIDE, q = size / CELLS, it: Isi = { x, y: p.y, z, s, c, k, kotak, kind }
    for (let a = Math.floor((x - r) / q); a <= Math.floor((x + r) / q); a++) for (let b = Math.floor((z - r) / q); b <= Math.floor((z + r) / q); b++) { const g = cell(a, b); if (!grid.has(g)) grid.set(g, []); grid.get(g)!.push(it) }
  }
}
export interface Benturan { /** arah menjauh dari bangunan */ nx: number; ny: number; nz: number; push: number; /** jarak ke atas atapnya */ up: number; kind: Kind }
/** bangunan yang disentuh titik ini, dan arah keluar yang terdekat: ke samping atau ke atas */
export function benturan(x: number, y: number, z: number): Benturan | null {
  if (!grid) return null
  const q = world / CELLS, near = (a: number) => a - Math.round(a / world) * world
  for (const o of grid.get(cell(Math.floor(x / q), Math.floor(z / q))) ?? []) {
    const [, , w, d, top, low = -4] = o.kotak, up = o.y + top * o.k + TALL - y; if (up <= 0 || y < o.y + low * o.k - TALL) continue
    const dx = near(x - o.x), dz = near(z - o.z), lx = o.c * dx - o.s * dz, lz = o.s * dx + o.c * dz, px = w * o.k + SIDE - Math.abs(lx), pz = d * o.k + SIDE - Math.abs(lz)
    if (px <= 0 || pz <= 0) continue
    if (up < px && up < pz) return { nx: 0, ny: 1, nz: 0, push: up, up, kind: o.kind }
    const a = px < pz ? Math.sign(lx) || 1 : 0, b = px < pz ? 0 : Math.sign(lz) || 1
    return { nx: o.c * a + o.s * b, ny: 0, nz: o.c * b - o.s * a, push: Math.min(px, pz), up, kind: o.kind }
  }
  return null
}
