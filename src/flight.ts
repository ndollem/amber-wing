// Model terbang arcade: jet selalu maju, mengejar stick/reticle, dan otomatis menanjak menghindari tanah.
import * as THREE from 'three'
import { heightAt } from './world'

export const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
/** faktor lerp yang tidak bergantung pada fps */
export const damp = (rate: number, dt: number) => 1 - Math.exp(-rate * dt)

export interface Input { x: number; y: number; burner: boolean; top: boolean }

const CRUISE = 130, BURNER = 205, ROLL_TIME = 0.9
const CEILING = 620, MARGIN = 95

export class Flight {
  pos = new THREE.Vector3(2600, 280, 9000)
  yaw = 0.4; pitch = 0; bank = 0
  speed = CRUISE; burn = 0; turn = 0
  /** stick yang sudah dihaluskan; menentukan posisi reticle */
  sx = 0; sy = 0
  private rollT = 1; private rollDir = 1

  roll() { if (this.rollT >= 1) { this.rollT = 0; this.rollDir = Math.abs(this.sx) > 0.15 ? -Math.sign(this.sx) : -this.rollDir } }
  /** sudut barrel roll, terpisah dari bank supaya kamera tidak ikut berputar */
  get spin() { const t = this.rollT; return this.rollDir * Math.PI * 2 * t * t * (3 - 2 * t) }

  step(dt: number, inp: Input) {
    this.sx = lerp(this.sx, inp.x, damp(9, dt)); this.sy = lerp(this.sy, inp.y, damp(9, dt))
    this.rollT = Math.min(1, this.rollT + dt / ROLL_TIME)
    this.burn = lerp(this.burn, inp.burner ? 1 : 0, damp(inp.burner ? 6 : 3, dt))
    this.speed = lerp(this.speed, inp.burner ? BURNER : CRUISE, damp(1.4, dt))

    let turn = this.sx, want = -this.sy * 0.5
    if (inp.top) {
      // dari atas: jet berbelok menuju arah stick di layar (utara = atas)
      const m = Math.hypot(this.sx, this.sy)
      const diff = Math.atan2(-this.sx, -this.sy) - this.yaw
      turn = m > 0.12 ? clamp(-Math.atan2(Math.sin(diff), Math.cos(diff)) * 1.8, -1, 1) * Math.min(1, m * 1.6) : 0
      want = 0
    }
    this.turn = lerp(this.turn, turn, damp(4, dt))
    this.yaw -= this.turn * 0.72 * dt
    this.bank = lerp(this.bank, -this.turn * 1.12, damp(6, dt))

    // batas atas landai; hindari tanah = kemiringan minimum untuk melewati medan di depan
    want = Math.min(want, (CEILING - this.pos.y) / 320)
    const fx = -Math.sin(this.yaw), fz = -Math.cos(this.yaw)
    let need = -1
    for (let d = 60; d <= 1100; d += 65) need = Math.max(need, (heightAt(this.pos.x + fx * d, this.pos.z + fz * d) + MARGIN - this.pos.y) / d, (MARGIN - this.pos.y) / d)
    want = clamp(Math.max(want, Math.atan(need) * 1.15), -0.5, 0.95)
    this.pitch = lerp(this.pitch, want, damp(want > this.pitch ? 3.2 : 2.2, dt))

    const c = Math.cos(this.pitch) * this.speed * dt
    this.pos.x += fx * c; this.pos.z += fz * c; this.pos.y += Math.sin(this.pitch) * this.speed * dt
    this.pos.y = Math.max(this.pos.y, Math.max(0, heightAt(this.pos.x, this.pos.z)) + 40)
  }
}
