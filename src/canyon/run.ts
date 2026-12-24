// Satu tantangan: jet + aturan + gerbang + bahaya + batas waktu. Tidak menyentuh layar, jadi pilot uji bisa menerbangkannya cepat.
import { TUNING, type Level } from '../difficulty'
import { Chaser } from './chaser'
import { CanyonFlight, type Stick } from './flight'
import { makeHazards, type AnyHazard } from './hazards'
import { route } from './route'
import { placeSlabs, slabs } from './slots'
import { CHASE, HIT, SPEED, type Rules } from './tune'

export class Run {
  f = new CanyonFlight(); level: Level = 'kadet'; rules: Rules = {}
  hazards: AnyHazard[] = []; chaser: Chaser | null = null
  /** gerbang berikutnya, waktu putaran, sisa waktu */
  next = 1; time = 0; left = Infinity
  over: '' | 'selesai' | 'habis' = ''
  on = { gate: (_bonus: number) => {}, finish: () => {}, timeout: () => {}, respawn: () => {}, warn: (_h: AnyHazard) => {} }
  private last = 0

  setup(level: Level, rules: Rules, s = 0) {
    for (const h of this.hazards) h.reset()
    this.level = this.f.level = level; this.rules = rules
    placeSlabs(level); this.hazards = makeHazards(level, rules); this.chaser = rules.chase ? new Chaser(level) : null
    this.f.stats = { scrapes: 0, crashes: 0, hits: 0 }; this.f.place(s); this.lap()
    this.next = Math.max(0, route.gates.findIndex(g => g.s > this.last + 1)) // tidak ada lagi di depan = garis finis
  }
  private lap() {
    this.time = 0; this.over = ''; this.next = 1; this.last = this.f.at * route.step
    this.left = this.rules.clock ? TUNING[this.level].clock.start + this.bonus(0) : Infinity
    for (const h of this.hazards) h.reset()
  }
  /** tambahan waktu dari gerbang i sampai gerbang sesudahnya */
  private bonus(i: number) { const G = route.gates, d = (G[(i + 1) % G.length].s - G[i].s + route.len) % route.len; return (d / SPEED.cruise) * TUNING[this.level].clock.gain }
  /** celah berikutnya yang wajib miring, dalam meter; negatif = baru dilewati */
  get slot() { const s = this.f.at * route.step; let r = 1e9; for (const b of slabs) { const d = route.gap(s, b.s); if (d > -b.length / 2 - 14 && d < r) r = d } return r }

  step(dt: number, stick: Stick) {
    if (this.over) return
    const f = this.f
    f.step(dt, stick); this.time += dt
    for (const h of this.hazards) { if (!f.down && h.trigger(f)) this.on.warn(h); h.step(dt, f) }
    this.chaser?.step(dt, f)
    if (f.down > HIT.respawn) this.respawn()
    if (!f.down) this.gates()
    if (this.rules.clock && !this.over && (this.left -= dt) <= 0) { this.left = 0; this.over = 'habis'; this.on.timeout() }
  }
  private gates() {
    const s = this.f.at * route.step, G = route.gates, g = G[this.next].s
    // lewat garis kalau letak sebelumnya di belakang dan sekarang di depan (jarak melingkar)
    if (route.gap(g, this.last) < 0 && route.gap(g, s) >= 0 && Math.abs(route.gap(this.last, s)) < 200) {
      if (this.next === 0) {
        if (this.rules.endless) { this.on.finish(); this.f.stats = { scrapes: 0, crashes: 0, hits: 0 }; this.lap() } else { this.over = 'selesai'; this.on.finish() }
        return
      }
      const b = this.rules.clock ? this.bonus(this.next) : 0
      this.left += b; this.next = (this.next + 1) % G.length; this.on.gate(b)
    }
    this.last = s
  }
  /** kembali ke gerbang terakhir; bahaya di depannya dipasang lagi */
  private respawn() {
    const G = route.gates, g = G[(this.next + G.length - 1) % G.length]
    this.f.place(g.s + 4); this.last = this.f.at * route.step
    for (const h of this.hazards) if (route.gap(this.last, h.s + h.length) > 0) h.reset()
    this.chaser?.reset(CHASE.back); this.on.respawn()
  }
}
