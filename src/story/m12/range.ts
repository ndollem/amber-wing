// Aturan misi 1.2 tanpa DOM: lapangan tembak, lima sasaran, gudang tua, dan jatah misil. Bisa diterbangkan pilot uji di Node.
import * as THREE from 'three'
import { TUNING, type Level } from '../../difficulty'
import { Flight, PIPIT, type Input } from '../../flight'
import { castGround, type makeMissiles } from '../../missiles'
import { CELL, N, heightAt, smooth, type Shape } from '../../world'
import { RUNWAY, academy } from '../m11/course'
import { PipitEngine } from '../pipit'

/** pantai lurus di selatan akademi: dari darat (north) sampai garis air (shore) */
export const BEACH = { from: 8350, to: 10850, north: 6960, shore: 7215 }
export const coast: Shape = H => {
  academy(H)
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = i * CELL, z = j * CELL, k = j * N + i
    if (z < BEACH.north - 130 || z > BEACH.shore + 500) continue
    const ends = smooth(BEACH.from - 420, BEACH.from, x) * (1 - smooth(BEACH.to, BEACH.to + 420, x)), side = smooth(BEACH.north - 130, BEACH.north, z) * (1 - smooth(BEACH.shore + 260, BEACH.shore + 500, z))
    const sand = z < BEACH.shore ? 1.2 + (BEACH.shore - z) * 0.0135 : 1.2 - (z - BEACH.shore) * 0.2
    H[k] += (sand - H[k]) * ends * side
  }
}
export const sandy = (x: number, z: number) => (Math.abs(x - RUNWAY.x) < RUNWAY.half + 90 && z > RUNWAY.z - 175 && z < RUNWAY.z + 85) || (x > BEACH.from - 100 && x < BEACH.to + 100 && z > BEACH.north - 40 && z < BEACH.shore + 260)

export interface Target { n: number; x: number; z: number; kind: 'menara' | 'truk'; up: boolean; /** detik sejak roboh */ t: number }
const PLAN: [x: number, z: number, kind: Target['kind']][] = [[8980, 7080, 'menara'], [9330, 7150, 'truk'], [9925, 7062, 'menara'], [9985, 7150, 'truk'], [10420, 7090, 'menara']]
/** gudang bahan peledak: ledakannya merobohkan sasaran 3 dan 4 di sebelahnya */
export const SHED = { x: 9950, z: 7105, blast: 95 }
/** janji Mayor Wulan, isi sebenarnya, tinggi kamera atas */
export const PROMISED = 6, LOADED = 4, HIGH = 285
export const FAST = 90
const DIRECT = 13, FUSE = 0.55

export type Hit = 'tepat' | 'pinggir' | 'gudang' | 'meleset'
type Missiles = ReturnType<typeof makeMissiles>
const ray = new THREE.Vector3(), top = new THREE.Vector3(), K = Math.tan((56 * Math.PI) / 360)

export class Range {
  f = new Flight({ ...PIPIT }); motor = new PipitEngine()
  phase: 'terbang' | 'selesai' | 'habis' = 'terbang'
  time = 0; t = 0; shots = 0; sloppy = 0
  targets: Target[] = []; shed = true; private fuse = 0
  /** titik jatuh misil sekarang, dan sasaran yang sedang dibidik (6 = gudang) */
  aim = new THREE.Vector3(); locked = 0
  /** gudang baru ditandai setelah Sekar menyebutnya */
  hinted = false
  on: { hit?: (kind: Hit, x: number, z: number, n: number) => void; fall?: (o: Target) => void; fuse?: () => void; blast?: () => void; done?: () => void; empty?: () => void } = {}
  constructor(public level: Level) { this.reset() }

  get left() { return this.targets.filter(o => o.up).length }
  get clean() { return this.sloppy === 0 }
  reset(level = this.level, quick = false) {
    this.level = level; this.phase = 'terbang'; this.time = this.t = this.shots = this.sloppy = this.fuse = this.locked = 0; this.shed = true; this.hinted = quick; this.motor.reset()
    this.targets = PLAN.map(([x, z, kind], i) => ({ n: i + 1, x, z, kind, up: true, t: 0 }))
    this.f = new Flight({ ...PIPIT }); this.f.pos.set(quick ? 8080 : 7150, 118, 7170); this.f.yaw = -Math.PI / 2
  }

  step(dt: number, inp: Input, m: Missiles) {
    const { f } = this
    if (this.phase === 'terbang') this.time += dt; else this.t += dt
    f.step(dt, { ...inp, burner: this.motor.step(dt, inp.burner, TUNING[this.level].race.heat, f) })
    for (const o of this.targets) if (!o.up) o.t += dt
    if (this.fuse > 0 && (this.fuse -= dt) <= 0) this.explode()
    this.sight()
    // misil habis dan semuanya sudah mendarat, tetapi masih ada yang berdiri
    if (this.phase === 'terbang' && m.ammo <= 0 && this.shots <= m.hits && this.fuse <= 0) { this.phase = 'habis'; this.t = 0; this.on.empty?.() }
  }

  /** titik di tanah di bawah pointer kamera atas; di dekat sasaran ditarik ke tengahnya, tergantung tingkat */
  private sight() {
    const { f } = this, pull = TUNING[this.level].range.magnet
    top.copy(f.pos); top.y += HIGH
    castGround(top, ray.set(f.ax * K, -1, f.ay * K).normalize(), 2500, this.aim)
    this.locked = 0; let best = Math.max(pull, DIRECT)
    for (const o of [...this.targets.filter(o => o.up), ...(this.shed && this.hinted ? [{ n: 6, x: SHED.x, z: SHED.z }] : [])]) { const d = Math.hypot(o.x - this.aim.x, o.z - this.aim.z); if (d < best) { best = d; this.locked = o.n } }
    if (this.locked && pull) { const o = this.locked === 6 ? SHED : this.targets[this.locked - 1]; this.aim.set(o.x, Math.max(0, heightAt(o.x, o.z)), o.z) }
  }

  /** misil mendarat di p */
  land(p: THREE.Vector3) {
    const T = TUNING[this.level].range, near = this.targets.filter(o => o.up).map(o => ({ o, d: Math.hypot(o.x - p.x, o.z - p.z) })).sort((a, b) => a.d - b.d)[0], shed = this.shed ? Math.hypot(SHED.x - p.x, SHED.z - p.z) : 1e9
    let kind: Hit = 'meleset', n = 0
    if (near && near.d < DIRECT) { kind = 'tepat'; n = near.o.n; this.drop(near.o) }
    else if (shed < 17) kind = 'gudang'
    else if (near && near.d < T.splash) { kind = 'pinggir'; n = near.o.n; this.drop(near.o) }
    if (kind === 'pinggir' || kind === 'meleset') this.sloppy++
    if (shed < (kind === 'gudang' ? 17 : T.chain) && this.fuse <= 0) { this.fuse = FUSE; this.on.fuse?.() } // hening setengah detik, baru meledak
    this.on.hit?.(kind, p.x, p.z, n)
  }
  private drop(o: Target) {
    o.up = false; o.t = 0; this.on.fall?.(o)
    if (!this.left && this.phase === 'terbang') { this.phase = 'selesai'; this.t = 0; this.on.done?.() }
  }
  private explode() {
    this.fuse = 0; this.shed = false; this.on.blast?.()
    for (const o of this.targets) if (o.up && Math.hypot(o.x - SHED.x, o.z - SHED.z) < SHED.blast) this.drop(o)
  }
}
