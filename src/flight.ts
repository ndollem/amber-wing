// Model terbang arcade: jet selalu maju, mengejar stick/reticle, dan otomatis menanjak menghindari tanah.
import * as THREE from 'three'
import { benturan } from './bangunan/padat'
import { heightAt } from './world'

export const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
/** faktor lerp yang tidak bergantung pada fps */
export const damp = (rate: number, dt: number) => 1 - Math.exp(-rate * dt)

/** x,y = stick -1..1 (chase). ax,ay = letak pointer bidik di layar kamera atas, satuan setengah tinggi layar. */
export interface Input { x: number; y: number; ax: number; ay: number; burner: boolean; /** kamera atas */ top: boolean; /** kamera kokpit */ cockpit: boolean }

/** angka rasa satu rangka pesawat */
export interface Frame {
  /** m/detik */ cruise: number; burner: number
  /** laju belok penuh, rad/detik */ turn: number
  /** kecepatan yang hilang saat menanjak (dan didapat saat menukik), 0 = tidak ada */ climb: number
  /** batas atas, jarak aman yang dijaga otomatis, dan jarak terdekat ke permukaan (m) */ ceiling: number; margin: number; floor: number
  /** selama stick ditekan turun penuh, tanjakan otomatis untuk medan jauh ditunda sampai lereng yang dibutuhkan securam ini. 0 = selalu menanjak sejak jauh */ brave: number
}
/** tempur ringan */
export const ALAP: Frame = { cruise: 130, burner: 205, turn: 0.72, climb: 0, ceiling: 620, margin: 95, floor: 40, brave: 0 }
/** Alap di mode bebas: selama stick ditekan turun boleh terbang serendah atap, jadi bangunan bisa tertabrak */
export const BEBAS: Frame = { ...ALAP, margin: 45, floor: 16, brave: 0.5 }
/** latih: lambat, tetapi menikung jauh lebih tajam dan berani terbang rendah */
export const PIPIT: Frame = { cruise: 112, burner: 166, turn: 0.98, climb: 0.55, ceiling: 330, margin: 46, floor: 13, brave: 0.5 }

const ROLL_TIME = 0.9
/** jeda antar roll sejak roll dimulai, supaya tidak bisa di-spam untuk menebak waktu */
export const ROLL_WAIT = 2

/** kemiringan minimum untuk melewati medan di depan dengan jarak aman */
export function terrainSlope(p: THREE.Vector3, fx: number, fz: number, margin = ALAP.margin, ignore = 0) {
  let need = -1
  for (let d = 60; d <= 1100; d += 65) {
    const n = Math.max(heightAt(p.x + fx * d, p.z + fz * d) + margin - p.y, margin - p.y) / d
    if (d < 190 || n > ignore || !ignore) need = Math.max(need, n) // medan dekat selalu dihindari
  }
  return need
}

export class Flight {
  pos = new THREE.Vector3(2600, 280, 9000); vel = new THREE.Vector3()
  yaw = 0.4; pitch = 0; bank = 0
  speed: number; burn = 0; turn = 0
  /** stick yang sudah dihaluskan; menentukan posisi reticle */
  sx = 0; sy = 0
  ax = 0; ay = 0
  private rollT = 1; private rollDir = 1
  /** sisa jeda sebelum bisa roll lagi */
  rollWait = 0
  /** otomatis menanjak menghindari medan */
  auto = false
  /** true = terbang di celah: tebing di depan tidak membuat jet menanjak, cukup menjaga jarak dari dasar */
  slot = false
  /** true = dinding diurus misinya sendiri: menyentuh batu tidak mengangkat jet ke atasnya, hanya permukaan laut yang membatasi */
  sheer = false
  /** pengali kecepatan, misalnya mesin sedang batuk */
  power = 1
  /** baru saja membentur bangunan (hanya di langkah itu), arah menjauhnya */
  knocked: { nx: number; ny: number; nz: number } | null = null
  private knockT = 0
  constructor(public frame: Frame = ALAP) { this.speed = frame.cruise }

  /** true kalau roll benar-benar dimulai */
  roll() {
    if (this.rollWait > 0) return false
    this.rollT = 0; this.rollWait = ROLL_WAIT; this.rollDir = Math.abs(this.sx) > 0.15 ? -Math.sign(this.sx) : -this.rollDir
    return true
  }
  /** jatuh tak terkendali */
  fall(dt: number) {
    this.burn = lerp(this.burn, 0, damp(4, dt)); this.bank += 4.5 * dt; this.pitch = lerp(this.pitch, -0.95, damp(0.9, dt))
    const c = Math.cos(this.pitch) * this.speed * dt
    this.pos.x -= Math.sin(this.yaw) * c; this.pos.z -= Math.cos(this.yaw) * c
    this.pos.y = Math.max(this.pos.y + Math.sin(this.pitch) * this.speed * 1.2 * dt, Math.max(0, heightAt(this.pos.x, this.pos.z)) + 3)
  }
  recover() {
    this.pitch = this.bank = this.turn = this.rollWait = 0; this.rollT = 1; this.speed = this.frame.cruise
    this.pos.y = Math.max(280, heightAt(this.pos.x, this.pos.z) + 170)
  }
  /** sudut barrel roll, terpisah dari bank supaya kamera tidak ikut berputar */
  get spin() { const t = this.rollT; return this.rollDir * Math.PI * 2 * t * t * (3 - 2 * t) }

  /** Membentur bangunan: jet terdorong keluar, hidungnya dibelokkan menyusuri dinding, dan melambat. Tidak pernah tembus dan tidak pernah tersangkut */
  private bump(dt: number) {
    this.knocked = null; this.knockT = Math.max(0, this.knockT - dt)
    const p = this.pos, b = benturan(p.x, p.y, p.z); if (!b) return
    // bangunan bisa berimpit: keluar dari satu bisa masuk ke sebelahnya. Kalau tetap terjepit, keluar lewat atas
    for (let i = 0, o: typeof b | null = b; o && i < 6; i++, o = benturan(p.x, p.y, p.z)) { if (i < 4) { p.x += o.nx * o.push; p.y += o.ny * o.push; p.z += o.nz * o.push } else p.y += o.up }
    if (b.ny) this.pitch = Math.max(this.pitch, 0.18)
    else {
      const hx = -Math.sin(this.yaw), hz = -Math.cos(this.yaw), into = hx * b.nx + hz * b.nz
      if (into < 0.2) { const d = Math.atan2(-(hx - b.nx * (into - 0.35)), -(hz - b.nz * (into - 0.35))) - this.yaw; this.yaw += clamp(Math.atan2(Math.sin(d), Math.cos(d)), -5 * dt, 5 * dt) }
    }
    if (!this.knockT) { this.speed *= 0.72; this.knocked = b } this.knockT = 0.9
  }

  step(dt: number, inp: Input) {
    this.sx = lerp(this.sx, inp.x, damp(9, dt)); this.sy = lerp(this.sy, inp.y, damp(9, dt))
    this.ax = lerp(this.ax, inp.ax, damp(14, dt)); this.ay = lerp(this.ay, inp.ay, damp(14, dt))
    this.rollWait = Math.max(0, this.rollWait - dt); this.rollT = Math.min(1, this.rollT + dt / ROLL_TIME)
    this.burn = lerp(this.burn, inp.burner ? 1 : 0, damp(inp.burner ? 6 : 3, dt))
    const F = this.frame
    this.speed = lerp(this.speed, (inp.burner ? F.burner : F.cruise) * this.power * (1 - F.climb * Math.sin(this.pitch)), damp(1.4, dt))

    let turn = this.sx, want = -this.sy * 0.5
    if (inp.top) {
      // dari atas: jet pelan-pelan mengikuti pointer. Dekat jet atau hampir lurus = tidak berbelok, supaya bidikan tenang
      const m = Math.hypot(this.ax, this.ay), raw = Math.atan2(-this.ax, -this.ay) - this.yaw
      const diff = Math.atan2(Math.sin(raw), Math.cos(raw)), past = Math.max(0, Math.abs(diff) - 0.08)
      turn = -Math.sign(diff) * Math.min(0.75, past * 1.3) * clamp((m - 0.12) / 0.2, 0, 1)
      want = 0
    }
    this.turn = lerp(this.turn, turn, damp(4, dt))
    this.yaw -= this.turn * F.turn * dt
    this.bank = lerp(this.bank, -this.turn * 1.12, damp(6, dt))

    // batas atas landai, lalu hindari tanah
    want = Math.min(want, (F.ceiling - this.pos.y) / 320)
    const fx = -Math.sin(this.yaw), fz = -Math.cos(this.yaw)
    const wish = want
    want = clamp(Math.max(want, Math.atan(this.slot ? (F.margin - this.pos.y) / 60 : terrainSlope(this.pos, fx, fz, F.margin, F.brave * clamp(inp.y, 0, 1))) * 1.15), -0.5, 0.95)
    this.auto = want > wish + 0.03
    this.pitch = lerp(this.pitch, want, damp(want > this.pitch ? 3.2 : 2.2, dt))

    const c = Math.cos(this.pitch) * this.speed * dt
    this.pos.x += fx * c; this.pos.z += fz * c; this.pos.y += Math.sin(this.pitch) * this.speed * dt
    this.vel.set(fx * c, Math.sin(this.pitch) * this.speed * dt, fz * c).divideScalar(dt || 1)
    this.pos.y = Math.max(this.pos.y, (this.sheer ? 0 : Math.max(0, heightAt(this.pos.x, this.pos.z))) + F.floor)
    this.bump(dt)
  }
}
