// Aturan misi 6.4 Longhorn: mengawal Cole menembus hujan pecahan armada sampai ke batas udara. Tidak ada musuh, dan satu kali kena berarti gagal. Tanpa DOM.
// Jalurnya lurus ke -z. s = meter yang sudah ditempuh, lat = meter ke kanan. Cole selalu terbang di depan, di jalan yang aman.
import * as THREE from 'three'
import type { Level } from '../../difficulty'
import { Flight, clamp, damp, lerp, type Input } from '../../flight'
import { CELL, N, fbm, rng, smooth, type Shape } from '../../world'
import { AMBER_WING, LONGHORN } from '../f6/angka'
import { wrap } from '../m11/course'
import type { Selamat52 } from '../save'

export const MULAI = { x: 6144, z: 11800 }, LEBAR = 300, BAWAH = 110, ATAS = 560
/** dataran rendah dan laut yang bergantian: kota-kotanya dilihat dari atas */
export const setengahBumi: Shape = H => { for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const u = i / N, v = j / N, h = fbm(u, v, 5, 5, 641) * 190 + 14 + 22 * fbm(u, v, 24, 3, 642); H[j * N + i] = h > 0 ? Math.min(74, h * 0.8) : Math.max(-70, h * 2) } }
export type Fase = 'latihan' | 'hujan' | 'bangkai' | 'bantuan' | 'naik' | 'serah' | 'selesai' | 'gagal'
export const RUAS = ['hujan', 'bangkai', 'bantuan', 'naik', 'serah'] as const
/** letak awal tiap ruas (m) */
export const DARI = [2600, 7300, 12400, 16700, 21400], AKHIR = 21400
/** pecahan yang jatuh tegak: tiangnya menyala dulu, lalu ia lewat di semua ketinggian */
export interface Jatuhan { id: number; s: number; lat: number; r: number; t: number; tanda: number; jenis: number; lewat: boolean }
export interface Bangkai { s: number; lat: number; y: number; r: number; jenis: number; yaw: number }
/** dinding pecahan dengan satu lubang */
export interface Dinding { s: number; lat: number; y: number; r: number; buka: boolean; t: number }
const v = new THREE.Vector3(), SELANG = new THREE.Vector3(0, -20, 95), KAIT = new THREE.Vector3(34, -8, 34)

export class Longhorn {
  f = new Flight({ ...AMBER_WING }); phase: Fase = 'latihan'; time = 0; t = 0; s = 0; lat = 0; checkpoint = 0; ulang = 0; jatuhan: Jatuhan[] = []; bangkai: Bangkai[] = []; dinding: Dinding[] = []
  /** Cole di depan */ cole = { pos: new THREE.Vector3(), yaw: 0, pitch: 0, bank: 0, lat: 0, y: 260 }; /** Togar atau Laras di ruas bantuan */ bantu = { ada: false, pos: new THREE.Vector3(), bank: 0 }
  /** 0..1 tangki dari Laras, dan mesin yang siap dilontarkan */ isi = 0; kait = 0; penuh = false; dalam = false; latih = 0; naik = 0; /** mesin yang sudah dilontarkan: detik sejak lepas */ lontar = -1
  private seri = 0; private next = 0; private awal = 0; private r = rng(1)
  on: { latih?(n: number, ok: boolean): void; ruas?(n: number): void; tanda?(j: Jatuhan): void; lewat?(): void; dinding?(): void; buka?(d: Dinding): void; isi?(k: number): void; penuh?(): void; siap?(): void; lontar?(): void; gagal?(): void; selesai?(): void; rapat?(): void } = {}
  constructor(public level: Level, public siapa: Selamat52) { this.reset() }
  get tune() { return LONGHORN[this.level] }
  get flying() { return this.phase !== 'gagal' && this.phase !== 'selesai' }
  get ruas() { return RUAS.indexOf(this.phase as 'hujan') }
  z(s: number) { return MULAI.z - s }

  reset(level = this.level, from = 0) {
    this.level = level; const f = (this.f = new Flight({ ...AMBER_WING, ceiling: ATAS, margin: 60 })), s = from ? DARI[from - 1] : 0; this.phase = from ? RUAS[from - 1] : 'latihan'; this.t = this.latih = this.isi = this.kait = 0; this.penuh = this.dalam = false; this.lontar = -1; this.jatuhan = []; this.s = s; this.lat = 0; this.checkpoint = from; if (!from) { this.time = this.ulang = this.awal = 0 } else this.time = this.awal
    this.r = rng(640 + from * 31 + this.ulang * 7); this.next = s + (from ? 520 : 900); this.naik = from === 5 ? 1 : 0; f.pos.set(MULAI.x, from === 5 ? 1500 : 270, this.z(s)); f.yaw = 0; f.frame.ceiling = from === 5 ? 1700 : ATAS; this.susun(); const a = this.aman(s + 170); Object.assign(this.cole, { lat: a.lat, y: from === 5 ? 1510 : a.y }); this.bantu.ada = from === 3; this.bantu.pos.set(f.pos.x + 200, 330, this.z(s + 60)); this.gerakCole(0); if (from) this.penuh = from > 3 && this.siapa === 'laras'; if (this.penuh) f.frame.burner = 285
  }
  /** jalan aman di antara bangkai, juga jalan Cole */
  lajur(s: number) { return { lat: 165 * Math.sin((s - 7300) / 560) * smooth(7300, 7800, s) + 60 * Math.sin((s - 7300) / 231), y: 300 + 105 * Math.sin((s - 7300) / 700 + 0.6) } }
  private susun() {
    const r = rng(77), T = this.tune; this.bangkai = []; this.dinding = []; const tembok = [8900, 10400, 11700]
    for (let s = DARI[1] + 420; s < DARI[2] - 260; s += 96) { if (tembok.some(q => Math.abs(q - s) < 130)) continue; const a = this.lajur(s); for (let i = 0; i < 6; i++) { const q: Bangkai = { s: s + (r() - 0.5) * 60, lat: (r() - 0.5) * 2 * (LEBAR + 40), y: 96 + r() * 480, r: 24 + r() * 20, jenis: Math.floor(r() * 4), yaw: r() * 6.28 }; if (Math.hypot(q.lat - a.lat, q.y - a.y) > T.celah + q.r) this.bangkai.push(q) } }
    for (const s of tembok) { const a = this.lajur(s); this.dinding.push({ s, lat: a.lat, y: a.y, r: T.lubang * 1.15, buka: true, t: 9 }) }
    if (this.siapa === 'togar') { let lat = 0, y = 280; for (let s = DARI[2] + 900; s < DARI[3] - 240; s += T.dinding) { const k = r() < 0.5 ? -1 : 1; lat = clamp(lat + k * (95 + r() * 75), -190, 190); if (Math.abs(lat) > 185) lat *= 0.3; y = 210 + r() * 170; this.dinding.push({ s, lat, y, r: T.lubang, buka: false, t: 0 }) } }
  }
  /** tempat aman di depan: dipakai Cole, petunjuk, dan pilot uji */
  aman(s: number): { lat: number; y: number } {
    if (s >= DARI[1] + 200 && s < DARI[2] - 100) { const a = this.lajur(s); return a }
    const d = this.dinding.find(q => q.buka && q.s > s - 40 && q.s - s < 760 && q.s > DARI[2]); if (d) return { lat: d.lat, y: d.y }
    // menjauh dari tiang yang menyala
    const mulai = clamp(this.cole.lat * 0.985, -LEBAR + 60, LEBAR - 60), dekat = this.jatuhan.filter(j => !j.lewat && j.s > s - 200 && j.s - s < 330); let lat = mulai; if (!dekat.every(j => Math.abs(j.lat - lat) > j.r + 30)) for (let k = 2; k < 44; k++) { const q = mulai + (k % 2 ? 1 : -1) * Math.floor(k / 2) * 11; if (Math.abs(q) < LEBAR - 20 && dekat.every(j => Math.abs(j.lat - q) > j.r + 34)) { lat = q; break } } return { lat, y: 280 }
  }
  /** tempat ujung selang Laras, atau kait Cole */
  sasaran(out: THREE.Vector3) { return this.phase === 'bantuan' ? out.copy(this.bantu.pos).add(SELANG) : out.copy(this.cole.pos).add(KAIT) }

  step(dt: number, inp: Input) {
    const { f } = this, T = this.tune; this.t += dt; if (this.phase === 'gagal') { f.fall(dt); this.gerakCole(dt); return }
    if (this.phase === 'selesai') { this.lontar += dt; const k = Math.min(1, this.lontar / 1.2); f.speed = lerp(f.speed, 74, damp(0.8, dt)); f.burn = 0; f.pitch = lerp(f.pitch, -0.16 * k, damp(0.8, dt)); f.pos.y -= 26 * k * dt; f.pos.z -= f.speed * dt; f.bank = 0.1 * Math.sin(this.t * 0.7); this.s = MULAI.z - f.pos.z; this.gerakCole(dt); return }
    this.time += dt; let x = inp.x, y = inp.y
    // udara makin tipis: jet makin sulit dibelokkan, dan hidungnya terangkat sendiri
    if (this.phase === 'naik' || this.phase === 'serah') this.naik = Math.min(1, this.naik + dt / 26); f.frame.turn = AMBER_WING.turn * (1 - 0.26 * this.naik); f.frame.ceiling = lerp(ATAS, 1700, this.naik)
    f.yaw += wrap(-f.yaw) * damp(T.pandu * (1 - 0.8 * Math.abs(x)), dt); if (Math.abs(f.yaw) > 0.62) f.yaw += (Math.sign(f.yaw) * 0.62 - f.yaw) * damp(5, dt); if (this.phase === 'naik' || this.phase === 'serah') y = clamp(y * 0.55 + (f.pos.y - (280 + 1220 * this.naik)) / 160, -1, 1); else if (Math.abs(y) < 0.08) y = clamp((f.pos.y - 285) / 240, -0.25, 0.25)
    f.step(dt, { ...inp, x, y }); if (f.pos.y < BAWAH && this.naik === 0) f.pos.y = BAWAH; this.s = MULAI.z - f.pos.z; this.lat = f.pos.x - MULAI.x
    if (Math.abs(this.lat) > LEBAR) { f.pos.x -= Math.sign(this.lat) * (Math.abs(this.lat) - LEBAR) * damp(3, dt); f.yaw += Math.sign(this.lat) * 0.9 * dt }
    this.gerakCole(dt); this.pecahan(dt); if (!this.flying) return
    if (this.phase === 'latihan') { if (this.s > DARI[0] - 380 && this.latih >= 2) this.masuk(0); else if (this.s > DARI[0] - 380) { f.pos.z += 1200; this.s -= 1200; this.next = this.s + 520; this.jatuhan = [] } }
    else if (this.ruas < 4 && this.s > DARI[this.ruas + 1]) { if (this.phase === 'bantuan' && this.siapa === 'laras' && !this.penuh) { this.geser(1500) } else this.masuk(this.ruas + 1) }
    if (this.phase === 'bantuan' && this.siapa === 'laras') { const d = this.sasaran(v).distanceTo(f.pos), was = this.isi; this.dalam = d < T.selang[0] && !this.penuh; if (this.dalam) this.isi = Math.min(1, this.isi + dt / T.selang[1]); if (Math.floor(was * 4) !== Math.floor(this.isi * 4)) this.on.isi?.(this.isi); if (this.isi >= 1 && !this.penuh) { this.penuh = true; f.frame.burner = 285; this.on.penuh?.() } }
    if (this.phase === 'serah') { const d = this.sasaran(v).distanceTo(f.pos), was = this.kait; this.dalam = d < T.kait[0]; this.kait = clamp(this.kait + (this.dalam ? dt / T.kait[1] : -dt / 2), 0, 1); if (was < 1 && this.kait >= 1) this.on.siap?.() }
  }
  /** ulangi ruas ini tanpa pemain sadar: dunianya berulang */
  private geser(m: number) { this.f.pos.z += m; this.s -= m; for (const j of this.jatuhan) j.s -= m; this.next -= m; this.cole.pos.z += m; this.bantu.pos.z += m }
  private masuk(n: number) { this.phase = RUAS[n]; this.t = 0; this.checkpoint = n + 1; this.awal = this.time; this.next = Math.max(this.next, this.s + 460); this.jatuhan = this.jatuhan.filter(j => j.s < this.s + 250); if (n === 2) { this.bantu.ada = true; this.bantu.pos.set(this.f.pos.x + 260, this.f.pos.y + 90, this.f.pos.z + 200) } this.on.ruas?.(n) }
  /** lontarkan mesin damar ke Cole */
  lepas() { if (this.phase !== 'serah' || this.kait < 1) return false; this.phase = 'selesai'; this.t = 0; this.lontar = 0; this.on.lontar?.(); this.on.selesai?.(); return true }

  private pecahan(dt: number) {
    const { f } = this, T = this.tune, n = this.ruas, hujan = this.phase === 'latihan' || n === 0 || n === 3 || (n === 2 && this.siapa === 'laras')
    if (hujan && this.s + f.speed * T.tanda > this.next && this.s < (n === 3 ? DARI[4] - 500 : n === 0 ? DARI[1] - 420 : 1e9)) {
      const sela = this.phase === 'latihan' ? 760 : n === 2 ? T.sela[0] * 1.9 : T.sela[n === 3 ? 1 : 0] * (1 - 0.22 * clamp((this.s - DARI[Math.max(0, n)]) / 4500, 0, 1)), jauh = this.s + f.speed * T.tanda, tuju = this.lat + Math.tan(-f.yaw) * f.speed * T.tanda * 0.5, tambah = (lat: number, r: number, geser = 0) => { const j: Jatuhan = { id: ++this.seri, s: jauh + geser, lat: clamp(lat, -LEBAR, LEBAR), r, t: 0, tanda: T.tanda, jenis: Math.floor(this.r() * 4), lewat: false }; this.jatuhan.push(j); this.on.tanda?.(j) }
      // satu selalu mengincar jet; sisanya menutup salah satu sisi, jadi arah menghindarnya harus dipilih
      tambah(tuju, 32); const k = n === 0 ? clamp((this.s - DARI[0]) / 4500, 0, 1) : n === 3 ? 0.55 : 0; if (this.phase !== 'latihan' && this.r() < 0.35 + 0.6 * k) { const sisi = this.r() < 0.5 ? 1 : -1; tambah(tuju + sisi * 88, 30, 30); if (this.r() < k * 0.6) tambah(tuju + sisi * 172, 30, -20) } this.next = jauh + sela }
    for (const j of this.jatuhan) { j.t += dt; if (!j.lewat && this.s > j.s - 12) { j.lewat = true; const d = Math.abs(this.lat - j.lat), kena = d < j.r + 6; if (this.phase === 'latihan') { if (!kena) this.latih++; this.on.latih?.(this.latih, !kena) } else if (kena) { this.gagal(); return } else { this.on.lewat?.(); if (d < j.r + 24) this.on.rapat?.() } } } this.jatuhan = this.jatuhan.filter(j => this.s < j.s + 300)
    if (this.phase === 'latihan' || this.phase === 'naik' || this.phase === 'serah') return
    for (const b of this.bangkai) if (Math.abs(b.s - this.s) < b.r * 0.8 && Math.hypot(b.lat - this.lat, b.y - f.pos.y) < b.r * 0.86 + 7) { this.gagal(); return }
    for (const d of this.dinding) { if (d.buka) d.t += dt; const jauh = d.s - this.s; if (!d.buka && jauh < f.speed * T.buka) { d.buka = true; d.t = 0; this.on.buka?.(d) } if (Math.abs(jauh) < 9 && Math.hypot(d.lat - this.lat, d.y - f.pos.y) > d.r) { this.gagal(); return } if (jauh < 0 && jauh > -12) this.on.dinding?.() }
  }
  private gerakCole(dt: number) {
    const { cole: c, f } = this, d = this.phase === 'serah' ? 34 : 165, s = this.s + d, w = dt ? damp(this.phase === 'serah' ? 1.4 : 1.9, dt) : 1
    if (this.phase === 'selesai') { const k = Math.min(1, this.t / 3); c.pos.y += (30 + 120 * k * k) * dt; c.pos.z -= (f.speed + 40) * dt; c.pitch = lerp(c.pitch, 0.95 * k, damp(1, dt)); c.bank = lerp(c.bank, 0, damp(1, dt)); return }
    const a = this.phase === 'serah' ? { lat: 85 * Math.sin(this.time * 0.3), y: 1508 + 10 * Math.sin(this.time * 0.5) } : this.aman(s + 120), dulu = c.lat; c.lat = lerp(c.lat, a.lat, w); c.y = lerp(c.y, this.naik > 0 ? (this.phase === 'serah' ? a.y : f.pos.y + 34) : a.y, w); const laju = dt ? (c.lat - dulu) / dt : 0; c.pos.set(MULAI.x + c.lat, c.y, this.z(s)); c.bank = lerp(c.bank, clamp(-laju / 70, -0.9, 0.9), dt ? damp(4, dt) : 1); c.pitch = this.naik > 0 && this.naik < 1 ? 0.25 : 0; c.yaw = clamp(-laju / 160, -0.4, 0.4)
    const b = this.bantu; if (b.ada) { const togar = this.siapa === 'togar', pergi = this.phase !== 'bantuan', bl = togar ? this.cole.lat + 130 : 95 * Math.sin(this.time * 0.33), by = togar ? this.cole.y + 40 : 330 + 34 * Math.sin(this.time * 0.47); v.set(MULAI.x + bl + (pergi ? 500 : 0), by + (pergi ? 160 : 0), this.z(this.s + 95)); b.pos.z = lerp(b.pos.z - f.speed * dt, v.z, damp(1.4, dt)); const x0 = b.pos.x; b.pos.x = lerp(b.pos.x, v.x, damp(1.1, dt)); b.pos.y = lerp(b.pos.y, v.y, damp(1.1, dt)); b.bank = clamp(-(b.pos.x - x0) / (dt || 1) / 60, -0.7, 0.7); if (pergi && this.t > 6) b.ada = false }
  }
  private gagal() { if (!this.flying) return; this.phase = 'gagal'; this.t = 0; this.ulang++; this.on.gagal?.() }
}

export interface Habit { shake: number; lag: number; tinggi?: boolean; diam?: boolean; gas?: boolean; /** pakai burner */ cepat?: boolean }
export const HABITS: Record<string, Habit> = { rapi: { shake: 0, lag: 0, cepat: true }, biasa: { shake: 0.1, lag: 0.12, cepat: true }, jempol: { shake: 0.18, lag: 0.22 }, goyah: { shake: 0.28, lag: 0.3 }, tinggi: { shake: 0.1, lag: 0.12, tinggi: true }, gas: { shake: 0, lag: 0, gas: true }, diam: { shake: 0, lag: 0, diam: true } }
export function makePilot(e: Longhorn, h: Habit, act: { lepas(): void }, seed = 1) {
  let t = 0; const late: Input[] = [], p = new THREE.Vector3()
  return (dt: number): Input => {
    t += dt; const { f } = e, out: Input = { x: 0, y: 0, ax: 0, ay: 0, burner: false, top: false, cockpit: false }; if (h.diam) return out; if (h.gas) { out.burner = true; return out }
    const g = (k: number) => h.shake * Math.sin(t * k + seed) * Math.sin(t * k * 0.4 + seed * 2), lagi = (e.phase === 'bantuan' && e.siapa === 'laras' && !e.penuh) || e.phase === 'serah'; let lat: number, y: number, maju = 190
    if (lagi) { e.sasaran(p); lat = p.x - MULAI.x; y = p.y; maju = 110; const ancam = e.jatuhan.filter(j => !j.lewat && j.s - e.s < 330); if (ancam.some(j => Math.abs(j.lat - lat) < j.r + 26)) { lat = e.cole.lat } } else if (e.phase === 'bangkai' || e.phase === 'bantuan') { const a = e.aman(e.s + 130); lat = a.lat; y = a.y } else { lat = e.cole.lat; y = e.cole.y; maju = 130 }
    const err = Math.atan2(-(lat - e.lat), maju) - f.yaw; out.x = clamp(-err * 2.6 + g(2.1), -1, 1); out.y = clamp(((f.pos.y - (h.tinggi ? 560 : y)) / 70) + g(1.7), -1, 1); if (e.phase === 'naik') out.y = 0; if (e.phase === 'serah') out.y = clamp((f.pos.y - y) / 26, -1, 1); out.burner = !!h.cepat && !lagi && (e.phase === 'hujan' || e.phase === 'naik' || e.phase === 'latihan') && Math.abs(err) < 0.2; if (e.phase === 'serah' && e.kait >= 1) act.lepas()
    late.push(out); return h.lag > 0 && late.length > h.lag / dt ? late.shift()! : h.lag ? late[0] : late.pop()!
  }
}
