// Aturan front Tembok Besar (5.2): menjaga lima menara regu Togar, memotong akar damar yang merambat di tembok, lalu menandai kapal besar untuk ditembaki semua menara. Tanpa DOM.
import * as THREE from 'three'
import { clamp, type Input } from '../../flight'
import { heightAt } from '../../world'
import { MENURUN, Tempur, pilotTempur, still, type Foe, type HabitT } from '../fase5/tempur'
import { TEMBOK } from '../fase5/tingkat'
import { wrap } from '../m11/course'
import { AKAR, BESAR, GERBANG, LONG, MENARA, UJUNG, at, gunung, locate, punggung } from './gunung'

export { gunung }
export const FROM = ['gelombang', 'rambat', 'besar'] as const
export const LAMA_AKHIR = 5.6
/** jarak dan tinggi terbang yang dilindungi penembak menara */ export const LINDUNG = { jauh: 460, samping: 130, tinggi: 105 }
/** kapal besar: setengah panjang, dan letak tiga lubang nyalanya (di sepanjang badannya) */ export const KAPAL = { r: 150, lubang: [-82, 0, 82], tebal: 42 }
export type Fase = 'gelombang' | 'rambat' | 'besar' | 'karam' | 'selesai' | 'gagal' | 'terbungkus'
const v = new THREE.Vector3()
export class Tembok extends Tempur {
  phase: Fase = 'gelombang'; /** 0..1 bagian tiap menara yang terbungkus */ menara = MENARA.map(() => 0); /** detik menara baru saja menembak */ menembak = MENARA.map(() => 0)
  gelombang = 0; s = 0; lat = 0; rel = 0; /** letak depan damar yang merambat */ damar = UJUNG; lindung = false
  /** kapal besar: letak, arah, miring, dan lubang yang sudah ditandai */ kapal = new THREE.Vector3(); kapalYaw = 0; tanda = [false, false, false]; maju = 0; retak = 0
  latih = 0; beres = 0; private dua = 0; private jeda = 3; private aman = 0; private tembakBesar = 4
  on: { gelombang?(n: number, ke: number[]): void; menara?(i: number): void; hilang?(i: number): void; regu?(i: number): void; rambat?(): void; akar?(sisa: number): void; surut?(): void; besar?(): void; tanda?(n: number): void; karam?(): void; selesai?(): void; gagal?(): void; latih?(n: number): void; beres?(): void; atas?(): void } = {}
  constructor(level: Tempur['level']) { super(level); this.reset() }
  get tune() { return TEMBOK[this.level] }
  get angka() { return this.tune }
  get hidup() { return this.phase === 'gelombang' || this.phase === 'rambat' || this.phase === 'besar' }
  /** pernah kehilangan menara, juga sebelum mengulang dari titik ulang */ pernahHilang = false
  get hilang() { return this.menara.filter(k => k >= 1).length }
  /** menara yang sedang diserang */ diserang(i: number) { return this.aktif.some(e => e.tugas === 'bungkus' && e.ke === i) }
  get akar() { return this.foes.filter(e => e.tugas === 'diam' && e.state === 'kerja') }

  reset(level = this.level, from = 0) {
    this.level = level; if (!from) { this.time = this.hits = this.dodged = this.downed = 0; this.menara = MENARA.map(() => 0); this.pernahHilang = false } else this.menara = this.menara.map(k => (k >= 1 ? 1 : Math.min(k, 0.3))); this.lupa()
    if (this.hilang) this.pernahHilang = true
    if (this.hilang > 1 || this.menara[GERBANG] >= 1) this.menara = MENARA.map((_, i) => (i === 4 && this.menara[4] >= 1 ? 1 : 0))
    this.phase = FROM[from]; this.checkpoint = from; this.t = this.gelombang = this.maju = this.retak = this.latih = this.beres = this.aman = 0; this.jeda = 3; this.damar = from === 2 ? UJUNG + 200 : UJUNG; this.tanda = [false, false, false]; this.tembakBesar = 4
    const s = from === 0 ? 260 : from === 1 ? 2500 : 1700, p = at(s); this.siap(p.x, punggung(s) + 70, p.z, p.yaw); this.s = s; this.lat = 0; if (from === 1) this.mulaiRambat(); if (from === 2) this.mulaiBesar()
  }
  mulaiLatihan() { this.latih = 1; this.on.latih?.(1) }
  selesaiLatihan() { this.latih = 0; this.beres = 0; for (const e of this.foes) if (e.state !== 'jatuh') { e.state = 'pergi'; e.t = 0 } this.jeda = 2.5; this.on.latih?.(0) }
  protected tuju(e: Foe, o: THREE.Vector3) { const p = at(MENARA[e.ke]), a = e.phase + this.time * 0.35; return o.set(p.x + Math.cos(a) * 62, punggung(MENARA[e.ke]) + 84 + e.up * 12, p.z + Math.sin(a) * 62) }
  protected bolehTembak() { return !this.latih }

  step(dt: number, inp: Input) {
    const { f } = this; this.t += dt; if (this.hidup) this.time += dt; this.menembak = this.menembak.map(k => Math.max(0, k - dt))
    if (this.phase === 'terbungkus') { f.speed *= Math.exp(-5 * dt); f.pos.addScaledVector(f.vel, dt * Math.exp(-6 * this.t)); this.tempur(dt); return }
    f.power = this.heavy ? 0.8 : 1; f.step(dt, this.kemudi(inp, dt)); const q = locate(f.pos.x, f.pos.z, this.s, 40); this.s = q.s; this.lat = q.lat; this.rel = f.pos.y - punggung(this.s) - 8 * BESAR
    this.tempur(dt); if (this.phase === 'karam') { this.karam(dt); return } if (!this.hidup) return
    if (this.hp <= 0) { this.phase = 'terbungkus'; this.t = 0; this.cahaya.live = false; this.on.gagal?.(); return }
    this.regu(dt); if (this.latih) return this.belajar(dt)
    if (this.phase === 'gelombang') this.serbu(dt); else if (this.phase === 'rambat') this.merambat(dt); else this.besar(dt)
    this.menara.forEach((k, i) => { if (k >= 1) return; const n = this.foes.filter(e => e.tugas === 'bungkus' && e.ke === i && e.state === 'kerja' && e.t > MENURUN).length; this.menara[i] = n ? Math.min(1, k + n * this.tune.harm * dt) : Math.max(0, k - 0.008 * dt); if (this.menara[i] >= 1) this.hilangkan(i) })
  }
  private hilangkan(i: number) { this.menara[i] = 1; this.on.hilang?.(i); { let ke = -1; this.menara.forEach((k, j) => { if (k < 1 && (ke < 0 || Math.abs(j - i) < Math.abs(ke - i))) ke = j }); if (ke >= 0) for (const e of this.foes) if (e.tugas === 'bungkus' && e.ke === i && e.state === 'kerja') { e.ke = ke; e.state = 'datang'; e.t = 0 } } if (this.hilang >= 3 || i === GERBANG) this.kalah() }
  private kalah() { this.phase = 'gagal'; this.t = 0; this.pergi(); this.on.gagal?.() }
  /** jet tidak meninggalkan temboknya, dan awan salju menekannya turun: menembak dari tempat tinggi tidak bisa */
  private kemudi(inp: Input, dt: number): Input {
    const { f } = this; if (!this.hidup) return { ...still, x: clamp(wrap(f.yaw - at(this.s).yaw), -0.4, 0.4) }; let y = inp.y; const atap = this.phase === 'besar' ? 300 : 215, lebih = Math.max(0, this.rel - atap); if (lebih) { y = Math.max(y, Math.min(1, lebih / 40)); f.pos.y -= Math.min(80, lebih * 1.6) * dt; if (lebih > 22 && this.once(`atas${Math.floor(this.time / 8)}`)) this.on.atas?.() } else if (Math.abs(y) < 0.08) y = clamp((this.rel - 62) / 170, -0.3, 0.3)
    const c = at(clamp(this.s, 300, LONG - 300)), d = Math.abs(this.lat) - 900, ujung = this.s < 60 || this.s > LONG - 60; if (d > 0 || ujung) f.yaw += clamp(wrap(Math.atan2(f.pos.x - c.x, f.pos.z - c.z) - f.yaw), -1, 1) * dt * (ujung ? 1.3 : Math.min(1.3, 0.3 + d / 300)); return { ...inp, y, top: false }
  }
  /** terbang rendah di sepanjang tembok: regu di menara terdekat menembak pengejarnya */
  private regu(dt: number) {
    const m = MENARA.findIndex((q, i) => this.menara[i] < 1 && Math.abs(q - this.s) < LINDUNG.jauh); this.lindung = m >= 0 && Math.abs(this.lat) < LINDUNG.samping && this.rel < LINDUNG.tinggi
    const e = this.foes.find(e => e.tugas === 'kejar' && e.state === 'kerja' && e.pos.distanceTo(this.f.pos) < 520); if (!this.lindung || !e) { this.aman = Math.max(0, this.aman - dt * 0.5); return }
    if ((this.aman += dt) < this.tune.ganti) return; this.aman = 0; const p = at(MENARA[m]); this.menembak[m] = 0.9; this.misilKawan(e, v.set(p.x, punggung(MENARA[m]) + 34, p.z)); this.on.regu?.(m)
  }
  private belajar(dt: number) {
    if (this.beres > 0) { if ((this.beres -= dt) <= 0) { this.beres = this.dua = 0; if (this.latih === 3) this.selesaiLatihan(); else { this.latih++; const s = clamp(this.s + 620, 500, LONG - 400), p = at(s, 40); if (this.latih === 2) { const e = this.spawn('jaga', v.set(p.x, punggung(s) + 90, p.z)); e.pusat = e.pos.clone() } else { const q = at(this.s - 320); this.spawn('kejar', v.set(q.x, this.f.pos.y + 30, q.z)) } this.on.latih?.(this.latih) } } return }
    if (this.latih === 2) { const e = this.foes.find(e => e.tugas === 'jaga' && e.state === 'kerja'); if (e && e.pos.distanceTo(this.f.pos) > 900) { const s = clamp(this.s + 600, 500, LONG - 300), p = at(s, 40); e.pusat!.set(p.x, punggung(s) + 90, p.z); e.pos.copy(e.pusat!) } }
    const ok = this.latih === 1 ? (this.dua += Math.abs(this.lat) < 120 && this.rel < 110 ? dt : 0) > 2 : !this.foes.some(e => (e.tugas === 'jaga' || e.tugas === 'kejar') && e.state !== 'jatuh'); if (ok) { this.beres = 1.2; this.on.beres?.() }
  }

  private serbu(dt: number) {
    const G = this.tune.gelombang, sisa = this.aktif; if (sisa.length) return void (this.jeda = Math.min(this.jeda, 3)); if ((this.jeda -= dt) > 0) return
    if (this.gelombang >= G.length) { this.phase = 'rambat'; this.t = 0; this.checkpoint = 1; this.mulaiRambat(); return }
    const g = G[this.gelombang++]; for (const [i, b, k] of g) { const p = at(MENARA[i]); for (let n = 0; n < b + k; n++) { const a = p.yaw + Math.PI / 2 * (i % 2 ? 1 : -1) + (n - (b + k - 1) / 2) * 0.16; this.spawn(n < b ? 'bungkus' : 'kejar', v.set(p.x - Math.sin(a) * 1250, punggung(MENARA[i]) + 190 + n * 18, p.z - Math.cos(a) * 1250), i) } } this.jeda = 4; this.on.gelombang?.(this.gelombang, g.map(x => x[0]))
  }
  private mulaiRambat() { this.damar = UJUNG; for (const q of AKAR) { const p = at(q.s, q.lat); this.spawn('diam', new THREE.Vector3(p.x, heightAt(p.x, p.z) + 16, p.z), 0, this.tune.akar, 1.7) } for (let i = 0; i < (this.level === 'kadet' ? 1 : 2); i++) { const p = at(4300, i * 60); this.spawn('kejar', v.set(p.x, punggung(4300) + 150, p.z)) } this.on.rambat?.() }
  /** damar menutup tembok dari ujung timur menuju gerbang. Lajunya menurut akar yang masih hidup */
  private merambat(dt: number) {
    const n = this.akar.length; if (n) { this.damar -= ((UJUNG - MENARA[GERBANG]) / this.tune.rambat) * (0.4 + 0.2 * n) * dt; MENARA.forEach((q, i) => { if (this.menara[i] < 1 && this.damar < q) this.hilangkan(i) }) } else { if (this.once('surut')) this.on.surut?.(); this.damar += 420 * dt; if (this.damar > UJUNG + 200) { this.phase = 'besar'; this.t = 0; this.checkpoint = 2; this.mulaiBesar() } }
  }
  private mulaiBesar() { this.maju = 0; this.tanda = [false, false, false]; this.taruhKapal(); for (let i = 0; i < 2; i++) this.spawn('kejar', this.kapal.clone().add(v.set(i * 90 - 45, 60, 0))); this.on.besar?.() }
  private taruhKapal() { const p = at(MENARA[GERBANG]), k = this.maju, jauh = 1900 * (1 - k) + 150, a = p.yaw + Math.PI / 2; this.kapalYaw = a; this.kapal.set(p.x + Math.sin(a) * jauh, punggung(MENARA[GERBANG]) + 150 + 6 * Math.sin(this.time * 0.5), p.z + Math.cos(a) * jauh) }
  /** letak lubang ke-i di punggung kapal */ lubang(i: number, o: THREE.Vector3) { return o.set(this.kapal.x - Math.sin(this.kapalYaw) * KAPAL.lubang[i], this.kapal.y + KAPAL.tebal * (i === 1 ? 1 : 0.8), this.kapal.z - Math.cos(this.kapalYaw) * KAPAL.lubang[i]) }
  /** lubang terdekat yang belum ditandai dan sudah bisa dijangkau suar */
  get bisa() { if (this.phase !== 'besar') return -1; let best = -1, d = this.tune.dekat; for (let i = 0; i < 3; i++) { if (this.tanda[i]) continue; const q = this.lubang(i, v).distanceTo(this.f.pos); if (q < d) { d = q; best = i } } return best }
  /** tombol Suar */
  menandai() { const i = this.bisa; if (i < 0) return false; this.tanda[i] = true; this.retak = 1; this.menembak = this.menembak.map((_, k) => (this.menara[k] < 1 ? 1.4 : 0)); const n = this.tanda.filter(Boolean).length; this.on.tanda?.(n); if (n === 3) { this.phase = 'karam'; this.t = 0; this.pergi(); this.cahaya.hapus(); this.on.karam?.() } return true }
  private besar(dt: number) {
    this.retak = Math.max(0, this.retak - dt); this.maju += dt / this.tune.tiba; this.taruhKapal(); if (this.maju >= 1) { this.menara[GERBANG] = 1; this.on.hilang?.(GERBANG); this.kalah(); return }
    // badan kapal padat: jet tergelincir ke atasnya
    const { f } = this, dx = f.pos.x - this.kapal.x, dz = f.pos.z - this.kapal.z, d = Math.hypot(dx, dz) / KAPAL.r; if (d < 1) { const atap = this.kapal.y + KAPAL.tebal * Math.sqrt(1 - d * d) + 12; if (f.pos.y < atap && f.pos.y > this.kapal.y - KAPAL.tebal - 30) { f.pos.y = Math.min(atap, f.pos.y + 120 * dt); f.pitch = Math.max(f.pitch, 0.12) } }
    if (!this.cahaya.ada && (this.tembakBesar -= dt) < 0 && f.pos.distanceTo(this.kapal) < 1000) { this.tembakBesar = this.tune.jeda + 1.5; this.tembakDari(this.kapal) }
  }
  private karam(dt: number) { const k = this.t; this.kapal.y -= 60 * Math.min(1, k / 2.2) * k * dt; this.kapal.x += Math.sin(this.kapalYaw) * 34 * dt; this.kapal.z += Math.cos(this.kapalYaw) * 34 * dt; const g = heightAt(this.kapal.x, this.kapal.z) + 12; if (this.kapal.y < g) this.kapal.y = g; if (k > LAMA_AKHIR && this.once('selesai')) { this.phase = 'selesai'; this.t = 0; this.on.selesai?.() } }
}

export function pilotTembok(e: Tembok, h: HabitT, act: { roll(): void; fire(): void; suar(): void }, seed = 1) {
  const p = new THREE.Vector3(), rendah = (s: number) => { const q = at(clamp(s, 200, LONG - 200)); return p.set(q.x, punggung(s) + 62, q.z) }; let putar = 0, arah = 1
  const jalan = pilotTempur(e, h, act, () => {
    const { f } = e, kejar = e.aktif.filter(q => q.tugas === 'kejar'); if (e.s > LONG - 500) arah = -1; else if (e.s < 500) arah = 1
    if (e.phase === 'besar') { let best = -1, d = 1e9; for (let i = 0; i < 3; i++) if (!e.tanda[i]) { const q = e.lubang(i, v).distanceTo(f.pos); if (q < d) { d = q; best = i } } if (best >= 0) { e.lubang(best, p); p.y += 26; const dx = p.x - f.pos.x, dz = p.z - f.pos.z, a = Math.abs(wrap(Math.atan2(-dx, -dz) - f.yaw)); if (putar > 0) { putar--; return p.set(f.pos.x - Math.sin(f.yaw) * 500, p.y + 10, f.pos.z - Math.cos(f.yaw) * 500) } if (Math.hypot(dx, dz) < 260 && a > 0.9) putar = 150; return p } }
    if (h.plan === 'lupa') return rendah(e.s + arah * 400)
    const mau = e.aktif.filter(q => q.tugas !== 'kejar').sort((a, b) => a.pos.distanceTo(f.pos) - b.pos.distanceTo(f.pos))[0]; if (mau) { p.copy(mau.pos); const dx = p.x - f.pos.x, dz = p.z - f.pos.z, d = Math.hypot(dx, dz), a = Math.abs(wrap(Math.atan2(-dx, -dz) - f.yaw)); if (putar > 0) { putar--; return p.set(f.pos.x - Math.sin(f.yaw) * 500, punggung(e.s) + 90, f.pos.z - Math.cos(f.yaw) * 500) } if (d < 230 && a > 0.8) putar = 130; return p }
    return kejar.length ? rendah(e.s + arah * 420) : rendah(e.s + (e.s > 3000 ? -500 : 500))
  }, seed)
  return (dt: number) => { if (e.bisa >= 0 && h.shoot && !(seed % 3 === 2 && h.lag > 0.2 && Math.random() < 0.96)) act.suar(); return jalan(dt) }
}
