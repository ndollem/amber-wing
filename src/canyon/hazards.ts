// Batu runtuh dan longsor. Pemicunya letak di jalur, jadi bisa dipelajari. Hanya perhitungan; gambarnya di rubble.ts.
// Urutannya selalu: tanda (debu dan kerikil) -> runtuh. Batu jatuh tepat saat jet jelajah tiba, dan hanya menutup satu sisi.
import { TUNING, type Level } from '../difficulty'
import { heightAt, rng } from '../world'
import { BODY, WING, type CanyonFlight } from './flight'
import { blocks, type Block } from './ground'
import { route } from './route'
import { ROCK, ROCKS, SLIDE, SLIDES, SPEED, type Rules } from './tune'

const smooth = (t: number) => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k) }
/** titik dunia dari jarak jalur dan letak menyamping */
const at = (s: number, u: number) => { const i = route.idx(s); return { i, x: route.x[i] + Math.cos(route.yaw[i]) * u, z: route.z[i] - Math.sin(route.yaw[i]) * u } }

export interface Boulder { r: number; x: number; y: number; z: number; /** detik sejak lepas; negatif = masih diam di undakan */ t: number; spin: number; x0: number; y0: number; z0: number; x1: number; y1: number; z1: number; delay: number }

abstract class Hazard {
  /** detik sejak tanda pertama; -1 = belum dipicu */
  t = -1
  constructor(readonly s: number, readonly side: number, readonly warn: number) {}
  /** detik dari tanda pertama sampai bahaya melintang di jalur */
  abstract lead: number
  /** letak menyamping yang aman, untuk petunjuk dan pilot uji */
  abstract safe: number
  abstract length: number
  get live() { return this.t >= 0 }
  /** jarak jet ke awal bahaya; true kalau baru saja dipicu */
  trigger(f: CanyonFlight) {
    const d = route.gap(f.at * route.step, this.s)
    if (this.live || d < 0 || d > this.lead * Math.max(f.speed, SPEED.cruise * 0.8)) return false
    this.t = 0; return true
  }
  abstract step(dt: number, f: CanyonFlight): void
  reset() { this.t = -1 }
}

export class RockFall extends Hazard {
  kind = 'batu' as const
  list: Boulder[] = []; lead: number; safe: number; length = ROCK.along
  constructor(s: number, side: number, warn: number, count: number, seed: number) {
    super(s, side, warn)
    const R = rng(seed * 97 + 5), half = route.half[route.idx(s)]
    // di jalan sempit daerah jatuhnya tidak melewati tengah, supaya sisi aman tetap cukup untuk sayap
    const edge = Math.max(ROCK.edge, ROCK.free - half - 8)
    let cross = 0
    for (let k = 0; k < count; k++) {
      const q = count > 1 ? (k / (count - 1)) ** 1.4 : 0.5, // lebih rapat di dekat tengah
        r = ROCK.size[0] + (ROCK.size[1] - ROCK.size[0]) * R(), sk = s + (((k * 0.618) % 1) - 0.5) * ROCK.along
      const a = at(sk, side * (half + 24)), end = side * (edge + r + (half - 4 - edge - r) * q), b = at(sk, end)
      const y0 = heightAt(a.x, a.z) + r * 0.8, y1 = Math.max(0, heightAt(b.x, b.z)) + r * 0.5
      const pass = ROCK.fall * (Math.max(0, y0 - 60) / (y0 - y1)) ** (1 / ROCK.curve); cross += pass / count
      // tiba di ketinggian terbang saat jet jelajah sampai di titiknya, dengan sebaran
      this.list.push({ r, x: a.x, y: y0, z: a.z, t: -1, spin: R() * 6, x0: a.x, y0, z0: a.z, x1: b.x, y1, z1: b.z, delay: (sk - s) / SPEED.cruise + (R() * 2 - 1) * ROCK.spread - pass })
    }
    this.lead = warn + cross
    const first = Math.min(...this.list.map(b => b.delay)) // yang paling awal pun baru lepas setelah tanda selesai
    this.lead = Math.max(this.lead, warn - first); for (const b of this.list) b.delay += this.lead
    this.safe = (-side * (half + 8 - edge)) / 2
    this.reset()
  }
  reset() { super.reset(); for (const b of this.list) { b.x = b.x0; b.y = b.y0; b.z = b.z0; b.t = -1 } }
  step(dt: number, f: CanyonFlight) {
    if (!this.live) return
    this.t += dt
    for (const b of this.list) {
      b.t = this.t - b.delay
      const k = Math.min(1, Math.max(0, b.t / ROCK.fall))
      const out = 1 - (1 - k) ** 2 // terlempar ke tengah dulu, lalu jatuh
      b.x = b.x0 + (b.x1 - b.x0) * out; b.z = b.z0 + (b.z1 - b.z0) * out; b.y = b.y0 + (b.y1 - b.y0) * k ** ROCK.curve
      if (b.t < 0 || f.down) continue
      const dx = f.pos.x - b.x, dy = f.pos.y - b.y, dz = f.pos.z - b.z, d = Math.hypot(dx, dy, dz)
      if (d > b.r + WING + 2) continue
      const h = Math.hypot(dx, dz) || 1
      if (d < b.r + BODY) { f.hit('batu', dx / h, dz / h, true); continue }
      // ujung sayap: jarak bongkah ke garis sayap
      const c = Math.cos(f.lean), ax = Math.cos(f.yaw) * c, ay = Math.sin(f.lean), az = -Math.sin(f.yaw) * c, w = Math.max(-WING, Math.min(WING, -(dx * ax + dy * ay + dz * az)))
      if (Math.hypot(dx + ax * w, dy + ay * w, dz + az * w) < b.r + 1) f.hit('batu', dx / h, dz / h)
    }
  }
}

export class Slide extends Hazard implements Block {
  kind = 'longsor' as const
  lead: number; x: number; z: number; r: number; safe: number
  private i0: number; private n: number
  /** letak bibir timbunan saat penuh, dihitung ke arah sisi yang runtuh */
  readonly edge: Float32Array; readonly half: Float32Array
  constructor(s: number, side: number, warn: number, readonly length: number, free: number) {
    super(s, side, warn)
    this.i0 = route.idx(s); this.n = Math.round(length / route.step)
    this.half = Float32Array.from({ length: this.n + 1 }, (_, k) => route.half[(this.i0 + k) % route.count])
    this.edge = this.half.map(h => Math.min(h - 14, free - (h + 8)))
    const m = at(s + length / 2, 0); this.x = m.x; this.z = m.z; this.r = length / 2 + 130
    this.lead = warn + SLIDE.time + 0.2
    this.safe = (side * (this.edge[this.n >> 1] - this.half[this.n >> 1] - 8)) / 2
  }
  /** irisan ke-k sudah runtuh seberapa, 0..1; menjalar searah terbang */
  grown(k: number) { return smooth((this.t - this.warn - (k * route.step * 0.9) / SPEED.cruise) / SLIDE.time) }
  front(k: number) { const g = this.grown(k); return this.half[k] + 26 + (this.edge[k] - this.half[k] - 26) * g }
  /** tinggi timbunan: k = irisan, q = menyamping ke arah sisi yang runtuh */
  height(k: number, q: number) {
    const g = this.grown(k), d = q - this.front(k), w = k * route.step
    if (g <= 0 || d <= 0) return -1e9
    const ends = smooth(w / 40) * smooth((this.length - w) / 40)
    return (SLIDE.lip * Math.min(1, d / 13) + (SLIDE.top - SLIDE.lip) * Math.min(1, d / 45) + 5 * Math.sin(w * 0.11 + q * 0.07) * Math.min(1, d / 13)) * ends * (0.4 + 0.6 * g)
  }
  top(x: number, z: number) {
    if (this.t < this.warn) return -1e9
    let best = 1e12, k = 0
    for (let j = 0; j <= this.n; j++) { const i = (this.i0 + j) % route.count, d = (route.x[i] - x) ** 2 + (route.z[i] - z) ** 2; if (d < best) { best = d; k = j } }
    return this.height(k, route.side((this.i0 + k) % route.count, x, z) * this.side)
  }
  point(k: number, q: number) { const i = (this.i0 + k) % route.count, u = q * this.side; return { x: route.x[i] + Math.cos(route.yaw[i]) * u, z: route.z[i] - Math.sin(route.yaw[i]) * u } }
  get rows() { return this.n + 1 }
  /** masih bergerak */
  get moving() { return this.live && this.t < this.warn + SLIDE.time + this.length / SPEED.cruise + 0.1 }
  step(dt: number) {
    if (!this.live) return
    this.t += dt
    if (this.t >= this.warn && !blocks.includes(this)) blocks.push(this)
  }
  reset() { super.reset(); const i = blocks.indexOf(this); if (i >= 0) blocks.splice(i, 1) }
}

export type AnyHazard = RockFall | Slide
export function makeHazards(level: Level, rules: Rules): AnyHazard[] {
  const T = TUNING[level]
  return [
    ...(rules.rocks ? T.rocks.use.map(k => new RockFall(ROCKS[k].s, ROCKS[k].side, T.rocks.warn, T.rocks.count, k + 1)) : []),
    ...(rules.slides ? T.slide.use.map(k => new Slide(SLIDES[k].s, SLIDES[k].side, T.slide.warn, SLIDES[k].length, T.slide.free)) : []),
  ].sort((a, b) => a.s - b.s)
}
