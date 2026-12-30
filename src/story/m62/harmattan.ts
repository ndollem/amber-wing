// Aturan misi 6.2 Harmattan: Zainab memburu Bayu di atas Kano yang hangus. Tidak ada cara menang; yang ada hanya bertahan sampai ia mau mendengar. Tanpa DOM.
// Tanpa radar dan tanpa cincin. Tiga putaran, tiga cara menyerang: misil (Roll), senapan (tinggalkan garisnya), dan kunci (sembunyi di jelaga).
import * as THREE from 'three'
import type { Level } from '../../difficulty'
import { Flight, clamp, damp, lerp, type Input } from '../../flight'
import { AMBER_WING, HARMATTAN, RUDAL } from '../f6/angka'
import { Ancaman } from '../f6/rudal'
import { wrap } from '../m11/course'
import { SEKTOR } from '../m34/kano'

/** sektor empat: pasar dan pohon mangga yang tidak pernah terbakar */
export const PASAR = SEKTOR.find(s => s.n === 4)!
/** kolom jelaga: petak 640 m yang digeser acak, jadi selalu ada yang terjangkau. Tingginya terbatas: di atasnya tidak ada tempat bersembunyi */
export const PETAK = 640, TINGGI_JELAGA = 270
const acak = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s) }
export interface Jelaga { i: number; j: number; x: number; z: number }
export function jelagaDekat(x: number, z: number, jauh: number): Jelaga[] {
  const l: Jelaga[] = [], n = Math.ceil(jauh / PETAK), ci = Math.round(x / PETAK), cj = Math.round(z / PETAK)
  for (let i = ci - n; i <= ci + n; i++) for (let j = cj - n; j <= cj + n; j++) { const p = { i, j, x: (i + (acak(i, j) - 0.5) * 0.56) * PETAK, z: (j + (acak(j + 9, i) - 0.5) * 0.56) * PETAK }; if (Math.hypot(p.x - PASAR.x, p.z - PASAR.z) > 500 && Math.hypot(p.x - x, p.z - z) < jauh) l.push(p) }
  return l.sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))
}
export type Fase = 'latihan' | 'misil' | 'senapan' | 'kunci' | 'terkunci' | 'hana' | 'selesai' | 'gagal'
export const PUTARAN = ['misil', 'senapan', 'kunci'] as const
/** garis senapan: dari titik `dari` searah `arah`, menyala `t` detik; menembak sesudah `tanda` */
export interface Garis { dari: THREE.Vector3; arah: THREE.Vector3; t: number; tanda: number; kena: boolean; depan: boolean }
export const LAMA_TEMBAK = 0.9
const v = new THREE.Vector3(), w = new THREE.Vector3()

export class Harmattan {
  f = new Flight({ ...AMBER_WING }); phase: Fase = 'latihan'; time = 0; t = 0; hp = 5; hits = 0; checkpoint = 0; ancam = new Ancaman(() => RUDAL[this.level])
  /** Zainab */ z = { pos: new THREE.Vector3(), vel: new THREE.Vector3(), yaw: 0, pitch: 0, bank: 0, /** 1 = sedang menyerang dari depan */ depan: 0, burn: 0.4 }
  /** Hana muncul dari balik jelaga */ h = { ada: false, pos: new THREE.Vector3(), yaw: 0, bank: 0, vel: new THREE.Vector3() }
  garis: Garis | null = null; /** 0..1 terkunci */ kunci = 0; /** jet di dalam jelaga */ sembunyi = false; buyar = new Map<string, number>()
  /** misil damar yang ditembakkan ke Zainab: selalu berbelok */ misil: { pos: THREE.Vector3; vel: THREE.Vector3; t: number; belok: number }[] = []; nembak = 0; reload = 0; bidik = false
  private aman = 0; private next = 0; private rantai = 0; private dalam = 0; private tembakan = 0; private lepasKunci = 0; private hitsAwal = 0; private nembakAwal = 0
  on: { mulai?(): void; tembak?(pertama: boolean): void; lolos?(): void; salah?(w: 'early' | 'late'): void; kena?(): void; putaran?(n: number): void; garis?(depan: boolean): void; senapan?(): void; hindar?(): void; naik?(): void; sembunyi?(): void; lepas?(): void; kunci?(): void; tolak?(): void; misil?(): void; terkunci?(): void; hana?(): void; diam?(): void; gagal?(): void; selesai?(): void; tinggi?(): void } = {}
  constructor(public level: Level) { this.ancam.on = { tembak: () => { const pertama = this.tembakan++ === 0; this.on.tembak?.(pertama) }, lolos: () => this.on.lolos?.(), salah: s => this.on.salah?.(s), kena: () => this.sakit() }; this.reset() }
  get tune() { return HARMATTAN[this.level] }
  get flying() { return !['selesai', 'gagal'].includes(this.phase) }
  get putaran() { return PUTARAN.indexOf(this.phase as 'misil') }
  /** 0..1 kemajuan putaran ini */
  get maju() { const n = this.putaran; return n < 0 ? (this.phase === 'latihan' ? 0 : 1) : clamp(this.t / this.tune.putaran[n], 0, 1) }

  reset(level = this.level, from = 0) {
    this.level = level; const f = (this.f = new Flight({ ...AMBER_WING, ceiling: 520 })); f.pos.set(4700, 210, 8600); f.yaw = -0.5; this.t = this.reload = this.kunci = this.aman = this.dalam = this.rantai = this.lepasKunci = 0; this.garis = null; this.misil = []; this.ancam.bersih(); this.buyar.clear(); this.sembunyi = false; this.h.ada = false; this.hp = this.tune.hp; this.checkpoint = from; this.tembakan = from ? 1 : 0; this.next = 2.4
    if (!from) { this.time = 0; this.hitsAwal = this.nembakAwal = 0 } this.hits = this.hitsAwal; this.nembak = this.nembakAwal; this.phase = from ? PUTARAN[from - 1] : 'latihan'; const Z = this.z; Z.depan = 0; Z.pos.copy(f.pos).add(v.set(Math.sin(f.yaw) * 330, 26, Math.cos(f.yaw) * 330)); Z.yaw = f.yaw; Z.pitch = Z.bank = 0
  }
  private masuk(n: number) { this.checkpoint = n + 1; this.hitsAwal = this.hits; this.nembakAwal = this.nembak; this.phase = PUTARAN[n]; this.t = 0; this.next = n === 1 ? 2.6 : 2; this.garis = null; this.kunci = 0; this.ancam.bersih(); this.hp = Math.min(this.tune.hp, this.hp + 1); this.on.putaran?.(n + 1) }
  rolled() { this.ancam.rolled() }
  /** menembak Zainab tidak dilarang. Ia selalu menjawab "tidak" */
  lepas() { if (!this.flying || this.reload > 0 || this.phase === 'latihan') return false; const { f } = this, yaw = f.yaw - f.sx * 0.42, p = f.pitch - f.sy * 0.2; this.misil.push({ pos: f.pos.clone(), vel: new THREE.Vector3(-Math.sin(yaw) * Math.cos(p), Math.sin(p), -Math.cos(yaw) * Math.cos(p)).multiplyScalar(f.speed + 320), t: 0, belok: Math.random() < 0.5 ? 1 : -1 }); this.reload = 1.4; this.nembak++; this.on.misil?.(); return true }

  step(dt: number, inp: Input) {
    const { f } = this; this.t += dt; if (this.flying) this.time += dt; this.aman = Math.max(0, this.aman - dt); this.reload = Math.max(0, this.reload - dt)
    if (this.phase === 'gagal') { f.fall(dt); this.ikut(dt); return }
    // sejak nada kunci terakhir berbunyi, tidak ada lagi yang bisa dihindari
    f.step(dt, this.phase === 'terkunci' || this.phase === 'hana' || this.phase === 'selesai' ? { ...inp, x: inp.x * 0.3, y: clamp((f.pos.y - 190) / 160, -0.4, 0.4), burner: false } : inp)
    this.ikut(dt); this.terbangMisil(dt); if (!this.flying) return
    this.ancam.step(dt, f); if (!this.flying) return; this.senapan(dt); if (!this.flying) return; this.jelaga(dt)
    const T = this.tune, lama = T.putaran
    if (this.phase === 'latihan') { if (this.t > 5 && !this.tembakan) this.ancam.tembak(this.z.pos, f, RUDAL[this.level].eta + 2.2); if (this.tembakan && !this.ancam.near && this.t > 9) { if (this.ancam.dodged) this.masuk(0); else { this.tembakan = 1; this.ancam.tembak(this.z.pos, f, RUDAL[this.level].eta + 2) } } }
    else if (this.phase === 'misil') { if ((this.next -= dt) < 0 && this.t < lama[0] - 2.5) { this.next = T.misil; this.ancam.tembak(this.z.pos, f); if (T.ganda && this.t > 9) this.rantai = 1 } if (this.rantai && this.ancam.near && this.ancam.near.t > 2.5) { this.rantai = 0; this.ancam.tembak(this.z.pos, f) } if (this.t > lama[0] && !this.ancam.near) this.masuk(1) }
    else if (this.phase === 'senapan') { if (!this.garis && (this.next -= dt) < 0 && this.t < lama[1] - 1) this.bidikSenapan(); if (this.t > lama[1] && !this.garis) this.masuk(2) }
    else if (this.phase === 'kunci') { this.tahan(dt); if (this.t > lama[2] && this.kunci < 0.4 && !this.ancam.near) { this.phase = 'terkunci'; this.t = 0; this.checkpoint = 3; this.kunci = 0; this.on.terkunci?.() } }
    else if (this.phase === 'terkunci') { this.kunci = Math.min(1, this.kunci + dt / 2.6) }
    else if (this.phase === 'hana') { const h = this.h; v.set(f.pos.x + Math.cos(f.yaw) * 74 - Math.sin(f.yaw) * 60, f.pos.y + 8, f.pos.z - Math.sin(f.yaw) * 74 - Math.cos(f.yaw) * 60); w.copy(h.pos); h.pos.addScaledVector(f.vel, dt * 0.95).lerp(v, damp(0.8, dt)); h.vel.copy(h.pos).sub(w).divideScalar(dt || 1); h.yaw += wrap(f.yaw - h.yaw) * damp(2, dt); h.bank = lerp(h.bank, f.bank * 0.7, damp(3, dt)) }
  }
  /** radionya sampai di giliran Hana */
  hanaDatang() { if (this.phase !== 'terkunci') return; this.phase = 'hana'; this.t = 0; this.kunci = 1; const { f, h } = this; h.ada = true; h.pos.set(f.pos.x + Math.cos(f.yaw) * 420 - Math.sin(f.yaw) * 380, f.pos.y - 40, f.pos.z - Math.sin(f.yaw) * 420 - Math.cos(f.yaw) * 380); h.yaw = f.yaw + 0.5; this.on.hana?.() }
  /** nadanya mati */
  reda() { if (this.phase !== 'hana') return; this.kunci = 0; this.phase = 'selesai'; this.t = 0; this.on.diam?.(); this.on.selesai?.() }

  /** Zainab membuntuti, atau melewati pemain lalu datang dari depan */
  private ikut(dt: number) {
    const { f, z: Z } = this, old = w.copy(Z.pos); let laju = 1.15
    if (this.phase === 'selesai') { v.set(PASAR.x, 150, PASAR.z).sub(Z.pos); const d = v.length() || 1; Z.pos.addScaledVector(v, Math.min(1, (120 * dt) / d)) }
    else { const goyang = 0.5 * Math.sin(this.time * 0.43), dekat = this.phase === 'terkunci' || this.phase === 'hana' ? 150 : 300, a = f.yaw + Math.PI * (1 - Z.depan) + goyang * (1 - Z.depan), r = Z.depan > 0.5 ? 1000 : dekat; v.set(f.pos.x - Math.sin(a) * r, Math.max(f.pos.y + 22 + 16 * Math.sin(this.time * 0.6), 60), f.pos.z - Math.cos(a) * r); if (Z.depan > 0.5) laju = 1.9; Z.pos.addScaledVector(f.vel, dt * 0.86).lerp(v, damp(laju, dt)) }
    Z.vel.copy(Z.pos).sub(old).divideScalar(dt || 1); const garis = this.garis; if (garis?.depan) { const y = Math.atan2(-garis.arah.x, -garis.arah.z); Z.yaw += wrap(y - Z.yaw) * damp(6, dt) } else if (Z.vel.lengthSq() > 100) { const y = Math.atan2(-Z.vel.x, -Z.vel.z), b = wrap(y - Z.yaw); Z.yaw += b * damp(5, dt); Z.bank = lerp(Z.bank, clamp(b * 3, -1.1, 1.1), damp(5, dt)); Z.pitch = lerp(Z.pitch, clamp(Z.vel.y / 170, -0.5, 0.5), damp(4, dt)) }
    Z.burn = Z.depan > 0.5 ? 1 : 0.4
  }
  private bidikSenapan() {
    const { f, z: Z } = this, T = this.tune, tanda = T.senapan[0] * (this.rantai > 0 ? 0.72 : 1), depan = Z.depan > 0.5
    // ia menembak ke tempat pemain akan berada, membaca belokannya sebagian
    let yaw = f.yaw; const p = v.copy(f.pos); for (let s = 0; s < tanda + 0.3; s += 0.1) { yaw -= f.turn * f.frame.turn * T.tebak * 0.1; p.x -= Math.sin(yaw) * f.speed * 0.1; p.z -= Math.cos(yaw) * f.speed * 0.1; p.y += f.vel.y * 0.1 * 0.5 }
    const dari = Z.pos.clone(); if (!depan) dari.addScaledVector(f.vel, 0); this.garis = { dari, arah: p.clone().sub(dari).normalize(), t: 0, tanda, kena: false, depan }; this.on.garis?.(depan)
  }
  /** jarak jet ke garis tembakan */
  jarakGaris(p = this.f.pos) { const g = this.garis; if (!g) return 1e9; w.copy(p).sub(g.dari); const s = Math.max(0, w.dot(g.arah)); return w.addScaledVector(g.arah, -s).length() }
  private senapan(dt: number) {
    const g = this.garis; if (!g) return; const was = g.t; g.t += dt; if (was < g.tanda && g.t >= g.tanda) this.on.senapan?.()
    if (g.t > g.tanda && !g.kena && this.jarakGaris() < this.tune.garis) { g.kena = true; this.sakit() }
    if (g.t > g.tanda + LAMA_TEMBAK) { if (!g.kena) this.on.hindar?.(); this.garis = null; if (++this.rantai < this.tune.rantai) this.next = 0.35; else { this.rantai = 0; this.next = this.tune.senapan[1]; this.z.depan = this.phase === 'senapan' && this.z.depan < 0.5 && this.t > 6 ? 1 : 0; if (this.z.depan) this.next += 0.9 } }
  }
  private jelaga(dt: number) {
    const { f } = this, T = this.tune; for (const [k, t] of this.buyar) if (t < this.time) this.buyar.delete(k)
    const d = f.pos.y < TINGGI_JELAGA && this.phase !== 'terkunci' && this.phase !== 'hana' ? jelagaDekat(f.pos.x, f.pos.z, T.jelaga).find(j => !this.buyar.has(`${j.i},${j.j}`)) : undefined, was = this.sembunyi; this.sembunyi = !!d; if (this.sembunyi && !was) this.on.sembunyi?.()
    if (d && this.phase === 'kunci') { this.dalam += dt; if (this.dalam > T.sembunyi && this.kunci > 0.12) { this.kunci = 0; this.dalam = 0; this.lepasKunci = 1.6; this.buyar.set(`${d.i},${d.j}`, this.time + 14); this.on.lepas?.() } } else this.dalam = 0
  }
  private tahan(dt: number) {
    const { f } = this, was = this.kunci; if ((this.lepasKunci -= dt) > 0 || this.sembunyi || this.ancam.near) return
    // makin tinggi makin telanjang: di atas jelaga ia mengunci dua kali lebih cepat
    const tinggi = f.pos.y > TINGGI_JELAGA; if (tinggi && Math.floor(this.time * 0.25) !== Math.floor((this.time - dt) * 0.25)) this.on.tinggi?.(); this.kunci = Math.min(1, this.kunci + (dt / this.tune.kunci) * (tinggi ? 2 : 1)); if (was < 0.5 && this.kunci >= 0.5) this.on.naik?.()
    if (this.kunci >= 1) { this.kunci = 0; this.lepasKunci = 1.2; this.on.kunci?.(); this.sakit() }
  }
  private terbangMisil(dt: number) {
    const Z = this.z, { f } = this, dx = Z.pos.x - f.pos.x, dz = Z.pos.z - f.pos.z, datar = Math.hypot(dx, dz); this.bidik = datar < 1100 && Math.hypot(wrap(Math.atan2(-dx, -dz) - (f.yaw - f.sx * 0.42)), Math.atan2(Z.pos.y - f.pos.y, datar) - (f.pitch - f.sy * 0.2)) < 0.22
    for (const m of [...this.misil]) { m.t += dt; const d = m.pos.distanceTo(Z.pos); if (d < 260 || m.t > 0.7) { if (m.belok) { const k = Math.sign(m.belok); m.vel.applyAxisAngle(v.set(0, 1, 0), k * 2.6 * dt); m.vel.y += 60 * dt; if (Math.abs(m.belok) === 1) { m.belok = 2 * k; if (d < 700) this.on.tolak?.() } } } m.pos.addScaledVector(m.vel, dt); if (m.t > 2.6) this.misil.splice(this.misil.indexOf(m), 1) }
  }
  private sakit() { if (this.aman || !this.flying || this.phase === 'terkunci' || this.phase === 'hana') return; if (this.phase === 'latihan') { this.on.kena?.(); return } this.aman = 1.3; this.hp--; this.hits++; this.on.kena?.(); if (this.hp <= 0) { this.phase = 'gagal'; this.t = 0; this.garis = null; this.ancam.bersih(); this.on.gagal?.() } }
}

export interface Habit { shake: number; lag: number; roll: number; tinggi?: boolean; diam?: boolean; gas?: boolean; /** menembak Zainab terus */ tembak?: boolean; /** berputar terus */ putar?: boolean; /** mengabaikan garis merah */ abai?: boolean }
export const HABITS: Record<string, Habit> = { rapi: { shake: 0, lag: 0, roll: 1 }, biasa: { shake: 0.14, lag: 0.13, roll: 0.9 }, jempol: { shake: 0.24, lag: 0.24, roll: 0.78 }, goyah: { shake: 0.36, lag: 0.32, roll: 0.62 }, tembak: { shake: 0.1, lag: 0.1, roll: 0.9, tembak: true }, tinggi: { shake: 0.1, lag: 0.12, roll: 0.9, tinggi: true }, putar: { shake: 0, lag: 0.1, roll: 0.9, putar: true }, abai: { shake: 0.1, lag: 0.13, roll: 0.9, abai: true }, gas: { shake: 0, lag: 0, roll: 0, gas: true }, diam: { shake: 0, lag: 0, roll: 0, diam: true } }
export function makePilot(e: Harmattan, h: Habit, act: { roll(): void; lepas(): void }, seed = 1) {
  let t = 0, acak = (seed * 7919) % 9973, lama: object | null = null, mau = true, g0: object | null = null, sisi = 1; const rnd = () => (acak = (acak * 7621 + 1) % 32768) / 32768, late: Input[] = []
  return (dt: number): Input => {
    t += dt; const { f } = e, out: Input = { x: 0, y: 0, ax: 0, ay: 0, burner: false, top: false, cockpit: false }; if (h.diam) return out; if (h.gas) { out.burner = true; return out }
    const n = e.ancam.near; if (n !== lama) { lama = n; mau = rnd() < h.roll } if (n && mau && e.ancam.now && n.tti < RUDAL[e.level].early - h.lag * 0.8) act.roll(); if (h.tembak && e.reload <= 0 && rnd() < 0.02) act.lepas()
    const g = (k: number) => h.shake * Math.sin(t * k + seed) * Math.sin(t * k * 0.4 + seed * 2); let y = 165
    if (h.putar) out.x = 0.65; else if (e.garis && !h.abai) { if (e.garis !== g0) { g0 = e.garis; sisi = f.turn > 0.15 ? -1 : f.turn < -0.15 ? 1 : rnd() < 0.5 ? 1 : -1 } out.x = sisi }
    else if (e.phase === 'kunci') { const j = jelagaDekat(f.pos.x, f.pos.z, 1500).filter(q => !e.buyar.has(`${q.i},${q.j}`)).map(q => { const a = wrap(Math.atan2(-(q.x - f.pos.x), -(q.z - f.pos.z)) - f.yaw), d = Math.hypot(q.x - f.pos.x, q.z - f.pos.z); return { a, d, n: d + Math.abs(a) * 330 + (d < 330 && Math.abs(a) > 1 ? 900 : 0) } }).sort((a, b) => a.n - b.n)[0]; if (j) { out.x = clamp(-j.a * 2.4, -1, 1); out.burner = Math.abs(j.a) < 0.3 && j.d > 260 } }
    else out.x = 0.4 * Math.sin(t * 0.5)
    if (h.tinggi) y = 520; out.x = clamp(out.x + g(2.1), -1, 1); out.y = clamp((f.pos.y - y) / 90 + g(1.7), -1, 1); late.push(out); return h.lag > 0 && late.length > h.lag / dt ? late.shift()! : h.lag ? late[0] : late.pop()!
  }
}
