// Aturan misi 1.3 tanpa DOM: tiga senior, misil latihan, roll, flare, dan duel dengan Raka. Bisa diterbangkan pilot uji di Node.
// Misil manusia: TANPA cincin. Waktunya hanya dibaca dari lampu dan nada.
import * as THREE from 'three'
import { LEVELS, TUNING, type Level } from '../../difficulty'
import { ALAP, Flight, clamp, damp, lerp, terrainSlope, type Input } from '../../flight'
import { heightAt } from '../../world'
import { RUNWAY, wrap } from '../m11/course'
import type { Rival } from '../m11/race'

export const LAST = 120, TURN = 60, HP = 3
/** jeda dua misil beruntun: terlalu lama untuk satu roll, terlalu singkat untuk roll kedua */
const GAP = 1.35
const WHO: Rival[] = ['raka', 'togar', 'gilang']
/** letak membuntuti: detik di belakang pemain, geser samping dan atas (m) */
const TAIL: Record<Rival, [lag: number, side: number, up: number]> = { raka: [1.7, 0, 16], togar: [2.1, 62, 4], gilang: [2.3, -62, 8] }

/** jadwal tembakan menit pertama: detik, penembak, lama misil sampai (detik), penembak kedua, tingkat paling rendah yang memakainya */
const PLAN: { at: number; who: Rival; eta: number; two?: Rival; from?: Level }[] = [
  { at: 2.5, who: 'togar', eta: 10 }, { at: 17, who: 'gilang', eta: 4.6 }, { at: 24.5, who: 'togar', eta: 4, from: 'pilot' }, { at: 30.5, who: 'raka', eta: 3.6 },
  { at: 38.5, who: 'gilang', eta: 5.4, two: 'togar' }, { at: 47.5, who: 'raka', eta: 3.2, from: 'pilot' }, { at: 52, who: 'togar', eta: 3.8 },
]
/** duel: Raka berputar tiap CYCLE detik; menembak dari belakang, lalu di depan dari FRONT[0] sampai FRONT[1] */
const CYCLE = 14.5, BEGIN = 66, FIRE = 1.6, FRONT = [6.6, 13.6]
const DUEL: { eta: number; two?: boolean; twoFrom?: Level }[] = [{ eta: 3.6 }, { eta: 3.4, two: true, twoFrom: 'pilot' }, { eta: 3.6, two: true }, { eta: 3, two: true, twoFrom: 'ace' }]

export interface Shot { id: number; who: Rival; pos: THREE.Vector3; dir: THREE.Vector3; /** laju mendekat (m/detik) */ close: number; tti: number; t: number; /** hidup = masih mengejar pemain */ live: boolean; gone: boolean; lure: THREE.Vector3 | null }
export interface Senior { who: Rival; pos: THREE.Vector3; vel: THREE.Vector3; yaw: number; pitch: number; bank: number; burn: number; /** 0 di belakang, 1 mundur dari pertarungan */ away: number }
interface Mark { x: number; y: number; z: number; yaw: number; pitch: number; bank: number }

const v = new THREE.Vector3(), still: Input = { x: 0, y: 0, ax: 0, ay: 0, burner: false, top: false, cockpit: false }

export class Duel {
  f = new Flight(ALAP)
  phase: 'terbang' | 'selesai' | 'habis' = 'terbang'
  /** detik bertahan, dan detik di fase sekarang */
  time = 0; t = 0
  hp = HP; flares = 0; refill = 0; hits = 0; dodged = 0; safe = 0
  shots: Shot[] = []; seniors: Senior[] = WHO.map(who => ({ who, pos: new THREE.Vector3(), vel: new THREE.Vector3(), yaw: 0, pitch: 0, bank: 0, burn: 0.4, away: 0 }))
  /** kunci ke Raka 0..1, dan sudah pernah terkunci */
  lock = 0; locked = false; /** Raka sedang di depan dan bisa dikunci */ ahead = false
  on: { fire?: (s: Shot, pair: boolean, first: boolean) => void; dodge?: (s: Shot) => void; bad?: (why: 'early' | 'late') => void; hit?: (s: Shot) => void; decoy?: (n: number) => void; terrain?: (s: Shot) => void; turn?: () => void; lock?: () => void; done?: () => void; out?: () => void } = {}
  private path: Mark[] = []; private acc = 0; private seq = 0; private fired = new Set<string>(); private later: { at: number; who: Rival; eta: number; pair?: boolean }[] = []; private turned = false
  private front = { yaw: 0, weave: 0, turn: 0 }
  constructor(public level: Level) { this.reset() }

  get tune() { return TUNING[this.level].duel }
  /** misil terdekat yang masih mengejar */
  get near(): Shot | null { let b: Shot | null = null; for (const s of this.shots) if (s.live && (!b || s.tti < b.tti)) b = s; return b }
  /** saat yang tepat untuk roll */
  get now() { const n = this.near; return !!n && n.tti <= this.tune.early && n.tti >= this.tune.late }
  get raka() { return this.seniors[0] }

  /** half = mulai dari menit kedua */
  reset(level = this.level, half = false) {
    this.level = level; this.phase = 'terbang'; this.time = half ? TURN : 0; this.t = this.refill = this.dodged = this.safe = this.lock = this.acc = 0; if (!half) this.hits = 0
    this.hp = HP; this.flares = this.tune.flares; this.shots = []; this.later = []; this.locked = this.ahead = this.turned = false; this.fired.clear()
    const f = (this.f = new Flight(ALAP)); f.pos.set(8350, 260, 7250); f.yaw = Math.atan2(-0.47, -0.88) // matahari tepat di belakang ekor
    this.path = Array.from({ length: 200 }, (_, i) => ({ x: f.pos.x + Math.sin(f.yaw) * ALAP.cruise * i / 30, y: f.pos.y, z: f.pos.z + Math.cos(f.yaw) * ALAP.cruise * i / 30, yaw: f.yaw, pitch: 0, bank: 0 }))
    for (const s of this.seniors) { s.away = 0; this.behind(s, 0) }
  }

  /** barrel roll baru saja dimulai */
  rolled() {
    const n = this.near; if (!n || n.tti > 3) return
    const { early, late } = this.tune
    let ok = 0; for (const s of this.shots) if (s.live && s.tti <= early && s.tti >= late) { s.live = false; s.t = 0; ok++; this.dodged++; this.on.dodge?.(s) }
    if (!ok) this.on.bad?.(n.tti > early ? 'early' : 'late')
  }
  /** true = flare keluar */
  flare() {
    if (this.flares <= 0 || this.phase !== 'terbang') return false
    this.flares--; let n = 0
    for (const s of this.shots) if (s.live) { s.live = false; s.t = 0; s.lure = this.f.pos.clone().addScaledVector(this.f.vel, -0.35).add(v.set((n - 0.5) * 30, -22, 0)); n++ }
    this.on.decoy?.(n); return true
  }

  step(dt: number, inp: Input) {
    const { f } = this
    if (this.phase === 'terbang') this.time += dt; else this.t += dt
    f.step(dt, this.phase === 'terbang' ? inp : { ...still, y: clamp((f.pos.y - 280) / 200, -0.4, 0.4) })
    if ((this.acc += dt) >= 1 / 30) { this.acc -= 1 / 30; const m = this.path.pop()!; Object.assign(m, { x: f.pos.x, y: f.pos.y, z: f.pos.z, yaw: f.yaw, pitch: f.pitch, bank: f.bank }); this.path.unshift(m) }
    this.safe = Math.max(0, this.safe - dt)
    if (this.flares < this.tune.flares && (this.refill += dt / this.tune.reload) >= 1) { this.flares++; this.refill = 0 }
    if (this.phase === 'terbang') this.schedule()
    for (const s of this.seniors) this.drive(s, dt)
    for (const s of this.shots) this.guide(s, dt)
    this.shots = this.shots.filter(s => !s.gone)
    if (this.phase === 'terbang') this.aim(dt)
    if (this.phase === 'terbang' && this.time >= LAST) { this.phase = 'selesai'; this.t = 0; for (const s of this.shots) s.live = false; this.on.done?.() }
  }

  private allowed(l?: Level) { return !l || LEVELS.indexOf(this.level) >= LEVELS.indexOf(l) }
  private once(key: string, at: number) { if (this.time < at || this.fired.has(key)) return false; this.fired.add(key); return this.time < at + 1 }
  private schedule() {
    const eta = this.tune.eta
    PLAN.forEach((p, i) => { if (this.allowed(p.from) && this.once(`a${i}`, p.at)) { this.launch(p.who, i ? p.eta * eta : p.eta, !!p.two, i === 0); if (p.two) this.later.push({ at: this.time + GAP, who: p.two, eta: p.eta * eta }) } })
    if (!this.turned && this.time >= TURN) { this.turned = true; this.on.turn?.() }
    DUEL.forEach((d, i) => { const two = !!d.two && this.allowed(d.twoFrom); if (this.once(`b${i}`, BEGIN + CYCLE * i + FIRE)) { this.launch('raka', d.eta * eta, two, false); if (two) this.later.push({ at: this.time + GAP, who: 'raka', eta: d.eta * eta }) } })
    // setelah dikunci Raka lebih serius: satu tembakan tambahan di tiap putaran
    if (this.locked) DUEL.forEach((_, i) => { if (this.once(`c${i}`, BEGIN + CYCLE * i + FIRE + 7.6) && this.time < LAST - 3) this.launch('raka', 3.3 * eta, false, false) })
    for (const l of this.later) if (this.time >= l.at) { l.at = 1e9; this.launch(l.who, l.eta, !!l.pair, false) }
  }
  private launch(who: Rival, eta: number, pair: boolean, first: boolean) {
    const s = this.seniors[WHO.indexOf(who)], pos = s.pos.clone(); pos.y -= 5
    const d = pos.distanceTo(this.f.pos), rear = -Math.sin(this.f.yaw) * (pos.x - this.f.pos.x) - Math.cos(this.f.yaw) * (pos.z - this.f.pos.z) < -120
    // terlalu dekat atau masih di samping: tunggu, supaya misil tidak pernah kena tanpa peringatan
    if ((d < 170 || !rear) && this.time < LAST - eta) { this.later.push({ at: this.time + 0.3, who, eta, pair }); return }
    const shot: Shot = { id: ++this.seq, who, pos, dir: v.subVectors(this.f.pos, pos).normalize().clone(), close: d / eta, tti: eta, t: 0, live: true, gone: false, lure: null }
    this.shots.push(shot); this.on.fire?.(shot, pair, first)
  }
  private guide(s: Shot, dt: number) {
    const { f } = this; s.t += dt
    if (s.live) {
      s.pos.addScaledVector(f.vel, dt) // ikut maju bersama jet dulu, baru diukur: kalau terbalik, misilnya bisa menempel di belakang jet selamanya
      const d = s.pos.distanceTo(f.pos), close = s.close * (1 - 0.3 * f.burn) // burner hanya mengulur waktu
      s.tti = d / close
      if (d < close * dt || s.tti < 0.04) {
        s.live = false; s.gone = true
        if (this.safe || this.phase !== 'terbang') return
        this.hits++; this.hp--; this.safe = 1.2; this.on.hit?.(s)
        if (this.hp <= 0) { this.phase = 'habis'; this.t = 0; for (const o of this.shots) o.live = false; this.on.out?.() }
        return
      }
      s.dir.lerp(v.copy(f.pos).addScaledVector(f.vel, Math.min(0.35, s.tti * 0.3)).sub(s.pos).normalize(), damp(5 + s.t * 2, dt)).normalize()
      // mendekat dengan laju tetap terhadap pemain, jadi nada peringatannya selalu jujur
      s.pos.addScaledVector(v.subVectors(f.pos, s.pos).normalize(), close * dt)
      if (s.pos.y < Math.max(0, heightAt(s.pos.x, s.pos.z)) + 2 && s.t > 0.3) { s.live = false; s.gone = true; this.on.terrain?.(s) }
    } else {
      if (s.lure) s.dir.lerp(v.subVectors(s.lure, s.pos).normalize(), damp(9, dt)).normalize()
      s.pos.addScaledVector(s.dir, 260 * dt); if (s.t > (s.lure ? 0.9 : 1.4)) s.gone = true
    }
  }

  /** membuntuti di jejak pemain, jadi tidak pernah menembus bukit */
  private behind(s: Senior, dt: number) {
    const [lag, side, up] = TAIL[s.who], q = (lag + s.away * 3.4 + 0.25 * Math.sin(this.time * 0.7 + side)) * 30, i = Math.min(this.path.length - 2, Math.floor(q)), a = this.path[i], b = this.path[i + 1], k = clamp(q - i, 0, 1), sway = side + 14 * Math.sin(this.time * 0.9 + side) + s.away * side * 5
    v.set(lerp(a.x, b.x, k) + Math.cos(a.yaw) * sway, 0, lerp(a.z, b.z, k) - Math.sin(a.yaw) * sway); v.y = Math.max(lerp(a.y, b.y, k) + up + s.away * 90, Math.max(0, heightAt(v.x, v.z)) + 26)
    if (!dt) { s.pos.copy(v); s.yaw = a.yaw; s.pitch = s.bank = 0; return }
    const w = damp(3.2, dt), old = s.pos.clone(); s.pos.addScaledVector(this.f.vel, dt * 0.9).lerp(v, w)
    s.pos.y = Math.max(s.pos.y, Math.max(0, heightAt(s.pos.x, s.pos.z)) + 18); s.vel.subVectors(s.pos, old).divideScalar(dt); s.yaw += wrap(a.yaw - s.yaw) * damp(5, dt); s.pitch = lerp(s.pitch, a.pitch, damp(5, dt)); s.bank = lerp(s.bank, a.bank, damp(5, dt)); s.burn = 0.45
  }
  private drive(s: Senior, dt: number) {
    const { f } = this, duel = this.time >= TURN + 2
    if (s.who !== 'raka' || this.phase !== 'terbang') { s.away = lerp(s.away, duel || this.phase === 'selesai' ? 1 : 0, damp(0.5, dt)); this.behind(s, dt); this.ahead = s.who === 'raka' ? false : this.ahead; return }
    const c = duel && this.time >= BEGIN ? (this.time - BEGIN) % CYCLE : -1, lead = !this.locked && c >= FRONT[0] - 1.5 && c < FRONT[1] // sudah terkunci: ia tidak mau di depan lagi
    if (!lead) { this.ahead = false; this.behind(s, dt); return }
    // melesat lewat di atas pemain, lalu berkelok di depannya
    const F = this.front, start = c < FRONT[0] - 1.5 + dt * 1.5
    if (start) { F.yaw = f.yaw; F.turn = 0; F.weave = Math.sin(this.time * 9) > 0 ? 1 : -1 }
    const phase = (c - FRONT[0]) * this.tune.weave
    F.turn = lerp(F.turn, F.weave * Math.sin(phase) * 0.5, damp(2.4, dt)); F.yaw -= F.turn * dt
    F.yaw += wrap(f.yaw - F.yaw) * damp(0.35, dt) // jangan sampai menghilang ke belakang
    const ux = -Math.sin(F.yaw), uz = -Math.cos(F.yaw), dx = s.pos.x - f.pos.x, dz = s.pos.z - f.pos.z, along = -Math.sin(f.yaw) * dx - Math.cos(f.yaw) * dz
    const speed = clamp(f.speed + (230 - along) * 0.75, 90, 380), want = clamp((f.pos.y + 14 + 34 * Math.sin(phase * 0.7) - s.pos.y) / 90, -0.35, 0.5), slope = Math.atan(terrainSlope(s.pos, ux, uz, 60)) * 1.1
    s.pitch = lerp(s.pitch, clamp(Math.max(along < 40 ? 0.2 : want, slope), -0.4, 0.9), damp(3, dt)); s.yaw += wrap(F.yaw - s.yaw) * damp(6, dt); s.bank = lerp(s.bank, -F.turn * 2.2, damp(5, dt)); s.burn = along < 160 ? 1 : 0.4
    const h = Math.cos(s.pitch) * speed; s.vel.set(ux * h, Math.sin(s.pitch) * speed, uz * h); s.pos.addScaledVector(s.vel, dt); s.pos.y = Math.max(s.pos.y, Math.max(0, heightAt(s.pos.x, s.pos.z)) + 24)
    this.ahead = along > 90
  }
  /** sudut antara arah bidik pemain dan Raka */
  get off() { const { f, raka } = this, dx = raka.pos.x - f.pos.x, dy = raka.pos.y - f.pos.y, dz = raka.pos.z - f.pos.z, flat = Math.hypot(dx, dz); return Math.hypot(wrap(Math.atan2(-dx, -dz) - (f.yaw - f.sx * 0.42)), Math.atan2(dy, flat) - (f.pitch - f.sy * 0.2)) }
  private aim(dt: number) {
    if (this.locked) return
    const on = this.ahead && this.off < this.tune.cone
    this.lock = clamp(this.lock + (on ? dt / this.tune.lock : -dt / 2.5), 0, 1)
    if (this.lock >= 1) { this.locked = true; this.on.lock?.() }
  }
  /** landasan, untuk latar menu */
  park() { this.f.pos.set(RUNWAY.start, RUNWAY.y + 5, RUNWAY.z); this.f.yaw = -Math.PI / 2; this.f.speed = 0 }
}
