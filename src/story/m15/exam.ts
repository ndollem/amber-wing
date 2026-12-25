// Aturan misi 1.5 tanpa DOM: gunung api, ujian empat gerbang, pilihan tanpa tombol, menuntun Raka yang tanpa mesin, dan mendarat.
import * as THREE from 'three'
import { TUNING, type Level } from '../../difficulty'
import { ALAP, Flight, clamp, damp, lerp, type Input } from '../../flight'
import { CELL, N, fbm, heightAt, rng, smooth, type Shape } from '../../world'
import { RUNWAY, academy, wrap, type Gate } from '../m11/course'

/** gunung api di tengah laut selatan akademi. Ujian mengelilinginya dengan gunung di sebelah kiri (sudut mengecil) */
export const PEAK = { x: 9600, z: 9950, ring: 2250, shore: 1230 }
/** lapisan awan hitam; di atasnya matahari penuh */
export const DECK = 455
export const volcano: Shape = H => {
  academy(H)
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = i * CELL, z = j * CELL, k = j * N + i
    // laut lepas di sekeliling gunung
    const sea = smooth(7150, 7650, z) * (1 - smooth(12050, 12280, z)) * smooth(6700, 7200, x) * (1 - smooth(12100, 12288, x)); if (sea > 0) H[k] += (Math.min(H[k], -45) - H[k]) * sea
    const d = Math.hypot(x - PEAK.x, z - PEAK.z)
    if (d < 1700) {
      const a = Math.atan2(z - PEAK.z, x - PEAK.x), rib = 1 + 0.16 * Math.sin(a * 9 + d * 0.004) * smooth(120, 500, d) + 0.5 * fbm(i / N, j / N, 26, 3, 200)
      const cone = 700 * Math.exp(-((d / 500) ** 1.2)) * rib - 40, crater = d < 130 ? -150 * (1 - smooth(40, 130, d)) : 0
      H[k] = Math.max(H[k], cone + crater)
    }
  }
}
export const bareRock = (x: number, z: number) => Math.hypot(x - PEAK.x, z - PEAK.z) < 1000 || (Math.abs(x - RUNWAY.x) < RUNWAY.half + 90 && z > RUNWAY.z - 175 && z < RUNWAY.z + 85)

const deg = Math.PI / 180, on = (a: number, r: number): [number, number] => [PEAK.x + Math.cos(a) * r, PEAK.z + Math.sin(a) * r]
/** arah terbang di titik lingkaran pada sudut a */
const along = (a: number) => Math.atan2(-Math.sin(a), Math.cos(a))
/** ujian dibuka dengan garis lurus sepanjang RUN m menuju lingkaran, supaya gunungnya terlihat utuh lebih dulu */
export const START = -72 * deg, RUN = 2900, GATES = [-112, -172, -232, -296].map(d => d * deg), GATE_SIZE = { half: 70, high: 52 }
export const exam: Gate[] = GATES.map(a => { const [x, z] = on(a, PEAK.ring); return { x, z, y: 215, yaw: along(a), s: 0 } })

/** titik jalan pulang; r = dianggap sampai */
export interface Spot { x: number; z: number; r: number }
/** lorong udara panas yang mengangkat kedua jet menembus awan */
export interface Lift { x: number; z: number; yaw: number; long: number; half: number }
/** jalan pulang di bawah awan selalu sejauh ini mengitari gunung, dihitung dari tempat Raka ditemukan */
const ARC = 200 * deg, LANE = 1880
export interface Rock { pos: THREE.Vector3; vel: THREE.Vector3; r: number; t: number; hit: boolean; /** titik ia melintasi ketinggian pemain, dan detik sampai ke sana: tempat garis tandanya */ at: THREE.Vector3; eta: number }
/** kolom abu; bergeser pelan ke kiri dan kanan di sekitar (x0, z0) sepanjang arah (ux, uz) */
export interface Column { x: number; z: number; r: number; x0: number; z0: number; ux: number; uz: number; w: number }
/** tiang basal dari laut sampai ke awan; edge = di tepi celah, uratnya menyala */
export interface Pillar { x: number; z: number; r: number; edge: boolean }
/** semburan lava: mendidih dulu sebagai tanda, lalu menyembur, lalu reda */
export interface Geyser { x: number; z: number; r: number; off: number }
/** petir: garis berkedip dulu, lalu menyambar */
export interface Bolt { x: number; z: number; t: number; done: boolean }
export const GEYSER = { warn: 1, on: 1.7, all: 4.4, r: 44 }, BOLT = { warn: 1.8, r: 34 }
type Phase = 'ujian' | 'pilih' | 'cari' | 'tuntun' | 'mendarat' | 'selesai' | 'gagal'
export type Why = 'lulus' | 'hilang' | 'rendah' | 'rusak'
export type Harm = 'gedung' | 'batu' | 'tiang' | 'lava' | 'petir'
export type Zone = 'batu' | 'abu' | 'tiang' | 'lava' | 'petir'
interface Mark { x: number; y: number; z: number; yaw: number; pitch: number; bank: number; s: number; vy: number; hot: boolean }
const v = new THREE.Vector3()

export class Exam {
  f = new Flight({ ...ALAP })
  phase: Phase = 'ujian'; time = 0; /** detik di fase sekarang */ t = 0
  next = 0; grade: 'amber' | 'hijau' | 'merah' = 'amber'; why: Why = 'lulus'
  /** Raka: letak, sikap, dan jaraknya di belakang pemain (m) */
  raka = { pos: new THREE.Vector3(), yaw: 0, pitch: 0, bank: 0, burn: 0.6, alive: true }; gap = 0; lost = 0; wideLost = 0; scratches = 0; private touchT = 0
  /** dua kadet lain di formasi */
  mates = [new THREE.Vector3(), new THREE.Vector3()]; matesYaw = 0
  way = 0; ways: Spot[] = []; lift: Lift = { x: 0, z: 0, yaw: 0, long: 1500, half: 150 }; /** naik tiap kali jalannya disusun ulang */ built = 0; rocks: Rock[] = []; private rockT = 3; private rnd = rng(9)
  columns: Column[] = []; pillars: Pillar[] = []; gaps: { x: number; z: number; a: number }[] = []; geysers: Geyser[] = []; bolts: Bolt[] = []; private boltT = 1.2
  /** kondisi jet pemain, dan jeda kebal sesudah kena */
  hp = 3; safe = 0; hits = 0
  checkpoint = 0; /** bagian jalan pulang yang sudah diumumkan */ private told = new Set<string>()
  hold = false // Rem ditahan
  on: { gate?: (n: number, ok: boolean) => void; dead?: () => void; call?: (n: 20 | 35) => void; turn?: () => void; found?: () => void; far?: () => void; gapIn?: () => void; above?: () => void; runway?: () => void; scratch?: (why: Harm | 'abu' | 'curam') => void; hurt?: (why: Harm) => void; zone?: (z: Zone) => void; strike?: (b: Bolt) => void; land?: () => void; touch?: () => void; done?: () => void; fail?: () => void } = {}
  private trail: Mark[] = []; private s = 0; private down = false
  constructor(public level: Level) { this.reset() }

  get tune() { return TUNING[this.level].lead }
  get target() { return this.ways[Math.min(this.way, this.ways.length - 1)] ?? { x: RUNWAY.start, z: RUNWAY.z, r: 0 } }
  /** jarak ke garis ujian, + = ke dalam (kiri, arah gunung) */
  get inward() { return PEAK.ring - Math.hypot(this.f.pos.x - PEAK.x, this.f.pos.z - PEAK.z) }
  /** 0 di bawah awan, 1 di atas */
  get clear() { return smooth(DECK - 10, DECK + 90, this.f.pos.y) }
  /** tebal abu di sekitar titik */
  ashAt(p: THREE.Vector3) {
    if (p.y > DECK + 60) return 0
    let a = 0; const d = Math.hypot(p.x - PEAK.x, p.z - PEAK.z)
    if (this.phase === 'cari' || this.phase === 'tuntun') a = 0.42 * (1 - smooth(2300, 2900, d)) * (this.way === 1 ? 0.35 : 1)
    for (const c of this.columns) a = Math.max(a, 0.95 * (1 - smooth(c.r * 0.75, c.r * 1.5, Math.hypot(p.x - c.x, p.z - c.z))))
    return a
  }
  hot(p: { x: number; z: number }) { const h = this.lift, dx = p.x - h.x, dz = p.z - h.z, l = -Math.sin(h.yaw) * dx - Math.cos(h.yaw) * dz, w = Math.cos(h.yaw) * dx - Math.sin(h.yaw) * dz; return l > -80 && l < h.long && Math.abs(w) < h.half }

  reset(level = this.level, from = 0) {
    this.level = level; this.checkpoint = from; this.time = this.t = this.gap = this.lost = this.touchT = this.s = 0; if (!from) { this.scratches = 0; this.wideLost = 0 }
    this.rocks = []; this.columns = []; this.pillars = []; this.gaps = []; this.geysers = []; this.bolts = []; this.ways = []; this.hp = this.tune.hp; this.safe = 0; this.boltT = 1.2; if (!from) this.hits = 0; this.built++; this.rockT = 3; this.told.clear(); this.hold = this.down = false; this.raka.alive = true; this.raka.burn = 0.6
    const f = (this.f = new Flight({ ...ALAP, ceiling: 330 })); this.next = 0; this.way = 0; this.grade = 'amber'; this.phase = 'ujian'
    if (from <= 1) { const a = from ? GATES[1] + 3 * deg : START, [x, z] = on(a, PEAK.ring), back = from ? 0 : RUN; f.yaw = along(a); f.pos.set(x + Math.sin(f.yaw) * back, 215, z + Math.cos(f.yaw) * back); if (from) { this.next = 2; this.grade = 'hijau' } }
    else if (from === 2) { const [x, z] = on(this.met, LANE); f.pos.set(x, 235, z); f.yaw = along(this.met); this.lead() }
    else { this.plan(); const w = this.ways[2], n = this.ways[3]; f.pos.set(w.x, DECK + 190, w.z); f.yaw = Math.atan2(-(n.x - w.x), -(n.z - w.z)); this.lead(); this.way = 3; f.frame.ceiling = 760 }
    // mengulang saat menuntun: Raka langsung di belakang pemain, bukan di letak lamanya
    if (from >= 2) { this.raka.pos.set(f.pos.x + Math.sin(f.yaw) * this.gap, f.pos.y - 4, f.pos.z + Math.cos(f.yaw) * this.gap); this.raka.yaw = f.yaw; this.raka.pitch = this.raka.bank = this.raka.burn = 0 }
    this.formation(0)
  }
  /** sudut tempat Raka ditemukan */
  private met = -210 * deg
  /** susun jalan pulang dari sudut itu: kolom abu yang memaksa berkelok, celah abu, udara panas, lalu di atas awan ke landasan */
  private plan() {
    const r = rng(41), a1 = this.met - ARC, [x0, z0] = on(a1, LANE), [x1, z1] = on(a1 - 13 * deg, LANE), [x2, z2] = on(a1 - 62 * deg, LANE + 120), yaw = Math.atan2(-(x2 - x1), -(z2 - z1))
    this.lift = { x: x1, z: z1, yaw, long: 1500, half: 150 }
    const near = Math.hypot(8650 - x2, 7750 - z2) < 3300 // kalau sudah dekat landasan, melintas di atas kawah dulu supaya sempat bernapas di atas awan
    this.ways = [{ x: x0, z: z0, r: 330 }, { x: x1, z: z1, r: 240 }, { x: x2, z: z2, r: 330 }, near ? { x: PEAK.x, z: PEAK.z, r: 420 } : { x: (x2 + 8650) / 2, z: (z2 + 7750) / 2, r: 700 }, { x: 8650, z: 7750, r: 420 }, { x: 7420, z: 7000, r: 360 }, { x: RUNWAY.start, z: RUNWAY.z, r: 0 }]
    this.columns = []; for (let a = this.met - 24 * deg, i = 0; i < 5; a -= 14 * deg, i++) { const [x, z] = on(a, LANE + (i % 2 ? 1 : -1) * (48 + r() * 62)); this.columns.push({ x, z, x0: x, z0: z, ux: Math.cos(a), uz: Math.sin(a), w: r() * 6, r: 66 + r() * 22 }) }
    // urutannya: kolom abu yang bergeser, pagar tiang basal, semburan lava, lalu tenang di celah abu
    const side = (a: number, off: number) => on(this.met - a * deg, LANE + off)
    for (let i = 0; i < 3; i++) { const a = 96 + i * 15, open = (i % 2 ? 1 : -1) * (62 + r() * 34), half = this.tune.gap; const [gx, gz] = side(a, open); this.gaps.push({ x: gx, z: gz, a: this.met - a * deg })
      for (const s of [-1, 1]) for (let k = 0; k < 9; k++) { const off = open + s * (half + 24 + k * 60); if (off < -330 || off > 520) break; const [x, z] = side(a, off); this.pillars.push({ x, z, r: k ? 21 + r() * 6 : 24, edge: k === 0 }) } }
    for (let i = 0; i < this.tune.lava; i++) { const [x, z] = side(142 + (i * 30) / this.tune.lava, (i % 2 ? 1 : -1) * (18 + r() * 30)); this.geysers.push({ x, z, r: GEYSER.r, off: i * 1.55 }) }
    this.built++
  }
  /** Raka mulai mengikuti: isi jejak di belakang pemain */
  private lead() {
    const { f } = this; if (!this.ways.length) this.plan(); this.phase = 'tuntun'; this.t = 0; this.grade = 'merah'; this.next = 4; this.gap = 105; this.lost = 0; this.s = 0
    f.frame = { ...ALAP, cruise: 112, burner: 150, margin: 55, floor: 13, brave: 0.5, ceiling: 390 }
    this.trail = Array.from({ length: 160 }, (_, i) => ({ x: f.pos.x + Math.sin(f.yaw) * i * 4, y: f.pos.y, z: f.pos.z + Math.cos(f.yaw) * i * 4, yaw: f.yaw, pitch: 0, bank: 0, s: -i * 4, vy: -3, hot: false }))
  }

  step(dt: number, inp: Input) {
    const { f } = this; this.t += dt; if (this.phase !== 'selesai' && this.phase !== 'gagal') this.time += dt
    if (this.phase === 'mendarat') { this.land(dt); return }
    if (this.phase === 'selesai') return
    const lead = this.phase === 'tuntun'
    f.power = lead && this.hold ? 0.76 : 1
    if (lead && this.hot(f.pos) && this.way <= 2 && f.pos.y < DECK + 210) { f.pos.y += 46 * dt; f.frame.ceiling = 760 }
    f.step(dt, inp); if (f.knocked) this.hurt('gedung')
    if (this.phase === 'gagal') return
    if (this.phase === 'ujian' || this.phase === 'pilih') this.course()
    if (this.phase === 'pilih') this.choice()
    if (this.phase === 'cari') this.search()
    this.formation(dt)
    if (this.phase === 'tuntun') { this.follow(dt); this.route() }
    this.safe = Math.max(0, this.safe - dt)
    if (this.phase !== 'pilih') this.bombs(dt) // babak pilihan sengaja bersih
    if (this.phase === 'tuntun') this.dangers(dt)
  }

  private course() {
    const g = exam[this.next]; if (!g) return
    const dx = this.f.pos.x - g.x, dz = this.f.pos.z - g.z, a = -Math.sin(g.yaw) * dx - Math.cos(g.yaw) * dz, side = Math.cos(g.yaw) * dx - Math.sin(g.yaw) * dz
    if (a < 0 || a > 300 || Math.abs(side) > 520) return
    const ok = Math.abs(side) < GATE_SIZE.half + 16 && Math.abs(this.f.pos.y - g.y) < GATE_SIZE.high + 16; this.next++
    if (this.next === 2) { this.grade = 'hijau'; this.checkpoint = 1; this.hp = this.tune.hp }
    this.on.gate?.(this.next - 1, ok)
  }
  private choice() {
    if (this.t > 20 && !this.told.has('20')) { this.told.add('20'); this.on.call?.(20) }
    if (this.t > 34 && !this.told.has('35')) { this.told.add('35'); this.on.call?.(35) }
    if (this.inward > 210) { this.phase = 'cari'; this.t = 0; this.grade = 'merah'; this.on.turn?.(); return }
    if (this.t > 46) this.lose('lulus')
  }
  private lose(why: Why) { this.why = why; this.phase = 'gagal'; this.t = 0; this.on.fail?.() }
  private search() {
    // harus benar-benar mendekat, dan Wulan selesai bicara dulu
    if (this.t > 9 && this.raka.pos.distanceTo(this.f.pos) < 190) { this.checkpoint = 2; this.hp = this.tune.hp; this.met = Math.atan2(this.f.pos.z - PEAK.z, this.f.pos.x - PEAK.x); const y = this.f.pos.y; this.lead(); this.f.pos.y = y; this.on.found?.() }
  }

  /** letak di jalur ujian: `ahead` m di depan pemain, `inside` m di sebelah dalam. Garis lurus dulu, lalu lingkaran */
  private lane(ahead: number, inside: number): [number, number] {
    const { f } = this, [x, z] = on(START, PEAK.ring), yaw = along(START), ux = -Math.sin(yaw), uz = -Math.cos(yaw), s = ux * (f.pos.x - x) + uz * (f.pos.z - z)
    if (this.next === 0 && s < 0) { const d = s + ahead; if (d < 0) return [x + ux * d - Math.cos(yaw) * inside, z + uz * d + Math.sin(yaw) * inside]; return on(START - d / PEAK.ring, PEAK.ring - inside) }
    return on(Math.atan2(f.pos.z - PEAK.z, f.pos.x - PEAK.x) - ahead / PEAK.ring, PEAK.ring - inside)
  }
  /** formasi ujian, dan Raka yang melayang turun di dalam abu, selalu sejajar supaya pemain masih sempat membelok kapan pun */
  private formation(dt: number) {
    const { f, raka } = this, a = Math.atan2(f.pos.z - PEAK.z, f.pos.x - PEAK.x)
    if (this.phase === 'ujian' && this.next === 2 && !this.told.has('mati') && (this.told.has('g2') ? this.time > this.deadAt : (this.told.add('g2'), this.deadAt = this.time + (this.checkpoint === 1 && this.time < 0.5 ? 2.5 : 8), false))) { this.told.add('mati'); this.phase = 'pilih'; this.t = 0; this.on.dead?.() }
    const ex = this.phase === 'ujian', put = (p: THREE.Vector3, ahead: number, inside: number, y: number, rate: number) => { const [x, z] = this.lane(ahead, inside); if (!dt) p.set(x, y, z); else { const k = damp(rate, dt); p.addScaledVector(f.vel, dt * 0.96).lerp(v.set(x, Math.max(y, heightAt(x, z) + 30), z), k) } }
    put(this.mates[0], 150, -62, 232, 2); put(this.mates[1], 90, -118, 226, 2); this.matesYaw = ex && this.next === 0 && Math.hypot(f.pos.x - PEAK.x, f.pos.z - PEAK.z) > PEAK.ring + 120 ? along(START) : along(a)
    if (this.phase === 'tuntun' || this.phase === 'mendarat' || this.phase === 'selesai') return
    const sink = this.phase === 'cari' ? Math.min(1, 0.6 + this.t / 40) : this.phase === 'pilih' ? smooth(0, 14, this.t) * 0.7 : 0
    put(raka.pos, ex ? 78 : this.phase === 'cari' ? Math.max(40, 330 - this.t * 17) : 260, (ex ? 46 : lerp(46, 470, smooth(0, 8, this.phase === 'cari' ? 9 : this.t))), (ex ? 222 : lerp(222, 170, sink)), ex ? 2.4 : 1.2)
    raka.yaw += wrap((ex ? this.matesYaw : along(a - 0.08)) - raka.yaw) * (dt ? damp(3, dt) : 1); raka.pitch = ex ? 0 : -0.1; raka.bank = ex ? 0.1 : 0.12 * Math.sin(this.time * 1.3); raka.burn = ex ? 0.5 : this.t < 1.2 ? (Math.random() < 0.5 ? 0.6 : 0) : 0
  }
  private deadAt = 0

  /** Raka tanpa mesin: lajunya hanya dari turunnya jalan yang pemain pilihkan */
  private follow(dt: number) {
    const { f, tune, raka } = this
    this.s += f.speed * dt
    const h = this.trail[0]; if (this.s - h.s > 4) { const m = this.trail.pop()!; Object.assign(m, { x: f.pos.x, y: f.pos.y, z: f.pos.z, yaw: f.yaw, pitch: f.pitch, bank: f.bank, s: this.s, vy: f.vel.y, hot: this.hot(f.pos) && this.way <= 2 && f.pos.y < DECK + 220 }); this.trail.unshift(m) }
    const i = Math.min(this.trail.length - 2, Math.max(0, this.trail.findIndex(m => m.s <= this.s - this.gap))), a = this.trail[i], b = this.trail[i + 1], k = clamp((a.s - (this.s - this.gap)) / Math.max(1, a.s - b.s), 0, 1)
    const wind = tune.wind * (0.7 * Math.sin(this.time * 0.37) + 0.5 * Math.sin(this.time * 0.83 + 1)) * (this.way >= 3 ? 0.5 : 1), vR = clamp(tune.glide + (a.hot ? 0 : -a.vy * 1.35) + wind + clamp((this.gap - 105) * 0.05, -6, 6), 70, 175)
    this.gap = clamp(this.gap + (f.speed - vR) * dt, 24, 620)
    v.set(lerp(a.x, b.x, k), lerp(a.y, b.y, k) - 4, lerp(a.z, b.z, k)); raka.pos.lerp(v, this.t < 2.5 ? damp(2.2, dt) : damp(12, dt)); raka.yaw += wrap(a.yaw - raka.yaw) * damp(6, dt); raka.pitch = lerp(raka.pitch, a.pitch, damp(5, dt)); raka.bank = lerp(raka.bank, a.bank, damp(5, dt)); raka.burn = 0
    this.touchT -= dt
    if (this.gap > 150 && !this.told.has('jauh')) { this.told.add('jauh'); this.on.far?.() } else if (this.gap < 130) this.told.delete('jauh')
    this.lost = this.gap > tune.far ? this.lost + dt : Math.max(0, this.lost - dt * 2); if (this.gap > tune.far) this.wideLost += dt
    if (this.lost > 6) return this.lose('hilang')
    if (raka.pos.y < Math.max(0, heightAt(raka.pos.x, raka.pos.z)) + 34 && this.way < 6) return this.lose('rendah')
    for (const c of this.columns) if (raka.pos.y < DECK && Math.hypot(raka.pos.x - c.x, raka.pos.z - c.z) < c.r * 0.82) this.scratch('abu')
    if (a.vy < -tune.steep && !a.hot) this.scratch('curam')
  }
  private scratch(why: Harm | 'abu' | 'curam') { if (this.touchT > 0 || this.t < 3) return; this.touchT = 3.5; this.scratches++; this.on.scratch?.(why) }

  private route() {
    const { f } = this, w = this.target, d = Math.hypot(w.x - f.pos.x, w.z - f.pos.z)
    if (this.way === 0 && d < 900 && !this.told.has('celah')) { this.told.add('celah'); this.on.gapIn?.() }
    const past = this.way === 1 ? this.hot(f.pos) : d < w.r
    if (this.way < this.ways.length - 1 && past && (this.way !== 2 || f.pos.y > DECK + 60)) this.way++
    if (this.clear > 0.9 && !this.told.has('atas')) { this.told.add('atas'); if (this.way < 3) this.way = 3; this.checkpoint = 3; this.hp = this.tune.hp; this.on.above?.() }
    if (this.way >= 5) f.frame.ceiling = 640
    const rx = f.pos.x - RUNWAY.start
    if (this.way >= 5 && f.pos.y < DECK - 20 && Math.hypot(rx, f.pos.z - RUNWAY.z) < 2100 && !this.told.has('landas')) { this.told.add('landas'); this.on.runway?.() }
    if (rx > -760 && rx < 250 && Math.abs(f.pos.z - RUNWAY.z) < 230 && f.pos.y < 330 && Math.abs(wrap(f.yaw + Math.PI / 2)) < 0.8 && this.way >= 5) { this.phase = 'mendarat'; this.t = 0; this.from.copy(this.raka.pos); this.on.land?.() }
  }
  private from = new THREE.Vector3()

  /** 0 diam, 1 mendidih (tanda), 2 menyembur */
  geyser(g: Geyser): 0 | 1 | 2 { const c = (this.time + g.off) % GEYSER.all; return c < GEYSER.warn ? 1 : c < GEYSER.warn + GEYSER.on ? 2 : 0 }
  private hurt(why: Harm) {
    if (this.safe > 0) return
    this.safe = 1.6; this.hp--; this.hits++; this.f.speed *= 0.72; this.on.hurt?.(why)
    if (this.hp <= 0) this.lose('rusak')
  }
  private enter(z: Zone) { if (!this.told.has(`zona ${z}`)) { this.told.add(`zona ${z}`); this.on.zone?.(z) } }
  /** rintangan di jalan pulang. Raka menempuh jejak pemain persis, jadi jalan yang aman bagi pemain juga aman baginya */
  private dangers(dt: number) {
    const { f, raka } = this, near = (o: { x: number; z: number }, d: number) => Math.hypot(o.x - f.pos.x, o.z - f.pos.z) < d, his = (o: { x: number; z: number }, d: number) => Math.hypot(o.x - raka.pos.x, o.z - raka.pos.z) < d, low = f.pos.y < DECK, hisLow = raka.pos.y < DECK
    for (const c of this.columns) { const k = this.tune.sway * Math.sin(this.time * 0.33 + c.w); c.x = c.x0 + c.ux * k; c.z = c.z0 + c.uz * k; if (near(c, 520)) this.enter('abu') }
    for (const p of this.pillars) {
      if (near(p, 620) && low) this.enter('tiang')
      if (low && near(p, p.r + 8)) { const dx = f.pos.x - p.x, dz = f.pos.z - p.z, l = Math.hypot(dx, dz) || 1; f.pos.x += (dx / l) * 60 * dt; f.pos.z += (dz / l) * 60 * dt; this.hurt('tiang') }
      if (hisLow && his(p, p.r + 3)) this.scratch('tiang')
    }
    for (const g of this.geysers) { if (near(g, 560) && low) this.enter('lava'); if (this.geyser(g) !== 2) continue; if (low && near(g, g.r)) this.hurt('lava'); if (hisLow && his(g, g.r * 0.85)) this.scratch('lava') }
    // turun menembus awan: petir dan guncangan
    const storm = this.way >= 5 && f.pos.y < DECK + 60
    if (storm || (this.hot(f.pos) && this.way <= 2)) { const a = this.tune.wind * 1.1; f.pos.x += a * Math.sin(this.time * 2.3) * dt; f.pos.z += a * Math.cos(this.time * 1.7) * dt; f.pos.y += a * 0.7 * Math.sin(this.time * 3.1) * dt }
    if (storm && f.pos.y < DECK - 48) { // baru di bawah awan, supaya garis tandanya selalu terlihat
      this.enter('petir')
      if ((this.boltT -= dt) < 0) { this.boltT = this.tune.bolts * (0.75 + this.rnd() * 0.5); const d = f.speed * BOLT.warn, s = (this.rnd() - 0.5) * 2 * 36; this.bolts.push({ x: f.pos.x - Math.sin(f.yaw) * d + Math.cos(f.yaw) * s, z: f.pos.z - Math.cos(f.yaw) * d - Math.sin(f.yaw) * s, t: 0, done: false }) }
    }
    for (const b of this.bolts) { b.t += dt; if (!b.done && b.t >= BOLT.warn) { b.done = true; this.on.strike?.(b); if (near(b, BOLT.r)) this.hurt('petir'); if (his(b, BOLT.r * 0.7)) this.scratch('petir') } }
    this.bolts = this.bolts.filter(b => b.t < BOLT.warn + 0.45)
  }

  /** batu pijar: jatuh melintas di depan pemain, terlihat dari jauh karena menyala */
  private bombs(dt: number) {
    const { f } = this, exam_ = this.phase === 'ujian', past = this.phase === 'tuntun' && this.met - Math.atan2(f.pos.z - PEAK.z, f.pos.x - PEAK.x)
    // ujian: sejak gerbang 1 sampai menjelang mesin Raka mati. Menuntun: hanya di antara kolom abu, sebelum tiang basal
    const calm = exam_ ? this.next === 0 || (this.next === 2 && this.time > this.deadAt - 4.5) : this.phase === 'tuntun' ? this.way > 0 || ((past as number) % 6.2832 + 6.2832) % 6.2832 > 86 * deg || this.t < 4 : this.t < 3
    if (!calm) this.enter('batu')
    if (!calm && (this.rockT -= dt) < 0) {
      this.rockT = this.tune.rocks * (exam_ ? 0.62 : 1) * (0.7 + this.rnd() * 0.6)
      const T = 2.6, side = (this.rnd() - 0.5) * 2 * 34, vy = -95 - this.rnd() * 40, vx = (this.rnd() - 0.5) * 50, vz = (this.rnd() - 0.5) * 50
      // di jalur ujian batunya jatuh mengikuti lengkung lingkaran, di sekitar garis yang sedang ditempuh pemain
      const [x, z] = exam_ ? this.lane(f.speed * T, this.inward + side) : [f.pos.x - Math.sin(f.yaw) * f.speed * T + Math.cos(f.yaw) * side, f.pos.z - Math.cos(f.yaw) * f.speed * T - Math.sin(f.yaw) * side]
      this.rocks.push({ pos: new THREE.Vector3(x - vx * T, f.pos.y - vy * T, z - vz * T), vel: new THREE.Vector3(vx, vy, vz), r: 5 + this.rnd() * 4, t: 0, hit: false, at: new THREE.Vector3(x, f.pos.y, z), eta: T })
    }
    for (const r of this.rocks) {
      r.t += dt; r.eta -= dt; r.pos.addScaledVector(r.vel, dt)
      if (!r.hit && r.pos.distanceTo(f.pos) < r.r + 9) { r.hit = true; this.hurt('batu') }
      if (!r.hit && this.phase === 'tuntun' && r.pos.distanceTo(this.raka.pos) < r.r + 8) { r.hit = true; this.scratch('batu') }
    }
    this.rocks = this.rocks.filter(r => r.pos.y > Math.max(0, heightAt(r.pos.x, r.pos.z)) - 5)
  }

  /** Raka menyalip di bawah dan menyentuh landasan dulu; pemain menahan ketinggian di belakangnya, lalu menyusul turun */
  private land(dt: number) {
    const { f, raka } = this, y0 = RUNWAY.y + 5, T = 6.5, k = clamp(this.t / T, 0, 1), px = raka.pos.x
    if (k < 1) { const e = k * (2 - k * 0.55) / 1.45; raka.pos.set(lerp(this.from.x, RUNWAY.start + 330, e), Math.max(y0, lerp(this.from.y, y0, smooth(0, 0.96, k))), lerp(this.from.z, RUNWAY.z, smooth(0, 0.7, k))); this.roll = (raka.pos.x - px) / Math.max(dt, 1e-3) }
    else { if (!this.down) { this.down = true; this.on.touch?.() } this.roll = Math.max(0, this.roll - 21 * dt); raka.pos.x += this.roll * dt; raka.pos.y = y0 }
    raka.yaw += wrap(-Math.PI / 2 - raka.yaw) * damp(2.4, dt); raka.pitch = lerp(raka.pitch, k < 1 ? 0.06 : 0, damp(3, dt)); raka.bank = lerp(raka.bank, 0, damp(3, dt))
    const floor = this.t < T ? RUNWAY.y + 62 : y0, touch = f.pos.y < y0 + 0.4
    f.burn = 0; f.speed = Math.max(0, f.speed + (touch ? -33 : (78 - f.speed) * 0.9) * dt); f.yaw += wrap(-Math.PI / 2 - f.yaw) * damp(2, dt); f.turn = lerp(f.turn, 0, damp(4, dt)); f.bank = lerp(f.bank, 0, damp(4, dt)); f.pitch = lerp(f.pitch, touch ? 0 : 0.04, damp(2, dt))
    const old = f.pos.y; f.pos.x += f.speed * dt; f.pos.z = lerp(f.pos.z, RUNWAY.z, damp(1.5, dt)); f.pos.y = Math.max(y0, lerp(f.pos.y, floor - (floor === y0 ? 4 : 0), damp(floor === y0 ? 0.8 : 1, dt))); f.vel.set(f.speed, (f.pos.y - old) / Math.max(dt, 1e-3), 0)
    if (this.t > T && f.speed <= 1) { this.phase = 'selesai'; this.t = 0; this.on.done?.() }
  }
  private roll = 0
}
