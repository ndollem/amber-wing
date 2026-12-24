// Celah wajib miring: dua lempeng batu tegak yang menutup ngarai, dengan sela yang lebih sempit dari bentang sayap.
import type { Level } from '../difficulty'
import { TUNING } from '../difficulty'
import { blocks, type Block } from './ground'
import { route } from './route'
import { SLOT, SLOTS } from './tune'

export class Slab implements Block {
  r = 150; slab = true
  x: number; z: number; yaw: number; private c: number; private n: number
  /** s = jarak di jalur, half = setengah lebar sela, length = tebal searah terbang */
  constructor(readonly s: number, readonly half: number, readonly length: number) {
    const i = route.idx(s); this.x = route.x[i]; this.z = route.z[i]; this.yaw = route.yaw[i]; this.c = Math.cos(this.yaw); this.n = Math.sin(this.yaw)
  }
  /** menyamping dari tengah sela (positif = kanan) dan searah terbang */
  across(x: number, z: number) { return (x - this.x) * this.c - (z - this.z) * this.n }
  along(x: number, z: number) { return -(x - this.x) * this.n - (z - this.z) * this.c }
  top(x: number, z: number) { return Math.abs(this.along(x, z)) <= this.length / 2 && Math.abs(this.across(x, z)) >= this.half ? SLOT.top : -1e9 }
}
export const slabs: Slab[] = []
export function placeSlabs(level: Level) {
  const T = TUNING[level].slot
  slabs.splice(0, slabs.length, ...T.use.map(k => new Slab(SLOTS[k].s, (T.gap + SLOTS[k].extra) / 2, SLOTS[k].length)))
  for (let i = blocks.length - 1; i >= 0; i--) if (blocks[i].slab) blocks.splice(i, 1)
  blocks.push(...slabs)
}
