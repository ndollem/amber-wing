// Terbang di selat sempit (sumbunya lurus sepanjang z): tebing di depan tidak mengangkat jet, jet dibantu tetap di tengah,
// dan menyenggol tebing hanya memantulkan. Dipakai 1.1 dan 1.4.
import type * as THREE from 'three'
import { clamp, type Flight, type Input } from '../flight'
import { heightAt } from '../world'
import { STRAIT, wrap } from './m11/course'

/** strength = bantuan 0..1; state.t = jeda antar senggolan. Memanggil f.step */
export function flyStrait(f: Flight, dt: number, inp: Input, strength: number, state: { t: number }, onScrape: (at: THREE.Vector3, nx: number, nz: number) => void) {
  state.t -= dt
  const dx = f.pos.x - STRAIT.x, dz = f.pos.z, err = wrap(Math.PI - f.yaw - clamp(dx / 230, -0.45, 0.45))
  const near = dz > STRAIT.from - 620 && dz < STRAIT.to + 60 && Math.abs(dx) < (dz < STRAIT.from - 40 ? 60 + (STRAIT.from - dz) * 0.55 : 90)
  f.slot = near && Math.abs(wrap(Math.PI - f.yaw)) < 0.9 && (f.pos.y < STRAIT.rim - 20 || (inp.y > 0.15 && Math.abs(dx) < 45 && f.pos.y < 430)) // dari atas pun boleh menukik masuk
  if (f.slot) {
    f.yaw += clamp(err * 2.2, -0.75, 0.75) * strength * dt
    if (dz > STRAIT.from - 160) f.pos.x -= clamp(dx / 22, -1, 1) * 13 * strength * dt
  }
  const ox = f.pos.x, oy = f.pos.y, oz = f.pos.z
  f.step(dt, inp)
  // tebing yang jauh lebih tinggi dari jet = senggolan, bukan tanjakan
  if (heightAt(f.pos.x, f.pos.z) > oy + 5) {
    const e = 9, gx = heightAt(ox - e, oz) - heightAt(ox + e, oz), gz = heightAt(ox, oz - e) - heightAt(ox, oz + e), l = Math.hypot(gx, gz) || 1, nx = gx / l, nz = gz / l
    f.pos.set(ox + nx * 34 * dt, oy + 46 * dt, oz + nz * 34 * dt)
    const side = -Math.sin(f.yaw) * nx - Math.cos(f.yaw) * nz // menjauhkan hidung dari dinding
    f.yaw += Math.sign(wrap(Math.atan2(-nx, -nz) - f.yaw)) * (side < 0 ? 1.6 : 0.4) * dt
    if (state.t <= 0) { state.t = 0.7; f.speed *= 0.72; onScrape(f.pos, nx, nz) }
  }
}
