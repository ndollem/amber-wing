// Aturan misi 3.1 tanpa DOM: terbang beriringan di celah salju, menunggu aba-aba yang tidak jelas, longsor, lalu celah miring. Bisa diterbangkan pilot uji di Node.
import * as THREE from 'three'
import { TUNING, type Level } from '../../difficulty'
import { ALAP, Flight, clamp, damp, lerp, type Input } from '../../flight'
import { CELL, N, fbm, heightAt, smooth, type Shape } from '../../world'
import { setengahLebar } from '../../pesawat/fase3/walet3'
import { makePath } from '../jalur'
import { wrap } from '../m11/course'

const J = makePath([[1500, 10500], [2350, 9950], [3250, 9550], [4150, 9000], [4700, 8150], [5050, 7250], [5500, 6500], [6200, 6000], [6950, 5500], [7350, 4700], [7600, 3900], [8250, 3300], [9150, 3000], [10100, 2900]])
export const { at, locate, long: LONG, path, step: STEP } = J
/** cekungan tempat Bayu menunggu */
export const BOWL = (() => { let k = 0, best = 1e9; path.forEach((p, i) => { const d = Math.hypot(p.x - 4700, p.z - 8150); if (d < best) { best = d; k = i } }); return { s: k * STEP, x: path[k].x, z: path[k].z, r: 350, turn: 190 } })()
/** mulut celah, celah yang hanya muat kalau miring, dan ujung misi */
export const GAP = BOWL.s + 400, CRACK = { s: GAP + 4380, half: 6.6, long: 70 }, END = CRACK.s + 620
/** longsor: sisi yang runtuh (1 kanan, -1 kiri). Yang pertama menimpa jalan truk. susul = longsor susulan dari seberang, datang selagi pemain masih menghindari yang sebelumnya */
export const SLIDES: { s: number; side: 1 | -1; long: number; susul?: boolean }[] = [{ s: GAP + 820, side: 1, long: 190 }, { s: GAP + 1960, side: -1, long: 150 }, { s: GAP + 2420, side: 1, long: 150, susul: true }, { s: GAP + 3520, side: -1, long: 200 }]
/** es yang jatuh dari bibir tebing: tempat, dan letak menyampingnya. Di tingkat sulit sebagian mengincar letak jet */
export const ICE: { s: number; lat: number }[] = [{ s: GAP + 1170, lat: -22 }, { s: GAP + 1345, lat: 20 }, { s: GAP + 1520, lat: -18 }, { s: GAP + 2970, lat: 24 }, { s: GAP + 3140, lat: -24 }]
/** jembatan salju di atas celah: terbang di bawahnya, sambil menghindari bongkahan yang rontok darinya */
export const BRIDGE = { s: GAP + 2930, low: 84, high: 112, long: 34 }
/** badai puncak: di atas ketinggian ini angin yang turun dari puncak menekan jet, makin tinggi makin kuat. Timbunan longsor lebih tinggi daripada yang bisa dicapai */
export const STORM = { y: 112, push: 2.6 }
/** titik ulang: awal, tempat menunggu, mulut celah, sebelum celah miring */
export const FROM = [700, BOWL.s - 300, GAP + 40, CRACK.s - 640]
/** jalan truk di dinding kanan: tinggi, dan jaraknya dari tepi jalur */
export const ROAD = { y: 24, from: 3, wide: 26 }

/** setengah lebar jalur di titik s */
export function half(s: number) {
  let h = 78 + 10 * Math.sin(s / 330); h += (72 + 5 * Math.sin(s / 210) - h) * smooth(GAP - 120, GAP + 60, s)
  h += (CRACK.half - h) * smooth(CRACK.s - CRACK.long - 60, CRACK.s - CRACK.long + 10, s) * (1 - smooth(CRACK.s + CRACK.long - 10, CRACK.s + CRACK.long + 60, s))
  return h + 130 * smooth(CRACK.s + 260, END + 100, s)
}
export const pass: Shape = H => {
  const D = new Float32Array(N * N).fill(1e9), S = new Float32Array(N * N), L = new Float32Array(N * N), R = 420, rc = Math.ceil(R / CELL)
  for (let p = 0; p < path.length; p++) { const q = path[p], ci = Math.round(q.x / CELL), cj = Math.round(q.z / CELL)
    for (let j = cj - rc; j <= cj + rc; j++) for (let i = ci - rc; i <= ci + rc; i++) { if (i < 0 || j < 0 || i >= N || j >= N) continue; const dx = i * CELL - q.x, dz = j * CELL - q.z, d = Math.hypot(dx, dz), k = j * N + i; if (d < D[k]) { D[k] = d; S[k] = p * STEP; L[k] = Math.cos(q.yaw) * dx - Math.sin(q.yaw) * dz } } }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const k = j * N + i, u = i / N, v = j / N, x = i * CELL, z = j * CELL, rough = fbm(u, v, 60, 3, 310), ridge = 1 - Math.abs(fbm(u, v, 10, 4, 320)) * 2.2, top = 250 + 120 * Math.max(0, ridge) + 150 * Math.max(0, fbm(u, v, 5, 3, 330)) + 26 * rough
    let h = top
    if (D[k] < 1e8) {
      const w = half(S[k]), near = 1 - smooth(CRACK.long + 10, CRACK.long + 110, Math.abs(S[k] - CRACK.s)), d = near && D[k] < 60 ? Math.abs(L[k]) : D[k], e = d - w + rough * 20 * (1 - near) // dinding celah lurus, supaya adil
      const road = L[k] > 0 && S[k] < CRACK.s - 240 ? 1 : 0, foot = road ? ROAD.from + ROAD.wide : 0
      h = 4 + 3 * rough; if (road) h += (ROAD.y - 4) * smooth(-4, 5, e)
      h += (150 + 34 * rough + 60 * near) * smooth(foot - 3 + 2 * near, foot + 24 - 13 * near, e) + (top - 170) * smooth(foot + 40, foot + 240, e)
    }
    const lag = Math.hypot(x - BOWL.x, z - BOWL.z) + rough * 40; if (lag < BOWL.r + 90) h = Math.min(h, 4 + 3 * rough + (h - 4) * smooth(BOWL.r - 10, BOWL.r + 60, lag))
    H[k] = Math.max(2, h)
  }
}

const FRAME = { ...ALAP, cruise: 122, burner: 164, turn: 0.98, margin: 26, floor: 9, brave: 0, ceiling: 300 }
const easy = (t: number) => { const k = clamp(t, 0, 1); return k * k * (3 - 2 * k) }
/** skala Walet di misi ini; tabrakannya memakai lebar yang sama dengan yang terlihat */
export const BESAR = 1.35
/** timbunan salju yang meluncur dari satu dinding dan menutup sebagian jalur */
export class Heap {
  /** detik sejak tanda pertama; -1 = belum */ t = -1
  readonly rows: number
  constructor(readonly s: number, readonly side: 1 | -1, readonly long: number, readonly warn: number, readonly free: number) { this.rows = Math.round(long / STEP) + 1 }
  /** detik dari tanda pertama sampai jet tiba: cukup untuk melihat, berpikir, lalu pindah sisi */ get lead() { return this.warn + 2.8 }
  /** letak menyamping yang aman */
  get safe() { return (this.side * (this.edge(this.long / 2) - half(this.s + this.long / 2) - 8)) / 2 }
  edge(along: number) { const h = half(this.s + along); return Math.min(h - 14, this.free - (h + 8)) }
  grown(along: number) { return easy((this.t - this.warn - along / 118) / 1.2) }
  /** bibir timbunan, dihitung ke arah sisi yang runtuh */
  front(along: number) { const h = half(this.s + along) + 26, g = this.grown(along); return h + (this.edge(along) - h) * g }
  /** tinggi timbunan; q = menyamping ke arah sisi yang runtuh */
  height(along: number, q: number) { const g = this.grown(along), d = q - this.front(along); if (this.t < this.warn || g <= 0 || d <= 0 || along < 0 || along > this.long) return -1e9; return (108 * Math.min(1, d / 8) + 46 * Math.min(1, d / 34) + 5 * Math.sin(along * 0.11 + q * 0.07)) * easy(along / 40) * easy((this.long - along) / 40) * (0.4 + 0.6 * g) }
  get moving() { return this.t >= 0 && this.t < this.warn + 1.5 + this.long / 118 }
}

/** bongkahan es: retak dulu, lalu jatuh dan melewati ketinggian jet tepat saat jet tiba */
export const DROP = { lead: 2.6, fall: 1.05, from: 178, r: 8 }
export class Ice { t = -1; hit = false; constructor(readonly s: number, public lat: number, readonly bridge: boolean) {}
  get y() { const u = (this.t - DROP.lead + DROP.fall) / DROP.fall, from = this.bridge ? BRIDGE.low + 8 : DROP.from; return u <= 0 ? from : Math.max(7, from - (from - 56) * u * u) }
  get falling() { return this.t > DROP.lead - DROP.fall && this.y > 7 } }

export class Pass {
  f = new Flight({ ...FRAME })
  phase: 'iring' | 'tunggu' | 'celah' | 'jatuh' | 'rusak' | 'selesai' = 'iring'
  time = 0; t = 0; s = 0; lat = 0; road = 0; hp = 5; safe = 0; hits = 0; checkpoint = 0
  /** detik menunggu, dan bunyi di radio sudah terdengar */ wt = 0; blip = false; fuel = 1
  /** celah miring dilewati bersih pada percobaan pertama */ clean = true
  /** Miring dan Rem: tombol ditahan, dan 0..1 kuatnya */ hold = false; tilt = 0; brake = false; slow = 0
  heaps: Heap[] = []; ices: Ice[] = []
  /** 0..1 kuatnya badai puncak di ketinggian jet, dan debu salju yang menutup pandangan */ storm = 0; dust = 0
  /** sayap luar: 0 terbentang, 1 rapat ke belakang. Rapat selama di celah, terbentang lagi sesudah keluar */ rapat = 0; private lajuRapat = 0
  /** setengah lebar yang terlihat sekarang (m); miring menyisakan tebal badannya */ get wing() { return lerp(BESAR * setengahLebar(this.rapat), 3.4, this.tilt) }
  /** skuadron di depan: letak di jalur, tersembunyi sesudah jauh */ lead = 0
  on: { bump?: () => void; crash?: () => void; meds?: () => void; wait?: () => void; blip?: (again: number) => void; /** early = pemain masuk sebelum ada bunyi */ go?: (early: boolean) => void; slide?: (n: number, h: Heap) => void; ice?: (b: Ice) => void; struck?: () => void; high?: () => void; crack?: () => void; through?: (clean: boolean) => void; out?: () => void } = {}
  private told = new Set<string>(); private heal = 0; private nag = 0; private calls = 0
  constructor(public level: Level) { this.reset() }

  /** laju, sayap, dan bantuannya sama dengan 2.3, tetapi di Pilot jet ikut dituntun sedikit */ get tune() { const s = TUNING[this.level].sneak, p = TUNING[this.level].pass; return { ...s, guide: p.guide, guard: p.guard } }
  get own() { return TUNING[this.level].pass }
  /** jarak ke celah miring di depan, atau 1e9 */
  get crack() { const d = CRACK.s - this.s; return d > -CRACK.long - 40 && d < 700 ? d : 1e9 }
  /** longsor yang sedang perlu dihindari */
  get danger() { return this.heaps.find(h => h.t >= 0 && this.s < h.s + h.long) ?? null }
  get flying() { return this.phase === 'iring' || this.phase === 'tunggu' || this.phase === 'celah' }

  reset(level = this.level, from = 0) {
    this.level = level; const s = FROM[from], f = (this.f = new Flight({ ...FRAME })), p = at(s), T = TUNING[level].slide
    this.phase = from === 0 ? 'iring' : from === 1 ? 'tunggu' : 'celah'; this.t = this.safe = this.tilt = this.slow = this.lat = this.nag = this.calls = 0; this.hold = this.brake = false; this.hp = this.own.hp; this.s = s; this.checkpoint = from; this.told.clear(); f.slot = f.sheer = true
    this.wt = 0; this.blip = from > 1; this.fuel = from > 0 ? 0.8 : 1; if (from < 3) this.clean = true; if (!from) this.time = this.hits = 0
    this.heaps = SLIDES.map(q => new Heap(q.s, q.side, q.long, q.susul ? Math.min(1, T.warn) : T.warn, this.own.free)); for (const h of this.heaps) if (h.s + h.long < s) h.t = 99
    this.ices = ICE.map(q => new Ice(q.s, q.lat, q.s > BRIDGE.s - 20 && q.s < BRIDGE.s + 200)); for (const b of this.ices) if (b.s < s) b.t = 99; this.storm = this.dust = this.lajuRapat = 0; this.rapat = from > 1 ? 1 : 0
    f.pos.set(p.x, 58, p.z); f.yaw = p.yaw; this.road = p.yaw; this.lead = from ? 1e6 : s + 150; f.speed = this.tune.cruise
  }
  private once(k: string) { if (this.told.has(k)) return false; this.told.add(k); return true }
  /** tanah atau timbunan salju */
  solid(x: number, z: number) { let h = heightAt(x, z); for (const b of this.heaps) if (b.t >= b.warn && Math.abs(this.s - b.s - b.long / 2) < b.long / 2 + 120) { const q = locate(x, z, this.s, 12); h = Math.max(h, b.height(q.s - b.s, q.lat * b.side)) } return h }

  step(dt: number, inp: Input) {
    const { f } = this; this.t += dt; this.time += dt; for (const h of this.heaps) if (h.t >= 0) h.t += dt; for (const b of this.ices) if (b.t >= 0) b.t += dt
    this.lead += (this.phase === 'iring' ? Math.max(0, this.s + 150 + 40 * Math.sin(this.time * 0.35) - this.lead) * damp(1.4, dt) + this.f.speed * dt * 0.96 : 150 * dt)
    { const mau = this.phase === 'celah' && this.s < CRACK.s + CRACK.long + 60 ? 1 : 0; this.lajuRapat += ((mau - this.rapat) * 9 - 6 * this.lajuRapat) * dt; this.rapat = clamp(this.rapat + this.lajuRapat * dt, 0, 1) }
    if (this.phase === 'jatuh') { f.fall(dt); return }
    const free = this.flying, wait = this.phase === 'tunggu', T = this.tune; let x = free ? inp.x : 0, y = free ? inp.y : 0
    const want = !free ? 0 : this.brake ? 1 : wait ? 0.55 : inp.burner ? 0 : T.ease * this.tight; this.slow = lerp(this.slow, want, damp(this.brake ? 6 : 2.5, dt))
    if (wait) [x, y] = this.circle(dt, x, y)
    else if (T.guide && free) f.yaw += wrap(this.road - f.yaw) * damp(T.guide * (1 - 0.7 * Math.abs(x)), dt)
    this.tilt = lerp(this.tilt, this.hold && free ? 1 : 0, damp(this.hold ? 7 : 5, dt)); f.frame.turn = FRAME.turn * (1 - 0.55 * this.tilt) * (1 + 0.22 * this.slow); f.frame.cruise = T.cruise * (1 - 0.42 * this.slow); if (this.slow > 0.3 && f.speed > f.frame.cruise) f.speed = lerp(f.speed, f.frame.cruise, damp(1.6, dt))
    // tanpa jari: jet mencari tinggi yang nyaman sendiri, supaya pemain cukup memikirkan kiri dan kanan
    if (free && Math.abs(y) < 0.08) y = clamp((f.pos.y - 56) / 90, -0.35, 0.35)
    f.step(dt, free ? { ...inp, x, y, top: false } : { ...inp, x: clamp(wrap(f.yaw - this.road) * 1.5, -0.6, 0.6), y: clamp((f.pos.y - 80) / 60, -0.4, 0.4), burner: false, top: false })
    // badai puncak: angin turun menekan jet, terasa pelan dulu lalu tidak terlawan
    const over = Math.max(0, f.pos.y - STORM.y); f.pos.y -= over * STORM.push * dt; if (over > 0) f.pitch -= Math.min(0.9, over * 0.03) * dt
    const was = this.storm; this.storm = lerp(this.storm, clamp((f.pos.y - STORM.y + 12) / 26, 0, 1), damp(5, dt)); if (free && was < 0.45 && this.storm >= 0.45) this.on.high?.()
    const q = locate(f.pos.x, f.pos.z, this.s, wait ? 40 : 7); this.s = q.s; this.lat = q.lat; this.road = q.yaw
    if (this.crack < 150) { const pull = clamp(-this.lat, -1, 1) * T.pull * dt; f.pos.x += Math.cos(this.road) * pull; f.pos.z -= Math.sin(this.road) * pull; f.yaw += wrap(this.road - f.yaw) * damp(T.pull * 0.12, dt) }
    this.safe = Math.max(0, this.safe - dt); if (!free) return
    if (this.hp < this.own.hp && (this.heal += dt) > T.heal) { this.hp++; this.heal = 0 }
    this.walls(dt); if (!this.flying) return
    if (this.phase === 'iring' && this.s > BOWL.s - 300) { this.phase = 'tunggu'; this.t = 0; this.checkpoint = 1; this.on.wait?.() }
    if (this.phase === 'tunggu') this.waiting(dt)
    if (this.phase === 'celah') this.gap(dt)
  }

  /** terbang berputar di cekungan. Tanpa jari jet memutar sendiri; dengan jari pemain bebas, asal tidak menabrak dindingnya. Mulut celah selalu boleh dimasuki */
  private circle(dt: number, x: number, y: number): [number, number] {
    const { f } = this, late = this.blip && this.calls > 2, dx = f.pos.x - BOWL.x, dz = f.pos.z - BOWL.z, r = Math.hypot(dx, dz) || 1, m = at(GAP + 60), toGap = Math.atan2(-(m.x - f.pos.x), -(m.z - f.pos.z)), aimed = Math.abs(wrap(toGap - f.yaw)) < 0.5 && Math.hypot(m.x - f.pos.x, m.z - f.pos.z) < 420
    const round = Math.atan2(-(-dz / r - (dx / r) * clamp((r - BOWL.turn) / 90, -1, 1.4)), -(dx / r - (dz / r) * clamp((r - BOWL.turn) / 90, -1, 1.4)))
    // sesudah lama dipanggil, jet diarahkan pelan ke mulut celah
    const goal = late ? toGap : round, hands = Math.min(1, Math.abs(x) * 2), wall = aimed || late ? 0 : smooth(235, 300, r)
    f.yaw += clamp(wrap((wall > 0 ? Math.atan2(dx, dz) : goal) - f.yaw), -1, 1) * Math.max((1 - hands) * (late ? 2.2 : 1.1), wall * 1.8) * dt; return [x * (1 - wall * 0.8), y]
  }
  private waiting(dt: number) {
    this.wt += dt; this.fuel = Math.max(0.12, this.fuel - dt * 0.013)
    if (!this.blip && this.wt > this.own.wait * (this.told.has('ulang') ? 0.35 : 1)) { this.blip = true; this.nag = 0; this.on.blip?.(0) }
    else if (this.blip && (this.nag += dt) > 8) { this.nag = 0; this.calls++; this.on.blip?.(this.calls) }
    if (Math.hypot(this.f.pos.x - BOWL.x, this.f.pos.z - BOWL.z) > BOWL.r - 25 && this.s > BOWL.s + 250 && Math.abs(this.lat) < half(GAP) + 30) { const early = !this.blip; this.blip = true; this.phase = 'celah'; this.t = 0; this.checkpoint = 2; this.on.go?.(early) }
  }
  private gap(_dt: number) {
    this.heaps.forEach((h, i) => { if (h.t < 0 && (SLIDES[i].susul ? this.s > SLIDES[i - 1].s + 40 : h.s - this.s < h.lead * Math.max(this.f.speed, this.tune.cruise * 0.8))) { h.t = 0; this.on.slide?.(i, h) } })
    // es: yang mengincar jet dikunci saat retaknya mulai, jadi berpindah selalu menolong
    this.ices.forEach(b => { if (b.t < 0 && b.s - this.s < DROP.lead * Math.max(this.f.speed, this.tune.cruise * 0.8)) { b.t = 0; b.lat = lerp(b.lat, clamp(this.lat, -34, 34), this.own.aim); this.on.ice?.(b) }
      if (b.falling && !b.hit && Math.abs(b.s - this.s) < 16 && Math.abs(b.lat - this.lat) < DROP.r + this.wing * 0.85 && Math.abs(b.y - this.f.pos.y) < 22) { b.hit = true; this.on.struck?.(); this.hurt(1) } })
    // debu: longsor yang baru turun mengembus ke jalur, menipis sesudah jet melewatinya
    const near = this.heaps.some(h => h.t > h.warn + 0.4 && h.t < 9 && this.s > h.s - 190 && this.s < h.s + h.long * 0.7); this.dust = lerp(this.dust, near ? this.own.dust : 0, damp(near ? 1.8 : 1.3, _dt))
    if (this.s > FROM[3] && this.checkpoint < 3) this.checkpoint = 3
    if (Math.abs(this.s - CRACK.s) < CRACK.long - 12 && this.tilt < 0.5) this.hurt(this.tune.gap) // celah ini hanya muat kalau jetnya miring
    if (this.crack < 460 && this.once('celah')) this.on.crack?.()
    if (this.s > CRACK.s + CRACK.long + 30 && this.once('lewat')) this.on.through?.(this.clean)
    if (this.s > END) { this.phase = 'selesai'; this.t = 0; this.on.out?.() }
  }
  /** 0..1 perlu melambat */
  get tight() { if (this.phase !== 'celah') return 0; return this.crack < 520 ? 1 : this.danger && Math.abs(this.danger.safe - this.lat) > 24 ? 0.8 : 0 }

  private hurt(n = 1) { this.heal = 0; if (this.safe) return; if (this.crack < 1e8) this.clean = false; this.safe = 1.5; this.hp -= n; this.hits++; if (this.hp <= 0) { this.phase = 'rusak'; this.t = 0; this.on.meds?.() } else this.on.bump?.() }
  private walls(dt: number) {
    const { f } = this, p = f.pos, T = this.tune, wing = this.wing, rx = Math.cos(f.yaw), rz = -Math.sin(f.yaw), fx = -Math.sin(f.yaw), fz = -Math.cos(f.yaw); let push = 0
    if (T.guard) for (const k of [-1, 1]) for (const d of [13, 20, 28]) if (this.solid(p.x + rx * d * k, p.z + rz * d * k) > p.y - 3) { const m = T.guard * (1.25 - d / 32) * dt; p.x -= rx * k * m; p.z -= rz * k * m; break }
    // jembatan salju: menyenggol dari bawah atau samping menurunkan hidungnya
    if (Math.abs(this.s - BRIDGE.s) < BRIDGE.long / 2 + 6 && p.y > BRIDGE.low - 4 && p.y < BRIDGE.high + 4 && this.phase === 'celah') { p.y -= 70 * dt; f.pitch = Math.min(f.pitch, -0.1); this.on.struck?.(); this.hurt(1) }
    for (const k of [-1, 1]) if (this.solid(p.x + rx * wing * k, p.z + rz * wing * k) > p.y - 3) push -= k
    const nose = this.solid(p.x + fx * 14, p.z + fz * 14) > p.y - 2; if (!push && !nose) return
    // menghantam lurus muka timbunan atau tebing dalam kecepatan penuh: dua kotak sekaligus, dan di Ace jatuh
    const front = nose && this.solid(p.x + fx * 30 + rx * 9, p.z + fz * 30 + rz * 9) > p.y && this.solid(p.x + fx * 30 - rx * 9, p.z + fz * 30 - rz * 9) > p.y && f.speed > 95 && !this.safe
    if (front && this.level === 'ace') { this.phase = 'jatuh'; this.t = 0; this.hits++; this.on.crash?.(); return }
    const heap = this.danger; if (!push) push = heap ? -heap.side : this.phase === 'tunggu' ? Math.sign((BOWL.x - p.x) * rx + (BOWL.z - p.z) * rz) || 1 : this.lat > 0 ? -1 : 1
    const m = 78 * dt * push; p.x += rx * m; p.z += rz * m; f.yaw -= push * 0.9 * dt; f.speed = Math.max(Math.min(f.speed, 82), f.speed - 55 * dt); this.hurt(this.crack < 200 && this.tilt < 0.5 ? T.gap : front && this.level === 'pilot' ? 2 : 1)
  }

  /** jalan yang aman, untuk petunjuk dan pilot uji */
  safeAt(s: number): { lat: number; y: number; tilt: boolean } {
    let lat = 0; const h = this.heaps.find(h => h.t >= 0 && s > h.s - 560 && s < h.s + h.long + 30); if (h) lat = h.safe
    for (const b of this.ices) if (b.t >= 0 && b.t < 9 && s > b.s - 330 && s < b.s + 20 && !(h && h.s < b.s)) { lat = b.lat > 0 ? Math.max(b.lat - 40, -34) : Math.min(b.lat + 40, 34); break }
    const c = CRACK.s - s; if (c < 420 && c > -CRACK.long - 40) lat = 0; return { lat, y: 56, tilt: c > -CRACK.long - 30 && c < CRACK.long + 70 }
  }
  /** percobaan ulang menunggu lebih singkat */
  again() { this.told.add('ulang') }
}
