// Alap Mk II di topan, tanpa DOM: sayap yang mengikuti kecepatan, pelat yang menahan angin, dan firasat. Dipakai tempat uji berangin sekarang, dan misi 3.3 nanti.
import * as THREE from 'three'
import { TUNING, type Level } from '../../difficulty'
import { ALAP, Flight, clamp, damp, lerp, type Input } from '../../flight'
import { N, CELL, fbm, smooth, type Shape } from '../../world'
import { makePath } from '../jalur'
import { wrap } from '../m11/course'
import type { Shot } from '../m23/sneak'

/** Rasa Alap Mk II. Pelan: sayap naik, belok tajam. Kencang: sayap rata, cepat, belok lebar. Tidak ada tombol baru: cukup tahan burner atau tidak */
export const ALAP2_RASA = { cruise: 112, burner: 218, /** laju belok (rad/detik) saat sayap naik dan saat rata */ naik: 1.12, rata: 0.46, /** kecepatan tempat sayap mulai turun dan selesai */ dari: 126, sampai: 196, /** bagian angin yang ditahan pelat saat menyala penuh */ tahan: 0.55 }
export const sayapDi = (speed: number) => smooth(ALAP2_RASA.dari, ALAP2_RASA.sampai, speed)

const J = makePath([[1500, 11000], [2300, 10000], [3500, 9500], [4300, 8500], [4300, 7300], [5200, 6400], [6500, 6100], [7600, 5400], [8100, 4300], [8900, 3300], [10000, 2600]])
export const { at, locate, long: LONG } = J
export const START = 500, END = LONG - 500
export interface Gate { s: number; lat: number; y: number }
/** rapat berselang-seling = ditempuh pelan; jauh dan lurus = ditempuh dengan burner */
export const GATES: Gate[] = [[1150, 0, 150], [1500, 85, 140], [1850, -85, 150], [2200, 85, 165], [3300, 0, 150], [4300, 20, 140], [4650, -80, 150], [5000, 85, 150], [5350, -80, 160], [6500, 0, 150], [7500, 30, 140], [7850, -85, 150], [8200, 85, 150], [9300, 0, 160], [10400, 0, 150]].filter(g => g[0] < END - 150).map(([s, lat, y]) => ({ s, lat, y }))
/** hembusan: dari s sampai s, dan arahnya (1 = ke kanan) */
export const GUSTS = [{ from: 1300, to: 2150, dir: 1 }, { from: 3180, to: 3650, dir: -1 }, { from: 4450, to: 5250, dir: 1 }, { from: 6150, to: 6900, dir: 1 }, { from: 7650, to: 8300, dir: -1 }, { from: 9150, to: 10000, dir: 1 }]
/** tempat musuh muncul: selalu di luar hembusan, supaya kilatannya terbaca */
export const FOES = [{ s: 2520, side: -1 }, { s: 5400, side: 1 }, { s: 8400, side: -1 }, { s: 3850, side: 1 }]
/** kilatan mendahului musuh sekian detik */
export const OMEN = 1.5
export const PEAK = { x: 10600, z: 700 }

export const sea: Shape = H => {
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i * CELL, z = j * CELL, d = Math.hypot(x - PEAK.x, z - PEAK.z), n = fbm(i / N, j / N, 24, 4, 610); H[j * N + i] = -40 + 900 * Math.pow(Math.max(0, 1 - d / 2300), 1.7) * (1 + 0.12 * n) + 60 * smooth(2500, 1900, d) * (0.6 + n) }
  // pulau batu di kiri dan kanan jalur, untuk rasa kecepatan
  for (let k = 0; k < 40; k++) { const s = 500 + k * 290, side = k % 2 ? 1 : -1, q = at(s, side * (250 + ((k * 73) % 160))), r = 38 + ((k * 31) % 34), top = 70 + ((k * 47) % 110), n = Math.ceil((r * 1.6) / CELL), ci = Math.round(q.x / CELL), cj = Math.round(q.z / CELL)
    for (let j = cj - n; j <= cj + n; j++) for (let i = ci - n; i <= ci + n; i++) if (i >= 0 && j >= 0 && i < N && j < N) { const d = Math.hypot(i * CELL - q.x, j * CELL - q.z) / r; if (d < 1.5) H[j * N + i] = Math.max(H[j * N + i], -40 + (top + 40) * (1 - smooth(0.45, 1.45, d))) } }
}

const v = new THREE.Vector3()
export class Topan {
  f = new Flight({ ...ALAP }); phase: 'terbang' | 'selesai' = 'terbang'; time = 0; s = 0; lat = 0; road = 0
  /** 0 = sayap naik, 1 = rata */ sayap = 0; /** nyala pelat 0..1 */ nyala = 0; /** 0..1 sisa kilatan firasat: SATU pita yang lewat sekali di sayap, 0,6 detik. Tidak pernah diulang beruntun */ kilat = 0
  /** dorongan angin sekarang (m/detik, + = ke kanan), sebelum dan sesudah ditahan pelat */ wind = 0; push = 0
  next = 0; passed = 0; missed = 0; hits = 0; dodged = 0; shot: Shot | null = null
  foe: { pos: THREE.Vector3; yaw: number; t: number; side: number; fired: boolean; gone: number } | null = null
  on: { gate?: (ok: boolean) => void; gust?: (dir: number) => void; omen?: () => void; foe?: () => void; fire?: () => void; dodge?: () => void; hit?: () => void; done?: () => void } = {}
  private wave = -1; private inGust = -1; private warned = -1; private ox = 0
  /** pelat = false: tanpa bagian alien, untuk membandingkan. tetap = sayap terkunci di tengah */
  constructor(public level: Level, public pelat = true, public tetap = false) { this.reset() }
  get tune() { return TUNING[this.level].topan }
  get now() { const n = this.shot; return !!n?.live && n.tti <= this.tune.early && n.tti >= this.tune.late }
  get foes() { return FOES.slice(0, this.tune.shots).sort((a, b) => a.s - b.s) }

  reset(level = this.level) {
    this.level = level; const p = at(START), f = (this.f = new Flight({ ...ALAP, cruise: ALAP2_RASA.cruise, burner: ALAP2_RASA.burner, margin: 60, floor: 26, ceiling: 380 })); f.pos.set(p.x, 150, p.z); f.yaw = this.road = p.yaw; f.speed = ALAP2_RASA.cruise
    this.phase = 'terbang'; this.time = this.sayap = this.nyala = this.kilat = this.wind = this.push = this.next = this.passed = this.missed = this.hits = this.dodged = this.lat = this.ox = 0; this.s = START; this.shot = this.foe = null; this.wave = this.warned = -1; this.inGust = -1
  }
  rolled() { const n = this.shot; if (!n?.live || n.tti > 3) return; if (this.now) { n.live = false; n.t = 0; this.dodged++; this.on.dodge?.() } }

  step(dt: number, inp: Input) {
    const { f, tune: T } = this, R = ALAP2_RASA, fly = this.phase === 'terbang'; if (fly) this.time += dt
    this.sayap = this.tetap ? 0.5 : sayapDi(f.speed); f.frame.turn = lerp(R.naik, R.rata, this.sayap)
    let x = fly ? inp.x : 0; const y = fly ? inp.y : 0, far = Math.max(0, Math.abs(this.lat) - 230) / 200 // jauh dari jalur: hidungnya pelan-pelan dibelokkan pulang
    f.yaw += wrap(this.road - clamp(-this.lat / 260, -0.7, 0.7) * Math.min(1, far) - f.yaw) * damp((T.guide * (1 - 0.8 * Math.abs(x)) + Math.min(1.2, far * 1.4)), dt)
    f.step(dt, { ...inp, x, y: Math.abs(y) < 0.08 ? clamp((f.pos.y - 150) / 220, -0.2, 0.2) : y, burner: fly && inp.burner, top: false })
    // angin mendorong menyamping. Pelat menyala begitu hembusannya terasa, dan menahan sebagian
    const g = GUSTS.findIndex(q => this.s > q.from && this.s < q.to), q = GUSTS[g], k = q ? smooth(q.from, q.from + 130, this.s) * (1 - smooth(q.to - 130, q.to, this.s)) : 0
    if (g !== this.inGust) { this.inGust = g; if (q) this.on.gust?.(q.dir) }
    this.wind = q ? q.dir * k * T.gust * (1 + 0.28 * Math.sin(this.time * 1.7) + 0.14 * Math.sin(this.time * 4.3)) : 0
    this.nyala = lerp(this.nyala, this.pelat && k > 0.2 ? 1 : 0, damp(k > 0.2 ? 5 : 4, dt)); this.push = this.wind * (1 - R.tahan * this.nyala)
    this.ox = lerp(this.ox, this.push, damp(3, dt)); f.pos.x += Math.cos(this.road) * this.ox * dt; f.pos.z -= Math.sin(this.road) * this.ox * dt; f.bank += -this.ox * 0.004 * dt * 60 * 0.12
    const w = locate(f.pos.x, f.pos.z, this.s); this.s = w.s; this.lat = w.lat; this.road = w.yaw
    if (!fly) return
    const t = GATES[this.next]; if (t && this.s >= t.s) { const ok = Math.abs(this.lat - t.lat) < T.gate + 6 && Math.abs(f.pos.y - t.y) < T.gate + 6; this.next++; if (ok) this.passed++; else this.missed++; this.on.gate?.(ok) }
    this.hunt(dt); if (this.s > END) { this.phase = 'selesai'; this.on.done?.() }
  }

  private hunt(dt: number) {
    const { f, tune: T } = this, list = this.foes, i = this.wave + 1, c = list[i]
    this.kilat = Math.max(0, this.kilat - dt / 0.6)
    if (!this.foe && c && this.s > c.s - OMEN * f.speed && this.warned < i) { this.warned = i; if (this.pelat) { this.kilat = 1; this.on.omen?.() } }
    if (!this.foe && c && this.s > c.s) { this.wave = i; this.foe = { pos: new THREE.Vector3(), yaw: 0, t: 0, side: c.side, fired: false, gone: 0 }; this.on.foe?.() }
    const e = this.foe; if (e) {
      e.t += dt; if (e.fired && !this.shot) e.gone += dt; const come = smooth(0, 1.7, e.t), go = smooth(0, 2.6, e.gone), p = at(this.s + 560 + 260 * (1 - come), e.side * (60 + 300 * (1 - come) + 420 * go)); e.pos.set(p.x, 175 + 210 * (1 - come) + 240 * go, p.z); e.yaw = p.yaw + Math.PI + go * 2 * e.side; if (e.gone > 2.6) this.foe = null
      if (e.t > 1.9 && !e.fired) { e.fired = true; const pos = e.pos.clone(); this.shot = { pos, vel: new THREE.Vector3(), close: pos.distanceTo(f.pos) / T.eta, tti: T.eta, t: 0, live: true }; this.on.fire?.() } }
    const n = this.shot; if (!n) return; n.t += dt
    if (!n.live) { n.pos.addScaledVector(n.vel, dt); if (n.t > 1.6) this.shot = null; return }
    n.pos.addScaledVector(f.vel, dt); const d = n.pos.distanceTo(f.pos); n.tti = d / n.close
    if (d < n.close * dt || n.tti < 0.04) { this.shot = null; this.hits++; this.on.hit?.(); return }
    n.pos.addScaledVector(v.subVectors(f.pos, n.pos).normalize(), n.close * dt); n.vel.copy(f.vel).addScaledVector(v, n.close)
  }
}

export interface Habit { shake: number; lag: number; at: number; spread: number; /** pakai burner di jalur lurus */ gas: 'pintar' | 'selalu' | 'tidak' }
export const HABITS: Record<string, Habit> = { rapi: { shake: 0, lag: 0, at: 0.5, spread: 0, gas: 'pintar' }, biasa: { shake: 0.15, lag: 0.12, at: 0.55, spread: 0.4, gas: 'pintar' }, jempol: { shake: 0.25, lag: 0.26, at: 0.6, spread: 0.6, gas: 'pintar' }, ngebut: { shake: 0.15, lag: 0.12, at: 0.55, spread: 0.4, gas: 'selalu' }, pelan: { shake: 0.15, lag: 0.12, at: 0.55, spread: 0.4, gas: 'tidak' }, bengong: { shake: 0, lag: 0, at: -1, spread: 0, gas: 'tidak' } }
export function makePilot(e: Topan, h: Habit, roll: () => void, seed = 1) {
  let t = 0, r = seed * 7919, id: unknown = null, when = 0; const late: Input[] = [], rnd = () => (r = (r * 16807) % 2147483647) / 2147483647
  return (dt: number): Input => {
    t += dt; const { f, shot } = e; if (shot?.live && shot !== id) { id = shot; when = h.at + (rnd() - 0.5) * h.spread } if (shot?.live && h.at > 0 && shot.tti < when) roll()
    const g = GATES[e.next] ?? { s: END + 300, lat: 0, y: 150 }, far = g.s - e.s, p = at(Math.min(g.s, e.s + 260), far > 260 ? lerp(g.lat, e.lat, clamp((far - 260) / 500, 0, 0.6)) : g.lat), w = (k: number) => h.shake * Math.sin(t * k + seed) * Math.sin(t * k * 0.4 + seed * 2)
    const off = wrap(Math.atan2(-(p.x - f.pos.x), -(p.z - f.pos.z)) - f.yaw), out = h.at < 0 ? { x: 0, y: 0, ax: 0, ay: 0, burner: false, top: false, cockpit: false } : { x: clamp(-off * 2.6 + w(1.6), -1, 1), y: clamp((f.pos.y - g.y) / 45 + w(1.3) * 0.5, -1, 1), ax: 0, ay: 0, burner: h.gas === 'selalu' || (h.gas === 'pintar' && far > 420 && Math.abs(off) < 0.35), top: false, cockpit: false }
    late.push(out); return h.lag && late.length > h.lag / dt ? late.shift()! : h.lag ? late[0] : late.pop()!
  }
}
