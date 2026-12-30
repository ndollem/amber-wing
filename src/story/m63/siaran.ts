// Aturan misi 6.3 Suara Dunia: menjaga menara siaran sampai pesannya selesai. Tanpa radar dan tanpa kunci misil: semua dibidik dengan tangan. Tanpa DOM.
// Yang ditembak hanya rudal tanpa awak. Jet Direktorat berisi manusia: misil damar tidak pernah mengenai mereka selama mesinnya hidup, dan satu per satu mereka berhenti menembak karena siarannya.
import * as THREE from 'three'
import type { Level } from '../../difficulty'
import { Flight, clamp, damp, lerp, type Input } from '../../flight'
import { CELL, N, fbm, heightAt, smooth, type Shape } from '../../world'
import { AMBER_WING, RUDAL, SIARAN } from '../f6/angka'
import { Ancaman } from '../f6/rudal'
import { wrap } from '../m11/course'

/** puncak menara, markas di sampingnya, dan pusat danau */
export const MENARA = { x: 6144, z: 5650, y: 205, tinggi: 170 }, MARKAS_DI = { x: 6330, z: 5480, y: 215 }, DANAU = { x: 6144, z: 6750, rx: 1150, rz: 560 }
/** lembah tempat serangan datang (rad dari menara, 0 = ke +z, arah danau) */
export const LEMBAH = [0.12, 0.95, -0.85, 2.1, -2.0]
export const alpen: Shape = H => {
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = i * CELL, z = j * CELL, u = i / N, v = j / N, dx = x - MENARA.x, dz = z - MENARA.z, d = Math.hypot(dx, dz), a = Math.atan2(dx, dz), ridge = 1 - Math.abs(fbm(u, v, 13, 4, 631)) * 2.3
    const lembah = Math.max(...LEMBAH.map(l => { const q = Math.abs(Math.atan2(Math.sin(a - l), Math.cos(a - l))) * d; return 1 - smooth(260, 760, q) })), gunung = smooth(1250, 2900, d) * (230 + 420 * Math.max(0, ridge) + 120 * fbm(u, v, 5, 3, 632)) * (1 - 0.86 * lembah * smooth(700, 1500, d))
    let h = 34 + 24 * fbm(u, v, 24, 3, 633) + gunung; h = Math.max(h, MENARA.y * (1 - smooth(70, 620, d + 90 * fbm(u, v, 20, 3, 634)))); const m = Math.hypot(x - MARKAS_DI.x, z - MARKAS_DI.z); h = Math.max(h, (MARKAS_DI.y - 6) * (1 - smooth(60, 360, m)))
    const dn = Math.hypot((x - DANAU.x) / DANAU.rx, (z - DANAU.z) / DANAU.rz) + 0.18 * fbm(u, v, 12, 3, 635); h = lerp(-26, h, smooth(0.86, 1.08, dn)); H[j * N + i] = h
  }
}
export interface Rudal63 { id: number; pos: THREE.Vector3; vel: THREE.Vector3; jenis: 'rendah' | 'menukik' | 'besar' | 'latihan'; hp: number; t: number; fase: number }
export interface Jet63 { id: number; pos: THREE.Vector3; vel: THREE.Vector3; yaw: number; pitch: number; bank: number; state: 'serang' | 'kawan' | 'mati' | 'damar' | 'hilang'; t: number; ph: number; tunggu: number; dari: number }
export interface Kawan63 { who: 'cole' | 'hana' | 'zainab'; pos: THREE.Vector3; vel: THREE.Vector3; yaw: number; bank: number; tunggu: number; ke: Rudal63 | null }
export interface Peluru { pos: THREE.Vector3; vel: THREE.Vector3; t: number; belok: boolean }
export type Fase = 'latihan' | 'satu' | 'dua' | 'tiga' | 'besar' | 'tanya' | 'gagal'
export const BABAK = ['satu', 'dua', 'tiga'] as const
const v = new THREE.Vector3(), w = new THREE.Vector3(), PUNCAK = new THREE.Vector3(MENARA.x, MENARA.y + 85, MENARA.z)

export class Siaran {
  f = new Flight({ ...AMBER_WING }); phase: Fase = 'latihan'; time = 0; t = 0; hp = 5; hits = 0; checkpoint = 0; alasan: 'jatuh' | 'menara' = 'jatuh'; ancam = new Ancaman(() => RUDAL[this.level])
  menara = 100; siaran = 0; rudal: Rudal63[] = []; jets: Jet63[] = []; peluru: Peluru[] = []; reload = 0; kena = 0; tembak = 0; selamat = 0; hilang = 0; badai = -1
  kawan: Kawan63[] = (['cole', 'hana', 'zainab'] as const).map((who, i) => ({ who, pos: new THREE.Vector3(), vel: new THREE.Vector3(), yaw: 0, bank: 0, tunggu: 4 + i * 3, ke: null })); tidak: Jet63 | null = null
  private seri = 0; private next = 0; private aman = 0; private heal = 0; private awal = { menara: 100, selamat: 0, hilang: 0 }; private latih = 0; private tembakan = 0; private senggang = 0
  on: { ledak?(r: Rudal63, oleh: 'aku' | 'kawan'): void; menara?(sisa: number, besar: boolean): void; lepas?(): void; tolak?(): void; tembak?(pertama: boolean): void; lolos?(): void; salah?(w: 'early' | 'late'): void; kena?(): void; babak?(n: number): void; berhenti?(j: Jet63, n: number): void; mati?(j: Jet63): void; selamat?(j: Jet63): void; hilang?(j: Jet63): void; kilat?(): void; besar?(): void; retak?(sisa: number): void; tanya?(): void; gagal?(a: 'jatuh' | 'menara'): void; latih?(n: number): void } = {}
  constructor(public level: Level) { this.ancam.on = { tembak: () => { const p = this.tembakan++ === 0; this.on.tembak?.(p) }, lolos: () => this.on.lolos?.(), salah: s => this.on.salah?.(s), kena: () => this.sakit() }; this.reset() }
  get tune() { return SIARAN[this.level] }
  get flying() { return this.phase !== 'gagal' && this.phase !== 'tanya' }
  get babak() { return BABAK.indexOf(this.phase as 'satu') }
  get puncak() { return this.rudal.find(r => r.jenis === 'besar') ?? null }

  reset(level = this.level, from = 0) {
    this.level = level; const f = (this.f = new Flight({ ...AMBER_WING })), T = this.tune; f.pos.set(MENARA.x + 330, 270, MENARA.z + 330); f.yaw = Math.PI; this.t = this.reload = this.aman = this.heal = this.latih = this.senggang = 0; this.next = 1.5; this.rudal = []; this.peluru = []; this.jets = []; this.ancam.bersih(); this.badai = -1; this.tidak = null; this.hp = T.hp; this.checkpoint = from; this.tembakan = from ? 1 : 0
    if (!from) { this.time = this.hits = this.kena = this.tembak = 0; this.awal = { menara: 100, selamat: 0, hilang: 0 } } this.menara = this.awal.menara; this.selamat = this.awal.selamat; this.hilang = this.awal.hilang
    this.kawan.forEach((k, i) => { const a = i * 2.1; k.pos.set(MENARA.x + Math.sin(a) * 420, 330, MENARA.z + Math.cos(a) * 420); k.tunggu = 5 + i * 3; k.ke = null }); if (from) this.masuk(from - 1, true); else { this.phase = 'latihan'; this.siaran = 0 }
  }
  private masuk(n: number, ulang = false) {
    this.checkpoint = n + 1; if (!ulang) this.awal = { menara: this.menara, selamat: this.selamat, hilang: this.hilang }; this.phase = BABAK[n]; this.t = 0; this.next = n ? 2.5 : 1.5; this.siaran = [0, 0.3, 0.68][n]; this.hp = Math.min(this.tune.hp, this.hp + 1)
    if (n >= 1) { const ada = this.jets.filter(j => j.state === 'serang' || j.state === 'kawan').length; for (let i = ada; i < this.tune.jet + 1; i++) this.tambahJet(i); this.badai = n === 1 ? this.tune.lama[1] * 0.45 : -1; if (n === 2) for (const j of this.jets) if (j.state === 'serang') this.berhenti(j) } this.on.babak?.(n + 1)
  }
  private tambahJet(i: number) { const a = LEMBAH[(i * 2 + 1) % 5]; this.jets.push({ id: ++this.seri, pos: new THREE.Vector3(MENARA.x + Math.sin(a) * 1900, 330, MENARA.z + Math.cos(a) * 1900), vel: new THREE.Vector3(), yaw: a, pitch: 0, bank: 0, state: 'serang', t: 0, ph: i * 2.3 + 0.6, tunggu: 6 + i * 3, dari: 0 }) }
  private berhenti(j: Jet63) { j.state = 'kawan'; j.t = 0; this.on.berhenti?.(j, this.jets.filter(q => q.state === 'kawan').length) }
  luncur(jenis: Rudal63['jenis'], a = LEMBAH[Math.floor(Math.random() * 5)]) {
    const pos = new THREE.Vector3(), T = this.tune; if (jenis === 'latihan') { const f = this.f; pos.set(f.pos.x - Math.sin(f.yaw) * 1000, 230, f.pos.z - Math.cos(f.yaw) * 1000); const s = this.latih % 2 ? 1 : -1; pos.x += Math.cos(f.yaw) * 190 * s; pos.z -= Math.sin(f.yaw) * 190 * s }
    else if (jenis === 'menukik') pos.set(MENARA.x + Math.sin(a) * 1300, 1150, MENARA.z + Math.cos(a) * 1300); else pos.set(MENARA.x + Math.sin(a) * (jenis === 'besar' ? 2700 : 2250), jenis === 'besar' ? 330 : 120, MENARA.z + Math.cos(a) * (jenis === 'besar' ? 2700 : 2250))
    this.rudal.push({ id: ++this.seri, pos, vel: new THREE.Vector3(), jenis, hp: jenis === 'besar' ? T.besar : 1, t: 0, fase: Math.random() * 6 })
  }
  rolled() { this.ancam.rolled() }
  /** arah bidik sekarang */
  arah(out: THREE.Vector3) { const { f } = this, yaw = f.yaw - f.sx * 0.42, p = f.pitch - f.sy * 0.2; return out.set(-Math.sin(yaw) * Math.cos(p), Math.sin(p), -Math.cos(yaw) * Math.cos(p)) }
  static LAJU = 760
  lepas() { if (!this.flying || this.reload > 0) return false; this.peluru.push({ pos: this.f.pos.clone(), vel: this.arah(new THREE.Vector3()).multiplyScalar(Siaran.LAJU), t: 0, belok: false }); this.reload = 0.5; this.tembak++; this.on.lepas?.(); return true }
  /** titik yang harus dibidik supaya misil bertemu sasarannya */
  depan(pos: THREE.Vector3, vel: THREE.Vector3, out: THREE.Vector3) { const { f } = this; let t = pos.distanceTo(f.pos) / Siaran.LAJU; for (let i = 0; i < 3; i++) t = out.copy(pos).addScaledVector(vel, t).distanceTo(f.pos) / Siaran.LAJU; return out }
  lelah() { return this.jets.find(j => j.state === 'mati') ?? null }

  step(dt: number, inp: Input) {
    const { f } = this, T = this.tune; this.t += dt; if (this.flying) this.time += dt; this.aman = Math.max(0, this.aman - dt); this.reload = Math.max(0, this.reload - dt)
    if (this.phase === 'gagal') { if (this.alasan === 'jatuh') f.fall(dt); else f.step(dt, { ...inp, x: 0, y: 0 }); this.gerak(dt); return }
    f.step(dt, this.phase === 'tanya' ? { ...inp, x: 0.35, y: clamp((f.pos.y - 330) / 160, -0.4, 0.4), burner: false } : inp); if (this.hp < T.hp && (this.heal += dt) > 14) { this.hp++; this.heal = 0 }
    this.gerak(dt); if (!this.flying) return; this.terbang(dt); this.ancam.step(dt, f); if (!this.flying) return
    this.tidak = null; this.arah(w); for (const j of this.jets) if (j.state === 'serang' || j.state === 'kawan') { v.copy(j.pos).sub(f.pos); const d = v.length(); if (d < 700 && v.dot(w) / d > 0.985) this.tidak = j }
    const n = this.babak
    if (this.phase === 'latihan') { if (!this.rudal.length && (this.next -= dt) < 0) { if (this.latih >= 2) this.masuk(0); else { this.next = 1.4; this.luncur('latihan') } } }
    else if (n >= 0) { const akhir = this.t > T.lama[n]; this.siaran = Math.max(this.siaran, lerp([0, 0.3, 0.68][n], [0.3, 0.68, 0.94][n], clamp(this.t / T.lama[n], 0, 1)))
      if (!akhir && (this.next -= dt) < 0) { this.next = T.ombak[n]; const k = Math.floor(this.t / T.ombak[n]); this.luncur(n === 0 ? 'rendah' : n === 1 ? (k % 2 ? 'menukik' : 'rendah') : k % 3 === 1 ? 'menukik' : 'rendah', LEMBAH[n === 0 ? k % 2 : (k * 2 + n) % 5] + (Math.random() - 0.5) * 0.2) }
      if (this.badai > 0 && (this.badai -= dt) <= 0) { this.badai = -1; const j = this.jets.find(q => q.state === 'serang'); this.on.kilat?.(); if (j) { j.state = 'mati'; j.t = 0; j.dari = Math.max(j.pos.y, 330); this.on.mati?.(j) } }
      if (n === 1 && this.t > T.lama[1] * 0.72) { const j = this.jets.filter(q => q.state === 'serang'); if (j.length > 1) this.berhenti(j[0]) }
      if (akhir && !this.rudal.length && !this.lelah()) { if (n < 2) this.masuk(n + 1); else { this.phase = 'besar'; this.t = 0; this.luncur('besar', 0.12); this.on.besar?.() } } }
    else if (this.phase === 'besar') this.siaran = Math.min(1, 0.94 + this.t * 0.0012)
  }
  private gerak(dt: number) {
    const { f } = this, T = this.tune
    for (const k of this.kawan) { const i = this.kawan.indexOf(k); w.copy(k.pos); if (k.ke && !this.rudal.includes(k.ke)) k.ke = null; const a = this.time * 0.24 + i * 2.09; if (k.ke) v.copy(k.ke.pos).add(new THREE.Vector3(0, 24, 0)); else v.set(MENARA.x + Math.sin(a) * 470, 330 + i * 26, MENARA.z + Math.cos(a) * 470); const q = v.sub(k.pos), d = q.length() || 1; k.pos.addScaledVector(q, Math.min(1, ((k.ke ? 330 : 150) * dt) / d)); k.pos.y = Math.max(k.pos.y, Math.max(0, heightAt(k.pos.x, k.pos.z)) + 40)
      this.arahkan(k, w, dt); if (this.flying && this.phase !== 'latihan' && this.phase !== 'besar' && (k.tunggu -= dt * (this.lelah() ? 2.5 : 1)) < 0 && !k.ke) { const r = this.rudal.filter(r => r.jenis !== 'besar' && !this.kawan.some(q => q.ke === r)).sort((a, b) => a.pos.distanceTo(PUNCAK) - b.pos.distanceTo(PUNCAK))[0]; if (r && r.pos.distanceTo(PUNCAK) < 1100) { k.ke = r; k.tunggu = T.kawan * (1 - 0.18 * this.jets.filter(j => j.state === 'kawan').length) * (this.babak === 2 ? 0.7 : 1) } }
      if (k.ke && k.pos.distanceTo(k.ke.pos) < 90) { this.hancur(k.ke, 'kawan'); k.ke = null } }
    for (const j of this.jets) { j.t += dt; w.copy(j.pos)
      if (j.state === 'hilang') continue
      if (j.state === 'damar') { const y = Math.max(0, heightAt(j.pos.x, j.pos.z)) + 6; j.pos.y = Math.max(y, j.pos.y - 16 * dt); j.pos.addScaledVector(j.vel, dt * Math.exp(-j.t * 1.5)); j.pitch = lerp(j.pitch, 0, damp(1, dt)); j.bank = lerp(j.bank, 0, damp(1, dt)); continue }
      if (j.state === 'mati') { const k = clamp(j.t / T.jatuh, 0, 1), tanah = Math.max(0, heightAt(j.pos.x, j.pos.z)); j.yaw += 0.12 * dt; j.vel.set(-Math.sin(j.yaw) * 46, 0, -Math.cos(j.yaw) * 46); j.pos.addScaledVector(j.vel, dt); j.pos.y = Math.max(tanah + 3, lerp(j.dari, tanah, k ** 1.4)); j.pitch = lerp(j.pitch, -0.2 - 0.45 * k, damp(1.4, dt)); j.bank = 0.5 * Math.sin(j.t * 1.6); if (k >= 1) { j.state = 'hilang'; this.hilang++; this.on.hilang?.(j) } continue }
      // jet Direktorat mengitari menara; yang sudah berhenti ikut menjaganya
      const teman = j.state === 'kawan', a = this.time * (teman ? 0.2 : 0.27) + j.ph, r = teman ? 560 : 760; v.set(MENARA.x + Math.sin(a) * r, 340 + 40 * Math.sin(this.time * 0.4 + j.ph), MENARA.z + Math.cos(a) * r).sub(j.pos); const d = v.length() || 1; j.pos.addScaledVector(v, Math.min(1, (215 * dt) / d)); j.pos.y = Math.max(j.pos.y, Math.max(0, heightAt(j.pos.x, j.pos.z)) + 50); this.arahkan(j, w, dt)
      if (!teman && this.flying && (j.tunggu -= dt) < 0) { const eta = RUDAL[this.level].eta; if (this.time > this.senggang && !this.ancam.near && j.pos.distanceTo(f.pos) < 1500) { j.tunggu = T.jeda; this.senggang = this.time + T.jeda * 0.6; this.ancam.tembak(j.pos, f, eta + (this.tembakan ? 0 : 1.4)) } else j.tunggu = 0.7 } }
    for (const r of [...this.rudal]) { r.t += dt; const laju = r.jenis === 'latihan' ? 34 : r.jenis === 'besar' ? T.rudal * 0.62 : r.jenis === 'menukik' ? T.rudal * 0.95 : T.rudal
      if (r.jenis === 'latihan') { r.vel.set(Math.sin(this.time * 0.5) * laju, 0, -14); r.pos.addScaledVector(r.vel, dt); if (r.t > 24) this.rudal.splice(this.rudal.indexOf(r), 1); continue }
      v.copy(PUNCAK).sub(r.pos); const d = v.length(), datar = Math.hypot(v.x, v.z); if (r.jenis === 'rendah' && datar > 420) v.y = (Math.max(0, heightAt(r.pos.x + v.x / datar * 120, r.pos.z + v.z / datar * 120)) + 74 + 12 * Math.sin(r.t + r.fase) - r.pos.y) * 1.4; else if (r.jenis === 'besar' && datar > 500) v.y = (Math.max(320, heightAt(r.pos.x, r.pos.z) + 90) - r.pos.y) * 1.2; v.setLength(laju); r.vel.lerp(v, r.t < 0.1 ? 1 : damp(2.4, dt)); r.pos.addScaledVector(r.vel, dt); const tanah = Math.max(0, heightAt(r.pos.x, r.pos.z)); if (r.pos.y < tanah + 16 && d > 300) r.pos.y = tanah + 16
      if (d < 46) { this.rudal.splice(this.rudal.indexOf(r), 1); if (!this.flying) continue; this.menara = Math.max(0, this.menara - (r.jenis === 'besar' ? 100 : T.luka)); this.on.menara?.(this.menara, r.jenis === 'besar'); if (this.menara <= 0) { this.gagal('menara'); return } } }
  }
  private arahkan(o: { pos: THREE.Vector3; vel: THREE.Vector3; yaw: number; bank: number }, dulu: THREE.Vector3, dt: number) { o.vel.copy(o.pos).sub(dulu).divideScalar(dt || 1); if (o.vel.x ** 2 + o.vel.z ** 2 < 60) return; const b = wrap(Math.atan2(-o.vel.x, -o.vel.z) - o.yaw); o.yaw += b * damp(3.5, dt); o.bank = lerp(o.bank, clamp(b * 2.6, -1, 1), damp(3, dt)) }
  private terbang(dt: number) {
    for (const p of [...this.peluru]) { p.t += dt; const lama = p.pos.clone(); p.pos.addScaledVector(p.vel, dt); let habis = p.t > 2.1 || p.pos.y < Math.max(0, heightAt(p.pos.x, p.pos.z))
      const jarak = (q: THREE.Vector3) => { v.copy(p.pos).sub(lama); const l = v.lengthSq(), k = clamp(w.copy(q).sub(lama).dot(v) / l, 0, 1); return w.copy(lama).addScaledVector(v, k).distanceTo(q) }
      for (const r of this.rudal) if (jarak(r.pos) < this.tune.sulut + (r.jenis === 'besar' ? 16 : 0)) { habis = true; this.kena++; if (--r.hp > 0) this.on.retak?.(r.hp); else this.hancur(r, 'aku'); break }
      if (!habis) for (const j of this.jets) { const d = jarak(j.pos); if (j.state === 'mati' && d < this.tune.sulut + 16) { habis = true; j.state = 'damar'; j.t = 0; this.selamat++; this.on.selamat?.(j); break } if ((j.state === 'serang' || j.state === 'kawan') && d < 110 && !p.belok) { p.belok = true; p.vel.applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.6); this.on.tolak?.() } }
      if (habis) this.peluru.splice(this.peluru.indexOf(p), 1) }
  }
  private hancur(r: Rudal63, oleh: 'aku' | 'kawan') { const i = this.rudal.indexOf(r); if (i < 0) return; this.rudal.splice(i, 1); if (r.jenis === 'latihan') { this.latih++; this.on.latih?.(this.latih) } this.on.ledak?.(r, oleh); if (r.jenis === 'besar') { this.phase = 'tanya'; this.t = 0; this.siaran = 1; this.ancam.bersih(); this.on.tanya?.() } }
  private sakit() { if (this.aman || !this.flying) return; this.aman = 1.2; this.heal = 0; this.hp--; this.hits++; this.on.kena?.(); if (this.hp <= 0) this.gagal('jatuh') }
  private gagal(a: 'jatuh' | 'menara') { this.phase = 'gagal'; this.t = 0; this.alasan = a; this.ancam.bersih(); this.on.gagal?.(a) }
}

export interface Habit { shake: number; lag: number; roll: number; tinggi?: boolean; diam?: boolean; gas?: boolean; /** menekan Misil terus tanpa membidik */ asal?: boolean }
export const HABITS: Record<string, Habit> = { rapi: { shake: 0, lag: 0, roll: 1 }, biasa: { shake: 0.1, lag: 0.1, roll: 0.9 }, jempol: { shake: 0.16, lag: 0.17, roll: 0.78 }, goyah: { shake: 0.26, lag: 0.24, roll: 0.62 }, tinggi: { shake: 0.1, lag: 0.1, roll: 0.9, tinggi: true }, gas: { shake: 0, lag: 0, roll: 0, gas: true }, diam: { shake: 0, lag: 0, roll: 0, diam: true }, asal: { shake: 0, lag: 0, roll: 0.9, asal: true } }
export function makePilot(e: Siaran, h: Habit, act: { roll(): void; lepas(): void }, seed = 1) {
  let t = 0, acak = (seed * 7919) % 9973, lama: object | null = null, mau = true, jauh = 0; const rnd = () => (acak = (acak * 7621 + 1) % 32768) / 32768, late: Input[] = [], p = new THREE.Vector3(), a = new THREE.Vector3()
  return (dt: number): Input => {
    t += dt; const { f } = e, out: Input = { x: 0, y: 0, ax: 0, ay: 0, burner: false, top: false, cockpit: false }; if (h.diam) return out; if (h.gas) { out.burner = true; return out }
    const n = e.ancam.near; if (n !== lama) { lama = n; mau = rnd() < h.roll } if (n && mau && e.ancam.now && n.tti < RUDAL[e.level].early - h.lag * 0.8) act.roll(); if (h.asal) { act.lepas(); out.x = 0.3; return out }
    const g = (k: number) => h.shake * Math.sin(t * k + seed) * Math.sin(t * k * 0.4 + seed * 2), mati = e.lelah(), r = [...e.rudal].filter(q => !e.kawan.some(k => k.ke === q)).sort((x, y) => x.pos.distanceTo(PUNCAK) - y.pos.distanceTo(PUNCAK))[0]
    if (mati && (!r || r.pos.distanceTo(PUNCAK) > 700 || e.tune.jatuh - mati.t < 9)) e.depan(mati.pos, mati.vel, p); else if (r) e.depan(r.pos, r.vel, p); else p.set(MENARA.x + 420 * Math.sin(t * 0.25), 290, MENARA.z + 420 * Math.cos(t * 0.25))
    v.copy(p).sub(f.pos); const d = v.length(), err = wrap(Math.atan2(-v.x, -v.z) - f.yaw), naik = Math.atan2(v.y, Math.hypot(v.x, v.z)), aim = e.arah(a).dot(v) / d
    if (d < 240 && Math.abs(err) > 0.8) jauh = 1.5; out.x = (jauh -= dt) > 0 ? 0 : clamp(-err * 2 + g(2.1), -1, 1); out.y = clamp((f.pitch - (h.tinggi ? (560 - f.pos.y) / 200 : naik)) * 2.2 + g(1.7), -1, 1); out.burner = d > 1000 && Math.abs(err) < 0.3
    if ((r || mati) && d < 1150 && Math.acos(Math.min(1, aim)) < Math.max(0.018, (e.tune.sulut * 0.7) / d) && e.reload <= 0) act.lepas()
    late.push(out); return h.lag > 0 && late.length > h.lag / dt ? late.shift()! : h.lag ? late[0] : late.pop()!
  }
}
