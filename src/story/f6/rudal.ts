// Misil manusia di Fase 6: TANPA cincin. Waktunya hanya dibaca dari lampu, nada, dan asapnya. Tanpa DOM.
import * as THREE from 'three'
import type { Flight } from '../../flight'

/** detik sisa saat Roll dihitung tepat, lama misil sampai, dan tombol Roll yang menyala */
export interface Jendela { early: number; late: number; eta: number; cue: boolean }
export interface Rudal { id: number; pos: THREE.Vector3; dir: THREE.Vector3; close: number; tti: number; t: number; live: boolean }
const v = new THREE.Vector3()

export class Ancaman {
  shots: Rudal[] = []; dodged = 0; private seri = 0
  on: { tembak?(r: Rudal): void; lolos?(): void; salah?(why: 'early' | 'late'): void; kena?(r: Rudal): void } = {}
  constructor(public jendela: () => Jendela) {}
  get near() { let b: Rudal | null = null; for (const s of this.shots) if (s.live && (!b || s.tti < b.tti)) b = s; return b }
  get now() { const n = this.near, w = this.jendela(); return !!n && n.tti <= w.early && n.tti >= w.late }
  bersih() { this.shots = [] }
  tembak(dari: THREE.Vector3, f: Flight, eta = this.jendela().eta) {
    const pos = dari.clone(), d = Math.max(160, pos.distanceTo(f.pos)); if (pos.distanceTo(f.pos) < 160) pos.sub(f.pos).setLength(160).add(f.pos)
    const r: Rudal = { id: ++this.seri, pos, dir: v.copy(f.pos).sub(pos).normalize().clone(), close: d / eta, tti: eta, t: 0, live: true }; this.shots.push(r); this.on.tembak?.(r)
  }
  /** Roll baru dimulai. Hasilnya true kalau ada yang lolos */
  rolled() {
    const n = this.near, w = this.jendela(); if (!n || n.tti > 3) return false
    let ok = 0; for (const s of this.shots) if (s.live && s.tti <= w.early && s.tti >= w.late) { s.live = false; s.t = 0; ok++; this.dodged++ }
    if (ok) this.on.lolos?.(); else this.on.salah?.(n.tti > w.early ? 'early' : 'late'); return ok > 0
  }
  step(dt: number, f: Flight) {
    for (const s of this.shots) { s.t += dt
      if (!s.live) { s.pos.addScaledVector(s.dir, 280 * dt); continue }
      s.pos.addScaledVector(f.vel, dt); const d = s.pos.distanceTo(f.pos), laju = s.close * (1 - 0.25 * f.burn); s.tti = d / laju; s.dir.copy(f.pos).sub(s.pos).normalize()
      if (d < laju * dt || s.tti < 0.04) { s.live = false; s.t = 9; this.on.kena?.(s) } else s.pos.addScaledVector(s.dir, laju * dt) }
    this.shots = this.shots.filter(s => s.live || s.t < 1.3)
  }
}
