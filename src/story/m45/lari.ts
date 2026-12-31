// Aturan misi 4.5 Tanpa Cincin, tanpa DOM: Pipit tua tanpa senjata, dan tiga pengejar yang harus dibuat menyerah tanpa ada yang jatuh.
// Misil manusia tidak bercincin: waktunya hanya terbaca dari lampu dan nada. Cole menyerah karena debu, Mateo karena celah sempit, Zainab kehabisan bahan bakar.
import * as THREE from 'three'
import { TUNING, type Level } from '../../difficulty'
import { Flight, PIPIT, clamp, damp, lerp, type Input } from '../../flight'
import { heightAt } from '../../world'
import { PipitEngine } from '../pipit'
import { wrap } from '../tempur'
import { BIBIR, CELAH, DEBU, MULAI, PANTAI, S1, S2, S3, at, half, locate } from './gurun'

const FRAME = { ...PIPIT, cruise: 112, burner: 158, turn: 1, margin: 16, floor: 8, brave: 0, climb: 0.2, ceiling: 260 }
export const BESAR = 1.55, SAYAP = 11, /** jarak pengejar dari batu di bawahnya (m) */ AMAN = 22
export type Siapa = 'cole' | 'mateo' | 'zainab'
export type Fase = 'keluar' | 'debu' | 'celah' | 'bensin' | 'salam' | 'selesai' | 'gagal'
export interface Pengejar { siapa: Siapa; pos: THREE.Vector3; vel: THREE.Vector3; yaw: number; bank: number; pergi: number; /** jarak di belakang */ jarak: number }
export interface Misil { pos: THREE.Vector3; dir: THREE.Vector3; tti: number; lama: number; live: boolean; t: number }
const v = new THREE.Vector3(), w = new THREE.Vector3()
export const DARI = [MULAI, S1 - 60, S2 - 40, S3 - 40]

export class Lari {
  f = new Flight({ ...FRAME }); m = new PipitEngine(); phase: Fase = 'keluar'; t = 0; time = 0; s = 0; lat = 0; road = 0; checkpoint = 0
  kejar: Pengejar[] = (['zainab', 'mateo', 'cole'] as Siapa[]).map(siapa => ({ siapa, pos: new THREE.Vector3(), vel: new THREE.Vector3(), yaw: 0, bank: 0, pergi: -1, jarak: 200 }))
  misil: Misil | null = null; next = 3; hits = 0; kena = 0; elak = 0; safe = 0; private keN = 0
  debu = 0; celah = 0; /** 0..1 */ bensin = 1; gores = false; private lewat = new Set<number>(); private told = new Set<string>(); terlihat = 0; alasan: 'kena' | 'debu' | 'celah' | 'bensin' = 'kena'
  langkah = 0; private langkahT = 0; dibalas = false; /** nada panjang di pantai masih berbunyi */ nada = true; benturT = 0
  busy = () => false
  on: { dibidik?(): void; misil?(pertama: boolean): void; elak?(): void; kena?(): void; debu?(n: number): void; debuLewat?(): void; celah?(n: number, gores: boolean): void; celahLewat?(): void; nyerah?(s: Siapa): void; babak?(b: Fase): void; terlihat?(): void; bentur?(): void; salam?(): void; langkah?(n: number): void; lepas?(): void; out?(): void; gagal?(): void } = {}
  constructor(public level: Level) { this.reset() }
  get tune() { return { ...TUNING[this.level].duel, ...TUNING[this.level].lari } }
  get terbang() { return this.phase === 'keluar' || this.phase === 'debu' || this.phase === 'celah' || this.phase === 'bensin' }
  get now() { const n = this.misil; return !!n?.live && n.tti <= this.tune.early && n.tti >= this.tune.late }
  private once(k: string) { if (this.told.has(k)) return false; this.told.add(k); return true }
  /** pengejar yang sedang menembak */ get utama() { return this.kejar[this.phase === 'debu' || this.phase === 'keluar' ? 2 : this.phase === 'celah' ? 1 : 0] }
  get petak() { return DEBU.find(d => d.s > this.s - 30) } get gerbang() { return CELAH.find(c => c.s > this.s - 10) }
  reset(level = this.level, from = 0) {
    this.level = level; this.checkpoint = from; if (!from) { this.time = this.kena = this.elak = 0; this.gores = false } this.phase = (['keluar', 'debu', 'celah', 'bensin'] as Fase[])[from]; this.t = this.hits = this.safe = this.keN = this.debu = this.celah = this.terlihat = this.langkah = this.langkahT = this.benturT = 0; this.bensin = 1; this.dibalas = false; this.nada = true; this.misil = null; this.next = from ? 5 : 12.4; this.lewat.clear(); this.told.clear(); this.m.reset()
    const f = (this.f = new Flight({ ...FRAME })), s = DARI[from], p = at(s); f.slot = f.sheer = true; f.pos.set(p.x, 44, p.z); f.yaw = this.road = p.yaw; this.s = s; this.lat = 0; this.kejar.forEach((k, i) => { k.pergi = i > 2 - Math.max(0, from - 1) && from > 1 ? 99 : -1; k.jarak = 170 + 60 * i; const q = at(s - k.jarak, (i - 1) * 40); k.pos.set(q.x, 90, q.z); k.yaw = q.yaw; k.bank = 0; k.vel.set(-Math.sin(q.yaw) * 112, 0, -Math.cos(q.yaw) * 112) })
  }
  rolled() { const n = this.misil; if (!n?.live) return; if (this.now) { n.live = false; n.t = 0; this.elak++; this.next = this.tune.antar; if (this.phase === 'bensin') this.bensin = Math.max(0, this.bensin - this.tune.kuras); this.on.elak?.() } }

  step(dt: number, inp: Input) {
    const { f } = this; this.t += dt; if (this.phase !== 'gagal' && this.phase !== 'selesai') this.time += dt; this.safe = Math.max(0, this.safe - dt); this.benturT = Math.max(0, this.benturT - dt); const bebas = this.terbang, salam = this.phase === 'salam'
    const nyala = this.m.step(dt, bebas && inp.burner, this.tune.panas, f); f.step(dt, bebas ? { ...inp, burner: nyala } : { ...inp, x: salam ? inp.x * 0.5 : 0, y: clamp((f.pos.y - 70) / 60, -0.5, 0.5), burner: false })
    const q = locate(f.pos.x, f.pos.z, this.s, 12); this.s = q.s; this.lat = q.lat; this.road = q.yaw; if (bebas && this.tune.tuntun) { const p = at(this.s + 150), e = wrap(Math.atan2(-(p.x - f.pos.x), -(p.z - f.pos.z)) - f.yaw); f.yaw += clamp(e, -0.5, 0.5) * dt * this.tune.tuntun * (this.phase === 'bensin' ? 0.3 : 1) * (1 - 0.8 * Math.abs(inp.x)) } if (!bebas) f.yaw += clamp(wrap(this.road - f.yaw), -1, 1) * dt * 0.8
    this.dinding(dt); this.kawanan(dt); this.tembak(dt); if (!bebas) { if (salam) this.salam(dt); return }
    // di atas bibir ngarai lampu sorot dan radar mereka langsung menemukannya
    this.terlihat = f.pos.y > BIBIR && this.s < PANTAI - 900 ? this.terlihat + dt : Math.max(0, this.terlihat - dt * 2); if (this.terlihat > 0.6 && this.once(`atas${Math.floor(this.time / 8)}`)) this.on.terlihat?.(); if (this.terlihat > 2.4) { this.terlihat = 1; this.pukul() }
    if (this.phase === 'keluar') { if (this.t > 4.6 && this.once('bidik')) this.on.dibidik?.(); if (this.s > S1) this.babak('debu', 1) } else if (this.phase === 'debu') this.debuan(dt); else if (this.phase === 'celah') this.celahan(); else this.bensinan(dt)
  }
  private babak(p: Fase, n: number) { this.phase = p; this.checkpoint = n; this.t = 0; this.hits = 0; this.next = Math.max(this.next, 4); this.on.babak?.(p) }
  private gagal(a: Lari['alasan']) { this.alasan = a; this.phase = 'gagal'; this.t = 0; if (this.misil) this.misil.live = false; this.on.gagal?.() }
  private nyerah(s: Siapa) { const k = this.kejar.find(k => k.siapa === s)!; k.pergi = 0; if (this.misil?.live) { this.misil.live = false; this.misil.t = 0 } this.on.nyerah?.(s) }

  // --- Cole: terbang rendah di atas debu membutakannya
  private debuan(_dt: number) {
    for (const [i, d] of DEBU.entries()) { if (this.lewat.has(i)) continue; const j = Math.hypot(this.s - d.s, this.lat - d.lat); if (j < d.r && this.f.pos.y < this.tune.rendah) { this.lewat.add(i); this.debu++; this.next = Math.max(this.next, 2.5); this.on.debu?.(this.debu); if (this.debu >= this.tune.debu) { this.nyerah('cole'); return } } else if (this.s > d.s + d.r + 10) { this.lewat.add(i); this.on.debuLewat?.() } }
    if (this.debu >= this.tune.debu) { if (this.t > 1 && this.s > S2 - 700 && !this.busy()) this.babak('celah', 2); else if (this.s > S2) this.babak('celah', 2) } else if (this.s > S2 - 200) this.gagal('debu')
  }
  // --- Mateo: celah yang terlalu sempit untuk jetnya
  private celahan() {
    for (const [i, c] of CELAH.entries()) { if (this.lewat.has(20 + i) || this.s < c.s) continue; this.lewat.add(20 + i); if (Math.abs(this.lat - c.lat) < c.half + 9) { this.celah++; const g = this.f.burn > 0.6; if (g) this.gores = true; this.on.celah?.(this.celah, g); if (this.celah >= this.tune.celah) this.nyerah('mateo') } else this.on.celahLewat?.() }
    if (this.celah >= this.tune.celah) { if (this.s > S3 - 500 || (this.t > 4 && !this.busy() && this.s > S3 - 1300)) this.babak('bensin', 3) } else if (this.s > CELAH[CELAH.length - 1].s + 220) this.gagal('celah')
  }
  // --- Zainab: tiap misil yang meleset dan tiap kejaran menguras bahan bakarnya
  private bensinan(dt: number) {
    this.bensin = Math.max(0, this.bensin - dt * (0.004 + 0.012 * this.f.burn)); if (this.s > PANTAI - 250) { if (this.bensin > this.tune.sisa) { this.gagal('bensin'); return } this.phase = 'salam'; this.t = 0; this.misil = null; this.on.salam?.() }
  }
  // --- garis pantai: terkunci, nadanya satu garis panjang. Goyangan sayap, atau waktu, membuat Zainab melepasnya
  private salam(dt: number) {
    const { f } = this; this.langkahT += dt; if (this.nada && !this.dibalas) { if (this.langkah && this.langkahT > 2.2) this.langkah = 0; const mau = this.langkah % 2 ? 1 : -1; if (this.t > 1 && f.turn * mau > this.tune.goyang) { this.langkah++; this.langkahT = 0; this.on.langkah?.(this.langkah); if (this.langkah >= 3) { this.dibalas = true; this.t = 20 } } else if (this.t > 12 && this.t < 20) this.t = 20 }
    if (this.nada && this.t > 21.4) { this.nada = false; this.kejar[0].pergi = 0; this.on.lepas?.() } if (!this.nada && this.t > 24 && !this.busy()) { this.phase = 'selesai'; this.t = 0; this.on.out?.() }
  }

  private dinding(dt: number) {
    const { f } = this, p = f.pos, rx = Math.cos(f.yaw), rz = -Math.sin(f.yaw), T = this.tune; let push = 0; if (T.guard) for (const k of [-1, 1]) for (const d of [14, 22, 31]) if (heightAt(p.x + rx * d * k, p.z + rz * d * k) > p.y - 2) { const m = T.guard * 1.3 * (1.3 - d / 36) * dt; p.x -= rx * k * m; p.z -= rz * k * m; break }
    for (const k of [-1, 1]) if (heightAt(p.x + rx * SAYAP * k, p.z + rz * SAYAP * k) > p.y - 2) push -= k; if (!push && heightAt(p.x - Math.sin(f.yaw) * 15, p.z - Math.cos(f.yaw) * 15) > p.y - 1) push = this.lat > (this.gerbang && Math.abs(this.gerbang.s - this.s) < 60 ? this.gerbang.lat : 0) ? -1 : 1
    const h = half(this.s) + 40; if (Math.abs(this.lat) > h && this.s < PANTAI - 900) push = -Math.sign(this.lat); if (!push) return; const m = 95 * dt * push; p.x += rx * m; p.z += rz * m; f.yaw -= push * 1.2 * dt; if (!this.benturT && this.terbang) { this.benturT = 1.2; f.speed *= 0.82; this.next = Math.min(this.next, 1.5); if (this.phase === 'bensin') this.bensin = Math.min(1, this.bensin + 0.1) /* Pipit melambat, jadi Zainab tidak perlu mengejar */; this.on.bentur?.() }
  }
  private kawanan(dt: number) {
    const { f } = this, u = this.utama; this.kejar.forEach((k, i) => {
      if (k.pergi >= 0) { k.pergi += dt; k.vel.lerp(v.set(-Math.sin(k.yaw + 1.1 * Math.sign(i - 0.5)) * 120, 46, -Math.cos(k.yaw + 1.1 * Math.sign(i - 0.5)) * 120), damp(0.8, dt)); k.pos.addScaledVector(k.vel, dt); const e = wrap(Math.atan2(-k.vel.x, -k.vel.z) - k.yaw); k.yaw += e * damp(1.4, dt); k.bank = lerp(k.bank, clamp(e * 1.6, -0.9, 0.9), damp(2, dt)); this.diAtas(k, dt); return }
      const dekat = k === u, mau = this.phase === 'salam' && dekat ? 62 : dekat ? 128 : 235 + 60 * i; k.jarak = lerp(k.jarak, mau, damp(0.7, dt)); const p = at(this.s - k.jarak, clamp(this.lat, -half(this.s) * 0.5, half(this.s) * 0.5) * (dekat ? 0.9 : 0) + (dekat ? 0 : (i - 1) * 46)); w.set(p.x, Math.max(dekat ? f.pos.y + 13 : 96 + 12 * i, heightAt(p.x, p.z) + 26), p.z); v.subVectors(w, k.pos).multiplyScalar(1.9).addScaledVector(f.vel, 0.85); if (v.length() > 330) v.setLength(330); k.vel.lerp(v, damp(3, dt)); k.pos.addScaledVector(k.vel, dt)
      const e = wrap(Math.atan2(-k.vel.x, -k.vel.z) - k.yaw); k.yaw += e * damp(4, dt); k.bank = lerp(k.bank, clamp(e * 3, -1, 1), damp(4, dt)); this.diAtas(k, dt) })
  }
  /** tidak ada pengejar yang menembus batu: ia melihat tebing di depannya dan naik lebih dulu, dan tidak pernah lebih rendah dari jarak aman */
  private diAtas(k: Pengejar, dt: number) {
    const l = Math.hypot(k.vel.x, k.vel.z) || 1, x = k.vel.x / l, z = k.vel.z / l, batu = (d: number) => Math.max(heightAt(k.pos.x + x * d, k.pos.z + z * d), heightAt(k.pos.x + x * d - z * 14, k.pos.z + z * d + x * 14), heightAt(k.pos.x + x * d + z * 14, k.pos.z + z * d - x * 14)); let perlu = -1e3
    for (let d = 0; d <= 240; d += 30) perlu = Math.max(perlu, batu(d) + AMAN - Math.max(0, d - 60) * 0.35)
    if (k.pos.y < perlu) { k.pos.y = Math.min(perlu, k.pos.y + 150 * dt); k.vel.y = Math.max(k.vel.y, 40) } k.pos.y = Math.max(k.pos.y, batu(0) + AMAN * 0.8)
  }
  private pukul() { if (this.safe) return; this.safe = 1.8; this.hits++; this.kena++; this.on.kena?.(); if (this.hits >= this.tune.hp) this.gagal('kena') }
  private tembak(dt: number) {
    const n = this.misil, { f } = this
    if (n) { n.t += dt; if (n.live) { n.tti -= dt; const k = clamp(n.tti / n.lama, 0, 1); v.copy(f.pos).add(w.set(Math.sin(f.yaw) * 150 * k, 9 * k, Math.cos(f.yaw) * 150 * k)); n.dir.subVectors(f.pos, v).normalize(); n.pos.copy(v); if (n.tti <= 0) { this.misil = null; this.next = this.tune.antar + 1.5; this.pukul() } } else { n.pos.addScaledVector(f.vel, dt).addScaledVector(n.dir, 190 * dt); n.dir.y += 0.35 * dt; if (n.t > 1.6) this.misil = null } return }
    if (!this.terbang || this.utama.pergi >= 0 || this.benturT || (this.next -= dt) > 0) return
    const g = this.gerbang; if (this.phase === 'celah' && g && g.s - this.s < 330) return // jangan menembak saat pemain membidik celah
    const pertama = this.keN++ === 0 && this.phase === 'keluar', lama = this.tune.waktu * (pertama ? 1.7 : 1); this.misil = { pos: this.utama.pos.clone(), dir: new THREE.Vector3(0, 0, -1), tti: lama, lama, live: true, t: 0 }; this.on.misil?.(pertama)
  }
}

export interface Habit { shake: number; lag: number; at: number; spread: number; diam?: boolean; tinggi?: boolean; /** hanya menghindar, tidak memakai debu dan celah */ lurus?: boolean; tanpaRoll?: boolean; burner?: boolean; /** menghindar, tetapi tidak pernah mengemudi di babak Zainab */ lepas?: boolean }
export const HABITS: Record<string, Habit> = { rapi: { shake: 0, lag: 0, at: 0.55, spread: 0 }, biasa: { shake: 0.14, lag: 0.12, at: 0.6, spread: 0.4 }, jempol: { shake: 0.2, lag: 0.25, at: 0.65, spread: 0.6 }, kikuk: { shake: 0.3, lag: 0.38, at: 0.65, spread: 0.85 }, lepas: { shake: 0.1, lag: 0.12, at: 0.6, spread: 0.3, lepas: true }, lurus: { shake: 0.1, lag: 0.12, at: 0.6, spread: 0.3, lurus: true }, tanpaRoll: { shake: 0.1, lag: 0.12, at: 0, spread: 0, tanpaRoll: true }, burner: { shake: 0.1, lag: 0.12, at: 0.6, spread: 0.3, lurus: true, burner: true }, tinggi: { shake: 0.1, lag: 0.1, at: 0.6, spread: 0.2, tinggi: true }, diam: { shake: 0, lag: 0, at: 0, spread: 0, diam: true } }
export function makePilot(g: Lari, h: Habit, roll: () => void, seed = 1) {
  let t = 0, r = seed * 7919, id: unknown = null, when = 0; const late: Input[] = [], rnd = () => (r = (r * 16807) % 2147483647) / 2147483647
  return (dt: number): Input => {
    t += dt; const { f, misil: n } = g, o: Input = { x: 0, y: 0, ax: 0, ay: 0, burner: false, top: false, cockpit: false }; if (h.diam) return o; if (n?.live && n !== id) { id = n; when = h.at + (rnd() - 0.5) * h.spread } if (n?.live && !h.tanpaRoll && n.tti < when && !f.rollWait) roll()
    let lat = 0, y = 48; if (!h.lurus) { const d = g.petak, c = g.gerbang; if (g.phase === 'debu' && d && d.s - g.s < 420) { lat = d.lat; y = 18 } if (g.phase === 'celah' && c && c.s - g.s < 620) lat = c.lat } if (h.tinggi) y = 240
    const p = at(g.s + 80, lat), e = wrap(Math.atan2(-(p.x - f.pos.x), -(p.z - f.pos.z)) - f.yaw), s = (k: number) => h.shake * Math.sin(t * k + seed) * Math.sin(t * k * 0.4 + seed * 2); o.x = clamp(-e * (h.lag > 0.2 ? 1.7 : 2.6) + s(2.1), -1, 1); o.y = clamp((f.pos.y - y) / 26 + s(1.7), -1, 1); o.burner = !!h.burner; if (h.lepas && g.phase === 'bensin') o.x = o.y = 0; if (g.phase === 'salam') o.x = g.langkah % 2 ? 1 : -1
    if (!h.lag) return o; late.push(o); return late.length > h.lag / dt ? late.shift()! : late[0]
  }
}
void S3
