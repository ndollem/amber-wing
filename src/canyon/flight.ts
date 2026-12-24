// Model terbang di celah sempit: tidak ada tanjakan otomatis, dinding benar-benar bisa disenggol dan ditabrak.
// Tidak bergantung pada layar, jadi bisa disimulasikan cepat oleh pilot uji.
import * as THREE from 'three'
import { clamp, damp, lerp } from '../flight'
import { TUNING, type Level } from '../difficulty'
import { groundAt, solid } from './ground'
import { route } from './route'
import { slabs } from './slots'
import { BANK, CLIMB, FEEL, HIT, ROLL, SLOT, SPEED, TURN } from './tune'

export interface Stick { x: number; y: number; burner: boolean; brake: boolean; /** tombol Miring ditahan */ bank: boolean }
export type Hurt = 'dinding' | 'dasar' | 'batu' | 'tembak'
export type Crash = Hurt | 'celah'
/** ukuran jet untuk tabrakan: ujung sayap, tebal badan, hidung */
export const WING = 11, BODY = 3.6
const NOSE = 14, SLAB_TOP = SLOT.top

/** jarak bebas dari titik ke arah (dx, dz) pada ketinggian y, paling jauh `range` */
function reach(x: number, y: number, z: number, dx: number, dz: number, range: number) {
  const n = Math.ceil(range / (range < 60 ? 2.5 : 6)) // samping lebih teliti: di celah, beda 3 m sudah berarti
  for (let i = 1; i <= n; i++) { const d = (range * i) / n; if (groundAt(x + dx * d, z + dz * d) > y - 3) return d - range / n }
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
  level: Level = 'kadet'
  /** hits = kena batu atau peluru */
  stats = { scrapes: 0, crashes: 0, hits: 0 }
  /** titik dan arah senggolan terakhir */
  hitAt = new THREE.Vector3(); hitN = new THREE.Vector3()
  /** dorongan bantuan saat ini, -1..1 */
  push = 0
  onHurt = (_why: Hurt) => {}
  onCrash = (_why: Crash) => {}
  /** 0 = rata, 1 = miring penuh */
  tilt = 0
  private slide = 0; private kick = new THREE.Vector3(); private safe = 0; private calm = 0
  private rollT = 9; private rollDir = 1; private tiltDir = 1; private held = 0; private p = new THREE.Vector3()

  /** taruh jet di jalur pada jarak s, menghadap arah terbang */
  place(s: number) {
    const i = route.idx(s)
    this.at = i; this.pos.set(route.x[i], CLIMB.start, route.z[i]); this.yaw = route.yaw[i]
    this.pitch = this.bank = this.turn = this.slide = this.push = this.sx = this.sy = this.burn = this.braking = this.down = this.tilt = this.held = 0
    this.speed = SPEED.cruise; this.kick.set(0, 0, 0); this.rollT = 9; this.hp = HIT.hp; this.safe = 0.4; this.calm = 0
  }
  /** tap Roll: barrel roll satu putaran, ke arah belok */
  roll() {
    if (this.down || !this.rollReady) return false
    this.rollT = 0; this.rollDir = Math.abs(this.sx) > 0.15 ? -Math.sign(this.sx) : -this.rollDir
    return true
  }
  get rolling() { return this.rollT < ROLL.time }
  get rollReady() { return this.rollT >= ROLL.wait }
  /** sedang di bagian putaran yang kebal peluru */
  get immune() { return this.rollT >= ROLL.from && this.rollT <= ROLL.to }
  /** sudut barrel roll, di luar kemiringan belok, supaya kamera tidak ikut berputar */
  get spin() { const t = Math.min(1, this.rollT / ROLL.time); return this.rolling ? this.rollDir * Math.PI * 2 * t * t * (3 - 2 * t) : 0 }
  /** kemiringan dari tombol Miring */
  get tilted() { return this.tiltDir * BANK.angle * this.tilt }
  /** kemiringan total; saat miring, kemiringan belok dilepas supaya sayap benar-benar tegak */
  get lean() { return this.spin + this.tilted + this.bank * (1 - this.tilt) }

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

    const fx = -Math.sin(this.yaw), fz = -Math.cos(this.yaw), P = this.pos, T = TUNING[this.level], a = T.assist
    if (inp.bank) {
      if (!this.held) { // arah miring: ikut jempol, atau arah belokan jalur kalau jempol di tengah
        let b = 0; for (let d = 0; d < 260; d += 20) b += route.bend[route.idx(this.at * route.step + d)]
        this.tiltDir = Math.abs(this.sx) > 0.15 ? -Math.sign(this.sx) : -Math.sign(b) || this.tiltDir
      }
      this.held += dt
    } else this.held = 0
    this.tilt = lerp(this.tilt, inp.bank ? 1 : 0, damp(inp.bank ? BANK.in : BANK.out, dt))
    this.assist(fx, fz)
    const pull = this.center(T.slot.pull, dt)
    const rate = this.speed < SPEED.cruise ? lerp(TURN.brake, TURN.cruise, clamp((this.speed - SPEED.brake) / (SPEED.cruise - SPEED.brake), 0, 1))
      : lerp(TURN.cruise, TURN.burner, clamp((this.speed - SPEED.cruise) / (SPEED.burner - SPEED.cruise), 0, 1))
    this.turn = lerp(this.turn, clamp(this.sx + clamp(this.push * a.yaw, -a.max, a.max) * (1 - pull), -1, 1), damp(TURN.body, dt))
    this.yaw -= this.turn * rate * lerp(1, BANK.steer, this.tilt) * dt
    this.bank = lerp(this.bank, -this.turn * TURN.bank, damp(8, dt))

    let want = -this.sy * CLIMB.max * lerp(1, 0.6, this.tilt)
    want = Math.min(want, (CLIMB.ceiling - P.y) / CLIMB.ceilingSoft)
    if (a.floor) { // dasar: angkat hidung sebelum menyentuh
      const g = Math.max(solid(P.x, P.z), Math.min(P.y, solid(P.x + fx * 45, P.z + fz * 45)))
      want = Math.max(want, clamp((g + a.floor - P.y) / 40, -CLIMB.max, 0.3))
    }
    this.pitch = lerp(this.pitch, clamp(want, -CLIMB.max, CLIMB.max), damp(CLIMB.response, dt))

    const c = Math.cos(this.pitch) * this.speed, ox = P.x, oy = P.y, oz = P.z
    this.slide = lerp(this.slide, a.slide * clamp(this.sidePush * 1.6, -1, 1) * (1 - pull) + this.guide * pull, damp(6, dt))
    const sink = BANK.sink * this.tilt * clamp((this.held - BANK.grace) / 0.4, 0, 1)
    P.x += (fx * c - fz * this.slide + this.kick.x) * dt; P.z += (fz * c + fx * this.slide + this.kick.z) * dt; P.y += (Math.sin(this.pitch) * this.speed + this.kick.y - sink) * dt
    this.kick.multiplyScalar(Math.exp(-5 * dt))
    if (slabs.length) this.slab()
    if (!this.down) this.contact()
    this.vel.set(P.x - ox, P.y - oy, P.z - oz).divideScalar(dt || 1)
    this.at = route.locate(P.x, P.z, this.at)
  }

  private sidePush = 0
  private assist(fx: number, fz: number) {
    this.push = this.sidePush = 0
    const a = TUNING[this.level].assist
    if (!a.max && !a.slide) return
    const P = this.pos, A = FEEL, far = this.speed * A.frontTime
    const look = (a: number, range: number) => { const c = Math.cos(a), s = Math.sin(a); return 1 - reach(P.x, P.y, P.z, fx * c - fz * s, fz * c + fx * s, range) / range }
    const front = look(-A.frontAngle, far) - look(A.frontAngle, far), ahead = look(0, far)
    this.sidePush = look(-A.sideAngle, A.sideRange) - look(A.sideAngle, A.sideRange) // positif = dinding kiri lebih dekat, dorong ke kanan
    this.push = clamp(front * (1 + ahead) + this.sidePush * 0.5, -1, 1)
  }

  /** geser samping yang diminta tarikan celah (m/detik) */
  private guide = 0
  /** di depan celah wajib miring: jet ditarik ke tengah sela dan diluruskan. Mengembalikan kuat tarikannya, 0..1 */
  private center(pull: number, dt: number) {
    this.guide = 0
    if (!pull) return 0
    const s = this.at * route.step
    for (const b of slabs) {
      const d = route.gap(s, b.s), far = this.speed * 1.7
      if (d < -b.length / 2 || d > far) continue
      const k = pull * Math.min(1, (far - d) / (far * 0.35)), e = b.yaw - this.yaw
      this.guide = clamp(-b.across(this.pos.x, this.pos.z) * 3, -17, 17)
      this.yaw += Math.atan2(Math.sin(e), Math.cos(e)) * damp(3.5 * k, dt)
      return k
    }
    return 0
  }

  /** lempeng celah punya sisi tegak lurus yang tidak bisa diwakili peta tinggi, jadi benturannya dihitung sendiri */
  private slab() {
    const P = this.pos, r = this.lean, cr = Math.cos(r), sr = Math.sin(r), c = Math.cos(this.yaw), s = Math.sin(this.yaw)
    for (const b of slabs) {
      if ((P.x - b.x) ** 2 + (P.z - b.z) ** 2 > 70 ** 2) continue
      let left = 0, right = 0
      for (const [u, v, w] of [[cr * WING, sr * WING, 0], [-cr * WING, -sr * WING, 0], [-sr * BODY, cr * BODY, 0], [sr * BODY, -cr * BODY, 0], [0, 0, NOSE]]) {
        const x = P.x + c * u - s * w, z = P.z - s * u - c * w
        if (P.y + v > SLAB_TOP || Math.abs(b.along(x, z)) > b.length / 2) continue
        const q = b.across(x, z); this.hitAt.set(x, P.y + v, z)
        if (q > b.half) right = Math.max(right, q - b.half); if (-q > b.half) left = Math.max(left, -q - b.half)
      }
      if (!left && !right) continue
      if ((left && right) || left + right > 1.6) return this.crash('celah') // sayap menghantam muka batu, bukan menggores sisinya
      const n = left ? 1 : -1, d = (left + right) * n, rx = Math.cos(b.yaw), rz = -Math.sin(b.yaw)
      P.x += rx * d; P.z += rz * d; this.hitN.set(rx * n, 0, rz * n)
      const e = b.yaw - this.yaw; this.yaw += Math.atan2(Math.sin(e), Math.cos(e)) * 0.5
      this.hurt('dinding')
      if (this.down) return
    }
  }

  /** kena batu atau peluru dari luar; false kalau sedang kebal */
  hit(why: 'batu' | 'tembak', nx: number, nz: number, fatal = false) {
    if (this.down) return false
    this.hitAt.copy(this.pos); this.hitN.set(nx, 0, nz)
    if (fatal) { this.stats.hits++; this.crash(why); return true }
    if (this.safe) return false
    this.kick.x = nx * HIT.kick * 0.6; this.kick.z = nz * HIT.kick * 0.6
    this.hurt(why); return true
  }

  private contact() {
    const heightAt = (x: number, z: number) => groundAt(x, z, false), solid = (x: number, z: number) => Math.max(0, heightAt(x, z))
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
        if (this.pitch < -HIT.dive) return this.crash('dasar')
        P.y += depth; this.pitch = Math.max(this.pitch, 0.1); this.kick.y = Math.max(this.kick.y, 24); this.hitN.set(0, 1, 0)
        this.hurt('dasar')
        continue
      }
      let nx = -gx / g, nz = -gz / g, into = -(fx * nx + fz * nz)
      if (into > HIT.frontal) {
        // jatuh hanya kalau jalan di depan badan jet memang buntu; ujung sayap yang tersangkut tonjolan batu cukup menggores
        if (reach(P.x, P.y, P.z, fx, fz, 35) < 30) return this.crash('dinding')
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
      this.hurt('dinding')
      if (this.down) return
      break
    }
  }
  private hurt(why: Hurt) {
    this.calm = 0
    if (this.safe) return
    this.safe = HIT.safe; this.hp--
    if (why === 'batu' || why === 'tembak') this.stats.hits++; else this.stats.scrapes++
    if (this.hp <= 0) return this.crash(why)
    this.onHurt(why)
  }
  private crash(why: Crash) { if (!this.down) { this.down = 1e-4; this.hp = 0; this.stats.crashes++; this.onCrash(why) } }
}
