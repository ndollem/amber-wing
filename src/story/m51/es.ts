// Aturan misi 5.1 Di Bawah Es: turun pelan sambil memasang suar, mengangkat inti tua, lalu keluar sebelum dindingnya menutup. Tanpa DOM, jadi bisa diterbangkan pilot uji di Node.
import * as THREE from 'three'
import type { Level } from '../../difficulty'
import { ALAP, Flight, clamp, damp, lerp, type Input } from '../../flight'
import { heightAt, smooth } from '../../world'
import { ES } from '../fase5/tingkat'
import { wrap } from '../m11/course'
import { LONG, MULAI, MULUT, PILAR, RUANG, SUAR, at, half, lantai, locate } from './retakan'

const FRAME = { ...ALAP, cruise: 110, burner: 168, turn: 0.95, margin: -400, floor: 0, brave: 0, ceiling: 2000 }
const still: Input = { x: 0, y: 0, ax: 0, ay: 0, burner: false, top: false, cockpit: false }
const easy = (t: number) => { const k = clamp(t, 0, 1); return k * k * (3 - 2 * k) }
/** skala Camar, setengah lebar sayapnya yang terlihat, dan sisanya saat miring */ export const BESAR = 0.72, SAYAP = 18.6 * BESAR, MIRING = 4.6
/** tinggi jelajah di atas dasar, dan batas anginnya */ export const JELAJAH = 56, ANGIN_ATAS = 98
/** detik adegan hewan kecil, mengangkat inti, dan berbalik */ export const LAMA_HEWAN = 6.4, LAMA_BALIK = 2.6
export const NYAWA = 3
export type Jenis = 'batu' | 'pilar' | 'jembatan' | 'longsor'
/** runtuhan di jalan keluar, urut dari ruang inti. batu = bongkah dari atas, pilih sisi; pilar = tumbang melintang, lewat atas; jembatan = melorot, lewat bawah; longsor = satu sisi tertutup */
export const RUNTUH: { u: number; j: Jenis; lat?: number[]; sisi?: 1 | -1 }[] = [
  { u: 780, j: 'batu', lat: [-34, 2] }, { u: 1420, j: 'pilar', sisi: 1 }, { u: 1980, j: 'jembatan' }, { u: 2560, j: 'longsor', sisi: -1 },
  { u: 3120, j: 'batu', lat: [0, 36] }, { u: 3640, j: 'jembatan' }, { u: 4020, j: 'pilar', sisi: -1 }, { u: 4560, j: 'longsor', sisi: 1 }, { u: 5060, j: 'batu', lat: [-36, 0] },
  // tambahan: dua runtuhan yang menyusul rapat, jadi menghindar yang pertama harus sambil membaca yang kedua
  { u: 1130, j: 'batu', lat: [0, 34] }, { u: 5480, j: 'pilar', sisi: -1 },
]
export const UKUR = { batu: { r: 17, atas: 124 }, pilar: { atas: 62, r: 14 }, jembatan: { bawah: 54, r: 15 }, longsor: { long: 170, tinggi: 140 } }
/** kecepatan runtuh sesudah tandanya habis (detik sampai menutup) */ export const JATUH = 0.9
export class Runtuhan {
  t = -1; kena = false
  constructor(readonly s: number, readonly j: Jenis, public lat: number[], readonly sisi: 1 | -1, readonly tanda: number, readonly bebas: number) {}
  /** 0 = masih di atas, 1 = sudah di tempatnya */ get turun() { const u = clamp((this.t - this.tanda) / JATUH, 0, 1); return u * u }
  /** letak aman: ke samping (m), dan tinggi di atas dasar */
  aman(dariLat: number): { lat: number; y: number } {
    if (this.j === 'pilar') return { lat: 0, y: 88 }; if (this.j === 'jembatan') return { lat: 0, y: 34 }
    const h = half(this.s); if (this.j === 'longsor') return { lat: -this.sisi * (h - this.bebas / 2), y: JELAJAH }
    let best = 0, jauh = -1e9; for (let l = -h + SAYAP + 7; l <= h - SAYAP - 7; l += 3) { const d = Math.min(...this.lat.map(q => Math.abs(q - l))) - Math.abs(l - dariLat) * 0.15; if (d > jauh) { jauh = d; best = l } } return { lat: best, y: JELAJAH }
  }
  /** lebar timbunan longsor sekarang, dari dindingnya */ tepi() { const h = half(this.s); return h - Math.max(0, 2 * h - this.bebas) * easy((this.t - this.tanda) / 1.2) }
}
/** jari-jari bongkah yang jatuh ke ruang inti (m) */ export const BONGKAH_R = 13
export type Fase = 'turun' | 'hewan' | 'angkat' | 'balik' | 'keluar' | 'jatuh' | 'habis' | 'selesai'
export class Es {
  f = new Flight({ ...FRAME }); phase: Fase = 'turun'; time = 0; t = 0
  /** letak di jalur (dari mulut), ke samping menurut arah terbang, dan arah jalur */ s = 0; lat = 0; road = 0; /** 1 = turun, -1 = keluar */ arah: 1 | -1 = 1
  hp = 5; safe = 0; jatuh = 0; hits = 0; checkpoint = 0; hold = false; tilt = 0; brake = false; slow = 0
  suar = SUAR.map(() => false); lewatSuar = SUAR.map(() => false); /** sisa waktu keluar */ jam = 0
  runtuh: Runtuhan[] = []; dibantu = false; bersih = true
  /** latihan: 0 = tidak, 1 kemudi, 2 miring, 3 suar */ latih = 0; beres = 0
  /** ruang inti: letak dari pusat, laju, meteran 0..1 */ u = 0; w = 0; vu = 0; vw = 0; tahan = 0; dalam = false
  /** tinggi di atas dasar */ get rel() { return this.f.pos.y - lantai(this.s) }
  get out() { return LONG - this.s }
  on: { bump?(): void; bongkah?(): void; pecah?(u: number, w: number, kena: boolean): void; lelah?(): void; crash?(n: number): void; lanjut?(): void; atas?(): void; suar?(i: number): void; lewat?(i: number): void; tambah?(i: number, d: number): void; hutan?(): void; hewan?(): void; angkat?(): void; terangkat?(): void; keluar?(): void; runtuh?(r: Runtuhan): void; hantam?(r: Runtuhan): void; mulut?(): void; tembus?(bersih: boolean): void; habis?(): void; selesai?(): void; latih?(n: number): void; beres?(): void } = {}
  /** kali kehabisan waktu: tiap kali mengulang diberi waktu lebih, supaya suar yang terlewat tidak membuat buntu */ telat = 0; /** jatuh di seluruh misi, tidak dihapus saat mengulang */ jatuhSemua = 0; private tambahan = 0; /** detik paling lama kaitnya menunggu percakapan selesai */ tungguKata = 0; /** pemain sudah menggeser pesawat di ruang inti; kaitnya tidak bekerja sendiri */ digeser = false; /** bongkah yang jatuh ke ruang inti: letak bayangannya, dan detik sejak tandanya */ bongkah: { u: number; w: number; t: number } | null = null; private bongkahT = 3; private miringT = 0; /** sayap baru lepas dari Miring karena ditahan terlalu lama */ lelah = 0
  private told = new Set<string>(); private heal = 0; private atasT = 0; private ulang = LONG; private dua = 0
  constructor(public level: Level) { this.reset() }
  get tune() { return ES[this.level] }
  get flying() { return ['turun', 'angkat', 'balik', 'keluar'].includes(this.phase) }
  private once(k: string) { if (this.told.has(k)) return false; this.told.add(k); return true }
  /** jarak ke celah mulut (m), hanya di jalan keluar */ get celah() { const d = this.arah < 0 ? this.s - MULUT.s : 1e9; return d > -MULUT.long - 30 ? d : 1e9 }
  /** suar berikutnya yang bisa dipasang, dan jaraknya */
  get suarDepan() { if (this.phase !== 'turun') return null; const i = SUAR.findIndex((q, k) => !this.suar[k] && q.s > this.s - 70); return i < 0 ? null : { i, d: SUAR[i].s - this.s } }
  get bisaSuar() { const q = this.suarDepan; return !!q && q.d < 190 && q.d > -70 }
  get bahaya() { return this.runtuh.find(r => r.t >= 0 && this.s > r.s - (r.j === 'longsor' ? UKUR.longsor.long / 2 : 20)) ?? null }

  /** from: 0 awal, 1 ruang inti, 2 jalan keluar. sisa = lanjut sesudah jatuh, dari suar terakhir */
  reset(level = this.level, from = 0, sisa = false) {
    this.level = level; const T = this.tune, f = (this.f = new Flight({ ...FRAME })); f.slot = f.sheer = true
    this.t = this.safe = this.tilt = this.slow = this.lat = this.heal = this.atasT = this.u = this.w = this.vu = this.vw = this.tahan = this.tungguKata = this.miringT = this.lelah = 0; this.hold = this.brake = this.dalam = this.dibantu = this.digeser = false; this.bongkah = null; this.bongkahT = 2.2; this.hp = T.hp; this.latih = this.beres = 0
    if (!sisa) { this.jatuh = 0; this.told.clear(); this.lewatSuar = SUAR.map(() => false); this.ulang = RUANG.s - 260 }
    if (!from && !sisa) { this.time = this.hits = this.telat = this.jatuhSemua = this.tambahan = 0; this.suar = SUAR.map(() => false); this.bersih = true } if (from === 2 && !sisa) { if (!this.time) this.suar = SUAR.map(() => true); this.bersih = true }
    this.checkpoint = from; this.arah = from === 2 ? -1 : 1; this.s = from === 0 ? MULAI : from === 1 ? RUANG.s - 420 : this.ulang; this.phase = from === 2 ? 'keluar' : 'turun'
    if (from === 2) { const perlu = this.s / T.keluar, nanti = SUAR.filter((q, i) => this.suar[i] && !this.lewatSuar[i] && q.s < this.s).length * T.suar; this.jam = sisa ? Math.max(this.jam, perlu * 1.12 - nanti + 5) : T.modal + this.telat * 6; if (!sisa) this.tambahan = this.telat * 6 }
    this.runtuh = RUNTUH.map(r => new Runtuhan(LONG - r.u, r.j, [...(r.lat ?? [])], r.sisi ?? 1, T.tanda, T.bebas)); for (const r of this.runtuh) if (r.s > this.s - 60) r.t = this.arah < 0 ? 99 : -1
    const p = at(this.s), yaw = p.yaw + (this.arah < 0 ? Math.PI : 0); f.pos.set(p.x, lantai(this.s) + JELAJAH, p.z); f.yaw = this.road = yaw; f.speed = this.arah < 0 ? T.keluar : T.masuk
  }
  mulaiLatihan() { this.latih = 1; this.beres = 0; this.on.latih?.(1) }
  selesaiLatihan() { this.latih = 0; this.on.latih?.(0) }
  /** sisa waktu tanpa tambahan dari mengulang, untuk bintang */ get sisaJujur() { return this.jam - this.tambahan }
  private belajar(dt: number) {
    if (!this.latih) return
    if (this.beres > 0) { if ((this.beres -= dt) <= 0) { this.beres = 0; this.dua = 0; if (this.latih === 3) this.selesaiLatihan(); else this.on.latih?.(++this.latih) } return }
    const ok = this.latih === 1 ? (this.dua += Math.abs(this.f.sx) > 0.35 ? dt : 0) > 0.7 : this.latih === 2 ? (this.dua += this.tilt > 0.75 ? dt : 0) > 0.45 : this.suar[0]
    if (ok) { this.beres = 1.3; this.on.beres?.() } else if (this.latih === 3 && this.s > SUAR[0].s + 80) this.selesaiLatihan()
  }
  /** tombol Suar */
  pasang() { const q = this.suarDepan; if (!q || !this.bisaSuar) return false; this.suar[q.i] = true; this.on.suar?.(q.i); return true }

  step(dt: number, inp: Input) {
    const { f } = this, T = this.tune; this.t += dt; if (this.flying || this.phase === 'hewan') this.time += dt; this.safe = Math.max(0, this.safe - dt); for (const r of this.runtuh) if (r.t >= 0) r.t += dt
    if (this.phase === 'jatuh') { if (this.t < 1.3) { f.fall(dt); f.pos.y = Math.max(f.pos.y, lantai(this.s) + 5) } if (this.t > 1.8 && this.jatuh < NYAWA) { this.reset(this.level, this.checkpoint === 2 ? 2 : this.checkpoint, true); this.on.lanjut?.() } return }
    if (this.phase === 'habis' || this.phase === 'selesai') { this.bebas(dt); return }
    if (this.phase === 'hewan') { if (this.t > LAMA_HEWAN) { this.phase = 'angkat'; this.t = 0; this.checkpoint = 1; this.on.angkat?.() } return }
    if (this.phase === 'angkat') return this.angkat(dt, inp)
    if (this.phase === 'balik') { const k = easy(this.t / LAMA_BALIK), p = at(RUANG.s), q = at(RUANG.s - 260); f.pos.set(lerp(p.x, q.x, k * k), lantai(this.s) + 62 - 6 * k, lerp(p.z, q.z, k * k)); f.yaw = p.yaw + Math.PI * easy(this.t / (LAMA_BALIK * 0.8)); f.bank = 0.55 * Math.sin(Math.PI * k); f.pitch = 0; f.speed = 40 + (T.keluar - 40) * k; if (k >= 1) { this.ulang = RUANG.s - 260; this.checkpoint = 2; this.telat = 0; this.reset(this.level, 2); this.on.keluar?.() } return }
    this.terbang(dt, inp); if (!this.flying) return
    if (this.phase === 'turun') this.menurun(dt); else this.menuju(dt)
  }

  private terbang(dt: number, inp: Input) {
    const { f } = this, T = this.tune, keluar = this.arah < 0, c = this.celah; let x = inp.x, y = inp.y
    if (c < 74 && T.bantu && !this.hold) this.dibantu = true; else if (c > 900) this.dibantu = false
    this.lelah = Math.max(0, this.lelah - dt); if (this.hold && !this.lelah && this.tilt > 0.6) { if ((this.miringT += dt) > 2.8) { this.miringT = 0; this.lelah = 1.4; this.on.lelah?.() } } else if (!this.hold) this.miringT = Math.max(0, this.miringT - 3 * dt)
    const miring = (this.hold && !this.lelah) || this.dibantu, b = keluar ? this.bahaya : null, ragu = b && Math.abs(b.aman(this.lat).lat - this.lat) > 22 ? 1 : 0, want = this.brake ? 1 : inp.burner ? 0 : T.pelan * Math.max(ragu, c < 420 ? 1 : 0); this.slow = lerp(this.slow, want, damp(this.brake ? 6 : 2.5, dt)); this.tilt = lerp(this.tilt, miring ? 1 : 0, damp(miring ? 7 : 5, dt))
    const laju = keluar ? T.keluar : T.masuk; f.frame.cruise = laju * (1 - 0.4 * this.slow); f.frame.burner = keluar ? laju * 1.34 : laju * 1.15; f.frame.turn = FRAME.turn * (1 - 0.5 * this.tilt) * (1 + 0.22 * this.slow); if (this.slow > 0.3 && f.speed > f.frame.cruise) f.speed = lerp(f.speed, f.frame.cruise, damp(1.6, dt))
    const tuntun = keluar ? T.tuntun : Math.min(0.8, T.tuntun); if (tuntun) f.yaw += wrap(this.road - f.yaw) * damp(tuntun * (1 - 0.7 * Math.abs(x)), dt)
    // tanpa jari jet mencari tinggi yang nyaman; naik turunnya selalu diukur dari dasar retakan
    const s0 = this.s, rel = this.rel; if (Math.abs(y) < 0.08) y = clamp((rel - JELAJAH) / 90, -0.35, 0.35)
    f.step(dt, { ...inp, x, y, top: false }); const lebih = Math.max(0, rel - ANGIN_ATAS); if (this.s > 900 && lebih > 0) { f.pos.y -= Math.min(90, lebih * 3) * dt; f.pitch -= Math.min(0.9, lebih * 0.03) * dt }
    const q = locate(f.pos.x, f.pos.z, this.s, 9); this.s = q.s; this.lat = q.lat * this.arah; this.road = q.yaw + (keluar ? Math.PI : 0); f.pos.y = Math.max(f.pos.y + lantai(this.s) - lantai(s0), lantai(this.s) + 10)
    if (c < 170) { const tarik = clamp(-this.lat, -1, 1) * (T.bantu ? 14 : T.tuntun * 16) * dt; f.pos.x += Math.cos(this.road) * tarik; f.pos.z -= Math.sin(this.road) * tarik; f.yaw += wrap(this.road - f.yaw) * damp(T.bantu ? 2.6 : 1.2, dt) }
    this.atasT = this.s > 900 && this.rel > ANGIN_ATAS + 6 ? this.atasT + dt : Math.max(0, this.atasT - 2 * dt); if (this.atasT > 0.35 && this.once(`atas${Math.floor(this.time / 6)}`)) this.on.atas?.(); if (this.atasT > 2.4) { this.atasT = 0.8; this.sakit(1) }
    if (this.hp < T.hp && (this.heal += dt) > T.pulih) { this.hp++; this.heal = 0 }
    this.dinding(dt)
  }
  /** terbang lurus sendiri: sesudah selesai, atau sesudah waktunya habis */
  private bebas(dt: number) { const { f } = this; f.step(dt, { ...still, x: clamp(wrap(f.yaw - this.road) * 1.5, -0.5, 0.5), y: this.phase === 'selesai' ? -0.35 : 0 }); f.pos.y = Math.max(f.pos.y, Math.max(lantai(this.s), heightAt(f.pos.x, f.pos.z)) + 16); const q = locate(f.pos.x, f.pos.z, this.s, 9); this.s = q.s }

  private menurun(dt: number) {
    this.belajar(dt); const lalu = SUAR.findIndex((q, i) => !this.suar[i] && this.s > q.s + 70); if (lalu >= 0 && this.once(`lewat${lalu}`)) this.on.lewat?.(lalu)
    for (const p of PILAR) if (Math.abs(p.s - this.s) < p.r + 8 && Math.abs(p.lat - this.lat) < p.r + this.lebar * 0.86) { this.dorong(Math.sign(this.lat - p.lat) || 1, dt, 70); this.sakit(1) }
    if (this.s > 3300 && this.once('hutan')) this.on.hutan?.()
    if (this.s > RUANG.s - 150) { this.phase = 'hewan'; this.t = 0; if (this.latih) this.selesaiLatihan(); this.checkpoint = 1; this.on.hewan?.(); const p = at(RUANG.s); this.f.pos.set(p.x, lantai(this.s) + 62, p.z); this.f.yaw = this.road = p.yaw; this.f.pitch = this.f.bank = this.f.turn = 0; this.f.speed = 0; this.s = RUANG.s; this.lat = 0; this.tilt = this.slow = 0; this.u = 34; this.w = 26; this.vu = this.vw = 0; this.tempatkan() }
  }
  private tempatkan() { const p = at(RUANG.s), c = Math.cos(p.yaw), s = Math.sin(p.yaw); this.f.pos.set(p.x + c * this.u + s * this.w, lantai(RUANG.s) + 62 + 1.6 * Math.sin(this.time * 1.7), p.z - s * this.u + c * this.w); this.f.yaw = p.yaw; this.f.vel.set(0, 0, 0) }
  /** angin yang berputar di ruang inti: mendorong pelan, arahnya berganti */ get angin() { const T = this.tune, a = this.time * 0.9; return { u: T.angin * Math.sin(a) + T.angin * 0.4 * Math.sin(a * 2.3 + 1), w: T.angin * Math.cos(a * 0.7 + 2) } }
  /** melayang di atas inti: geser jari menggeser pesawat, dan harus tetap di dalam lingkaran sampai kailnya mengait */
  private angkat(dt: number, inp: Input) {
    const { f } = this, T = this.tune, g = this.angin; f.sx = lerp(f.sx, inp.x, damp(8, dt)); f.sy = lerp(f.sy, inp.y, damp(8, dt)); const bantu = this.level === 'kadet' && Math.hypot(inp.x, inp.y) < 0.08 && Math.hypot(this.u, this.w) > T.lingkar * 1.15 ? 0.16 : 0
    this.vu += (f.sx * 46 + g.u - this.vu * 1.5 - this.u * bantu) * dt; this.vw += (f.sy * 46 + g.w - this.vw * 1.5 - this.w * bantu) * dt; this.u = clamp(this.u + this.vu * dt, -90, 90); this.w = clamp(this.w + this.vw * dt, -90, 90)
    f.bank = lerp(f.bank, -clamp(this.vu / 60, -0.4, 0.4), damp(5, dt)); f.pitch = lerp(f.pitch, -clamp(-this.vw / 90, -0.3, 0.3), damp(5, dt)); this.tempatkan()
    this.dalam = Math.hypot(this.u, this.w) < T.lingkar; if (Math.hypot(inp.x, inp.y) > 0.15) this.digeser = true; this.tahan = clamp(this.tahan + (this.dalam && this.digeser ? dt / T.tahan : -dt / (T.tahan * 1.6)), 0, 1)
    const b = this.bongkah; if (!b) { if (this.digeser && this.tahan < 0.88 && (this.bongkahT -= dt) <= 0) { this.bongkah = { u: clamp(this.u, -26, 26), w: clamp(this.w, -26, 26), t: 0 }; this.on.bongkah?.() } } else if ((b.t += dt) >= T.bongkah) { const kena = Math.hypot(this.u - b.u, this.w - b.w) < BONGKAH_R; this.bongkah = null; this.bongkahT = T.bongkah * 1.7; this.on.pecah?.(b.u, b.w, kena); if (kena) { this.tahan = Math.max(0, this.tahan - 0.35); const d = Math.hypot(this.u - b.u, this.w - b.w) || 1; this.vu += ((this.u - b.u) / d) * 34; this.vw += ((this.w - b.w) / d) * 34; } }
    if (this.tungguKata > 0 && this.tahan > 0.9) { this.tahan = 0.9; this.tungguKata -= dt }
    if (this.tahan >= 1) { this.phase = 'balik'; this.t = 0; this.on.terangkat?.() }
  }

  private menuju(dt: number) {
    const { f } = this, T = this.tune; this.jam -= dt; if (this.jam <= 0) { this.jam = 0; this.phase = 'habis'; this.t = 0; this.telat++; this.on.habis?.(); return }
    SUAR.forEach((q, i) => { if (!this.lewatSuar[i] && this.s < q.s) { this.lewatSuar[i] = true; if (this.suar[i]) { this.jam += T.suar; this.ulang = q.s; this.on.tambah?.(i, T.suar) } } })
    for (const r of this.runtuh) {
      const d = this.s - r.s; if (r.t < 0 && d < (T.tanda + JATUH + 0.75) * Math.max(f.speed, T.keluar * 0.75) && d > 0) { r.t = 0; if (r.j === 'batu') { const geser = clamp(this.lat, -20, 20) * T.incar; r.lat = r.lat.map(l => l + geser) } this.on.runtuh?.(r) }
      if (r.t < r.tanda || r.kena) continue; if (r.turun >= 1 && this.once(`hantam${r.s}`)) this.on.hantam?.(r)
      const U = UKUR, y = this.rel, k = r.turun
      if (r.j === 'batu') { if (Math.abs(d) < U.batu.r && r.lat.some(l => Math.abs(l - this.lat) < U.batu.r + this.lebar * 0.8) && y < U.batu.atas + (1 - k) * 200 && (k > 0.75 || y > 60 + (1 - k) * 160)) { r.kena = true; this.sakit(2) } }
      else if (r.j === 'pilar') { if (Math.abs(d) < U.pilar.r + 6 && k > 0.8 && y < U.pilar.atas + 5) { r.kena = true; f.pos.y += 22; f.pitch = 0.3; this.sakit(2) } }
      else if (r.j === 'jembatan') { if (Math.abs(d) < U.jembatan.r + 6 && k > 0.8 && y > U.jembatan.bawah - 5) { r.kena = true; f.pos.y -= 16; f.pitch = -0.2; this.sakit(2) } }
    }
    if (this.celah < 620 && this.once('mulut')) this.on.mulut?.()
    if (Math.abs(this.s - MULUT.s) < MULUT.long) { const lewat = Math.abs(this.lat) + lerp(SAYAP, MIRING, this.tilt) - T.celah / 2; if (lewat > 0) { const m = Math.min(lewat, 70 * dt) * (-Math.sign(this.lat) || 1); f.pos.x += Math.cos(this.road) * m; f.pos.z -= Math.sin(this.road) * m; f.yaw += wrap(this.road - f.yaw) * 0.3; this.bersih = false; if (this.tilt < 0.5) { this.safe = 0; this.sakit(9) } else this.sakit(2) } if (this.dibantu) this.bersih = false }
    if (this.s < MULUT.s - MULUT.long - 20 && this.once('tembus')) this.on.tembus?.(this.bersih)
    if (this.s < MULUT.s - 330) { this.phase = 'selesai'; this.t = 0; this.on.selesai?.() }
  }
  /** setengah lebar yang terlihat sekarang */ get lebar() { return lerp(SAYAP, MIRING, this.tilt) }
  private dorong(k: number, dt: number, laju: number) { const m = laju * dt * k; this.f.pos.x += Math.cos(this.road) * m; this.f.pos.z -= Math.sin(this.road) * m; this.f.yaw -= k * 0.7 * dt; this.f.speed = Math.max(Math.min(this.f.speed, 80), this.f.speed - 50 * dt) }
  private sakit(n: number) { this.heal = 0; if (this.safe) return; this.safe = 1.4; this.hits++; if (this.latih) { this.on.bump?.(); return } this.hp -= n; if (this.hp <= 0) { this.phase = 'jatuh'; this.t = 0; this.jatuh++; this.jatuhSemua++; this.on.crash?.(this.jatuh) } else this.on.bump?.() }
  private dinding(dt: number) {
    const { f } = this, T = this.tune, p = f.pos, w = this.lebar, rx = Math.cos(f.yaw), rz = -Math.sin(f.yaw); let push = 0
    const jaga = this.arah > 0 ? Math.max(8, T.jaga) : T.jaga; if (jaga) for (const k of [-1, 1]) for (const d of [18, 27, 36]) if (heightAt(p.x + rx * d * k, p.z + rz * d * k) > p.y - 3) { const m = jaga * (1.3 - d / 40) * dt; p.x -= rx * k * m; p.z -= rz * k * m; break }
    for (const k of [-1, 1]) if (heightAt(p.x + rx * w * k, p.z + rz * w * k) > p.y - 3) push -= k
    const nose = heightAt(p.x - Math.sin(f.yaw) * 16, p.z - Math.cos(f.yaw) * 16) > p.y - 2
    for (const r of this.runtuh) if (r.j === 'longsor' && r.t >= r.tanda && Math.abs(this.s - r.s) < UKUR.longsor.long / 2 && this.rel < UKUR.longsor.tinggi && this.lat * r.sisi + w > r.tepi()) { push = -r.sisi; if (!r.kena) { r.kena = true; this.sakit(1) } }
    if (!push && !nose) return; if (!push) push = this.lat > 0 ? -1 : 1; this.dorong(push, dt, 82); this.sakit(1)
  }
  /** jalan yang aman di depan, untuk petunjuk dan pilot uji */
  aman(): { lat: number; y: number; miring: boolean } {
    const c = this.celah; if (c < 460) return { lat: 0, y: JELAJAH, miring: c < 100 }
    if (this.arah > 0) { const p = PILAR.find(q => q.s > this.s - 12 && q.s < this.s + 260); if (p) { const h = half(p.s) - SAYAP - 8, kiri = p.lat - p.r - SAYAP - 9, kanan = p.lat + p.r + SAYAP + 9; return { lat: clamp(kanan > h || (kiri > -h && Math.abs(kiri - this.lat) < Math.abs(kanan - this.lat)) ? kiri : kanan, -h, h), y: JELAJAH, miring: false } } return { lat: 0, y: JELAJAH, miring: false } }
    const r = this.bahaya; return r ? { ...r.aman(this.lat), miring: false } : { lat: 0, y: JELAJAH, miring: false }
  }
}

export interface Habit { shake: number; lag: number; miring: boolean; suar: number; tinggi?: boolean; diam?: boolean; burner?: boolean }
export const HABITS: Record<string, Habit> = {
  rapi: { shake: 0, lag: 0, miring: true, suar: 1, burner: true }, biasa: { shake: 0.2, lag: 0.14, miring: true, suar: 0.9 }, jempol: { shake: 0.3, lag: 0.28, miring: true, suar: 0.8 }, kikuk: { shake: 0.42, lag: 0.42, miring: true, suar: 0.5 },
  tegak: { shake: 0.1, lag: 0.14, miring: false, suar: 1 }, tinggi: { shake: 0.1, lag: 0.14, miring: true, suar: 1, tinggi: true }, diam: { shake: 0, lag: 0, miring: false, suar: 0, diam: true },
}
export function makePilot(e: Es, h: Habit, seed = 1) {
  let t = 0, a = (seed * 7919) % 9973; const rnd = () => (a = (a * 7621 + 1) % 32768) / 32768, mau = SUAR.map(() => rnd() < h.suar), late: { i: Input; hold: boolean }[] = []
  return (dt: number): Input => {
    t += dt; const { f } = e, g = (k: number) => h.shake * Math.sin(t * k + seed) * Math.sin(t * k * 0.4 + seed * 2), out: Input = { ...still }; let hold = false
    if (h.diam) { e.hold = false; return out }
    const s = e.suarDepan; if (s && e.bisaSuar && mau[s.i]) e.pasang()
    if (e.phase === 'angkat' && e.bongkah && e.bongkah.t > h.lag + 0.25 && Math.hypot(e.u - e.bongkah.u, e.w - e.bongkah.w) < BONGKAH_R + 5) { const du = e.u - e.bongkah.u || 1, dw = e.w - e.bongkah.w || 0.3, d = Math.hypot(du, dw); out.x = du / d; out.y = dw / d } else if (e.phase === 'angkat') { out.x = clamp(-e.u / 24 - e.vu / 22 + g(1.3), -1, 1); out.y = clamp(-e.w / 24 - e.vw / 22 + g(1.7), -1, 1) }
    else if (e.phase === 'turun' || e.phase === 'keluar') {
      const q = e.aman(), jauh = clamp(f.speed * 0.9, 70, 150), p = at(e.s + e.arah * jauh, q.lat * e.arah), yaw = wrap(Math.atan2(-(p.x - f.pos.x), -(p.z - f.pos.z)) - f.yaw)
      out.x = clamp(-yaw * 3 + g(1.3), -1, 1); out.y = h.tinggi ? -1 : clamp((e.rel - q.y) / 26 + g(1.7) * 0.6, -1, 1); hold = q.miring && h.miring; out.burner = !!h.burner && e.arah < 0 && !e.bahaya && e.celah > 500
    }
    late.push({ i: out, hold }); const n = Math.round(h.lag / dt), k = late.length > n ? late[late.length - 1 - n] : late[0]; if (late.length > 90) late.shift(); e.hold = k.hold; return k.i
  }
}
