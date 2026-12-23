// Aturan misi 1.1 tanpa gambar dan tanpa DOM, jadi bisa diterbangkan pilot uji di Node (tools/uji-misi.mjs).
import * as THREE from 'three'
import { TUNING, type Level } from '../../difficulty'
import { Flight, PIPIT, clamp, damp, lerp, type Input } from '../../flight'
import { heightAt } from '../../world'
import { GATE, RUNWAY, STEP, STRAIT, wrap, type Line } from './course'

export type Rival = 'raka' | 'togar' | 'gilang'
/** laju di jalan lurus dan di tikungan (m/detik), jalur samping, jeda berangkat (detik). Gilang paling lambat: kalah darinya = finis terakhir */
const SPEC: Record<Rival, { fast: number; slow: number; lane: number; go: number }> = {
  raka: { fast: 146, slow: 104, lane: -12, go: 0.8 }, togar: { fast: 134, slow: 92, lane: 20, go: 1.5 }, gilang: { fast: 136, slow: 80, lane: -30, go: 2.3 },
}
/** Pipit mulai bergerak, lalu mengangkat hidung pada laju ini */
const ROLL_AT = 3.2, LIFT = 66
const COUGH = 2.6, MOCK_TIME = 3.4

export interface Jet { who: Rival; s: number; speed: number; lane: number; pos: THREE.Vector3; yaw: number; pitch: number; bank: number; burn: number; done: number }
type Phase = 'antre' | 'lari' | 'terbang' | 'finis' | 'habis'
interface Save { s: number; left: number; time: number; rivals: number[]; strait: boolean }

const v = new THREE.Vector3()

export class Race {
  f = new Flight({ ...PIPIT })
  phase: Phase = 'antre'
  /** detik sejak roda lepas landas; sisa waktu; detik di fase sekarang */
  time = 0; left = 0; t = 0
  /** gerbang berikutnya 0..7, 8 = finis */
  next = 0
  /** panas mesin 0..1, dan sisa batuk setelah kepanasan */
  heat = 0; cough = 0
  /** jarak tempuh pemain di garis balap */
  s = 0
  strait = false; missed = 0; scrapes = 0; retries = 0
  rivals: Jet[] = (['raka', 'togar', 'gilang'] as const).map(who => ({ who, s: 0, speed: 0, lane: 0, pos: new THREE.Vector3(), yaw: 0, pitch: 0, bank: 0, burn: 0, done: 0 }))
  on: { gate?: (n: number, bonus: number) => void; miss?: (n: number, cost: number) => void; lift?: () => void; strait?: () => void; cough?: () => void; scrape?: (at: THREE.Vector3, nx: number, nz: number) => void; finish?: () => void; timeout?: () => void } = {}
  private saves: Save[] = []; private inside = 0; private scrapeT = 0; private mockT = 0; private mock = 0
  constructor(public line: Line, public level: Level) { this.reset() }

  private at(s: number) { return clamp(Math.round(s / STEP), 0, this.line.n - 1) }
  private budget(n: number) {
    const L = this.line, a = n ? L.gates[n - 1].s : 700, b = n < 8 ? L.gates[n].s : L.finish
    return ((b - a) / PIPIT.cruise) * TUNING[this.level].race.time
  }
  reset(level = this.level, quick = false) {
    this.level = level; this.phase = 'antre'; this.t = quick ? ROLL_AT - 0.8 : 0; this.time = this.next = this.s = this.heat = this.cough = this.missed = this.scrapes = this.retries = 0; this.strait = false
    this.f = new Flight({ ...PIPIT }); this.f.pos.set(RUNWAY.start, RUNWAY.y + 4.5, RUNWAY.z); this.f.yaw = -Math.PI / 2; this.f.speed = 0
    this.left = this.budget(0) + 8; this.saves = []; this.mockT = this.mock = this.inside = 0
    this.rivals.forEach((r, i) => { r.s = 60 + i * 38; r.speed = r.done = 0; r.lane = (i - 1) * 11; this.rail(r, 0) })
  }
  /** ulang dari gerbang terakhir yang dilewati */
  retry() {
    const n = this.next, k = this.saves[n - 1]
    if (!k) { const c = this.retries; this.reset(this.level, true); this.retries = c + 1; return }
    const g = this.line.gates[n - 1], f = (this.f = new Flight({ ...PIPIT }))
    f.pos.set(g.x, g.y, g.z); f.yaw = g.yaw; this.s = k.s; this.time = k.time; this.left = Math.max(k.left, this.budget(n) * 1.1); this.strait = k.strait
    this.heat = this.cough = this.inside = this.mock = this.mockT = 0; this.retries++; this.phase = 'terbang'
    this.rivals.forEach((r, i) => { r.s = k.rivals[i]; r.done = 0; r.speed = 110; this.rail(r, 0) })
  }

  /** urutan pemain, 1 = terdepan */
  get rank() { return 1 + this.rivals.filter(r => (this.phase === 'finis' ? r.done : r.done || r.s > this.s)).length }
  rival(who: Rival) { return this.rivals.find(r => r.who === who)! }
  get beatGilang() { return this.phase === 'finis' && !this.rival('gilang').done }
  get gateLeft() { const g = this.line.gates[this.next]; return g ? Math.hypot(g.x - this.f.pos.x, g.z - this.f.pos.z) : 1e9 }
  /** sedang di dalam selat, di bawah bibir tebing */
  get inStrait() { return this.f.slot }

  step(dt: number, inp: Input) {
    const { f } = this
    this.t += dt; this.scrapeT -= dt
    if (this.phase === 'antre' && this.t >= ROLL_AT) { this.phase = 'lari' }
    if (this.phase === 'antre') { f.burn = clamp((this.t - ROLL_AT + 1.2) / 1.2, 0, 0.7); f.speed = 0; f.pos.y = RUNWAY.y + 4.5 }
    else if (this.phase === 'lari') {
      f.speed += 21 * dt; f.burn = 0.9
      if (f.speed > LIFT) f.pitch = lerp(f.pitch, 0.24, damp(2.6, dt))
      f.pos.x += Math.cos(f.pitch) * f.speed * dt; f.pos.y += Math.sin(f.pitch) * f.speed * dt; f.vel.set(f.speed, 0, 0)
      if (f.pos.y > RUNWAY.y + 26) { this.phase = 'terbang'; this.on.lift?.() }
    } else this.fly(dt, inp)
    this.progress()
    if (this.phase === 'terbang') {
      this.time += dt; this.left -= dt; this.gates()
      if (this.left <= 0 && this.phase === 'terbang') { this.left = 0; this.phase = 'habis'; this.t = 0; this.on.timeout?.() }
    }
    if (this.phase !== 'habis') for (const r of this.rivals) this.drive(r, dt)
  }

  private fly(dt: number, inp: Input) {
    const { f } = this, T = TUNING[this.level].race, over = this.phase !== 'terbang'
    let { x, y } = inp
    if (over) { // setelah finis: jet lurus dan naik pelan sendiri
      const j = this.at(this.s + 200); x = clamp(wrap(f.yaw - this.line.yaw[j]) * 1.5, -0.5, 0.5); y = clamp((f.pos.y - 130) / 120, -0.4, 0.4)
    }
    const burner = inp.burner && !this.cough && !over
    this.heat = clamp(this.heat + (burner ? dt / T.heat : -dt / 6), 0, 1)
    if (this.cough > 0) this.cough = Math.max(0, this.cough - dt)
    else if (this.heat >= 1) { this.cough = COUGH; this.on.cough?.() }
    f.power = this.cough ? 0.74 : 1

    // selat: tebing di depan tidak mengangkat jet, dan jet dibantu tetap di tengah
    const dx = f.pos.x - STRAIT.x, dz = f.pos.z, err = wrap(Math.PI - f.yaw - clamp(dx / 230, -0.45, 0.45))
    const near = dz > STRAIT.from - 620 && dz < STRAIT.to + 60 && Math.abs(dx) < (dz < STRAIT.from - 40 ? 60 + (STRAIT.from - dz) * 0.55 : 90)
    f.slot = near && Math.abs(wrap(Math.PI - f.yaw)) < 0.9 && f.pos.y < STRAIT.rim - 20
    if (f.slot) {
      const deep = dz > STRAIT.from - 160
      f.yaw += clamp(err * 2.2, -0.75, 0.75) * T.strait * dt
      if (deep) f.pos.x -= clamp(dx / 22, -1, 1) * 13 * T.strait * dt
    }
    const ox = f.pos.x, oy = f.pos.y, oz = f.pos.z
    f.step(dt, { ...inp, x, y, burner, top: false })
    // tebing yang jauh lebih tinggi dari jet = senggolan, bukan tanjakan
    if (heightAt(f.pos.x, f.pos.z) > oy + 5) {
      const e = 9, gx = heightAt(ox - e, oz) - heightAt(ox + e, oz), gz = heightAt(ox, oz - e) - heightAt(ox, oz + e), l = Math.hypot(gx, gz) || 1, nx = gx / l, nz = gz / l
      f.pos.set(ox + nx * 34 * dt, oy + 46 * dt, oz + nz * 34 * dt)
      const side = -Math.sin(f.yaw) * nx - Math.cos(f.yaw) * nz // menjauhkan hidung dari dinding
      f.yaw += Math.sign(wrap(Math.atan2(-nx, -nz) - f.yaw)) * (side < 0 ? 1.6 : 0.4) * dt
      if (this.scrapeT <= 0) { this.scrapeT = 0.7; this.scrapes++; f.speed *= 0.72; this.on.scrape?.(f.pos, nx, nz) }
    }
    // tercatat lewat selat kalau benar-benar menyusurinya di bawah bibir tebing
    if (Math.abs(f.pos.x - STRAIT.x) < 80 && f.pos.z > STRAIT.from && f.pos.z < STRAIT.to && f.pos.y < 190) this.inside += dt
    else if (this.inside > 0) { if (this.inside > 3.5 && f.pos.z >= STRAIT.to && !this.strait && this.next === 5) { this.strait = true; this.on.strait?.() } this.inside = 0 }
  }

  /** letak pemain di garis balap, dicari di sekitar letak terakhir */
  private progress() {
    const L = this.line, p = this.f.pos, a = this.next ? L.gates[this.next - 1].s : 0, b = (this.next < 8 ? L.gates[this.next].s : L.n * STEP) + 60
    if (this.next === 5 && Math.abs(p.x - STRAIT.x) < 260 && p.z > 3500 && p.z < STRAIT.to + 300) { this.s = Math.max(this.s, a + (b - a) * clamp((p.z - 2800) / 2700, 0, 1)); return }
    let best = 1e12, at = this.at(this.s)
    for (let i = this.at(a), n = this.at(b); i <= n; i++) { const d = (L.x[i] - p.x) ** 2 + (L.z[i] - p.z) ** 2; if (d < best) { best = d; at = i } }
    this.s = at * STEP
  }

  private gates() {
    const { f, line: L } = this, n = this.next
    if (n >= 8) { if (this.s >= L.finish) { this.phase = 'finis'; this.t = 0; this.on.finish?.() } return }
    const g = L.gates[n], dx = f.pos.x - g.x, dz = f.pos.z - g.z, along = -Math.sin(g.yaw) * dx - Math.cos(g.yaw) * dz, side = Math.cos(g.yaw) * dx - Math.sin(g.yaw) * dz
    if (along < 0 || along > 260) return
    const slack = TUNING[this.level].race.slack, hit = Math.abs(side) < GATE.half + slack && Math.abs(f.pos.y - g.y) < GATE.high + slack
    if (!hit && Math.abs(side) > 460) return // terlalu jauh: harus kembali
    this.next++
    const bonus = this.budget(this.next)
    this.left = Math.min(this.left, TUNING[this.level].race.carry) + bonus
    if (hit) this.on.gate?.(n, bonus)
    else { const cost = TUNING[this.level].race.miss; this.missed++; this.left = Math.max(1.5, this.left - cost); this.time += cost; this.on.miss?.(n, cost) }
    this.saves[n] = { s: this.s, left: this.left, time: this.time, rivals: this.rivals.map(r => r.s), strait: this.strait }
    if (n === 0) this.mockT = MOCK_TIME
  }

  /** letakkan lawan di garis; cornerness membuatnya melebar ke luar tikungan */
  private rail(r: Jet, dt: number) {
    const L = this.line, i = this.at(r.s), yaw = L.yaw[i], out = Math.sign(L.bend[i]) * L.corner[i] * 105 // belok kiri = melebar ke kanan
    const want = (r.s < 900 ? (this.rivals.indexOf(r) - 1) * 11 : SPEC[r.who].lane) + out
    r.lane = dt ? lerp(r.lane, want, damp(0.9, dt)) : want
    const x = L.x[i] + Math.cos(yaw) * r.lane, z = L.z[i] - Math.sin(yaw) * r.lane, y = Math.max(L.y[i] + (r.s < 420 ? 0.5 : 6), Math.max(0, heightAt(x, z)) + (r.s < 700 ? 4.5 : 30))
    const old = v.copy(r.pos); r.pos.set(x, y, z)
    if (!dt) { r.yaw = yaw; r.pitch = r.bank = 0; return }
    const k = damp(6, dt), dy = clamp((r.pos.y - old.y) / Math.max(1, r.speed * dt), -0.5, 0.6)
    r.pos.x = old.x + (r.pos.x - old.x) * damp(14, dt); r.pos.z = old.z + (r.pos.z - old.z) * damp(14, dt); r.pos.y = old.y + (r.pos.y - old.y) * damp(3, dt)
    r.yaw += wrap(yaw - r.yaw) * k; r.pitch = lerp(r.pitch, dy, k); r.bank = lerp(r.bank, clamp(L.bend[i] * 420, -1.15, 1.15), damp(3, dt))
  }
  private drive(r: Jet, dt: number) {
    const S = SPEC[r.who], L = this.line, started = this.phase === 'antre' ? this.t > S.go : true
    if (!started) { r.burn = 0.3; this.rail(r, 0); return }
    const ahead = L.corner[this.at(r.s + 90)], T = TUNING[this.level].race
    // tarikan halus supaya balapan tidak bubar: yang jauh di depan sedikit santai, yang tertinggal sedikit ngebut
    const gap = r.s - this.s, band = r.who === 'raka' ? 1 : 1 - clamp(gap / 6000, -0.05, 0.08)
    let want = lerp(S.fast, S.slow, ahead) * T.rival * band
    if (r.s < 800) want = Math.min(want, 40 + r.s * 0.16)
    const gilang = r.who === 'gilang'
    // Gilang menunggu di samping Pipit sampai gerbang 1, mengejek, lalu melesat
    if (gilang && this.next <= 1 && r.s > 600 && !this.saves[0]) want = clamp(this.f.speed + (this.s + 46 - r.s) * 0.5, 30, 160)
    if (this.mockT > 0 && this.phase === 'terbang') { this.mockT -= dt; if (gilang) want = clamp(this.f.speed + (this.s + 46 - r.s) * 0.5, 30, 175) }
    else if (gilang && this.next <= 1 && this.saves[0]) want = Math.max(want, 172)
    r.speed = lerp(r.speed, want, damp(r.s < 800 ? 0.9 : 1.6, dt)); r.s = Math.min(r.s + r.speed * dt, (L.n - 2) * STEP); r.burn = clamp((want - 95) / 45, 0.1, 1)
    this.rail(r, dt)
    if (gilang) {
      this.mock = lerp(this.mock, this.phase === 'terbang' && this.mockT > 0 ? 1 : 0, damp(this.mockT > 0 ? 1.6 : 1.1, dt))
      if (this.mock > 0.02) {
        const { f } = this, c = Math.cos(f.yaw), s = Math.sin(f.yaw)
        r.pos.lerp(v.set(f.pos.x + c * 40 - s * 42, f.pos.y + 7, f.pos.z - s * 40 - c * 42), this.mock * damp(9, dt) * 2 > 1 ? 1 : this.mock * 0.9)
        r.yaw += wrap(f.yaw - r.yaw) * this.mock; r.bank += Math.sin(this.t * 7) * 0.6 * this.mock * (this.mockT > 0.8 ? 1 : 0)
      }
    }
    if (!r.done && r.s >= L.finish && this.phase !== 'finis') r.done = this.rivals.filter(o => o.done).length + 1
  }
}
