// Tembakan bercincin milik Penjaga, dipakai semua misi Fase 5: datang ke arah jet, dan dijawab dengan Roll saat cincinnya di pita hijau. Tanpa DOM.
import * as THREE from 'three'

export interface Jendela { early: number; late: number }
export class Cahaya {
  pos = new THREE.Vector3(); vel = new THREE.Vector3(); close = 1; tti = 9; t = 0; live = false; ada = false
  /** cahaya beruntun yang menyusul, detik sesudah yang ini */ antre: { dari: THREE.Vector3; eta: number }[] = []
  private v = new THREE.Vector3()
  hapus() { this.ada = this.live = false; this.antre = []; this.tti = 9 }
  lepas(dari: THREE.Vector3, ke: THREE.Vector3, eta: number) { this.pos.copy(dari); this.close = dari.distanceTo(ke) / eta; this.tti = eta; this.t = 0; this.live = this.ada = true }
  now(T: Jendela) { return this.live && this.tti <= T.early && this.tti >= T.late }
  /** roll dimulai: true = waktunya tepat dan cahayanya lewat */
  jawab(T: Jendela) { if (!this.now(T)) return false; this.live = false; this.t = 0; return true }
  /** geser = laju bingkai acuan (jet dan musuhnya terbang maju bersama). Hasilnya 'kena' kalau sampai tanpa dijawab */
  step(dt: number, ke: THREE.Vector3, geser: THREE.Vector3): 'kena' | null {
    if (!this.ada) return null; this.t += dt
    if (!this.live) { this.pos.addScaledVector(this.vel, dt); if (this.t > 1.5) this.ada = false; return null }
    this.pos.addScaledVector(geser, dt); const d = this.pos.distanceTo(ke); this.tti = d / this.close; this.v.copy(ke).sub(this.pos).normalize(); this.vel.copy(geser).addScaledVector(this.v, this.close)
    if (d < this.close * dt || this.tti < 0.04) { this.ada = this.live = false; this.tti = 9; return 'kena' }
    this.pos.addScaledVector(this.v, this.close * dt); return null
  }
}
