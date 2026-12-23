// Aturan misi 2.1 tanpa DOM: menyusuri kota, damar yang naik, dan pengejar pertama. Bisa diterbangkan pilot uji di Node.
// Misil Penjaga bertanya dulu lewat cincin. Tidak ada teks yang menjelaskannya.
import * as THREE from 'three'
import { LEVELS, TUNING, type Level } from '../../difficulty'
import { ALAP, Flight, clamp, damp, lerp, type Input } from '../../flight'
import { rng, smooth } from '../../world'
import { wrap } from '../m11/course'
import type { Rival } from '../m11/race'
import { BALCONY, BLUE, S, SLABS, SLITS, at, damarAt, locate, towerAt, type Slab } from './capital'

export type Why = 'damar' | 'kena' | 'rusak'
/** titik ulang: awal, damar mulai naik, cincin pertama, sesudah cincin pertama, setengah pengejaran */
export const FROM = [0, S.fall - 60, S.hunt - 30, 10650, 12200]
const FRAME = { ...ALAP, cruise: 112, burner: 146, turn: 0.86, margin: 34, floor: 9, brave: 0.5, ceiling: 222 }
/** detik (dalam waktu yang melambat) misil pertama sampai */
const FIRST = 3.1, SLOW = 0.45
export interface Mote { s: number; lat: number; y: number; top: number; t: number; r: number; gone: boolean; pos: THREE.Vector3 }
export interface Mate { who: Rival; pos: THREE.Vector3; yaw: number; pitch: number; bank: number; burn: number; still: boolean }
export interface Shot { pos: THREE.Vector3; vel: THREE.Vector3; close: number; tti: number; t: number; live: boolean; first: boolean }
const v = new THREE.Vector3(), still: Input = { x: 0, y: 0, ax: 0, ay: 0, burner: false, top: false, cockpit: false }

export class Escape {
  f = new Flight(FRAME)
  phase: 'terbang' | 'terbungkus' | 'jatuh' | 'selesai' = 'terbang'
  time = 0; t = 0; s = 0; lat = 0;
  /** tinggi damar di bawah pemain */ damar = 0
  /** seberapa jauh damar sudah merambat ke jet, 0..1 */ wrapped = 0
  hp = 4; safe = 0; hits = 0; checkpoint = 0; why: Why = 'damar'
  /** pernah lewat di bawah jembatan layang, dan cincin yang tidak dijawab */ under = false; missed = 0; dodged = 0
  /** 1 = biasa; melambat saat cincin pertama */ slow = 1; answered = false
  shot: Shot | null = null; next = 0
  hunter = { pos: new THREE.Vector3(), yaw: 0, bank: 0, away: 1, on: false }
  mates: Mate[] = (['raka', 'togar', 'gilang'] as Rival[]).map(who => ({ who, pos: new THREE.Vector3(), yaw: 0, pitch: 0, bank: 0, burn: 0.4, still: false }))
  motes: Mote[] = []
  gone = false // Gilang sudah terbungkus
  on: { mark?: (k: 'jatuh' | 'naik' | 'rumah' | 'gilang' | 'kapal' | 'celah') => void; under?: () => void; bump?: (why: 'gedung' | 'titian') => void; mote?: (m: Mote) => void; fire?: (s: Shot) => void; dodge?: (s: Shot) => void; bad?: () => void; fail?: () => void; out?: () => void } = {}
  private told = new Set<string>(); private path: { s: number; lat: number; y: number }[] = []
  constructor(public level: Level) { this.reset() }

  get tune() { return TUNING[this.level].city }
  /** saat roll dijawab "tidak" */
  get now() { const n = this.shot; return !!n?.live && n.tti <= this.tune.early && n.tti >= this.tune.late }
  get slits() { const n = this.tune.slits; return SLITS.filter((_, i) => n.includes(i)) }
  /** setengah lebar celah saat pemain berjarak sejauh ini */
  gap(s: number) { return lerp(this.tune.gap, 74, smooth(90, 620, s - this.s)) }

  reset(level = this.level, from = 0) {
    this.level = level; this.phase = 'terbang'; this.t = this.wrapped = this.safe = 0; this.slow = 1; this.shot = null; this.checkpoint = from; this.hp = this.tune.hp; this.told.clear(); this.gone = from >= 2; this.answered = from >= 3; this.next = from >= 3 ? 3.2 : 0
    if (!from) { this.time = 0; this.missed = this.dodged = this.hits = 0; this.under = false }
    const f = (this.f = new Flight(FRAME)), s = FROM[from], p = at(s); f.pos.set(p.x, Math.max(120, damarAt(s) + 58), p.z); f.yaw = p.yaw; this.s = s; this.lat = 0; this.damar = damarAt(s)
    for (const k of ['jatuh', 'naik', 'rumah', 'gilang', 'kapal', 'celah'] as const) if (AT[k] < s) this.told.add(k)
    this.hunter.on = from >= 2; this.hunter.away = 1; this.motes = []
    const r = rng(7 + LEVELS.indexOf(this.level)); for (let q = 4700; q < 9300; q += this.tune.motes * (0.8 + r() * 0.4)) this.motes.push({ s: q, lat: (r() - 0.5) * 116, y: 0, top: 250, t: r() * 20, r: 8 + r() * 4, gone: q < s + 260, pos: new THREE.Vector3() })
    for (const m of this.mates) { m.still = m.who === 'gilang' && this.gone; this.follow(m, 0) }
    this.path = []; this.track(0)
  }

  /** barrel roll baru saja dimulai */
  rolled() {
    const n = this.shot; if (!n?.live || n.tti > 3) return
    if (this.now) { n.live = false; n.t = 0; this.dodged++; this.answered = true; this.next = this.tune.rest; this.on.dodge?.(n) } else this.on.bad?.()
  }

  step(real: number, inp: Input) {
    const { f } = this
    this.slow = lerp(this.slow, this.shot?.live && this.shot.first ? SLOW : 1, damp(this.shot?.live ? 7 : 14, real)); const dt = real * this.slow
    this.t += dt
    if (this.phase === 'terbungkus') { f.speed *= Math.exp(-5 * dt); f.pos.addScaledVector(f.vel, dt * Math.exp(-6 * this.t)); this.wrapped = 1; this.others(dt); return }
    if (this.phase === 'jatuh') { f.fall(dt); this.others(dt); return }
    if (this.phase === 'terbang') this.time += dt
    this.safe = Math.max(0, this.safe - dt)
    const over = this.phase === 'selesai' // sudah di atas laut: kendali dilepas, terbang menjauh
    f.step(dt, over ? { ...still, x: clamp(wrap(f.yaw - (-Math.PI)) * 1.2, -0.5, 0.5), y: clamp((f.pos.y - 150) / 120, -0.5, 0.5) } : inp)
    const q = locate(f.pos.x, f.pos.z), before = this.s; this.s = q.s; this.lat = q.lat; this.damar = damarAt(q.s)
    if (!over) this.stay(dt, q)
    this.others(dt); if (over) return
    this.walls(dt, q.yaw); this.slabs(before)
    // damar: tersentuh sebentar masih bisa lepas
    for (const m of this.motes) this.drift(m, dt)
    const low = this.s > S.fall && f.pos.y < this.damar + 6
    this.wrapped = clamp(this.wrapped + (low ? dt / this.tune.touch : -dt / 5), 0, 1); if (low) f.pos.y += (this.damar + 6 - f.pos.y) * damp(1.6, dt)
    if (this.wrapped >= 1) return this.lose('damar')
    this.hunt(dt)
    for (const k of Object.keys(AT) as (keyof typeof AT)[]) if (this.s >= AT[k] && !this.told.has(k)) { this.told.add(k); if (k === 'gilang') { this.gone = true; this.mates[2].still = true } if (k === 'kapal') this.hunter.on = true; this.on.mark?.(k) }
    for (let i = FROM.length - 1; i > this.checkpoint; i--) if (this.s >= FROM[i] && (i < 3 || this.answered)) { this.checkpoint = i; break }
    if (this.s >= S.end) { this.phase = 'selesai'; this.t = 0; if (this.shot) this.shot.live = false; this.on.out?.() }
  }
  private lose(why: Why) { this.why = why; this.phase = why === 'rusak' ? 'jatuh' : 'terbungkus'; this.t = 0; if (this.shot) this.shot.live = false; this.on.fail?.() }

  /** terlalu jauh dari jalan raya, atau berbalik arah: jet dibelokkan pelan-pelan kembali */
  private stay(dt: number, q: { lat: number; yaw: number }) {
    const { f } = this, out = Math.max(0, Math.abs(q.lat) - 190), err = wrap(q.yaw + Math.sign(q.lat) * Math.min(1.1, out / 130) - f.yaw)
    if (out > 0 || Math.abs(err) > 1.25) f.yaw += clamp(err, -1, 1) * dt * Math.min(1.3, 0.35 + out / 160)
  }
  private hurt(why: 'gedung' | 'titian') {
    if (this.safe) return
    this.safe = 1.3; this.hp--; this.hits++; this.on.bump?.(why); if (this.hp <= 0) this.lose('rusak')
  }
  /** dinding gedung: jet terdorong ke sisi terdekat dan melambat */
  private walls(dt: number, road: number) {
    const { f } = this, b = this.near(f.pos.x, f.pos.z); if (!b) return
    const k = f.pos.y > b.step ? 0.68 : 1, hx = (b.w * k) / 2 + 9 - Math.abs(f.pos.x - b.x), hz = (b.d * k) / 2 + 9 - Math.abs(f.pos.z - b.z)
    if (hx <= 0 || hz <= 0 || f.pos.y > b.h + 5) return
    if (b.h + 5 - f.pos.y < 13) f.pos.y = b.h + 5; else { const m = Math.min(210 * dt, Math.min(hx, hz)); if (hx < hz) f.pos.x += Math.sign(f.pos.x - b.x) * m; else f.pos.z += Math.sign(f.pos.z - b.z) * m; f.yaw += wrap(road - f.yaw) * damp(2.2, dt); f.speed = Math.max(78, f.speed - 60 * dt) }
    this.hurt('gedung')
  }
  private near(x: number, z: number) {
    for (const [a, b] of [[0, 0], [9, 0], [-9, 0], [0, 9], [0, -9]]) { const t = towerAt(x + a, z + b); if (t) return t }
    return Math.hypot(x - BLUE.x, z - BLUE.z) < 60 ? BLUE : null
  }
  /** semua penghalang melintang yang sedang berlaku, termasuk celah yang menutup */
  *cross(): Generator<Slab> { yield* SLABS; for (const g of this.slits) { const h = this.gap(g.s); yield { kind: 'gedung', s: g.s, a: -150, b: g.c - h, y0: 0, y1: 320, half: 26 }; yield { kind: 'gedung', s: g.s, a: g.c + h, b: 150, y0: 0, y1: 320, half: 26 } } }
  private slabs(before: number) {
    const y = this.f.pos.y
    for (const c of this.cross()) {
      if (Math.abs(this.s - c.s) > c.half + 7) continue
      if (this.lat > c.a - 8 && this.lat < c.b + 8 && y > c.y0 - 5 && y < c.y1 + 5) this.hurt(c.kind === 'gedung' ? 'gedung' : 'titian')
      if (c.kind === 'layang' && before < c.s && this.s >= c.s && y < c.y0 - 3 && !this.under) { this.under = true; this.on.under?.() }
    }
  }
  /** titik cahaya yang turun pelan seperti salju di sepanjang jalan */
  private drift(m: Mote, dt: number) {
    m.t += dt; if (m.gone || Math.abs(m.s - this.s) > 900) return
    const floor = damarAt(m.s) + 14, span = m.top - floor; m.y = m.top - ((m.t * 11) % span); const p = at(m.s, m.lat + Math.sin(m.t * 0.5 + m.s) * 7); m.pos.set(p.x, m.y, p.z)
    if (m.pos.distanceTo(this.f.pos) < m.r + 7) { m.gone = true; this.wrapped += this.tune.mote; this.on.mote?.(m) }
  }

  /** pengejar: membuntuti jejak pemain dengan tenang, menembak satu butir, dan mundur kalau dijawab */
  private hunt(dt: number) {
    const h = this.hunter, n = this.shot
    if (n) {
      n.t += dt
      if (n.live) {
        const d = n.pos.distanceTo(this.f.pos), close = n.close * (1 - 0.25 * this.f.burn); n.tti = d / close
        if (d < close * dt || n.tti < 0.04) { n.live = false; this.missed++; this.shot = null; return this.lose('kena') }
        n.pos.addScaledVector(this.f.vel, dt).addScaledVector(v.subVectors(this.f.pos, n.pos).normalize(), close * dt); n.vel.copy(this.f.vel).addScaledVector(v, close)
      } else { n.pos.addScaledVector(n.vel, dt); if (n.t > 2.4) this.shot = null }
    }
    if (!h.on || this.shot) return
    const first = !this.answered; if ((this.next -= dt) > 0 || h.away > 0.2 || (!first && this.s > S.out - 500)) return
    const eta = first ? FIRST : this.tune.eta, pos = h.pos.clone(); pos.y -= 4
    this.shot = { pos, vel: new THREE.Vector3(), close: pos.distanceTo(this.f.pos) / eta, tti: eta, t: 0, live: true, first }; this.on.fire?.(this.shot)
  }
  private track(dt: number) {
    const { f } = this; this.path.unshift({ s: this.s, lat: this.lat, y: f.pos.y }); while (this.path.length > 2 && this.path[this.path.length - 2].s < this.s - 900) this.path.pop()
    const h = this.hunter; if (!h.on) { const p = at(this.s - 700, 200); h.pos.set(p.x, 260, p.z); return }
    // mundur beberapa detik setelah dijawab, lalu mendekat lagi
    const back = this.phase !== 'terbang' ? 1 : this.shot && !this.shot.live ? 1 : !this.answered || this.next < 2.6 ? 0 : 1
    h.away = lerp(h.away, back, damp(back ? 0.9 : 1.5, dt))
    const s = this.s - 135 - h.away * 330, q = this.path.find(q => q.s <= s) ?? this.path[this.path.length - 1], p = at(s, q.lat * 0.85 + h.away * 40), y = q.y + 13 + h.away * 70
    if (!dt || h.pos.distanceTo(f.pos) > 1400) h.pos.set(p.x, y, p.z); else { h.pos.addScaledVector(f.vel, dt * 0.94); h.pos.x += (p.x - h.pos.x) * damp(3, dt); h.pos.z += (p.z - h.pos.z) * damp(3, dt); h.pos.y += (y - h.pos.y) * damp(2, dt) }
    h.bank = lerp(h.bank, wrap(p.yaw - h.yaw) * -3, damp(2, dt)); h.yaw += wrap(p.yaw - h.yaw) * (dt ? damp(4, dt) : 1)
  }
  private others(dt: number) { for (const m of this.mates) this.follow(m, dt); this.track(dt) }

  /** jalan yang aman di titik s: dipakai Raka, Togar, dan pilot uji */
  safeAt(s: number): { lat: number; y: number } {
    const low = damarAt(s + 120); let lat = 0, y = clamp(low + 56, 92, 190)
    for (const c of SLABS) if (c.s > s - 60 && c.s < s + 300) {
      if (c.kind === 'layang') y = 54
      else if (c.kind === 'gedung') lat = c.a < -50 ? (c.b + 84) / 2 : (c.a - 84) / 2
      else if (c.y0 > 80) y = c.y0 - low > 58 ? Math.min(y, c.y0 - 24) : c.y1 + 24
      else y = Math.max(y, c.y1 + 28)
    }
    for (const g of this.slits) if (g.s > s - 60 && g.s < s + 420) lat = g.c
    return { lat, y }
  }
  private follow(m: Mate, dt: number) {
    const lead = m.who === 'raka' ? 210 : m.who === 'togar' ? (this.s > S.hunt ? 105 : 90) : 120, side = m.who === 'raka' ? 0 : m.who === 'togar' ? 36 : -38
    let s = this.s + lead, tight = 0; for (const c of this.cross()) if (c.kind === 'gedung' && Math.abs(c.s - s) < 330) tight = 1
    const a = this.safeAt(s), p = at(s, a.lat + side * (tight ? 0.28 : 1)); let y = a.y + (m.who === 'raka' ? 8 : 2) + (tight && m.who !== 'raka' ? 16 : 0)
    if (m.who === 'gilang') {
      if (m.still) { m.pos.set(...HUNG); m.yaw = HUNG_YAW; m.pitch = 0.1; m.bank = 0; m.burn = 0; return }
      // pelan-pelan keluar dari barisan menuju gedung biru, lalu mendahului
      const k = smooth(S.home + 700, S.gilang - 60, this.s); if (k > 0) { s = lerp(s, 8790, k * k); const g = at(s, lerp(side, -98, smooth(0.5, 1, k))); p.x = lerp(g.x, HUNG[0], k ** 4); p.z = lerp(g.z, HUNG[2], k ** 4); p.yaw = g.yaw; y = lerp(y, HUNG[1], k) }
    }
    if (!dt || m.pos.distanceTo(v.set(p.x, y, p.z)) > 700) { m.pos.set(p.x, y, p.z); m.yaw = p.yaw; m.pitch = m.bank = 0; return }
    const ox = m.pos.x, oy = m.pos.y, oz = m.pos.z; m.pos.lerp(v, damp(2.6, dt)); m.pos.x += this.f.vel.x * dt * 0.7; m.pos.z += this.f.vel.z * dt * 0.7
    const dx = m.pos.x - ox, dz = m.pos.z - oz, yaw = Math.hypot(dx, dz) > 0.2 * dt * 60 ? Math.atan2(-dx, -dz) : m.yaw, e = wrap(yaw - m.yaw); m.yaw += e * damp(4, dt)
    m.bank = lerp(m.bank, clamp(e * 3, -0.9, 0.9), damp(3, dt)); m.pitch = lerp(m.pitch, clamp((m.pos.y - oy) / (Math.hypot(dx, dz) + 0.01), -0.4, 0.5), damp(3, dt)); m.burn = this.f.burn > 0.4 ? 0.9 : 0.45
  }
}
const AT = { jatuh: S.drops, naik: S.fall + 80, rumah: S.home, gilang: S.gilang, kapal: S.hunt, celah: S.slits - 420 }
/** tempat jet Gilang tergantung: tepat di depan balkon, di sisi jalan raya */
const front = at(8840, -82), HUNG: [number, number, number] = [front.x, BALCONY + 4, front.z], HUNG_YAW = front.yaw + 0.75
