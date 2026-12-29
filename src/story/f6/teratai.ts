// Aturan misi 6.1 KM Teratai, tanpa gambar: menjaga kapal selam Sekar, dan menangkap siapa pun yang jatuh. Bisa diterbangkan pilot uji di Node.
import * as THREE from 'three'
import type { Level } from '../../difficulty'
import { Flight, type Input } from '../../flight'
import type { Shape } from '../../world'
import { islands, smooth, CELL, N } from '../../world'
import { AMBER, Bahaya, Damar, Pengunci, beda, depan, kemudi, setir, sudutKe, terbangBaru, type Sasaran, type Terbang } from './tempur'

/** titik kapal itu tenggelam, di tengah laut dalam */
export const PUSAT = new THREE.Vector3(6100, 0, 6100)
/** Laut Banda: laut dalam di tengah, dan pulau-pulau di kejauhan */
export const banda: Shape = H => { islands(H); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const d = Math.hypot(i * CELL - PUSAT.x, j * CELL - PUSAT.z), k = j * N + i, w = smooth(2300, 3500, d); H[k] = H[k] * w - 78 * (1 - w) } }

export type Peran = 'pemburu' | 'pembom'
export interface Jet6 extends Terbang, Sasaran { peran: Peran; /** datang, menyerang, mesinnya mati, terbungkus, tenggelam, pulang */ s: 'datang' | 'serang' | 'mati' | 'selamat' | 'hilang' | 'pulang'; t: number; /** bom yang tersisa */ bom: number; /** detik sampai menyentuh laut */ sisa: number; putar: number; /** boleh ditangkap: pilotnya sudah menjawab */ jawab: boolean; tembak: number }
export interface Bom extends Sasaran { s: 'turun' | 'aman' | 'meledak'; t: number }
/** satu gelombang. mati = detik mesin mati berturut-turut sesudah badai, untuk jet ke-n */
interface Gelombang { pemburu: number; pembom: number; bom: number; mati: number[]; misil: number; /** cutscene singkat dari dasar laut sesudahnya */ film?: 'temu' | 'manifes' | 'ibu' }
export const GELOMBANG: Gelombang[] = [
  { pemburu: 1, pembom: 0, bom: 0, mati: [0], misil: 0 },
  { pemburu: 0, pembom: 2, bom: 1, mati: [0], misil: 0, film: 'temu' },
  { pemburu: 2, pembom: 0, bom: 0, mati: [0, 6], misil: 2 },
  { pemburu: 1, pembom: 2, bom: 2, mati: [0, 6], misil: 2, film: 'manifes' },
  { pemburu: 2, pembom: 2, bom: 2, mati: [0, 5, 10, 15], misil: 3, film: 'ibu' },
]
const TUNE = {
  kadet: { hp: 5, jatuh: 19.5, bom: 21, selam: 4, jendela: 0.95, kunci: 0.35, reload: 1.1 },
  pilot: { hp: 4, jatuh: 17, bom: 24, selam: 3, jendela: 0.75, kunci: 0.5, reload: 1.4 },
  ace: { hp: 3, jatuh: 14.5, bom: 27, selam: 2, jendela: 0.58, kunci: 0.65, reload: 1.7 },
}
export const TINGGI_SERANG = 330
export class Teratai {
  f = new Flight({ ...AMBER }); tune = TUNE.pilot; hp = 4; time = 0; phase: 'siap' | 'tempur' | 'film' | 'sunyi' | 'jatuh' | 'gagal' | 'usai' = 'siap'; t = 0
  gelombang = 0; jet: Jet6[] = []; bom: Bom[] = []; selam = 2; hilang = 0; diselamatkan = 0; misil = 0; kena = 0; selamKena = 0; checkpoint = 0; film: Gelombang['film'] | null = null
  /** badai: hitungan mundur sampai kilat, lalu ekornya */ badai = -1; kilat = 0; private urut: number[] = []; private sejak = 0; private id = 1; private simpan = { selamat: 0, hilang: 0, selam: 2 }
  damar = new Damar(4, 1.4); kunci = new Pengunci(); bahaya = new Bahaya()
  on = { gelombang: (_: number) => {}, tanda: () => {}, kilat: () => {}, mati: (_: Jet6) => {}, jawab: (_: Jet6) => {}, tangkap: (_: Sasaran, __: boolean) => {}, hilang: (_: Jet6) => {}, bom: (_: Bom) => {}, bomKena: (_: Bom) => {}, tembak: () => {}, film: (_: NonNullable<Gelombang['film']>) => {}, usai: () => {}, gagal: (_: 'selam' | 'jatuh' | 'jet') => {} }
  constructor(public level: Level) { this.reset(level) }
  get flying() { return this.phase === 'siap' || this.phase === 'tempur' || this.phase === 'sunyi' }
  get maxHp() { return this.tune.hp }
  reset(level: Level, dari = 0) {
    this.level = level; this.tune = TUNE[level]; this.f = new Flight({ ...AMBER }); this.f.pos.set(PUSAT.x + 520, 170, PUSAT.z + 760); this.f.yaw = sudutKe(this.f.pos, PUSAT); this.hp = this.tune.hp
    if (!dari) { this.simpan = { selamat: 0, hilang: 0, selam: this.tune.selam }; this.time = 0; this.kena = this.selamKena = 0 }
    this.diselamatkan = this.simpan.selamat; this.hilang = this.simpan.hilang; this.selam = Math.max(1, this.simpan.selam); this.checkpoint = this.gelombang = dari; this.jet = []; this.bom = []; this.badai = -1; this.kilat = 0; this.phase = 'siap'; this.t = dari ? 1.6 : 0; this.film = null
    this.damar = new Damar(4, this.tune.reload); this.kunci = new Pengunci(this.tune.kunci, 0.32); const b = this.bahaya; this.bahaya = new Bahaya(this.tune.jendela); this.bahaya.on = b?.on ?? this.bahaya.on
  }
  /** yang bisa dibungkus sekarang: yang jatuh dan sudah menjawab boleh, dan bom yang turun. Jet yang mesinnya masih hidup tidak pernah */
  sasaran(): Sasaran[] { return [...this.jet.filter(j => j.s === 'mati' && j.jawab), ...this.bom.filter(b => b.s === 'turun')] }
  rolled() { this.bahaya.roll() }
  lepas() { if (this.phase !== 'tempur') return false; const p = this.damar.tembak(this.f, this.kunci.siap ? this.kunci.ke : null); return !!p }
  private mulai() {
    const g = GELOMBANG[this.gelombang], n = g.pemburu + g.pembom, a0 = this.gelombang * 1.9 + 0.7; this.phase = 'tempur'; this.t = 0; this.jet = []; this.bom = []; this.misil = g.misil; this.badai = -1; this.sejak = 0; this.simpan = { selamat: this.diselamatkan, hilang: this.hilang, selam: this.selam }; this.checkpoint = this.gelombang
    for (let i = 0; i < n; i++) { const pembom = i >= g.pemburu, a = a0 + i * (pembom ? 1.35 : 0.5), R = 1750 + (pembom ? (i - g.pemburu) * 1050 : i * 130), x = PUSAT.x + Math.cos(a) * R, z = PUSAT.z + Math.sin(a) * R, T = terbangBaru(x, TINGGI_SERANG + i * 26, z, Math.atan2(-(PUSAT.x - x), -(PUSAT.z - z)), pembom ? 128 : 165); this.jet.push({ ...T, id: this.id++, r: 24, peran: pembom ? 'pembom' : 'pemburu', s: 'datang', t: 0, bom: pembom ? g.bom : 0, sisa: 99, putar: i % 2 ? 1 : -1, jawab: false, tembak: 2 + i * 2.4 }) }
    this.on.gelombang(this.gelombang)
  }
  /** mesin sebuah jet mati */
  private matikan(j: Jet6) { j.s = 'mati'; j.t = 0; j.jawab = false; j.sisa = this.tune.jatuh; this.on.mati(j) }
  step(dt: number, inp: Input) {
    const { f } = this; if (this.phase === 'film' || this.phase === 'gagal') return; this.t += dt
    if (this.phase === 'usai') { f.step(dt, { ...inp, x: 0.12, y: -0.05, burner: false }); return }
    if (this.phase === 'jatuh') { f.fall(dt); return }
    this.time += dt; f.step(dt, inp); this.batas(dt); this.kilat = Math.max(0, this.kilat - dt)
    if (this.phase === 'siap') { if (this.t > 2.6) this.mulai(); return }
    if (this.phase === 'sunyi') { if (this.t > 15) { this.gelombang++; this.mulai() } return }
    this.jetStep(dt); this.bomStep(dt); this.bahaya.step(dt, f); this.kunci.step(dt, f, this.sasaran())
    this.damar.step(dt, this.sasaran(), s => { if ('peran' in s) { const j = s as Jet6; j.s = 'selamat'; j.t = 0; this.diselamatkan++; this.on.tangkap(j, true) } else { (s as Bom).s = 'aman'; (s as Bom).t = 0; this.on.tangkap(s, false) } })
    if (this.hp <= 0) { this.phase = 'jatuh'; this.t = 0; this.on.gagal('jet'); return }
    this.badaiStep(dt)
    if (this.jet.every(j => j.s === 'selamat' || j.s === 'hilang' || j.s === 'pulang') && this.bom.every(b => b.s !== 'turun') && this.badai < 0) { if ((this.sejak += dt) > 1.7) this.berikut() }
  }
  private berikut() { const g = GELOMBANG[this.gelombang]; this.simpan = { selamat: this.diselamatkan, hilang: this.hilang, selam: this.selam }; if (g.film) { this.phase = 'film'; this.film = g.film; this.t = 0; this.on.film(g.film) } else { this.gelombang++; this.mulai() } }
  /** cuplikan dasar laut selesai */
  lanjut() { if (this.phase !== 'film') return; const a = this.film; this.film = null; this.t = 0; if (a === 'ibu') { this.phase = 'usai'; this.on.usai() } else if (a === 'manifes') this.phase = 'sunyi'; else { this.gelombang++; this.mulai() } }
  /** jangan terbang terlalu jauh dari Sekar: angin membelokkan pulang */
  private batas(dt: number) { const { f } = this, d = Math.hypot(f.pos.x - PUSAT.x, f.pos.z - PUSAT.z); if (d > 1900) f.yaw += beda(sudutKe(f.pos, PUSAT), f.yaw) * Math.min(1, dt * 0.7 * Math.min(1, (d - 1900) / 500)) }
  private jetStep(dt: number) {
    const { f } = this
    for (const j of this.jet) {
      j.t += dt
      if (j.s === 'mati') { // mesinnya mati: melayang berputar, makin menukik
        if (!j.jawab && j.t > (this.gelombang ? 0.9 : 3.4)) { j.jawab = true; this.on.jawab(j) }
        j.sisa -= dt; const p = 1 - j.sisa / this.tune.jatuh; j.yaw += j.putar * 0.22 * dt; j.bank += (j.putar * (0.4 + 0.5 * p) - j.bank) * Math.min(1, dt); j.pitch = -0.16 - 0.5 * p; j.laju = 88; const vy = -j.pos.y / Math.max(0.05, j.sisa) * (0.55 + 0.9 * p); j.vel.set(-Math.sin(j.yaw) * j.laju, vy, -Math.cos(j.yaw) * j.laju); j.pos.addScaledVector(j.vel, dt)
        if (j.sisa <= 0 || j.pos.y < 3) { j.s = 'hilang'; j.t = 0; j.pos.y = 0; this.hilang++; this.on.hilang(j); if (this.hilang >= 3) { this.phase = 'gagal'; this.on.gagal('jatuh') } } continue
      }
      if (j.s === 'selamat') { j.pos.y += (1.5 - j.pos.y) * Math.min(1, dt * 0.55); j.pos.x += j.vel.x * dt * Math.max(0, 1 - j.t / 3) * 0.5; j.pos.z += j.vel.z * dt * Math.max(0, 1 - j.t / 3) * 0.5; j.pitch += (0 - j.pitch) * Math.min(1, dt); j.bank += (0.06 * Math.sin(j.t) - j.bank) * Math.min(1, dt); continue }
      if (j.s === 'hilang') continue
      const D = Math.hypot(j.pos.x - PUSAT.x, j.pos.z - PUSAT.z)
      if (j.peran === 'pembom') { if (j.s === 'datang') { kemudi(j, sudutKe(j.pos, PUSAT), TINGGI_SERANG, dt, 0.7); if (D < 430 + 150 * (GELOMBANG[this.gelombang].bom - j.bom) && j.bom > 0 && j.t > 1.2) { j.bom--; j.t = 0; this.jatuhkan(j) } if (!j.bom) { j.s = 'serang'; j.t = 0 } } else kemudi(j, sudutKe(j.pos, PUSAT) + Math.PI / 2 * j.putar + (D > 800 ? -0.6 * j.putar : 0.3 * j.putar), TINGGI_SERANG + 60, dt, 0.6) }
      else { // pemburu: mengincar Bayu dari samping, melepaskan misil, dan tidak pernah boleh ditembak
        const d = j.pos.distanceTo(f.pos); if (j.s === 'datang' && (D < 900 || j.t > 9)) { j.s = 'serang'; j.t = 0 }
        kemudi(j, j.s === 'datang' ? sudutKe(j.pos, PUSAT) : d > 420 ? sudutKe(j.pos, f.pos) : sudutKe(j.pos, f.pos) + 1.7 * j.putar, Math.max(140, f.pos.y + 50), dt, 0.75)
        if (j.s === 'serang' && this.misil > 0 && (j.tembak -= dt) < 0 && d < 1300 && d > 350 && this.bahaya.list.length < 1 && this.badai < 0) { j.tembak = 5.5; this.misil--; this.bahaya.luncur(j.pos, f.pos); this.on.tembak() } }
    }
  }
  private jatuhkan(j: Jet6) { const p = j.pos.clone(); p.y -= 6; const b: Bom = { id: this.id++, pos: p, vel: new THREE.Vector3(((PUSAT.x - p.x) * this.tune.bom) / p.y, -this.tune.bom, ((PUSAT.z - p.z) * this.tune.bom) / p.y), r: 20, s: 'turun', t: 0 }; this.bom.push(b); this.on.bom(b) }
  private bomStep(dt: number) { for (const b of this.bom) { b.t += dt; if (b.s === 'turun') { b.pos.addScaledVector(b.vel, dt); if (b.pos.y <= 1) { b.s = 'meledak'; b.t = 0; this.selam--; this.selamKena++; this.on.bomKena(b); if (this.selam <= 0) { this.phase = 'gagal'; this.on.gagal('selam') } } } else if (b.s === 'aman') b.pos.y += (1 - b.pos.y) * Math.min(1, dt * 0.6) } }
  /** badai matahari datang sesudah semua pembom melepas bomnya: tanda 2,6 detik, kilat, lalu mesin mereka mati satu demi satu */
  private badaiStep(dt: number) {
    const g = GELOMBANG[this.gelombang], hidup = this.jet.filter(j => j.s === 'datang' || j.s === 'serang')
    if (this.badai < 0 && hidup.length && !this.urut.length) { const siap = hidup.every(j => j.s === 'serang' && j.t > (this.gelombang ? 3.5 : 1.2)) && this.misil <= 0 && !this.bahaya.list.length; if (siap || this.t > 34) { this.badai = 2.6; this.on.tanda() } }
    if (this.badai >= 0 && (this.badai -= dt) < 0) { this.badai = -1; this.kilat = 1.4; this.on.kilat(); this.urut = [...g.mati]; hidup.sort((a, b) => a.pos.distanceTo(PUSAT) - b.pos.distanceTo(PUSAT)); this.antre = hidup }
    if (this.urut.length) { this.urut = this.urut.map(x => x - dt); while (this.urut.length && this.urut[0] <= 0) { this.urut.shift(); const j = this.antre.shift(); if (j) this.matikan(j) } if (!this.urut.length) for (const j of this.antre) j.s = 'pulang' }
  }
  private antre: Jet6[] = []
}
/** pilot uji: menuju sasaran yang paling mendesak */
export const KEBIASAAN = { biasa: { lambat: 0.28, roll: 0.35, api: 1 }, santai: { lambat: 0.55, roll: 0.75, api: 0 }, jago: { lambat: 0.1, roll: 0.3, api: 1 } }
export function pilot61(run: Teratai, k: keyof typeof KEBIASAAN = 'biasa', aksi = { roll: () => { if (run.f.roll()) run.rolled() }, lepas: () => { run.lepas() } }) {
  const H = KEBIASAAN[k], inp: Input = { x: 0, y: 0, ax: 0, ay: 0, burner: false, top: false, cockpit: false }, d = new THREE.Vector3(); let tahan = 0, jeda = 0, jauh = 0
  return (dt: number) => {
    const { f } = run; jeda -= dt; const semua = run.sasaran().filter(s => !run.damar.list.some(p => p.ke === s)); let best: Sasaran | null = null, b = 1e9; for (const s of semua) { const sisa = s.vel.y < 0 ? s.pos.y / -s.vel.y : 20, L = s.pos.distanceTo(f.pos); const w = sisa + L / 400; if (w < b) { b = w; best = s } }
    const jatuh = run.jet.find(j => j.s === 'mati'), ke = best ?? (jatuh as Sasaran | undefined); if (ke) d.copy(ke.pos).addScaledVector(ke.vel, 0.4).sub(f.pos); else { const a = sudutKe(f.pos, PUSAT) + 1.2; depan(a, d); d.y = (200 - f.pos.y) / 400 }
    // sasaran terlalu dekat di samping: menjauh lurus dulu, baru berbalik
    if (ke && d.length() < 380 && Math.abs(beda(Math.atan2(-d.x, -d.z), f.yaw)) > 0.7) jauh = 1.7; if ((jauh -= dt) > 0) { depan(f.yaw, d); d.y = (ke ? ke.pos.y - f.pos.y : 0) / 700; d.multiplyScalar(300) }
    setir(f, d, inp); inp.burner = !!H.api && !!ke && d.length() > 900 && Math.abs(inp.x) < 0.5
    if (run.kunci.siap && best && run.kunci.ke === best && !run.damar.list.some(p => p.ke === best)) { if ((tahan += dt) > H.lambat && jeda < 0) { aksi.lepas(); jeda = 0.5; tahan = 0 } } else tahan = 0
    const m = run.bahaya.dekat; if (m && m.tti < H.roll && f.rollWait <= 0) aksi.roll(); return inp
  }
}
