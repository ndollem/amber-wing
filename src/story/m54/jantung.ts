// Aturan misi 5.4 Jantung, tanpa DOM: lorong yang tidak menyerang siapa pun, duel tiga putaran melawan Cermin, lalu satu tembakan yang harus ditekan pemain sendiri.
// Lorongnya koridor (u = ke kanan, w = ke atas). Duelnya terbang bebas di dalam bola, jadi tidak ada tempat untuk terbang tinggi atau menjauh.
import * as THREE from 'three'
import type { Level } from '../../difficulty'
import { ALAP, Flight, clamp, damp, lerp, type Input } from '../../flight'
import { rng, smooth } from '../../world'
import { JANTUNG54 } from '../fase5/tingkat'
import { Tempur, gerakCermin, wrap, type Musuh } from '../tempur'

export type Fase = 'lorong' | 'masuk' | 'duel' | 'gugur' | 'benteng' | 'diam' | 'tembak' | 'jatuh' | 'retak' | 'langit' | 'selesai'
export type Pola = 'jeda' | 'serang' | 'buka' | 'siap' | 'terjang' | 'lewat'
export const BESAR = 1.6 /** semuanya jauh di atas laut, supaya medan tidak pernah ikut campur */, Y = 4000, LAJU = 128
/** lorong: panjangnya, besar gambarnya, dan jari-jari tempat jet boleh terbang */ export const LORONG = { panjang: 6900, besar: 1.7, ruas: 102, bebas: 92, pintu: [1500, 3050, 4650, 6200] }
/** ruang bulat: pusat, jari-jari dinding, jari-jari Jantung dengan kelopaknya */ export const PUSAT = new THREE.Vector3(0, Y, -9000), RUANG_R = 1176, JANTUNG_R = 150
/** detik tiap adegan */ export const LAMA = { masuk: 5.2, benteng: 6, tembak: 2.6, jatuh: 6.4, retak: 5.6, langit: 19 }
/** detik di babak C sebelum Misil bisa ditekan: satu salam penuh, supaya tembakan sisa duel tidak lepas sendiri */ export const SIAP = 4.4
/** ia menirukan sekian detik sesudah pemain */ export const TIRU = 0.5
export interface Penjaga { id: number; a: number; x: number; y: number; padam: number }
export interface Roket { a: number; u: number; w: number; t: number; ke: Penjaga | null }
const v = new THREE.Vector3(), w3 = new THREE.Vector3()
export class Jantung {
  f = new Flight({ ...ALAP, ceiling: 1e6 }); T: Tempur; e: Musuh; phase: Fase = 'lorong'; t = 0; time = 0; checkpoint = 0
  // --- babak A
  maju = 0; u = 0; w = 0; vu = 0; vw = 0; penjaga: Penjaga[] = []; roket: Roket[] = []; incar: Penjaga | null = null; kunci = 0; ammo = 4; private isi = 0; private gap = 0; ditembak = 0; /** menyentuh dinding */ sentuh = 0
  // --- babak B
  hati = 5; putaran = 1; kena = 0; hits = 0; pola: Pola = 'jeda'; pt = 0; private sisa = 0; private lolos = true; private antre = 0; private jejak: { t: number; turn: number; bank: number }[] = []; private rollAt = -9; private jam = 0; private rnd = rng(54); private mimpi = 0; private giliran = 0
  /** garis terjangannya: dari, arah, dan panjang */ garis = { dari: new THREE.Vector3(), arah: new THREE.Vector3(), jauh: 1 }
  latih = 0; beres = 0; mauLatih = false
  /** babak C: letak misilnya */ misil = new THREE.Vector3()
  /** halaman manganya yang memperlihatkan langit biru: sesudah retak langsung selesai */ tanpaLangit = false
  private told = new Set<string>()
  on: { hit?(): void; dodge?(): void; tembak?(): void; terang?(p: Penjaga): void; padam?(p: Penjaga): void; pintu?(n: number): void; sentuh?(): void; masuk?(): void; putaran?(n: number): void; buka?(): void; tutup?(): void; tiru?(): void; siap?(): void; terjang?(): void; gores?(): void; elak?(): void; gugur?(): void; benteng?(): void; diam?(): void; lepas?(): void; jatuh?(): void; retak?(): void; langit?(): void; selesai?(): void; latih?(n: number): void; beres?(): void } = {}
  constructor(public level: Level) { this.T = new Tempur(this.f, JANTUNG54[level]); this.e = this.T.tambah('cermin', PUSAT); this.reset() }
  get tune() { return JANTUNG54[this.level] }
  get hidup() { return this.phase === 'lorong' || this.phase === 'duel' }
  get perlu() { return this.tune.kena[this.putaran - 1] }
  get terbuka() { return !!this.e.lengah }
  private once(k: string) { if (this.told.has(k)) return false; this.told.add(k); return true }

  /** from: 0 lorong, 1 sampai 3 = putaran duel, 4 = satu tembakan */
  reset(level = this.level, from = 0) {
    this.level = level; const T = this.tune; if (!from) { this.time = this.hits = this.ditembak = 0; const r = rng(540); this.penjaga = []; let id = 0; for (let i = 3; i < LORONG.panjang / LORONG.ruas; i++) for (const [x, y] of [[62, -18], [62, 22], [-62, -18], [-62, 22]]) { const n = r() < 0.34 ? 0 : r() < 0.75 ? 1 : 2; for (let k = 0; k < n; k++) this.penjaga.push({ id: id++, a: (i + 0.5) * LORONG.ruas + (k ? 17 : r() * 8 - (n > 1 ? 14 : 4)), x: (x + Math.sign(x) * (3 + r() * 3)) * LORONG.besar, y: y * LORONG.besar, padam: 0 }) } }
    this.told.clear(); this.t = this.maju = this.u = this.w = this.vu = this.vw = this.kunci = this.isi = this.gap = this.jam = 0; this.roket = []; this.incar = null; this.ammo = 4; this.latih = this.beres = 0; this.mauLatih = false; this.checkpoint = from; this.f = new Flight({ ...ALAP, ceiling: 1e6 }); this.f.speed = ALAP.cruise
    this.T = new Tempur(this.f, T); this.T.boleh = false; this.e = this.T.tambah('cermin', PUSAT, { hp: 1e6, r: 26 }); this.e.sasaran = false; this.pasangT(); this.hati = T.hati
    if (!from) { this.phase = 'lorong'; this.taruh(0) } else if (from < 4) { this.phase = 'duel'; this.letakkan(); this.mulai(from) } else { this.phase = 'diam'; this.hadap() }
  }
  private pasangT() { this.T.on = { kena: () => this.luka(), hindar: () => { this.on.dodge?.(); this.lolosSatu(true) }, gores: () => this.tergores(), elak: (_, mine) => mine && this.on.elak?.(), tembak: () => this.on.tembak?.() } }

  // --- babak A: lorong
  dunia(a: number, u: number, w: number, o: THREE.Vector3) { return o.set(u, Y + w, -(this.maju + a)) }
  private taruh(dt: number) { const { f } = this; f.pos.set(this.u, Y + this.w, -this.maju); f.yaw = -this.vu * 0.0022; f.pitch = clamp(this.vw / 260, -0.3, 0.3); f.bank = lerp(f.bank, -clamp(this.vu / 95, -0.95, 0.95), dt ? damp(6, dt) : 1); f.turn = clamp(this.vu / 160, -0.7, 0.7); f.vel.set(this.vu, this.vw, -LAJU) }
  private lorong(dt: number, inp: Input) {
    const { f } = this; f.sx = lerp(f.sx, inp.x, damp(9, dt)); f.sy = lerp(f.sy, inp.y, damp(9, dt)); f.burn = lerp(f.burn, inp.burner ? 0.8 : 0.2, damp(3, dt)); this.maju += LAJU * (1 + 0.35 * smooth(0.2, 0.8, f.burn)) * dt
    this.vu += (f.sx * 400 - this.vu * 3.8) * dt; this.vw += (-f.sy * 300 - this.vw * 3.8) * dt; this.u += this.vu * dt; this.w += this.vw * dt; const r = Math.hypot(this.u, this.w); this.sentuh = Math.max(0, this.sentuh - dt)
    if (r > LORONG.bebas) { const k = LORONG.bebas / r, nx = this.u / r, ny = this.w / r, j = Math.max(0, this.vu * nx + this.vw * ny); this.u *= k; this.w *= k; this.vu -= nx * j * 1.5; this.vw -= ny * j * 1.5; if (j > 45 && !this.sentuh) { this.sentuh = 1; this.on.sentuh?.() } }
    this.taruh(dt); LORONG.pintu.forEach((a, i) => { if (this.maju > a - 430 && this.once(`p${i}`)) this.on.pintu?.(i) })
    this.gap = Math.max(0, this.gap - dt); if (this.ammo < 4 && (this.isi += dt / this.tune.reload) >= 1) { this.ammo++; this.isi = 0 }
    let best: Penjaga | null = null, d = 0.2; for (const p of this.penjaga) { const a = p.a - this.maju; if (p.padam || a < 80 || a > 460) continue; const s = Math.hypot(Math.atan((p.x - this.u) / a) - f.sx * 0.36, Math.atan((p.y + 14 - this.w) / a) + f.sy * 0.24) * (p === this.incar ? 0.7 : 1); if (s < d) { d = s; best = p } } if (best !== this.incar) { this.incar = best; this.kunci = 0 } else if (best) this.kunci = Math.min(1, this.kunci + dt / 0.7)
    for (const p of this.penjaga) if (p.padam) p.padam += dt
    for (const m of this.roket) { m.t += dt; const laju = 220 + 260 * m.t; if (m.ke) { const k = Math.min(1, (dt * laju) / Math.max(1, m.ke.a - m.a)); m.u += (m.ke.x - m.u) * k; m.w += (m.ke.y + 14 - m.w) * k; if (m.a + laju * dt >= m.ke.a) { m.t = 9; if (!m.ke.padam) { m.ke.padam = 0.01; this.ditembak++; this.on.padam?.(m.ke) } } } m.a += (laju + LAJU) * dt } this.roket = this.roket.filter(m => m.t < 3)
    if (this.maju > LORONG.panjang - 260) { this.phase = 'masuk'; this.t = 0; this.letakkan(); this.on.masuk?.() }
  }

  // --- babak B: duel
  /** jet dan Cermin di tempat awal duelnya: Jantung di belakang Cermin */
  private letakkan() { const { f, e } = this; f.pos.copy(PUSAT).add(v.set(0, 20, 820)); f.yaw = f.pitch = f.bank = 0; f.speed = ALAP.cruise; f.vel.set(0, 0, -ALAP.cruise); e.pos.copy(PUSAT).add(v.set(0, 40, 330)); e.vel.set(0, 0, 0); e.yaw = Math.PI; e.bank = e.pitch = e.spin = 0 }
  private mulai(n: number) { this.putaran = n; this.kena = 0; this.checkpoint = n; this.e.sasaran = true; this.e.lengah = false; this.giliran = 0; this.ke('jeda', n === 1 ? 1.6 : 2.4); this.jejak = []; this.T.shot = null; if (n === 1 && this.mauLatih) { this.latih = 1; this.on.latih?.(1) } this.on.putaran?.(n) }
  private ke(p: Pola, lama = 0) { if (this.pola === 'buka' && p !== 'buka') { this.e.lengah = false; this.on.tutup?.() } this.pola = p; this.pt = lama }
  private serang(n: number) { this.antre = n; this.lolos = true; this.sisa = 0; this.ke('serang') }
  private lepasCahaya() { const L = this.latih ? 1.55 : 1; this.T.tembak(this.e, L); this.antre-- }
  /** satu cincin selesai: dihindari atau kena */
  private lolosSatu(ok: boolean) { if (!ok) this.lolos = false; if (this.latih === 1 && ok) { this.beres = 1.1; this.on.beres?.() } this.sisa = this.tune.sela }
  private luka() { if (this.latih) { this.T.hits--; this.antre = 1; this.sisa = 1.2; this.on.hit?.(); return } this.hits++; this.hati--; this.on.hit?.(); this.lolosSatu(false); if (this.hati <= 0) { this.phase = 'gugur'; this.t = 0; this.T.shot = null; this.e.lengah = false; this.on.gugur?.() } }
  private tergores() {
    this.kena++; this.e.lengah = false; this.e.spin = 0.001; this.e.hp = 1e6; if (this.latih === 2) { this.latih = 0; this.on.latih?.(0) } this.on.gores?.(); if (this.kena < this.perlu) { this.pola = 'lewat'; this.pt = 1.2; return }
    if (this.putaran < 3) { this.hati = Math.min(this.tune.hati, this.hati + 2); this.pola = 'lewat'; this.mulai(this.putaran + 1) } else { this.phase = 'benteng'; this.t = 0; this.T.shot = null; this.T.rockets = []; this.e.sasaran = false; this.hadap(); this.on.benteng?.() }
  }
  fire(): boolean {
    if (this.phase === 'lorong') { if (this.ammo <= 0 || this.gap > 0) return false; this.ammo--; this.gap = 0.3; this.roket.push({ a: this.maju + 6, u: this.u, w: this.w - 3, t: 0, ke: this.kunci >= 1 ? this.incar : null }); return true }
    if (this.phase === 'duel') return this.T.fire()
    if (this.phase === 'diam' && this.t > SIAP) { this.phase = 'tembak'; this.t = 0; this.misil.copy(this.f.pos); this.on.lepas?.(); return true } return false
  }
  roll() { if (!this.f.roll()) return false; if (this.phase === 'duel') { this.rollAt = this.jam; this.T.rolled() } return true }
  /** dinding dan Jantung tidak pernah tertabrak: kendalinya dibelokkan pelan-pelan, makin dekat makin kuat */
  private bantu(inp: Input): Input {
    const { f } = this; v.subVectors(f.pos, PUSAT); const r = Math.hypot(v.x, v.z) || 1, er = wrap(Math.atan2(v.x, v.z) - f.yaw); let x = inp.x, y = inp.y
    if (Math.cos(er) < 0.35) x = lerp(x, clamp(-er * 2, -1, 1), smooth(560, 860, r)); else if (r < 520 && Math.abs(v.y) < 230) { const s = Math.asin(Math.min(1, 235 / Math.max(236, r))); if (Math.abs(er) < s) x = lerp(x, er > 0 ? 1 : -1, smooth(520, 300, r)) }
    y = lerp(y, 1, smooth(300, 520, v.y)); y = lerp(y, -1, smooth(300, 520, -v.y)); return { ...inp, x, y, top: false }
  }
  private dalam(p: THREE.Vector3, maks: number, min: number) { v.subVectors(p, PUSAT); const r = v.length() || 1; if (r > maks) p.addScaledVector(v, maks / r - 1); else if (r < min) p.addScaledVector(v, min / r - 1) }
  private duel(dt: number, inp: Input) {
    const { f, T, e, tune } = this; this.jam += dt; f.step(dt, this.bantu(inp)); this.dalam(f.pos, 1060, JANTUNG_R + 60); T.step(dt, true); if (this.phase !== 'duel') return
    this.jejak.push({ t: this.jam, turn: f.turn, bank: f.bank }); while (this.jejak.length > 2 && this.jejak[1].t < this.jam - TIRU) this.jejak.shift(); const lalu = this.jejak[0], J = this.jam
    if (this.beres > 0 && (this.beres = Math.max(0, this.beres - dt)) === 0 && this.latih === 1) { this.latih = 2; this.on.latih?.(2) }
    this.pt -= dt; const P = this.pola, tiru = this.putaran === 2, ekor = this.putaran === 3 && P !== 'buka' && P !== 'lewat'
    if (P === 'siap' || P === 'terjang') this.terjang(dt)
    else { const S = this.putaran; gerakCermin(e, f, tiru ? { a: 175, b: 150 * lalu.turn, y: 12, kaku: 1.9, bank: lalu.bank } : ekor ? { a: -120, b: 60 * Math.sin(J * 0.8), y: 34, max: 330 } : P === 'buka' ? { a: 165, b: 55 * Math.sin(J * 0.7), y: 10 + 8 * Math.sin(J), max: 360 } : { a: 185, b: 105 * Math.sin(J * (0.8 + 0.12 * S)), y: 24 + 26 * Math.sin(J * 1.3), max: 360 }, dt) }
    if (tiru && this.rollAt > 0 && J - this.rollAt >= TIRU) { this.rollAt = -9; e.spin = 0.001; e.lengah = true; this.mimpi = tune.buka[1]; this.on.tiru?.(); this.on.buka?.() } else if (!tiru) this.rollAt = -9
    if (this.mimpi > 0 && (this.mimpi -= dt) <= 0 && tiru) { e.lengah = false; this.on.tutup?.() }
    this.dalam(e.pos, 1100, JANTUNG_R + 50)
    if (P === 'jeda') { if (this.pt <= 0) this.serang(tiru ? 1 : tune.beruntun[this.putaran === 1 ? 0 : 1]) }
    else if (P === 'serang') { if (T.shot?.live) return; if ((this.sisa -= dt) > 0) return; if (this.antre > 0) { this.lepasCahaya(); return }
      if (tiru) this.ke('jeda', tune.jeda * 0.8); else if (this.putaran === 3 && this.giliran++ % 2 === 0) { this.ke('siap', tune.terjang); this.bidikTerjang() } else if (this.lolos || this.latih) this.buka(); else this.ke('jeda', tune.jeda) }
    else if (P === 'buka') { if (this.latih !== 2 && this.pt <= 0) this.ke('jeda', tune.jeda) } else if (P === 'lewat' && this.pt <= 0) this.ke('jeda', tune.jeda)
  }
  private buka() { this.ke('buka', this.tune.buka[this.putaran - 1] + (this.putaran === 3 ? 1.1 : 0)); this.e.lengah = true; this.on.buka?.() }
  /** ia menunjuk ke tempat pemain akan berada kalau terbang lurus */
  private bidikTerjang() { const { f, e, garis, tune } = this; garis.dari.copy(e.pos); v.copy(f.pos).addScaledVector(f.vel, tune.terjang + 0.3); garis.arah.subVectors(v, e.pos); garis.jauh = Math.max(1, garis.arah.length()); garis.arah.normalize(); this.on.siap?.() }
  private terjang(dt: number) {
    const { e, f, garis, T } = this; if (this.pola === 'siap') { e.vel.multiplyScalar(Math.exp(-4 * dt)); e.pos.copy(garis.dari); const y = Math.atan2(-garis.arah.x, -garis.arah.z); e.yaw += wrap(y - e.yaw) * damp(6, dt); e.pitch = lerp(e.pitch, Math.asin(clamp(garis.arah.y, -1, 1)), damp(6, dt)); e.bank = lerp(e.bank, 0, damp(5, dt)); if (this.pt <= 0) { this.ke('terjang', 0.9); this.lolos = true; this.on.terjang?.() } return }
    const k = garis.jauh / 0.3; e.vel.copy(garis.arah).multiplyScalar(k); e.pos.addScaledVector(e.vel, dt); w3.subVectors(f.pos, e.pos); const s = w3.dot(garis.arah), sisi = Math.sqrt(Math.max(0, w3.lengthSq() - s * s)); if (Math.abs(s) < k * dt + 12 && sisi < 27 && !T.safe) { T.safe = 1.4; this.luka(); if (this.phase !== 'duel') return } if (this.pt < 0.45) { e.vel.copy(f.vel); if (this.lolos) this.buka(); else this.ke('jeda', this.tune.jeda) }
  }

  // --- babak C dan akhirnya
  private hadap() { const { f, e } = this; v.subVectors(f.pos, PUSAT).setY(0); if (v.lengthSq() < 1) v.set(0, 0, 1); v.normalize(); f.pos.copy(PUSAT).addScaledVector(v, 545); f.yaw = Math.atan2(v.x, v.z); f.pitch = f.bank = f.turn = f.sx = f.sy = f.burn = 0; f.vel.set(0, 0, 0); e.pos.copy(PUSAT).addScaledVector(v, 425); e.pos.y += 4; e.yaw = f.yaw + Math.PI; e.pitch = e.bank = e.spin = 0; e.vel.set(0, 0, 0); e.sasaran = e.lengah = false; this.arah.copy(v) }
  /** dari Jantung ke pemain */ arah = new THREE.Vector3(0, 0, 1)
  /** kiri, kanan, kiri, lalu diam sebentar; berulang selama pemain menunggu */
  private salam() { const k = (this.t - 1.6) % 7.5, g = (a: number) => smooth(a, a + 0.5, k) * (1 - smooth(a + 0.6, a + 1.1, k)); return this.t < 1.6 ? 0 : 0.62 * (g(0) - g(1.1) + g(2.2)) }
  step(dt: number, inp: Input) {
    const { f, e } = this; this.t += dt; if (this.hidup) this.time += dt; const P = this.phase
    if (P === 'lorong') return this.lorong(dt, inp)
    if (P === 'masuk') { if (this.t > LAMA.masuk) { this.phase = 'duel'; this.t = 0; this.letakkan(); this.mulai(1) } return }
    if (P === 'duel') return this.duel(dt, inp)
    if (P === 'gugur') { f.fall(dt); this.dalam(f.pos, 1100, JANTUNG_R); gerakCermin(e, f, { a: 120, b: 60, y: 60, max: 90 }, dt); return }
    f.step(0, { ...inp, x: 0, y: 0, burner: false }); f.vel.set(0, 0, 0); f.rollWait = Math.max(0, f.rollWait - dt); f.pitch = 0.01 * Math.sin(this.t * 1.3); f.bank = 0.03 * Math.sin(this.t * 0.9)
    if (P === 'benteng') { if (this.t > LAMA.benteng) { this.phase = 'diam'; this.t = 0; this.checkpoint = 4; this.on.diam?.() } }
    else if (P === 'diam') e.bank = lerp(e.bank, this.salam(), damp(5, dt))
    else if (P === 'tembak') { const k = Math.min(1, this.t / LAMA.tembak); e.bank = lerp(e.bank, 0, damp(3, dt)); e.pitch = -0.26 * smooth(1.05, 1.5, this.t) * (1 - smooth(1.7, 2.2, this.t)); this.misil.lerpVectors(f.pos, e.pos, k * k); if (k >= 1) { this.phase = 'jatuh'; this.t = 0; this.on.jatuh?.() } }
    else if (P === 'jatuh') { const s = Math.min(1, this.t / 3); e.vel.set(this.arah.z * 14, -10 - 62 * s * this.t * 0.5, -this.arah.x * 14); e.pos.addScaledVector(e.vel, dt); e.bank += (0.5 + 1.7 * s) * dt; e.pitch = lerp(e.pitch, -0.9, damp(0.5, dt)); if (this.t > LAMA.jatuh) { this.phase = 'retak'; this.t = 0; this.on.retak?.() } }
    else if (P === 'retak') { if (this.t > LAMA.retak) { this.phase = this.tanpaLangit ? 'selesai' : 'langit'; this.t = 0; this.on.langit?.(); if (this.tanpaLangit) this.on.selesai?.() } } else if (P === 'langit' && this.t > LAMA.langit) { this.phase = 'selesai'; this.on.selesai?.() }
  }
}

export interface Habit { at: number; spread: number; shake: number; lag: number; tembak: 'tepat' | 'liar' | 'tidak'; diam?: boolean; lurus?: boolean }
export const HABITS: Record<string, Habit> = { rapi: { at: 0.45, spread: 0, shake: 0, lag: 0.1, tembak: 'tepat' }, biasa: { at: 0.5, spread: 0.45, shake: 0.2, lag: 0.3, tembak: 'tepat' }, jempol: { at: 0.52, spread: 0.75, shake: 0.35, lag: 0.45, tembak: 'tepat' }, kikuk: { at: 0.6, spread: 1.1, shake: 0.45, lag: 0.7, tembak: 'tepat' }, liar: { at: -1, spread: 0, shake: 0.2, lag: 0.3, tembak: 'liar' }, lupa: { at: 0.5, spread: 0.3, shake: 0.2, lag: 0.3, tembak: 'tidak' }, diam: { at: -1, spread: 0, shake: 0, lag: 0, tembak: 'tidak', diam: true } }
export function makePilot(g: Jantung, h: Habit, act: { roll(): void; fire(): void }, seed = 1, /** di lorong juga menembak */ galak = false) {
  let t = 0, a = seed * 7919, when = 0, dulu: unknown = null, buka = 0, tunggu = 0, umpan = 1; const rnd = () => (a = (a * 16807) % 2147483647) / 2147483647, nol: Input = { x: 0, y: 0, ax: 0, ay: 0, burner: false, top: false, cockpit: false }
  return (dt: number): Input => {
    t += dt; tunggu -= dt; const { f, T, e } = g, o = { ...nol }; if (h.diam) return o; const goyang = (k: number) => h.shake * Math.sin(t * k + seed) * Math.sin(t * k * 0.4 + seed * 2)
    if (g.phase === 'lorong') { o.x = clamp(-g.u / 60 + goyang(1.3) + 0.4 * Math.sin(t * 0.7), -1, 1); o.y = clamp(g.w / 60 + goyang(1.7), -1, 1); if (galak) { o.x = clamp((62 - g.u) / 30, -1, 1) + 0.5; o.y = clamp((g.w + 5) / 40, -1, 1) } if ((galak || h.tembak === 'liar') && g.kunci >= 1 && tunggu < 0) { act.fire(); tunggu = 1 } return o }
    if (g.phase === 'diam') { if (g.t > 5 && h.tembak !== 'tidak') act.fire(); return o } if (g.phase !== 'duel') return o
    const s = T.shot; if (s?.live && s !== dulu) when = h.at + (rnd() - 0.5) * h.spread; dulu = s?.live ? s : null; if (s?.live && h.at > 0 && s.tti < when && !f.rollWait) act.roll()
    v.subVectors(e.pos, f.pos); const yaw = wrap(Math.atan2(-v.x, -v.z) - f.yaw), d = v.length(); if (Math.abs(yaw) < 1.7) { o.x = clamp(-yaw * 2.4 + goyang(1.3), -1, 1); o.y = clamp((f.pitch - Math.asin(clamp(v.y / d, -1, 1))) * 3 + goyang(1.7), -1, 1) } else { o.x = goyang(1.1); o.y = goyang(0.9) }
    if (g.pola === 'siap' && g.tune.terjang - g.pt > h.lag) { o.x = seed % 2 ? 1 : -1; o.y = -0.6 }
    buka = g.terbuka ? buka + dt : 0; if (h.tembak === 'liar') { if (T.lock >= 1 && tunggu < 0) { act.fire(); tunggu = 0.4 } return o }
    if (h.tembak === 'tepat') { if (g.putaran === 2 && !g.terbuka && T.lock >= 1 && !s?.live && !f.rollWait && (umpan -= dt) < 0) { act.roll(); umpan = 1.6 + h.lag * 3 } if (buka > h.lag && T.lock >= 1 && tunggu < 0) { act.fire(); tunggu = 0.55 } }
    return o
  }
}
