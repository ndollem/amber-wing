// Aturan misi 3.5 tanpa DOM: menjaga bendungan di hulu dan pompa di hilir dengan tiga kawan yang bisa dipindahkan. Bisa diterbangkan pilot uji di Node.
// Rajawali tidak menembak. Kapal kecil selalu tergoda mengejar Bayu, jadi pemain memancing mereka ke dekat kawan; kapal besar yang berlabuh hanya bisa dibom.
import * as THREE from 'three'
import { TUNING, type Level } from '../../difficulty'
import { ALAP, Flight, clamp, damp, lerp, type Input } from '../../flight'
import { heightAt, rng, smooth } from '../../world'
import { wrap } from '../m11/course'
import { BENDUNGAN, BOTOL, POMPA, TANAH } from './nil'

const FRAME = { ...ALAP, cruise: 98, burner: 158, turn: 0.56, margin: 80, floor: 55, brave: 0, ceiling: 330 }
export const TINGGI = 190, JATUH = 88, BOM = 3, ELAK = { jauh: 34, lama: 1.25 }
export type Pos = 'hulu' | 'hilir'
export type Siapa = 'cole' | 'hana' | 'mateo'
export const TEMPAT: Record<Pos, { x: number; z: number }> = { hulu: BENDUNGAN, hilir: POMPA }
/** tempat kapal besar berlabuh, di air atau tanah datar di dekat sasarannya */
const LABUH: Record<Pos, [number, number][]> = { hulu: [[5960, 8120], [6040, 7760]], hilir: [[6330, 5230], [6320, 4640]] }
/** jeda menembak tiap kawan (detik). Hana paling cepat, Cole menjatuhkan dua sekaligus, Mateo melindungi: tempat yang dijaganya terbungkus lebih lambat */
const JEDA: Record<Siapa, number> = { hana: 5.2, cole: 8.5, mateo: 9.5 }, LINDUNG = 0.55
export const JAUH_KAWAN = 700, PINDAH = 6
export interface Kawan { siapa: Siapa; di: Pos; /** detik lagi sampai di tempatnya */ jalan: number; jeda: number }
export interface Foe { id: number; besar: boolean; hp: number; ke: Pos; pos: THREE.Vector3; vel: THREE.Vector3; yaw: number; bank: number; state: 'datang' | 'kerja' | 'kejar' | 'pergi' | 'jatuh'; t: number; phase: number; side: number; up: number; labuh: number; /** pengalih perhatian: hampir tidak merusak */ palsu: boolean; /** gelombang aba-aba Cole: terlalu lincah untuk ditembak, kecuali sedang mengejar Bayu */ licin: boolean; /** kapal latihan: diam di tempat ini sampai didekati, tidak pernah merusak */ latih?: THREE.Vector3 }
export interface Shot { pos: THREE.Vector3; vel: THREE.Vector3; close: number; tti: number; t: number; live: boolean }
export interface Bom { pos: THREE.Vector3; vel: THREE.Vector3; t: number }
/** kerusakan di bawah ini belum terlihat: damarnya masih tipis dan luruh oleh hujan */
export const TIPIS = 0.25
export const tampak = (r: number) => Math.max(0, (r - TIPIS) / (1 - TIPIS))
export type Phase = 'jaga' | 'gagal' | 'selesai'
/** jadwal: detik, tempat, kapal kecil, kapal besar */
type Gelombang = [t: number, ke: Pos, kecil: number, besar: number]
/** detik Cole memberi aba-aba, lama tombol Ulangi, detik serangan pengalih, dan paling lama sesudah gelombang terakhir */
export const ABA = 74, TANYA = 14, UMPAN = 128, HABIS = 236
export const FROM = [0, ABA - 6, UMPAN - 4]
const v = new THREE.Vector3(), w = new THREE.Vector3(), halus = (u: number) => u * u * u * (u * (u * 6 - 15) + 10)

export class Delta {
  f = new Flight({ ...FRAME }); phase: Phase = 'jaga'; time = 0; t = 0; checkpoint = 0
  rusak: Record<Pos, number> = { hulu: 0, hilir: 0 }; parah: Record<Pos, number> = { hulu: 0, hilir: 0 }; hilang: Pos | null = null
  kawan: Kawan[] = []; foes: Foe[] = []; bom: Bom[] = []; ammo = BOM; reload = 0; gap = 0; shot: Shot | null = null
  dash = { t: 9, dir: 1 }; wait = 0; oleng = 0; atas = 0; bidik = new THREE.Vector3()
  /** sisa detik tombol Ulangi, dan apakah pemain bertanya */ ulangi = 0; tanya = false; botol = false
  /** latihan sebelum misi: 0 = tidak ada, 1 = dua tempat yang dijaga, 2 = memindahkan kawan, 3 = memancing kapal kecil, 4 = mengebom kapal besar. Jam misinya diam selama latihan */ latih = 0; latihT = 0; /** langkah ini sudah dilakukan, tinggal menunggu sebentar */ beres = false; private perintah0 = 0
  downed = 0; hits = 0; dodged = 0; dibom = 0; perintah = 0
  on: { latih?: (langkah: number) => void; beres?: (langkah: number) => void; siap?: () => void; mulai?: () => void; ajar?: () => void; aba?: () => void; jawab?: () => void; diam?: () => void; hana?: () => void; hilir?: () => void; wave?: (ke: Pos, kecil: number, besar: number) => void; pindah?: (k: Kawan) => void; tembak?: (k: Siapa, e: Foe) => void; down?: (e: Foe, oleh: Siapa | 'bom') => void; pancing?: (n: number) => void; fire?: () => void; dodge?: () => void; hit?: () => void; bom?: () => void; ledak?: (b: Bom, kena: boolean) => void; rusak?: (p: Pos) => void; fail?: (p: Pos) => void; menang?: () => void; out?: () => void } = {}
  private list: Gelombang[] = []; private idx = 0; private rnd = rng(3); private seq = 0; private next = 3; private susul = 0; private told = new Set<string>(); private path: THREE.Vector3[] = []; private acc = 0; private warn: Record<Pos, boolean> = { hulu: false, hilir: false }
  constructor(public level: Level) { this.reset() }

  get tune() { const T = TUNING[this.level]; return { ...T.haul, ...T.delta, ...(this.latih ? { ledak: T.delta.ledak * 1.4, isi: 1.2 } : {}) } } // sasaran latihannya lebih longgar
  get now() { const n = this.shot; return !!n?.live && n.tti <= this.tune.early && n.tti >= this.tune.late }
  get flying() { return this.phase === 'jaga' }
  /** pengejar yang sedang mengikuti pemain */ get tail() { return this.foes.filter(e => e.state === 'kejar').length }
  hitung(p: Pos) { return this.foes.filter(e => e.ke === p && (e.state === 'datang' || e.state === 'kerja' || e.state === 'kejar')).length }
  /** kapal besar terdekat yang ada di depan pemain */
  get sasaran() { const { f } = this; let best: Foe | null = null, D = 1500; for (const e of this.foes) if (e.besar && e.state === 'kerja') { const d = Math.hypot(e.pos.x - f.pos.x, e.pos.z - f.pos.z); if (d < D) { D = d; best = e } } return best }
  get lean() { const u = this.dash.t / ELAK.lama; return u >= 1 ? 0 : -this.dash.dir * 0.62 * Math.sin(Math.PI * Math.min(1, u * 1.1)) * (u > 0.9 ? 0 : 1) }
  private once(k: string) { if (this.told.has(k)) return false; this.told.add(k); return true }

  reset(level = this.level, from = 0) {
    this.level = level; if (!from) { this.parah = { hulu: 0, hilir: 0 }; this.tanya = false; this.downed = this.hits = this.dodged = this.dibom = this.perintah = 0; this.told.clear() } else for (const k of ['aba', 'umpan', 'hilir']) this.told.delete(k)
    this.latih = this.latihT = 0; this.beres = false; this.phase = 'jaga'; this.checkpoint = from; this.time = FROM[from]; this.t = this.reload = this.gap = this.wait = this.oleng = this.atas = this.ulangi = this.susul = 0; this.rusak = { hulu: from ? Math.min(0.3, this.rusak.hulu) : 0, hilir: from ? Math.min(0.3, this.rusak.hilir) : 0 }; this.hilang = null; this.warn = { hulu: false, hilir: false }; this.botol = from === 2 ? false : this.botol && from > 0
    this.kawan = [{ siapa: 'cole', di: 'hulu', jalan: 0, jeda: 4 }, { siapa: 'hana', di: 'hilir', jalan: 0, jeda: 3 }, { siapa: 'mateo', di: 'hulu', jalan: 0, jeda: 6 }]; this.foes = []; this.bom = []; this.ammo = BOM; this.shot = null; this.next = 3; this.dash = { t: 9, dir: 1 }; this.rnd = rng(3 + from)
    this.list = this.tune.gelombang.map(g => [...g] as Gelombang); this.idx = this.list.findIndex(g => g[0] >= FROM[from]); if (this.idx < 0) this.idx = this.list.length
    const f = (this.f = new Flight({ ...FRAME })); f.pos.set(from === 2 ? 6050 : 5700, TINGGI, from === 2 ? 7700 : 7050); f.yaw = from === 1 ? Math.PI : from === 2 ? Math.PI : -0.2; f.speed = FRAME.cruise; this.path = Array.from({ length: 90 }, (_, i) => f.pos.clone().add(new THREE.Vector3(Math.sin(f.yaw) * i * 5, 0, Math.cos(f.yaw) * i * 5))); this.aim()
  }

  // --- latihan
  get jam() { return this.latih ? this.t : this.time }
  private get kapalLatih() { return this.foes.find(e => e.latih && e.state !== 'jatuh') ?? null }
  /** kawan terdekat yang sudah di tempatnya: ke sana kapal pancingan dibawa */
  get penjaga() { const { f } = this, ada = this.kawan.filter(k => !k.jalan); return (ada.length ? ada : this.kawan).slice().sort((a, b) => { const p = this.pusat(a), q = this.pusat(b); return Math.hypot(p.x - f.pos.x, p.z - f.pos.z) - Math.hypot(q.x - f.pos.x, q.z - f.pos.z) || (a.siapa === 'cole' ? -1 : 1) })[0] }
  /** tempat yang dituju di langkah ini, untuk penandanya */
  get tuju(): { x: number; z: number; siapa?: Siapa } | null { const e = this.kapalLatih; if (this.latih < 3 || !e) return null; if (e.state !== 'kejar') return e.pos; const k = this.penjaga; return { ...this.pusat(k), siapa: k.siapa } }
  mulaiLatihan() { this.latih = 0; this.lanjutLatihan() }
  lanjutLatihan() {
    this.latih++; this.latihT = 0; this.beres = false; this.perintah0 = this.perintah; if (this.latih > 4) { this.selesaiLatihan(); return }
    const { f } = this, dasar = { hp: 1, ke: 'hulu' as Pos, vel: new THREE.Vector3(), yaw: 0, bank: 0, state: 'datang' as const, t: 0, phase: 1, side: 0.6, up: 0, labuh: 0, palsu: false, licin: false }
    if (this.latih === 3) { const p = new THREE.Vector3(); this.taruh(p); this.foes.push({ ...dasar, id: ++this.seq, besar: false, pos: p.clone().setY(260), latih: p }) }
    if (this.latih === 4) { const di = (['hulu', 'hilir'] as const).flatMap(ke => LABUH[ke].map(([x, z], labuh) => ({ ke, labuh, x, z }))).sort((a, b) => Math.abs(Math.hypot(a.x - f.pos.x, a.z - f.pos.z) - 1100) - Math.abs(Math.hypot(b.x - f.pos.x, b.z - f.pos.z) - 1100))[0]; this.foes.push({ ...dasar, id: ++this.seq, besar: true, ke: di.ke, labuh: di.labuh, pos: new THREE.Vector3(di.x, 260, di.z), latih: new THREE.Vector3(di.x, 26, di.z) }) }
    this.on.latih?.(this.latih)
  }
  /** kapal latihan menunggu di depan pemain, jauh dari semua kawan supaya tidak ditembak lebih dulu */
  private taruh(p: THREE.Vector3) { const { f } = this; let best = -1e9; for (let i = 0; i < 16; i++) { const a = f.yaw + ((i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI) / 8, x = f.pos.x - Math.sin(a) * 620, z = f.pos.z - Math.cos(a) * 620, jauh = Math.min(...Object.values(TEMPAT).map(c => Math.hypot(c.x - x, c.z - z))), nilai = (jauh > JAUH_KAWAN + 60 ? 0 : -1000) - i * 40; if (nilai > best) { best = nilai; p.set(x, TINGGI - 14, z) } } }
  selesaiLatihan() { this.latih = 0; this.beres = false; this.foes = []; this.bom = []; this.shot = null; this.ammo = BOM; this.reload = 0; this.time = this.t = this.downed = this.dibom = this.perintah = 0; this.next = 3; this.on.siap?.() }
  private latihan(dt: number) {
    this.latihT += dt; const e = this.kapalLatih
    if (this.beres) { if (this.latihT > 2.3) this.lanjutLatihan(); return }
    if (this.latih === 2) { if (this.perintah > this.perintah0) this.usai() }
    else if (this.latih > 2) { if (!e) this.usai(); else if (this.latih === 3 && e.state === 'kejar') { for (const k of this.kawan) k.jeda = Math.min(k.jeda, 1) } else if (this.latih === 3 && e.pos.distanceTo(this.f.pos) > 1500) this.taruh(e.latih!) }
  }
  private usai() { this.beres = true; this.latihT = 0; this.on.beres?.(this.latih) }

  // --- perintah pemain
  /** satu ketukan: kawan itu pindah ke tempat yang satu lagi */
  suruh(s: Siapa) { const k = this.kawan.find(k => k.siapa === s)!; if (!this.flying) return false; if (s === 'cole' && this.botol) this.botol = false; k.di = k.di === 'hulu' ? 'hilir' : 'hulu'; k.jalan = k.jalan > 0 ? PINDAH - k.jalan : PINDAH; this.perintah++; this.on.pindah?.(k); return true }
  /** tombol Ulangi: Bayu mengaku tidak mengerti */
  bertanya() { if (this.ulangi <= 0) return false; this.ulangi = 0; this.tanya = this.botol = true; const c = this.kawan[0]; if (c.di !== 'hulu') { c.di = 'hulu'; c.jalan = PINDAH } this.on.jawab?.(); return true }
  elak() {
    if (!this.flying || this.wait > 0) return false; this.wait = 1.35; const n = this.shot, x = this.f.sx; this.dash = { t: 0, dir: Math.abs(x) > 0.2 ? Math.sign(x) : -this.dash.dir }
    if (n?.live && this.now) { n.live = false; n.t = 0; this.dodged++; this.next = this.susul > 0 ? 1.1 : this.tune.rest; this.on.dodge?.() } return true
  }
  lepas() { if (!this.flying || this.ammo <= 0 || this.gap > 0) return false; const { f } = this; this.ammo--; this.gap = 0.32; this.bom.push({ pos: f.pos.clone().add(v.set(0, -4, 0)), vel: new THREE.Vector3(-Math.sin(f.yaw) * f.speed, 0, -Math.cos(f.yaw) * f.speed), t: 0 }); this.on.bom?.(); return true }
  private aim() { const { f } = this, t = Math.sqrt((2 * Math.max(20, f.pos.y - 4 - TANAH)) / JATUH); this.bidik.set(f.pos.x - Math.sin(f.yaw) * f.speed * t, TANAH + 1.5, f.pos.z - Math.cos(f.yaw) * f.speed * t) }

  step(dt: number, inp: Input) {
    const { f } = this; this.t += dt; if (this.flying && !this.latih) this.time += dt; this.wait = Math.max(0, this.wait - dt); this.gap = Math.max(0, this.gap - dt); this.oleng = Math.max(0, this.oleng - dt); f.power = this.oleng ? 0.62 : 1
    const cx = 6250, cz = 6700, dx = f.pos.x - cx, dz = f.pos.z - cz, luar = Math.hypot(dx / 0.62, dz) - 3000; if (luar > 0) f.yaw += clamp(wrap(Math.atan2(dx, dz) - f.yaw), -1, 1) * dt * Math.min(1.1, 0.3 + luar / 500)
    // pemain yang belum menemukan arahnya dibantu pelan-pelan
    { const g = this.tuju; if (g && this.latihT > 7 && Math.abs(inp.x) < 0.15) { const e = wrap(Math.atan2(-(g.x - f.pos.x), -(g.z - f.pos.z)) - f.yaw), lewat = this.latih === 4 && Math.abs(e) > 0.6 && Math.hypot(g.x - f.pos.x, g.z - f.pos.z) < 480 /* terlanjur lewat: menjauh dulu, lalu datang lurus */; if (!lewat) f.yaw += clamp(e, -0.6, 0.6) * dt * 1.1 } }
    f.step(dt, { ...inp, y: clamp((f.pos.y - TINGGI - (this.flying ? 45 * clamp(-inp.y, -0.6, 1) * (1 - this.atas) : 0)) / 60, -0.7, 0.7), top: false, burner: inp.burner && this.flying })
    const D = this.dash, dulu = D.t; D.t += dt; if (dulu < ELAK.lama) { const g = (halus(Math.min(1, D.t / ELAK.lama)) - halus(dulu / ELAK.lama)) * ELAK.jauh * D.dir; f.pos.x += Math.cos(f.yaw) * g; f.pos.z -= Math.sin(f.yaw) * g }
    if ((this.acc += dt) > 0.05) { this.acc -= 0.05; const p = this.path.pop()!; this.path.unshift(p.copy(f.pos)) } this.aim()
    // kamera turun ke bidikan saat kapal besar ada di depan
    const s = this.sasaran, depan = s && this.flying ? Math.hypot(s.pos.x - f.pos.x, s.pos.z - f.pos.z) < 640 && Math.abs(wrap(Math.atan2(-(s.pos.x - f.pos.x), -(s.pos.z - f.pos.z)) - f.yaw)) < (this.atas > 0.5 ? 2.2 : 1) : false; this.atas = clamp(this.atas + (depan ? dt : -dt) / 1.3, 0, 1)
    if (this.latih) this.latihan(dt); else if (this.flying) this.cerita(dt); for (const e of this.foes) this.drive(e, dt); this.foes = this.foes.filter(e => !((e.state === 'pergi' && e.t > 9) || (e.state === 'jatuh' && e.t > 5))); this.jatuhkan(dt); if (!this.flying) return
    this.regu(dt); if (this.ammo < BOM && (this.reload += dt / this.tune.isi) >= 1) { this.ammo++; this.reload = 0 } if (!this.latih) this.shoot(dt)
  }

  private cerita(dt: number) {
    if (this.time > 1 && this.once('mulai')) this.on.mulai?.(); if (this.time > 13 && this.once('ajar')) this.on.ajar?.()
    while (this.idx < this.list.length && this.time >= this.list[this.idx][0]) { const g = this.list[this.idx++]; this.spawn(g) }
    if (this.time >= ABA && this.time < UMPAN && this.once('aba')) { this.checkpoint = Math.max(this.checkpoint, 1); this.ulangi = TANYA; this.on.aba?.() }
    if (this.ulangi > 0 && (this.ulangi -= dt) <= 0) { this.ulangi = 0; this.on.diam?.() }
    if (this.time >= UMPAN && this.once('umpan')) { this.checkpoint = 2; this.botol = false; this.on.hana?.() }
    if (this.time >= UMPAN + 7 && this.once('hilir')) { for (const k of this.kawan) if (k.di === 'hulu') { k.di = 'hilir'; k.jalan = PINDAH } this.on.hilir?.() }
    for (const p of ['hulu', 'hilir'] as const) {
      const lindung = this.kawan.some(k => k.siapa === 'mateo' && k.di === p && !k.jalan) ? LINDUNG : 1; let q = 0; for (const e of this.foes) if (e.ke === p && e.state === 'kerja' && e.t > 3) q += (e.besar ? 2.6 : 1) * (e.palsu ? 0.12 : 1)
      this.rusak[p] = clamp(this.rusak[p] + q * this.tune.harm * lindung * dt, 0, 1); this.parah[p] = Math.max(this.parah[p], this.rusak[p]); if (q > 0.5 && !this.warn[p]) { this.warn[p] = true; this.on.rusak?.(p) } else if (!q) this.warn[p] = false
      if (this.rusak[p] >= 1) { this.phase = 'gagal'; this.t = 0; this.hilang = p; if (this.shot) this.shot.live = false; this.on.fail?.(p); return }
    }
    const sisa = this.foes.filter(e => !e.palsu && (e.state === 'datang' || e.state === 'kerja' || e.state === 'kejar')).length
    if (this.idx >= this.list.length && (this.time > HABIS || (!sisa && this.time > this.list[this.list.length - 1][0] + 6))) { this.phase = 'selesai'; this.t = 0; for (const e of this.foes) if (e.state !== 'jatuh') { e.state = 'pergi'; e.t = 0 } if (this.shot) this.shot.live = false; this.on.menang?.(); this.on.out?.() }
  }
  private spawn([t, ke, kecil, besar]: Gelombang) {
    const c = TEMPAT[ke], a = this.rnd() * 6.28, palsu = ke === 'hulu' && t >= UMPAN, licin = ke === 'hulu' && t >= ABA && t < ABA + 12; for (let i = 0; i < kecil + besar; i++) { const b = i >= kecil, q = a + (i - (kecil + besar) / 2) * 0.16; this.foes.push({ id: ++this.seq, besar: b, hp: b ? this.tune.tahan : 1, ke, pos: new THREE.Vector3(c.x + Math.sin(q) * 1300, 330 + (i % 2) * 34, c.z + Math.cos(q) * 1300), vel: new THREE.Vector3(), yaw: 0, bank: 0, state: 'datang', t: 0, phase: this.rnd() * 6.28, side: (i % 2 ? 1 : -1) * (0.5 + 0.5 * this.rnd()), up: this.rnd() * 2 - 1, labuh: b ? this.foes.filter(e => e.besar && e.ke === ke && e.state !== 'jatuh').length % 2 : 0, palsu, licin }) }
    this.on.wave?.(ke, kecil, besar)
  }

  // --- kawan
  /** titik yang dijaga kawan ini */
  pusat(k: Kawan) { return k.siapa === 'cole' && this.botol ? BOTOL : TEMPAT[k.di] }
  private regu(dt: number) {
    for (const k of this.kawan) {
      k.jalan = Math.max(0, k.jalan - dt); if (k.jalan > 0) continue; const c = this.pusat(k), dekat = this.foes.filter(e => !e.besar && (!e.latih || e.state === 'kejar') && (!e.licin || e.state === 'kejar') && (e.state === 'kejar' || e.state === 'kerja' || (e.state === 'datang' && e.t > 3)) && Math.hypot(e.pos.x - c.x, e.pos.z - c.z) < JAUH_KAWAN), pancingan = dekat.filter(e => e.state === 'kejar')
      if (!dekat.length) { k.jeda = Math.max(k.jeda - dt, 1.2); continue } const botol = k.siapa === 'cole' && this.botol, lincah = !this.tanya && dekat.every(e => e.licin) /* tanpa bertanya, tidak ada yang tahu dari mana mereka akan lewat */
      k.jeda -= dt * (lincah ? 0.32 : pancingan.length ? (botol ? 3.5 : 1.35) : 1); if (k.jeda > 0) continue; k.jeda = JEDA[k.siapa] * this.tune.sigap; for (const e of [...pancingan, ...dekat.filter(e => e.state !== 'kejar')].slice(0, k.siapa === 'cole' && !lincah ? (botol ? 3 : 2) : 1)) { this.on.tembak?.(k.siapa, e); this.kill(e, k.siapa) }
    }
  }
  private kill(e: Foe, oleh: Siapa | 'bom') { if (e.state === 'jatuh') return; e.state = 'jatuh'; e.t = 0; this.downed++; this.on.down?.(e, oleh) }
  private jatuhkan(dt: number) {
    for (const b of this.bom) { b.t += dt; b.vel.y -= JATUH * dt; b.pos.addScaledVector(b.vel, dt); if (b.pos.y > Math.max(2, heightAt(b.pos.x, b.pos.z)) + 2) continue; b.t = 99; let kena = false; for (const e of this.foes) if (e.besar && e.state === 'kerja' && Math.hypot(e.pos.x - b.pos.x, e.pos.z - b.pos.z) < this.tune.ledak) { kena = true; if (--e.hp <= 0) { this.dibom++; this.kill(e, 'bom') } } this.on.ledak?.(b, kena) }
    this.bom = this.bom.filter(b => b.t < 90)
  }

  // --- kapal musuh
  private drive(e: Foe, dt: number) {
    const { f } = this, c = TEMPAT[e.ke]; e.t += dt; if (e.state === 'jatuh') { e.vel.y -= 46 * dt; e.vel.multiplyScalar(Math.exp(-0.5 * dt)); e.pos.addScaledVector(e.vel, dt); e.bank += 2.4 * dt; const g = Math.max(0, heightAt(e.pos.x, e.pos.z)) - 4; if (e.pos.y < g) { e.pos.y = g; e.vel.set(0, 0, 0) } return }
    const d = e.pos.distanceTo(f.pos), T = this.tune; let max = 165
    if (e.state === 'pergi' || !this.flying) w.copy(e.pos).add(v.set(Math.sin(e.phase) * 300, 260, Math.cos(e.phase) * 300))
    else if (e.besar) { const [x, z] = LABUH[e.ke][e.labuh]; w.set(x, e.state === 'kerja' ? 26 : 90, z); max = e.state === 'kerja' ? 40 : 125; if (e.state === 'datang' && Math.hypot(e.pos.x - x, e.pos.z - z) < 60) { e.state = 'kerja'; e.t = 0 } }
    else {
      // kapal kecil tergoda begitu Bayu lewat di dekatnya, dan kembali bekerja kalau ia terlalu jauh
      if (e.state !== 'kejar' && !e.palsu && d < T.umpan && !this.oleng && (e.licin || this.tail < T.ikut)) { e.state = 'kejar'; e.t = 0; this.next = Math.min(this.next, 1.8); this.on.pancing?.(this.tail) } else if (e.state === 'kejar' && d > 950) { e.state = 'datang'; e.t = 0 }
      if (e.state === 'kejar') { const ahead = smooth(0.1, 0.5, Math.sin(this.jam * 0.4 + e.phase)), a = lerp(-(170 + 50 * e.up), 230 + 50 * e.up, ahead), b = e.side * 115, q = this.path[Math.min(this.path.length - 1, Math.round(Math.max(0, -a) / Math.max(50, f.speed) / 0.05))]; if (a < 0) w.copy(q); else w.copy(f.pos).add(v.set(-Math.sin(f.yaw) * a, 0, -Math.cos(f.yaw) * a)); w.x += Math.cos(f.yaw) * b; w.z -= Math.sin(f.yaw) * b; w.y += 14 + e.up * 16; max = 195 }
      else if (e.latih) { const a = this.t * 0.5; w.set(e.latih.x + Math.cos(a) * 45, e.latih.y, e.latih.z + Math.sin(a) * 45); max = 60 }
      else { const a = e.phase + this.time * 0.3; w.set(c.x + Math.cos(a) * (e.ke === 'hulu' ? 210 : 150), 112 + e.up * 22, c.z + Math.sin(a) * (e.ke === 'hulu' ? 70 : 130)); max = e.state === 'kerja' ? 90 : 125; if (e.state === 'datang' && Math.hypot(e.pos.x - w.x, e.pos.z - w.z) < 110) { e.state = 'kerja'; e.t = 0 } }
    }
    v.subVectors(w, e.pos).multiplyScalar(e.state === 'kejar' ? 1.1 : 0.7); if (e.state === 'kejar') v.addScaledVector(f.vel, 0.85); if (v.length() > max) v.setLength(max)
    e.vel.lerp(v, damp(e.besar ? 1 : 1.9, dt)); e.pos.addScaledVector(e.vel, dt); const yaw = Math.hypot(e.vel.x, e.vel.z) > 12 ? Math.atan2(-e.vel.x, -e.vel.z) : e.yaw, r = wrap(yaw - e.yaw); e.yaw += r * damp(e.besar ? 1.4 : 3.4, dt); e.bank = lerp(e.bank, clamp(r * (e.besar ? 0.5 : 1.6), -0.9, 0.9), damp(2.4, dt))
  }
  private shoot(dt: number) {
    const n = this.shot, { f } = this, tail = this.foes.filter(e => e.state === 'kejar')
    if (n) {
      n.t += dt; if (!n.live) { n.pos.addScaledVector(n.vel, dt); if (n.t > (this.susul > 0 ? 0.8 : 2)) this.shot = null; return }
      n.pos.addScaledVector(f.vel, dt); const d = n.pos.distanceTo(f.pos); n.tti = d / n.close
      // kena: pesawatnya oleng dan melambat, dan yang sedang dipancing kembali ke sasarannya
      if (d < n.close * dt || n.tti < 0.04) { this.shot = null; this.next = this.susul > 0 ? 1.2 : this.tune.rest + 1.2; if (this.oleng > 1) return; this.hits++; this.oleng = this.tune.pusing; for (const e of tail) { e.state = 'datang'; e.t = 0 } this.on.hit?.(); return }
      n.pos.addScaledVector(v.subVectors(f.pos, n.pos).normalize(), n.close * dt); n.vel.copy(f.vel).addScaledVector(v, n.close); return
    }
    if (!tail.length || (this.next -= dt * (0.8 + 0.12 * tail.length)) > 0) return
    const e = tail.find(e => { const l = e.pos.distanceTo(f.pos); return l > 120 && l < 520 }); if (!e) return; if (this.susul > 0) this.susul--; else if (this.rnd() < this.tune.beruntun) this.susul = 1
    const eta = this.tune.eta, pos = e.pos.clone(); this.shot = { pos, vel: new THREE.Vector3(), close: pos.distanceTo(f.pos) / eta, tti: eta, t: 0, live: true }; this.on.fire?.()
  }
}

// --- pilot uji
export interface Habit { at: number; spread: number; shake: number; lag: number; /** detik antar keputusan memindahkan kawan; 0 = tidak pernah */ pikir: number; tanya: boolean; terbang: boolean }
export const HABITS: Record<string, Habit> = {
  rapi: { at: 0.5, spread: 0, shake: 0, lag: 0, pikir: 2, tanya: true, terbang: true }, biasa: { at: 0.55, spread: 0.45, shake: 0.15, lag: 0.12, pikir: 5, tanya: true, terbang: true }, jempol: { at: 0.6, spread: 0.85, shake: 0.28, lag: 0.25, pikir: 9, tanya: true, terbang: true }, bisu: { at: 0.6, spread: 0.85, shake: 0.28, lag: 0.25, pikir: 9, tanya: false, terbang: true },
  sendiri: { at: 0.55, spread: 0.45, shake: 0.15, lag: 0.12, pikir: 0, tanya: false, terbang: true }, komandan: { at: -1, spread: 0, shake: 0, lag: 0, pikir: 5, tanya: true, terbang: false }, diam: { at: -1, spread: 0, shake: 0, lag: 0, pikir: 0, tanya: false, terbang: false },
}
export function makePilot(a: Delta, h: Habit, seed = 1) {
  let t = 0, r = seed * 7919, id: unknown = null, when = 0, pikir = 3; const late: Input[] = [], rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, nol: Input = { x: 0, y: 0, ax: 0, ay: 0, burner: false, top: false, cockpit: false }
  return (dt: number): Input => {
    t += dt; const { f, shot } = a; if (shot?.live && shot !== id) { id = shot; when = h.at + (rnd() - 0.5) * h.spread } if (shot?.live && h.at > 0 && shot.tti < when && !a.wait) a.elak()
    if (h.tanya && a.ulangi > 0 && a.ulangi < TANYA - 3) a.bertanya()
    if (a.latih === 1) a.lanjutLatihan(); else if (a.latih === 2 && !a.beres && a.latihT > 1) a.suruh('hana')
    // bagi kawan menurut ancaman yang sebenarnya
    if (h.pikir && !a.latih && (pikir -= dt) < 0) { pikir = h.pikir; const berat = (p: Pos) => a.foes.reduce((n, e) => n + (e.ke === p && !e.besar && !e.palsu && e.state !== 'jatuh' && e.state !== 'pergi' ? 1 : 0), 0) + a.rusak[p] * 2, hu = berat('hulu'), hi = berat('hilir'), mau = hu + hi < 0.5 ? -1 : Math.round((3 * hu) / (hu + hi)), kini = a.kawan.filter(k => k.di === 'hulu').length; if (mau >= 0 && kini !== mau) { const k = a.kawan.find(k => k.di === (kini > mau ? 'hulu' : 'hilir') && !k.jalan && !(k.siapa === 'cole' && a.botol)); if (k) a.suruh(k.siapa) } }
    if (!h.terbang) return nol; let e = 0, burner = false; const k = h.shake * Math.sin(t * 2 + seed) * Math.sin(t * 0.8 + seed * 2), besar = a.foes.filter(e => e.besar && e.state !== 'jatuh' && e.state !== 'pergi').sort((x, y) => x.pos.distanceTo(f.pos) - y.pos.distanceTo(f.pos))[0]
    const ke = (x: number, z: number) => wrap(Math.atan2(-(x - f.pos.x), -(z - f.pos.z)) - f.yaw), kecil = a.foes.filter(e => !e.besar && !e.palsu && (e.state === 'kerja' || e.state === 'datang')).sort((x, y) => x.pos.distanceTo(f.pos) - y.pos.distanceTo(f.pos))[0]
    if (besar) { const [x, z] = LABUH[besar.ke][besar.labuh], d = Math.hypot(x - f.pos.x, z - f.pos.z); e = ke(x, z); if (d < (a.latih ? 480 : 170) && Math.abs(e) > 0.6) e = 0; burner = d > 1100 && Math.abs(e) < 0.4; if (besar.state === 'kerja' && a.bom.length < 1 && Math.hypot(a.bidik.x - besar.pos.x, a.bidik.z - besar.pos.z) < a.tune.ledak * (0.6 + h.shake)) a.lepas() }
    else if (a.tail) { const c = a.botol ? BOTOL : a.kawan.filter(k => !k.jalan).map(k => a.pusat(k)).sort((p, q) => Math.hypot(p.x - f.pos.x, p.z - f.pos.z) - Math.hypot(q.x - f.pos.x, q.z - f.pos.z))[0] ?? POMPA, d = Math.hypot(c.x - f.pos.x, c.z - f.pos.z); e = d < 350 ? 0.5 : ke(c.x, c.z) }
    else if (kecil) { e = ke(kecil.pos.x, kecil.pos.z); burner = kecil.pos.distanceTo(f.pos) > 1100 && Math.abs(e) < 0.4 } else { const c = a.time > UMPAN ? POMPA : a.rusak.hulu > a.rusak.hilir ? BENDUNGAN : { x: 6150, z: 6700 }, d = Math.hypot(c.x - f.pos.x, c.z - f.pos.z); e = d < 300 ? 0.4 : ke(c.x, c.z) }
    const out = { ...nol, x: clamp(-e * 2.4 + k, -1, 1), burner: burner && !shot }; late.push(out); return h.lag && late.length > h.lag / dt ? late.shift()! : h.lag ? late[0] : late.pop()!
  }
}
