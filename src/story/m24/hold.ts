// Aturan misi 2.4 tanpa DOM: menahan musuh di atas akademi sampai kapal terakhir pergi, saling menutupi dengan Raka, lalu menjauh darinya.
import * as THREE from 'three'
import { TUNING, type Level } from '../../difficulty'
import { ALAP, Flight, clamp, damp, lerp, type Input } from '../../flight'
import { heightAt, rng, smooth } from '../../world'
import { wrap } from '../m11/course'

const FRAME = { ...ALAP, cruise: 128, burner: 205, turn: 0.86, margin: 45, floor: 16, brave: 0.5, ceiling: 520 }
export const MISSILES = 4
/** tempat sandar tiap kapal: menghadap ke laut (selatan) */
export const BERTH: [x: number, z: number][] = [[8440, 7232], [8560, 7232], [8680, 7262]]
/** jalur keluar, sesudah lepas dari dermaga */
const ROUTE = [[0, 330, 0.5], [420, 480, 1], [3450, 520, 1]]
/** pusat pertahanan, dan tempat Raka menahan mereka di akhir */
export const DOCK = new THREE.Vector3(8560, 0, 7200), STAND = new THREE.Vector3(9050, 330, 6900)
/** bangunan yang terbungkus satu per satu, saat serangan ke berapa di babak A dimulai */
export const LOST = { menara: 1, aula: 2, hanggar: 3 }
/** detik untuk membaca petunjuk di awal babak, jeda antarserangan, dan lama percakapan Marsekal */
const READ = 7, REST = 4, TALK = 36, REACH = 250
/** adegan akhir */
export const FILM = { maju: 5.5, putar: 13.5, cahaya: 19, sunyi: 33 }
export const GREET = { from: 1500, wait: 11, rock: 2.4 }

export type State = 'datang' | 'kejar' | 'bungkus' | 'raka' | 'jatuh' | 'mundur'
export interface Foe { id: number; big: boolean; hp: number; pos: THREE.Vector3; vel: THREE.Vector3; yaw: number; bank: number; state: State; t: number; phase: number; side: number; up: number; /** baru kena (0..1) */ sting: number; harm: boolean }
export interface Shot { pos: THREE.Vector3; vel: THREE.Vector3; close: number; tti: number; t: number; live: boolean }
export interface Rocket { pos: THREE.Vector3; dir: THREE.Vector3; speed: number; t: number; prey: Foe | null; mine: boolean }
export interface Ship { pos: THREE.Vector3; yaw: number; wrap: number; lost: boolean; /** detik sejak lepas tali, -1 = masih bersandar */ t: number; gone: boolean }
const v = new THREE.Vector3(), w = new THREE.Vector3(), still: Input = { x: 0, y: 0, ax: 0, ay: 0, burner: false, top: false, cockpit: false }

export class Hold {
  f = new Flight(FRAME)
  phase: 'A' | 'B' | 'C' | 'adegan' | 'terbungkus' | 'habis' | 'selesai' = 'A'
  /** detik di babak ini */ time = 0; t = 0; clock = 0
  hp = 3; /** Raka yang tertangkap, bukan kapal */ caught = false; safe = 0; heavy = 0; hits = 0; missed = 0; dodged = 0; downed = 0; saved = 0
  /** serangan ke berapa (mulai 1), dan yang terburuk dari kedua meter */ wave = 0; worst = 0; private pause = 0
  foes: Foe[] = []; rockets: Rocket[] = []; shot: Shot | null = null; next = 4; ammo = MISSILES; reload = 0; gap = 0; prey: Foe | null = null; lock = 0
  ships: Ship[] = BERTH.map(() => ({ pos: new THREE.Vector3(), yaw: Math.PI, wrap: 0, lost: false, t: -1, gone: false }))
  raka = { pos: new THREE.Vector3(), yaw: 0, pitch: 0, bank: 0, burn: 0.4, nod: 0, /** 0..1 terdesak pengejarnya; penuh = tertangkap */ press: 0, spin: 0 }
  /** ajakan Raka: belok ke kiri supaya pengejarmu masuk ke bidikannya. left = sisa detik, held = lama sudah berbelok */ call = { left: 0, held: 0, wait: 12 }
  /** babak C */ leave = false; far = 0; greet = -1; replied = false; steps = 0; film = 0; back = 0; wall = 0; checkpoint = 0
  /** radio sedang bicara: ditanyakan sebelum pindah ke bagian berikutnya */ busy = () => false
  on: { wave?: (n: number, kind: 'kapal' | 'raka' | 'aku', from: THREE.Vector3) => void; clear?: (n: number) => void; built?: (k: keyof typeof LOST) => void; down?: (f: Foe, by: 'aku' | 'raka') => void; sting?: (f: Foe) => void; fire?: () => void; dodge?: () => void; hit?: () => void; launch?: () => void; stalk?: (first: boolean) => void; freed?: () => void; call?: (first: boolean) => void; covered?: () => void; sail?: (n: number) => void; marshal?: () => void; last?: () => void; empty?: () => void; go?: () => void; turn?: () => void; greet?: () => void; step?: (n: number) => void; reply?: () => void; film?: () => void; fail?: () => void; out?: () => void } = {}
  private told = new Set<string>(); private rnd = rng(5); private seq = 0; private side = 0; private rakaT = 0; private stepT = 0
  constructor(public level: Level) { this.reset() }

  get tune() { return TUNING[this.level].hold }
  get now() { const n = this.shot; return !!n?.live && n.tti <= this.tune.early && n.tti >= this.tune.late }
  /** kapal yang sedang diisi */ get loading() { return this.phase === 'A' ? 0 : this.phase === 'B' && !this.talk ? 1 : 2 }
  /** percakapan Marsekal di akhir babak B */ talk = 0
  /** satu tujuan pada satu waktu: kapal terancam, Raka dikejar, Bayu dikejar, atau tidak ada yang mendesak */
  get task(): 'kapal' | 'raka' | 'aku' | 'tunggu' { return this.phase === 'A' ? 'kapal' : this.phase === 'B' ? (this.talk ? 'tunggu' : this.wave && this.tune.b[this.wave - 1][0] === 'p' && this.busyWave ? 'aku' : 'raka') : 'tunggu' }
  get waves() { return this.phase === 'A' ? this.tune.a.length : this.tune.b.length }
  /** serangan sekarang belum habis */ private get busyWave() { return this.foes.some(e => e.state !== 'jatuh' && e.state !== 'mundur' && (this.phase !== 'A' || e.big)) }
  /** bintang kedua: tidak ada meter yang pernah lewat separuh */ get clean() { return this.worst < 0.5 }
  get tail() { return this.foes.filter(e => e.state === 'kejar').length }
  get stalkers() { return this.foes.filter(e => e.state === 'raka') }
  get fighting() { return this.phase === 'A' || this.phase === 'B' }
  reset(level = this.level, from = 0) {
    this.level = level; const T = this.tune; if (!from) { this.worst = this.hits = this.missed = this.dodged = this.downed = this.saved = this.clock = 0 }
    this.phase = (['A', 'B', 'C'] as const)[from]; this.checkpoint = from; this.time = this.t = this.safe = this.heavy = this.reload = this.gap = this.lock = 0; this.hp = T.hp; this.ammo = MISSILES; this.foes = []; this.rockets = []; this.shot = null; this.next = 4; this.prey = null; this.told.clear(); this.rnd = rng(5 + from); this.rakaT = 0; this.wave = this.talk = 0; this.caught = false; this.pause = READ
    this.call = { left: 0, held: 0, wait: 4 }; this.leave = this.replied = false; this.far = this.film = this.back = this.wall = this.steps = 0; this.greet = -1
    this.ships.forEach((s, i) => { s.wrap = 0; s.lost = false; s.t = i < from ? 60 : from === 2 ? 0 : -1; s.gone = i < from || from === 2; this.sail(s, i, 0) })
    const f = (this.f = new Flight({ ...FRAME })); f.pos.set(8900, 250, 7560); f.yaw = 0.5; Object.assign(this.raka, { press: 0, nod: 0, spin: 0 }); this.wing(0)
  }
  private once(k: string) { if (this.told.has(k)) return false; this.told.add(k); return true }

  rolled() { const n = this.shot; if (!n?.live || n.tti > 3) return; if (this.now) { n.live = false; n.t = 0; this.dodged++; this.next = this.tune.rest; this.on.dodge?.() } }
  /** true = misil keluar */
  fire() {
    if (!this.fighting || this.ammo <= 0 || this.gap > 0) return false
    this.ammo--; this.gap = 0.3; this.side = -this.side || 1; const { f } = this
    this.rockets.push({ pos: f.pos.clone().add(v.set(Math.cos(f.yaw) * 6 * this.side, -2, -Math.sin(f.yaw) * 6 * this.side)), dir: this.aim(new THREE.Vector3()), speed: f.speed + 70, t: 0, prey: this.lock >= 1 ? this.prey : null, mine: true }); this.on.launch?.(); return true
  }
  private aim(o: THREE.Vector3) { const { f } = this, yaw = f.yaw - f.sx * 0.42, p = f.pitch - f.sy * 0.2; return o.set(-Math.sin(yaw) * Math.cos(p), Math.sin(p), -Math.cos(yaw) * Math.cos(p)) }

  step(dt: number, inp: Input) {
    const { f } = this; this.t += dt; this.clock += dt
    if (this.phase === 'terbungkus') { f.speed *= Math.exp(-5 * dt); f.pos.addScaledVector(f.vel, dt * Math.exp(-6 * this.t)); this.world(dt); return }
    this.safe = Math.max(0, this.safe - dt); this.heavy = Math.max(0, this.heavy - dt); f.power = this.heavy ? 0.74 : 1
    const free = this.fighting || this.phase === 'C'
    f.step(dt, free ? inp : { ...still, x: clamp(wrap(f.yaw + Math.PI / 2) * 1.4, -0.6, 0.6), y: clamp((f.pos.y - 260) / 160, -0.4, 0.4) })
    if (this.phase === 'habis' || this.phase === 'selesai') { this.world(dt); return }
    this.time += dt; this.fence(dt); this.world(dt)
    if (this.phase === 'adegan') { this.film += dt; if (this.film >= FILM.sunyi) this.skip(); return }
    if (this.fighting) { this.attacks(dt); this.arm(dt); this.shoot(dt); this.cover(dt); this.meters(dt) } else this.farewell(dt)
  }

  /** batas daerah: jet dibelokkan pelan-pelan kembali. Di babak C batasnya jauh sekali: petanya menyambung, tetapi akademinya hanya satu */
  private fence(dt: number) {
    const { f } = this; let ax = 0, az = 0, k = 0
    if (this.fighting) { const dx = f.pos.x - 8900, dz = f.pos.z - 7000, d = Math.hypot(dx, dz) - 2300; if (d > 0) { ax = -dx; az = -dz; k = 0.3 + d / 500 } }
    else if (Math.hypot(f.pos.x - STAND.x, f.pos.z - STAND.z) > 8000) { ax = STAND.x - f.pos.x; az = STAND.z - f.pos.z; k = 0.8 }
    if (k) f.yaw += clamp(wrap(Math.atan2(-ax, -az) - f.yaw), -1, 1) * dt * Math.min(1.2, k)
  }

  // --- urutan babak: serangan berikutnya baru datang sesudah yang sekarang habis
  private attacks(dt: number) {
    if (this.talk) {
      this.talk += dt; if (this.talk > TALK && !this.busy()) {
        this.checkpoint = 2; this.phase = 'C'; this.time = this.talk = 0; this.depart(2, true); if (this.shot) this.shot.live = false; this.call.left = 0
        for (const e of this.foes) if (e.state !== 'jatuh') { e.state = 'mundur'; e.t = 0 } this.on.last?.()
      }
      return
    }
    if (this.busyWave) { this.pause = REST; return }
    if (this.wave && this.pause === REST) { for (const e of this.foes) if (e.state !== 'jatuh') { e.state = 'mundur'; e.t = 0 } this.on.clear?.(this.wave) } // yang dihitung hanya yang mengancam kapal; pengejar kecil ikut mundur
    if ((this.pause -= dt) > 0) return
    if (this.wave < this.waves) { const n = this.wave++; if (this.phase === 'A') { const [big, small] = this.tune.a[n]; this.spawn(big, small, 0); for (const k of Object.keys(LOST) as (keyof typeof LOST)[]) if (LOST[k] === this.wave) this.on.built?.(k) } else { const [who, count] = this.tune.b[n]; this.call.wait = 3.5; if (who === 'r') this.spawn(0, 0, count); else this.spawn(0, count, 0) } this.pause = REST; return }
    if (this.phase === 'A') { this.depart(0); this.checkpoint = 1; this.hp = Math.min(this.tune.hp, this.hp + 2); this.phase = 'B'; this.time = this.wave = 0; this.pause = READ; return }
    this.depart(1); this.talk = 0.01; this.raka.press = 0; this.on.marshal?.()
  }
  private depart(n: number, quiet = false) { const s = this.ships[n]; s.t = 0; s.gone = true; s.wrap = Math.min(s.wrap, 0.4); if (!quiet) this.on.sail?.(n) }
  /** kapal membeku bertahap dan pulih kalau penyebabnya sudah jatuh; begitu juga keadaan Raka */
  private meters(dt: number) {
    const s = this.ships[0], r = this.raka, T = this.tune
    if (this.phase === 'A') { const n = this.foes.filter(e => e.harm).length; s.wrap = clamp(s.wrap + (n ? n * T.harm : -T.mend) * dt, 0, 1); this.worst = Math.max(this.worst, s.wrap); if (s.wrap >= 1) { s.lost = true; this.lose() } }
    else if (!this.talk) { r.press = clamp(r.press + (this.stalkers.some(e => e.t > 3) ? 1 / T.cover : -0.07) * dt, 0, 1); this.worst = Math.max(this.worst, r.press); if (r.press >= 1) { this.caught = true; this.lose() } }
  }
  private lose() { this.phase = 'habis'; this.t = 0; if (this.shot) this.shot.live = false; this.on.fail?.() }

  // --- kapal evakuasi
  private sail(s: Ship, i: number, dt: number) {
    const [x, z] = BERTH[i]; if (s.t < 0) { s.pos.set(x, 0, z); s.yaw = Math.PI; return }
    s.t += dt; let left = 0; const T = s.t; left = T < 8 ? (T * T) * 0.9 : 57.6 + (T - 8) * 17 // pelan lepas dari dermaga, lalu melaju
    let px = x, pz = z; for (const [dx, dz] of ROUTE) { const nx = dx ? 8500 + dx : x, nz = 7232 + dz, l = Math.hypot(nx - px, nz - pz), k = Math.min(1, left / l); s.pos.set(px + (nx - px) * k, 0, pz + (nz - pz) * k); const yaw = Math.atan2(-(nx - px), -(nz - pz)); s.yaw = dt ? s.yaw + wrap(yaw - s.yaw) * damp(0.35, dt) : yaw; left -= l; px = nx; pz = nz; if (left <= 0) break }
  }

  // --- mereka
  private spawn(big: number, small: number, raka: number) {
    const a = [0.5, 2.4, -0.9, 1.5, -2.2][(this.wave + (this.phase === 'B' ? 2 : 0)) % 5], { f } = this, c = small && !big ? new THREE.Vector3(f.pos.x + Math.sin(f.yaw) * 900, f.pos.y + 90, f.pos.z + Math.cos(f.yaw) * 900) : new THREE.Vector3(DOCK.x + Math.sin(a) * 1500, 300, DOCK.z - Math.cos(a) * 1500)
    const add = (big: boolean, i: number, n: number, state: State) => this.foes.push({ id: ++this.seq, big, hp: big ? this.tune.tough : 1, pos: c.clone().add(v.set((i - (n - 1) / 2) * 120, (i % 2) * 40 + (big ? 0 : 60), (i % 3) * 80)), vel: new THREE.Vector3(), yaw: 0, bank: 0, state, t: 0, phase: this.rnd() * 6.28, side: (i % 2 ? 1 : -1) * (0.45 + 0.55 * this.rnd()), up: this.rnd() * 2 - 1, sting: 0, harm: false })
    for (let i = 0; i < big; i++) add(true, i, big, 'bungkus'); for (let i = 0; i < small; i++) add(false, i, small, 'datang')
    if (raka) { c.copy(this.raka.pos).add(v.set(Math.sin(this.raka.yaw) * 420, 90, Math.cos(this.raka.yaw) * 420)); for (let i = 0; i < raka; i++) add(false, i, raka, 'raka'); this.on.stalk?.(this.once('raka1')) }
    this.on.wave?.(this.wave, big ? 'kapal' : raka ? 'raka' : 'aku', c)
  }
  private drive(e: Foe, dt: number, i: number) {
    const { f } = this; e.t += dt; e.harm = false; e.sting = Math.max(0, e.sting - dt * 2)
    if (e.state === 'jatuh') { e.vel.y -= 46 * dt; e.vel.multiplyScalar(Math.exp(-0.5 * dt)); e.pos.addScaledVector(e.vel, dt); e.bank += 2.4 * dt; const g = heightAt(e.pos.x, e.pos.z) + 3; if (e.pos.y < g) { e.pos.y = Math.max(-4, g); e.vel.set(0, 0, 0) } return }
    const d = e.pos.distanceTo(f.pos), ship = this.ships[this.loading]; let max = 230, rate = 1.9
    if (e.state === 'mundur' || !this.fighting) { const a = (i / Math.max(1, this.foes.length)) * 2.4 - 1.2; w.set(STAND.x - 520 * Math.cos(a) - 200, 430 + (i % 3) * 40, STAND.z - 520 * Math.sin(a)); max = 170; v.subVectors(w, e.pos).multiplyScalar(0.7) }
    else if (e.state === 'bungkus') { const a = e.phase + this.time * 0.25; w.set(ship.pos.x + Math.cos(a) * 110, 96 + e.up * 14, ship.pos.z + Math.sin(a) * 110); max = Math.hypot(w.x - e.pos.x, w.z - e.pos.z) > 420 ? this.tune.crawl : 48; v.subVectors(w, e.pos).multiplyScalar(0.8); rate = 1.1 }
    else if (e.state === 'raka') { const r = this.raka; w.copy(r.pos).add(v.set(Math.sin(r.yaw) * 125 + Math.cos(r.yaw) * e.side * 55, 14 + e.up * 12, Math.cos(r.yaw) * 125 - Math.sin(r.yaw) * e.side * 55)); v.subVectors(w, e.pos).multiplyScalar(1.2).addScaledVector(this.rakaV, 0.8); max = 235 }
    else {
      if (e.state === 'datang' && d < 720) { e.state = 'kejar'; e.t = 0 }
      const turn = Math.sin(this.clock * 0.42 + e.phase), ahead = smooth(0.15, 0.45, turn), a = lerp(-(170 + 50 * e.up), 300 + 60 * e.up, ahead), b = e.side * (ahead > 0.3 ? 70 : 105)
      if (e.state === 'datang') w.copy(f.pos); else w.copy(f.pos).add(v.set(-Math.sin(f.yaw) * a + Math.cos(f.yaw) * b, 18 + e.up * 20, -Math.cos(f.yaw) * a - Math.sin(f.yaw) * b))
      v.subVectors(w, e.pos).multiplyScalar(1.15); if (e.state === 'kejar') v.addScaledVector(f.vel, 0.82)
    }
    if (v.length() > max) v.setLength(max); e.vel.lerp(v, damp(rate, dt)); e.pos.addScaledVector(e.vel, dt); e.pos.y = Math.max(e.pos.y, heightAt(e.pos.x, e.pos.z) + 24, 30)
    const r = wrap((Math.hypot(e.vel.x, e.vel.z) > 9 ? Math.atan2(-e.vel.x, -e.vel.z) : e.yaw) - e.yaw); e.yaw += r * damp(e.big ? 1.4 : 3.4, dt); e.bank = lerp(e.bank, clamp(r * 1.6, -0.9, 0.9), damp(2.4, dt))
    if (e.state === 'bungkus' && this.phase === 'A') e.harm = Math.hypot(e.pos.x - ship.pos.x, e.pos.z - ship.pos.z) < REACH
  }
  private strike(e: Foe, by: 'aku' | 'raka') {
    if (e.state === 'jatuh') return; if (--e.hp > 0) { e.sting = 1; this.on.sting?.(e); return }
    const was = e.state; e.state = 'jatuh'; e.t = 0; if (by === 'aku') this.downed++; if (this.prey === e) { this.prey = null; this.lock = 0 } this.on.down?.(e, by)
    if (was === 'raka' && !this.stalkers.length) { this.saved++; this.on.freed?.() }
  }

  // --- misil
  private arm(dt: number) {
    this.gap = Math.max(0, this.gap - dt); if (this.ammo < MISSILES && (this.reload += dt / this.tune.reload) >= 1) { this.ammo++; this.reload = 0 }
    const d = this.aim(new THREE.Vector3()), { f } = this; let best: Foe | null = null, k = this.tune.cone
    for (const e of this.foes) { if (e.state === 'jatuh' || e.state === 'mundur') continue; v.subVectors(e.pos, f.pos); const l = v.length(); if (l > 1150 || l < 60) continue; const a = Math.acos(clamp(v.dot(d) / l, -1, 1)) * (e === this.prey ? 0.6 : 1) * (e.state === 'datang' || e.state === 'kejar' ? 1 : 0.7); if (a < k) { k = a; best = e } }
    if (best !== this.prey) { this.prey = best; this.lock = 0 } else if (best) this.lock = Math.min(1, this.lock + dt / this.tune.lock)
    // Raka membantu berkala, kecuali sedang dikejar atau baru kena
    if (this.phase === 'A' && (this.rakaT += dt) > this.tune.help) { const e = this.foes.filter(e => e.state === 'bungkus' && e.pos.distanceTo(this.raka.pos) < 1100).sort((a, b) => a.pos.distanceTo(DOCK) - b.pos.distanceTo(DOCK))[0]; if (e) { this.rakaT = 0; this.shootFrom(e) } }
  }
  private shootFrom(e: Foe) { this.rockets.push({ pos: this.raka.pos.clone(), dir: v.subVectors(e.pos, this.raka.pos).normalize().clone(), speed: 230, t: 0, prey: e, mine: false }) }
  private fly(dt: number) {
    for (const m of this.rockets) {
      m.t += dt; m.speed = Math.min(580, m.speed + 480 * dt); if (m.prey?.state === 'jatuh') m.prey = null
      if (m.prey) m.dir.lerp(v.copy(m.prey.pos).addScaledVector(m.prey.vel, Math.min(0.5, m.pos.distanceTo(m.prey.pos) / m.speed)).sub(m.pos).normalize(), damp(3.5 + m.t * 8, dt)).normalize()
      const n = Math.ceil((m.speed * dt) / 7); for (let i = 0; i < n && m.t < 5; i++) { m.pos.addScaledVector(m.dir, (m.speed * dt) / n); const e = this.foes.find(e => e.state !== 'jatuh' && e.pos.distanceTo(m.pos) < (e.big ? 30 : 18)); if (e) { m.t = 9; this.strike(e, m.mine ? 'aku' : 'raka'); break } if (m.pos.y < Math.max(0, heightAt(m.pos.x, m.pos.z))) m.t = 8 }
    }
    this.rockets = this.rockets.filter(m => m.t < 5)
  }

  // --- tembakan mereka, satu per satu
  private shoot(dt: number) {
    const n = this.shot, { f } = this
    if (n) {
      n.t += dt
      if (n.live) {
        n.pos.addScaledVector(f.vel, dt) // ikut maju bersama jet dulu, baru diukur: kalau terbalik, tembakannya bisa menempel di belakang jet selamanya
        const d = n.pos.distanceTo(f.pos), close = n.close * (1 - 0.25 * f.burn); n.tti = d / close
        if (d < close * dt || n.tti < 0.04) { this.shot = null; this.missed++; this.next = this.tune.rest + 1.2; if (this.safe) return; this.hp--; this.hits++; this.safe = 1.5; this.heavy = 2.2; this.on.hit?.(); if (this.hp <= 0) { this.phase = 'terbungkus'; this.t = 0; this.on.fail?.() } return }
        n.pos.addScaledVector(v.subVectors(f.pos, n.pos).normalize(), close * dt); n.vel.copy(f.vel).addScaledVector(v, close)
      } else { n.pos.addScaledVector(n.vel, dt); if (n.t > 2.6) this.shot = null }
      return
    }
    const tail = this.foes.filter(e => e.state === 'kejar'); if (!tail.length || this.call.left > 0 || (this.next -= dt * (0.8 + 0.12 * tail.length)) > 0) return
    const e = tail.find(e => { v.subVectors(e.pos, f.pos); const l = v.length(); return l > 130 && l < 560 && (-Math.sin(f.yaw) * v.x - Math.cos(f.yaw) * v.z) / l < 0.1 }); if (!e) return
    const pos = e.pos.clone(); pos.y -= 4; this.shot = { pos, vel: new THREE.Vector3(), close: pos.distanceTo(f.pos) / this.tune.eta, tti: this.tune.eta, t: 0, live: true }; this.on.fire?.()
  }

  // --- giliran Raka menutupi Bayu: belok kiri tegas, dan ia menembak dua pengejar terdekat. Ajakannya berulang sampai berhasil
  private cover(dt: number) {
    if (this.phase !== 'B') return
    const c = this.call, { f } = this, near = this.foes.filter(e => e.state === 'kejar')
    if (c.left > 0) {
      c.left -= dt; if (f.turn < -0.4) c.held += dt; if (c.held > 0.7) { c.left = 0; c.wait = 6; near.sort((a, b) => a.pos.distanceTo(f.pos) - b.pos.distanceTo(f.pos)).slice(0, 2).forEach(e => { this.rockets.push({ pos: e.pos.clone().add(v.set(Math.sin(f.yaw) * 260, 60, Math.cos(f.yaw) * 260)), dir: new THREE.Vector3(-Math.sin(f.yaw), 0, -Math.cos(f.yaw)), speed: 330, t: 0, prey: e, mine: false }) }); this.on.covered?.() }
      else if (c.left <= 0) { c.left = 0; c.wait = 3 }
    } else if (near.length && !this.shot && (c.wait -= dt) <= 0) { c.left = 6.5; c.held = 0; this.on.call?.(this.once('kiri')) }
  }

  // --- babak C: pergi, sejauh mungkin dari Raka
  private farewell(dt: number) {
    const { f } = this, d = Math.hypot(f.pos.x - STAND.x, f.pos.z - STAND.z), toward = (-Math.sin(f.yaw) * (STAND.x - f.pos.x) - Math.cos(f.yaw) * (STAND.z - f.pos.z)) / (d || 1); this.far = Math.max(this.far, d)
    if (this.time > 7 && this.once('habis')) this.on.empty?.()
    if (!this.leave && this.time > 14 && !this.busy()) { this.leave = true; this.on.go?.() }
    // berbalik ke Raka: kapal-kapal menutup jalan tanpa menembak, dan jet terdorong menjauh
    const line = clamp(520 + Math.max(0, this.time - 14) * 34, 520, 1500), near = d < line + 260 && toward > 0.25 && this.time > 14
    this.wall = lerp(this.wall, near ? 1 : 0, damp(near ? 2 : 0.8, dt)); if (near) { this.back += dt; if (this.back > 0.8 && this.once('balik')) this.on.turn?.() } else this.back = 0
    if (this.time > 14 && d < line) { const a = Math.atan2(-(f.pos.x - STAND.x), -(f.pos.z - STAND.z)); f.yaw += clamp(wrap(a - f.yaw), -1, 1) * dt * 1.5; if (d < line - 140) { const k = Math.min(60, line - 140 - d) * dt; f.pos.x += ((f.pos.x - STAND.x) / d) * k; f.pos.z += ((f.pos.z - STAND.z) / d) * k } }
    if (this.greet < 0) { if (this.leave && d > GREET.from && (toward < 0.2 || d > 6000) && !this.busy()) { this.greet = 0; this.steps = 0; this.on.greet?.() } return }
    this.greet += dt; this.stepT += dt; const q = this.greet % 4.6; this.raka.nod = q > 0.4 && q < 0.4 + GREET.rock ? Math.sin(((q - 0.4) / (GREET.rock / 3)) * Math.PI) * 0.9 : 0
    if (!this.replied) { if (this.steps && this.stepT > 1.6) this.steps = 0; const want = this.steps % 2 ? 1 : -1; if (this.greet > 1 && f.turn * want > this.tune.wag) { this.steps++; this.stepT = 0; this.on.step?.(this.steps); if (this.steps >= 3) { this.replied = true; this.greet = GREET.wait - 3.4; this.on.reply?.() } } }
    if (this.greet >= GREET.wait && !this.busy()) { this.phase = 'adegan'; this.film = 0; this.raka.nod = 0; this.on.film?.() }
  }
  skip() { if (this.phase !== 'adegan') return; this.phase = 'selesai'; this.t = 0; this.on.out?.() }

  // --- yang selalu berjalan
  private world(dt: number) {
    this.ships.forEach((s, i) => this.sail(s, i, dt)); this.foes.forEach((e, i) => this.drive(e, dt, i)); this.foes = this.foes.filter(e => !(e.state === 'jatuh' && e.t > 7) && !(e.state === 'mundur' && e.t > 14 && this.fighting)); this.fly(dt); this.wing(dt)
  }
  private rakaV = new THREE.Vector3()
  private wing(dt: number) {
    const r = this.raka, T = this.clock; r.burn = 0.4; r.spin = 0
    if (this.phase === 'adegan' || this.phase === 'selesai') {
      // lurus ke tengah barisan, lalu berputar-putar sambil menulis garis putih, dan akhirnya diam di dalam cahaya
      const t = this.film, a = Math.max(0, t - FILM.maju), k = smooth(0, FILM.maju, t); r.burn = t < FILM.putar ? 1 : 0.2
      if (t < FILM.maju) w.set(lerp(STAND.x + 330, STAND.x - 120, k * k), STAND.y + 10 * k, STAND.z); else { const q = Math.min(a, FILM.putar - FILM.maju + 1.4 * (1 - Math.exp(-Math.max(0, t - FILM.putar) / 1.4))) * 1.45; w.set(STAND.x - 120 - Math.sin(q) * 105, STAND.y + 10 + (1 - Math.cos(q * 0.5)) * 42, STAND.z + (1 - Math.cos(q)) * 92 - 60 * Math.sin(q * 0.5)); r.spin = q * 1.2 }
    } else if (this.phase === 'C') { const k = this.greet >= 0 ? 1 : 0, a = T * 0.4; w.set(STAND.x + 330 + (1 - k) * Math.cos(a) * 170, STAND.y, STAND.z + (1 - k) * Math.sin(a) * 170) }
    else { const a = T * 0.25, q = 440; w.set(8620 + Math.cos(a) * q, 240 + 30 * Math.sin(T * 0.7), 7130 + Math.sin(a) * q * 0.8) }
    if (!dt || r.pos.distanceTo(w) > 1600) { r.pos.copy(w); r.yaw = Math.PI / 2; r.pitch = r.bank = 0; this.rakaV.set(0, 0, 0); return }
    v.copy(r.pos); r.pos.lerp(w, damp(this.phase === 'adegan' ? 5 : 1.6, dt)); this.rakaV.subVectors(r.pos, v).divideScalar(dt); const h = Math.hypot(this.rakaV.x, this.rakaV.z), face = this.phase === 'C' && this.greet >= 0
    const e = wrap((face ? Math.PI / 2 : h > 14 ? Math.atan2(-this.rakaV.x, -this.rakaV.z) : r.yaw) - r.yaw); r.yaw += e * damp(face ? 1.5 : 4, dt); r.bank = lerp(r.bank, clamp(e * 3, -1, 1), damp(3, dt)); r.pitch = lerp(r.pitch, face ? 0 : clamp(this.rakaV.y / (h + 20), -0.5, 0.5), damp(3, dt))
  }
}
