// Pertempuran bebas yang dipakai kedua front misi 5.2: pesawat pilihan pemain, misil yang mengunci, kapal pembungkus dan pengejar, dan cahaya bercincin. Tanpa DOM.
import * as THREE from 'three'
import type { Level } from '../../difficulty'
import { ALAP, Flight, clamp, damp, lerp, type Input } from '../../flight'
import { heightAt, rng, smooth } from '../../world'
import { wrap } from '../m11/course'
import { Cahaya } from './cahaya'
import { CINCIN } from './tingkat'

/** pesawat yang bisa dipilih di 5.2 */
export type Pesawat = 'alap' | 'walet' | 'damar'
export const RASA: Record<Pesawat, { cruise: number; burner: number; turn: number; hp: number; misil: number }> = { alap: { cruise: 128, burner: 205, turn: 0.98, hp: 0, misil: 4 }, walet: { cruise: 138, burner: 222, turn: 1.12, hp: -1, misil: 3 }, damar: { cruise: 126, burner: 246, turn: 0.9, hp: 0, misil: 5 } }
export const still: Input = { x: 0, y: 0, ax: 0, ay: 0, burner: false, top: false, cockpit: false }
/** bungkus = menuju sasaran lalu membungkusnya; kejar = mengejar pemain dan menembak; jaga = berputar di satu tempat; diam = benda yang bisa dibidik (akar, batu, jangkar) */
export type Tugas = 'bungkus' | 'kejar' | 'jaga' | 'diam'
export interface Foe { id: number; pos: THREE.Vector3; vel: THREE.Vector3; yaw: number; bank: number; tugas: Tugas; state: 'datang' | 'kerja' | 'jatuh' | 'pergi'; t: number; phase: number; side: number; up: number; hp: number; /** nomor sasaran menurut misinya */ ke: number; /** pusat putaran untuk `jaga` */ pusat?: THREE.Vector3; /** detik di dalam jangkauan penembak darat */ dikena: number; besar: number }
export interface Rocket { pos: THREE.Vector3; dir: THREE.Vector3; speed: number; t: number; prey: Foe | null; mine: boolean }
/** detik sulurnya turun sebelum mulai membungkus */ export const MENURUN = 3
export interface AngkaTempur { /** detik antar terjangan, dan lama garisnya menyala */ terjang: number; tanda: number; hp: number; pulih: number; isi: number; kunci: number; kerucut: number; jeda: number; beruntun: number }
const v = new THREE.Vector3(), w = new THREE.Vector3()

export abstract class Tempur {
  f!: Flight; hp = 5; safe = 0; heavy = 0; time = 0; t = 0; checkpoint = 0; hits = 0; dodged = 0; downed = 0
  foes: Foe[] = []; rockets: Rocket[] = []; cahaya = new Cahaya(); ammo = 4; reload = 0; prey: Foe | null = null; lock = 0
  pesawat: Pesawat = 'alap'
  /** jejak pemain, supaya pengejar menempuh jalan yang sama */ protected path: THREE.Vector3[] = []; private acc = 0; private gap = 0; private sisi = 1; private seq = 0; protected rnd = rng(5); private next = 3; private heal = 0
  /** pengejar yang menandai garis ke tempat pemain akan berada, lalu menabrak. Roll tidak menolong: belok atau ganti ketinggian */
  terjang: { e: Foe; dari: THREE.Vector3; arah: THREE.Vector3; jauh: number; t: number; lesat: boolean; kena: boolean } | null = null; private terjangT = 7
  private told = new Set<string>()
  onT: { launch?(): void; tanda?(): void; lesat?(): void; down?(e: Foe, oleh: 'aku' | 'kawan'): void; luka?(e: Foe): void; fire?(): void; dodge?(): void; hit?(): void; mati?(): void } = {}
  constructor(public level: Level) {}
  abstract get angka(): AngkaTempur
  /** tempat yang dituju kapal pembungkus */ protected abstract tuju(e: Foe, out: THREE.Vector3): THREE.Vector3
  /** misil dan kejaran sedang hidup */ abstract get hidup(): boolean
  get ring() { return CINCIN[this.level] }
  get misilMax() { return RASA[this.pesawat].misil }
  get hpMax() { return this.angka.hp + RASA[this.pesawat].hp }
  get now() { return this.cahaya.now(this.ring) }
  get aktif() { return this.foes.filter(e => e.state !== 'jatuh' && e.state !== 'pergi') }
  protected once(k: string) { if (this.told.has(k)) return false; this.told.add(k); return true }
  protected lupa() { this.told.clear() }

  protected siap(x: number, y: number, z: number, yaw: number, frame: Partial<typeof ALAP> = {}) {
    const R = RASA[this.pesawat], f = (this.f = new Flight({ ...ALAP, cruise: R.cruise, burner: R.burner, turn: R.turn, margin: 55, floor: 20, brave: 0.5, ceiling: 900, ...frame })); f.pos.set(x, y, z); f.yaw = yaw; f.speed = R.cruise
    this.hp = this.hpMax; this.safe = this.heavy = this.reload = this.lock = this.gap = this.heal = 0; this.ammo = this.misilMax; this.foes = []; this.rockets = []; this.prey = null; this.cahaya.hapus(); this.terjang = null; this.terjangT = this.angka.terjang; this.next = 2.5
    this.path = Array.from({ length: 90 }, (_, i) => f.pos.clone().add(new THREE.Vector3(Math.sin(yaw) * i * 6, 0, Math.cos(yaw) * i * 6)))
  }
  spawn(tugas: Tugas, pos: THREE.Vector3, ke = 0, hp = 1, besar = 1): Foe { const e: Foe = { id: ++this.seq, pos: pos.clone(), vel: new THREE.Vector3(), yaw: 0, bank: 0, tugas, state: tugas === 'diam' ? 'kerja' : 'datang', t: 0, phase: this.rnd() * 6.28, side: (this.seq % 2 ? 1 : -1) * (0.45 + 0.55 * this.rnd()), up: this.rnd() * 2 - 1, hp, ke, dikena: 0, besar }; this.foes.push(e); return e }
  pergi() { for (const e of this.foes) if (e.state !== 'jatuh') { e.state = 'pergi'; e.t = 0 } this.cahaya.live = false }
  rolled() { if (this.cahaya.jawab(this.ring)) { this.dodged++; this.next = this.angka.jeda; this.onT.dodge?.() } }
  aim(o: THREE.Vector3) { const { f } = this, yaw = f.yaw - f.sx * 0.42, p = f.pitch - f.sy * 0.2; return o.set(-Math.sin(yaw) * Math.cos(p), Math.sin(p), -Math.cos(yaw) * Math.cos(p)) }
  fire() {
    if (!this.hidup || this.ammo <= 0 || this.gap > 0) return false; const { f } = this; this.ammo--; this.gap = 0.28; this.sisi = -this.sisi
    this.rockets.push({ pos: f.pos.clone().add(v.set(Math.cos(f.yaw) * 6 * this.sisi, -2, -Math.sin(f.yaw) * 6 * this.sisi)), dir: this.aim(new THREE.Vector3()), speed: f.speed + 60, t: 0, prey: this.lock >= 1 ? this.prey : null, mine: true }); this.onT.launch?.(); return true
  }
  /** bagian langkah yang sama di kedua front. Dipanggil sesudah f.step */
  protected tempur(dt: number) {
    const A = this.angka; this.safe = Math.max(0, this.safe - dt); this.heavy = Math.max(0, this.heavy - dt); if ((this.acc += dt) > 0.05) { this.acc -= 0.05; const p = this.path.pop()!; this.path.unshift(p.copy(this.f.pos)) }
    for (const e of this.foes) this.gerak(e, dt); this.foes = this.foes.filter(e => !((e.state === 'pergi' && e.t > 8) || (e.state === 'jatuh' && e.t > 6))); this.terbangMisil(dt); if (!this.hidup) { if (this.cahaya.ada) this.cahaya.step(dt, this.f.pos, this.f.vel); return }
    if (this.hp < this.hpMax && (this.heal += dt) > A.pulih) { this.hp++; this.heal = 0 }
    this.gap = Math.max(0, this.gap - dt); if (this.ammo < this.misilMax && (this.reload += dt / A.isi) >= 1) { this.ammo++; this.reload = 0 }
    this.cari(dt); this.tembak(dt); this.menerjang(dt)
  }
  private menerjang(dt: number) {
    const { f } = this, A = this.angka, T = this.terjang; if (!T) { if ((this.terjangT -= dt) > 0) return; const e = this.foes.find(e => e.tugas === 'kejar' && e.state === 'kerja' && e.pos.distanceTo(f.pos) > 140 && e.pos.distanceTo(f.pos) < 480); if (!e) return; const arah = f.pos.clone().addScaledVector(f.vel, A.tanda + 0.3).sub(e.pos), jauh = arah.length() || 1; this.terjang = { e, dari: e.pos.clone(), arah: arah.normalize(), jauh, t: 0, lesat: false, kena: false }; this.onT.tanda?.(); return }
    T.t += dt; const { e } = T; if (e.state !== 'kerja') { this.terjang = null; this.terjangT = A.terjang; return } e.yaw = Math.atan2(-T.arah.x, -T.arah.z); e.bank = 0; e.vel.set(0, 0, 0); if (!T.lesat) { e.pos.copy(T.dari); if (T.t >= A.tanda) { T.lesat = true; T.t = 0; this.onT.lesat?.() } return }
    const k = T.jauh / 0.3; e.pos.addScaledVector(T.arah, k * dt); v.subVectors(f.pos, e.pos); const s = v.dot(T.arah), sisi = Math.sqrt(Math.max(0, v.lengthSq() - s * s)); if (!T.kena && Math.abs(s) < k * dt + 12 && sisi < 26) { T.kena = true; this.kena() } if (T.t > 0.5) { e.vel.copy(f.vel); this.terjang = null; this.terjangT = A.terjang }
  }
  protected kena() { if (this.safe) return; this.hp--; this.hits++; this.heal = 0; this.safe = 1.5; this.heavy = 1.6; this.onT.hit?.(); if (this.hp <= 0) this.onT.mati?.() }

  private gerak(e: Foe, dt: number) {
    const { f } = this; e.t += dt; if (e.tugas === 'diam' || this.terjang?.e === e) return
    if (e.state === 'jatuh') { e.vel.y -= 46 * dt; e.vel.multiplyScalar(Math.exp(-0.5 * dt)); e.pos.addScaledVector(e.vel, dt); e.bank += 2.4 * dt; const g = Math.max(0, heightAt(e.pos.x, e.pos.z)) - 6; if (e.pos.y < g) { e.pos.y = g; e.vel.set(0, 0, 0) } return }
    let max = 190
    if (e.state === 'pergi' || !this.hidup) w.copy(e.pos).add(v.set(Math.sin(e.phase) * 300, 240, Math.cos(e.phase) * 300))
    else if (e.tugas === 'bungkus') { this.tuju(e, w); const d = Math.hypot(e.pos.x - w.x, e.pos.z - w.z); if (e.state === 'datang' && d < 95) { e.state = 'kerja'; e.t = 0 } max = e.state === 'kerja' ? 130 : 122 }
    else if (e.tugas === 'jaga') { const c = e.pusat!, a = e.phase + e.side * this.time * 0.5; w.set(c.x + Math.cos(a) * 80, c.y + e.up * 16, c.z + Math.sin(a) * 80); e.state = 'kerja'; max = 90 }
    else {
      const d = e.pos.distanceTo(f.pos); if (e.state === 'datang' && d < 700) { e.state = 'kerja'; e.t = 0 }
      // sebagian besar waktunya di belakang, sesekali melesat ke depan sehingga bisa dibidik
      const depan = smooth(0.1, 0.5, Math.sin(this.time * 0.42 + e.phase)), a = lerp(-(165 + 55 * e.up), 300 + 60 * e.up, depan), b = e.side * (depan > 0.3 ? 70 : 105); if (a < 0) w.copy(this.path[Math.min(this.path.length - 1, Math.round(-a / Math.max(60, f.speed) / 0.05))]); else w.copy(f.pos).add(v.set(-Math.sin(f.yaw) * a, 0, -Math.cos(f.yaw) * a)); w.x += Math.cos(f.yaw) * b; w.z -= Math.sin(f.yaw) * b; w.y += 18 + e.up * 20
    }
    v.subVectors(w, e.pos).multiplyScalar(e.state === 'kerja' ? 1.15 : 0.7); if (e.tugas === 'kejar' && e.state === 'kerja') { v.addScaledVector(f.vel, 0.82); max = 245 } if (v.length() > max) v.setLength(max)
    e.vel.lerp(v, damp(1.9, dt)); e.pos.addScaledVector(e.vel, dt); e.pos.y = Math.max(e.pos.y, Math.max(0, heightAt(e.pos.x, e.pos.z)) + 22)
    const yaw = Math.hypot(e.vel.x, e.vel.z) > 12 ? Math.atan2(-e.vel.x, -e.vel.z) : e.yaw, r = wrap(yaw - e.yaw); e.yaw += r * damp(3.4, dt); e.bank = lerp(e.bank, clamp(r * 1.6, -0.9, 0.9), damp(2.4, dt))
  }
  /** satu pukulan pada kapal atau benda ini */
  pukul(e: Foe, oleh: 'aku' | 'kawan') { if (e.state === 'jatuh') return; if (--e.hp > 0) { this.onT.luka?.(e); return } e.state = 'jatuh'; e.t = 0; if (oleh === 'aku') this.downed++; if (this.prey === e) { this.prey = null; this.lock = 0 } this.onT.down?.(e, oleh) }
  /** misil penembak darat atau kawan, selalu kena */
  protected misilKawan(e: Foe, dari: THREE.Vector3) { this.rockets.push({ pos: dari.clone(), dir: v.subVectors(e.pos, dari).normalize().clone(), speed: 300, t: 0, prey: e, mine: false }) }
  /** jarak yang masih bisa dikunci (m) */ protected get jangkau() { return 950 }
  private cari(dt: number) {
    const d = this.aim(new THREE.Vector3()), { f } = this, A = this.angka; let best: Foe | null = null, k = A.kerucut
    for (const e of this.foes) { if (e.state === 'jatuh' || e.state === 'pergi' || !this.bolehKunci(e)) continue; v.subVectors(e.pos, f.pos); const l = v.length(); if (l > this.jangkau || l < 45) continue; const a = Math.acos(clamp(v.dot(d) / l, -1, 1)) * (e === this.prey ? 0.6 : 1) * (e.tugas === 'kejar' ? 1 : 0.8); if (a < k) { k = a; best = e } }
    if (best !== this.prey) { this.prey = best; this.lock = 0 } else if (best) this.lock = Math.min(1, this.lock + dt / A.kunci)
  }
  protected bolehKunci(_: Foe) { return true }
  private terbangMisil(dt: number) {
    for (const m of this.rockets) {
      m.t += dt; m.speed = Math.min(560, m.speed + 460 * dt); if (m.prey && (m.prey.state === 'jatuh' || m.prey.state === 'pergi')) m.prey = null
      if (m.prey) m.dir.lerp(v.copy(m.prey.pos).addScaledVector(m.prey.vel, Math.min(0.5, m.pos.distanceTo(m.prey.pos) / m.speed)).sub(m.pos).normalize(), damp(3.5 + m.t * 8, dt)).normalize()
      const n = Math.ceil((m.speed * dt) / 7); for (let i = 0; i < n && m.t < 5; i++) { m.pos.addScaledVector(m.dir, (m.speed * dt) / n); const e = this.foes.find(e => e.state !== 'jatuh' && e.state !== 'pergi' && (m.mine || e === m.prey) && this.bolehKunci(e) && e.pos.distanceTo(m.pos) < 17 * e.besar); if (e) { m.t = 9; this.pukul(e, m.mine ? 'aku' : 'kawan'); break } if (m.mine && m.pos.y < Math.max(0, heightAt(m.pos.x, m.pos.z))) m.t = 8 }
    }
    this.rockets = this.rockets.filter(m => m.t < 5)
  }
  /** menembak dari letak ini; dipakai pengejar dan kapal besar */
  tembakDari(p: THREE.Vector3, eta = this.ring.eta) { this.cahaya.lepas(v.copy(p).setY(p.y - 4), this.f.pos, eta); this.onT.fire?.() }
  /** boleh menembak sekarang */ protected bolehTembak() { return true }
  /** tembakan beruntun masih menunggu */ private sisa = 0
  private tembak(dt: number) {
    const c = this.cahaya, A = this.angka; if (c.ada) { if (c.step(dt, this.f.pos, this.f.vel) === 'kena') { this.next = A.jeda + 1.2; this.sisa = 0; this.kena() } return }
    if (this.sisa > 0) { this.sisa--; const e = this.foes.find(e => e.tugas === 'kejar' && e.state === 'kerja'); if (e) { this.tembakDari(e.pos, this.ring.eta * 0.72); return } }
    const ekor = this.foes.filter(e => e.tugas === 'kejar' && e.state === 'kerja'); if (!ekor.length || !this.bolehTembak() || (this.next -= dt * (0.8 + 0.15 * ekor.length)) > 0) return
    const e = ekor.find(e => { const l = e.pos.distanceTo(this.f.pos); return l > 120 && l < 580 }); if (!e) return; this.next = A.jeda; if (this.rnd() < A.beruntun) this.sisa = 1; this.tembakDari(e.pos)
  }
}

export interface HabitT { at: number; spread: number; shake: number; lag: number; shoot: boolean; plan?: 'tinggi' | 'diam' | 'lupa' }
export const HABITS_T: Record<string, HabitT> = {
  rapi: { at: 0.5, spread: 0, shake: 0, lag: 0, shoot: true }, biasa: { at: 0.52, spread: 0.4, shake: 0.15, lag: 0.12, shoot: true }, jempol: { at: 0.55, spread: 0.7, shake: 0.28, lag: 0.28, shoot: true }, kikuk: { at: 0.6, spread: 1, shake: 0.4, lag: 0.42, shoot: true },
  tinggi: { at: 0.55, spread: 0.4, shake: 0.1, lag: 0.12, shoot: true, plan: 'tinggi' }, lupa: { at: 0.5, spread: 0.2, shake: 0.1, lag: 0.12, shoot: true, plan: 'lupa' }, diam: { at: -1, spread: 0, shake: 0, lag: 0, shoot: false, plan: 'diam' },
}
/** kemudi ke satu titik untuk pilot uji */
export function kemudi(f: Flight, p: THREE.Vector3, g = 0): Input { const dx = p.x - f.pos.x, dz = p.z - f.pos.z, d = Math.hypot(dx, dz), yaw = wrap(Math.atan2(-dx, -dz) - f.yaw); return { ...still, x: clamp(-yaw * 2.2 + g, -1, 1), y: clamp(-((p.y - f.pos.y) / Math.max(120, d)) * 2.6 - f.pitch * -0.6 + g * 0.5, -1, 1), burner: d > 900 && Math.abs(yaw) < 0.5 } }
/** bagian pilot uji yang sama: menjawab cincin, menembak saat terkunci, dan reaksi yang terlambat */
export function pilotTempur(e: Tempur, h: HabitT, act: { roll(): void; fire(): void }, tujuan: (t: number) => THREE.Vector3 | null, seed = 1) {
  let t = 0, a = seed * 7919, id = -1, when = 0, tunggu = 0, ke = 0; const rnd = () => (a = (a * 16807) % 2147483647) / 2147483647, late: Input[] = []
  return (dt: number): Input => {
    t += dt; const c = e.cahaya; if (c.live && c.t < 0.05 && id !== ke) { id = ke; when = h.at + (rnd() - 0.5) * h.spread } if (!c.live) ke++; if (c.live && h.at > 0 && c.tti < when && !e.f.rollWait) act.roll()
    if (h.shoot && e.lock >= 1 && (tunggu -= dt) < 0) { act.fire(); tunggu = 0.8 } if (h.plan === 'diam') return { ...still }
    const p = tujuan(t), g = h.shake * Math.sin(t * 1.4 + seed) * Math.sin(t * 0.6 + seed * 2), out = p ? kemudi(e.f, p, g) : { ...still }; if (h.plan === 'tinggi') out.y = -1; else if (e.terjang && !e.terjang.lesat) { out.x = seed % 2 ? 1 : -1; out.y = -0.7 } late.push(out); const n = Math.round(h.lag / dt); return late.length > n + 1 ? (late.shift(), late[Math.max(0, late.length - 1 - n)]) : late[0]
  }
}
