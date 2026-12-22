// Tanah yang bisa ditabrak: peta tinggi + halangan yang dipasang saat main (dinding celah, longsor).
// Bantuan dinding, benturan, dan kamera semuanya bertanya ke sini, jadi halangan baru langsung dipahami ketiganya.
import { heightAt } from '../world'

export interface Block { /** pusat dan jari-jari lingkaran pembatas */ x: number; z: number; r: number; /** tinggi puncak di titik ini, atau -1e9 kalau di luar */ top(x: number, z: number): number; /** lempeng celah: benturannya dihitung sendiri di flight.ts */ slab?: boolean }
export const blocks: Block[] = []

export function groundAt(x: number, z: number, slabs = true) {
  let h = heightAt(x, z)
  for (const b of blocks) if ((slabs || !b.slab) && (x - b.x) ** 2 + (z - b.z) ** 2 < b.r * b.r) h = Math.max(h, b.top(x, z))
  return h
}
/** tanah atau air */
export const solid = (x: number, z: number) => Math.max(0, groundAt(x, z))
