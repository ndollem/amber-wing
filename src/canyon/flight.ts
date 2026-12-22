// Model terbang di celah sempit: tidak ada tanjakan otomatis, dinding benar-benar bisa disenggol dan ditabrak.
// Tidak bergantung pada layar, jadi bisa disimulasikan cepat oleh pilot uji.
import * as THREE from 'three'
import { clamp, damp, lerp } from '../flight'
import { heightAt } from '../world'
import { route } from './route'
import { ASSIST, CLIMB, HIT, ROLL, SPEED, TURN, type AssistLevel } from './tune'

export interface Stick { x: number; y: number; burner: boolean; brake: boolean }
/** ukuran jet untuk tabrakan: ujung sayap, tebal badan, hidung */
const WING = 11, BODY = 3.6, NOSE = 14

/** tanah atau air */
export const solid = (x: number, z: number) => Math.max(0, heightAt(x, z))
/** jarak bebas dari titik ke arah (dx, dz) pada ketinggian y, paling jauh `range` */
function reach(x: number, y: number, z: number, dx: number, dz: number, range: number) {
  const n = Math.ceil(range / (range < 60 ? 2.5 : 6)) // samping lebih teliti: di celah, beda 3 m sudah berarti
  for (let i = 1; i <= n; i++) { const d = (range * i) / n; if (heightAt(x + dx * d, z + dz * d) > y - 3) return d - range / n }
  return range
}

export class CanyonFlight {
  pos = new THREE.Vector3(); vel = new THREE.Vector3()
  yaw = 0; pitch = 0; bank = 0; turn = 0; speed = SPEED.cruise; burn = 0; braking = 0
  sx = 0; sy = 0
  hp = HIT.hp
  /** detik sejak jatuh, 0 = terbang */
  down = 0
  /** letak di jalur (indeks) */
  at = 0
  level: AssistLevel = 'kuat'
  stats = { scrapes: 0, crashes: 0 }
  /** titik dan arah senggolan terakhir */
  hitAt = new THREE.Vector3(); hitN = new THREE.Vector3()
  /** dorongan bantuan saat ini, -1..1 */
  push = 0
  onScrape = (_floor: boolean) => {}
  onCrash = () => {}
  private slide = 0; private kick = new THREE.Vector3(); private safe = 0; private calm = 0
  private rollT = 9; private rollDir = 1; private p = new THREE.Vector3()

  /** taruh jet di jalur pada jarak s, menghadap arah terbang */
  place(s: number) {
    const i = route.idx(s)
    this.at = i; this.pos.set(route.x[i], CLIMB.start, route.z[i]); this.yaw = route.yaw[i]
    this.pitch = this.bank = this.turn = this.slide = this.push = this.sx = this.sy = this.burn = this.braking = this.down = 0
    this.speed = SPEED.cruise; this.kick.set(0, 0, 0); this.rollT = 9; this.hp = HIT.hp; this.safe = 0.4; this.calm = 0
  }
  /** tap Roll: miring 90 derajat sebentar, ke arah belok */
  roll() {
    if (this.down || this.rollT < ROLL.in + ROLL.hold + ROLL.out + ROLL.wait) return false
    this.rollT = 0; this.rollDir = Math.abs(this.sx) > 0.15 ? -Math.sign(this.sx) : -this.rollDir
    return true
  }
  get rolling() { return this.rollT < ROLL.in + ROLL.hold + ROLL.out }
  get rollReady() { return this.rollT >= ROLL.in + ROLL.hold + ROLL.out + ROLL.wait }
  /** sudut miring dari Roll, 0..90 derajat, di luar kemiringan belok */
  get spin() {
    const t = this.rollT, k = Math.min(1, t / ROLL.in, (ROLL.in + ROLL.hold + ROLL.out - t) / ROLL.out)
    return k <= 0 ? 0 : this.rollDir * ROLL.angle * k * k * (3 - 2 * k)
  }
  /** kemiringan total; saat Roll, kemiringan belok dilepas supaya sayap benar-benar tegak */
  get lean() { return this.spin + this.bank * (1 - Math.abs(this.spin) / ROLL.angle) }

  step(dt: number, inp: Stick) {
    const n = Math.max(1, Math.ceil(dt * 61)) // langkah kecil supaya dinding tidak terlompati
    for (let i = 0; i < n; i++) this.sub(dt / n, inp)
  }

  private sub(dt: number, inp: Stick) {
    if (this.down) { this.down += dt; return }
    this.sx = lerp(this.sx, inp.x, damp(TURN.stick, dt)); this.sy = lerp(this.sy, inp.y, damp(TURN.stick, dt))
    this.rollT += dt; this.safe = Math.max(0, this.safe - dt)
    if (this.hp < HIT.hp && (this.calm += dt) > HIT.regen) { this.hp++; this.calm = 0 }
    // rem menang atas burner
    const burner = inp.burner && !inp.brake
    this.burn = lerp(this.burn, burner ? 1 : 0, damp(burner ? 6 : 4, dt)); this.braking = lerp(this.braking, inp.brake ? 1 : 0, damp(7, dt))
    this.speed = lerp(this.speed, inp.brake ? SPEED.brake : burner ? SPEED.burner : SPEED.cruise, damp(inp.brake ? SPEED.toBrake : burner ? SPEED.toBurner : SPEED.toCruise, dt))

    const fx = -Math.sin(this.yaw), fz = -Math.cos(this.yaw), P = this.pos, a = ASSIST[this.level]
    this.assist(fx, fz)
    const rate = this.speed < SPEED.cruise ? lerp(TURN.brake, TURN.cruise, clamp((this.speed - SPEED.brake) / (SPEED.cruise - SPEED.brake), 0, 1))
      : lerp(TURN.cruise, TURN.burner, clamp((this.speed - SPEED.cruise) / (SPEED.burner - SPEED.cruise), 0, 1))
    this.turn = lerp(this.turn, clamp(this.sx + clamp(this.push * a.yaw, -a.max, a.max), -1, 1), damp(TURN.body, dt))
    this.yaw -= this.turn * rate * lerp(1, ROLL.steady, Math.abs(this.spin) / ROLL.angle) * dt
    this.bank = lerp(this.bank, -this.turn * TURN.bank, damp(8, dt))

    let want = -this.sy * CLIMB.max
    want = Math.min(want, (CLIMB.ceiling - P.y) / CLIMB.ceilingSoft)
    if (a.floor) { // dasar: angkat hidung sebelum menyentuh
      const g = Math.max(solid(P.x, P.z), Math.min(P.y, solid(P.x + fx * 45, P.z + fz * 45)))
      want = Math.max(want, clamp((g + a.floor - P.y) / 40, -CLIMB.max, 0.3))
    }
    this.pitch = lerp(this.pitch, clamp(want, -CLIMB.max, CLIMB.max), damp(CLIMB.response, dt))

    const c = Math.cos(this.pitch) * this.speed, ox = P.x, oy = P.y, oz = P.z
    this.slide = lerp(this.slide, a.slide * clamp(this.sidePush * 1.6, -1, 1), damp(6, dt))
    P.x += (fx * c - fz * this.slide + this.kick.x) * dt; P.z += (fz * c + fx * this.slide + this.kick.z) * dt; P.y += (Math.sin(this.pitch) * this.speed + this.kick.y) * dt
    this.kick.multiplyScalar(Math.exp(-5 * dt))
    this.contact()
    this.vel.set(P.x - ox, P.y - oy, P.z - oz).divideScalar(dt || 1)
    this.at = route.locate(P.x, P.z, this.at)
  }

  private sidePush = 0
  private assist(fx: number, fz: number) {
    this.push = this.sidePush = 0
    if (this.level === 'mati') return
    const P = this.pos, A = ASSIST, far = this.speed * A.frontTime
    const look = (a: number, range: number) => { const c = Math.cos(a), s = Math.sin(a); return 1 - reach(P.x, P.y, P.z, fx * c - fz * s, fz * c + fx * s, range) / range }
    const front = look(-A.frontAngle, far) - look(A.frontAngle, far), ahead = look(0, far)
    this.sidePush = look(-A.sideAngle, A.sideRange) - look(A.sideAngle, A.sideRange) // positif = dinding kiri lebih dekat, dorong ke kanan
    this.push = clamp(front * (1 + ahead) + this.sidePush * 0.5, -1, 1)
  }

  private contact() {
    const P = this.pos, r = this.lean, cr = Math.cos(r), sr = Math.sin(r), rx = Math.cos(this.yaw), rz = -Math.sin(this.yaw)
    const fx = -Math.sin(this.yaw), fz = -Math.cos(this.yaw), cp = Math.cos(this.pitch), sp = Math.sin(this.pitch)
    // sayap kanan, sayap kiri, punggung, perut, hidung
    const at = [[cr * WING, sr * WING, 0], [-cr * WING, -sr * WING, 0], [-sr * BODY, cr * BODY, 0], [sr * BODY * 0.7, -cr * BODY * 0.7, 0], [0, 0, NOSE]]
    const inside = (k: number) => { const [u, v, w] = at[k]; this.p.set(P.x + rx * u + fx * w * cp, P.y + v + w * sp, P.z + rz * u + fz * w * cp); return solid(this.p.x, this.p.z) - this.p.y }
    for (let k = 4; k >= 0; k--) {
      const depth = inside(k)
      if (depth <= 0) continue
      const h = this.p, e = 5
      const gx = (heightAt(h.x + e, h.z) - heightAt(h.x - e, h.z)) / (2 * e), gz = (heightAt(h.x, h.z + e) - heightAt(h.x, h.z - e)) / (2 * e), g = Math.hypot(gx, gz)
      this.hitAt.copy(h)
      if (g < 0.8) { // dasar atau air
        if (this.pitch < -HIT.dive) return this.crash()
        P.y += depth; this.pitch = Math.max(this.pitch, 0.1); this.kick.y = Math.max(this.kick.y, 24); this.hitN.set(0, 1, 0)
        this.hurt(true)
        continue
      }
      let nx = -gx / g, nz = -gz / g, into = -(fx * nx + fz * nz)
      if (into > HIT.frontal) {
        // jatuh hanya kalau jalan di depan badan jet memang buntu; ujung sayap yang tersangkut tonjolan batu cukup menggores
        if (reach(P.x, P.y, P.z, fx, fz, 35) < 30) return this.crash()
        const side = k === 0 ? -1 : k === 1 ? 1 : Math.sign(nx * rx + nz * rz) || 1
        nx = rx * side; nz = rz * side; into = 0
      }
      // dorong keluar sampai titik ini bebas
      for (let i = 0; i < 12 && inside(k) > 0; i++) { P.x += nx * 1.2; P.z += nz * 1.2 }
      if (into > 0) {
        const vx = fx + nx * into * HIT.bounce, vz = fz + nz * into * HIT.bounce
        this.yaw = Math.atan2(-vx, -vz)
      }
      this.hitN.set(nx, 0, nz)
      if (!this.safe) { this.kick.x = nx * HIT.kick; this.kick.z = nz * HIT.kick; this.speed *= HIT.slow; this.turn *= 0.3 }
      this.hurt(false)
      if (this.down) return
      break
    }
  }
  private hurt(floor: boolean) {
    this.calm = 0
    if (this.safe) return
    this.safe = HIT.safe; this.stats.scrapes++; this.hp--
    if (this.hp <= 0) return this.crash()
    this.onScrape(floor)
  }
  private crash() { if (!this.down) { this.down = 1e-4; this.hp = 0; this.stats.crashes++; this.onCrash() } }
}
