// Aturan misi 2.2 tanpa DOM: mengawal tiga pesawat angkut menyeberangi kaldera. Bisa diterbangkan pilot uji di Node.
// Satu aturan yang tidak pernah ditulis di layar: mereka selalu mengejar Bayu. Yang membahayakan pengungsi adalah tempat Bayu berada.
import * as THREE from 'three'
import { TUNING, type Level } from '../../difficulty'
import { ALAP, Flight, clamp, damp, lerp, type Input } from '../../flight'
import { heightAt, rng } from '../../world'
import { wrap } from '../m11/course'
import { CRATER, LANE, LONG, RIM, STEAM } from './caldera'

const FRAME = { ...ALAP, cruise: 126, burner: 205, turn: 0.84, margin: 40, floor: 14, brave: 0.5, ceiling: 470 }
/** laju pesawat angkut (m/detik) */
export const CRAWL = 47
/** titik mulai tiap gelombang, dalam bagian perjalanan */
export const WAVES = [0.045, 0.25, 0.48, 0.72]
/** arah datangnya (derajat dari utara, searah jarum jam) */
const FROM = [-70, 60, -115, 25]
/** jarak mereka masih merasakan Bayu, jarak mulai mengejar lagi, jarak pesawat angkut ikut terbungkus */
const LOSE = 1750, FEEL = 1450, NEAR = 270
export const MISSILES = 4

export interface Foe { id: number; pos: THREE.Vector3; vel: THREE.Vector3; yaw: number; bank: number; /** datang = baru masuk, kejar, cari = kehilangan Bayu dan kembali ke rombongan, pergi = terkecoh uap, jatuh */ state: 'datang' | 'kejar' | 'cari' | 'pergi' | 'jatuh'; t: number; phase: number; side: number; up: number; /** sedang membuat pesawat angkut terbungkus */ harm: boolean }
export interface Shot { pos: THREE.Vector3; vel: THREE.Vector3; close: number; tti: number; t: number; live: boolean }
export interface Rocket { pos: THREE.Vector3; dir: THREE.Vector3; speed: number; t: number; prey: Foe | null; mine: boolean }
export interface Mate { who: 'raka' | 'togar'; pos: THREE.Vector3; yaw: number; pitch: number; bank: number }
export interface Hauler { pos: THREE.Vector3; yaw: number; /** 0..1 terbungkus */ wrap: number; lost: boolean; t: number; roll: number }
interface Snap { s: number; wrap: number[]; wave: number; lured: number }
const v = new THREE.Vector3(), w = new THREE.Vector3(), still: Input = { x: 0, y: 0, ax: 0, ay: 0, burner: false, top: false, cockpit: false }

export class Airlift {
  f = new Flight(FRAME)
  phase: 'terbang' | 'terbungkus' | 'habis' | 'selesai' = 'terbang'
  time = 0; t = 0; /** jauhnya rombongan (m) */ s = 0; wave = 0
  hp = 3; safe = 0; heavy = 0; hits = 0; missed = 0; dodged = 0; downed = 0
  /** terbanyak yang terkecoh sekaligus */ lured = 0; private lurk: number[] = []
  foes: Foe[] = []; shot: Shot | null = null; next = 3; calm = 0
  rockets: Rocket[] = []; ammo = MISSILES; reload = 0; gap = 0
  prey: Foe | null = null; lock = 0
  haulers: Hauler[] = [0, 1, 2].map(() => ({ pos: new THREE.Vector3(), yaw: 0, wrap: 0, lost: false, t: 0, roll: 0 }))
  mates: Mate[] = (['raka', 'togar'] as const).map(who => ({ who, pos: new THREE.Vector3(), yaw: 0, pitch: 0, bank: 0 }))
  on: { wave?: (n: number, count: number, from: THREE.Vector3) => void; first?: () => void; down?: (f: Foe, by: 'aku' | 'togar') => void; lure?: (n: number) => void; fire?: (s: Shot) => void; dodge?: (s: Shot) => void; bad?: () => void; hit?: () => void; stray?: (h: Hauler) => void; lost?: (n: number) => void; launch?: () => void; far?: () => void; follow?: () => void; crater?: () => void; fail?: () => void; out?: () => void } = {}
  /** detik dikejar tanpa putus: makin lama makin rapat tembakannya */ private chase = 0; private seq = 0; private rnd = rng(3); private snap: Snap = { s: 0, wrap: [0, 0, 0], wave: 0, lured: 0 }; private told = new Set<string>(); private side = 0; private togar = -1; private due: { at: number; n: number } | null = null; private path: THREE.Vector3[] = []; private acc = 0
  constructor(public level: Level) { this.reset() }

  get tune() { return TUNING[this.level].haul }
  get now() { const n = this.shot; return !!n?.live && n.tti <= this.tune.early && n.tti >= this.tune.late }
  get lost() { return this.haulers.filter(h => h.lost).length }
  get checkpoint() { return this.snap.wave }
  /** yang sedang mengejar */ get tail() { return this.foes.filter(f => f.state === 'kejar').length }
  /** pusat rombongan yang masih terbang */
  get convoy() { v.set(0, 0, 0); let n = 0; for (const h of this.haulers) if (!h.lost) { v.add(h.pos); n++ } return v.divideScalar(n || 1) }
  /** uap kawah: menyembur berkala. k = 0..1 kuatnya, soon = gemuruh sebelum menyembur */
  get steam() { const { on, off } = this.tune.steam, c = this.time % (on + off), k = clamp(Math.min((c - off) / 0.8, (on + off - c) / 0.8), 0, 1); return { k, soon: c > off - 1.6 && c < off + 0.2 } }

  reset(level = this.level, again = false) {
    this.level = level; if (!again) { this.snap = { s: 0, wrap: [0, 0, 0], wave: 0, lured: 0 }; this.time = this.hits = this.missed = this.dodged = this.downed = 0; this.told.clear(); this.rnd = rng(3) }
    const k = this.snap; this.phase = 'terbang'; this.t = this.safe = this.heavy = this.calm = this.reload = this.gap = this.lock = 0; this.hp = this.tune.hp; this.ammo = MISSILES; this.s = k.s; this.wave = k.wave; this.lured = k.lured; this.lurk = []; this.foes = []; this.shot = null; this.next = 3; this.rockets = []; this.prey = null; this.togar = -1; this.due = null; this.side = this.chase = 0
    this.haulers.forEach((h, i) => { h.wrap = k.wrap[i]; h.lost = h.wrap >= 1; h.t = h.lost ? 99 : 0; h.roll = 0; this.haul(h, i, 0) })
    const f = (this.f = new Flight(FRAME)); f.pos.set(LANE.x - 150, LANE.y + 40, LANE.from - this.s + 330); f.yaw = 0; this.path = Array.from({ length: 90 }, (_, i) => f.pos.clone().add(new THREE.Vector3(0, 0, i * 6)))
    for (const m of this.mates) this.wing(m, 0)
  }

  rolled() {
    const n = this.shot; if (!n?.live || n.tti > 3) return
    if (this.now) { n.live = false; n.t = 0; this.dodged++; this.calm = 2.6; this.next = this.tune.rest; this.on.dodge?.(n) } else this.on.bad?.()
  }
  /** true = misil keluar */
  fire() {
    if (this.phase !== 'terbang' || this.ammo <= 0 || this.gap > 0) return false
    this.ammo--; this.gap = 0.3; this.side = -this.side || 1; const { f } = this, d = this.aim(new THREE.Vector3())
    this.rockets.push({ pos: f.pos.clone().add(v.set(Math.cos(f.yaw) * 6 * this.side, -2, -Math.sin(f.yaw) * 6 * this.side)), dir: d, speed: f.speed + 60, t: 0, prey: this.lock >= 1 ? this.prey : null, mine: true }); this.on.launch?.(); return true
  }
  private aim(o: THREE.Vector3) { const { f } = this, yaw = f.yaw - f.sx * 0.42, p = f.pitch - f.sy * 0.2; return o.set(-Math.sin(yaw) * Math.cos(p), Math.sin(p), -Math.cos(yaw) * Math.cos(p)) }

  step(dt: number, inp: Input) {
    const { f } = this; this.t += dt
    if (this.phase === 'terbungkus') { f.speed *= Math.exp(-5 * dt); f.pos.addScaledVector(f.vel, dt * Math.exp(-6 * this.t)); this.world(dt); return }
    this.time += dt; this.safe = Math.max(0, this.safe - dt); this.heavy = Math.max(0, this.heavy - dt); this.calm = Math.max(0, this.calm - dt); f.power = this.heavy ? 0.72 : 1
    f.step(dt, this.phase === 'terbang' ? inp : { ...still, y: clamp((f.pos.y - 330) / 200, -0.4, 0.4) })
    if ((this.acc += dt) > 0.05) { this.acc -= 0.05; const p = this.path.pop()!; this.path.unshift(p.copy(f.pos)) }
    // keluar dari kaldera: dibelokkan pelan-pelan kembali
    const dx = f.pos.x - RIM.x, dz = f.pos.z - RIM.z, out = Math.hypot(dx, dz) - RIM.r - 150; if (out > 0) f.yaw += clamp(wrap(Math.atan2(dx, dz) - f.yaw), -1, 1) * dt * Math.min(1.2, 0.3 + out / 400)
    // arus udara di sekitar pesawat angkut mendorong jet menjauh, jadi tidak pernah menembusnya
    for (const h of this.haulers) { v.subVectors(f.pos, h.pos); const l = Math.hypot(v.x / 1.25, v.y * 1.5, v.z / 1.2); if (l < 40) { if (Math.abs(v.y) < 4) v.y = 4; f.pos.addScaledVector(v.set(v.x * 0.4, v.y, v.z * 0.2).normalize(), Math.min(1, (40 - l) / 14) * 95 * dt) } }
    this.world(dt); if (this.phase !== 'terbang') return
    if (this.wave < WAVES.length && this.s >= WAVES[this.wave] * LONG && !this.due) {
      // titik ulang: keadaan rombongan saat gelombang ini datang
      this.snap = { s: this.s, wrap: this.haulers.map(h => (h.lost ? 1 : Math.min(0.5, h.wrap))), wave: this.wave, lured: this.lured }; const n = this.tune.waves[this.wave]; this.due = { at: this.time + 2.6, n: this.wave }; this.on.wave?.(this.wave, n, this.gate(this.wave, new THREE.Vector3())); this.wave++
    }
    if (this.due && this.time >= this.due.at) { this.spawn(this.due.n); this.due = null }
    this.reloads(dt); this.seek(dt); this.shoot(dt); this.stories()
    if (this.s >= LONG) { this.phase = 'selesai'; this.t = 0; if (this.shot) this.shot.live = false; for (const e of this.foes) if (e.state !== 'jatuh') { e.state = 'pergi'; e.t = 0 } this.on.out?.() }
  }
  /** yang tetap berjalan walaupun pemain sudah terbungkus */
  private world(dt: number) {
    if (this.phase !== 'habis') this.s = Math.min(LONG + 900, this.s + CRAWL * dt)
    this.haulers.forEach((h, i) => this.haul(h, i, dt)); for (const m of this.mates) this.wing(m, dt); for (const e of this.foes) this.drive(e, dt)
    this.foes = this.foes.filter(e => !((e.state === 'pergi' && e.t > 9) || (e.state === 'jatuh' && e.t > 7))); this.fly(dt)
  }

  // --- pesawat angkut
  private haul(h: Hauler, i: number, dt: number) {
    const x = LANE.x + [0, -95, 95][i], z = LANE.from - this.s + [0, 130, 260][i]
    if (h.lost) { h.t += dt; const g = heightAt(h.pos.x, h.pos.z) + 13; if (dt) { h.pos.z -= CRAWL * dt * Math.exp(-h.t * 0.35); h.pos.y += (g - h.pos.y) * damp(0.55, dt); h.roll = lerp(h.roll, 0.16, damp(0.4, dt)) } else h.pos.set(x, g, z + 500); return }
    h.pos.set(x, LANE.y + [0, 16, 30][i] + 5 * Math.sin(this.time * 0.5 + i * 2), z); h.roll = 0.03 * Math.sin(this.time * 0.7 + i)
  }
  /** kerusakan selalu ditanggung pesawat ketiga dulu, lalu kedua. Laras dan Sekar di pesawat pertama */
  private harm(q: number) {
    const h = this.haulers[2].lost ? this.haulers[1] : this.haulers[2]; if (h.lost) return
    h.wrap += q; if (h.wrap < 1) return
    h.wrap = 1; h.lost = true; h.t = 0; this.on.lost?.(this.lost)
    if (this.lost >= 2) { this.phase = 'habis'; this.t = 0; if (this.shot) this.shot.live = false; this.on.fail?.() }
  }

  // --- mereka
  private gate(n: number, o: THREE.Vector3) { const a = (FROM[n] * Math.PI) / 180, c = this.convoy; return o.set(c.x + Math.sin(a) * 1900, 470, c.z - Math.cos(a) * 1900) }
  private spawn(n: number) {
    const c = this.gate(n, new THREE.Vector3()), count = this.tune.waves[n]
    for (let i = 0; i < count; i++) this.foes.push({ id: ++this.seq, pos: c.clone().add(v.set((i - (count - 1) / 2) * 75, (i % 2) * 34, (i % 3) * 60)), vel: new THREE.Vector3(), yaw: 0, bank: 0, state: 'datang', t: 0, phase: this.rnd() * 6.28, side: (i % 2 ? 1 : -1) * (0.45 + 0.55 * this.rnd()), up: this.rnd() * 2 - 1, harm: false })
    if (n === 0) this.togar = this.time + 9
  }
  private drive(e: Foe, dt: number) {
    const { f } = this; e.t += dt; e.harm = false
    if (e.state === 'jatuh') { e.vel.y -= 46 * dt; e.vel.multiplyScalar(Math.exp(-0.5 * dt)); e.pos.addScaledVector(e.vel, dt); e.bank += 2.4 * dt; const g = heightAt(e.pos.x, e.pos.z) + 3; if (e.pos.y < g) { e.pos.y = g; e.vel.set(0, 0, 0) } return }
    const d = e.pos.distanceTo(f.pos), gone = this.phase !== 'terbang'
    if (e.state === 'datang' && d > FEEL * 1.35 && e.pos.distanceTo(this.convoy) < 420) { e.state = 'cari'; e.t = 0 }
    if (e.state === 'datang' && d < 700) { e.state = 'kejar'; e.t = 0 } else if (e.state === 'kejar' && d > LOSE) { e.state = 'cari'; e.t = 0 } else if (e.state === 'cari' && d < FEEL) { e.state = 'kejar'; e.t = 0 }
    if (e.state === 'pergi' || gone) w.copy(e.pos).add(v.set(Math.sin(e.phase) * 300, 260, Math.cos(e.phase) * 300))
    else if (e.state === 'datang' && d > FEEL * 1.35) w.copy(this.convoy) // belum merasakan Bayu: mencari di sekitar rombongan
    else if (e.state === 'cari') { const c = this.convoy, a = e.phase + this.time * 0.35; w.set(c.x + Math.cos(a) * 170, c.y + 40 + e.up * 30, c.z + Math.sin(a) * 210) }
    else {
      // di sekitar Bayu: kebanyakan di belakang, bergantian melesat ke depan, dan merapat saat ia masuk ke uap
      const c = Math.hypot(f.pos.x - CRATER.x, f.pos.z - CRATER.z), tight = c < 620 ? 0.34 : 1, turn = Math.sin(this.time * 0.42 + e.phase), ahead = c > 760 && !this.calm ? smoothTo(turn, 0.1, 0.4) : 0, back = -(165 + 55 * e.up) - (this.calm ? 170 : 0), a = lerp(back, 300 + 60 * e.up, ahead), b = e.side * (ahead > 0.3 ? 62 + 40 * Math.sin(this.time * 0.9 + e.phase * 3) : 105) * tight, q = this.path[Math.min(this.path.length - 1, Math.round(Math.max(0, -a) / Math.max(60, f.speed) / 0.05))]
      if (a < 0) w.copy(q); else w.copy(f.pos).add(v.set(-Math.sin(f.yaw) * a, 0, -Math.cos(f.yaw) * a))
      w.x += Math.cos(f.yaw) * b; w.z -= Math.sin(f.yaw) * b; w.y += 18 + e.up * 20
    }
    v.subVectors(w, e.pos).multiplyScalar(e.state === 'kejar' ? 1.15 : 0.7); if (e.state === 'kejar') v.addScaledVector(f.vel, 0.82)
    const max = e.state === 'kejar' ? 236 : e.state === 'pergi' ? 150 : 200; if (v.length() > max) v.setLength(max)
    e.vel.lerp(v, damp(1.9, dt)); e.pos.addScaledVector(e.vel, dt); e.pos.y = Math.max(e.pos.y, heightAt(e.pos.x, e.pos.z) + 22)
    const yaw = Math.hypot(e.vel.x, e.vel.z) > 12 ? Math.atan2(-e.vel.x, -e.vel.z) : e.yaw, r = wrap(yaw - e.yaw); e.yaw += r * damp(3.4, dt); e.bank = lerp(e.bank, clamp(r * 1.6, -0.9, 0.9), damp(2.4, dt))
    if (gone || e.state === 'pergi') return
    // di dekat pesawat angkut: damarnya ikut menempel
    for (const h of this.haulers) if (!h.lost && h.pos.distanceTo(e.pos) < NEAR) { e.harm = true; this.harm(this.tune.harm * dt); break }
    // masuk ke uap kawah: kehilangan Bayu dan pergi
    const st = this.steam.k; if (e.state === 'kejar' && st > 0.5 && Math.hypot(e.pos.x - CRATER.x, e.pos.z - CRATER.z) < STEAM.r && e.pos.y < STEAM.high) { e.state = 'pergi'; e.t = 0; this.lurk.push(this.time); this.lurk = this.lurk.filter(t => t > this.time - 4.5); this.lured = Math.max(this.lured, this.lurk.length); this.chase = 0; this.on.lure?.(this.lurk.length) }
  }
  private kill(e: Foe, by: 'aku' | 'togar') { if (e.state === 'jatuh') return; e.state = 'jatuh'; e.t = 0; if (by === 'aku') this.downed++; if (this.prey === e) { this.prey = null; this.lock = 0 } this.chase = Math.max(0, this.chase - 10); this.on.down?.(e, by) }

  // --- misil Bayu
  private reloads(dt: number) { this.gap = Math.max(0, this.gap - dt); if (this.ammo < MISSILES && (this.reload += dt / this.tune.reload) >= 1) { this.ammo++; this.reload = 0 } }
  private seek(dt: number) {
    const d = this.aim(new THREE.Vector3()), { f } = this; let best: Foe | null = null, k = this.tune.cone
    for (const e of this.foes) { if (e.state === 'jatuh' || e.state === 'pergi') continue; v.subVectors(e.pos, f.pos); const l = v.length(); if (l > 1050 || l < 60) continue; const a = Math.acos(clamp(v.dot(d) / l, -1, 1)) * (e === this.prey ? 0.6 : 1); if (a < k) { k = a; best = e } }
    if (best !== this.prey) { this.prey = best; this.lock = 0 } else if (best) this.lock = Math.min(1, this.lock + dt / this.tune.lock)
    if (this.togar > 0 && this.time > this.togar) { const e = this.foes.find(e => e.state !== 'jatuh' && e.state !== 'pergi'); this.togar = -1; if (e) this.rockets.push({ pos: this.mates[1].pos.clone(), dir: v.subVectors(e.pos, this.mates[1].pos).normalize().clone(), speed: 220, t: 0, prey: e, mine: false }) }
  }
  private fly(dt: number) {
    for (const m of this.rockets) {
      m.t += dt; m.speed = Math.min(560, m.speed + 460 * dt); if (m.prey && (m.prey.state === 'jatuh' || m.prey.state === 'pergi')) m.prey = null
      if (m.prey) m.dir.lerp(v.copy(m.prey.pos).addScaledVector(m.prey.vel, Math.min(0.5, m.pos.distanceTo(m.prey.pos) / m.speed)).sub(m.pos).normalize(), damp(3.5 + m.t * 8, dt)).normalize()
      const n = Math.ceil((m.speed * dt) / 7); for (let i = 0; i < n && m.t < 5; i++) { m.pos.addScaledVector(m.dir, (m.speed * dt) / n); const e = this.foes.find(e => e.state !== 'jatuh' && e.state !== 'pergi' && e.pos.distanceTo(m.pos) < 17); if (e) { m.t = 9; this.kill(e, m.mine ? 'aku' : 'togar'); break } if (m.pos.y < heightAt(m.pos.x, m.pos.z)) m.t = 8 }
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
        if (d < close * dt || n.tti < 0.04) {
          n.live = false; this.shot = null; this.missed++; this.next = this.tune.rest + 1.2; if (this.safe) return
          this.hp--; this.hits++; this.safe = 1.5; this.heavy = 2.6; this.on.hit?.(); if (this.hp <= 0) { this.phase = 'terbungkus'; this.t = 0; this.on.fail?.() } return
        }
        n.pos.addScaledVector(v.subVectors(f.pos, n.pos).normalize(), close * dt); n.vel.copy(f.vel).addScaledVector(v, close)
      } else {
        // yang dijawab "tidak" terus melayang; kalau ada pesawat angkut di jalurnya, pesawat itu yang kena
        n.pos.addScaledVector(n.vel, dt); for (const h of this.haulers) if (!h.lost && h.pos.distanceTo(n.pos) < 62) { this.shot = null; this.harm(this.tune.stray); this.on.stray?.(h); return }
        if (n.t > 2.6) this.shot = null
      }
      return
    }
    const tail = this.foes.filter(e => e.state === 'kejar'); this.chase = tail.length ? this.chase + dt : 0; if (!tail.length || this.calm > 0) return
    if ((this.next -= dt * (0.75 + 0.1 * tail.length) * (1 + Math.min(1.1, this.chase / 24))) > 0) return
    const e = tail.find(e => { v.subVectors(e.pos, f.pos); const l = v.length(); return l > 130 && l < 560 && (-Math.sin(f.yaw) * v.x - Math.cos(f.yaw) * v.z) / l < 0.1 }); if (!e) return
    const pos = e.pos.clone(); pos.y -= 4; this.shot = { pos, vel: new THREE.Vector3(), close: pos.distanceTo(f.pos) / this.tune.eta, tti: this.tune.eta, t: 0, live: true }; this.on.fire?.(this.shot)
  }

  // --- pemicu cerita
  private once(k: string, f?: () => void) { if (this.told.has(k)) return; this.told.add(k); f?.() }
  private stories() {
    const { f } = this, c = this.convoy, d = Math.hypot(f.pos.x - c.x, f.pos.z - c.z)
    if (this.wave >= 2 && this.tail >= 1 && d > 330) this.once('ikut', this.on.follow)
    if (this.told.has('ikut') && d > 800 && this.tail >= 1) this.once('jauh', this.on.far)
    if (Math.hypot(f.pos.x - CRATER.x, f.pos.z - CRATER.z) < 520 && this.wave >= 2) this.once('kawah', this.on.crater)
  }
  /** Togar di atas pesawat pertama, Raka menemani Bayu */
  private wing(m: Mate, dt: number) {
    const { f } = this, h = this.haulers[0].pos; let yaw = f.yaw
    if (m.who === 'togar') { const a = this.time * 0.22; w.set(h.x + Math.cos(a) * 150, h.y + 62, h.z + Math.sin(a) * 190); yaw = -a - Math.PI } else { const q = f.yaw; w.set(f.pos.x - Math.sin(q) * 135 + Math.cos(q) * 118, f.pos.y + 20, f.pos.z - Math.cos(q) * 135 - Math.sin(q) * 118) }
    w.y = Math.max(w.y, heightAt(w.x, w.z) + 30); if (!dt || m.pos.distanceTo(w) > 900) { m.pos.copy(w); m.yaw = yaw; return }
    const ox = m.pos.x, oy = m.pos.y, oz = m.pos.z; m.pos.lerp(w, damp(1.8, dt)); if (m.who === 'raka') m.pos.addScaledVector(f.vel, dt * 0.62)
    const dx = m.pos.x - ox, dz = m.pos.z - oz, e = wrap((Math.hypot(dx, dz) > 0.3 * dt * 60 ? Math.atan2(-dx, -dz) : m.yaw) - m.yaw); m.yaw += e * damp(4, dt); m.bank = lerp(m.bank, clamp(e * 3, -1, 1), damp(3, dt)); m.pitch = lerp(m.pitch, clamp((m.pos.y - oy) / (Math.hypot(dx, dz) + 0.01), -0.4, 0.5), damp(3, dt))
  }
}
function smoothTo(x: number, a: number, b: number) { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
