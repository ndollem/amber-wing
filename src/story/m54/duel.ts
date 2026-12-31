// Duel Cermin 5.4, tanpa DOM. Jantung dikurung sembilan kelopak; tiap putaran tiga kelopak harus dipecahkan. Cermin menghalangi: ia merebut ekor pemain, dan harus dilepaskan, dikejar, lalu digoyahkan.
// Roll-nya sama dengan roll pemain: sekali dipakai, sebentar ia tidak bisa roll lagi. Jadi misil pertama memancing, misil kedua mengenai.
import * as THREE from 'three'
import type { Level } from '../../difficulty'
import { clamp, damp, lerp, type Flight, type Input } from '../../flight'
import { rng, smooth } from '../../world'
import { DUEL54 } from '../fase5/tingkat'
import { Tempur, gerakCermin, wrap, type Musuh } from '../tempur'

/** ruang bulat: pusat, jari-jari dinding, jari-jari Jantung dengan kelopaknya, dan besar gambarnya */ export const Y = 4000, PUSAT = new THREE.Vector3(0, Y, -9000), RUANG_R = 1176, JANTUNG_R = 150, BESAR_J = 3.4, KELOPAK = 9
/** buru = di ekor pemain. lewat = terlepas, melesat ke depan. depan = dikejar pemain. goyah = baru kena. jaga = menutupi kelopak. silang = menyeberang ke balik Jantung. siap, terjang = garis menyala, lalu ia menerjang */
export type Pola = 'buru' | 'lewat' | 'depan' | 'goyah' | 'jaga' | 'silang' | 'siap' | 'terjang'
/** ia menirukan sekian detik sesudah pemain (putaran 2) */ export const TIRU = 0.5
export interface Kelopak { id: number; e: Musuh; aktif: boolean; /** detik sejak patah, 0 = utuh */ patah: number; /** arahnya dari pusat */ arah: THREE.Vector3 }
/** cakram cahaya dari Jantung: t negatif = masih tanda. y = tingginya, r = jari-jarinya sekarang */
export interface Gelombang { t: number; y: number; r: number; kena: boolean }
export const LAJU_GELOMBANG = 330
const v = new THREE.Vector3(), w3 = new THREE.Vector3()
const tune54 = (n: [number, number, number], p: number) => n[p - 1]
export class Duel {
  T: Tempur; e: Musuh; putaran = 1; hati = 5; hits = 0; pola: Pola = 'buru'; pt = 0; jam = 0; kelopak: Kelopak[] = []; /** putaran sangkar Jantung (rad) */ putar = 0; gelombang: Gelombang[] = []
  /** melepaskan diri: 0..1 di ruas sekarang, ruas keberapa, dan ke mana harus belok (0 = bebas) */ lepas = 0; ruas = 0; arahLepas = 0; menempel = false
  /** garis terjangannya */ garis = { dari: new THREE.Vector3(), arah: new THREE.Vector3(), jauh: 1 }
  latih = 0; beres = 0; tamat = false
  private antre = 0; private sisa = 0; private tembakT = 3; private rnd = rng(54); private rollT = 9; private rollAt = -9; private sebar = 0; private naikT = 0; private belokT = 0; private yaw = 0; private pitch = 0; private lolos = true; private giliran = 0; private ganti = 0; /** detik ia sudah menempel */ private lama = 0; /** detik sampai ia membalas sesudah mengelak */ private balas = 0; private denyut = 0
  on: { hit?(): void; dodge?(): void; tembak?(): void; putaran?(n: number): void; lepas?(): void; ruas?(arah: number): void; goyah?(): void; pulih?(): void; elak?(): void; tepis?(): void; jaga?(): void; siap?(): void; terjang?(): void; kelopak?(k: Kelopak, sisa: number): void; tanda?(): void; gelombang?(): void; gugur?(): void; habis?(): void; latih?(n: number): void; beres?(): void; tiru?(): void } = {}
  constructor(public f: Flight, public level: Level) {
    this.T = new Tempur(f, this.tune, this.tune.misil); this.T.boleh = false; this.T.jauh = 640; this.e = this.T.tambah('cermin', PUSAT, { hp: 1e6, r: 26 }); this.hati = this.tune.hati
    for (let i = 0; i < KELOPAK; i++) { const e = this.T.tambah('pos', PUSAT, { r: 46, hp: this.tune.keras }); e.sasaran = false; this.kelopak.push({ id: i, e, aktif: false, patah: 0, arah: new THREE.Vector3() }) }
    this.T.on = { kena: () => this.luka(true), hindar: () => { this.on.dodge?.(); if (this.latih === 1) this.lulus(); this.sisa = this.tune.sela }, tembak: () => this.on.tembak?.(), elak: (_, mine) => { this.rollT = 0; this.balas = this.latih ? 0 : 0.7; if (mine) this.on.elak?.() }, gores: e => e === this.e && this.kena(), jatuh: e => this.pecah(this.kelopak.find(k => k.e === e)) }
  }
  get tune() { return DUEL54[this.level] }
  get sisaKelopak() { return this.kelopak.filter(k => k.aktif && !k.patah) }
  /** ia baru saja roll dan belum bisa mengelak lagi */ get terbuka() { return !!this.e.lengah }
  /** ada yang harus dikerjakan pemain sekarang */ get sibuk() { return this.gelombang.length > 0 || (this.pola === 'buru' ? this.menempel : this.pola !== 'lewat') }
  /** banyak ruas belokan untuk melepaskan diri di putaran ini */ get ruasnya() { return this.latih ? 1 : this.putaran }

  mulai(n: number, latihan = false) {
    this.putaran = n; this.kelopak.forEach((k, i) => { k.aktif = i % 3 === n - 1; if (Math.floor(i % 3) < n - 1 && !k.patah) k.patah = 9; k.e.sasaran = false; k.e.hp = this.tune.keras }); this.T.shot = null; this.gelombang = []; this.giliran = 0; this.e.sasaran = true; this.ke('buru'); this.tembakT = 1; if (latihan) { this.latih = 1; this.on.latih?.(1) } this.on.putaran?.(n)
  }
  private ke(p: Pola, lama = 0) { this.pola = p; this.pt = lama; this.lepas = this.ruas = this.arahLepas = 0; this.antre = 0; this.lama = 0; this.e.sasaran = p !== 'goyah'; if (p === 'goyah') this.denyut = 2.6; if (p === 'depan') { this.yaw = this.e.yaw; this.pitch = 0; this.belokT = 0 } if (p === 'jaga') this.on.jaga?.() }
  private lulus() { if (this.beres > 0) return; this.beres = 1; this.on.beres?.() }
  private luka(cincin = false) { if (cincin) this.sisa = this.tune.sela + 0.3; if (this.latih) { if (cincin) { this.T.hits--; this.sisa = 1 } this.on.hit?.(); return } this.hits++; this.hati--; this.on.hit?.(); if (this.hati <= 0) { this.T.shot = null; this.on.gugur?.() } }
  /** misil pemain sampai ke Cermin selagi ia tidak bisa mengelak */
  private kena() { this.e.hp = 1e6; this.e.lengah = false; this.rollT = 9; if (this.latih === 3) this.lulus(); this.T.shot = null; this.ke('goyah', this.tune.goyah[this.putaran - 1]); this.on.goyah?.() }
  private pecah(k?: Kelopak) {
    if (!k || k.patah) return; k.patah = 0.01; if (this.latih === 4) this.lulus(); const n = this.sisaKelopak.length; this.on.kelopak?.(k, n); for (let i = 0; i < tune54(this.tune.susun, this.putaran); i++) this.sinar(i * this.tune.jarak)
    if (!n) this.ganti = 2.2
  }
  /** Jantung membalas: cakram cahaya setinggi pemain, sesudah tandanya */
  private sinar(tunda = 0) { this.gelombang.push({ t: -this.tune.tanda - tunda, y: NaN, r: 0, kena: false }) }
  rolled() { this.rollAt = this.jam; this.T.rolled() }

  /** kendali dibelokkan pelan-pelan di dekat dinding, dan menjelang menabrak Jantung */
  private bantu(inp: Input): Input {
    const { f } = this; v.subVectors(f.pos, PUSAT); const r = Math.hypot(v.x, v.z) || 1, er = wrap(Math.atan2(v.x, v.z) - f.yaw); let x = inp.x, y = inp.y
    if (Math.cos(er) < 0.35) x = Math.abs(inp.x) > 0.6 ? Math.sign(inp.x) : lerp(x, clamp(-er * 2, -1, 1), smooth(640, 900, r)); /* yang sudah berbelok tajam dibiarkan menyelesaikan putarannya */ else if (r < 380 && Math.abs(v.y) < 210) { const s = Math.asin(Math.min(1, 225 / Math.max(226, r))); if (Math.abs(er) < s) x = lerp(x, er > 0 ? 1 : -1, smooth(380, 270, r)) }
    y = lerp(y, 1, smooth(330, 540, v.y)); y = lerp(y, -1, smooth(330, 540, -v.y)); return { ...inp, x, y, top: false }
  }
  private dalam(p: THREE.Vector3, maks: number, min: number) { v.subVectors(p, PUSAT); const r = v.length() || 1; if (r > maks) p.addScaledVector(v, maks / r - 1); else if (r < min) p.addScaledVector(v, min / r - 1) }
  /** lurus = pt berjalan hanya di luar latihan */
  step(dt: number, inp: Input) {
    const { f, T, e, tune } = this; this.jam += dt; this.pt -= dt; f.step(dt, this.bantu(inp)); this.dalam(f.pos, 1070, JANTUNG_R + 60); this.putar += 0.1 * dt
    for (const k of this.kelopak) { const a = (k.id / KELOPAK) * Math.PI * 2 + 0.25 - this.putar; k.arah.set(Math.cos(a), -0.2, Math.sin(a)).normalize(); k.e.pos.copy(PUSAT).addScaledVector(k.arah, 38 * BESAR_J); if (k.patah) { k.patah += dt; k.e.sasaran = false } else k.e.sasaran = k.aktif && this.latih !== 1 && this.latih !== 2 && this.latih !== 3 && v.subVectors(f.pos, PUSAT).normalize().dot(k.arah) > 0.12 }
    this.rollT += dt; if (e.spin) this.rollT = Math.min(this.rollT, 0.9 * e.spin); e.lengah = this.rollT > 0.4 && this.rollT < tune.jedaRoll && this.pola !== 'goyah'; T.step(dt, true); if (this.hati <= 0) return
    if (this.beres > 0 && (this.beres -= dt) <= 0) { this.beres = 0; this.latih = this.latih < 4 ? this.latih + 1 : 0; this.on.latih?.(this.latih); if (this.latih === 2) { this.lepas = 0; T.shot = null } }
    if (this.ganti > 0 && (this.ganti -= dt) <= 0) { if (this.putaran < 3) { this.hati = Math.min(tune.hati, this.hati + tune.pulih); this.mulai(this.putaran + 1) } else { this.tamat = true; this.on.habis?.() } return }
    if (this.putaran === 2 && this.rollAt > 0 && this.jam - this.rollAt >= TIRU) { this.rollAt = -9; if (!e.spin && this.pola !== 'goyah') { e.spin = 0.001; this.rollT = 0; this.on.tiru?.() } }
    if (this.balas > 0 && (this.balas -= dt) <= 0 && (this.pola === 'depan' || this.pola === 'jaga') && !T.shot) T.tembak(e)
    if (this.pola === 'goyah' && !this.latih && !(this.ganti > 0) && !this.gelombang.length && (this.denyut -= dt) <= 0) { this.denyut = tune.denyut; this.sinar() }
    this.tepis(); this[this.pola](dt); this.dalam(e.pos, 1110, JANTUNG_R + 40); this.cakram(dt)
  }
  private tepis() { if (this.pola !== 'jaga') return; for (const m of this.T.rockets) if (m.mine && m.prey && m.prey.jenis === 'pos' && m.pos.distanceTo(this.e.pos) < 70) { m.t = 9; this.on.tepis?.() } }

  // --- gerak Cermin
  private buru(dt: number) {
    const { f, e, T, tune } = this; gerakCermin(e, f, { a: -118, b: -52 * f.turn + 16 * Math.sin(this.jam * 1.7), y: 20, kaku: 1.7, max: 330 }, dt); v.subVectors(e.pos, f.pos); const d = v.length(); this.menempel = d < 250 && (-Math.sin(f.yaw) * v.x - Math.cos(f.yaw) * v.z) / d < -0.2; if (!this.menempel) return
    if (this.ganti > 0 || (this.latih > 1 && this.beres > 0)) return
    // cincin dari belakang
    if (this.latih !== 2 && !T.shot) { if (this.antre > 0) { if ((this.sisa -= dt) <= 0) { T.tembak(e, this.latih ? 1.6 : 1); this.antre-- } } else if ((this.tembakT -= dt) <= 0) { this.antre = this.latih ? 1 : tune.beruntun[this.putaran - 1]; this.sisa = 0; this.tembakT = this.latih ? 0.8 : tune.jeda } }
    // terlalu lama membiarkannya di ekor: ia menerjang dari belakang, dan roll tidak menolong
    if (!this.latih && !T.shot?.live && (this.lama += dt) > tune.sabar) { this.ke('siap', tune.terjang); this.bidik(); return }
    // melepaskan diri: belok tajam, dan di putaran 2 dan 3 berganti arah
    if (this.latih === 1) return; const arah = f.turn > tune.tajam ? 1 : f.turn < -tune.tajam ? -1 : 0, benar = arah !== 0 && (!this.arahLepas || arah === this.arahLepas)
    this.lepas = clamp(this.lepas + (benar ? dt / tune.lepas : -dt * 0.3), 0, 1); if (this.lepas < 1) return
    this.lepas = 0; if (++this.ruas < this.ruasnya) { this.arahLepas = -arah; this.on.ruas?.(this.arahLepas); return }
    if (this.latih === 2) this.lulus(); this.on.lepas?.(); this.ke('lewat', 0.75)
  }
  private lewat(dt: number) { gerakCermin(this.e, this.f, { a: 190, b: 70 * Math.sign(this.f.turn || 1), y: 16, kaku: 2.6, max: 560 }, dt); if (this.pt <= 0) this.ke('depan', this.tune.kejar) }
  /** ia terbang sendiri di depan pemain: belokan tajam yang arahnya berganti-ganti, dan tidak pernah lurus lama */
  private depan(dt: number) {
    const { f, e, tune, T } = this; if ((this.belokT -= dt) <= 0) { this.belokT = tune.ayun * (0.7 + 0.7 * this.rnd()); this.sebar = (this.sebar > 0 ? -1 : 1) * (0.45 + 0.5 * this.rnd()) * tune.lincah; this.naikT = (this.rnd() - 0.5) * 0.9 * tune.lincah }
    v.subVectors(e.pos, PUSAT); const r = Math.hypot(v.x, v.z); let mau = f.yaw + this.sebar; if (r > 820) { const ke = Math.atan2(v.x, v.z); mau += clamp(wrap(ke - mau), -1.2, 1.2) * smooth(820, 1020, r) } this.yaw += clamp(wrap(mau - this.yaw) * 3.2, -1.5 * tune.lincah, 1.5 * tune.lincah) * dt; this.pitch = lerp(this.pitch, clamp(this.naikT - v.y / 900, -0.6, 0.6), damp(2, dt))
    const d = e.pos.distanceTo(f.pos), laju = f.speed + clamp((205 - d) * 0.55, -55, 70); w3.set(-Math.sin(f.yaw) * 200, 6, -Math.cos(f.yaw) * 200).add(f.pos).sub(e.pos).multiplyScalar(0.34); v.set(-Math.sin(this.yaw) * Math.cos(this.pitch), Math.sin(this.pitch), -Math.cos(this.yaw) * Math.cos(this.pitch)).multiplyScalar(laju).add(w3)
    e.vel.lerp(v, damp(4, dt)); this.maju(dt, (wrap(mau - this.yaw) * 1.5)); if (this.latih) return; if (!T.shot && !(this.balas > 0) && (this.tembakT -= dt) <= 0) { this.tembakT = tune.jeda * 1.7; T.tembak(e) } if (this.pt <= 0) this.ke(this.putaran > 1 && this.giliran++ % 2 === 0 ? 'silang' : 'jaga', this.putaran > 1 ? 1.5 : 4.5)
  }
  private maju(dt: number, bank: number) { const { e } = this; e.pos.addScaledVector(e.vel, dt); const h = Math.hypot(e.vel.x, e.vel.z); if (h > 15) e.yaw += wrap(Math.atan2(-e.vel.x, -e.vel.z) - e.yaw) * damp(6, dt); e.pitch = lerp(e.pitch, Math.atan2(e.vel.y, h || 1), damp(4, dt)); e.bank = lerp(e.bank, clamp(bank, -1.25, 1.25), damp(5, dt)); if (e.spin) e.spin = e.spin >= 1 ? 0 : Math.min(1, e.spin + dt / 0.9) }
  /** kena: melayang goyah menjauh, dan kelopak tidak ada yang menjaga */
  private goyah(dt: number) { const { e, f } = this; v.subVectors(f.pos, PUSAT).setY(0).normalize(); w3.set(-v.z, 0, v.x).multiplyScalar(620).add(PUSAT).setY(Y - 60 + 40 * Math.sin(this.jam * 1.3)).sub(e.pos); if (w3.length() > 105) w3.setLength(105); e.vel.lerp(w3, damp(1.4, dt)); this.maju(dt, 0.9 * Math.sin(this.jam * 5)); if (this.latih === 4 || this.beres > 0 || this.ganti > 0) return; if (this.pt <= 0) { this.on.pulih?.(); this.ke(this.putaran === 3 ? 'silang' : 'buru', 1.4); this.tembakT = 1.2 } }
  /** di depan kelopak terdekat yang masih utuh: misil ke sana ditepisnya */
  private jaga(dt: number) {
    const { e, f } = this; let best: Kelopak | null = null, n = 1e9; for (const k of this.sisaKelopak) { const d = k.e.pos.distanceTo(f.pos); if (d < n) { n = d; best = k } } if (best) v.subVectors(f.pos, best.e.pos).normalize().multiplyScalar(105).add(best.e.pos); else v.copy(PUSAT).setZ(PUSAT.z + 260); v.y += 14 * Math.sin(this.jam * 2.2); v.sub(e.pos).multiplyScalar(2); if (v.length() > 330) v.setLength(330); e.vel.lerp(v, damp(3, dt)); e.pos.addScaledVector(e.vel, dt); v.subVectors(f.pos, e.pos); e.yaw += wrap(Math.atan2(-v.x, -v.z) - e.yaw) * damp(5, dt); e.pitch = lerp(e.pitch, 0, damp(3, dt)); e.bank = lerp(e.bank, 0.4 * Math.sin(this.jam * 1.6), damp(3, dt)); if (e.spin) e.spin = e.spin >= 1 ? 0 : Math.min(1, e.spin + dt / 0.9)
    if (this.pt <= 0) { this.ke('buru'); this.tembakT = 1.6 }
  }
  /** menyeberang ke sisi lain Jantung, lalu menerjang lewat celah kelopaknya */
  private silang(dt: number) { const { e, f } = this; v.subVectors(PUSAT, f.pos).setY(0).normalize().multiplyScalar(this.putaran === 3 ? 330 : 0).add(this.putaran === 3 ? PUSAT : e.pos); if (this.putaran !== 3) v.addScaledVector(w3.set(-Math.sin(f.yaw), 0, -Math.cos(f.yaw)), 170); v.sub(e.pos).multiplyScalar(2.4); if (v.length() > 620) v.setLength(620); e.vel.lerp(v, damp(4, dt)); this.maju(dt, 0.8); if (this.pt <= 0) { this.ke('siap', this.tune.terjang); this.bidik() } }
  private bidik() { const { f, e, garis, tune } = this; garis.dari.copy(e.pos); v.copy(f.pos).addScaledVector(f.vel, tune.terjang + 0.3); garis.arah.subVectors(v, e.pos); garis.jauh = Math.max(1, garis.arah.length()); garis.arah.normalize(); this.lolos = true; this.on.siap?.() }
  private siap(dt: number) { const { e, garis } = this; e.vel.multiplyScalar(Math.exp(-4 * dt)); e.pos.copy(garis.dari); e.yaw += wrap(Math.atan2(-garis.arah.x, -garis.arah.z) - e.yaw) * damp(6, dt); e.pitch = lerp(e.pitch, Math.asin(clamp(garis.arah.y, -1, 1)), damp(6, dt)); e.bank = lerp(e.bank, 0, damp(5, dt)); if (this.pt <= 0) { this.ke('terjang', 0.9); this.on.terjang?.() } }
  private terjang(dt: number) {
    const { e, f, garis, T } = this, k = garis.jauh / 0.3; e.vel.copy(garis.arah).multiplyScalar(k); e.pos.addScaledVector(e.vel, dt); w3.subVectors(f.pos, e.pos); const s = w3.dot(garis.arah), sisi = Math.sqrt(Math.max(0, w3.lengthSq() - s * s))
    if (Math.abs(s) < k * dt + 12 && sisi < 27 && !T.safe) { T.safe = 1.4; this.lolos = false; this.luka(); if (this.hati <= 0) return } if (this.pt < 0.45) { e.vel.copy(f.vel); if (this.lolos) { this.ke('lewat', 0.7); this.rollT = 0.1; this.on.lepas?.() } else { this.ke('buru'); this.tembakT = 1.4 } }
  }
  private cakram(dt: number) {
    const { f } = this; for (const g of this.gelombang) { const lalu = g.t; g.t += dt; if (Number.isNaN(g.y) && g.t >= -this.tune.tanda) { g.y = clamp(f.pos.y + f.vel.y * 0.4, Y - 260, Y + 260); this.on.tanda?.() } if (g.t < 0) continue; if (lalu < 0) this.on.gelombang?.(); g.r = 60 + g.t * LAJU_GELOMBANG; const d = Math.hypot(f.pos.x - PUSAT.x, f.pos.z - PUSAT.z); if (!g.kena && Math.abs(g.r - d) < LAJU_GELOMBANG * dt + 14 && Math.abs(f.pos.y - g.y) < this.tune.tebal && !this.T.safe) { g.kena = true; this.T.safe = 1.2; this.luka(); if (this.hati <= 0) return } }
    this.gelombang = this.gelombang.filter(g => g.r < 1250)
  }
}

export interface HabitDuel { at: number; spread: number; shake: number; lag: number; tembak: 'tepat' | 'liar' | 'tidak'; diam?: boolean; /** tidak pernah berbelok tajam untuk melepaskan diri */ lurus?: boolean; /** tidak pernah menyerang kelopak */ lupa?: boolean; /** seperti jempol di HP: geserannya tidak penuh, bidikannya lambat dan goyang, bingung sebentar tiap keadaan berganti, dan kadang salah arah */ manusia?: { penuh: number; lambat: number; bingung: number; salah: number } }
export function pilotDuel(h: HabitDuel, seed: number) {
  let t = 0, a = seed * 7919, when = 0, dulu: unknown = null, tunggu = 0, sadar = 0, polaLama = '', sisi = 1, keliru = false, mx = 0, my = 0, arahLama = 0; const rnd = () => (a = (a * 16807) % 2147483647) / 2147483647
  return (d: Duel, dt: number, o: Input, act: { roll(): void; fire(): void }) => {
    t += dt; tunggu -= dt; const { f, T, e } = d; if (h.diam) return o; if (d.pola !== polaLama) { polaLama = d.pola; sadar = 0; sisi = rnd() < 0.5 ? 1 : -1; keliru = !!h.manusia && rnd() < h.manusia.salah } if (d.arahLepas !== arahLama) { arahLama = d.arahLepas; sadar = 0; keliru = !!h.manusia && rnd() < h.manusia.salah } sadar += dt; const M = h.manusia, salah = keliru && sadar < 1.1; const goyang = (k: number) => h.shake * Math.sin(t * k + seed) * Math.sin(t * k * 0.4 + seed * 2)
    const s = T.shot; if (s?.live && s !== dulu) when = h.at + (rnd() - 0.5) * h.spread; dulu = s?.live ? s : null; if (s?.live && h.at > 0 && s.tti < when && !f.rollWait) act.roll()
    const kejar = (p: THREE.Vector3) => { v.subVectors(p, f.pos); const yaw = wrap(Math.atan2(-v.x, -v.z) - f.yaw), l = v.length(); o.x = clamp(-yaw * 2.4 + goyang(1.3), -1, 1); o.y = clamp((f.pitch - Math.asin(clamp(v.y / l, -1, 1))) * 3 + goyang(1.7), -1, 1) }
    const target = d.sisaKelopak.slice().sort((p, q) => p.e.pos.distanceTo(f.pos) - q.e.pos.distanceTo(f.pos))[0], bolehK = target && !h.lupa && (d.pola === 'goyah' || d.pola === 'lewat')
    if (bolehK) { if (target.e.sasaran) kejar(target.e.pos); else { w3.copy(target.arah).setY(0).multiplyScalar(420).add(PUSAT); kejar(w3) } } else if (d.pola === 'buru') { if (!h.lurus && sadar > h.lag) { o.x = (d.arahLepas || sisi) * (salah && d.arahLepas ? -1 : 1); o.y = goyang(1.1) * 0.6 } } else kejar(e.pos)
    if (d.pola === 'siap' && d.tune.terjang - d.pt > h.lag) { o.x = sisi; o.y = -0.6 }
    const g = d.gelombang.find(g => !Number.isNaN(g.y) && !g.kena && g.t > -d.tune.tanda + h.lag && g.r < Math.hypot(f.pos.x - PUSAT.x, f.pos.z - PUSAT.z)); if (g && Math.abs(f.pos.y - g.y) < d.tune.tebal + 18) o.y = f.pos.y >= g.y ? -1 : 1
    if (g && salah && Math.abs(f.pos.y - g.y) < d.tune.tebal + 18) o.y = -o.y
    if (M) { if (sadar < M.bingung && d.pola !== 'buru') { o.x *= 0.25; o.y *= 0.25 } const k = damp(M.lambat, dt); mx = lerp(mx, clamp(o.x, -1, 1) * M.penuh, k); my = lerp(my, clamp(o.y, -1, 1) * M.penuh, k); o.x = mx; o.y = my }
    if (h.tembak === 'tidak' || T.lock < 1 || tunggu > 0 || d.pola === 'buru') return o; if (h.tembak === 'liar') { act.fire(); tunggu = 0.35; return o }
    if (T.prey === e) { if (d.terbuka || (d.pt > 1.5 && !e.spin && T.ammo > 1 && !(M && sadar < M.bingung))) { act.fire(); tunggu = d.terbuka ? 0.35 + (M ? 0.3 : 0) : 0.55 + h.lag + (M ? 0.35 : 0) } } else if (T.prey?.jenis === 'pos' && d.pola !== 'jaga') { act.fire(); tunggu = 0.7 + h.lag }
    return o
  }
}
