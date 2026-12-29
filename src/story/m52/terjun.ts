// Aturan front Air Terjun (5.2): pesawat pengungsi Kapten Laras bersembunyi di kabut. Pemain membersihkan jalan di depannya, menyuruhnya maju, membuat kabut baru, dan menjatuhkan sungai ke atas kapal yang menghalangi. Tanpa DOM.
import * as THREE from 'three'
import { clamp, damp, lerp, type Input } from '../../flight'
import { heightAt, smooth } from '../../world'
import { MENURUN, Tempur, pilotTempur, still, type Foe, type HabitT } from '../fase5/tempur'
import { TERJUN as ANGKA } from '../fase5/tingkat'
import { wrap } from '../m11/course'
import { ATAS, HALANG, JANGKAR, KABUT, LONG, RETAK, at, half, locate, ngarai } from './ngarai'

export { ngarai }
export const FROM = [0, 2, 3] as const, LAMA_AKHIR = 5.4, KABIN = 3
/** tinggi terbang Laras */ export const TINGGI = 58
export type Fase = 'kawal' | 'bendungan' | 'banjir' | 'pulang' | 'selesai' | 'gagal' | 'terbungkus'
const v = new THREE.Vector3()
export class Terjun extends Tempur {
  phase: Fase = 'kawal'; /** nomor kabut tempat Laras berada, atau yang ditujunya */ kabut = 0; jalan = false; /** letak Laras */ laras = 400; larasPos = new THREE.Vector3(); larasYaw = 0; larasBank = 0
  /** 0..1 pesawat Laras terbungkus */ bungkus = 0; bungkusMax = 0; /** 1 = kabutnya tebal, 0 = habis */ tebal = 1; retak = 0; /** detik sejak tebing retak pecah, -1 = belum */ tumpah = -1
  kapal = new THREE.Vector3(); kapalYaw = 0; kapalTurun = 0; sabar = 0; s = 0; lat = 0
  latih = 0; beres = 0; private dua = 0; private jatuhT = 0; private tembakBesar = 4
  on: { celah?(n: number): void; maju?(): void; sampai?(n: number): void; tipis?(): void; kabin?(n: number): void; terlihat?(): void; tumpah?(): void; besar?(): void; jangkar?(sisa: number): void; banjir?(): void; hantam?(): void; selesai?(): void; gagal?(): void; latih?(n: number): void; beres?(): void; atas?(): void } = {}
  constructor(level: Tempur['level']) { super(level); this.reset() }
  get tune() { return ANGKA[this.level] }
  get angka() { return this.tune }
  get hidup() { return this.phase === 'kawal' || this.phase === 'bendungan' }
  /** di dalam kabut yang masih tebal, musuh tidak melihatnya */ get tersembunyi() { const s = this.laras, di = KABUT.some(([a, b], i) => s > a - 20 && s < b + 20 && (i !== this.kabut || this.tebal > 0)); return di || (this.tumpah > 1.2 && s > 3650 && s < 4950) }
  /** kapal yang menjaga celah di depan */ get penjaga() { return this.foes.filter(e => e.tugas === 'bungkus' && e.state !== 'jatuh' && e.state !== 'pergi') }
  get jangkar() { return this.foes.filter(e => e.tugas === 'diam' && e.ke === 1 && e.state === 'kerja') }
  get batu() { return this.foes.find(e => e.tugas === 'diam' && e.ke === 0 && e.state === 'kerja') ?? null }
  /** Laras menunggu di ujung kabut dan bisa disuruh maju */ get bisaMaju() { return this.phase === 'kawal' && !this.jalan && this.kabut < 3 && this.latih !== 1 }
  /** jalannya aman: penjaganya habis, atau kabut baru sudah menutup celah panjang */ get aman() { return this.penjaga.length === 0 || (this.kabut === 2 && this.tumpah > 1.2) }

  reset(level = this.level, from = 0) {
    this.level = level; if (!from) { this.time = this.hits = this.dodged = this.downed = 0; this.bungkus = this.bungkusMax = 0 } else this.bungkus = Math.min(this.bungkus, 0.3); this.lupa()
    this.checkpoint = from; this.kabut = FROM[from]; this.phase = from === 2 ? 'bendungan' : 'kawal'; this.jalan = false; this.t = this.latih = this.beres = this.kapalTurun = this.sabar = this.jatuhT = 0; this.tebal = 1; this.tumpah = -1; this.tembakBesar = 5
    this.laras = KABUT[this.kabut][1] - (from ? 90 : 420); this.larasYaw = at(this.laras).yaw; this.taruhLaras(0); const s = from ? this.laras - 260 : 1180, p = at(s); this.siap(p.x, 150, p.z, p.yaw + (from ? 0 : Math.PI), { ceiling: 420 }); this.s = s; this.isiCelah()
  }
  mulaiLatihan() { this.latih = 1; this.foes = []; this.on.latih?.(1) }
  selesaiLatihan() { const n = this.latih; this.latih = this.beres = 0; if (n && !this.penjaga.length && !this.jalan && this.kabut === 0) this.isiCelah(); this.on.latih?.(0) }
  protected tuju(e: Foe, o: THREE.Vector3) { const a = e.phase + this.time * 0.4 * e.side; if (this.tersembunyi || e.ke !== this.kabut) { const c = this.tengah(this.kabut), q = at(c + e.side * 170, e.up * 60); return o.set(q.x + Math.cos(a) * 60, 118 + e.up * 22, q.z + Math.sin(a) * 60) } return o.copy(this.larasPos).add(v.set(Math.cos(a) * 46, 34 + e.up * 8, Math.sin(a) * 46)) }
  protected bolehTembak() { return !this.latih }
  protected override get jangkau() { return this.phase === 'bendungan' ? 640 : 950 }
  /** dari atas bibir ngarai, kabut menutup semua yang ada di dalamnya */ static TUTUP = 268
  protected bolehKunci(e: Foe) { if (this.f.pos.y > Terjun.TUTUP && e.pos.y < 235) return false; return !(e.tugas === 'diam' && e.ke === 0 && this.kabut !== 2) }
  /** tengah celah sesudah kabut ke-i */ tengah(i: number) { return i > 3 ? LONG : (KABUT[i][1] + KABUT[i + 1][0]) / 2 }

  /** penjaga di celah berikutnya */
  private isiCelah() {
    const n = this.kabut; if (n > 3) return; const [b, k] = this.tune.jaga[n], c = this.tengah(n), p = at(c); for (let i = 0; i < b; i++) this.spawn('bungkus', v.set(p.x + (i - b / 2) * 70, 150 + i * 14, p.z + 40 * i), n)
    for (let i = 0; i < k; i++) { const q = at(c + 500); this.spawn('kejar', v.set(q.x + i * 60, 260, q.z)) }
    if (n === 2) { const q = at(RETAK.s, RETAK.lat); this.spawn('diam', new THREE.Vector3(q.x, RETAK.y, q.z), 0, this.tune.batu, 2) }
    if (n === 3) { for (const j of JANGKAR) { const q = at(j.s, j.lat); this.spawn('diam', new THREE.Vector3(q.x, Math.max(j.y, heightAt(q.x, q.z) + 14), q.z), 1, this.tune.jangkar, 1.9) } const h = at(HALANG.s); this.kapal.set(h.x, 148, h.z); this.kapalYaw = h.yaw + Math.PI / 2; this.phase = 'bendungan'; this.checkpoint = 2; this.on.besar?.() }
    this.on.celah?.(n)
  }
  /** tombol Maju: Laras terbang ke kabut berikutnya */
  suruh() { if (!this.bisaMaju) return false; this.jalan = true; if (!this.tersembunyi || !this.aman) this.on.terlihat?.(); this.on.maju?.(); return true }

  step(dt: number, inp: Input) {
    const { f } = this; this.t += dt; if (this.hidup) this.time += dt; if (this.tumpah >= 0) this.tumpah += dt
    if (this.phase === 'terbungkus') { f.speed *= Math.exp(-5 * dt); f.pos.addScaledVector(f.vel, dt * Math.exp(-6 * this.t)); this.terbangLaras(dt); this.tempur(dt); return }
    f.power = this.heavy ? 0.8 : 1; f.step(dt, this.kemudi(inp, dt)); const q = locate(f.pos.x, f.pos.z, this.s, 60); this.s = q.s; this.lat = q.lat
    this.terbangLaras(dt); this.tempur(dt); if (this.phase === 'banjir') return this.banjir(dt); if (!this.hidup) return
    if (this.hp <= 0) { this.phase = 'terbungkus'; this.t = 0; this.cahaya.live = false; this.on.gagal?.(); return }
    if (this.latih && this.belajar(dt)) return
    // terlihat = penjaga mendekat dan membungkus
    const n = this.tersembunyi ? 0 : this.penjaga.filter(e => e.state === 'kerja' && e.t > MENURUN && e.pos.distanceTo(this.larasPos) < 190).length, k = Math.floor(this.bungkus * KABIN + 1e-6); this.bungkus = clamp(this.bungkus + (n ? n * this.tune.harm : -0.006) * dt, 0, 1); this.bungkusMax = Math.max(this.bungkusMax, this.bungkus); if (Math.floor(this.bungkus * KABIN + 1e-6) > k) this.on.kabin?.(k + 1)
    for (const e of this.penjaga) if (e.state === 'kerja' && this.tersembunyi && e.t > 0.5) e.t = 0.5
    if (this.bungkus >= 1) { this.phase = 'gagal'; this.t = 0; this.pergi(); this.on.gagal?.(); return }
    if (this.batu === null && this.kabut === 2 && this.tumpah < 0) { this.tumpah = 0; this.on.tumpah?.() }
    // kabutnya habis dan jalannya dibiarkan: bala bantuan mereka datang
    if (this.kabut < 3 && !this.jalan && this.tebal <= 0 && !this.penjaga.length && (this.jatuhT += dt) > 7) { this.jatuhT = 0; const p = at(this.tengah(this.kabut)); for (let i = 0; i < 2; i++) this.spawn('bungkus', v.set(p.x + i * 80, 260, p.z), this.kabut) }
    if (this.phase === 'bendungan') this.bendungan(dt)
  }
  /** jet tidak meninggalkan ngarai. Terbang jauh di atasnya ditekan turun oleh semburan air dan angin dari air terjun */
  private kemudi(inp: Input, dt: number): Input {
    const { f } = this; if (!this.hidup) return { ...still, x: clamp(wrap(f.yaw - at(this.s).yaw), -0.4, 0.4), y: clamp((f.pos.y - 200) / 200, -0.3, 0.3) }; let y = inp.y; const lebih = Math.max(0, f.pos.y - 330); if (f.pos.y > Terjun.TUTUP + 25 && this.once(`atas${Math.floor(this.time / 8)}`)) this.on.atas?.(); if (lebih) { y = Math.max(y, Math.min(1, lebih / 40)); f.pos.y -= Math.min(80, lebih * 1.5) * dt; } else if (Math.abs(y) < 0.08) y = clamp((f.pos.y - 150) / 190, -0.25, 0.25)
    const jauh = Math.hypot(f.pos.x - this.larasPos.x, f.pos.z - this.larasPos.z) - 1750; if (jauh > 0) f.yaw += clamp(wrap(Math.atan2(f.pos.x - this.larasPos.x, f.pos.z - this.larasPos.z) - f.yaw), -1, 1) * dt * Math.min(1.4, 0.3 + jauh / 350); return { ...inp, y, top: false }
  }
  private taruhLaras(dt: number) { const p = at(this.laras), tunggu = !this.jalan && this.phase !== 'pulang' && this.phase !== 'selesai', a = this.time * 0.42, r = tunggu ? 34 : 0; this.larasPos.set(p.x + Math.cos(a) * r, TINGGI + 4 * Math.sin(this.time * 0.6), p.z + Math.sin(a) * r); const yaw = tunggu ? -a : p.yaw; const d = wrap(yaw - this.larasYaw); this.larasYaw += dt ? d * damp(1.6, dt) : d; this.larasBank = lerp(this.larasBank, clamp(d * 1.4 + (tunggu ? 0.3 : 0), -0.5, 0.5), damp(2, dt || 1)) }
  private terbangLaras(dt: number) {
    if (this.phase === 'pulang' || this.phase === 'selesai') this.laras = Math.min(LONG - 40, this.laras + 80 * dt)
    else if (this.jalan) { const [a, b] = KABUT[this.kabut + 1], akhir = this.kabut + 1 === 3 ? b - 130 : Math.min(b - 90, a + 400); this.laras += this.tune.laju * dt; if (this.laras >= akhir) { this.jalan = false; this.kabut++; this.tebal = 1; this.on.sampai?.(this.kabut); if (this.kabut === 2) this.checkpoint = 1; for (const e of this.foes) if (e.tugas === 'bungkus' && e.ke < this.kabut && e.state !== 'jatuh') { e.state = 'pergi'; e.t = 0 } if (!this.latih) this.isiCelah() } }
    else if (this.hidup && !this.latih && this.kabut < 3) { const lama = this.tebal; this.tebal = Math.max(0, this.tebal - dt / this.tune.kabut); if (lama > 0.3 && this.tebal <= 0.3) this.on.tipis?.(); if (lama > 0 && this.tebal <= 0) this.on.terlihat?.() }
    this.taruhLaras(dt)
  }
  /** langkah 1: dekati Laras; 2: jatuhkan penjaga; 3: tekan Maju. Hasilnya true = misinya menunggu */
  private belajar(dt: number) {
    if (this.beres > 0) { if ((this.beres -= dt) <= 0) { this.beres = this.dua = 0; if (this.latih === 3) this.selesaiLatihan(); else { this.latih++; if (this.latih === 2) { const p = at(this.tengah(0) - 60); const e = this.spawn('jaga', v.set(p.x, 120, p.z)); e.pusat = e.pos.clone() } this.on.latih?.(this.latih) } } return true }
    const ok = this.latih === 1 ? (this.dua += this.f.pos.distanceTo(this.larasPos) < 330 ? dt : 0) > 1.5 : this.latih === 2 ? !this.foes.some(e => e.tugas === 'jaga' && e.state !== 'jatuh') : this.jalan; if (ok) { this.beres = this.latih === 3 ? 0.9 : 1.2; this.on.beres?.() } return true
  }

  private bendungan(dt: number) {
    const n = this.jangkar.length; this.kapal.y = 148 + 5 * Math.sin(this.time * 0.5); if (!this.cahaya.ada && (this.tembakBesar -= dt) < 0 && this.f.pos.distanceTo(this.kapal) < 900) { this.tembakBesar = this.tune.jeda + 1; this.tembakDari(this.kapal) }
    if (n < 3 && this.once(`j${n}`) && n) this.on.jangkar?.(n)
    // kalau terlalu lama, kapal besar menemukan Laras di kabutnya
    if ((this.sabar += dt) > this.tune.sabar) { if (this.once('sabar')) this.on.terlihat?.(); this.bungkus = Math.min(1, this.bungkus + 0.03 * dt); this.bungkusMax = Math.max(this.bungkusMax, this.bungkus) }
    if (!n) { this.phase = 'banjir'; this.t = 0; this.pergi(); this.cahaya.hapus(); this.on.banjir?.() }
  }
  private banjir(dt: number) {
    if (this.t > 0.9) { if (this.once('hantam')) this.on.hantam?.(); this.kapalTurun = Math.min(1, this.kapalTurun + dt / 1.9); const k = this.kapalTurun; this.kapal.y = 148 - 150 * k * k } if (this.t > 2.2 && this.once('pulang')) { this.jalan = true }
    if (this.jalan && this.t > 2.2) this.laras = Math.min(LONG, this.laras + 30 * dt); if (this.t > LAMA_AKHIR) { this.phase = 'selesai'; this.t = 0; this.on.selesai?.() }
  }
  /** di dalam gumpalan kabut mana titik ini, untuk pandangan pemain */ kabutDi(p: THREE.Vector3) { const q = locate(p.x, p.z, this.s, 10); return p.y > 150 ? 0 : Math.max(0, ...KABUT.map(([a, b], i) => smooth(a - 40, a + 90, q.s) * (1 - smooth(b - 90, b + 40, q.s)) * (i === this.kabut ? 0.35 + 0.65 * this.tebal : 1))) * smooth(half(q.s) + 60, half(q.s) - 30, Math.abs(q.lat)) }
}
export const JATUH_AIR = ATAS

export function pilotTerjun(e: Terjun, h: HabitT, act: { roll(): void; fire(): void; maju(): void }, seed = 1) {
  const p = new THREE.Vector3(); let putar = 0, sabar = 0
  const jalan = pilotTempur(e, h, act, () => {
    const { f } = e, bawah = (s: number, y = 150) => { const q = at(clamp(s, 80, LONG - 100)); return p.set(q.x, y, q.z) }
    if (h.plan === 'lupa') return bawah(e.laras + 200 + 260 * Math.sin(e.time * 0.4))
    const prio = (q: Foe) => (q.tugas === 'diam' ? (e.kabut === 3 ? -2000 : -900) : q.tugas === 'kejar' ? 700 : 0) + q.pos.distanceTo(f.pos), mau = e.aktif.filter(q => q.tugas !== 'diam' || q.ke === 1 || e.kabut === 2).sort((a, b) => prio(a) - prio(b))[0]
    if (mau && !(e.kabut === 2 && e.tumpah > 1 && mau.tugas === 'bungkus')) { p.copy(mau.pos); const dx = p.x - f.pos.x, dz = p.z - f.pos.z, d = Math.hypot(dx, dz), a = Math.abs(wrap(Math.atan2(-dx, -dz) - f.yaw)); if (putar > 0) { putar--; return p.set(f.pos.x - Math.sin(f.yaw) * 500, 230, f.pos.z - Math.cos(f.yaw) * 500) } if (d < 240 && a > 0.8) putar = 120; if (d > 300) p.y += 20; return p }
    return bawah(e.laras + 160)
  }, seed)
  return (dt: number) => { if (e.bisaMaju && e.aman && h.plan !== 'lupa' && h.plan !== 'diam' && !(e.latih && e.latih < 3) && !e.beres) { if ((sabar += dt) > 0.6 + h.lag * 4) { act.maju(); sabar = 0 } } return jalan(dt) }
}
