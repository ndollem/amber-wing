// Aturan bersama Fase 6, tanpa gambar: misil damar yang menyelamatkan, penguncian, dan misil manusia yang datang tanpa cincin.
import * as THREE from 'three'
import type { Level } from '../../difficulty'
import { Flight, clamp, damp, type Frame } from '../../flight'

/** Amber Wing: paling lincah dan paling cepat. Tanpa mesin damar (6.4 babak akhir) lajunya diatur lewat f.power */
export const AMBER: Frame = { cruise: 150, burner: 245, turn: 0.88, climb: 0.12, ceiling: 620, margin: 60, floor: 13, brave: 0.5 }
export const pilih = <T,>(l: Level, k: T, p: T, a: T) => (l === 'kadet' ? k : l === 'pilot' ? p : a)
const E = new THREE.Euler(0, 0, 0, 'YXZ'), v = new THREE.Vector3()
/** arah bidikan: sama dengan letak reticle di layar */
export const arahBidik = (f: Flight, ke = new THREE.Vector3()) => ke.set(0, 0, -1).applyEuler(E.set(f.pitch - f.sy * 0.2, f.yaw - f.sx * 0.42, 0))
export const depan = (yaw: number, ke = new THREE.Vector3()) => ke.set(-Math.sin(yaw), 0, -Math.cos(yaw))
export const sudutKe = (dari: THREE.Vector3, ke: THREE.Vector3) => Math.atan2(-(ke.x - dari.x), -(ke.z - dari.z))
export const beda = (a: number, b: number) => Math.atan2(Math.sin(a - b), Math.cos(a - b))

/** sesuatu yang bisa dibungkus damar */
export interface Sasaran { id: number; pos: THREE.Vector3; vel: THREE.Vector3; /** jarak misil dianggap kena (m) */ r: number }
export interface Peluru { pos: THREE.Vector3; vel: THREE.Vector3; ke: Sasaran | null; umur: number; /** jalannya sudah ditolak: berbelok sendiri */ tolak?: number }
export const JANGKAU = 980
/** misil damar. Dengan kunci: mengejar sasaran. Tanpa kunci: lurus ke bidikan, dan mekar begitu lewat cukup dekat */
export class Damar {
  isi: number; muat = 0; list: Peluru[] = []
  constructor(public maks = 4, public lama = 1.5, public laju = 470) { this.isi = maks }
  reset() { this.isi = this.maks; this.muat = 0; this.list = [] }
  tembak(f: Flight, ke: Sasaran | null, arah?: THREE.Vector3) {
    if (this.isi < 1) return null
    this.isi--; const d = arah ?? (ke ? v.copy(ke.pos).sub(f.pos).normalize() : arahBidik(f)), p: Peluru = { pos: f.pos.clone().addScaledVector(d, 8), vel: d.clone().multiplyScalar(this.laju).addScaledVector(f.vel, 0.4), ke, umur: 0 }; this.list.push(p); return p
  }
  step(dt: number, semua: Sasaran[], kena: (s: Sasaran, p: Peluru) => void) {
    if (this.isi < this.maks && (this.muat += dt) >= this.lama) { this.muat = 0; this.isi++ }
    for (const p of [...this.list]) {
      p.umur += dt; if (p.ke && !p.tolak) { const w = v.copy(p.ke.pos).addScaledVector(p.ke.vel, Math.min(0.6, p.pos.distanceTo(p.ke.pos) / this.laju)).sub(p.pos).normalize().multiplyScalar(this.laju * 1.12); p.vel.lerp(w, damp(9, dt)) }
      if (p.tolak) { const a = 2.6 * p.tolak * dt, x = p.vel.x, z = p.vel.z; p.vel.x = x * Math.cos(a) - z * Math.sin(a); p.vel.z = x * Math.sin(a) + z * Math.cos(a); p.vel.y += 60 * dt }
      const a = p.pos.clone(); p.pos.addScaledVector(p.vel, dt); const ab = p.pos.clone().sub(a), L = ab.lengthSq(); let habis = p.umur > 3.2 || p.pos.y < 0
      if (!p.tolak) for (const s of p.ke ? [p.ke] : semua) { const t = clamp(v.copy(s.pos).sub(a).dot(ab) / (L || 1), 0, 1), d = v.copy(a).addScaledVector(ab, t).distanceTo(s.pos); if (d < s.r + (p.ke ? 14 : 0)) { kena(s, p); habis = true; break } }
      if (habis) this.list.splice(this.list.indexOf(p), 1)
    }
  }
}
/** penguncian: sasaran terdekat ke bidikan, terisi selama ditahan di sekitar reticle */
export class Pengunci {
  ke: Sasaran | null = null; k = 0
  constructor(public lama = 0.55, public sudut = 0.3, public jauh = JANGKAU) {}
  step(dt: number, f: Flight, semua: Sasaran[]) {
    const d = arahBidik(f); let best: Sasaran | null = null, b = 9
    for (const s of semua) { v.copy(s.pos).sub(f.pos); const L = v.length(); if (L > this.jauh || L < 12) continue; const a = Math.acos(clamp(v.dot(d) / L, -1, 1)) - (s === this.ke ? 0.07 : 0); if (a < this.sudut && a < b) { b = a; best = s } }
    if (best !== this.ke) { this.ke = best; this.k = 0 } this.k = best ? Math.min(1, this.k + dt / this.lama) : 0
  }
  get siap() { return this.k >= 1 }
}

/** misil manusia: mengejar terus, tanpa cincin. Hanya lampu dan nada yang makin rapat. Dihindari dengan Roll (atau tikungan tajam) tepat sebelum kena, atau dikecoh Flare */
export interface MisilManusia { pos: THREE.Vector3; vel: THREE.Vector3; umur: number; tti: number; /** mengejar, lalu lewat */ lepas: number }
export class Bahaya {
  list: MisilManusia[] = []; flare = 3; flareT = 0; hindar = 0; kena = 0
  on = { lolos: () => {}, kena: () => {}, kecoh: () => {} }
  constructor(/** detik terakhir yang masih bisa dihindari */ public jendela = 0.75, public laju = 330, public belok = 1.5) {}
  reset() { this.list = []; this.flare = 3; this.flareT = 0; this.hindar = this.kena = 0 }
  luncur(dari: THREE.Vector3, ke: THREE.Vector3) { const d = ke.clone().sub(dari).normalize(); this.list.push({ pos: dari.clone(), vel: d.multiplyScalar(this.laju), umur: 0, tti: 9, lepas: 0 }) }
  get dekat() { let m: MisilManusia | null = null; for (const x of this.list) if (!x.lepas && (!m || x.tti < m.tti)) m = x; return m }
  /** saatnya menghindar */
  get kini() { const d = this.dekat; return !!d && d.tti < this.jendela }
  roll() { let n = 0; for (const m of this.list) if (!m.lepas && m.tti < this.jendela + 0.25) { m.lepas = 0.01; n++ } if (n) { this.hindar += n; this.on.lolos() } return n > 0 }
  pakaiFlare() { if (this.flare < 1 || this.flareT > 0) return false; this.flare--; this.flareT = 1.2; let n = 0; for (const m of this.list) if (!m.lepas && m.tti < 3.2) { m.lepas = 0.01; n++ } if (n) { this.hindar += n; this.on.kecoh() } return true }
  step(dt: number, f: Flight) {
    this.flareT = Math.max(0, this.flareT - dt)
    for (const m of [...this.list]) {
      m.umur += dt; const d = v.copy(f.pos).sub(m.pos), L = d.length()
      if (m.lepas) { if ((m.lepas += dt) > 1.4) this.list.splice(this.list.indexOf(m), 1); m.pos.addScaledVector(m.vel, dt); continue }
      const s = m.vel.length(), w = d.normalize().multiplyScalar(this.laju), a = m.vel.angleTo(w); if (a > 1e-3) m.vel.lerp(w, Math.min(1, (this.belok * dt) / a)); m.vel.setLength(s + (this.laju - s) * Math.min(1, dt)); m.pos.addScaledVector(m.vel, dt)
      const tutup = Math.max(60, m.vel.clone().sub(f.vel).dot(v.copy(f.pos).sub(m.pos).normalize())); m.tti = L / tutup
      // tikungan sangat tajam di saat terakhir juga meloloskan
      if (m.tti < 0.35 && Math.abs(f.turn) > 0.88) { m.lepas = 0.01; this.hindar++; this.on.lolos(); continue }
      if (L < 13) { this.list.splice(this.list.indexOf(m), 1); this.kena++; this.on.kena() } else if (m.umur > 9) this.list.splice(this.list.indexOf(m), 1)
    }
  }
}
/** terbang menuju sebuah titik: dipakai pesawat lain. Mengembalikan kemiringannya */
export interface Terbang { pos: THREE.Vector3; vel: THREE.Vector3; yaw: number; pitch: number; bank: number; laju: number }
export const terbangBaru = (x: number, y: number, z: number, yaw: number, laju: number): Terbang => ({ pos: new THREE.Vector3(x, y, z), vel: depan(yaw).multiplyScalar(laju), yaw, pitch: 0, bank: 0, laju })
export function kemudi(j: Terbang, yaw: number, y: number, dt: number, belok = 0.55) {
  const d = clamp(beda(yaw, j.yaw), -1, 1), t = clamp(d * 1.8, -1, 1) * belok; j.yaw += t * dt; j.bank += (clamp(t * 1.6, -1.1, 1.1) - j.bank) * damp(3, dt); j.pitch += (clamp((y - j.pos.y) / 160, -0.4, 0.4) - j.pitch) * damp(2, dt)
  const c = Math.cos(j.pitch) * j.laju; j.vel.set(-Math.sin(j.yaw) * c, Math.sin(j.pitch) * j.laju, -Math.cos(j.yaw) * c); j.pos.addScaledVector(j.vel, dt)
}
/** pilot uji: mengarahkan stick ke arah tertentu */
export function setir(f: Flight, arah: THREE.Vector3, inp: { x: number; y: number }, tajam = 2.6) { const yaw = Math.atan2(-arah.x, -arah.z), pitch = Math.asin(clamp(arah.y / (arah.length() || 1), -1, 1)); inp.x = clamp(-beda(yaw, f.yaw) * tajam, -1, 1); inp.y = clamp(-(pitch - f.pitch * 0.4) * 2.2, -1, 1) }
