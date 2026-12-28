// Aturan misi 3.3 tanpa DOM: menembus topan, menjaga pelabuhan sampai kapal terakhir berangkat, lalu mengawal kereta. Bisa diterbangkan pilot uji di Node.
// Rasa terbangnya (sayap, pelat, firasat) sama dengan tempat uji di topan.ts.
import * as THREE from 'three'
import { TUNING, type Level } from '../../difficulty'
import { ALAP, Flight, clamp, damp, lerp, type Input } from '../../flight'
import { heightAt, rng, smooth } from '../../world'
import { wrap } from '../m11/course'
import { AWAN, DESA, HARBOR, MULAI, PANJANG, SANDAR, TINGGI_REL, rel, teluk } from './pantai'
import { ALAP2_RASA as R, OMEN, sayapDi } from './topan'

const FRAME = { ...ALAP, cruise: R.cruise, burner: R.burner, margin: 55, floor: 22, brave: 0.5, ceiling: 640 }
export const MISSILES = 4, FERI = SANDAR.length
/** laju kereta (m/detik), letaknya saat babak kereta dimulai, dan letaknya saat selesai */
export const KERETA = { laju: 78, dari: 250, sampai: PANJANG - 520 }
/** mata topan: satu-satunya tempat tanpa angin. Bergeser pelan mengitari pelabuhan */
export const MATA = { r: 560, geser: 430, putar: 78 }
/** langit-langit badai selama menjaga: awannya menekan jet turun, jadi terbang tinggi bukan jalan keluar */
const ATAP = 330
/** detik antar keberangkatan feri */ const BERANGKAT = 17
/** arah datangnya tiap serangan (derajat dari utara, searah jarum jam) */
const ARAH = [[-60, 75, 160, -120, 20], [50, -40, 110, -20, 60]]
/** serangan di babak kereta datang saat keretanya sampai di sini */ const TITIK = [500, 1250, 2100, 3000, 3900]
export const FROM = ['tembus', 'pelabuhan', 'kereta'] as const

export type Tugas = 'bungkus' | 'kejar'
export interface Foe { id: number; pos: THREE.Vector3; vel: THREE.Vector3; yaw: number; bank: number; tugas: Tugas; state: 'datang' | 'kerja' | 'jatuh' | 'pergi'; t: number; phase: number; side: number; up: number }
export interface Shot { pos: THREE.Vector3; vel: THREE.Vector3; close: number; tti: number; t: number; live: boolean }
export interface Rocket { pos: THREE.Vector3; dir: THREE.Vector3; speed: number; t: number; prey: Foe | null; mine: boolean }
/** petir: lingkaran terang di laut dulu, lalu menyambar dari awan sampai ke air. Tingginya tidak menolong */
export interface Petir { x: number; z: number; t: number; hit: boolean }
export const SAMBAR = { tanda: 1.7, r: 48 }
export type Phase = 'tembus' | 'atas' | 'pelabuhan' | 'jeda' | 'kereta' | 'selesai' | 'terbungkus' | 'gagal'

/** detik sulurnya turun sebelum mulai membungkus: yang cepat ditembak belum sempat merusak */
export const MENURUN = 3
const v = new THREE.Vector3(), w = new THREE.Vector3(), still: Input = { x: 0, y: 0, ax: 0, ay: 0, burner: false, top: false, cockpit: false }
export class Badai {
  f = new Flight({ ...FRAME }); phase: Phase = 'tembus'; time = 0; t = 0; checkpoint = 0; hp = 4; safe = 0; heavy = 0
  sayap = 0; nyala = 0; kilat = 0; /** angin (m/detik) dan arahnya, sebelum ditahan pelat; push = yang terasa */ wind = 0; dir = new THREE.Vector2(1, 0); push = 0
  mata = new THREE.Vector2(HARBOR.x, HARBOR.z); /** 0..1: di dalam mata topan */ teduh = 0
  /** bagian pelabuhan dan kereta yang terbungkus, dan yang tertinggi selama misi */ harbor = 0; train = 0; harborMax = 0; trainMax = 0; /** feri yang sudah berangkat */ gone = 0; /** letak kereta di rel */ s = KERETA.dari
  foes: Foe[] = []; rockets: Rocket[] = []; shot: Shot | null = null; petir: Petir[] = []; ammo = MISSILES; reload = 0; prey: Foe | null = null; lock = 0
  downed = 0; hits = 0; dodged = 0; missed = 0; sambar = 0; /** lembah sudah menyala, 0..1 */ lembah = 0
  on: { petir?: (p: Petir) => void; kena?: () => void; naik?: () => void; atas?: () => void; turun?: () => void; babak?: (n: number) => void; omen?: () => void; wave?: (n: number) => void; down?: (e: Foe, by: 'aku' | 'hana') => void; fire?: () => void; dodge?: () => void; hit?: () => void; launch?: () => void; feri?: (n: number) => void; desa?: () => void; minta?: () => void; mata?: () => void; lembah?: () => void; fail?: () => void; out?: () => void } = {}
  private wave = 0; private due = -1; private next = 3; private gap = 0; private side = 1; private seq = 0; private rnd = rng(5); private told = new Set<string>(); private path: THREE.Vector3[] = []; private acc = 0; private kilatan = 0; private ox = 0; private oz = 0; private hana = 0
  constructor(public level: Level) { this.reset() }

  get tune() { const T = TUNING[this.level]; return { ...T.haul, ...T.topan, ...T.badai } }
  get now() { const n = this.shot; return !!n?.live && n.tti <= this.tune.early && n.tti >= this.tune.late }
  get flying() { return !['selesai', 'terbungkus', 'gagal'].includes(this.phase) }
  get jaga() { return this.phase === 'pelabuhan' || this.phase === 'kereta' }
  /** tempat yang sedang dijaga */ get goal() { if (this.phase !== 'kereta' && this.phase !== 'jeda') return w.set(HARBOR.x, 40, HARBOR.z); const q = rel(this.s); return w.set(q.x, TINGGI_REL + 6, q.z) }
  /** kapal yang sedang mengerjakan sasarannya */ get harm() { return this.foes.filter(e => e.tugas === 'bungkus' && e.state === 'kerja' && e.t > MENURUN).length }
  private once(k: string) { if (this.told.has(k)) return false; this.told.add(k); return true }

  reset(level = this.level, from = 0) {
    this.level = level; if (!from) { this.time = this.downed = this.hits = this.dodged = this.missed = this.sambar = this.harborMax = this.trainMax = 0; this.told.clear() }
    this.phase = (['tembus', 'pelabuhan', 'kereta'] as const)[from]; this.checkpoint = from; this.t = this.safe = this.heavy = this.nyala = this.kilat = this.wind = this.push = this.harbor = this.train = this.lock = this.reload = this.gap = this.ox = this.oz = this.lembah = this.hana = 0; this.hp = this.tune.hp; this.ammo = MISSILES; this.gone = from === 2 ? FERI : 0; this.s = KERETA.dari; this.foes = []; this.rockets = []; this.petir = []; this.shot = this.prey = null; this.wave = 0; this.due = -1; this.next = 3; this.kilatan = 1.4; this.rnd = rng(5 + from)
    const f = (this.f = new Flight({ ...FRAME })), q = rel(KERETA.dari - 380, 90); if (from === 0) { f.pos.set(MULAI.x, 120, MULAI.z); f.yaw = MULAI.yaw } else if (from === 1) { f.pos.set(HARBOR.x - 350, 300, HARBOR.z + 1150); f.yaw = -0.25 } else { f.pos.set(q.x, 130, q.z); f.yaw = q.yaw }
    f.speed = R.cruise; this.sayap = 0; this.path = Array.from({ length: 90 }, (_, i) => f.pos.clone().add(new THREE.Vector3(Math.sin(f.yaw) * i * 6, 0, Math.cos(f.yaw) * i * 6))); this.eye()
  }
  private eye() { const a = (this.time / MATA.putar) * 6.283 + 2.2; this.mata.set(HARBOR.x + Math.cos(a) * MATA.geser, HARBOR.z + 260 + Math.sin(a) * MATA.geser * 0.8) }

  rolled() { const n = this.shot; if (!n?.live || n.tti > 3) return; if (this.now) { n.live = false; n.t = 0; this.dodged++; this.next = this.tune.rest; this.on.dodge?.() } }
  fire() {
    if (!this.jaga || this.ammo <= 0 || this.gap > 0) return false; const { f } = this; this.ammo--; this.gap = 0.3; this.side = -this.side
    this.rockets.push({ pos: f.pos.clone().add(v.set(Math.cos(f.yaw) * 6 * this.side, -2, -Math.sin(f.yaw) * 6 * this.side)), dir: this.aim(new THREE.Vector3()), speed: f.speed + 60, t: 0, prey: this.lock >= 1 ? this.prey : null, mine: true }); this.on.launch?.(); return true
  }
  private aim(o: THREE.Vector3) { const { f } = this, yaw = f.yaw - f.sx * 0.42, p = f.pitch - f.sy * 0.2; return o.set(-Math.sin(yaw) * Math.cos(p), Math.sin(p), -Math.cos(yaw) * Math.cos(p)) }

  step(dt: number, inp: Input) {
    const { f } = this; this.t += dt; if (this.flying) this.time += dt; this.eye(); this.kilat = Math.max(0, this.kilat - dt / 0.6); this.safe = Math.max(0, this.safe - dt); this.heavy = Math.max(0, this.heavy - dt)
    if (this.phase === 'terbungkus') { f.speed *= Math.exp(-5 * dt); f.pos.addScaledVector(f.vel, dt * Math.exp(-6 * this.t)); this.world(dt); return }
    this.sayap = sayapDi(f.speed); f.frame.turn = lerp(R.naik, R.rata, this.sayap); f.power = this.heavy ? 0.78 : 1
    f.step(dt, this.steer(inp, dt)); this.blow(dt)
    if ((this.acc += dt) > 0.05) { this.acc -= 0.05; const p = this.path.pop()!; this.path.unshift(p.copy(f.pos)) }
    this.story(dt); this.world(dt); if (!this.flying) return
    this.reloads(dt); this.seek(dt); this.shoot(dt)
  }

  /** kemudi pemain, ditambah dorongan halus yang menjaga ceritanya tetap jalan: naik menembus awan, turun lagi, dan tidak meninggalkan tempat yang dijaga */
  private steer(inp: Input, dt: number): Input {
    const { f } = this; if (!this.flying) return { ...still, y: clamp((f.pos.y - 190) / 160, -0.5, 0.5) }
    let y = inp.y; const naik = this.phase === 'tembus' && this.t > 17, atas = this.phase === 'atas'
    if (naik) y = Math.min(y, -0.45); else if (atas) y = this.t < 9 ? clamp((f.pos.y - AWAN - 105) / 70, -0.6, 0.6) + y * 0.3 : Math.max(y, 0.55); else if (Math.abs(y) < 0.08) y = clamp((f.pos.y - 170) / 220, -0.2, 0.2)
    // atap badai: makin tinggi makin kuat ditekan turun
    const lebih = this.jaga || (this.phase === 'tembus' && !naik) || this.phase === 'jeda' ? Math.max(0, f.pos.y - ATAP) : 0; if (lebih) { y = Math.max(y, Math.min(1, lebih / 40)); f.pos.y -= Math.min(60, lebih * 1.4) * dt }
    const c = this.phase === 'tembus' || atas ? w.set(HARBOR.x, 0, HARBOR.z + 700) : this.goal, dx = f.pos.x - c.x, dz = f.pos.z - c.z, d = Math.hypot(dx, dz), jauh = this.phase === 'tembus' || atas ? 0 : d - (this.phase === 'kereta' ? 1250 : 1500), pulang = wrap(Math.atan2(dx, dz) - f.yaw)
    if (this.phase === 'tembus' || atas) f.yaw += clamp(pulang, -0.6, 0.6) * dt * (0.12 + this.tune.guide * 0.5) * (1 - 0.6 * Math.abs(inp.x)); else if (jauh > 0) { f.yaw += clamp(pulang, -1, 1) * dt * Math.min(1.3, 0.3 + jauh / 380); if (this.phase === 'pelabuhan' && dz < -900 && this.told.has('desa') && this.once('minta')) this.on.minta?.() }
    return { ...inp, y, top: false, burner: inp.burner }
  }

  /** angin berputar mengelilingi mata topan. Makin jauh dari mata makin kencang, dan datang dalam hembusan */
  private blow(dt: number) {
    const { f, tune: T } = this, dx = f.pos.x - this.mata.x, dz = f.pos.z - this.mata.y, d = Math.hypot(dx, dz) || 1, hembus = 0.62 + 0.38 * Math.sin(this.time * 0.75) * Math.sin(this.time * 0.31 + 1); let k = 0
    this.teduh = lerp(this.teduh, this.phase === 'atas' ? 1 : this.phase === 'kereta' ? 0 : 1 - smooth(MATA.r - 90, MATA.r + 160, d), damp(3, dt))
    if (this.phase === 'kereta') { const j = teluk(this.s); k = 0.22 + 0.78 * j * hembus; const q = rel(this.s); this.dir.set(-Math.cos(q.yaw), Math.sin(q.yaw)) } // dari laut ke darat, paling kencang di teluk
    else if (this.phase !== 'atas' && this.flying) { k = (1 - this.teduh) * hembus; this.dir.set(dz / d, -dx / d) }
    this.wind = T.gust * k; this.nyala = lerp(this.nyala, k > 0.42 ? 1 : 0, damp(k > 0.42 ? 5 : 4, dt)); this.push = this.wind * (1 - R.tahan * this.nyala)
    this.ox = lerp(this.ox, this.dir.x * this.push, damp(2.6, dt)); this.oz = lerp(this.oz, this.dir.y * this.push, damp(2.6, dt)); f.pos.x += this.ox * dt; f.pos.z += this.oz * dt
    f.bank += -(this.ox * Math.cos(f.yaw) - this.oz * Math.sin(f.yaw)) * 0.03 * dt
  }

  private to(p: Phase) { this.phase = p; this.t = 0 }
  private story(dt: number) {
    const { f } = this
    if (this.phase === 'tembus') { this.lightning(dt, this.t < 17); if (this.t > 17 && this.once('naik')) this.on.naik?.(); if (f.pos.y > AWAN + 55) { this.to('atas'); this.petir = []; this.on.atas?.() } }
    else if (this.phase === 'atas') { if (this.t > 9 && this.once('turun')) this.on.turun?.(); if (this.t > 9 && f.pos.y < AWAN - 70) { this.to('pelabuhan'); this.checkpoint = 1; this.hp = this.tune.hp; this.on.babak?.(1) } }
    else if (this.phase === 'pelabuhan') {
      const n = Math.min(FERI, Math.floor((this.t - 8) / BERANGKAT)); if (n > this.gone) { this.gone = n; this.on.feri?.(n) }
      this.waves(this.tune.wavesH, i => this.t > 2 + i * BERANGKAT); if (this.t > 8 + BERANGKAT * 2.4 && this.once('desa')) this.on.desa?.()
      if (this.teduh > 0.7 && this.t > 5 && this.once('mata')) this.on.mata?.()
      this.harbor = clamp(this.harbor + this.harm * this.tune.harm * dt, 0, 1); this.harborMax = Math.max(this.harborMax, this.harbor); if (this.harbor >= 1) return this.lose()
      if (this.gone >= FERI) { this.to('jeda'); this.leave(); this.wave = 0; this.due = -1; this.s = KERETA.dari }
    } else if (this.phase === 'jeda') { this.s = KERETA.dari; const q = rel(this.s), d = Math.hypot(f.pos.x - q.x, f.pos.z - q.z); if (this.t > 5 && (d < 520 || this.t > 16)) { this.to('kereta'); this.checkpoint = 2; this.hp = this.tune.hp; this.ammo = MISSILES; this.on.babak?.(2) } }
    else if (this.phase === 'kereta') {
      this.s += KERETA.laju * dt; this.lightning(dt, teluk(this.s + 200) > 0.4); this.waves(this.tune.wavesT, i => this.s > TITIK[i])
      this.train = clamp(this.train + this.harm * this.tune.harm * 0.8 * dt, 0, 1); this.trainMax = Math.max(this.trainMax, this.train); if (this.train >= 1) return this.lose()
      if (this.s > KERETA.sampai - 1150) { this.lembah = Math.min(1, this.lembah + dt / 6); if (this.once('lembah')) this.on.lembah?.() }
      if (this.s >= KERETA.sampai) { this.to('selesai'); this.leave(); if (this.shot) this.shot.live = false; this.on.out?.() }
    }
  }
  private lose() { this.to('gagal'); if (this.shot) this.shot.live = false; this.on.fail?.() }
  private leave() { for (const e of this.foes) if (e.state !== 'jatuh') { e.state = 'pergi'; e.t = 0 } }

  // --- petir
  private lightning(dt: number, on: boolean) {
    const { f, tune: T } = this
    if (on && (this.kilatan -= dt) < 0) { // di depan jet, di tempat ia akan berada kalau tidak membelok
      this.kilatan = T.petir * (0.8 + 0.5 * this.rnd()); const far = f.speed * (SAMBAR.tanda + 0.25), a = f.yaw + (this.rnd() - 0.5) * T.meleset, p = { x: f.pos.x - Math.sin(a) * far + this.ox * SAMBAR.tanda, z: f.pos.z - Math.cos(a) * far + this.oz * SAMBAR.tanda, t: 0, hit: false }; this.petir.push(p); this.on.petir?.(p) }
    for (const p of this.petir) { const lama = p.t; p.t += dt; if (lama < SAMBAR.tanda && p.t >= SAMBAR.tanda) { p.hit = Math.hypot(f.pos.x - p.x, f.pos.z - p.z) < SAMBAR.r; this.on.petir?.(p); if (p.hit) { this.sambar++; this.hurt(); this.on.kena?.() } } }
    this.petir = this.petir.filter(p => p.t < SAMBAR.tanda + 0.7)
  }
  private hurt() { if (this.safe) return; this.hp--; this.hits++; this.safe = 1.5; this.heavy = 1.8; this.on.hit?.(); if (this.hp <= 0) { this.to('terbungkus'); this.on.fail?.() } }

  // --- serangan. Firasat: satu kilatan di sayap, sesaat sebelum mereka muncul
  private waves(list: [number, number][], ready: (i: number) => boolean) {
    if (this.due >= 0) { if (this.time < this.due) return; this.due = -1; this.spawn(this.wave - 1, list[this.wave - 1]); return }
    if (this.wave < list.length && ready(this.wave)) { this.wave++; this.due = this.time + OMEN; this.kilat = 1; this.on.omen?.() }
  }
  private spawn(n: number, [b, k]: [number, number]) {
    const kereta = this.phase === 'kereta', c = this.goal.clone(), a = (ARAH[kereta ? 1 : 0][n] * Math.PI) / 180, R0 = kereta ? 1150 : 1350; if (kereta) { const q = rel(this.s + 700); c.set(q.x, 0, q.z) }
    c.x += Math.sin(a) * R0; c.z -= Math.cos(a) * R0; c.y = 360
    for (let i = 0; i < b + k; i++) { const s = i - (b + k - 1) / 2; this.foes.push({ id: ++this.seq, pos: c.clone().add(v.set(Math.cos(a) * s * 90, (i % 2) * 30, Math.sin(a) * s * 90)), vel: new THREE.Vector3(), yaw: 0, bank: 0, tugas: i < b ? 'bungkus' : 'kejar', state: 'datang', t: 0, phase: this.rnd() * 6.28, side: (i % 2 ? 1 : -1) * (0.45 + 0.55 * this.rnd()), up: this.rnd() * 2 - 1 }) }
    this.on.wave?.(b + k)
  }
  private drive(e: Foe, dt: number) {
    const { f } = this; e.t += dt
    if (e.state === 'jatuh') { e.vel.y -= 46 * dt; e.vel.multiplyScalar(Math.exp(-0.5 * dt)); e.pos.addScaledVector(e.vel, dt); e.bank += 2.4 * dt; const g = Math.max(0, heightAt(e.pos.x, e.pos.z)) - 6; if (e.pos.y < g) { e.pos.y = g; e.vel.set(0, 0, 0) } return }
    const kereta = this.phase === 'kereta', gone = e.state === 'pergi' || !this.flying; let max = 205, ikut = 0
    if (gone) w.copy(e.pos).add(v.set(Math.sin(e.phase) * 300, 260, Math.cos(e.phase) * 300))
    else if (e.tugas === 'bungkus') {
      const c = this.goal.clone(), a = e.phase + this.time * 0.3, q = kereta ? rel(this.s + e.side * 60, e.up * 26) : null; if (q) w.set(q.x, TINGGI_REL + 62 + e.up * 10, q.z); else w.set(c.x + Math.cos(a) * 190, 118 + e.up * 26, c.z + 20 + Math.sin(a) * 110)
      const d = Math.hypot(e.pos.x - w.x, e.pos.z - w.z); if (e.state === 'datang' && d < 120) { e.state = 'kerja'; e.t = 0 } max = e.state === 'kerja' ? 150 : kereta ? 175 : 128
      if (q && e.state === 'kerja') { ikut = 1; v.set(-Math.sin(q.yaw), 0, -Math.cos(q.yaw)).multiplyScalar(KERETA.laju); e.pos.addScaledVector(v, dt) }
    } else {
      const d = e.pos.distanceTo(f.pos); if (e.state === 'datang' && d < 700) { e.state = 'kerja'; e.t = 0 }
      const ahead = smooth(0.1, 0.5, Math.sin(this.time * 0.42 + e.phase)), a = lerp(-(165 + 55 * e.up), 300 + 60 * e.up, ahead), b = e.side * (ahead > 0.3 ? 70 : 105), q = this.path[Math.min(this.path.length - 1, Math.round(Math.max(0, -a) / Math.max(60, f.speed) / 0.05))]; if (a < 0) w.copy(q); else w.copy(f.pos).add(v.set(-Math.sin(f.yaw) * a, 0, -Math.cos(f.yaw) * a)); w.x += Math.cos(f.yaw) * b; w.z -= Math.sin(f.yaw) * b; w.y += 18 + e.up * 20
    }
    v.subVectors(w, e.pos).multiplyScalar(e.state === 'kerja' ? 1.15 : 0.7); if (e.tugas === 'kejar' && e.state === 'kerja') { v.addScaledVector(f.vel, 0.82); max = 236 } if (v.length() > max) v.setLength(max)
    e.vel.lerp(v, damp(1.9, dt)); e.pos.addScaledVector(e.vel, dt); e.pos.y = Math.max(e.pos.y, Math.max(0, heightAt(e.pos.x, e.pos.z)) + 26); void ikut
    const yaw = Math.hypot(e.vel.x, e.vel.z) > 12 ? Math.atan2(-e.vel.x, -e.vel.z) : e.yaw, r = wrap(yaw - e.yaw); e.yaw += r * damp(3.4, dt); e.bank = lerp(e.bank, clamp(r * 1.6, -0.9, 0.9), damp(2.4, dt))
  }
  private kill(e: Foe, by: 'aku' | 'hana') { if (e.state === 'jatuh') return; e.state = 'jatuh'; e.t = 0; if (by === 'aku') this.downed++; if (this.prey === e) { this.prey = null; this.lock = 0 } this.on.down?.(e, by) }
  private world(dt: number) { for (const e of this.foes) this.drive(e, dt); this.foes = this.foes.filter(e => !((e.state === 'pergi' && e.t > 9) || (e.state === 'jatuh' && e.t > 6))); this.fly(dt) }

  // --- misil
  private reloads(dt: number) { this.gap = Math.max(0, this.gap - dt); if (this.ammo < MISSILES && (this.reload += dt / this.tune.reload) >= 1) { this.ammo++; this.reload = 0 } }
  private seek(dt: number) {
    const d = this.aim(new THREE.Vector3()), { f } = this; let best: Foe | null = null, k = this.tune.cone
    if (this.jaga) for (const e of this.foes) { if (e.state === 'jatuh' || e.state === 'pergi') continue; v.subVectors(e.pos, f.pos); const l = v.length(); if (l > 1050 || l < 60) continue; const a = Math.acos(clamp(v.dot(d) / l, -1, 1)) * (e === this.prey ? 0.6 : 1) * (e.tugas === 'bungkus' ? 0.8 : 1); if (a < k) { k = a; best = e } }
    if (best !== this.prey) { this.prey = best; this.lock = 0 } else if (best) this.lock = Math.min(1, this.lock + dt / this.tune.lock)
    // Hana menembak berkala, dan tidak pernah meleset
    if (this.jaga && this.harm && (this.hana += dt) > this.tune.hana) { this.hana = 0; const e = this.foes.find(e => e.tugas === 'bungkus' && e.state === 'kerja'); if (e) this.rockets.push({ pos: e.pos.clone().add(v.set(260, 130, 190)), dir: new THREE.Vector3(-0.75, -0.35, -0.55).normalize(), speed: 260, t: 0, prey: e, mine: false }) }
  }
  private fly(dt: number) {
    for (const m of this.rockets) {
      m.t += dt; m.speed = Math.min(560, m.speed + 460 * dt); if (m.prey && (m.prey.state === 'jatuh' || m.prey.state === 'pergi')) m.prey = null
      if (m.prey) m.dir.lerp(v.copy(m.prey.pos).addScaledVector(m.prey.vel, Math.min(0.5, m.pos.distanceTo(m.prey.pos) / m.speed)).sub(m.pos).normalize(), damp(3.5 + m.t * 8, dt)).normalize()
      const n = Math.ceil((m.speed * dt) / 7); for (let i = 0; i < n && m.t < 5; i++) { m.pos.addScaledVector(m.dir, (m.speed * dt) / n); const e = this.foes.find(e => e.state !== 'jatuh' && e.state !== 'pergi' && e.pos.distanceTo(m.pos) < 17); if (e) { m.t = 9; this.kill(e, m.mine ? 'aku' : 'hana'); break } if (m.pos.y < Math.max(0, heightAt(m.pos.x, m.pos.z))) m.t = 8 }
    }
    this.rockets = this.rockets.filter(m => m.t < 5)
  }

  // --- tembakan mereka, satu per satu
  private shoot(dt: number) {
    const n = this.shot, { f } = this
    if (n) {
      n.t += dt; if (!n.live) { n.pos.addScaledVector(n.vel, dt); if (n.t > 2.2) this.shot = null; return }
      n.pos.addScaledVector(f.vel, dt); const d = n.pos.distanceTo(f.pos), close = n.close * (1 - 0.25 * f.burn); n.tti = d / close
      if (d < close * dt || n.tti < 0.04) { this.shot = null; this.missed++; this.next = this.tune.rest + 1.2; this.hurt(); return }
      n.pos.addScaledVector(v.subVectors(f.pos, n.pos).normalize(), close * dt); n.vel.copy(f.vel).addScaledVector(v, close); return
    }
    const tail = this.foes.filter(e => e.tugas === 'kejar' && e.state === 'kerja'); if (!this.jaga || !tail.length || (this.next -= dt * (0.8 + 0.15 * tail.length)) > 0) return
    const e = tail.find(e => { const l = e.pos.distanceTo(f.pos); return l > 130 && l < 560 }); if (!e) return
    const pos = e.pos.clone(); pos.y -= 4; this.shot = { pos, vel: new THREE.Vector3(), close: pos.distanceTo(f.pos) / this.tune.eta, tti: this.tune.eta, t: 0, live: true }; this.on.fire?.()
  }
}
export const DESA_JAUH = Math.hypot(DESA.x - HARBOR.x, DESA.z - HARBOR.z)

// --- pilot uji
export interface Habit { at: number; spread: number; shake: number; shoot: boolean; /** membelok dari tanda petir */ awas: number; lag: number; plan?: 'tinggi' | 'desa' | 'diam' }
export const HABITS: Record<string, Habit> = {
  rapi: { at: 0.5, spread: 0, shake: 0, shoot: true, awas: 0.2, lag: 0 }, biasa: { at: 0.55, spread: 0.4, shake: 0.15, shoot: true, awas: 0.45, lag: 0.12 }, jempol: { at: 0.6, spread: 0.75, shake: 0.28, shoot: true, awas: 0.7, lag: 0.25 },
  tinggi: { at: 0.55, spread: 0.4, shake: 0.1, shoot: false, awas: 0.45, lag: 0.12, plan: 'tinggi' }, desa: { at: 0.55, spread: 0.4, shake: 0.1, shoot: true, awas: 0.45, lag: 0.12, plan: 'desa' }, diam: { at: -1, spread: 0, shake: 0, shoot: false, awas: 9, lag: 0, plan: 'diam' },
}
export function makePilot(a: Badai, h: Habit, on: { roll: () => void; fire: () => void }, seed = 1) {
  let t = 0, r = seed * 7919, id: unknown = null, when = 0, wait = 0; const late: Input[] = [], rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, p = new THREE.Vector3()
  return (dt: number): Input => {
    t += dt; const { f, shot } = a; if (shot?.live && shot !== id) { id = shot; when = h.at + (rnd() - 0.5) * h.spread } if (shot?.live && h.at > 0 && shot.tti < when && !f.rollWait) on.roll()
    if (h.shoot && a.lock >= 1 && (wait -= dt) < 0) { on.fire(); wait = 1 }
    if (h.plan === 'diam') return { ...still }
    const g = a.goal.clone(), mau = a.foes.filter(e => e.state !== 'jatuh' && e.state !== 'pergi').sort((x, y) => (x.tugas === 'bungkus' ? 0 : 500) + x.pos.distanceTo(f.pos) - (y.tugas === 'bungkus' ? 0 : 500) - y.pos.distanceTo(f.pos))[0]; let burner = false
    if (a.phase === 'tembus' || a.phase === 'atas') p.set(HARBOR.x, a.phase === 'tembus' && a.t < 17 ? 170 : a.phase === 'tembus' ? 700 : 250, HARBOR.z + 500); else if (h.plan === 'tinggi') p.set(g.x + Math.cos(t * 0.3) * 500, 900, g.z + Math.sin(t * 0.3) * 500); else if (h.plan === 'desa' && a.phase === 'pelabuhan' && a.t > 50) p.set(DESA.x, 200, DESA.z)
    else if (mau && h.shoot) { p.copy(mau.pos); const d = p.distanceTo(f.pos); burner = d > 900; if (d < 150) p.set(f.pos.x - Math.sin(f.yaw + 1) * 400, 190, f.pos.z - Math.cos(f.yaw + 1) * 400) } else { const q = a.phase === 'kereta' ? rel(a.s + 220, 120) : null; if (q) p.set(q.x, 130, q.z); else p.set(g.x + Math.cos(t * 0.35) * 420, 170, g.z + 200 + Math.sin(t * 0.35) * 420) }
    let e = wrap(Math.atan2(-(p.x - f.pos.x), -(p.z - f.pos.z)) - f.yaw); const k = (n: number) => h.shake * Math.sin(t * n + seed) * Math.sin(t * n * 0.4 + seed * 2)
    for (const s of a.petir) if (s.t > h.awas && s.t < SAMBAR.tanda) { const dx = s.x - f.pos.x, dz = s.z - f.pos.z, sisi = Math.cos(f.yaw) * dx - Math.sin(f.yaw) * dz, maju = -Math.sin(f.yaw) * dx - Math.cos(f.yaw) * dz; if (maju > -30 && Math.abs(sisi) < 110) e = sisi > 0 ? 0.9 : -0.9 }
    const out = { x: clamp(-e * 2.3 + k(2), -1, 1), y: clamp((f.pos.y - p.y) / 85 + k(1.7), -1, 1), ax: 0, ay: 0, burner: burner && !shot, top: false, cockpit: false }; late.push(out); return h.lag && late.length > h.lag / dt ? late.shift()! : h.lag ? late[0] : late.pop()!
  }
}
