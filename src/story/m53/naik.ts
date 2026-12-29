// Aturan misi 5.3 Pintu Langit: naik lewat tiga lapis langit bersama armada, menolong kawan yang dikejar, lalu menahan jet di simpul perisai sampai pintunya terbuka. Tanpa DOM.
// Jet terbang di dalam koridor yang naik: u = ke kanan, w = ke atas, dari garis tengahnya. Jadi terbang tinggi atau menepi tidak pernah menjadi jalan keluar.
import * as THREE from 'three'
import type { Level } from '../../difficulty'
import { ALAP, Flight, clamp, damp, lerp, type Input } from '../../flight'
import { rng, smooth } from '../../world'
import { Cahaya } from '../fase5/cahaya'
import { CINCIN, NAIK } from '../fase5/tingkat'
import type { Front } from '../save'

export type Kawan53 = 'zainab' | 'cole' | 'hana' | 'togar' | 'laras'
export type Fase = 'badai' | 'lautan' | 'batas' | 'pintu' | 'tembus' | 'luar' | 'selesai' | 'lepas'
export const FROM: Fase[] = ['badai', 'lautan', 'batas', 'pintu']
/** detik tiap lapis */ export const LAMA = { badai: 46, lautan: 50, batas: 44, tembus: 3.4, luar: 9.5 }
/** lapisan awan yang ditembus, laju maju (m/detik), batas koridor, dan arah terbangnya: ke matahari */
export const AWAN = 620, LAJU = 170, BATAS = { u: 150, w: 86 }, YAW = Math.atan2(0.42, 0.78)
const FX = -Math.sin(YAW), FZ = -Math.cos(YAW), RX = Math.cos(YAW), RZ = -Math.sin(YAW)
/** kawan dalam barisan: di depan, ke kanan, ke atas */ export const BARIS: Record<Kawan53, [number, number, number]> = { zainab: [175, -78, 16], cole: [215, -128, 34], hana: [250, 40, 46], togar: [120, 92, 8], laras: [150, 118, -6] }
export interface Teman { siapa: Kawan53; a: number; u: number; w: number; /** detik tersisa selama dikejar */ sisa: number; dikejar: boolean; tertinggal: number; /** pernah tertinggal: bintangnya hilang walaupun ia menyusul */ pernah?: boolean }
export interface Musuh { id: number; a: number; u: number; w: number; vu: number; vw: number; ke: Teman | null; t: number; fase: number; jatuh: number; pergi: number }
export interface Petir { u: number; t: number; hit: boolean; lewat: boolean }
export interface Serpih { id: number; a: number; u: number; w: number; r: number; hit: boolean; putar: number }
export interface Misil { a: number; u: number; w: number; t: number; ke: Musuh | null }
/** detik garis petir menyala sebelum menyambar, dan setengah lebarnya (m) */ export const SAMBAR = { tanda: 1.6, r: 24 }
const v = new THREE.Vector3()
export class Naik {
  f = new Flight({ ...ALAP }); phase: Fase = 'badai'; time = 0; t = 0; checkpoint = 0
  u = 0; w = 0; vu = 0; vw = 0; maju = 0; /** tinggi garis tengah koridor (m di dunia) */ tinggi = 150; /** 0..1 makin licin dan makin sunyi */ licin = 0; dorong = 0
  inti = 5; safe = 0; hits = 0; dodged = 0; downed = 0
  teman: Teman[] = []; musuh: Musuh[] = []; petir: Petir[] = []; serpih: Serpih[] = []; misil: Misil[] = []; cahaya = new Cahaya(); ammo = 4; reload = 0; incar: Musuh | null = null; kunci = 0
  /** simpul perisai: letaknya, meteran 0..1, dan jet di dalamnya */ su = 0; sw = 0; tahan = 0; /** detik paling lama pintunya menunggu kalimat radio selesai */ tungguKata = 0; dalam = false
  latih = 0; beres = 0; private dua = 0; private jam = 0; private seq = 0; private rnd = rng(53); private told = new Set<string>(); private petirT = 2; private serpihT = 1; private tembakT = 6; private heal = 0; private gap = 0
  on: { susul?(n: number): void; petir?(p: Petir): void; sambar?(p: Petir): void; kejar?(t: Teman): void; selamat?(t: Teman): void; tertinggal?(t: Teman): void; lapis?(n: number): void; tembusAwan?(): void; pintu?(): void; terbuka?(): void; luar?(): void; selesai?(): void; lepas?(): void; hit?(): void; tembak?(): void; dodge?(): void; luncur?(): void; jatuh?(m: Musuh): void; latih?(n: number): void; beres?(): void; licin?(): void; musik?(): void } = {}
  constructor(public level: Level, public front: Front = 'tembok') { this.reset() }
  get tune() { return NAIK[this.level] }
  get ring() { return CINCIN[this.level] }
  get now() { return this.cahaya.now(this.ring) }
  get hidup() { return FROM.includes(this.phase) }
  get penyintas(): Kawan53 { return this.front === 'tembok' ? 'togar' : 'laras' }
  get lengkap() { return this.teman.every(k => !k.pernah) }
  get dikejar() { return this.teman.find(k => k.dikejar) ?? null }
  /** ketinggian untuk layar (km) */ get km() { const d = this.t; return this.phase === 'badai' ? lerp(0.2, 9, d / LAMA.badai) : this.phase === 'lautan' ? lerp(9, 24, d / LAMA.lautan) : this.phase === 'batas' ? lerp(24, 61, d / LAMA.batas) : 61 + Math.min(9, d * 0.8) }
  private once(k: string) { if (this.told.has(k)) return false; this.told.add(k); return true }

  reset(level = this.level, from = 0) {
    this.level = level; const T = this.tune; if (!from) { this.time = this.hits = this.dodged = this.downed = 0; this.teman = (['zainab', 'cole', 'hana', this.penyintas] as Kawan53[]).map(siapa => ({ siapa, a: BARIS[siapa][0], u: BARIS[siapa][1], w: BARIS[siapa][2], sisa: 0, dikejar: false, tertinggal: 0 })) } else if (from === 3) for (const k of this.teman) k.tertinggal = 0
    for (const k of this.teman) { k.dikejar = false; [k.a, k.u, k.w] = BARIS[k.siapa] }
    this.told.clear(); this.phase = FROM[from]; this.checkpoint = from; this.t = this.jam = 0; this.u = this.w = this.vu = this.vw = this.tahan = this.safe = this.heal = this.gap = this.dorong = 0; this.dalam = false; this.inti = T.inti; this.musuh = []; this.petir = []; this.serpih = []; this.misil = []; this.cahaya.hapus(); this.ammo = 4; this.reload = this.kunci = 0; this.incar = null; this.petirT = 3; this.serpihT = 1.5; this.tembakT = from === 3 ? 4 : 13; this.latih = this.beres = 0; this.tinggi = [150, AWAN + 130, AWAN + 620, AWAN + 900][from]; this.licin = [0, 0.25, 0.6, 1][from]; this.f = new Flight({ ...ALAP }); this.f.yaw = YAW; this.f.speed = LAJU; this.taruh(0)
  }
  mulaiLatihan() { this.latih = 1; this.dua = 0; this.on.latih?.(1) }
  selesaiLatihan() { this.latih = this.beres = 0; this.musuh = []; this.cahaya.hapus(); for (const k of this.teman) k.dikejar = false; this.on.latih?.(0) }
  /** letak dunia dari letak koridor; a = meter di depan jet */
  dunia(a: number, u: number, w: number, o: THREE.Vector3) { const m = this.maju + a; return o.set(6000 + FX * m + RX * u, this.tinggi + w + a * this.tanjak, 9000 + FZ * m + RZ * u) }
  /** kemiringan jalurnya */ get tanjak() { return this.phase === 'badai' ? 0.05 : this.phase === 'lautan' ? 0.055 : this.phase === 'batas' || this.phase === 'pintu' ? 0.035 : 0.02 }
  private taruh(dt: number) { const { f } = this; this.dunia(0, this.u, this.w, f.pos); f.yaw = YAW - this.vu * 0.0022; f.pitch = Math.atan(this.tanjak) * 1.6 + 0.1 + clamp(this.vw / 260, -0.3, 0.3); f.bank = lerp(f.bank, -clamp(this.vu / 95, -0.95, 0.95), dt ? damp(6, dt) : 1); f.turn = clamp(this.vu / 160, -0.7, 0.7); f.vel.set(FX * LAJU, LAJU * this.tanjak, FZ * LAJU) }
  /** arah bidik: ke mana jempol mendorong (rad ke kanan dan ke atas) */ get bidik() { return { u: this.f.sx * 0.3, w: -this.f.sy * 0.2 } }

  step(dt: number, inp: Input) {
    const { f } = this; this.t += dt; if (this.hidup) this.time += dt; this.safe = Math.max(0, this.safe - dt); this.maju += LAJU * dt * (this.phase === 'tembus' ? 1.5 : 1); this.tinggi += LAJU * this.tanjak * dt
    f.sx = lerp(f.sx, this.hidup ? inp.x : 0, damp(9, dt)); f.sy = lerp(f.sy, this.hidup ? inp.y : 0, damp(9, dt)); f.burn = lerp(f.burn, (this.hidup && inp.burner) || this.phase === 'tembus' ? 1 : 0.35, damp(3, dt))
    // spin dari Flight: hitungannya sendiri lewat step tanpa gerak
    this.putar(dt)
    const T = this.tune, L = T.licin, lapis = this.phase === 'badai' ? 0 : this.phase === 'lautan' ? 1 : 2, D = L[lapis], mau = [0.1, 0.35, 1][lapis]; this.licin = lerp(this.licin, mau, damp(0.6, dt)); const tenaga = (inp.burner ? 1.3 : 1) * 105 * Math.max(D, 1.5)
    this.vu += ((this.hidup ? f.sx : -this.u / 90) * tenaga - this.vu * D + this.dorong) * dt; this.vw += ((this.hidup ? -f.sy : -this.w / 90) * tenaga * 0.72 - this.vw * D) * dt; this.u += this.vu * dt; this.w += this.vw * dt
    if (Math.abs(this.u) > BATAS.u) { this.u = clamp(this.u, -BATAS.u, BATAS.u); this.vu *= -0.3 } if (Math.abs(this.w) > BATAS.w) { this.w = clamp(this.w, -BATAS.w, BATAS.w); this.vw *= -0.3 }
    this.taruh(dt); this.kawan(dt); this.gerakMusuh(dt); this.terbangMisil(dt)
    if (this.phase === 'tembus') { if (this.t > LAMA.tembus) { this.phase = 'luar'; this.t = 0; this.on.luar?.() } return } if (this.phase === 'luar') { if (this.t > LAMA.luar && this.once('selesai')) { this.phase = 'selesai'; this.on.selesai?.() } return } if (!this.hidup) return
    if (this.inti < T.inti && (this.heal += dt) > T.pulih) { this.inti++; this.heal = 0 }
    this.gap = Math.max(0, this.gap - dt); if (this.ammo < 4 && (this.reload += dt / T.isi) >= 1) { this.ammo++; this.reload = 0 } this.cari(dt)
    if (this.latih) { this.t -= dt; this.belajar(dt); return }
    this.jam += dt; this.tembakan(dt); if (!this.hidup) return
    if (this.phase === 'badai') this.badai(dt); else if (this.phase === 'lautan') this.lautan(); else if (this.phase === 'batas') this.batas(dt); else this.pintu(dt)
  }
  private spinT = 1; private spinArah = 1; rollWait = 0
  private putar(dt: number) { this.rollWait = Math.max(0, this.rollWait - dt); this.spinT = Math.min(1, this.spinT + dt / 0.9) }
  get spin() { const k = this.spinT; return this.spinArah * Math.PI * 2 * k * k * (3 - 2 * k) }
  roll() { if (this.rollWait > 0 || !this.hidup) return false; this.spinT = 0; this.rollWait = 2; this.spinArah = this.f.sx > 0.15 ? -1 : this.f.sx < -0.15 ? 1 : -this.spinArah; if (this.cahaya.jawab(this.ring)) { this.dodged++; this.on.dodge?.() } return true }

  private lapis(p: Fase, n: number) { this.phase = p; this.t = 0; this.checkpoint = n; this.petir = []; this.petirT = 3; this.tembakT = Math.max(this.tembakT, 4); this.inti = Math.max(this.inti, Math.min(this.tune.inti, this.inti + 1)); this.on.lapis?.(n) }
  /** satu kawan dikejar: pemain punya beberapa detik untuk menembak pengejarnya */
  private kejar(siapa: Kawan53, n: number) { const k = this.teman.find(q => q.siapa === siapa); if (!k || k.tertinggal) return; k.dikejar = true; k.sisa = this.tune.tolong; for (let i = 0; i < n; i++) this.musuh.push({ id: ++this.seq, a: k.a + 60 + i * 26, u: k.u + (i - (n - 1) / 2) * 70 + 40, w: k.w + 60, vu: 0, vw: 0, ke: k, t: 0, fase: this.rnd() * 6.28, jatuh: 0, pergi: 0 }); this.on.kejar?.(k) }
  private badai(dt: number) {
    if ((this.petirT -= dt) < 0 && this.t < LAMA.badai - 6) { this.petirT = this.tune.petir * (0.8 + 0.4 * this.rnd()); const tepat = this.rnd() < 0.62, p: Petir = { u: tepat ? clamp(this.u + this.vu * 0.7, -BATAS.u + 20, BATAS.u - 20) : (this.rnd() - 0.5) * 2 * (BATAS.u - 20), t: 0, hit: false, lewat: false }; this.petir.push(p); this.on.petir?.(p) }
    for (const p of this.petir) { p.t += dt; if (p.t >= SAMBAR.tanda && !p.lewat) { p.lewat = true; this.on.sambar?.(p); if (Math.abs(p.u - this.u) < SAMBAR.r) { p.hit = true; this.kena() } } } this.petir = this.petir.filter(p => p.t < SAMBAR.tanda + 0.5)
    this.dorong = this.t > 24 ? 70 * Math.sin(this.t * 0.6) : 0; if (this.t > 11 && this.once('k1')) this.kejar('zainab', this.tune.pengejar[0]); if (this.t > LAMA.badai && !this.dikejar) { this.dorong = 0; this.lapis('lautan', 1); this.tinggi = Math.max(this.tinggi, AWAN - 60); this.on.tembusAwan?.() }
  }
  private lautan() {
    this.tinggi += Math.max(0, AWAN + 130 - this.tinggi) * 0.012; if (this.t > 1 && this.once('musik')) this.on.musik?.(); if (this.t > 11 && this.once('k2')) this.kejar('hana', this.tune.pengejar[1]); if (this.t > 27 && !this.dikejar && this.once('k3')) this.kejar(this.penyintas, this.tune.pengejar[2]); if (this.t > LAMA.lautan && !this.dikejar) { this.lapis('batas', 2); this.on.licin?.() }
  }
  private batas(dt: number) {
    if ((this.serpihT -= dt) < 0 && this.t < LAMA.batas - 5) { this.serpihT = this.tune.serpih * (0.8 + 0.4 * this.rnd()); const tepat = this.rnd() < 0.55, r = 12 + this.rnd() * 13; this.serpih.push({ id: ++this.seq, a: 950, u: tepat ? clamp(this.u + this.vu * 1.6 + (this.rnd() - 0.5) * 30, -BATAS.u, BATAS.u) : (this.rnd() - 0.5) * 2 * BATAS.u, w: tepat ? clamp(this.w + this.vw * 1.6 + (this.rnd() - 0.5) * 24, -BATAS.w, BATAS.w) : (this.rnd() - 0.5) * 2 * BATAS.w, r, hit: false, putar: this.rnd() * 6 }) }
    this.gerakSerpih(dt); if (this.t > 15 && this.once('k4')) this.kejar('cole', this.tune.pengejar[3]); if (this.t > LAMA.batas && !this.dikejar) { this.lapis('pintu', 3); this.serpih = []; this.susul(); this.on.pintu?.() }
  }
  /** yang tertinggal menyusul sampai ke depan perisai */
  private susul() { let n = 0; for (const k of this.teman) if (k.tertinggal) { k.tertinggal = 0; k.a = -140; k.w = -60; n++ } if (n) this.on.susul?.(n) }
  private gerakSerpih(dt: number) { for (const s of this.serpih) { s.a -= LAJU * 1.45 * dt; s.putar += dt; if (!s.hit && Math.abs(s.a) < 14 && Math.hypot(s.u - this.u, s.w - this.w) < s.r + 7) { s.hit = true; this.vu += (this.u - s.u) * 2.4; this.vw += (this.w - s.w) * 2; this.kena() } } this.serpih = this.serpih.filter(s => s.a > -120) }
  private pintu(dt: number) {
    const T = this.tune, k = this.t; this.su = 78 * Math.sin(k * 0.42) + 16 * Math.sin(k * 1.1); this.sw = 40 * Math.sin(k * 0.61 + 1); this.dalam = Math.hypot(this.u - this.su, this.w - this.sw) < T.simpul; this.tahan = clamp(this.tahan + (this.dalam ? dt / T.tahan : -dt / (T.tahan * 2.6)), 0, 1)
    if (this.tungguKata > 0) { this.tungguKata -= dt; this.tahan = Math.min(this.tahan, 0.94) }
    if (this.tahan >= 1) { this.phase = 'tembus'; this.t = 0; this.cahaya.hapus(); this.musuh.forEach(m => { m.pergi = 0.01 }); this.on.terbuka?.() }
  }

  private kawan(dt: number) {
    for (const k of this.teman) {
      const [a, u, w] = BARIS[k.siapa]; if (k.tertinggal) { k.tertinggal += dt; k.a -= (40 + 60 * k.tertinggal) * dt; k.w -= 26 * k.tertinggal * dt; continue }
      if (k.siapa === this.penyintas && ['pintu', 'tembus', 'luar', 'selesai'].includes(this.phase)) { k.a -= 85 * dt; k.w -= 30 * dt; continue } // ia tinggal menjaga pintunya: yang lewat hanya berempat
      const g = k.dikejar ? 1 : 0, maju = this.phase === 'luar' || this.phase === 'tembus' ? -0.62 * a - 40 : 0; k.a = lerp(k.a, a + maju, damp(1, dt)); k.u = lerp(k.u, u * (maju ? 0.55 : 1) + g * 46 * Math.sin(this.time * 1.5 + a), damp(1.6, dt)); k.w = lerp(k.w, w + g * 26 * Math.sin(this.time * 1.9 + a), damp(1.6, dt))
      if (!k.dikejar) continue; if (!this.musuh.some(m => m.ke === k && !m.jatuh)) { k.dikejar = false; this.on.selamat?.(k); continue }
      if (!this.latih && (k.sisa -= dt) <= 0) { k.dikejar = false; k.tertinggal = 0.01; k.pernah = true; for (const m of this.musuh) if (m.ke === k) m.pergi = 0.01; this.on.tertinggal?.(k) }
    }
  }
  private gerakMusuh(dt: number) {
    for (const m of this.musuh) { m.t += dt; if (m.jatuh) { m.jatuh += dt; m.vw -= 60 * dt; m.a -= 70 * dt; m.u += m.vu * dt; m.w += m.vw * dt; continue } if (m.pergi) { m.pergi += dt; m.a += 120 * dt; m.w += 60 * dt; continue }
      const k = m.ke, i = m.id % 3, g = this.time * 0.9 + m.fase, a = (k ? k.a : 300) + 34 + i * 24 + 16 * Math.sin(g * 0.7), u = (k ? k.u : 0) + 44 * Math.sin(g), w = (k ? k.w : 20) + 16 + 20 * Math.cos(g * 1.2); m.a = lerp(m.a, a, damp(1.4, dt)); const u0 = m.u, w0 = m.w; m.u = lerp(m.u, u, damp(1.5, dt)); m.w = lerp(m.w, w, damp(1.5, dt)); m.vu = (m.u - u0) / Math.max(dt, 1e-4); m.vw = (m.w - w0) / Math.max(dt, 1e-4) }
    this.musuh = this.musuh.filter(m => m.jatuh < 4 && m.pergi < 5)
  }
  private cari(dt: number) {
    const b = this.bidik, T = this.tune; let best: Musuh | null = null, d = T.kerucut; for (const m of this.musuh) { if (m.jatuh || m.pergi) continue; const du = Math.atan((m.u - this.u) / m.a) - b.u, dw = Math.atan((m.w - this.w) / m.a) - b.w, s = Math.hypot(du, dw) * (m === this.incar ? 0.7 : 1); if (s < d) { d = s; best = m } } if (best !== this.incar) { this.incar = best; this.kunci = 0 } else if (best) this.kunci = Math.min(1, this.kunci + dt / T.kunci)
  }
  fire() { if (!this.hidup || this.ammo <= 0 || this.gap > 0) return false; this.ammo--; this.gap = 0.28; this.misil.push({ a: 6, u: this.u, w: this.w - 3, t: 0, ke: this.kunci >= 1 ? this.incar : null }); this.on.luncur?.(); return true }
  private terbangMisil(dt: number) {
    for (const m of this.misil) { m.t += dt; const laju = 260 + 260 * m.t; if (m.ke && (m.ke.jatuh || m.ke.pergi)) m.ke = null; if (m.ke) { const sisa = Math.max(0.05, (m.ke.a - m.a) / laju), k = Math.min(1, dt / sisa); m.u += (m.ke.u - m.u) * k; m.w += (m.ke.w - m.w) * k; if (m.a + laju * dt >= m.ke.a) { const q = m.ke; q.jatuh = 0.01; q.vw = 20; this.downed++; m.t = 9; if (this.incar === q) { this.incar = null; this.kunci = 0 } this.on.jatuh?.(q) } } m.a += laju * dt } this.misil = this.misil.filter(m => m.t < 3)
  }
  private kena() { if (this.safe || this.latih) return; this.safe = 1.4; this.inti--; this.hits++; this.heal = 0; this.on.hit?.(); if (this.inti <= 0) { this.phase = 'lepas'; this.t = 0; this.cahaya.live = false; this.on.lepas?.() } }
  /** cahaya dari depan atau dari samping. Di latihan, satu yang lambat dan tidak merusak */
  lepasCahaya(eta = this.ring.eta) { const s = this.rnd() < 0.5 ? -1 : 1; this.dunia(330, this.u + s * 210, this.w + 90, v); this.cahaya.lepas(v, this.f.pos, eta); this.on.tembak?.() }
  private tembakan(dt: number) {
    const c = this.cahaya; if (c.ada) { if (c.step(dt, this.f.pos, this.f.vel) === 'kena') { this.tembakT = this.tune.jeda + 1; this.kena() } return } if (this.petir.some(p => p.t < SAMBAR.tanda) || (this.tembakT -= dt) > 0) return
    if (this.phase === 'badai' && this.t > LAMA.badai - 5) return; this.tembakT = this.tune.jeda; this.lepasCahaya()
  }
  private belajar(dt: number) {
    if (this.beres > 0) { if ((this.beres -= dt) <= 0) { this.beres = this.dua = 0; if (this.latih === 3) this.selesaiLatihan(); else { this.latih++; if (this.latih === 2) { this.kejar('zainab', 1); this.told.delete('k1') } this.on.latih?.(this.latih) } } return }
    if (this.latih === 3) { const c = this.cahaya; if (!c.ada && (this.dua += dt) > 0.8) { this.dua = 0; this.lepasCahaya(this.ring.eta * 1.7) } if (c.ada && c.step(dt, this.f.pos, this.f.vel) === 'kena') this.dua = 0 }
    const ok = this.latih === 1 ? (this.dua += Math.hypot(this.f.sx, this.f.sy) > 0.35 ? dt : 0) > 1 : this.latih === 2 ? !this.dikejar : this.dodged > 0; if (ok) { this.beres = 1.2; this.on.beres?.() }
  }
}

export interface Habit { at: number; spread: number; shake: number; lag: number; shoot: boolean; plan?: 'diam' | 'pojok' | 'lupa' }
export const HABITS: Record<string, Habit> = { rapi: { at: 0.5, spread: 0, shake: 0, lag: 0, shoot: true }, biasa: { at: 0.52, spread: 0.4, shake: 0.2, lag: 0.14, shoot: true }, jempol: { at: 0.55, spread: 0.7, shake: 0.32, lag: 0.28, shoot: true }, kikuk: { at: 0.6, spread: 1, shake: 0.42, lag: 0.42, shoot: true }, lupa: { at: 0.52, spread: 0.3, shake: 0.15, lag: 0.14, shoot: false, plan: 'lupa' }, pojok: { at: 0.52, spread: 0.3, shake: 0, lag: 0.12, shoot: false, plan: 'pojok' }, diam: { at: -1, spread: 0, shake: 0, lag: 0, shoot: false, plan: 'diam' } }
export function makePilot(e: Naik, h: Habit, act: { roll(): void; fire(): void }, seed = 1) {
  let t = 0, a = seed * 7919, when = 0, dulu = false, tunggu = 0; const rnd = () => (a = (a * 16807) % 2147483647) / 2147483647, late: Input[] = [], nol: Input = { x: 0, y: 0, ax: 0, ay: 0, burner: false, top: false, cockpit: false }
  return (dt: number): Input => {
    t += dt; const c = e.cahaya; if (c.live && !dulu) when = h.at + (rnd() - 0.5) * h.spread; dulu = c.live; if (c.live && h.at > 0 && c.tti < when) act.roll(); if (h.shoot && e.kunci >= 1 && (tunggu -= dt) < 0) { act.fire(); tunggu = 0.7 }
    if (h.plan === 'diam') return { ...nol }; if (h.plan === 'pojok') return { ...nol, x: 1, y: -1 }
    const g = (k: number) => h.shake * Math.sin(t * k + seed) * Math.sin(t * k * 0.4 + seed * 2); let u = 0, w = 0; if (e.latih === 1) u = 60 * Math.sin(t * 2)
    const m = e.musuh.filter(m => !m.jatuh && !m.pergi).sort((p, q) => p.a - q.a)[0]; if (m && h.shoot) { u = m.u; w = m.w }
    if (e.phase === 'pintu') { u = e.su + 0.5 * (78 * 0.42 * Math.cos(e.t * 0.42)); w = e.sw }
    for (const p of e.petir) if (p.t < SAMBAR.tanda + 0.1 && p.t > h.lag && Math.abs(p.u - u) < 52 && Math.abs(p.u - e.u) < 60) u = p.u + (e.u >= p.u ? 58 : -58)
    const s = e.serpih.filter(q => q.a > 0 && q.a < 520 && Math.hypot(q.u - e.u - e.vu * 0.4, q.w - e.w - e.vw * 0.4) < q.r + 26).sort((p, q) => p.a - q.a)[0]; if (s) { const du = e.u - s.u || 1, dw = e.w - s.w || 1, d = Math.hypot(du, dw); u = e.u + (du / d) * 60; w = e.w + (dw / d) * 45 }
    const D = Math.max(1.5, e.tune.licin[e.phase === 'badai' ? 0 : e.phase === 'lautan' ? 1 : 2]), k = 0.9 / D + 0.1; const out: Input = { ...nol, x: clamp((u - e.u) / 34 - (e.vu * k) / 34 + g(1.3), -1, 1), y: clamp(-((w - e.w) / 28 - (e.vw * k) / 28) + g(1.7) * 0.7, -1, 1) }
    late.push(out); const n = Math.round(h.lag / dt); if (late.length > n + 1) late.shift(); return late[0]
  }
}
export { smooth }
