// Aturan misi 5.4 Jantung, tanpa DOM: lorong yang tidak menyerang siapa pun, duel tiga putaran melawan Cermin, lalu satu tembakan yang harus ditekan pemain sendiri.
// Lorongnya koridor (u = ke kanan, w = ke atas). Duelnya terbang bebas di dalam bola, jadi tidak ada tempat untuk terbang tinggi atau menjauh.
import * as THREE from 'three'
import type { Level } from '../../difficulty'
import { ALAP, Flight, clamp, damp, lerp, type Input } from '../../flight'
import { rng, smooth } from '../../world'
import { DUEL54 } from '../fase5/tingkat'
import { gerakCermin } from '../tempur'
import { Duel, JANTUNG_R, PUSAT, RUANG_R, Y, pilotDuel, type HabitDuel } from './duel'
export { JANTUNG_R, PUSAT, RUANG_R, Y }

export type Fase = 'lorong' | 'masuk' | 'duel' | 'gugur' | 'benteng' | 'diam' | 'tembak' | 'jatuh' | 'retak' | 'langit' | 'selesai'
export const LAJU = 128
/** lorong: panjangnya, besar gambarnya, dan jari-jari tempat jet boleh terbang */ export const LORONG = { panjang: 6900, besar: 1.7, ruas: 102, bebas: 92, pintu: [1500, 3050, 4650, 6200] }
/** detik tiap adegan */ export const LAMA = { masuk: 5.2, benteng: 6, tembak: 2.6, jatuh: 6.4, retak: 5.6, langit: 19 }
/** detik di babak C sebelum Misil bisa ditekan: satu salam penuh, supaya tembakan sisa duel tidak lepas sendiri */ export const SIAP = 4.4
export interface Penjaga { id: number; a: number; x: number; y: number; padam: number }
export interface Roket { a: number; u: number; w: number; t: number; ke: Penjaga | null }
const v = new THREE.Vector3()
export class Jantung {
  f = new Flight({ ...ALAP, ceiling: 1e6 }); /** babak B */ d: Duel; phase: Fase = 'lorong'; t = 0; time = 0; checkpoint = 0
  // --- babak A
  maju = 0; u = 0; w = 0; vu = 0; vw = 0; penjaga: Penjaga[] = []; roket: Roket[] = []; incar: Penjaga | null = null; kunci = 0; ammo = 4; private isi = 0; private gap = 0; ditembak = 0; /** menyentuh dinding */ sentuh = 0
  mauLatih = false
  /** babak C: letak misilnya */ misil = new THREE.Vector3()
  /** halaman manganya yang memperlihatkan langit biru: sesudah retak langsung selesai */ tanpaLangit = false
  private told = new Set<string>()
  on: { padam?(p: Penjaga): void; pintu?(n: number): void; sentuh?(): void; masuk?(): void; gugur?(): void; benteng?(): void; diam?(): void; lepas?(): void; jatuh?(): void; retak?(): void; langit?(): void; selesai?(): void } = {}
  /** kabar dari duelnya, disambungkan lagi tiap percobaan */ onD: Duel['on'] = {}
  constructor(public level: Level) { this.d = new Duel(this.f, level); this.reset() }
  get tune() { return DUEL54[this.level] }
  get hidup() { return this.phase === 'lorong' || this.phase === 'duel' }
  get T() { return this.d.T }
  get e() { return this.d.e }
  get putaran() { return this.d.putaran }
  get hits() { return this.kenaLalu + this.d.hits }
  /** kena di percobaan sebelumnya */ private kenaLalu = 0
  private once(k: string) { if (this.told.has(k)) return false; this.told.add(k); return true }

  /** from: 0 lorong, 1 sampai 3 = putaran duel, 4 = satu tembakan */
  reset(level = this.level, from = 0) {
    this.level = level; const T = this.tune; if (!from) { this.time = this.ditembak = this.kenaLalu = 0; this.d.hits = 0; const r = rng(540); this.penjaga = []; let id = 0; for (let i = 3; i < LORONG.panjang / LORONG.ruas; i++) for (const [x, y] of [[62, -18], [62, 22], [-62, -18], [-62, 22]]) { const n = r() < 0.34 ? 0 : r() < 0.75 ? 1 : 2; for (let k = 0; k < n; k++) this.penjaga.push({ id: id++, a: (i + 0.5) * LORONG.ruas + (k ? 17 : r() * 8 - (n > 1 ? 14 : 4)), x: (x + Math.sign(x) * (3 + r() * 3)) * LORONG.besar, y: y * LORONG.besar, padam: 0 }) } }
    this.told.clear(); this.t = this.maju = this.u = this.w = this.vu = this.vw = this.kunci = this.isi = this.gap = 0; this.kenaLalu += this.d.hits; this.roket = []; this.incar = null; this.ammo = 6; this.mauLatih = false; this.checkpoint = from; this.f = new Flight({ ...ALAP, ceiling: 1e6 }); this.f.speed = ALAP.cruise
    this.f.frame.turn = from ? 0.96 : ALAP.turn; this.d = new Duel(this.f, level); this.e.sasaran = false; this.sambung()
    if (!from) { this.phase = 'lorong'; this.taruh(0) } else if (from < 4) { this.phase = 'duel'; this.letakkan(); this.d.mulai(from) } else { this.phase = 'diam'; this.hadap() }
  }
/** panggil sesudah onD diisi */
  sambung() { this.d.on = { ...this.onD, putaran: n => { this.checkpoint = n; this.onD.putaran?.(n) }, gugur: () => { this.phase = 'gugur'; this.t = 0; this.onD.gugur?.(); this.on.gugur?.() }, habis: () => { this.phase = 'benteng'; this.t = 0; this.T.shot = null; this.T.rockets = []; this.d.gelombang = []; this.hadap(); this.onD.habis?.(); this.on.benteng?.() } } }

  // --- babak A: lorong
  dunia(a: number, u: number, w: number, o: THREE.Vector3) { return o.set(u, Y + w, -(this.maju + a)) }
  private taruh(dt: number) { const { f } = this; f.pos.set(this.u, Y + this.w, -this.maju); f.yaw = -this.vu * 0.0022; f.pitch = clamp(this.vw / 260, -0.3, 0.3); f.bank = lerp(f.bank, -clamp(this.vu / 95, -0.95, 0.95), dt ? damp(6, dt) : 1); f.turn = clamp(this.vu / 160, -0.7, 0.7); f.vel.set(this.vu, this.vw, -LAJU) }
  private lorong(dt: number, inp: Input) {
    const { f } = this; f.sx = lerp(f.sx, inp.x, damp(9, dt)); f.sy = lerp(f.sy, inp.y, damp(9, dt)); f.burn = lerp(f.burn, inp.burner ? 0.8 : 0.2, damp(3, dt)); this.maju += LAJU * (1 + 0.35 * smooth(0.2, 0.8, f.burn)) * dt
    this.vu += (f.sx * 400 - this.vu * 3.8) * dt; this.vw += (-f.sy * 300 - this.vw * 3.8) * dt; this.u += this.vu * dt; this.w += this.vw * dt; const r = Math.hypot(this.u, this.w); this.sentuh = Math.max(0, this.sentuh - dt)
    if (r > LORONG.bebas) { const k = LORONG.bebas / r, nx = this.u / r, ny = this.w / r, j = Math.max(0, this.vu * nx + this.vw * ny); this.u *= k; this.w *= k; this.vu -= nx * j * 1.5; this.vw -= ny * j * 1.5; if (j > 45 && !this.sentuh) { this.sentuh = 1; this.on.sentuh?.() } }
    this.taruh(dt); LORONG.pintu.forEach((a, i) => { if (this.maju > a - 430 && this.once(`p${i}`)) this.on.pintu?.(i) })
    this.gap = Math.max(0, this.gap - dt); if (this.ammo < 6 && (this.isi += dt / this.tune.reload) >= 1) { this.ammo++; this.isi = 0 }
    let best: Penjaga | null = null, d = 0.2; for (const p of this.penjaga) { const a = p.a - this.maju; if (p.padam || a < 80 || a > 460) continue; const s = Math.hypot(Math.atan((p.x - this.u) / a) - f.sx * 0.36, Math.atan((p.y + 14 - this.w) / a) + f.sy * 0.24) * (p === this.incar ? 0.7 : 1); if (s < d) { d = s; best = p } } if (best !== this.incar) { this.incar = best; this.kunci = 0 } else if (best) this.kunci = Math.min(1, this.kunci + dt / 0.7)
    for (const p of this.penjaga) if (p.padam) p.padam += dt
    for (const m of this.roket) { m.t += dt; const laju = 220 + 260 * m.t; if (m.ke) { const k = Math.min(1, (dt * laju) / Math.max(1, m.ke.a - m.a)); m.u += (m.ke.x - m.u) * k; m.w += (m.ke.y + 14 - m.w) * k; if (m.a + laju * dt >= m.ke.a) { m.t = 9; if (!m.ke.padam) { m.ke.padam = 0.01; this.ditembak++; this.on.padam?.(m.ke) } } } m.a += (laju + LAJU) * dt } this.roket = this.roket.filter(m => m.t < 3)
    if (this.maju > LORONG.panjang - 260) { this.phase = 'masuk'; this.t = 0; this.letakkan(); this.on.masuk?.() }
  }

  // --- babak B: duel
  /** jet dan Cermin di tempat awal duelnya: Jantung di belakang Cermin */
  private letakkan() { const { f, e } = this; f.pos.copy(PUSAT).add(v.set(0, 20, 820)); f.yaw = f.pitch = f.bank = 0; f.speed = ALAP.cruise; f.vel.set(0, 0, -ALAP.cruise); e.pos.copy(PUSAT).add(v.set(0, 40, 330)); e.vel.set(0, 0, 0); e.yaw = Math.PI; e.bank = e.pitch = e.spin = 0 }
  fire(): boolean {
    if (this.phase === 'lorong') { if (this.ammo <= 0 || this.gap > 0) return false; this.ammo--; this.gap = 0.3; this.roket.push({ a: this.maju + 6, u: this.u, w: this.w - 3, t: 0, ke: this.kunci >= 1 ? this.incar : null }); return true }
    if (this.phase === 'duel') return this.T.fire()
    if (this.phase === 'diam' && this.t > SIAP) { this.phase = 'tembak'; this.t = 0; this.misil.copy(this.f.pos); this.on.lepas?.(); return true } return false
  }
  roll() { if (!this.f.roll()) return false; if (this.phase === 'duel') this.d.rolled(); return true }
  // --- babak C dan akhirnya
  private hadap() { const { f, e } = this; v.subVectors(f.pos, PUSAT).setY(0); if (v.lengthSq() < 1) v.set(0, 0, 1); v.normalize(); f.pos.copy(PUSAT).addScaledVector(v, 545); f.yaw = Math.atan2(v.x, v.z); f.pitch = f.bank = f.turn = f.sx = f.sy = f.burn = 0; f.vel.set(0, 0, 0); e.pos.copy(PUSAT).addScaledVector(v, 425); e.pos.y += 4; e.yaw = f.yaw + Math.PI; e.pitch = e.bank = e.spin = 0; e.vel.set(0, 0, 0); e.sasaran = e.lengah = false; this.arah.copy(v) }
  /** dari Jantung ke pemain */ arah = new THREE.Vector3(0, 0, 1)
  /** kiri, kanan, kiri, lalu diam sebentar; berulang selama pemain menunggu */
  private salam() { const k = (this.t - 1.6) % 7.5, g = (a: number) => smooth(a, a + 0.5, k) * (1 - smooth(a + 0.6, a + 1.1, k)); return this.t < 1.6 ? 0 : 0.62 * (g(0) - g(1.1) + g(2.2)) }
  step(dt: number, inp: Input) {
    const { f, e } = this; this.t += dt; if (this.hidup) this.time += dt; const P = this.phase
    if (P === 'lorong') return this.lorong(dt, inp)
    if (P === 'masuk') { if (this.t > LAMA.masuk) { this.phase = 'duel'; this.t = 0; this.f.frame.turn = 0.96; this.letakkan(); this.d.mulai(1, this.mauLatih) } return }
    if (P === 'duel') { this.d.step(dt, inp); return }
    if (P === 'gugur') { f.fall(dt); { v.subVectors(f.pos, PUSAT); const r = v.length() || 1; if (r > 1100) f.pos.addScaledVector(v, 1100 / r - 1) } gerakCermin(e, f, { a: 120, b: 60, y: 60, max: 90 }, dt); return }
    f.step(0, { ...inp, x: 0, y: 0, burner: false }); f.vel.set(0, 0, 0); f.rollWait = Math.max(0, f.rollWait - dt); f.pitch = 0.01 * Math.sin(this.t * 1.3); f.bank = 0.03 * Math.sin(this.t * 0.9)
    if (P === 'benteng') { if (this.t > LAMA.benteng) { this.phase = 'diam'; this.t = 0; this.checkpoint = 4; this.on.diam?.() } }
    else if (P === 'diam') e.bank = lerp(e.bank, this.salam(), damp(5, dt))
    else if (P === 'tembak') { const k = Math.min(1, this.t / LAMA.tembak); e.bank = lerp(e.bank, 0, damp(3, dt)); e.pitch = -0.26 * smooth(1.05, 1.5, this.t) * (1 - smooth(1.7, 2.2, this.t)); this.misil.lerpVectors(f.pos, e.pos, k * k); if (k >= 1) { this.phase = 'jatuh'; this.t = 0; this.on.jatuh?.() } }
    else if (P === 'jatuh') { const s = Math.min(1, this.t / 3); e.vel.set(this.arah.z * 14, -10 - 62 * s * this.t * 0.5, -this.arah.x * 14); e.pos.addScaledVector(e.vel, dt); e.bank += (0.5 + 1.7 * s) * dt; e.pitch = lerp(e.pitch, -0.9, damp(0.5, dt)); if (this.t > LAMA.jatuh) { this.phase = 'retak'; this.t = 0; this.on.retak?.() } }
    else if (P === 'retak') { if (this.t > LAMA.retak) { this.phase = this.tanpaLangit ? 'selesai' : 'langit'; this.t = 0; this.on.langit?.(); if (this.tanpaLangit) this.on.selesai?.() } } else if (P === 'langit' && this.t > LAMA.langit) { this.phase = 'selesai'; this.on.selesai?.() }
  }
}

export type Habit = HabitDuel
export const HABITS: Record<string, Habit> = { rapi: { at: 0.45, spread: 0, shake: 0, lag: 0.1, tembak: 'tepat' }, biasa: { at: 0.5, spread: 0.45, shake: 0.2, lag: 0.3, tembak: 'tepat' }, jempol: { at: 0.52, spread: 0.75, shake: 0.35, lag: 0.45, tembak: 'tepat' }, kikuk: { at: 0.6, spread: 1.1, shake: 0.45, lag: 0.7, tembak: 'tepat' }, /** seperti orang bermain dengan jempol */ manusia: { at: 0.5, spread: 0.7, shake: 0.4, lag: 0.45, tembak: 'tepat', manusia: { penuh: 0.8, lambat: 3.5, bingung: 0.7, salah: 0.3 } }, pemula: { at: 0.55, spread: 1, shake: 0.55, lag: 0.7, tembak: 'tepat', manusia: { penuh: 0.72, lambat: 2.4, bingung: 1.1, salah: 0.45 } }, liar: { at: -1, spread: 0, shake: 0.2, lag: 0.3, tembak: 'liar' }, lurus: { at: 0.5, spread: 0.3, shake: 0.2, lag: 0.3, tembak: 'tepat', lurus: true }, lupa: { at: 0.5, spread: 0.3, shake: 0.2, lag: 0.3, tembak: 'tepat', lupa: true }, diam: { at: -1, spread: 0, shake: 0, lag: 0, tembak: 'tidak', diam: true } }
export function makePilot(g: Jantung, h: Habit, act: { roll(): void; fire(): void }, seed = 1, /** di lorong juga menembak */ galak = false) {
  let t = 0, tunggu = 0; const nol: Input = { x: 0, y: 0, ax: 0, ay: 0, burner: false, top: false, cockpit: false }, duel = pilotDuel(h, seed)
  return (dt: number): Input => {
    t += dt; tunggu -= dt; const o = { ...nol }; if (h.diam) return o; const goyang = (k: number) => h.shake * Math.sin(t * k + seed) * Math.sin(t * k * 0.4 + seed * 2)
    if (g.phase === 'lorong') { o.x = clamp(-g.u / 60 + goyang(1.3) + 0.4 * Math.sin(t * 0.7), -1, 1); o.y = clamp(g.w / 60 + goyang(1.7), -1, 1); if (galak) { o.x = clamp((62 - g.u) / 30, -1, 1) + 0.5; o.y = clamp((g.w + 5) / 40, -1, 1) } if ((galak || h.tembak === 'liar') && g.kunci >= 1 && tunggu < 0) { act.fire(); tunggu = 1 } return o }
    if (g.phase === 'diam') { if (g.t > 5 && h.tembak !== 'tidak') act.fire(); return o } return g.phase === 'duel' ? duel(g.d, dt, o, act) : o
  }
}
