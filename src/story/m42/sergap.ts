// Aturan misi 4.2 Tamu Tak Diundang, tanpa DOM: tiga pos pengintai, penyergapan, bertahan dari Cermin, lalu keluar lewat air terjun.
import * as THREE from 'three'
import { TUNING, type Level } from '../../difficulty'
import { ALAP, Flight, clamp, damp, lerp, type Input } from '../../flight'
import { heightAt } from '../../world'
import type { Kawan } from '../skuadron'
import { Tempur, gerakCermin, wrap, type Benda, type Musuh } from '../tempur'
import { ARENA, AWAN, CELAH, POS, TERJUN } from './tepui'

const FRAME = { ...ALAP, cruise: 132, burner: 215, turn: 0.86, margin: 50, floor: 18, brave: 0.6, ceiling: 560 }
export const NAMA: Kawan[] = ['zainab', 'cole', 'mateo', 'hana']
export type Fase = 'pos' | 'jebakan' | 'sergap' | 'datang' | 'cermin' | 'celah' | 'selesai' | 'gagal'
/** adegan: mata pos membuka, lingkaran kapal naik dari awan, lalu skuadron kedua membeku satu per satu */
export const FILM = { mata: 3, lingkar: 6.6, beku: [7.2, 8.5, 9.5, 9.8, 10.9, 12.6], habis: 15.2 }
/** adegan Cermin naik dari bawah */ export const TIBA = 5.6
export const BERTAHAN = 90
export interface Teman extends Benda { nama: Kawan; bank: number; pitch: number; /** 0..1 terbungkus */ balut: number; beku: boolean }
const v = new THREE.Vector3(), w = new THREE.Vector3(), diam: Input = { x: 0, y: 0, ax: 0, ay: 0, burner: false, top: false, cockpit: false }

export class Sergap {
  f = new Flight({ ...FRAME }); T: Tempur; phase: Fase = 'pos'; t = 0; time = 0; checkpoint = 0
  pos: { m: Musuh; buka: number; hancur: boolean; kosong: boolean }[] = []
  kawan: Teman[] = NAMA.map(nama => ({ nama, pos: new THREE.Vector3(), vel: new THREE.Vector3(), yaw: 0, bank: 0, pitch: 0, balut: 0, beku: false }))
  /** enam pilot muda; beku = detik sejak membeku */ kedua = Array.from({ length: 6 }, () => ({ pos: new THREE.Vector3(), yaw: 0, bank: 0, beku: -1 }))
  gel = 0; /** serangan sedang berlangsung */ private sendiri = 0; private jeda = 0; private aktif = false; terburuk = 0; hilang = 0
  cermin: Musuh | null = null; /** detik menghadapi Cermin */ lawan = 0; kena = 0; elak = 0; pola: 'buntut' | 'depan' | 'jajar' = 'buntut'; private polaT = 0; private cincin = 0; private wing = 1
  private told = new Set<string>(); private rockT = 0; diTirai = 0
  busy = () => false
  on: { pos?(i: number, kosong: boolean): void; jebakan?(): void; beku?(i: number): void; sergap?(): void; gelombang?(n: number, siapa: Teman[]): void; bersih?(n: number): void; terbungkus?(k: Teman): void; hangat?(k: Teman): void; datang?(): void; lawan?(): void; elak?(mine: boolean): void; pola?(p: 'buntut' | 'depan' | 'jajar'): void; celah?(): void; tirai?(): void; kenaLagi?(): void; bantu?(): void; out?(): void; gagal?(): void } = {}
  constructor(public level: Level) { this.T = new Tempur(this.f, TUNING[level].hold); this.reset() }
  get tune() { return TUNING[this.level].tepui }
  get tempur() { return this.phase === 'pos' || this.phase === 'sergap' || this.phase === 'cermin' }
  get terbang() { return this.tempur || this.phase === 'celah' }
  get film() { return this.phase === 'jebakan' || this.phase === 'datang' }
  get target() { return this.pos.find(p => !p.hancur && !p.kosong) }
  /** kawan yang sedang dikejar */ get terancam() { return this.kawan.filter(k => !k.beku && this.T.hidup(k).length > 0) }
  private once(k: string) { if (this.told.has(k)) return false; this.told.add(k); return true }

  reset(level = this.level, from = 0) {
    this.level = level; this.checkpoint = from; this.told.clear(); this.t = this.gel = this.jeda = this.lawan = this.elak = this.polaT = this.cincin = this.rockT = this.diTirai = 0; this.aktif = false; if (!from) this.time = this.terburuk = this.hilang = 0; this.kena = this.beruntun = 0
    const f = (this.f = new Flight({ ...FRAME })), T = (this.T = new Tempur(f, TUNING[level].hold)); this.cermin = null; this.pola = 'buntut'; T.on = this.kait
    f.pos.set(6150, 360, from ? 6900 : 9150); f.yaw = 0; for (const k of this.kawan) { k.balut = 0; k.beku = false }
    this.pos = POS.map((p, i) => ({ m: T.tambah('pos', v.set(p.x, p.y + 58, p.z), { hp: this.tune.pos, sasaran: !from && i === 0 }), buka: from ? 1 : 0, hancur: from > 0 && i < 2, kosong: from > 0 && i === 2 }))
    this.kedua.forEach((k, i) => { k.beku = from ? 99 : -1; k.bank = 0 }); this.temani(0); if (from) this.gantung()
    this.phase = from === 0 ? 'pos' : from === 1 ? 'sergap' : 'cermin'; if (from === 1) this.jeda = 2.5; if (from === 2) this.panggil()
  }
  /** kena berturut-turut tanpa lolos: sesudah empat kali cincinnya melambat dan panduannya muncul lagi */ beruntun = 0
  get lambat() { return this.tune.cermin.lambat * (this.beruntun >= 4 ? 1.5 : 1) }
  kait: Tempur['on'] = {}
  /** gambar dan bunyi dipasang dari luar; aturannya menumpang di sini */
  pasang(o: Tempur['on']) { this.kait = { ...o, jatuh: (e, mine) => { o.jatuh?.(e, mine); if (e.jenis === 'pos') this.posKena(e) }, hindar: n => { o.hindar?.(n); this.beruntun = 0 }, kena: n => { o.kena?.(n); if (this.phase === 'cermin') { this.kena++; this.beruntun++; this.lawan = Math.max(0, this.lawan - 8); this.on.kenaLagi?.() } }, elak: (e, mine) => { o.elak?.(e, mine); this.elak++; this.on.elak?.(mine) } }; this.T.on = this.kait }
  private posKena(e: Musuh) { const i = this.pos.findIndex(p => p.m === e), p = this.pos[i]; if (i < 2) { p.hancur = true; this.on.pos?.(i, false); this.pos[i + 1].m.sasaran = true } else { p.kosong = true; this.phase = 'jebakan'; this.t = 0; this.on.pos?.(i, true); this.on.jebakan?.() } }

  lewatiFilm() { if (this.phase === 'jebakan') this.t = Math.max(this.t, FILM.habis - 0.05); else if (this.phase === 'datang') this.t = Math.max(this.t, TIBA - 0.05) }
  step(dt: number, inp: Input) {
    const { f, T } = this; this.t += dt; if (this.phase !== 'gagal' && this.phase !== 'selesai') this.time += dt
    let mau = inp; if (!this.terbang) mau = { ...diam, x: this.phase === 'selesai' ? clamp(wrap(f.yaw - 0) * 1.4 + (f.pos.x - CELAH.x) / 90, -0.7, 0.7) : 0, y: clamp((f.pos.y - (this.phase === 'selesai' ? CELAH.y : 400)) / 120, -0.5, 0.5), burner: this.phase === 'selesai' }
    f.slot = f.sheer = this.phase === 'selesai' || (this.phase === 'celah' && Math.abs(f.pos.x - CELAH.x) < 130 && f.pos.z < CELAH.z0 + 700); if (f.slot) f.frame.margin = CELAH.dasar + 40; else f.frame.margin = FRAME.margin
    f.step(dt, mau); this.pagar(dt); const bawah = AWAN + 55 - f.pos.y; if (bawah > 0) { f.pos.y += bawah * 1.6 * dt; f.pitch += Math.min(0.8, bawah * 0.02) * dt }
    this.temani(dt); T.boleh = this.phase === 'sergap'; T.step(dt, this.tempur)
    if (this.phase === 'pos') this.pos.forEach(p => { if (p.hancur) p.buka = Math.min(1, p.buka + dt) })
    else if (this.phase === 'jebakan') this.jebakan(dt); else if (this.phase === 'sergap') this.sergap(dt); else if (this.phase === 'datang') { this.cerminTiba(dt); if (this.t > TIBA) { this.phase = 'cermin'; this.t = this.lawan = 0; this.checkpoint = 2; this.on.lawan?.() } }
    else if (this.phase === 'cermin' || this.phase === 'celah') this.duel(dt)
  }
  private pagar(dt: number) { const { f } = this, c = this.phase === 'celah' ? { x: 6150, z: 4600, r: 3300 } : { ...ARENA, r: this.phase === 'cermin' ? 2300 - 700 * clamp((this.lawan - 50) / 30, 0, 1) : 2900 }, dx = f.pos.x - c.x, dz = f.pos.z - c.z, d = Math.hypot(dx, dz) - c.r; if (d > 0 && this.phase !== 'selesai') f.yaw += clamp(wrap(Math.atan2(dx, dz) - f.yaw), -1, 1) * dt * Math.min(1.3, 0.3 + d / 450) }

  // --- kawan dan skuadron kedua
  private temani(dt: number) {
    const { f } = this, T = this.T.clock, s = Math.sin(f.yaw), c = Math.cos(f.yaw), tenang = this.phase === 'pos' || this.phase === 'jebakan'
    this.kawan.forEach((k, i) => {
      if (k.beku) { v.set(k.pos.x - ARENA.x, 0, k.pos.z - ARENA.z); const d = v.length() || 1; v.multiplyScalar((d < 2300 ? 70 : 0) / d); v.y = 5; k.vel.lerp(v, damp(0.8, dt)); k.pos.addScaledVector(k.vel, dt); k.pos.y = Math.max(k.pos.y, heightAt(k.pos.x, k.pos.z) + 50); if (k.vel.lengthSq() > 9) k.yaw += wrap(Math.atan2(-k.vel.x, -k.vel.z) - k.yaw) * damp(1, dt); k.bank = 0.3 * Math.sin(T + i); return } // berlapis damar sebagian: mundur tertatih, dan kembali sesudah serangannya habis
      if (tenang) { const b = [-95, 95, -190, 190][i], a = [60, 30, -40, -70][i]; w.set(f.pos.x - s * a + c * b, f.pos.y + 14 + 8 * i, f.pos.z - c * a - s * b) }
      else { const q = T * 0.16 + i * 1.57, R = 760 + 130 * Math.sin(T * 0.11 + i); w.set(ARENA.x + Math.cos(q) * R, 400 + 40 * Math.sin(T * 0.3 + i * 2), ARENA.z + 100 + Math.sin(q * 1.0) * R) }
      w.y = Math.max(w.y, heightAt(w.x, w.z) + 60); if (!dt) { k.pos.copy(w); k.vel.set(-s * 130, 0, -c * 130); k.yaw = f.yaw; return }
      v.subVectors(w, k.pos).multiplyScalar(0.9); if (tenang) v.addScaledVector(f.vel, 0.95); const max = tenang ? 260 : 135; if (v.length() > max) v.setLength(max); k.vel.lerp(v, damp(1.8, dt)); k.pos.addScaledVector(k.vel, dt); k.pos.y = Math.max(k.pos.y, heightAt(k.pos.x, k.pos.z) + 40)
      const r = wrap(Math.atan2(-k.vel.x, -k.vel.z) - k.yaw); k.yaw += r * damp(3, dt); k.bank = lerp(k.bank, clamp(r * 2, -0.9, 0.9) + (this.T.hidup(k).length ? 0.35 * Math.sin(T * 3 + i) : 0), damp(3, dt)); k.pitch = Math.atan2(k.vel.y, Math.hypot(k.vel.x, k.vel.z) || 1) * 0.7
    })
    this.kedua.forEach((k, i) => { if (k.beku >= 0) { if (dt) k.beku += dt; return } const b = (i % 2 ? 1 : -1) * (150 + 45 * i), a = -190 - 30 * i; w.set(f.pos.x - s * a + c * b, f.pos.y + 50 + 10 * (i % 3), f.pos.z - c * a - s * b); w.y = Math.max(w.y, heightAt(w.x, w.z) + 60); if (dt) k.pos.lerp(w, damp(1.6, dt)); else k.pos.copy(w); k.yaw += wrap(f.yaw - k.yaw) * (dt ? damp(2, dt) : 1); k.bank = f.bank * 0.7 })
  }
  /** keenamnya tergantung di depan air terjun besar di sisi pos ketiga */
  gantung() { const t = TERJUN[4]; this.kedua.forEach((k, i) => { k.pos.set(t.x + [-150, 90, -40, 170, -230, 30][i], 330 + [40, 90, -20, 10, 70, 130][i], t.z + 130 + [60, 0, 120, 90, 20, 170][i]); k.yaw = 0.5 * Math.sin(i * 2.3); k.bank = 0.3 * Math.sin(i * 4.1) }) }

  // --- jebakan
  private jebakan(dt: number) {
    const { T } = this, p = this.pos[2]; p.buka = Math.min(1, p.buka + dt / 1.6)
    if (this.t > FILM.mata && this.once('lingkar')) { for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; T.tambah('kecil', v.set(ARENA.x + Math.cos(a) * 760, 40, ARENA.z - 300 + Math.sin(a) * 760), { state: 'diam', yaw: Math.atan2(Math.cos(a), Math.sin(a)) }) } this.kedua.forEach(k => (k.beku = -1)) }
    if (this.t > FILM.mata) for (const e of T.foes) if (e.jenis === 'kecil') { e.pos.y = lerp(e.pos.y, 400, damp(1.1, dt)); e.t = 0 }
    if (this.t > FILM.lingkar && this.once('gantung')) this.gantung(); FILM.beku.forEach((t, i) => { if (this.t > t && this.once(`beku${i}`)) { this.kedua[i].beku = 0; this.on.beku?.(i) } }); if (this.t > FILM.lingkar) this.kedua.forEach((k, i) => { if (k.beku < 0) k.beku = -1 })
    if (this.t > FILM.habis) { this.kedua.forEach(k => { if (k.beku < 0) k.beku = 20 }); this.phase = 'sergap'; this.checkpoint = 1; this.t = 0; this.gel = 0; this.jeda = 2.5; this.f.pos.set(6150, 420, 6900); this.f.yaw = 0; this.f.speed = 150; this.T.mundurkan(); this.temani(0); this.on.sergap?.() }
  }
  // --- penyergapan: tiap serangan memilih kawan yang berbeda
  private sergap(dt: number) {
    const { T } = this, S = this.tune.serang; let n = 0
    for (const k of this.kawan) { if (k.beku) continue; const e = T.hidup(k).filter(e => e.state === 'kejar' && e.t > 2.5); k.balut = clamp(k.balut + (e.length ? (e.length > 1 ? 1.35 : 1) / this.tune.balut : -0.05) * dt, 0, 1); this.terburuk = Math.max(this.terburuk, k.balut); if (k.balut > 0.6 && this.once(`${k.nama}${this.gel}`)) this.on.hangat?.(k); if (k.balut >= 1) { k.beku = true; this.hilang++; for (const x of T.hidup(k)) { x.ke = null; x.state = 'datang' } this.on.terbungkus?.(k); if (this.kawan.filter(q => q.beku).length >= 2) { this.phase = 'gagal'; this.t = 0; if (T.shot) T.shot.live = false; this.on.gagal?.(); return } } n += e.length }
    // yang tersisa hanya mengejar pemain: sebentar lagi mereka pergi sendiri
    if (T.hidup().length) { this.jeda = 3; const sisa = T.hidup().every(e => !e.ke); this.sendiri = sisa ? this.sendiri + dt : 0; if (this.sendiri > 16 && !T.shot) T.mundurkan(); return }
    if (this.aktif) { this.aktif = false; this.on.bersih?.(this.gel); if (this.gel >= S.length) { this.jeda = 1.6; } }
    if ((this.jeda -= dt) > 0) return
    if (this.gel >= S.length) { if (this.busy()) return; for (const k of this.kawan) { k.beku = false; k.balut = 0 } this.phase = 'datang'; this.t = 0; this.panggil(); this.on.datang?.(); return }
    const [siapa, aku] = S[this.gel++]; this.aktif = true; const pilih: Teman[] = []
    for (const [i, jumlah] of siapa) { const k = this.kawan[i].beku ? this.kawan.find(q => !q.beku && !pilih.includes(q))! : this.kawan[i]; pilih.push(k); for (let j = 0; j < jumlah; j++) T.tambah('kecil', v.copy(k.pos).add(w.set(Math.sin(k.yaw + j) * 420, 110 + 30 * j, Math.cos(k.yaw + j) * 420)), { ke: k }) }
    for (let j = 0; j < aku; j++) T.tambah('kecil', v.set(this.f.pos.x + Math.sin(this.f.yaw + 0.5 - j) * 900, this.f.pos.y + 90, this.f.pos.z + Math.cos(this.f.yaw + 0.5 - j) * 900)); this.on.gelombang?.(this.gel, pilih)
  }

  // --- Cermin
  private panggil() { const { f, T } = this; T.mundurkan(); const e = T.tambah('cermin', v.copy(f.pos).add(w.set(-Math.sin(f.yaw) * 330 - Math.cos(f.yaw) * 260, -330, -Math.cos(f.yaw) * 330 + Math.sin(f.yaw) * 260)), { hp: 1, sasaran: false, yaw: f.yaw }); e.r = 16; this.cermin = e; this.lawan = 0; this.pola = 'buntut'; this.polaT = 0; this.cincin = 0 }
  private cerminTiba(dt: number) { const { f } = this, e = this.cermin!, k = clamp(this.t / TIBA, 0, 1); const s = Math.sin(f.yaw), c = Math.cos(f.yaw), n = 1 - (1 - Math.min(1, k * 1.15)) ** 3; e.pos.set(f.pos.x - s * 240 - c * 90, f.pos.y - 60 + 118 * n, f.pos.z - c * 240 + s * 90); e.vel.copy(f.vel); e.yaw = f.yaw; e.pitch = 0.5 * (1 - n); e.bank = 0; void dt }
  private duel(dt: number) {
    const { f, T } = this, e = this.cermin!, C = this.tune.cermin; if (!T.heavy) this.lawan += dt; this.polaT += dt; // hitungannya hanya maju selama pemain lolos T.boleh = false
    const tahap = this.lawan < 30 ? 0 : this.lawan < 60 ? 1 : 2, lama = { buntut: tahap === 1 ? 11 : 9, depan: 6.5, jajar: 7 }[this.pola]
    if (this.polaT > lama && !T.shot && !e.spin) { const urut: (typeof this.pola)[] = this.pola === 'buntut' ? [tahap === 2 && this.once(`jajar${Math.floor(this.lawan / 25)}`) ? 'jajar' : 'depan'] : ['buntut']; this.pola = urut[0]; this.polaT = 0; this.cincin = 0; this.wing = -this.wing; this.on.pola?.(this.pola) }
    const g = T.clock; e.sasaran = this.pola === 'depan'
    if (this.pola === 'buntut') gerakCermin(e, f, { a: -200, b: 34 * Math.sin(g * 0.7), y: 22, kaku: 1.5 }, dt)
    else if (this.pola === 'depan') gerakCermin(e, f, { a: 260 + 60 * Math.sin(g * 0.8), b: 95 * Math.sin(g * 1.15), y: 20 + 42 * Math.sin(g * 0.9), kaku: 1.3 }, dt)
    else gerakCermin(e, f, { a: 60, b: 46 * this.wing, y: 6, kaku: 2.4, bank: f.bank }, dt)
    if (this.pola === 'jajar' && tahap === 2 && !T.shot && !this.cincin && this.polaT > 2.6) { this.cincin = 1; T.tembak(e, this.lambat) }
    // cincinnya lambat sekali, dan sesudah tiap roll ia mundur lalu mencoba lagi
    if (this.pola === 'buntut' && !T.shot && this.polaT > 1.8 + this.cincin * C.jeda && this.cincin < (tahap === 1 ? 2 : 1) + (this.level === 'ace' && tahap === 2 ? 1 : 0) && e.pos.distanceTo(f.pos) < 420) { this.cincin++; T.tembak(e, this.lambat); if (this.beruntun >= 4) this.on.bantu?.() }
    if (this.lawan > 24 && this.once('cole')) { const k = this.kawan[1]; T.bantu(v.copy(e.pos).add(w.set(260, 130, 200)), e); void k }
    if (this.phase === 'cermin' && this.lawan >= BERTAHAN) { this.phase = 'celah'; this.t = 0; this.on.celah?.() }
    if (this.phase === 'celah' && f.pos.z < CELAH.z0 + 60 && Math.abs(f.pos.x - CELAH.x) < CELAH.half + 20 && f.pos.y < 590) { this.phase = 'selesai'; this.t = 0; if (T.shot) T.shot.live = false; this.on.tirai?.(); this.on.out?.() }
  }
  /** jarak ke tirai air, untuk menuntun jet lurus ke celahnya */
  get sisa() { return this.f.pos.z - CELAH.z0 }
}

export interface Habit { at: number; spread: number; shake: number; slow: number; lag?: number; diam?: boolean; tinggi?: boolean; damai?: boolean }
export const HABITS: Record<string, Habit> = { rapi: { at: 0.5, spread: 0, shake: 0, slow: 0.8 }, biasa: { at: 0.55, spread: 0.45, shake: 0.2, slow: 2 }, goyah: { at: 0.6, spread: 0.9, shake: 0.42, slow: 3.2 }, jempol: { at: 0.6, spread: 0.7, shake: 0.3, slow: 2.6, lag: 0.28 }, kikuk: { at: 0.6, spread: 0.9, shake: 0.42, slow: 3.6, lag: 0.4 }, damai: { at: 0.5, spread: 0.2, shake: 0.1, slow: 9, damai: true }, tinggi: { at: 0.5, spread: 0.2, shake: 0.1, slow: 2, tinggi: true }, diam: { at: 0, spread: 0, shake: 0, slow: 9, diam: true, damai: true } }
export function makePilot(g: Sergap, h: Habit, on: { roll(): void; fire(): void }, seed = 1) {
  let t = 0, r = seed * 7919, id: unknown = null, when = 0, wait = 1; const late: Input[] = [], rnd = () => (r = (r * 16807) % 2147483647) / 2147483647
  return (dt: number): Input => {
    t += dt; const { f, T } = g, s = T.shot, nol: Input = { x: 0, y: 0, ax: 0, ay: 0, burner: false, top: false, cockpit: false }; if (h.diam) return nol
    if (s?.live && s !== id) { id = s; when = h.at + (rnd() - 0.5) * h.spread } if (s?.live && s.tti < when && !f.rollWait) on.roll()
    wait -= dt; if (!h.damai && T.lock >= 1 && wait < 0) { on.fire(); wait = h.slow }
    let x = ARENA.x + Math.cos(t * 0.3) * 600, z = ARENA.z + Math.sin(t * 0.3) * 600, y = 420, burner = false
    if (g.phase === 'pos') { const p = g.target; if (p) { x = p.m.pos.x; z = p.m.pos.z; y = p.m.pos.y + 40; const d = Math.hypot(x - f.pos.x, z - f.pos.z); if (d < 230) { x = f.pos.x - Math.sin(f.yaw + 0.9) * 500; z = f.pos.z - Math.cos(f.yaw + 0.9) * 500; y = 460 } } }
    else if (g.phase === 'celah') { x = CELAH.x; z = f.pos.z > CELAH.z0 + 900 && Math.abs(f.pos.x - CELAH.x) > 60 ? CELAH.z0 + 800 : CELAH.z0 - 400; y = CELAH.y; burner = f.pos.z > CELAH.z0 + 1500 }
    else { const e = T.foes.filter(e => e.sasaran && e.state !== 'jatuh' && e.state !== 'mundur' && e.jenis !== 'pos').map(e => ({ e, k: e.pos.distanceTo(f.pos) - (e.ke ? 900 + 700 * (e.ke as Teman).balut : 0) })).sort((a, b) => a.k - b.k)[0]?.e; if (e && !h.damai) { const d = e.pos.distanceTo(f.pos), l = d / 230; if (d > 170) { x = e.pos.x + e.vel.x * l * 0.4; z = e.pos.z + e.vel.z * l * 0.4; y = e.pos.y } else { x = f.pos.x - Math.sin(f.yaw + 0.8) * 500; z = f.pos.z - Math.cos(f.yaw + 0.8) * 500 } burner = d > 1000 } }
    const e = wrap(Math.atan2(-(x - f.pos.x), -(z - f.pos.z)) - f.yaw), n = (k: number) => h.shake * Math.sin(t * k + seed) * Math.sin(t * k * 0.4 + seed * 2), out: Input = { ...nol, x: clamp(-e * (h.lag ? 1.6 : 2.4) + n(2), -1, 1), y: h.tinggi ? -1 : clamp((f.pos.y - y) / 80 + n(1.7), -1, 1), burner: burner && !s }
    if (!h.lag) return out; late.push(out); return late.length > h.lag / dt ? late.shift()! : late[0]
  }
}
