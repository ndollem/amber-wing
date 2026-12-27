// Aturan misi 1.2 tanpa DOM: lapangan tembak, lima sasaran, gudang tua, dan jatah misil. Bisa diterbangkan pilot uji di Node.
import * as THREE from 'three'
import { TUNING, type Level } from '../../difficulty'
import { Flight, PIPIT, clamp, damp, type Input } from '../../flight'
import { castGround, type makeMissiles } from '../../missiles'
import { CELL, N, heightAt, smooth, type Shape } from '../../world'
import { RUNWAY, academy, type Gate } from '../m11/course'
import { PipitEngine } from '../pipit'

/** pantai lurus di selatan akademi: dari darat (north) sampai garis air (shore) */
export const BEACH = { from: 8350, to: 11560, north: 6960, shore: 7215 }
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

export type Kind = 'menara' | 'truk' | 'rakit' | 'kereta'
export interface Target { n: number; x: number; z: number; kind: Kind; up: boolean; /** detik sejak roboh */ t: number; /** titik yang harus dibidik supaya misil dan sasaran bertemu; sama dengan letaknya kalau diam */ lx: number; lz: number; yaw: number; moving: boolean; fog: boolean }
/** rakit ditarik berputar di laut, kereta sasaran bolak-balik di pantai timur; sisanya diam */
const PLAN: [x: number, z: number, kind: Kind][] = [[8900, 7085, 'menara'], [8350, 8130, 'rakit'], [9925, 7062, 'menara'], [9985, 7150, 'truk'], [11200, 7120, 'kereta']]
const RAFT = { r: 150, w: 0.135 }, CART = { r: 230, w: 0.094 }
/** letak sasaran pada detik t */
function where(i: number, t: number): [number, number] {
  const [x, z, kind] = PLAN[i]
  return kind === 'rakit' ? [x + RAFT.r * Math.cos(t * RAFT.w), z + RAFT.r * Math.sin(t * RAFT.w)] : kind === 'kereta' ? [x + CART.r * Math.sin(t * CART.w), z] : [x, z]
}
/** perkiraan lama misil sampai, dari jarak lurusnya (diukur dengan missiles.ts) */
const reach = (d: number, behind: boolean) => 0.35 + d * 0.0023 + (behind ? 0.35 : 0)
/** gumpalan kabut hanyut ke timur di atas pantai, berjarak sama, jadi tiap tempat tertutup dan terbuka bergantian */
export const FOG = { count: 8, gap: 440, speed: 17, from: 8300, z: 7105 }
export const fogX = (k: number, t: number) => { const L = FOG.count * FOG.gap; return FOG.from + ((k * FOG.gap + 40 + t * FOG.speed) % L) }
/** gudang bahan peledak: ledakannya merobohkan sasaran 3 dan 4 di sebelahnya */
export const SHED = { x: 9950, z: 7105, blast: 95 }
/** janji Mayor Wulan, isi sebenarnya, tinggi kamera atas */
export const PROMISED = 6, LOADED = 4, HIGH = 285
/** lintasan rendah sebelum lapangan tembak dibuka: berkelok ke barat di atas laut, bukaan setinggi 26-86 m */
export const LOW = { half: 46, high: 30, y: 56, cost: 5 }
export const LOWS: Gate[] = ([[10250, 7560], [9620, 7900], [8980, 7560], [8250, 7640]] as const).map(([x, z], i, a) => { const [px, pz] = a[i - 1] ?? [10900, 7800], [nx, nz] = a[i + 1] ?? [7600, 7500]; return { x, z, y: LOW.y, yaw: Math.atan2(-(nx - px), -(nz - pz)), s: 0 } })
const START = { x: 10950, z: 7820 }, OPEN = { x: 7640, z: 7170 }
export const FAST = 90 // dari lembar misi
const DIRECT = 13, FUSE = 0.55

export type Hit = 'tepat' | 'pinggir' | 'gudang' | 'meleset'
type Missiles = ReturnType<typeof makeMissiles>
const ray = new THREE.Vector3(), top = new THREE.Vector3(), K = Math.tan((56 * Math.PI) / 360)

export class Range {
  f = new Flight({ ...PIPIT }); motor = new PipitEngine()
  /** masuk = lintasan rendah, terbang = lapangan sudah dibuka */
  phase: 'masuk' | 'terbang' | 'selesai' | 'habis' = 'masuk'
  next = 0; grazed = 0
  time = 0; t = 0; shots = 0; sloppy = 0
  targets: Target[] = []; shed = true; private fuse = 0
  /** titik jatuh misil sekarang, dan sasaran yang sedang dibidik (6 = gudang) */
  aim = new THREE.Vector3(); locked = 0
  /** bidikan menempel ke tanah: titik yang dibidik pemain, dan sasaran yang diikuti (0 = tidak ada). Lepas begitu pemain menggesernya */
  spot = new THREE.Vector3(); kept = 0
  /** bagian layar yang boleh dipakai pointer, satuan setengah tinggi layar: kiri, kanan, atas, bawah. Diisi misinya supaya pointer tidak tertutup tombol dan radio */
  view = { l: -1.75, r: 1.75, t: -0.8, b: 0.8 }
  /** sudah digeser pemain sejak kamera atas dibuka; sebelum itu pointer ikut maju bersama jet */ private touched = false
  private idle = 0; private sx = NaN; private sy = NaN; /** arah terbang terakhir yang diminta pemain */ private head = 0; /** baru melewati sasaran: lurus dulu, baru berbalik */ private past = false; private back = false; private lead = [0, 0]
  /** pointer dekat sasaran yang sedang tertutup kabut */
  veiled = false
  /** gudang baru ditandai setelah Sekar menyebutnya */
  hinted = false
  /** jam dunia: terus berjalan, juga sebelum tembakan pertama */
  clock = 0
  on: { gate?: (n: number, ok: boolean) => void; open?: () => void; hit?: (kind: Hit, x: number, z: number, n: number) => void; fall?: (o: Target) => void; fuse?: () => void; blast?: () => void; done?: () => void; empty?: () => void } = {}
  constructor(public level: Level) { this.reset() }

  get left() { return this.targets.filter(o => o.up).length }
  get clean() { return this.sloppy === 0 }
  /** open = langsung dari lapangan tembak, tanpa lintasan rendah */
  reset(level = this.level, open = false) {
    this.next = this.grazed = 0
    this.level = level; this.phase = open ? 'terbang' : 'masuk'; this.time = this.t = this.shots = this.sloppy = this.fuse = this.locked = this.kept = 0; this.touched = this.past = this.back = false; this.sx = NaN; this.shed = true; this.hinted = open; this.motor.reset()
    this.targets = PLAN.map(([x, z, kind], i) => ({ n: i + 1, x, z, kind, up: true, t: 0, lx: x, lz: z, yaw: 0, moving: kind === 'rakit' || kind === 'kereta', fog: false })); this.clock = 0; this.move()
    this.f = new Flight({ ...PIPIT }); if (open) { this.f.pos.set(OPEN.x, 118, OPEN.z); this.f.yaw = -Math.PI / 2 } else { this.f.pos.set(START.x, 150, START.z); this.f.yaw = LOWS[0].yaw }
  }

  step(dt: number, inp: Input, m: Missiles) {
    const { f } = this
    if (this.phase === 'terbang') this.time += dt; else this.t += dt
    if (this.phase === 'masuk') this.enter()
    f.step(dt, { ...inp, ...(inp.top ? this.steer(inp) : {}), burner: this.motor.step(dt, inp.burner, TUNING[this.level].race.heat, f) })
    this.clock += dt; this.move(); for (const o of this.targets) if (!o.up) o.t += dt
    if (this.fuse > 0 && (this.fuse -= dt) <= 0) this.explode()
    this.sight(dt, inp)
    // misil habis dan semuanya sudah mendarat, tetapi masih ada yang berdiri
    if (this.phase === 'terbang' && m.ammo <= 0 && this.shots <= m.hits && this.fuse <= 0) { this.phase = 'habis'; this.t = 0; this.on.empty?.() }
  }

  private enter() {
    const g = LOWS[this.next], dx = this.f.pos.x - g.x, dz = this.f.pos.z - g.z, along = -Math.sin(g.yaw) * dx - Math.cos(g.yaw) * dz, side = Math.cos(g.yaw) * dx - Math.sin(g.yaw) * dz, slack = TUNING[this.level].race.slack
    if (along < 0 || along > 260 || Math.abs(side) > 460) return
    const ok = Math.abs(side) < LOW.half + slack && Math.abs(this.f.pos.y - g.y) < LOW.high + slack
    if (!ok) this.grazed++
    this.on.gate?.(this.next, ok)
    if (++this.next === LOWS.length) { this.phase = 'terbang'; this.time = this.grazed * LOW.cost; this.t = 0; this.on.open?.() }
  }
  private move() {
    const { f, clock } = this, half = TUNING[this.level].range.fog
    this.targets.forEach((o, i) => {
      if (!o.up) return
      ;[o.x, o.z] = where(i, clock); [o.lx, o.lz] = [o.x, o.z]
      if (o.moving) {
        const [ax, az] = where(i, clock + 0.1); o.yaw = Math.atan2(-(ax - o.x), -(az - o.z))
        for (let k = 0; k < 2; k++) { const dx = o.lx - f.pos.x, dz = o.lz - f.pos.z; [o.lx, o.lz] = where(i, clock + reach(Math.hypot(dx, dz, f.pos.y), -Math.sin(f.yaw) * dx - Math.cos(f.yaw) * dz < 0)) }
      }
      o.fog = this.foggy(o.x, o.z, half)
    })
  }
  foggy(x: number, z: number, half = TUNING[this.level].range.fog) { if (Math.abs(z - FOG.z) > 110) return false; for (let k = 0; k < FOG.count; k++) if (Math.abs(x - fogX(k, this.clock)) < half) return true; return false }

  /** letak yang harus dibidik untuk sasaran n (6 = gudang), null kalau sudah tidak ada */
  private at(n: number) { if (n === 6) return this.shed && this.hinted ? { lx: SHED.x, lz: SHED.z } : null; const o = this.targets[n - 1]; return o?.up ? o : null }
  /** titik layar ke tanah, memakai kamera yang sama dengan yang digambar */
  private cast(x: number, y: number, out: THREE.Vector3) { top.copy(this.f.pos); top.y += HIGH; return castGround(top, ray.set(x * K, -1, y * K).normalize(), 2500, out) }

  /**
   * Pointer kamera atas menempel ke TANAH, bukan ke layar. Saat jari diam atau dilepas, ia tinggal di tempatnya; kalau di atas sasaran, ia mengikuti sasaran itu.
   * inp.ax/ay ditulis balik dengan letaknya di layar sekarang, jadi geseran berikutnya selalu mulai dari tempat pointer terlihat.
   */
  private sight(dt: number, inp: Input) {
    const { f, spot, view } = this, pull = TUNING[this.level].range.magnet
    if (!inp.top) { this.touched = false; this.kept = 0; this.sx = NaN; this.cast(inp.ax, inp.ay, spot); this.aim.copy(spot); this.lock(pull); return }
    const first = Number.isNaN(this.sx), moved = !first && (Math.abs(inp.ax - this.sx) > 1e-6 || Math.abs(inp.ay - this.sy) > 1e-6)
    if (moved) { this.touched = true; this.idle = this.kept = 0; this.past = this.back = false; this.cast(inp.ax, inp.ay, spot) }
    else if (!this.touched) this.cast(inp.ax, inp.ay, spot)
    else {
      this.idle += dt; const o = this.kept && this.at(this.kept)
      if (o) { // ikut sasaran; Kadet dan Pilot juga ditarik ke tengahnya
        spot.x += o.lx - this.lead[0]; spot.z += o.lz - this.lead[1]; if (pull) { const k = damp(9, dt); spot.x += (o.lx - spot.x) * k; spot.z += (o.lz - spot.z) * k }
      } else this.kept = 0
      spot.y = Math.max(0, heightAt(spot.x, spot.z))
    }
    // letaknya di layar. Kalau tanahnya sudah lewat, pointer menunggu di tepi layar dan tidak pernah hilang
    const h = K * (f.pos.y + HIGH - spot.y), x = (spot.x - f.pos.x) / h, y = (spot.z - f.pos.z) / h, cx = clamp(x, view.l, view.r), cy = clamp(y, view.t, view.b), out = Math.abs(cx - x) + Math.abs(cy - y) > 0.004
    if (out) { this.cast(cx, cy, this.aim); if (!this.kept) spot.copy(this.aim) } else this.aim.copy(spot)
    inp.ax = this.sx = cx; inp.ay = this.sy = cy
    if (moved || !this.touched) this.head = Math.hypot(cx, cy) > 0.12 ? Math.atan2(-cx, -cy) : f.yaw
    this.lock(pull)
    if (this.touched && this.locked && !this.kept && this.idle > 0.12) this.kept = this.locked
    const o = this.kept && this.at(this.kept); if (o) this.lead = [o.lx, o.lz]
  }
  private lock(pull: number) {
    this.locked = 0; this.veiled = false; let best = Math.max(pull, DIRECT)
    // sasaran yang tertutup kabut tidak bisa dikunci; boleh ditembak dengan mengira-ngira
    for (const o of this.targets) if (o.up && o.fog && Math.hypot(o.lx - this.aim.x, o.lz - this.aim.z) < 60) this.veiled = true
    for (const o of [...this.targets.filter(o => o.up && !o.fog), ...(this.shed && this.hinted && !this.foggy(SHED.x, SHED.z) ? [{ n: 6, lx: SHED.x, lz: SHED.z }] : [])]) { const d = Math.hypot(o.lx - this.aim.x, o.lz - this.aim.z); if (d < best) { best = d; this.locked = o.n } }
    if (this.locked && pull) { const o = this.at(this.locked)!; this.aim.set(o.lx, Math.max(0, heightAt(o.lx, o.lz)), o.lz) }
  }

  /** arah terbang di kamera atas. Pointer yang sedang digeser diikuti seperti biasa. Sesudah dilepas: jet lurus terus, kecuali ada sasaran yang dipegang. Sasaran itu dilewati, lalu jet terbang lurus dulu sebelum berbalik, jadi tidak berputar di tempat */
  private steer(inp: Input) {
    const { f } = this, go = (yaw: number) => ({ ax: -Math.sin(yaw) * 0.5, ay: -Math.cos(yaw) * 0.5 })
    if (!this.touched || this.idle < 0.25) return { ax: inp.ax, ay: inp.ay }
    if (!this.kept) return go(this.head)
    const dx = this.spot.x - f.pos.x, dz = this.spot.z - f.pos.z, d = Math.hypot(dx, dz), to = Math.atan2(-dx, -dz), off = Math.abs(Math.atan2(Math.sin(to - f.yaw), Math.cos(to - f.yaw)))
    if (this.past && d > 330) { this.past = false; this.back = true }
    if (this.back && off < 0.35) this.back = false
    if (!this.past && !this.back && off > 1.2 && d < 280) { this.past = true; this.head = f.yaw }
    return go(this.past || (off < 1.2 && d < 40) ? (this.past ? this.head : f.yaw) : to)
  }

  /** letak sasaran terdekat di layar kamera atas, untuk alat uji */
  nearest() { const { f } = this, h = K * (f.pos.y + HIGH - 3), o = this.targets.filter(o => o.up).sort((a, b) => Math.hypot(a.x - f.pos.x, a.z - f.pos.z) - Math.hypot(b.x - f.pos.x, b.z - f.pos.z))[0]; return o ? [+((o.lx - f.pos.x) / h).toFixed(3), +((o.lz - f.pos.z) / h).toFixed(3)] : [0, 0] }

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
