// Tempur udara bersama untuk Fase 4 dan sesudahnya, tanpa DOM: mengunci, misil, kapal pengejar, cincin satu per satu, dan gerak Cermin.
// Misi memberi daftar musuh dan aturannya; bagian ini tidak tahu ceritanya. Gambarnya di tempur-layar.ts.
import * as THREE from 'three'
import type { Tuning } from '../difficulty'
import { clamp, damp, lerp, type Flight } from '../flight'
import { heightAt, rng, smooth } from '../world'

export const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))
export type TuneTempur = Pick<Tuning['hold'], 'early' | 'late' | 'eta' | 'rest' | 'cone' | 'lock' | 'reload' | 'cue'>
/** yang bisa dikejar: jet pemain atau kawan */
export interface Benda { pos: THREE.Vector3; vel: THREE.Vector3; yaw: number }
export interface Musuh { id: number; jenis: 'kecil' | 'pos' | 'cermin'; hp: number; r: number; pos: THREE.Vector3; vel: THREE.Vector3; yaw: number; bank: number; pitch: number; spin: number; state: 'datang' | 'kejar' | 'diam' | 'mundur' | 'jatuh'; /** yang dikejarnya; null = jet pemain */ ke: Benda | null; t: number; phase: number; side: number; up: number; /** baru kena, 0..1 */ sting: number; /** boleh dikunci */ sasaran: boolean; /** Cermin sedang menirukan roll pemain, jadi tidak sempat menghindar */ lengah?: boolean }
export interface Tembakan { pos: THREE.Vector3; vel: THREE.Vector3; close: number; /** detik yang ditunjukkan cincin */ tti: number; /** cincinnya mengecil sekian kali lebih lambat */ lambat: number; t: number; live: boolean; dari: Musuh; /** tanpa titik cahaya: hanya cincinnya */ sunyi?: boolean }
export interface Misil { pos: THREE.Vector3; dir: THREE.Vector3; speed: number; t: number; prey: Musuh | null; mine: boolean }
const v = new THREE.Vector3(), w = new THREE.Vector3()

export class Tempur {
  foes: Musuh[] = []; rockets: Misil[] = []; shot: Tembakan | null = null; ammo: number; reload = 0; gap = 0; prey: Musuh | null = null; lock = 0
  hits = 0; dodged = 0; downed = 0; safe = 0; /** jet berat sesudah kena */ heavy = 0; next = 4; clock = 0
  /** pengejar boleh menembak pemain */ boleh = true; /** misil terisi lagi sendiri */ isi = true; jauh = 1150
  on: { tembak?(n: Tembakan): void; hindar?(n: Tembakan): void; kena?(n: Tembakan): void; jatuh?(e: Musuh, mine: boolean): void; gores?(e: Musuh): void; /** misil sampai ke Cermin; ia roll dan misilnya lewat */ elak?(e: Musuh, mine: boolean): void } = {}
  private seq = 0; private side = 1; private rnd = rng(9)
  constructor(public f: Flight, public tune: TuneTempur, readonly penuh = 4) { this.ammo = penuh }
  get now() { const n = this.shot; return !!n?.live && n.tti <= this.tune.early && n.tti >= this.tune.late }
  get buntut() { return this.foes.filter(e => e.state === 'kejar' && !e.ke && e.jenis === 'kecil') }
  hidup(ke?: Benda | null) { return this.foes.filter(e => e.jenis === 'kecil' && e.state !== 'jatuh' && e.state !== 'mundur' && (ke === undefined || e.ke === ke)) }
  tambah(jenis: Musuh['jenis'], pos: THREE.Vector3, o: Partial<Musuh> = {}): Musuh { const n = ++this.seq, e: Musuh = { id: n, jenis, hp: 1, r: jenis === 'pos' ? 30 : 18, pos: pos.clone(), vel: new THREE.Vector3(), yaw: 0, bank: 0, pitch: 0, spin: 0, state: jenis === 'kecil' ? 'datang' : 'diam', ke: null, t: 0, phase: this.rnd() * 6.28, side: (n % 2 ? 1 : -1) * (0.45 + 0.55 * this.rnd()), up: this.rnd() * 2 - 1, sting: 0, sasaran: true, ...o }; this.foes.push(e); return e }
  mundurkan(kecuali?: (e: Musuh) => boolean) { for (const e of this.foes) if (e.jenis === 'kecil' && e.state !== 'jatuh' && !kecuali?.(e)) { e.state = 'mundur'; e.t = 0 } if (this.shot) this.shot.live = false }

  /** arah bidikan: mengikuti jempol, sedikit lebih jauh dari hidung */
  aim(o: THREE.Vector3) { const { f } = this, yaw = f.yaw - f.sx * 0.42, p = f.pitch - f.sy * 0.2; return o.set(-Math.sin(yaw) * Math.cos(p), Math.sin(p), -Math.cos(yaw) * Math.cos(p)) }
  fire() {
    if (this.ammo <= 0 || this.gap > 0) return false
    this.ammo--; this.gap = 0.3; this.side = -this.side; const { f } = this; this.rockets.push({ pos: f.pos.clone().add(v.set(Math.cos(f.yaw) * 6 * this.side, -2, -Math.sin(f.yaw) * 6 * this.side)), dir: this.aim(new THREE.Vector3()), speed: f.speed + 70, t: 0, prey: this.lock >= 1 ? this.prey : null, mine: true }); return true
  }
  /** kawan yang menembak */
  bantu(dari: THREE.Vector3, e: Musuh) { this.rockets.push({ pos: dari.clone(), dir: v.subVectors(e.pos, dari).normalize().clone(), speed: 230, t: 0, prey: e, mine: false }) }
  rolled() { const n = this.shot; if (n?.live && this.now) { n.live = false; n.t = 0; this.dodged++; this.next = this.tune.rest; this.on.hindar?.(n) } }
  tembak(e: Musuh, lambat = 1) { const { f } = this, pos = e.pos.clone(); pos.y -= 4; const eta = this.tune.eta * lambat; this.shot = { pos, vel: new THREE.Vector3(), close: pos.distanceTo(f.pos) / eta, tti: this.tune.eta, lambat, t: 0, live: true, dari: e }; this.on.tembak?.(this.shot) }

  step(dt: number, tempur = true) {
    this.clock += dt; this.safe = Math.max(0, this.safe - dt); this.heavy = Math.max(0, this.heavy - dt); this.f.power = this.heavy ? 0.74 : 1
    this.foes.forEach((e, i) => this.drive(e, dt, i)); this.foes = this.foes.filter(e => !(e.state === 'jatuh' && e.t > 7) && !(e.state === 'mundur' && e.t > 14)); this.fly(dt); this.bidik(dt, tempur); this.shoot(dt, tempur && this.boleh)
  }
  private drive(e: Musuh, dt: number, i: number) {
    const { f } = this, ke = e.ke ?? f; e.t += dt; e.sting = Math.max(0, e.sting - dt * 2); if (e.jenis !== 'kecil') return
    if (e.state === 'jatuh') { e.vel.y -= 46 * dt; e.vel.multiplyScalar(Math.exp(-0.5 * dt)); e.pos.addScaledVector(e.vel, dt); e.bank += 2.4 * dt; const g = heightAt(e.pos.x, e.pos.z) + 3; if (e.pos.y < g) { e.pos.y = Math.max(-4, g); e.vel.set(0, 0, 0) } return }
    const d = e.pos.distanceTo(ke.pos); let max = 235, rate = 1.9
    if (e.state === 'mundur') { const a = i * 2.4; w.set(f.pos.x + Math.cos(a) * 2600, f.pos.y + 120 + (i % 3) * 60, f.pos.z + Math.sin(a) * 2600); max = 190; v.subVectors(w, e.pos).multiplyScalar(0.6); rate = 1.1 }
    else if (e.state === 'diam') { v.set(0, 0, 0); rate = 1 }
    else {
      if (e.state === 'datang' && d < 720) { e.state = 'kejar'; e.t = 0 }
      const turn = Math.sin(this.clock * 0.42 + e.phase), ahead = e.ke ? 0 : smooth(0.15, 0.45, turn), a = e.ke ? -125 : lerp(-(170 + 50 * e.up), 300 + 60 * e.up, ahead), b = e.side * (e.ke ? 55 : ahead > 0.3 ? 70 : 105)
      if (e.state === 'datang') w.copy(ke.pos); else w.copy(ke.pos).add(v.set(-Math.sin(ke.yaw) * a + Math.cos(ke.yaw) * b, 18 + e.up * (e.ke ? 12 : 20), -Math.cos(ke.yaw) * a - Math.sin(ke.yaw) * b))
      v.subVectors(w, e.pos).multiplyScalar(1.15); if (e.state === 'kejar') v.addScaledVector(ke.vel, 0.82)
    }
    if (v.length() > max) v.setLength(max); e.vel.lerp(v, damp(rate, dt)); e.pos.addScaledVector(e.vel, dt); e.pos.y = Math.max(e.pos.y, heightAt(e.pos.x, e.pos.z) + 24, 30)
    const r = wrap((Math.hypot(e.vel.x, e.vel.z) > 9 ? Math.atan2(-e.vel.x, -e.vel.z) : e.yaw) - e.yaw); e.yaw += r * damp(3.4, dt); e.bank = lerp(e.bank, clamp(r * 1.6, -0.9, 0.9), damp(2.4, dt))
  }
  private strike(e: Musuh, mine: boolean) { if (e.state === 'jatuh') return; if (--e.hp > 0) { e.sting = 1; this.on.gores?.(e); return } if (e.jenis === 'pos') e.sasaran = false; else if (e.jenis !== 'cermin') e.state = 'jatuh'; e.t = 0; if (mine) this.downed++; if (this.prey === e) { this.prey = null; this.lock = 0 } this.on.jatuh?.(e, mine) }
  /** tidak ada batu di antara dua titik */
  lihat(a: THREE.Vector3, b: THREE.Vector3) { const n = Math.ceil(a.distanceTo(b) / 40); for (let i = 1; i < n; i++) { const k = i / n; if (heightAt(lerp(a.x, b.x, k), lerp(a.z, b.z, k)) > lerp(a.y, b.y, k) + 4) return false } return true }
  private bidik(dt: number, tempur: boolean) {
    this.gap = Math.max(0, this.gap - dt); if (this.isi && this.ammo < this.penuh && (this.reload += dt / this.tune.reload) >= 1) { this.ammo++; this.reload = 0 }
    const d = this.aim(new THREE.Vector3()), { f } = this; let best: Musuh | null = null, k = this.tune.cone
    if (tempur) for (const e of this.foes) { if (!e.sasaran || e.state === 'jatuh' || e.state === 'mundur') continue; v.subVectors(e.pos, f.pos); const l = v.length(); if (l > this.jauh || l < 60) continue; const a = Math.acos(clamp(v.dot(d) / l, -1, 1)) * (e === this.prey ? 0.6 : 1) * (e.ke || e.jenis !== 'kecil' ? 0.7 : 1); if (a < k && this.lihat(f.pos, e.pos)) { k = a; best = e } }
    if (best !== this.prey) { this.prey = best; this.lock = 0 } else if (best) this.lock = Math.min(1, this.lock + dt / this.tune.lock)
  }
  private fly(dt: number) {
    for (const m of this.rockets) {
      m.t += dt; m.speed = Math.min(580, m.speed + 480 * dt); if (m.prey?.state === 'jatuh' || (m.prey && !m.prey.sasaran)) m.prey = null
      if (m.prey) m.dir.lerp(v.copy(m.prey.pos).addScaledVector(m.prey.vel, Math.min(0.5, m.pos.distanceTo(m.prey.pos) / m.speed)).sub(m.pos).normalize(), damp(3.5 + m.t * 8, dt)).normalize()
      if (m.prey?.jenis === 'cermin' && m.prey.spin === 0 && !m.prey.lengah && m.pos.distanceTo(m.prey.pos) < 150) { const e = m.prey; m.prey = null; e.spin = 0.001; this.on.elak?.(e, m.mine) }
      const n = Math.ceil((m.speed * dt) / 7); for (let i = 0; i < n && m.t < 5; i++) { m.pos.addScaledVector(m.dir, (m.speed * dt) / n); const e = this.foes.find(e => e.state !== 'jatuh' && e.sasaran && !(e.jenis === 'cermin' && !e.lengah) && e.pos.distanceTo(m.pos) < e.r); if (e) { m.t = 9; this.strike(e, m.mine); break } if (m.pos.y < Math.max(0, heightAt(m.pos.x, m.pos.z))) m.t = 8 }
    }
    this.rockets = this.rockets.filter(m => m.t < 5)
  }
  private shoot(dt: number, boleh: boolean) {
    const n = this.shot, { f } = this
    if (n) {
      n.t += dt
      if (n.live) {
        n.pos.addScaledVector(f.vel, dt); const d = n.pos.distanceTo(f.pos), close = n.close * (1 - 0.25 * f.burn); n.tti = d / close / n.lambat
        if (d < close * dt || n.tti < 0.04) { this.shot = null; this.next = this.tune.rest + 1.2; if (this.safe) return; this.hits++; this.safe = 1.5; this.heavy = 2.2; this.on.kena?.(n); return }
        n.pos.addScaledVector(v.subVectors(f.pos, n.pos).normalize(), close * dt); n.vel.copy(f.vel).addScaledVector(v, close)
      } else { n.pos.addScaledVector(n.vel, dt); if (n.t > 2.6) this.shot = null }
      return
    }
    const tail = this.buntut; if (!boleh || !tail.length || (this.next -= dt * (0.8 + 0.12 * tail.length)) > 0) return
    const e = tail.find(e => { v.subVectors(e.pos, f.pos); const l = v.length(); return l > 130 && l < 560 && (-Math.sin(f.yaw) * v.x - Math.cos(f.yaw) * v.z) / l < 0.1 }); if (e) this.tembak(e)
  }
}

/** Cermin: terbangnya seperti Bayu. `mau` = letaknya terhadap jet pemain (depan, kanan, atas); rolnya sempurna */
export function gerakCermin(e: Musuh, f: Flight, mau: { a: number; b: number; y: number; kaku?: number; max?: number; bank?: number }, dt: number) {
  const s = Math.sin(f.yaw), c = Math.cos(f.yaw); w.copy(f.pos).add(v.set(-s * mau.a + c * mau.b, mau.y, -c * mau.a - s * mau.b)); const g = Math.max(0, heightAt(w.x, w.z)) + 40; if (w.y < g) w.y = g
  v.subVectors(w, e.pos).multiplyScalar(mau.kaku ?? 1.3).addScaledVector(f.vel, 0.92); const max = mau.max ?? 340; if (v.length() > max) v.setLength(max); e.vel.lerp(v, damp(2.6, dt)); e.pos.addScaledVector(e.vel, dt); const tanah = Math.max(0, heightAt(e.pos.x, e.pos.z)) + 16; if (e.pos.y < tanah) e.pos.y = tanah
  const h = Math.hypot(e.vel.x, e.vel.z), r = h > 20 ? wrap(Math.atan2(-e.vel.x, -e.vel.z) - e.yaw) : 0; e.yaw += r * damp(4.5, dt); e.pitch = lerp(e.pitch, Math.atan2(e.vel.y, h || 1), damp(3, dt)); e.bank = lerp(e.bank, mau.bank ?? clamp(r * 2.6, -1.1, 1.1), damp(3.4, dt)); if (e.spin) e.spin = e.spin >= 1 ? 0 : Math.min(1, e.spin + dt / 0.9)
}
/** sudut putar rolnya, sama persis dengan roll jet pemain */
export const putarRoll = (k: number) => Math.PI * 2 * k * k * (3 - 2 * k)
