// Aturan misi 2.1 tanpa DOM: menyusuri kota, damar yang naik, dan pengejar pertama. Bisa diterbangkan pilot uji di Node.
// Misil Penjaga bertanya dulu lewat cincin. Tidak ada teks yang menjelaskannya.
import * as THREE from 'three'
import { LEVELS, TUNING, type Level } from '../../difficulty'
import { ALAP, Flight, clamp, damp, lerp, type Input } from '../../flight'
import { rng, smooth } from '../../world'
import { wrap } from '../m11/course'
import type { Rival } from '../m11/race'
import { BALCONY, S, SLABS, SLITS, SURGES, VINE, VINES, at, damarAt, locate, towerAt, uses, type Slab, type Surge, type Vine } from './capital'

export type Why = 'damar' | 'kena' | 'rusak'
/** titik ulang: awal, damar mulai naik, sesudah adegan Gilang, cincin pertama, sesudah cincin pertama, setengah pengejaran */
export const FROM = [0, S.fall - 60, S.back, S.hunt - 30, 10650, 12560]
/** adegan Gilang (detik sungguhan): akhir tiap potongan. samping = mengikuti Gilang, balkon, berdua = lewat di depan jendela, naik = damar menutup, sunyi = tergantung */
export const SCENE = { samping: 5, balkon: 10, berdua: 16, naik: 22, sunyi: 27.5 }
export const CAUGHT = 16.6
/** versi panel: Gilang memberi salam dan pemain bisa membalas di antara dua titik ini */
const GREET = [7880, 8340]
const FRAME = { ...ALAP, cruise: 124, burner: 158, turn: 0.86, margin: 34, floor: 9, brave: 0.5, ceiling: 222 }
/** detik (dalam waktu yang melambat) misil pertama sampai */
const FIRST = 3.1, SLOW = 0.45
export interface Mote { s: number; lat: number; y: number; top: number; t: number; r: number; gone: boolean; pos: THREE.Vector3 }
export interface Mate { who: Rival; pos: THREE.Vector3; yaw: number; pitch: number; bank: number; burn: number; still: boolean; /** kemiringan tambahan, untuk salam */ nod: number }
export interface Shot { pos: THREE.Vector3; vel: THREE.Vector3; close: number; tti: number; t: number; live: boolean; first: boolean }
const v = new THREE.Vector3(), still: Input = { x: 0, y: 0, ax: 0, ay: 0, burner: false, top: false, cockpit: false }

/** bentuk semburan 0..1 menurut jarak dari tengahnya */
const swell = (g: Surge, s: number, lat: number) => (1 - smooth(26, 62, Math.abs(s - g.s))) * (1 - smooth(-4, 13, Math.max(g.a - lat, lat - g.b)))

export class Escape {
  f = new Flight(FRAME)
  phase: 'terbang' | 'adegan' | 'terbungkus' | 'jatuh' | 'selesai' = 'terbang'
  time = 0; t = 0; s = 0; lat = 0;
  /** tinggi damar di bawah pemain */ damar = 0
  /** seberapa jauh damar sudah merambat ke jet, 0..1 */ wrapped = 0
  hp = 4; safe = 0; hits = 0; checkpoint = 0; why: Why = 'damar'
  /** pernah lewat di bawah jembatan layang, dan cincin yang tidak dijawab */ under = false; missed = 0; dodged = 0
  /** 1 = biasa; melambat saat cincin pertama */ slow = 1; answered = false
  shot: Shot | null = null; next = 0
  hunter = { pos: new THREE.Vector3(), yaw: 0, bank: 0, away: 1, on: false }
  mates: Mate[] = (['raka', 'togar', 'gilang'] as Rival[]).map(who => ({ who, pos: new THREE.Vector3(), yaw: 0, pitch: 0, bank: 0, burn: 0.4, still: false, nod: 0 }))
  motes: Mote[] = []
  gone = false // Gilang sudah terbungkus
  /** adegan Gilang: detik ke berapa, dan pemain sudah membalas dengan roll. busy = radionya masih berbicara */ film = 0; replied = false; busy: () => boolean = () => false
  surges: (Surge & { /** 0..1 naiknya */ k: number; /** mendidih */ boil: boolean })[] = []; vines: (Vine & { y: number; hit: boolean })[] = []; private filmFrom = S.gilang;
  /** adegannya berupa panel manga: mulai lebih lambat, dan Roll balasan ditawarkan sesaat sebelumnya, waktu Gilang keluar dari barisan */ panel = false; private nodT = -1; private held = 0; private marks: number[] = []
  on: { mark?: (k: 'jatuh' | 'naik' | 'rumah' | 'gilang' | 'kapal' | 'celah') => void; under?: () => void; bump?: (why: 'gedung' | 'titian' | 'beku' | 'derek' | 'sulur') => void; surge?: (g: Surge) => void; vine?: () => void; film?: () => void; caught?: () => void; reply?: () => void; back?: () => void; mote?: (m: Mote) => void; fire?: (s: Shot) => void; dodge?: (s: Shot) => void; bad?: () => void; fail?: () => void; out?: () => void } = {}
  private told = new Set<string>(); private path: { s: number; lat: number; y: number }[] = []
  constructor(public level: Level) { this.reset() }

  get tune() { return TUNING[this.level].city }
  /** saat roll dijawab "tidak" */
  get now() { const n = this.shot; return !!n?.live && n.tti <= this.tune.early && n.tti >= this.tune.late }
  get slits() { const n = this.tune.slits; return SLITS.filter((_, i) => n.includes(i)) }
  /** setengah lebar celah saat pemain berjarak sejauh ini */
  gap(s: number) { return lerp(this.tune.gap, 74, smooth(90, 620, s - this.s)) }

  reset(level = this.level, from = 0) {
    this.level = level; this.phase = 'terbang'; this.t = this.wrapped = this.safe = 0; this.slow = 1; this.shot = null; this.checkpoint = from; this.hp = this.tune.hp; this.told.clear(); this.gone = from >= 2; this.answered = from >= 4; this.next = from >= 4 ? 4 : 0; this.film = this.held = 0; this.replied = false; this.nodT = -1
    if (!from) { this.time = 0; this.missed = this.dodged = this.hits = 0; this.under = false }
    const f = (this.f = new Flight(FRAME)), s = FROM[from], p = at(s); f.pos.set(p.x, Math.max(120, damarAt(s) + 58), p.z); f.yaw = p.yaw; this.s = s; this.lat = 0; this.damar = damarAt(s)
    for (const k of ['jatuh', 'naik', 'rumah', 'gilang', 'kapal', 'celah'] as const) if (AT[k] < s) this.told.add(k)
    this.hunter.on = from >= 3; this.hunter.away = 1; this.motes = []
    this.surges = SURGES.filter(g => uses(level, g.from)).map(g => ({ ...g, k: 0, boil: false })); this.vines = VINES.filter(g => uses(level, g.from)).map(g => ({ ...g, y: 0, hit: false }))
    // cincin yang datang tepat saat pemain masuk celah, mulai dari celah kedua
    this.marks = this.slits.slice(1).map(g => g.s - this.tune.eta * 128 + 30).filter(m => m > s + 250)
    const r = rng(7 + LEVELS.indexOf(this.level)); for (let q = 4400; q < 9900; q += this.tune.motes * (0.8 + r() * 0.4)) this.motes.push({ s: q, lat: (r() - 0.5) * 116, y: 0, top: 250, t: r() * 20, r: 8 + r() * 4, gone: q < s + 260 || (q > S.gilang - 100 && q < S.back + 120), pos: new THREE.Vector3() })
    for (const m of this.mates) { m.still = m.who === 'gilang' && this.gone; this.follow(m, 0) }
    this.path = []; this.track(0)
  }

  /** saat Gilang memberi salam dan pemain bisa membalas */
  get greeting() { return this.phase === 'adegan' ? this.film > SCENE.balkon - 0.6 && this.film < CAUGHT && !this.replied : this.panel && this.phase === 'terbang' && this.s > GREET[0] && this.s < GREET[1] && !this.replied && !this.gone }
  /** barrel roll baru saja dimulai */
  rolled() {
    if (this.phase === 'adegan') { if (this.panel) return; if (!this.replied && this.film < CAUGHT) { this.replied = true; this.on.reply?.() } return }
    if (this.greeting) { this.replied = true; this.nodT = this.t; this.on.reply?.(); return }
    const n = this.shot; if (!n?.live || n.tti > 3) return
    if (this.now) { n.live = false; n.t = 0; this.dodged++; this.answered = true; this.next = this.tune.rest; this.on.dodge?.(n) } else this.on.bad?.()
  }

  step(real: number, inp: Input) {
    const { f } = this
    this.slow = lerp(this.slow, this.shot?.live && this.shot.first ? SLOW : 1, damp(this.shot?.live ? 7 : 14, real)); const dt = real * this.slow
    this.t += dt
    if (this.phase === 'adegan') return this.play(real)
    if (this.phase === 'terbungkus') { f.speed *= Math.exp(-5 * dt); f.pos.addScaledVector(f.vel, dt * Math.exp(-6 * this.t)); this.wrapped = 1; this.others(dt); return }
    if (this.phase === 'jatuh') { f.fall(dt); this.others(dt); return }
    if (this.phase === 'terbang') this.time += dt
    this.safe = Math.max(0, this.safe - dt)
    const over = this.phase === 'selesai' // sudah di atas laut: kendali dilepas, terbang menjauh
    f.step(dt, over ? { ...still, x: clamp(wrap(f.yaw - (-Math.PI)) * 1.2, -0.5, 0.5), y: clamp((f.pos.y - 150) / 120, -0.5, 0.5) } : inp)
    const q = locate(f.pos.x, f.pos.z), before = this.s; this.s = q.s; this.lat = q.lat; this.damar = damarAt(q.s)
    if (!over) this.stay(dt, q)
    this.others(dt); if (over) return
    this.walls(dt, q.yaw); this.slabs(before); this.wild(dt)
    // damar: tersentuh sebentar masih bisa lepas
    for (const m of this.motes) this.drift(m, dt)
    const top = this.topAt(this.s, this.lat), low = this.s > S.fall && f.pos.y < top + 6
    this.wrapped = clamp(this.wrapped + (low ? dt / (top > this.damar + 12 ? this.tune.touch * 0.34 : this.tune.touch) : -dt / 8), 0, 1); if (low && top < this.damar + 12) f.pos.y += (this.damar + 6 - f.pos.y) * damp(1.6, dt)
    if (this.wrapped >= 1) return this.lose('damar')
    this.hunt(dt)
    for (const k of Object.keys(AT) as (keyof typeof AT)[]) if (this.s >= (k === 'gilang' && this.panel ? S.panel : AT[k]) && !this.told.has(k)) { this.told.add(k); if (k === 'gilang') { this.phase = 'adegan'; this.film = this.held = 0; if (!this.panel) this.replied = false; this.filmFrom = this.s; this.wrapped = 0; this.on.film?.(); return } if (k === 'kapal') this.hunter.on = true; this.on.mark?.(k) }
    for (let i = FROM.length - 1; i > this.checkpoint; i--) if (this.s >= FROM[i] && (i < 4 || this.answered)) { this.checkpoint = i; break }
    if (this.s >= S.end) { this.phase = 'selesai'; this.t = 0; if (this.shot) this.shot.live = false; this.on.out?.() }
  }
  private lose(why: Why) { this.why = why; this.phase = why === 'rusak' ? 'jatuh' : 'terbungkus'; this.t = 0; if (this.shot) this.shot.live = false; this.on.fail?.() }

  /** terlalu jauh dari jalan raya, atau berbalik arah: jet dibelokkan pelan-pelan kembali */
  private stay(dt: number, q: { lat: number; yaw: number }) {
    const { f } = this, out = Math.max(0, Math.abs(q.lat) - 190), err = wrap(q.yaw + Math.sign(q.lat) * Math.min(1.1, out / 130) - f.yaw)
    if (out > 0 || Math.abs(err) > 1.25) f.yaw += clamp(err, -1, 1) * dt * Math.min(1.3, 0.35 + out / 160)
  }
  private hurt(why: 'gedung' | 'titian' | 'beku' | 'derek' | 'sulur') {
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
    return null
  }
  /** semua penghalang melintang yang sedang berlaku, termasuk celah yang menutup */
  *cross(): Generator<Slab> { for (const c of SLABS) if (uses(this.level, c.from)) yield c; for (const g of this.slits) { const h = this.gap(g.s); yield { kind: 'gedung', s: g.s, a: -150, b: g.c - h, y0: 0, y1: 320, half: 26 }; yield { kind: 'gedung', s: g.s, a: g.c + h, b: 150, y0: 0, y1: 320, half: 26 } } }
  private slabs(before: number) {
    const y = this.f.pos.y
    for (const c of this.cross()) {
      if (Math.abs(this.s - c.s) > c.half + 7) continue
      if (this.lat > c.a - 8 && this.lat < c.b + 8 && y > c.y0 - 5 && y < c.y1 + 5) this.hurt(c.kind === 'gedung' ? 'gedung' : c.kind === 'heli' || c.kind === 'balon' ? 'beku' : c.kind === 'derek' ? 'derek' : 'titian')
      if (c.kind === 'layang' && before < c.s && this.s >= c.s && y < c.y0 - 3 && !this.under) { this.under = true; this.on.under?.() }
    }
  }
  /** tinggi damar di (s, lat), termasuk semburan */
  topAt(s: number, lat: number) { let y = damarAt(s); const base = y; for (const g of this.surges) if (g.k > 0) y = Math.max(y, base + g.h * g.k * swell(g, s, lat)); return y }
  /** tinggi sulur pada detik t: naik turun di antara tepat di atas damar dan setinggi menara */
  vineY(g: Vine, t: number) { const low = damarAt(g.s) + 30, high = Math.min(214, low + 92), k = 0.5 - 0.5 * Math.cos((t / this.tune.vine + g.at) * 6.2832); return low + (high - low) * k }
  private wild(dt: number) {
    const { f } = this
    for (const g of this.surges) {
      const d = g.s - this.s; if (!g.boil && d < this.tune.warn && d > 0) { g.boil = true; this.on.surge?.(g) }
      g.k = clamp(g.k + (g.boil && d < this.tune.warn - 190 && d > -120 ? dt / 0.75 : -dt / 1.6), 0, 1); if (d < -400) g.boil = false
    }
    for (const g of this.vines) {
      if (Math.abs(g.s - this.s) < 1500) g.y = this.vineY(g, this.time)
      if (!g.hit && Math.abs(g.s - this.s) < 9 && Math.abs(this.lat) < 100 && Math.abs(g.y - 5 + (this.lat / 100) ** 2 * 7 - f.pos.y) < VINE + 6) { g.hit = true; this.wrapped += this.tune.vineHit; this.on.vine?.(); this.on.bump?.('sulur') }
    }
  }

  // --- adegan Gilang. Jet pemain terbang sendiri mengikuti jalan, dalam waktu yang melambat
  private play(real: number) {
    // potongan pertama menunggu kalimat terakhir Gilang selesai
    if (this.film > SCENE.samping - 0.4 && this.film < SCENE.samping && this.busy() && this.held < 9) { this.held += real; this.film -= real }
    const old = this.film; this.film += real; this.slow = 0.35; const dt = real * this.slow, { f } = this
    f.step(dt, still)
    const k = 1 - (1 - clamp((this.film + this.held * 0.3) / (SCENE.sunyi + this.held * 0.3), 0, 1)) ** 1.7, s = lerp(this.filmFrom, S.back, k), p = at(s, lerp(this.lat, 4, damp(0.8, real))), y = Math.max(damarAt(s) + 58, 140), yaw = wrap(p.yaw - f.yaw)
    this.lat = locate(p.x, p.z).lat; const ox = f.pos.x, oy = f.pos.y, oz = f.pos.z
    f.pos.set(p.x, lerp(f.pos.y, y, damp(0.7, real)), p.z); f.vel.set(f.pos.x - ox, f.pos.y - oy, f.pos.z - oz).divideScalar(dt); f.yaw += yaw * damp(2.5, real); f.bank = lerp(f.bank, 0.12, damp(2, real)); f.pitch = lerp(f.pitch, 0, damp(2, real)); f.speed = 124; f.burn = lerp(f.burn, 0, damp(3, real))
    this.s = s; this.damar = damarAt(s); this.others(dt)
    if (old < CAUGHT && this.film >= CAUGHT) { this.gone = true; this.mates[2].still = true; this.on.caught?.() }
    if (this.film >= SCENE.sunyi) this.skip()
  }
  /** adegan selesai atau dilewati: kendali kembali tepat sesudah gedung biru */
  skip() {
    if (this.phase !== 'adegan') return
    const { f } = this, p = at(S.back); f.pos.set(p.x, damarAt(S.back) + 58, p.z); f.yaw = p.yaw; f.pitch = f.bank = f.turn = f.sx = f.sy = 0; f.speed = FRAME.cruise; f.burn = 0
    this.phase = 'terbang'; this.slow = 1; this.s = S.back; this.lat = 0; this.damar = damarAt(this.s); this.gone = true; this.mates[2].still = true; this.checkpoint = 2; this.safe = 1.5; this.hp = this.tune.hp
    this.path = []; for (const m of this.mates) this.follow(m, 0); this.track(0); this.on.back?.()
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
    const first = !this.answered; this.next -= dt
    if (this.marks.length && this.s > this.marks[0] + 60) this.marks.shift() // terlewat karena yang sebelumnya baru selesai
    const due = !first && this.marks.length > 0 && this.s >= this.marks[0], wait = !first && this.marks.length > 0 && this.marks[0] - this.s < (this.tune.eta + 1.6) * 128 // simpan untuk celah
    if (h.away > (due ? 0.45 : 0.2) || (!due && (this.next > 0 || wait)) || (!first && this.s > S.out - 420)) return
    if (due) this.marks.shift()
    const eta = first ? FIRST : this.tune.eta, pos = h.pos.clone(); pos.y -= 4
    this.shot = { pos, vel: new THREE.Vector3(), close: pos.distanceTo(this.f.pos) / eta, tti: eta, t: 0, live: true, first }; this.on.fire?.(this.shot)
  }
  private track(dt: number) {
    const { f } = this; this.path.unshift({ s: this.s, lat: this.lat, y: f.pos.y }); while (this.path.length > 2 && this.path[this.path.length - 2].s < this.s - 900) this.path.pop()
    const h = this.hunter; if (!h.on) { const p = at(this.s - 700, 200); h.pos.set(p.x, 260, p.z); return }
    // mundur beberapa detik setelah dijawab, lalu mendekat lagi
    const back = this.phase !== 'terbang' ? 1 : this.shot && !this.shot.live ? 1 : !this.answered || this.next < 2.6 || (this.marks.length > 0 && this.marks[0] - this.s < 420) ? 0 : 1
    h.away = lerp(h.away, back, damp(back ? 0.9 : 1.5, dt))
    const s = this.s - 135 - h.away * 330, q = this.path.find(q => q.s <= s) ?? this.path[this.path.length - 1], p = at(s, q.lat * 0.85 + h.away * 40), y = q.y + 13 + h.away * 70
    if (!dt || h.pos.distanceTo(f.pos) > 1400) h.pos.set(p.x, y, p.z); else { h.pos.addScaledVector(f.vel, dt * 0.94); h.pos.x += (p.x - h.pos.x) * damp(3, dt); h.pos.z += (p.z - h.pos.z) * damp(3, dt); h.pos.y += (y - h.pos.y) * damp(2, dt) }
    h.bank = lerp(h.bank, wrap(p.yaw - h.yaw) * -3, damp(2, dt)); h.yaw += wrap(p.yaw - h.yaw) * (dt ? damp(4, dt) : 1)
  }
  private others(dt: number) { for (const m of this.mates) this.follow(m, dt); this.track(dt) }

  /** jalan yang aman di titik s: dipakai Raka, Togar, dan pilot uji. lead = jarak s itu di depan yang bertanya */
  safeAt(s: number, lead = 0, /** bagian dari jarak pandang */ see = 1): { lat: number; y: number } {
    const low = damarAt(s + 120), base = clamp(low + 56, 92, 192); let lat = 0, y = base, la = 1e9, ya = 1e9
    // yang terdekat di depan menentukan, supaya dua penghalang beruntun dilewati satu per satu
    const side = (d: number, l: number) => { if (d < la) { la = d; lat = l } }, high = (d: number, h: number) => { if (d < ya) { ya = d; y = h } }
    for (const g of this.vines) { const d = g.s - s; if (d > -30 && d < 330 * see) { const v = this.vineY(g, this.time + Math.max(0, d + lead) / 124); high(d, v - low > 52 ? low + Math.min(26, (v - low) * 0.36) : v + 27) } }
    for (const c of this.cross()) {
      const d = c.s - s; if (d < -c.half - 25 || d > 320 * see) continue
      if (c.kind === 'layang') high(d, 52)
      else if (c.y0 > 0 && c.b - c.a > 150) high(d, c.y0 - low > 58 ? Math.min(base, c.y0 - 24) : c.y1 + 24)
      else if (c.a > -140 && c.b < 140) side(d, -c.a > c.b ? (c.b + 80) / 2 : (c.a - 80) / 2)
    }
    for (const g of this.surges) { const d = g.s - s; if (d < -75 || d > 380 * see) continue; if (g.b - g.a > 150) high(d, low + g.h + 26); else side(d, g.a < -50 ? (g.b + 82) / 2 : (g.a - 82) / 2) }
    for (const g of this.slits) { const d = g.s - s; if (d > -40 && d < 420 * see) side(d, g.c) }
    return { lat, y: Math.min(y, 216) }
  }
  private follow(m: Mate, dt: number) {
    const lead = m.who === 'raka' ? 210 : m.who === 'togar' ? (this.s > S.hunt ? 105 : 90) : 120, side = m.who === 'raka' ? 0 : m.who === 'togar' ? 36 : -38
    let s = this.s + lead
    // jalan menyempit: berbaris rapat, bersusun ke atas, supaya tidak ada yang menembus penghalang
    const a = this.safeAt(s), tight = Math.abs(a.lat) > 8 || this.slits.some(g => Math.abs(g.s - s) < 330), p = at(s, a.lat + side * (tight ? 0.12 : 1)); let y = a.y + (m.who === 'raka' ? 8 : 2) + (tight && m.who !== 'raka' ? 14 : 0)
    if (m.who === 'gilang') {
      if (m.still) { m.pos.set(...HUNG); m.yaw = HUNG_YAW; m.pitch = 0.1; m.bank = 0; m.burn = 0; return }
      // keluar dari barisan dan tetap di depan pemain, secepat apa pun ia dikejar. Di adegan: lewat di depan jendela, makin pelan
      if (this.phase === 'adegan') {
        const k = clamp((this.film + this.held * 0.3) / (CAUGHT + this.held * 0.3), 0, 1), e = 1 - (1 - k) ** 1.5; s = lerp(this.filmFrom + 175, HANG.s, e); const g = at(s, lerp(-58, HANG.lat, smooth(0, 0.7, k)))
        const nod = Math.sin(Math.PI * smooth(11, 14, this.film)) * 0.5 + (this.replied ? Math.sin(Math.PI * smooth(14, 16.2, this.film)) * 0.4 : 0) // satu anggukan sayap ke arah jendela
        v.set(g.x, lerp(150, HANG.y, smooth(0.2, 0.95, k)), g.z); if (this.film < 2.5) m.pos.lerp(v, damp(6, dt)); else m.pos.lerp(v, dt ? 0.35 : 1); m.yaw += wrap(g.yaw - m.yaw) * damp(9, dt); m.bank = 0.1 + nod; m.pitch = 0.04; m.burn = 0.3; return
      }
      const k = smooth(S.home + 250, S.gilang - 300, this.s); if (k > 0) { s = this.s + lerp(lead, 175, k)
        m.nod = this.panel && this.s > GREET[0] ? Math.sin(Math.PI * smooth(GREET[0], GREET[0] + 230, this.s)) * 0.5 + (this.nodT >= 0 ? Math.sin(Math.PI * smooth(0.4, 1.9, this.t - this.nodT)) * 0.4 : 0) : 0
        const b = this.safeAt(s), g = at(s, Math.abs(b.lat) > 8 ? b.lat - 5 : lerp(side, -50, k)); p.x = g.x; p.z = g.z; p.yaw = g.yaw; y = b.y + 6 }
    }
    if (!dt || m.pos.distanceTo(v.set(p.x, y, p.z)) > 700) { m.pos.set(p.x, y, p.z); m.yaw = p.yaw; m.pitch = m.bank = 0; return }
    const ox = m.pos.x, oy = m.pos.y, oz = m.pos.z; m.pos.lerp(v, damp(2.6, dt)); m.pos.x += this.f.vel.x * dt * 0.7; m.pos.z += this.f.vel.z * dt * 0.7
    // sulur di depannya: hitung tingginya tepat saat jet ini sampai di sana, lalu pilih sisi yang lebih dekat
    { const w = locate(m.pos.x, m.pos.z).s; for (const g of this.vines) if (g.s - w > -30 && g.s - w < 170) { const d = m.pos.y + 5 - this.vineY(g, this.time + Math.max(0, g.s - w) / Math.max(60, this.f.speed)), far = 22; if (Math.abs(d) < far) m.pos.y += ((d < 0 ? -far : far) - d) * damp(8, dt) } }
    const dx = m.pos.x - ox, dz = m.pos.z - oz, yaw = Math.hypot(dx, dz) > 0.2 * dt * 60 ? Math.atan2(-dx, -dz) : m.yaw, e = wrap(yaw - m.yaw); m.yaw += e * damp(4, dt)
    m.bank = lerp(m.bank, clamp(e * 3, -0.9, 0.9), damp(3, dt)); m.pitch = lerp(m.pitch, clamp((m.pos.y - oy) / (Math.hypot(dx, dz) + 0.01), -0.4, 0.5), damp(3, dt)); m.burn = this.f.burn > 0.4 ? 0.9 : 0.45
  }
}
const AT = { jatuh: S.drops, naik: S.fall + 80, rumah: S.home, gilang: S.gilang, kapal: S.hunt, celah: S.slits - 420 }
/** tempat jet Gilang tergantung: tepat di depan balkon, di sisi jalan raya */
export const HANG = { s: 8880, lat: -86, y: BALCONY + 7 }
const front = at(HANG.s, HANG.lat), HUNG: [number, number, number] = [front.x, HANG.y, front.z], HUNG_YAW = front.yaw
