// Pengejar: menempuh jejak pemain sedikit di belakang, jadi tidak pernah menembus dinding atau menutupi pandangan.
// Menembak senapan mesin: garis bidik dulu di tempat jet berada, garis menyala penuh, lalu peluru lewat di garis itu.
// Tanpa cincin roll: cincin hanya milik misil Penjaga.
import { TUNING, type Level } from '../difficulty'
import type { CanyonFlight } from './flight'
import { route } from './route'
import { slabs } from './slots'
import { CHASE, SPEED } from './tune'

interface Mark { t: number; x: number; y: number; z: number; yaw: number; pitch: number; lean: number }
export class Chaser {
  x = 0; y = 0; z = 0; yaw = 0; pitch = 0; lean = 0
  phase: 'wait' | 'aim' | 'fire' = 'wait'
  /** detik di fase ini */
  t = 0
  /** garis tembak: menyamping dari garis tengah jalur, dan ketinggiannya */
  u = 0; lineY = 0
  /** terlihat di belakang pemain */
  here = false
  shots = 0; hits = 0
  onAim = () => {}; onCue = () => {}; onFire = () => {}; onHit = () => {}; onArrive = () => {}
  private past: Mark[] = []; private time = 0; private back = 0; private struck = false; private s = 0
  constructor(readonly level: Level) { this.reset() }
  get tune() { return TUNING[this.level].chase }
  /** detik sampai peluru datang, 0 kalau sedang ditembak, tak hingga kalau tidak dibidik */
  get tti() { return this.phase === 'aim' ? this.tune.warn - this.t : this.phase === 'fire' ? 0 : Infinity }
  /** saatnya tap Roll */
  get cue() { return this.tti <= CHASE.cue }
  reset(delay = 2) { this.past.length = 0; this.here = false; this.phase = 'wait'; this.t = 0; this.back = delay }

  step(dt: number, f: CanyonFlight) {
    this.time += dt
    if (f.down) { // pemain jatuh: pengejar melesat lewat di atasnya, mengikuti jalur
      this.phase = 'wait'; this.t = 0
      if (!this.here) return
      this.s += SPEED.burner * dt; const i = route.idx(this.s), k = Math.min(1, dt * 4)
      this.x += (route.x[i] - this.x) * k * 2; this.z += (route.z[i] - this.z) * k * 2; this.y += (96 - this.y) * k; this.yaw = route.yaw[i]; this.pitch = 0
      this.lean = route.tight[i] > 0.2 ? Math.PI / 2 : 0
      return
    }
    this.past.push({ t: this.time, x: f.pos.x, y: f.pos.y, z: f.pos.z, yaw: f.yaw, pitch: f.pitch, lean: f.tilted + f.bank * (1 - f.tilt) })
    while (this.past.length > 2 && this.past[1].t <= this.time - CHASE.delay) this.past.shift()
    if (this.back > 0) { this.back -= dt; if (this.back > 0) return; this.here = true; this.onArrive() }
    if (!this.here) return
    const p = this.past[0]; Object.assign(this, { x: p.x, y: p.y, z: p.z, yaw: p.yaw, pitch: p.pitch, lean: p.lean })
    this.s = f.at * route.step - CHASE.delay * f.speed
    this.t += dt
    const T = this.tune, side = route.side(f.at, f.pos.x, f.pos.z)
    if (this.phase === 'wait') {
      if (this.t > T.wait && this.clear(f)) { this.phase = 'aim'; this.t = 0; this.u = side; this.lineY = f.pos.y; this.onAim() }
    } else if (this.phase === 'aim') {
      const cue = T.warn - CHASE.cue
      if (this.t >= cue && this.t - dt < cue) this.onCue()
      if (this.t >= T.warn) { this.phase = 'fire'; this.t = 0; this.struck = false; this.shots++; this.onFire() }
    } else {
      if (!this.struck && !f.immune && Math.abs(side - this.u) < T.beam && Math.abs(f.pos.y - this.lineY) < T.beam + 3) {
        this.struck = true; const n = Math.sign(side - this.u) || 1
        if (f.hit('tembak', Math.cos(f.yaw) * n * 0.5, -Math.sin(f.yaw) * n * 0.5)) { this.hits++; this.onHit() }
      }
      if (this.t > CHASE.burst) { this.phase = 'wait'; this.t = 0 }
    }
  }
  /** jalan cukup lurus, cukup dekat, dan tidak ada celah yang menuntut perhatian */
  private clear(f: CanyonFlight) {
    if (Math.hypot(this.x - f.pos.x, this.z - f.pos.z) > CHASE.range) return false
    const s = f.at * route.step, far = f.speed * (this.tune.warn + CHASE.burst + 0.3)
    for (let d = -60; d < far; d += 15) if (Math.abs(route.bend[route.idx(s + d)]) > CHASE.bend) return false
    return slabs.every(b => { const d = route.gap(s, b.s); return d < -40 || d > f.speed * CHASE.quiet })
  }
}
