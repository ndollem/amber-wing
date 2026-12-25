// Aturan misi 1.4 tanpa DOM: lima mercusuar berurutan menurut jumlah kilat, dua yang palsu, karang, abu, bahan bakar, dan cahaya di bawah laut.
import * as THREE from 'three'
import { TUNING, type Level } from '../../difficulty'
import { ALAP, Flight, clamp, damp, lerp, type Frame, type Input } from '../../flight'
import { heightAt, rng } from '../../world'
import { RUNWAY, wrap } from '../m11/course'
import { flyStrait } from '../strait'

/** Alap yang terbang rendah: di atas 170 m ada lapisan abu */
export const LOWALAP: Frame = { ...ALAP, margin: 44, floor: 13, ceiling: 165, brave: 0.5 }
export const ASH = { from: 165, full: 225 }
export interface Beacon { x: number; z: number; /** jumlah kilat */ n: number; real: boolean }
/** lima yang benar, lalu dua yang palsu. Yang palsu lebih dekat daripada yang benar, jumlah kilatnya lain, dan letaknya paling sedikit 600 m dari garis yang benar */
export const BEACONS: Beacon[] = [
  { x: 11330, z: 7330, n: 1, real: true }, { x: 10960, z: 5380, n: 2, real: true }, { x: 9420, z: 3420, n: 3, real: true }, { x: 7830, z: 3060, n: 4, real: true }, { x: 7520, z: 5980, n: 5, real: true },
  { x: 10700, z: 3560, n: 5, real: false }, { x: 8930, z: 2560, n: 2, real: false },
]
/** satu kilat, jarak antar kilat, jeda sebelum mengulang (detik) */
const ON = 0.24, EVERY = 0.62, REST = 2.3
/** terang 0..1 pada detik t */
export function flash(b: Beacon, t: number) { const c = (t + b.x * 0.013) % (b.n * EVERY + REST), k = Math.floor(c / EVERY), u = c - k * EVERY; return k < b.n && u < ON ? 1 - 0.5 * (u / ON) : k < b.n && u < ON + 0.12 ? 0.5 * (1 - (u - ON) / 0.12) : 0 }

export interface Rock { x: number; z: number; r: number; h: number }
/** karang menjulang di laut, di dekat garis antar mercusuar; dipanggil sesudah dunia dibuat */
export function makeRocks(): Rock[] {
  const r = rng(77), out: Rock[] = [], legs = BEACONS.slice(0, 5).map((b, i) => [i ? BEACONS[i - 1] : { x: 9900, z: 6900 }, b])
  for (const [a, b] of legs) { let made = 0
    for (let k = 0; k < 90 && made < 6; k++) {
      const t = 0.16 + r() * 0.7, nx = b.z - a.z, nz = a.x - b.x, l = Math.hypot(nx, nz), off = (r() - 0.5) * 420, x = a.x + (b.x - a.x) * t + (nx / l) * off, z = a.z + (b.z - a.z) * t + (nz / l) * off
      if (heightAt(x, z) > -10 || (Math.abs(x - 7850) < 190 && z > 3450 && z < 5350) || out.some(o => Math.hypot(o.x - x, o.z - z) < 230) || BEACONS.some(o => Math.hypot(o.x - x, o.z - z) < 260)) continue
      out.push({ x, z, r: 13 + r() * 10, h: 90 + r() * 120 }); made++
    } }
  return out
}

type Phase = 'antre' | 'lari' | 'terbang' | 'mendarat' | 'selesai' | 'jatuh'
interface Save { x: number; y: number; z: number; yaw: number; time: number }

export class Night {
  f = new Flight({ ...LOWALAP })
  phase: Phase = 'antre'
  time = 0; t = 0
  /** mercusuar berikutnya 0..4; 5 = landasan */
  next = 0
  /** sisa bahan bakar (detik terbang), sudah pernah salah arah, dan jumlah mengulang */
  fuel = 0; wrong = 0; retries = 0; why: 'karang' | 'bbm' = 'karang'
  /** lampu landasan menyala; detik sejak instrumen mati, -1 = masih hidup */
  runway = true; dark = -1
  /** cahaya di bawah laut: letak, terang 0..1, dan 1 = jet terbang rendah di atasnya */
  glow = { x: 0, z: 0, k: 0, on: false, age: 0, turned: 0 }; calm = 0
  on: { lift?: () => void; reach?: (n: number) => void; wrong?: () => void; glow?: (part: 'muncul' | 'ikut') => void; coast?: () => void; lights?: () => void; land?: () => void; done?: () => void; crash?: () => void; scrape?: (at: THREE.Vector3, nx: number, nz: number) => void } = {}
  private saves: Save[] = []; private bump = { t: 0 }; private visited = new Set<number>(); private coastT = -1; private yaw0 = 0
  constructor(public rocks: Rock[], public level: Level) { this.reset() }

  get tune() { return TUNING[this.level].night }
  get goal() { return this.next < 5 ? BEACONS[this.next] : { x: RUNWAY.start, z: RUNWAY.z } }
  get gap() { return Math.hypot(this.goal.x - this.f.pos.x, this.goal.z - this.f.pos.z) }
  /** tebal abu di sekitar jet 0..1 */
  get ash() { return this.phase === 'terbang' ? clamp((this.f.pos.y - ASH.from) / (ASH.full - ASH.from), 0, 1) : 0 }
  private tank(n: number) { const a = n ? BEACONS[n - 1] : { x: 9300, z: 6700 }, b = n < 5 ? BEACONS[n] : { x: RUNWAY.start, z: RUNWAY.z }; return (Math.hypot(b.x - a.x, b.z - a.z) / ALAP.cruise) * this.tune.fuel + 12 + (n === 1 ? 16 : n === 5 ? 14 : 0) } // ruas 2: menunggu Sekar bicara; ruas terakhir: boleh memutar sekali untuk mendarat

  reset(level = this.level) {
    this.level = level; this.phase = 'antre'; this.time = this.t = this.next = this.wrong = this.retries = this.calm = 0; this.runway = true; this.dark = this.coastT = -1; this.saves = []; this.visited.clear()
    this.f = new Flight({ ...LOWALAP }); this.f.pos.set(RUNWAY.start, RUNWAY.y + 5, RUNWAY.z); this.f.yaw = -Math.PI / 2; this.f.speed = 0; this.fuel = this.tank(0) + 10; this.glow = { x: 0, z: 0, k: 0, on: false, age: 0, turned: 0 }
  }
  /** ulang dari mercusuar terakhir */
  retry() {
    const n = this.next, k = this.saves[n - 1]; this.retries++
    if (!k) { const r = this.retries, w = this.wrong; this.reset(); this.retries = r; this.wrong = w; this.t = 1; return }
    const f = (this.f = new Flight({ ...LOWALAP })), b = this.goal; f.pos.set(k.x, 110, k.z); f.yaw = n === 4 ? Math.PI : Math.atan2(-(b.x - k.x), -(b.z - k.z)) + (n % 2 ? 0.5 : -0.5) // tidak langsung menghadap jawabannya
    this.time = k.time; this.fuel = this.tank(n); this.phase = 'terbang'; this.t = 0; this.dark = 99; this.runway = false; this.coastT = -1; this.calm = 0; this.glow.on = n >= 4; this.glow.k = 0
  }

  step(dt: number, inp: Input) {
    const { f } = this; this.t += dt; if (this.dark >= 0) this.dark += dt
    if (this.phase === 'antre') { f.burn = clamp((this.t - 1.6) / 0.8, 0, 1); f.speed = 0; if (this.t > 2.4) { this.phase = 'lari' } return }
    if (this.phase === 'lari') {
      f.speed += 30 * dt; f.burn = 1; if (f.speed > 82) f.pitch = lerp(f.pitch, 0.2, damp(2.4, dt))
      f.pos.x += Math.cos(f.pitch) * f.speed * dt; f.pos.y += Math.sin(f.pitch) * f.speed * dt; f.vel.set(f.speed, 0, 0)
      if (f.pos.y > RUNWAY.y + 24) { this.phase = 'terbang'; this.on.lift?.() } return
    }
    if (this.phase === 'mendarat') { this.touch(dt); return }
    if (this.phase === 'jatuh') { f.fall(dt); return }
    if (this.phase === 'selesai') return
    this.time += dt
    this.shy(dt)
    flyStrait(f, dt, inp, this.next === 4 ? Math.max(0.35, TUNING[this.level].race.strait) : 0, this.bump, (at, nx, nz) => { this.fuel -= 2; this.on.scrape?.(at, nx, nz) })
    if (f.knocked) this.fuel -= 2 // membentur bangunan: sama dengan menyenggol tebing
    this.amber(dt)
    this.fuel -= dt * (1 + f.burn * 0.8) * (1 - this.calm * 1.25)
    for (const r of this.rocks) if (f.pos.y < r.h + 4 && Math.hypot(f.pos.x - r.x, f.pos.z - r.z) < r.r + 8) return this.crash('karang')
    if (this.fuel <= 0) return this.crash('bbm')
    this.lights()
    if (this.next === 5) this.home(dt)
  }
  private crash(why: Night['why']) { this.why = why; this.phase = 'jatuh'; this.t = 0; this.on.crash?.() }

  /** jet bergeser pelan menjauhi karang di depannya, tergantung tingkat */
  private shy(dt: number) {
    const { f } = this, n = this.tune.nudge; if (!n) return
    const ux = -Math.sin(f.yaw), uz = -Math.cos(f.yaw)
    for (const r of this.rocks) { const dx = r.x - f.pos.x, dz = r.z - f.pos.z, along = ux * dx + uz * dz, side = Math.cos(f.yaw) * dx - Math.sin(f.yaw) * dz; if (along > 0 && along < 260 && Math.abs(side) < r.r + 24 && f.pos.y < r.h + 10) { const s = -Math.sign(side || 1) * n * dt; f.pos.x += Math.cos(f.yaw) * s; f.pos.z -= Math.sin(f.yaw) * s; return } }
  }
  private lights() {
    const { f } = this
    BEACONS.forEach((b, i) => {
      const d = Math.hypot(b.x - f.pos.x, b.z - f.pos.z)
      if (i === this.next && d < this.tune.reach) {
        this.saves[i] = { x: f.pos.x, y: f.pos.y, z: f.pos.z, yaw: f.yaw, time: this.time }; this.next++; this.fuel = Math.max(this.fuel * 0.35, 0) + this.tank(this.next); this.visited.clear()
        if (i === 0) { this.dark = 0; this.runway = false }
        if (i === 3) { this.glow.on = true; this.glow.age = 0; this.yaw0 = f.yaw }
        this.on.reach?.(i)
      } else if (this.dark >= 0 && i !== this.next && (!b.real || i > this.next)) {
        if (d < 430 && !this.visited.has(i)) { this.visited.add(i); this.wrong++; this.on.wrong?.() } else if (d > 900) this.visited.delete(i)
      }
    })
  }
  /** cahaya amber berenang di depan jet, ikut membelok, dan diam-diam condong ke arah selat. Hanya ada di air */
  private amber(dt: number) {
    const g = this.glow, { f } = this
    if (!g.on) { g.k = lerp(g.k, 0, damp(1, dt)); this.calm = lerp(this.calm, 0, damp(2, dt)); return }
    // cukup jauh di depan supaya tidak tertutup badan jet dari kamera belakang; mendekat kalau di depan sana sudah darat
    const at = (d: number) => [f.pos.x - Math.sin(f.yaw) * d, f.pos.z - Math.cos(f.yaw) * d], ahead = [430, 330, 240].find(d => { const [x, z] = at(d); return heightAt(x, z) < -8 }) ?? 240; let [tx, tz] = at(ahead)
    if (f.pos.z < 4950 && Math.abs(f.pos.x - 7850) < 900) tx += clamp(7850 - tx, -70, 70)
    if (!g.age) { g.x = tx; g.z = tz } g.age += dt
    g.x = lerp(g.x, tx, damp(1.7, dt)); g.z = lerp(g.z, tz, damp(1.7, dt))
    const coast = this.next === 5 && this.gap < 1500, wet = heightAt(g.x, g.z) < -8 && !coast
    g.k = lerp(g.k, wet ? 1 : 0, damp(wet ? 0.9 : 2.5, dt))
    const was = g.turned; if (was === 0 && g.k > 0.35) { g.turned = 1; this.yaw0 = f.yaw; g.age = 0.01; this.on.glow?.('muncul') } else if (was === 1 && (Math.abs(wrap(f.yaw - this.yaw0)) > 0.5 && g.age > 5 || g.age > 11)) { g.turned = 2; this.on.glow?.('ikut') }
    this.calm = lerp(this.calm, g.k > 0.4 && f.pos.y < 100 && Math.hypot(g.x - f.pos.x, g.z - f.pos.z) < 560 ? 1 : 0, damp(1.6, dt))
  }
  private home(dt: number) {
    const { f } = this
    if (this.coastT < 0 && this.gap < 1350) { this.coastT = 0; this.on.coast?.() }
    if (this.coastT >= 0) { const was = this.coastT; this.coastT += dt; if (!this.runway && (was > 6.5 || this.gap < 560)) { this.runway = true; this.on.lights?.() } }
    const ax = f.pos.x - RUNWAY.start
    if (this.runway && ax > -160 && ax < 700 && Math.abs(f.pos.z - RUNWAY.z) < 130 && f.pos.y < RUNWAY.y + 120 && Math.abs(wrap(f.yaw + Math.PI / 2)) < 0.75) { this.phase = 'mendarat'; this.t = 0; f.slot = false; this.on.land?.() }
  }
  /** mendarat sendiri: turun ke garis tengah, menyentuh, lalu melambat */
  private touch(dt: number) {
    const { f } = this, down = f.pos.y <= RUNWAY.y + 5.4
    f.burn = 0; f.speed = Math.max(0, f.speed - (down ? 34 : 16) * dt); f.yaw += wrap(-Math.PI / 2 - f.yaw) * damp(2.2, dt); f.turn = lerp(f.turn, 0, damp(4, dt)); f.bank = lerp(f.bank, 0, damp(4, dt))
    f.pitch = lerp(f.pitch, down ? 0 : 0.05, damp(2, dt)); f.pos.x += f.speed * dt; f.pos.z = lerp(f.pos.z, RUNWAY.z, damp(1.6, dt)); f.pos.y = Math.max(RUNWAY.y + 5, f.pos.y - Math.max(9, (f.pos.y - RUNWAY.y) * 0.75) * dt); f.vel.set(f.speed, 0, 0)
    if (f.speed <= 1) { this.phase = 'selesai'; this.t = 0; this.on.done?.() }
  }
}
