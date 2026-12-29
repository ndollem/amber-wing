// Aturan misi 3.6 Lumbung: menyusup di dasar ngarai, dikejar sambil tebingnya runtuh, lalu naik tegak lurus dan mematahkan tiga penopang. Tanpa DOM.
import * as THREE from 'three'
import { TUNING, type Level } from '../../difficulty'
import { ALAP, Flight, clamp, damp, lerp, type Input } from '../../flight'
import { heightAt, smooth } from '../../world'
import { wrap } from '../m11/course'
import { BATAS, BIBIR, FROM, JARUM, KEJAR, LUMBUNG_DI, PINTU, SKALA, STEP, TITIK, at, half, locate } from './ngarai'

const FRAME = { ...ALAP, cruise: 122, burner: 164, turn: 0.98, margin: 26, floor: 10, brave: 0, ceiling: 260 }, easy = (t: number) => { const k = clamp(t, 0, 1); return k * k * (3 - 2 * k) }, v = new THREE.Vector3(), v2 = new THREE.Vector3()
/** skala jet di misi ini, dan setengah lebar sayapnya yang terlihat (Walet serbu, sayap pendek) */
export const BESAR = 1.35, SAYAP = 6.7 * BESAR
/** ketinggian jelajah di ngarai */ export const JELAJAH = 56
/** kapal pengawas yang menyorot dasar ngarai (babak A): letak, jauh sapuan, laju */
export const PENGAWAS = [{ s: 1350, jauh: 52, laju: 0.55, ph: 0.4 }, { s: 2150, jauh: 58, laju: 0.62, ph: 2.2 }, { s: 2620, jauh: 50, laju: 0.5, ph: 4.4 }]
/** kejadian di babak B, berurutan di sepanjang ngarai. Tembakan dan runtuhan tidak pernah bersamaan */
export const KEJADIAN: ({ s: number; j: 'tembak' } | { s: number; j: 'batu'; lat: number } | { s: number; j: 'longsor'; sisi: 1 | -1; long: number } | { s: number; j: 'pilar'; sisi: 1 | -1 })[] = [
  { s: 3900, j: 'tembak' }, { s: 4640, j: 'batu', lat: 0 }, { s: 5080, j: 'longsor', sisi: -1, long: 200 }, { s: 5330, j: 'tembak' }, { s: 6180, j: 'pilar', sisi: 1 },
  { s: 6300, j: 'tembak' }, { s: 7230, j: 'longsor', sisi: 1, long: 180 }, { s: 7690, j: 'pilar', sisi: -1 },
]
/** pilar yang tumbang melintang: puncaknya sesudah rebah, dan lebarnya */
export const PILAR = { atas: 64, r: 15, warn: 1.7, jatuh: 0.95 }
export const BATU = { r: 13, warn: 2.7, jatuh: 1.05, dari: 215 }

/** tebing yang longsor dari satu sisi dan menutup sebagian jalur */
export class Longsor {
  t = -1; readonly rows: number
  constructor(readonly s: number, readonly sisi: 1 | -1, readonly long: number, readonly free: number) { this.rows = Math.round(long / STEP) + 1 }
  warn = 1.9
  edge(along: number) { const h = half(this.s + along); return Math.min(h - 14, this.free - (h + 6)) }
  get aman() { return (this.sisi * (this.edge(this.long / 2) - half(this.s + this.long / 2) - 6)) / 2 }
  tumbuh(along: number) { return easy((this.t - this.warn - along / 130) / 1.1) }
  bibir(along: number) { const h = half(this.s + along) + 26; return h + (this.edge(along) - h) * this.tumbuh(along) }
  tinggi(along: number, q: number) { const g = this.tumbuh(along), d = q - this.bibir(along); if (this.t < this.warn || g <= 0 || d <= 0 || along < 0 || along > this.long) return -1e9; return (112 * Math.min(1, d / 9) + 46 * Math.min(1, d / 34) + 5 * Math.sin(along * 0.13 + q * 0.09)) * easy(along / 36) * easy((this.long - along) / 36) * (0.4 + 0.6 * g) }
  get bergerak() { return this.t >= 0 && this.t < this.warn + 1.4 + this.long / 130 }
}
export interface Batu { s: number; lat: number; t: number; kena: boolean; ke: number }
export const tinggiBatu = (b: Batu) => { const u = (b.t - BATU.warn + BATU.jatuh) / BATU.jatuh; return u <= 0 ? BATU.dari : Math.max(BATU.r * 0.6, BATU.dari - (BATU.dari - b.ke) * u * u) }
export interface Pilar { s: number; sisi: 1 | -1; t: number }
/** sudut pilar: 1 = tegak, 0 = rebah melintang */
export const tegak = (p: Pilar) => { const u = clamp((p.t - PILAR.warn) / PILAR.jatuh, 0, 1); return p.t < 0 ? 1 : 1 - 0.05 * smooth(0, PILAR.warn, p.t) - 0.95 * u * u }
export interface Tembakan { pos: THREE.Vector3; vel: THREE.Vector3; close: number; tti: number; t: number; live: boolean; /** cahaya lain yang datang bersamaan: arah dari jet */ lain: THREE.Vector3[]; jumlah: number }
/** bangkai Lumbung diam lama sebelum cutscene penutup (detik sejak penopang ketiga patah) */
export const LAMA_FILM = 25.5
const BANTU = new THREE.Object3D()
export interface Puing { id: number; u: number; w: number; y: number; r: number; t: number; kena: boolean }
export interface Misil { pos: THREE.Vector3; vel: THREE.Vector3; ke: number; t: number; serang: number }

export type Fase = 'susup' | 'kejar' | 'naik' | 'turun' | 'jatuh' | 'ketahuan' | 'runtuh'
export const NYAWA = 3, LAMA_TURUN = 3.6
export class Serbu {
  f = new Flight({ ...FRAME }); phase: Fase = 'susup'; time = 0; t = 0; s = 0; lat = 0; road = 0; hp = 5; jatuh = 0; hits = 0; dodged = 0; checkpoint = 0; safe = 0
  /** 0..1 terlihat musuh di babak A */ lihat = 0; sorot = false; tinggi = false
  hold = false; tilt = 0; brake = false; slow = 0
  longsor: Longsor[] = []; batu: Batu[] = []; pilar: Pilar[] = []; shot: Tembakan | null = null
  /** pengejar yang masih di belakang */ ekor = 0
  /** celah kedua: -1 = belum, 0.. = detik sejak dinding menutup, buka = sudah diledakkan Mateo */ tutup = -1; buka = false
  /** jet miring sendiri karena tombolnya tidak ditekan */ dibantu = false; bersih = true; jarumBersih = true
  // babak C
  /** goyah = 0..3 mengikuti jumlah yang patah, pelan: kapalnya makin miring dan turun. Gambar, penanda, dan sasaran semuanya memakai pose ini */ goyah = 0; private jamC = 0
  puing: Puing[] = []; private puingT = 0; private seri = 0; mental = 0
  u = 0; w = 0; serang = 0; patah = [0, 0, 0]; patahKe: number[] = []; satu = false; kunci = 0; incar = -1; misil: Misil[] = []; reload = 0; salvo = 0; aim = new THREE.Vector3(0, 1, 0); private next = 0; private patahSerang = 0; private naik0 = 0
  lead = 0
  on: { tahap?(n: number): void; tertutup?(i: number): void; puing?(p: Puing): void; bump?(): void; crash?(n: number): void; lanjut?(): void; spot?(): void; ketahuan?(): void; kejar?(): void; tembak?(n: number): void; dodge?(): void; kena?(): void; bahaya?(j: 'batu' | 'longsor' | 'pilar', sisi: number, pertama: boolean): void; hantam?(j: 'batu' | 'pilar', s: number, lat: number): void; atas?(): void; jarum?(): void; tutup?(): void; mateo?(): void; ledak?(): void; lewat?(bersih: boolean): void; naik?(): void; lepas?(): void; retak?(i: number): void; patah?(i: number, n: number): void; turun?(): void; runtuh?(): void; out?(): void } = {}
  private told = new Set<string>(); private heal = 0; private atasT = 0; private ke = 0; private lalu = 0
  constructor(public level: Level) { this.reset() }
  get tune() { const T = TUNING[this.level]; return { ...T.sneak, ...T.lumbung, guide: T.pass.guide, guard: T.pass.guard } }
  get flying() { return this.phase === 'susup' || this.phase === 'kejar' || this.phase === 'naik' || this.phase === 'turun' }
  get ngarai() { return this.phase === 'susup' || this.phase === 'kejar' }
  get now() { const n = this.shot; return !!n?.live && n.tti <= this.tune.early && n.tti >= this.tune.late }
  get utuh() { return this.patah.filter((_, i) => !this.patahKe.includes(i)).length }
  /** runtuhan yang sedang harus dihindari */
  get bahaya() { return this.longsor.find(h => h.t >= 0 && this.s < h.s + h.long) || this.batu.find(b => b.t >= 0 && this.s < b.s + 14) || this.pilar.find(p => p.t >= 0 && this.s < p.s + 22) || null }
  get celah() { for (const c of [JARUM, PINTU]) { const d = c.s - this.s; if (d > -c.long - 30 && d < 700) return { c, d } } return null }

  /** ulang = percobaan dari titik ulang; hitungan jatuh tetap kalau nyawanya masih ada */
  reset(level = this.level, from = 0, sisa = false) {
    this.level = level; const s = FROM[from], f = (this.f = new Flight({ ...FRAME })), p = at(s); this.phase = from === 0 ? 'susup' : from < 3 ? 'kejar' : 'naik'; this.t = this.safe = this.tilt = this.slow = this.lat = this.lihat = this.heal = this.atasT = this.reload = this.kunci = this.salvo = this.lalu = 0; this.hold = this.brake = this.sorot = this.tinggi = this.dibantu = false; this.incar = -1; this.misil = []; this.shot = null; this.told.clear(); this.hp = this.tune.hp; this.s = s; this.checkpoint = from
    if (!sisa) this.jatuh = 0; if (!from && !sisa) { this.time = this.hits = this.dodged = 0; this.bersih = this.jarumBersih = true }
    if (from < 3) { this.patah = [0, 0, 0]; this.patahKe = []; this.satu = false; this.serang = 0; this.bersih = true; this.goyah = 0 } this.puing = []; this.puingT = 1.2; this.ekor = from === 0 ? 0 : from === 1 ? 6 : 2; this.tutup = -1; this.buka = from === 3
    const K = KEJADIAN, T = this.tune; this.longsor = K.flatMap(q => (q.j === 'longsor' ? [new Longsor(q.s, q.sisi, q.long, T.bebas)] : [])); this.pilar = K.flatMap(q => (q.j === 'pilar' ? [{ s: q.s, sisi: q.sisi, t: -1 }] : [])); this.batu = K.flatMap(q => (q.j === 'batu' ? T.batu.map(d => ({ s: q.s + Math.abs(d) * 0.15, lat: q.lat + d, t: -1, kena: false, ke: JELAJAH })) : []))
    for (const h of [...this.longsor, ...this.batu, ...this.pilar]) if (h.s < s) h.t = 99; this.ke = K.findIndex(q => q.s > s - 20); if (this.ke < 0) this.ke = 99
    f.slot = f.sheer = true; f.pos.set(p.x, JELAJAH, p.z); f.yaw = this.road = p.yaw; f.speed = T.cruise; this.lead = s + 130; if (from === 3) this.mulaiNaik(true)
  }
  private once(k: string) { if (this.told.has(k)) return false; this.told.add(k); return true }
  /** roll baru dimulai: menjawab cahaya yang sedang datang kalau waktunya tepat */
  rolled() { const n = this.shot; if (n?.live && this.now) { n.live = false; n.t = 0; this.dodged++; this.on.dodge?.() } }

  step(dt: number, inp: Input) {
    const { f } = this; this.t += dt; if (this.flying) this.time += dt; this.safe = Math.max(0, this.safe - dt); for (const h of [...this.longsor, ...this.batu, ...this.pilar]) if (h.t >= 0) h.t += dt; if (this.tutup >= 0) this.tutup += dt
    if (this.phase === 'jatuh') { if (this.t < 1.5) f.fall(dt); if (this.t > 2 && this.jatuh < NYAWA) { this.reset(this.level, this.checkpoint, true); this.on.lanjut?.() } return }
    if (this.phase === 'ketahuan') { f.step(dt, { ...inp, x: 0, y: 0, burner: false, top: false }); return }
    if (this.phase === 'runtuh') { if (this.lalu < 1 && this.t > LAMA_FILM) { this.lalu = 1; this.on.out?.() } return }
    if (!this.ngarai) { this.keAtas(dt, inp); return }
    const T = this.tune, celah = this.celah; let x = inp.x, y = inp.y
    // bantuan: di celah wajib miring, jet miring sendiri kalau tombolnya lupa ditahan. Bintangnya hilang
    if (celah && T.bantu && !this.hold && celah.d < 62 && celah.d > -celah.c.long) { this.dibantu = true } else if (!celah || celah.d < -celah.c.long - 10) this.dibantu = false
    const miring = this.hold || this.dibantu, want = this.brake ? 1 : inp.burner ? 0 : T.ease * this.sempit; this.slow = lerp(this.slow, want, damp(this.brake ? 6 : 2.5, dt)); this.tilt = lerp(this.tilt, miring ? 1 : 0, damp(this.dibantu ? 9 : miring ? 7 : 5, dt))
    f.frame.turn = FRAME.turn * (1 - 0.5 * this.tilt) * (1 + 0.22 * this.slow); f.frame.cruise = T.cruise * (1 - 0.4 * this.slow); if (this.slow > 0.3 && f.speed > f.frame.cruise) f.speed = lerp(f.speed, f.frame.cruise, damp(1.6, dt))
    if (T.guide) f.yaw += wrap(this.road - f.yaw) * damp(T.guide * (1 - 0.7 * Math.abs(x)), dt); if (Math.abs(y) < 0.08) y = clamp((f.pos.y - JELAJAH) / 90, -0.35, 0.35)
    f.step(dt, { ...inp, x, y, top: false })
    // di babak B tembakan dari bibir ngarai menekan jet turun: makin tinggi makin kuat
    const over = this.phase === 'kejar' ? Math.max(0, f.pos.y - BATAS) : 0; if (over > 0) { f.pos.y -= over * 2.4 * dt; f.pitch -= Math.min(0.9, over * 0.03) * dt }
    const q = locate(f.pos.x, f.pos.z, this.s, 8); this.s = q.s; this.lat = q.lat; this.road = q.yaw
    if (celah && celah.d < 150) { const pull = clamp(-this.lat, -1, 1) * T.pull * dt; f.pos.x += Math.cos(this.road) * pull; f.pos.z -= Math.sin(this.road) * pull; f.yaw += wrap(this.road - f.yaw) * damp(T.pull * 0.12, dt) }
    if (this.hp < T.hp && (this.heal += dt) > T.heal) { this.hp++; this.heal = 0 }
    this.lead += Math.max(0, this.s + 135 + 30 * Math.sin(this.time * 0.35) - this.lead) * damp(1.4, dt) + f.speed * dt * 0.97
    this.dinding(dt); if (!this.ngarai) return
    if (this.phase === 'susup') this.susup(dt); else this.kejar(dt)
    if (celah && celah.d < 480 && this.once(`celah${celah.c.s}`)) { if (celah.c === JARUM) this.on.jarum?.() }
    if (celah && celah.d < -celah.c.long - 5 && this.once(`lewat${celah.c.s}`)) { const ok = celah.c === JARUM ? this.jarumBersih : this.bersih; this.on.lewat?.(ok) } if (celah && this.dibantu) { if (celah.c === JARUM) this.jarumBersih = false; else this.bersih = false }
    if (this.phase === 'kejar' && this.s > BIBIR) this.mulaiNaik(false)
  }

  private susup(dt: number) {
    const { f } = this, T = this.tune, was = this.lihat; this.tinggi = f.pos.y > T.batas; this.sorot = PENGAWAS.some(p => { const c = this.cahaya(p); return Math.hypot(this.s - p.s, this.lat - c) < T.sinar })
    this.lihat = clamp(this.lihat + (this.sorot || this.tinggi ? dt / T.lihat : -dt / 5), 0, 1); if (was === 0 && this.lihat > 0) this.on.spot?.()
    if (this.lihat >= 1) { this.phase = 'ketahuan'; this.t = 0; this.on.ketahuan?.(); return }
    if (this.s > KEJAR) { this.phase = 'kejar'; this.t = 0; this.checkpoint = 1; this.lihat = 0; this.ekor = 6; this.on.kejar?.() }
  }
  /** letak menyamping pusat cahaya pengawas */
  cahaya(p: (typeof PENGAWAS)[number]) { return p.jauh * Math.sin(this.time * p.laju * this.tune.sapu + p.ph) }

  private kejar(dt: number) {
    const { f } = this, T = this.tune, q = KEJADIAN[this.ke]
    if (this.s > FROM[2] && this.checkpoint < 2) this.checkpoint = 2
    if (q) {
      if (q.j === 'tembak') { if (this.s > q.s && !this.bahaya && !this.shot) { this.ke++; this.tembak(1, T.eta) } }
      else { const lead = (q.j === 'batu' ? BATU.warn * (f.burn > 0.3 ? 1 : 1 - 0.2 * T.ease) : q.j === 'pilar' ? PILAR.warn + PILAR.jatuh + 0.9 : 4) * Math.max(f.speed, T.cruise * 0.85); if (q.s - this.s < lead) { this.ke++; const awal = this.once('runtuh'); if (awal) this.ekor = 2
        if (q.j === 'longsor') { this.longsor.find(h => h.s === q.s)!.t = 0; this.on.bahaya?.('longsor', q.sisi, awal) } else if (q.j === 'pilar') { this.pilar.find(h => h.s === q.s)!.t = 0; this.on.bahaya?.('pilar', q.sisi, awal) }
        else { const geser = clamp(this.lat, -26, 26) * T.incar; for (const b of this.batu) if (Math.abs(b.s - q.s) < 40) { b.t = 0; b.lat += geser; b.ke = clamp(f.pos.y, 40, 130) } this.on.bahaya?.('batu', Math.sign(this.sisiAman(q.s) - this.lat) || 1, awal) } } }
    }
    for (const b of this.batu) { const y = tinggiBatu(b), jatuh = b.t > BATU.warn - BATU.jatuh; if (jatuh && y <= BATU.r && b.t < 90 && this.once(`batu${b.s}${b.lat}`)) this.on.hantam?.('batu', b.s, b.lat); if (jatuh && !b.kena && y > BATU.r && Math.abs(b.s - this.s) < 18 && Math.abs(b.lat - this.lat) < BATU.r + SAYAP * 0.8 && Math.abs(y - f.pos.y) < 24) { b.kena = true; this.sakit(2) } }
    for (const p of this.pilar) { const a = tegak(p); if (a <= 0 && p.t < 90 && this.once(`pilar${p.s}`)) this.on.hantam?.('pilar', p.s, 0); if (p.t < 90 && a < 0.35 && Math.abs(p.s - this.s) < PILAR.r + 5 && f.pos.y < PILAR.atas + 5) { f.pos.y += 95 * dt; f.pitch = Math.max(f.pitch, 0.25); this.sakit(2) } }
    // tembakan dari bibir ngarai
    this.atasT = f.pos.y > BATAS + 12 ? this.atasT + dt : Math.max(0, this.atasT - dt * 2); if (this.atasT > 0.5 && this.atasT - dt <= 0.5) this.on.atas?.(); if (this.atasT > 2.2) { this.atasT = 0.6; this.sakit(1) }
    // dinding menutup, lalu Mateo membukanya
    if (this.tutup < 0 && PINTU.s - this.s < 750) { this.tutup = 0; this.on.tutup?.() }
    if (this.tutup >= 0 && !this.buka) { if (PINTU.s - this.s < 640 && this.once('mateo')) this.on.mateo?.(); if (PINTU.s - this.s < 430) { this.buka = true; this.tutup = 0; this.on.ledak?.() } }
    this.cahayaDatang(dt)
  }
  /** letak menyamping yang aman dari batu */
  private sisiAman(s: number) { const b = this.batu.filter(q => Math.abs(q.s - s) < 40), h = half(s) - SAYAP - 8; let best = 0, jarak = -1; for (let l = -h; l <= h; l += 3) { const d = Math.min(...b.map(q => Math.abs(q.lat - l))) - Math.abs(l - this.lat) * 0.25; if (d > jarak) { jarak = d; best = l } } return best }

  private tembak(jumlah: number, eta: number) {
    const { f } = this, naik = !this.ngarai, dari = new THREE.Vector3(), arah = () => { const a = Math.random() * 6.283; return naik ? new THREE.Vector3(Math.cos(a) * 0.9, 0.25 + Math.random() * 0.7, Math.sin(a) * 0.9).normalize() : v2.clone() }
    if (naik) dari.copy(f.pos).addScaledVector(arah(), 420); else { const p = at(this.s - 270, clamp(this.lat, -30, 30)); dari.set(p.x, f.pos.y + 24, p.z) }
    this.shot = { pos: dari, vel: new THREE.Vector3(), close: dari.distanceTo(f.pos) / eta, tti: eta, t: 0, live: true, jumlah, lain: Array.from({ length: jumlah - 1 }, arah) }; this.on.tembak?.(jumlah)
  }
  private cahayaDatang(dt: number) {
    const n = this.shot, { f } = this; if (!n) return; n.t += dt; if (!n.live) { n.pos.addScaledVector(n.vel, dt); if (n.t > 1.4) this.shot = null; return }
    n.pos.addScaledVector(f.vel, dt); const d = n.pos.distanceTo(f.pos); n.tti = d / n.close; v.copy(f.pos).sub(n.pos).normalize(); n.vel.copy(f.vel).addScaledVector(v, n.close)
    if (d < n.close * dt || n.tti < 0.04) { this.shot = null; this.on.kena?.(); this.sakit(1, true) } else n.pos.addScaledVector(v, n.close * dt)
  }

  // --- babak C
  private mulaiNaik(langsung: boolean) { const { f } = this; this.phase = 'naik'; this.t = 0; this.checkpoint = 3; this.shot = null; this.ekor = 0; this.serang++; this.patahSerang = 0; this.next = langsung ? 2.4 : 2.8; this.naik0 = f.pos.y; this.kunci = 0; this.incar = -1; const dx = f.pos.x - LUMBUNG_DI.x, dz = f.pos.z - LUMBUNG_DI.z, yw = LUMBUNG_DI.yaw; this.u = Math.cos(yw) * dx - Math.sin(yw) * dz; this.w = -Math.sin(yw) * dx - Math.cos(yw) * dz; this.on.naik?.() }
  /** letak dan kemiringan Lumbung sekarang; panjang lengkung penopangnya ikut terbawa */
  pose(o: THREE.Object3D) { const g = this.goyah, a = this.jamC; o.position.set(LUMBUNG_DI.x, LUMBUNG_DI.y - 16 * g + 4 * Math.sin(a * 0.21), LUMBUNG_DI.z); o.rotation.set(0.034 * g + 0.012 * g * Math.sin(a * 0.9), LUMBUNG_DI.yaw + Math.PI / 2, -0.03 * g, 'YXZ'); o.scale.setScalar(SKALA); o.updateMatrixWorld(true); return o }
  /** misil yang dibutuhkan satu penopang; yang terakhir satu lebih banyak */
  get kuat() { return this.tune.tahan + (this.patahKe.length === 2 ? 1 : 0) }
  /** letak lampu di lengkung penopangnya (rad dari titik terbawah). Hanya penopang terakhir yang lampunya bergerak */
  geserLampu(i: number) { return this.patahKe.length === 2 && !this.patahKe.includes(i) ? 0.8 * Math.sin(this.jamC * this.tune.lari) * Math.min(1, this.tahapT / 1.5) : 0 }
  /** 0..1 pelindungnya terbuka. Sesudah penopang pertama patah, dua yang tersisa menutup bergantian; yang terakhir membukanya lagi karena lampunya lari */
  buka1(i: number) { if (this.patahKe.length !== 1 || this.patahKe.includes(i)) return 1; const T = this.tune, P = T.buka + T.tutup, sisa = [0, 1, 2].filter(k => !this.patahKe.includes(k)), f = (this.jamC + (sisa.indexOf(i) * P) / 2) % P, m = 0.35; return f < T.buka ? Math.min(1, f / m, (T.buka - f) / m + 0.001) : 0 }
  terbuka(i: number) { return this.buka1(i) > 0.5 }
  /** titik lemah penopang ke-i di dunia, dihitung dari pose yang sama dengan gambarnya */
  titik(i: number, out: THREE.Vector3) { const [, y, z] = TITIK[i], a = -Math.PI / 2 + this.geserLampu(i); return this.pose(BANTU).localToWorld(out.set(Math.cos(a) * 268, Math.sin(a) * (-y - 14) - 4, z)) }
  /** titik itu dalam ukuran layar: ke kanan (u) dan ke bawah (w) dari pusat Lumbung */
  bidang(p: THREE.Vector3) { const dx = p.x - LUMBUNG_DI.x, dz = p.z - LUMBUNG_DI.z, yw = LUMBUNG_DI.yaw; return { u: Math.cos(yw) * dx - Math.sin(yw) * dz, w: -Math.sin(yw) * dx - Math.cos(yw) * dz } }
  /** bagian kapal yang rontok di babak terakhir: jatuh lewat, sebagian menuju jet */
  private rontok(dt: number) {
    const T = this.tune; if (this.phase === 'naik' && this.patahKe.length === 2 && this.t > 1 && (this.puingT -= dt) < 0) { this.puingT = T.puing; const k = this.seri++, arah = k % 3 === 0, a = k * 2.4, d = arah ? 0 : 70 + 45 * (k % 4), p: Puing = { id: k, u: this.u + Math.cos(a) * d, w: this.w + Math.sin(a) * d * 0.8, y: LUMBUNG_DI.y - 470, r: arah ? 17 : 13 + (k % 3) * 4, t: 0, kena: false }; if (p.y - this.f.pos.y > 260) { this.puing.push(p); this.on.puing?.(p) } }
    for (const p of this.puing) { p.t += dt; p.y -= (60 + 70 * Math.min(1, p.t)) * dt; if (!p.kena && Math.abs(p.y - this.f.pos.y) < 14 + p.r * 0.5 && Math.hypot(p.u - this.u, p.w - this.w) < p.r + 6) { p.kena = true; this.sakit(1) } } this.puing = this.puing.filter(p => p.y > 40 && p.y > this.f.pos.y - 420)
  }
  private tahapT = 0
  /** tinggi tempat jet harus berbalik */ static ATAP = LUMBUNG_DI.y - 600
  private keAtas(dt: number, inp: Input) {
    const { f } = this, T = this.tune, yw = LUMBUNG_DI.yaw, naik = this.phase === 'naik', x = inp.x, y = inp.y; f.step(dt, { ...inp, x, y, burner: false, top: false })
    const masuk = this.serang === 1 && this.checkpoint === 3 && naik ? easy(this.t / 1.9) : 1, k = naik ? masuk : this.t / LAMA_TURUN
    if (naik) { f.pitch = 1.55 * masuk; f.speed = T.naik * masuk + f.speed * (1 - masuk); f.pos.y = Math.max(f.pos.y, 0); const naikV = Math.sin(f.pitch) * T.naik; this.naik0 += naikV * dt; this.u += (f.sx * T.geser + 0) * dt; this.w += (Math.cos(f.pitch) * f.speed * (1 - masuk) + (f.sy * T.geser * 0.6 - (Math.abs(f.sy) < 0.08 ? clamp(this.w / 60, -1, 1) * 34 * masuk : 0))) * dt }
    else { const e = easy(k), a = Math.max(140, this.lalu); f.pitch = k < 0.5 ? lerp(1.55, -1.25, easy(k * 2)) : lerp(-1.25, 1.55, easy(k * 2 - 1)); this.naik0 = lerp(a, 150, e); this.u *= Math.exp(-0.7 * dt); this.w *= Math.exp(-0.7 * dt) }
    this.u = clamp(this.u, -440, 440); this.w = clamp(this.w, -300, 300); f.yaw = yw; f.turn = f.sx * 0.5; f.bank = -f.sx * 0.45 * masuk
    f.pos.set(LUMBUNG_DI.x + Math.cos(yw) * this.u - Math.sin(yw) * this.w, this.naik0, LUMBUNG_DI.z - Math.sin(yw) * this.u - Math.cos(yw) * this.w); f.vel.set(0, naik ? T.naik * masuk : -190 * Math.sin(Math.PI * k), 0)
    // arah bidik: stick menggeser bidikan ke kiri, kanan, atas, dan bawah layar
    const c = Math.cos(f.pitch), sn = Math.sin(f.pitch); v.set(-Math.sin(yw) * c, sn, -Math.cos(yw) * c); this.aim.copy(v).addScaledVector(v2.set(Math.cos(yw), 0, -Math.sin(yw)), f.sx * 0.62).addScaledVector(v2.set(-Math.sin(yw), 0, -Math.cos(yw)), f.sy * 0.42).normalize()
    if (this.hp < T.hp && (this.heal += dt) > T.heal) { this.hp++; this.heal = 0 }
    this.reload = Math.max(0, this.reload - dt); this.jamC += dt; this.tahapT += dt; this.goyah += (this.patahKe.length - this.goyah) * damp(0.9, dt); this.mental = Math.max(0, this.mental - dt); this.rontok(dt); if (!this.flying) return; this.roket(dt); if (this.phase === 'runtuh') return
    if (!naik) { this.shot = null; if (this.t > LAMA_TURUN) { this.phase = 'naik'; this.t = 0; this.serang++; this.patahSerang = 0; this.next = 1.5 } return }
    let best = -1, sudut = Math.cos(T.kerucut); if (masuk > 0.9) for (let i = 0; i < 3; i++) { if (this.patahKe.includes(i) || this.misil.filter(m => m.ke === i).length + this.patah[i] >= this.kuat || !this.terbuka(i)) continue; const d = this.titik(i, v).sub(f.pos).normalize().dot(this.aim); if (d > sudut) { sudut = d; best = i } }
    if (best !== this.incar) { this.incar = best; this.kunci = 0 } else if (best >= 0) this.kunci = Math.min(1, this.kunci + dt / T.kunci)
    this.cahayaDatang(dt); if (!this.flying) return
    if (!this.shot && (this.next -= dt) < 0 && Serbu.ATAP - this.naik0 > T.naik * (T.eta + 0.2)) { this.salvo++; this.next = T.jeda; this.tembak(this.patahKe.length === 0 ? 1 : this.patahKe.length === 1 ? 3 : 12, T.eta) }
    if (this.naik0 > Serbu.ATAP) { this.phase = 'turun'; this.t = 0; this.lalu = this.naik0; this.shot = null; this.incar = -1; this.kunci = 0; this.on.turun?.() }
  }
  lepas() { if (this.phase !== 'naik' || this.reload > 0 || this.incar < 0 || this.kunci < 1) return false; this.misil.push({ pos: this.f.pos.clone(), vel: this.aim.clone().multiplyScalar(300), ke: this.incar, t: 0, serang: this.serang }); this.reload = 0.45; this.kunci = 0; this.incar = -1; this.on.lepas?.(); return true }
  private roket(dt: number) {
    for (const m of [...this.misil]) { m.t += dt; this.titik(m.ke, v).sub(m.pos); const d = v.length(), laju = 330 + 260 * Math.min(1, m.t); v.multiplyScalar(laju / d); m.vel.lerp(v, damp(5, dt)).setLength(laju); m.pos.addScaledVector(m.vel, dt); if (d > 34 && m.t < 6) continue
      this.misil.splice(this.misil.indexOf(m), 1); if (this.patahKe.includes(m.ke)) continue; if (++this.patah[m.ke] < this.kuat) { this.on.retak?.(m.ke); continue }
      this.patahKe.push(m.ke); if (m.serang === this.serang) this.patahSerang++; this.next = Math.min(this.next, 0.25); this.tahapT = 0; if (this.patahKe.length === 1) this.jamC = this.tune.buka * 0.4; this.puingT = 0.8; if (this.patahKe.length === 2 && this.shot?.live) { this.shot.lain.push(...Array.from({ length: 12 - this.shot.jumlah }, () => { const a = Math.random() * 6.283; return new THREE.Vector3(Math.cos(a) * 0.9, 0.25 + Math.random() * 0.7, Math.sin(a) * 0.9).normalize() })); this.shot.jumlah = 12 } this.on.patah?.(m.ke, this.patahKe.length); if (this.patahKe.length < 3) this.on.tahap?.(this.patahKe.length); if (this.patahKe.length === 3) { this.satu = this.patahSerang === 3; this.phase = 'runtuh'; this.t = this.lalu = 0; this.shot = null; this.misil = []; this.on.runtuh?.(); return } }
  }

  /** 0..1 perlu melambat */
  get sempit() { const c = this.celah; return c && c.d < 420 && c.d > -40 ? 1 : this.bahaya ? 0.6 : 0 }
  private sakit(n: number, tembak = false) { this.heal = 0; if (this.safe) return; const c = this.celah; if (c && c.d < 120 && !tembak) { if (c.c === JARUM) this.jarumBersih = false; else this.bersih = false } this.safe = 1.5; this.hp -= n; this.hits++; if (this.hp <= 0) { this.phase = 'jatuh'; this.t = 0; this.jatuh++; this.shot = null; this.on.crash?.(this.jatuh) } else if (!tembak) this.on.bump?.() }
  /** tanah, timbunan longsor, atau sirip batu di celah */
  padat(x: number, z: number) { let h = heightAt(x, z); for (const b of this.longsor) if (b.t >= b.warn && Math.abs(this.s - b.s - b.long / 2) < b.long / 2 + 120) { const q = locate(x, z, this.s, 12); h = Math.max(h, b.tinggi(q.s - b.s, q.lat * b.sisi)) } return h }
  private dinding(dt: number) {
    const { f } = this, p = f.pos, T = this.tune, wing = lerp(SAYAP, 3.2, this.tilt), rx = Math.cos(f.yaw), rz = -Math.sin(f.yaw), fx = -Math.sin(f.yaw), fz = -Math.cos(f.yaw); let push = 0
    for (const c of [JARUM, PINTU]) if (Math.abs(this.s - c.s) < c.long) { const lewat = Math.abs(this.lat) + wing - T.celah / 2; if (lewat > 0) { const n = -Math.sign(this.lat) || 1, m = Math.min(lewat, 60 * dt) * n; p.x += Math.cos(this.road) * m; p.z -= Math.sin(this.road) * m; f.yaw += wrap(this.road - f.yaw) * 0.3; this.sakit(T.gap) } return }
    if (T.guard) for (const k of [-1, 1]) for (const d of [13, 20, 28]) if (this.padat(p.x + rx * d * k, p.z + rz * d * k) > p.y - 3) { const m = T.guard * (1.25 - d / 32) * dt; p.x -= rx * k * m; p.z -= rz * k * m; break }
    for (const k of [-1, 1]) if (this.padat(p.x + rx * wing * k, p.z + rz * wing * k) > p.y - 3) push -= k
    const nose = this.padat(p.x + fx * 14, p.z + fz * 14) > p.y - 2; if (!push && !nose) return
    if (nose && this.level === 'ace' && !this.safe && f.speed > 95 && this.padat(p.x + fx * 30 + rx * 9, p.z + fz * 30 + rz * 9) > p.y && this.padat(p.x + fx * 30 - rx * 9, p.z + fz * 30 - rz * 9) > p.y) { this.hp = 1; this.sakit(1); return }
    const heap = this.longsor.find(h => h.t >= 0 && Math.abs(this.s - h.s - h.long / 2) < h.long / 2 + 60); if (!push) push = heap ? -heap.sisi : this.lat > 0 ? -1 : 1
    const m = 78 * dt * push; p.x += rx * m; p.z += rz * m; f.yaw -= push * 0.9 * dt; f.speed = Math.max(Math.min(f.speed, 82), f.speed - 55 * dt); this.sakit(heap && nose ? 2 : 1)
  }
  /** jalan yang aman, untuk petunjuk dan pilot uji */
  aman(s: number): { lat: number; y: number; miring: boolean } {
    let lat = 0, y = JELAJAH; const c = this.celah, h = this.longsor.find(h => h.t >= 0 && s > h.s - 560 && s < h.s + h.long + 30), b = this.batu.find(b => b.t >= 0 && b.t < 9 && s < b.s + 20), p = this.pilar.find(p => p.t >= 0 && s < p.s + 30)
    if (h) lat = h.aman; if (b) lat = this.sisiAman(b.s); if (p) y = 100
    if (this.phase === 'susup') for (const q of PENGAWAS) if (s > q.s - 330 && s < q.s + this.tune.sinar) { const c0 = this.cahaya(q); lat = c0 > 0 ? c0 - this.tune.sinar - 24 : c0 + this.tune.sinar + 24 }
    if (c && c.d < 420) { lat = 0; y = JELAJAH } return { lat: clamp(lat, -half(s) + 20, half(s) - 20), y, miring: !!c && c.d < 90 && c.d > -c.c.long - 10 }
  }
}

export interface Habit { shake: number; lag: number; miring: boolean; roll: number; /** terbang setinggi mungkin */ tinggi?: boolean; diam?: boolean }
export const HABITS: Record<string, Habit> = { rapi: { shake: 0, lag: 0, miring: true, roll: 1 }, biasa: { shake: 0.2, lag: 0.12, miring: true, roll: 0.92 }, jempol: { shake: 0.3, lag: 0.28, miring: true, roll: 0.8 }, kikuk: { shake: 0.42, lag: 0.4, miring: true, roll: 0.62 }, tegak: { shake: 0.1, lag: 0.12, miring: false, roll: 0.9 }, tinggi: { shake: 0.1, lag: 0.12, miring: true, roll: 0.9, tinggi: true }, diam: { shake: 0, lag: 0, miring: false, roll: 0, diam: true } }
export function makePilot(e: Serbu, h: Habit, act: { roll(): void; lepas(): void }, seed = 1) {
  let t = 0, acak = seed * 7919 % 9973, lama: object | null = null, mau = true, tunggu = 0; const rnd = () => (acak = (acak * 7621 + 1) % 32768) / 32768, late: { i: Input; hold: boolean }[] = []
  return (dt: number): Input => {
    t += dt; const { f } = e, g = (k: number) => h.shake * Math.sin(t * k + seed) * Math.sin(t * k * 0.4 + seed * 2), out: Input = { x: 0, y: 0, ax: 0, ay: 0, burner: false, top: false, cockpit: false }; let hold = false; if (h.diam) return out
    if (e.shot !== lama) { lama = e.shot; mau = rnd() < h.roll } if (e.shot?.live && mau && e.now && e.shot.tti < e.tune.early - h.lag * 0.7) act.roll()
    if (e.ngarai) { const a = e.aman(e.s + 40), y = h.tinggi ? 400 : a.y, p = at(e.s + 115, a.lat); out.x = clamp(-wrap(Math.atan2(-(p.x - f.pos.x), -(p.z - f.pos.z)) - f.yaw) * (h.lag > 0.2 ? 1.5 : 2.6) + g(2.1), -1, 1); out.y = clamp((f.pos.y - y) / 40 + g(1.7), -1, 1); hold = h.miring && a.miring }
    else if (e.phase === 'naik') { let i = e.incar; if (i < 0 || e.kunci === 0) { let d0 = 1e9; for (let k = 0; k < 3; k++) if (!e.patahKe.includes(k) && (e.terbuka(k) || e.utuh === 1) && e.misil.filter(m => m.ke === k).length + e.patah[k] < e.kuat) { const d = Math.abs(e.bidang(e.titik(k, v)).u - e.u); if (d < d0) { d0 = d; i = k } } }
      if (i >= 0) { e.titik(i, v); const q = e.bidang(v), tinggi = Math.max(60, v.y - f.pos.y); out.x = clamp((q.u - e.u) / tinggi / 0.62 + g(2.1) * 0.6, -1, 1); out.y = clamp((q.w - e.w) / tinggi / 0.42 + g(1.7) * 0.5, -1, 1) }
      const b = e.puing.find(p => !p.kena && p.y > f.pos.y && p.y - f.pos.y < 330 && Math.hypot(p.u - e.u, p.w - e.w) < p.r + 22); if (b && h.roll > 0.7) out.x = b.u > e.u ? -1 : 1; if (e.kunci >= 1 && (tunggu += dt) > 0.12 + h.lag) { tunggu = 0; act.lepas() } }
    late.push({ i: out, hold }); const n = h.lag > 0 && late.length > h.lag / dt ? late.shift()! : h.lag ? late[0] : late.pop()!; e.hold = n.hold; return n.i
  }
}
