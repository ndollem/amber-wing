// Aturan misi 3.2 tanpa DOM: pesawat besar membawa bangkai kapal di ujung kabel lewat fjord. Bebannya bandul: belokan mengayunnya, dan ayunan yang tepat waktu menghindari tembakan.
import * as THREE from 'three'
import { TUNING, type Level } from '../../difficulty'
import { ALAP, Flight, clamp, damp, lerp, type Input } from '../../flight'
import { CELL, N, fbm, heightAt, smooth, type Shape } from '../../world'
import { makePath } from '../jalur'
import { wrap } from '../m11/course'
import type { Shot } from '../m23/sneak'

const J = makePath([[2200, 10300], [2900, 9600], [3900, 9250], [4500, 8450], [4350, 7500], [4900, 6700], [5800, 6250], [6700, 5700], [7500, 5050], [8200, 4300], [8900, 3500], [9300, 2500], [9500, 1400]])
export const { at, locate, long: LONG, path, step: STEP } = J
/** musuh datang, dan bagian yang mereka jaga; lalu Meridian di laut lepas */
export const ENEMY = 4300, CALM = 8300, SHIP = { s: LONG - 900, deck: 19 }
/** titik ulang */
export const FROM = [500, ENEMY - 60, CALM - 150]
/** tiang karang: terlalu rendah untuk pesawat, tetapi bebannya bisa tersangkut */
export const ROCKS: { s: number; lat: number; r: number }[] = [{ s: 1350, lat: 30, r: 32 }, { s: 1950, lat: -34, r: 34 }, { s: 2550, lat: 32, r: 36 }, { s: 3150, lat: -30, r: 36 }, { s: 3750, lat: 28, r: 38 }, { s: CALM + 450, lat: -30, r: 36 }, { s: CALM + 1050, lat: 34, r: 38 }]
/** panjang kabel dan jari-jari bangkai */
export const CABLE = 44, SIZE = 12
const FLY = 98, G = 30

export const half = (s: number) => 118 + 16 * Math.sin(s / 520) - 14 * smooth(1700, 2100, s) * (1 - smooth(3500, 3900, s)) + 600 * smooth(CALM + 700, SHIP.s - 200, s)
export const fjord: Shape = H => {
  const D = new Float32Array(N * N).fill(1e9), S = new Float32Array(N * N), L = new Float32Array(N * N), R = 760, rc = Math.ceil(R / CELL)
  for (let p = 0; p < path.length; p += 2) { const q = path[p], ci = Math.round(q.x / CELL), cj = Math.round(q.z / CELL)
    for (let j = cj - rc; j <= cj + rc; j++) for (let i = ci - rc; i <= ci + rc; i++) { if (i < 0 || j < 0 || i >= N || j >= N) continue; const dx = i * CELL - q.x, dz = j * CELL - q.z, d = Math.hypot(dx, dz), k = j * N + i; if (d < D[k]) { D[k] = d; S[k] = p * STEP; L[k] = Math.cos(q.yaw) * dx - Math.sin(q.yaw) * dz } } }
  const sea = at(SHIP.s)
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const k = j * N + i, u = i / N, v = j / N, x = i * CELL, z = j * CELL, rough = fbm(u, v, 46, 3, 410), ridge = 1 - Math.abs(fbm(u, v, 9, 4, 420)) * 2.2, top = 300 + 170 * Math.max(0, ridge) + 130 * Math.max(0, fbm(u, v, 5, 3, 430)) + 30 * rough
    const e = (D[k] < 1e8 ? D[k] - half(S[k]) : 900) + rough * 34; let h = -26 + (232 + 40 * rough) * smooth(-10, 74, e) + (top - 206) * smooth(90, 420, e)
    // laut lepas di ujung, tempat Meridian menunggu
    const open = 1 - smooth(1500, 2300, Math.hypot(x - sea.x, z - sea.z) + rough * 300); h = h * (1 - open) + -40 * open
    if (D[k] < 200) for (const c of ROCKS) { const q = Math.hypot(L[k] - c.lat, S[k] - c.s) / c.r; if (q < 1.5) h = Math.max(h, 66 * (1 - smooth(0.62, 1.3, q)) - 24 * smooth(1, 1.5, q)) }
    H[k] = h
  }
}

const FRAME = { ...ALAP, cruise: 86, burner: 108, turn: 0.62, margin: 60, floor: 30, brave: 0, ceiling: 300 }
const v = new THREE.Vector3()
export class Tow {
  f = new Flight({ ...FRAME })
  phase: 'jalan' | 'musuh' | 'pulang' | 'putus' | 'selesai' = 'jalan'
  time = 0; t = 0; s = 0; lat = 0; road = 0; hp = 5; safe = 0; checkpoint = 0; brake = false; slow = 0
  /** kali bebannya menyentuh sesuatu, tembakan yang kena, dan yang dihindari */ knocks = 0; taken = 0; dodged = 0
  /** ayunan ke kanan (rad) dan lajunya, ayunan maju mundur, dan letak bebannya */ sway = 0; swayV = 0; fore = 0; foreV = 0; load = new THREE.Vector3()
  shot: Shot | null = null; fired = 0; next = 0
  /** tiga kapal di depan: 0 jatuh lebih dulu, 1 menyusul, 2 yang akhirnya pergi */ foes = [0, 1, 2].map(i => ({ pos: new THREE.Vector3(), yaw: 0, gone: 0, i })); /** kapal terakhir memandangi bangkai temannya */ gaze = 0
  on: { knock?: (what: 'karang' | 'dinding' | 'tembak') => void; cut?: () => void; enemy?: () => void; fire?: (n: number) => void; dodge?: (n: number) => void; bad?: () => void; down?: (i: number) => void; leave?: () => void; calm?: () => void; out?: () => void } = {}
  private heal = 0; private swung = 0
  constructor(public level: Level) { this.reset() }

  get tune() { return { ...TUNING[this.level].tow, guide: TUNING[this.level].pass.guide, guard: TUNING[this.level].pass.guard } }
  get flying() { return this.phase === 'jalan' || this.phase === 'musuh' || this.phase === 'pulang' }
  get now() { const n = this.shot; return !!n?.live && n.tti <= this.tune.early && n.tti >= this.tune.late }

  reset(level = this.level, from = 0) {
    this.level = level; const s = FROM[from], p = at(s), f = (this.f = new Flight({ ...FRAME })); this.phase = from === 0 ? 'jalan' : from === 1 ? 'musuh' : 'pulang'; this.t = this.safe = this.slow = this.lat = this.sway = this.swayV = this.fore = this.foreV = this.gaze = this.heal = this.swung = 0; this.brake = false; this.hp = this.tune.hp; this.s = s; this.checkpoint = from
    if (!from) this.time = this.knocks = this.taken = this.dodged = 0; this.shot = null; this.fired = 0; this.next = 7; f.slot = f.sheer = true; f.pos.set(p.x, FLY, p.z); f.yaw = this.road = p.yaw; f.speed = FRAME.cruise; this.foes.forEach(e => { e.gone = from === 2 ? 99 : 0 }); this.place(0); this.hang()
  }
  private hang() { const { f } = this, L = CABLE, side = Math.sin(this.sway) * L, back = Math.sin(this.fore) * L; this.load.set(f.pos.x + Math.cos(f.yaw) * side + Math.sin(f.yaw) * back, f.pos.y - 4 - Math.cos(this.sway) * Math.cos(this.fore) * L, f.pos.z - Math.sin(f.yaw) * side + Math.cos(f.yaw) * back) }

  /** tombol Ayun: beban dilempar ke samping. Di dalam jendela waktunya, cahayanya lewat di antara kabel dan perut pesawat */
  swing() {
    if (!this.flying || this.swung > 0) return false
    this.swung = 1.1; const n = this.shot, dir = this.sway > 0 ? -1 : 1; this.swayV += dir * 1.5
    if (n?.live && n.tti < 3) { if (this.now) { n.live = false; n.t = 0; this.dodged++; this.next = this.tune.rest; this.on.dodge?.(this.dodged) } else this.on.bad?.() } return true
  }

  step(dt: number, inp: Input) {
    const { f } = this, T = this.tune, free = this.flying; this.t += dt; if (free) this.time += dt; this.swung = Math.max(0, this.swung - dt); this.safe = Math.max(0, this.safe - dt)
    this.slow = lerp(this.slow, this.brake && free ? 1 : 0, damp(3, dt)); f.frame.cruise = FRAME.cruise * (1 - 0.38 * this.slow); let x = free ? inp.x : 0, y = free ? inp.y : 0
    if (T.guide && free) f.yaw += wrap(this.road - f.yaw) * damp(T.guide * 0.8 * (1 - 0.7 * Math.abs(x)), dt); if (Math.abs(y) < 0.08) y = clamp((f.pos.y - FLY) / 80, -0.3, 0.3); if (f.pos.y > FLY + 16) y = Math.max(y, 0.25)
    const yaw = f.yaw, was = f.speed; f.step(dt, free ? { ...inp, x, y, top: false } : { ...inp, x: clamp(wrap(f.yaw - this.road) * 1.5, -0.6, 0.6), y: clamp((f.pos.y - FLY) / 60, -0.3, 0.3), burner: false, top: false })
    const q = locate(f.pos.x, f.pos.z, this.s); this.s = q.s; this.lat = q.lat; this.road = q.yaw
    // bandul: belokan melempar beban keluar, mengerem melemparnya ke depan. Kabelnya meredam sedikit, lebih banyak di Kadet
    const right = (-wrap(f.yaw - yaw) / Math.max(dt, 1e-4)) * f.speed * T.pull, ahead = ((f.speed - was) / Math.max(dt, 1e-4)) * 0.5, n = 2, h = dt / n
    for (let i = 0; i < n; i++) { this.swayV += (-(G / CABLE) * Math.sin(this.sway) - (right / CABLE) * Math.cos(this.sway) - T.damp * this.swayV) * h; this.sway = clamp(this.sway + this.swayV * h, -1.25, 1.25); this.foreV += (-(G / CABLE) * Math.sin(this.fore) + (ahead / CABLE) * Math.cos(this.fore) - 0.6 * this.foreV) * h; this.fore = clamp(this.fore + this.foreV * h, -0.7, 0.7) }
    this.hang(); if (!free) return
    if (this.hp < T.hp && (this.heal += dt) > T.heal) { this.hp++; this.heal = 0 }
    this.touch(dt); if (!this.flying) return
    if (this.phase === 'jalan' && this.s > ENEMY) { this.phase = 'musuh'; this.t = 0; this.checkpoint = 1; this.next = 7; this.on.enemy?.() }
    if (this.phase === 'musuh') { this.fight(dt); if (this.fired >= T.shots && !this.shot && (this.gaze += dt) > 6.5) { this.phase = 'pulang'; this.t = 0; this.checkpoint = 2; this.on.calm?.() } else if (this.s > CALM) { this.phase = 'pulang'; this.checkpoint = 2; this.on.calm?.() } }
    this.place(dt); if (this.s > SHIP.s) { this.phase = 'selesai'; this.t = 0; this.on.out?.() }
  }

  private hurt(what: 'karang' | 'dinding' | 'tembak') { this.heal = 0; if (this.safe) return; this.safe = 1.6; this.hp--; if (what === 'tembak') this.taken++; else this.knocks++; if (this.hp <= 0) { this.phase = 'putus'; this.t = 0; this.on.cut?.() } else this.on.knock?.(what) }
  private touch(dt: number) {
    const { f, load } = this, p = f.pos, T = this.tune, rx = Math.cos(f.yaw), rz = -Math.sin(f.yaw)
    if (T.guard) for (const k of [-1, 1]) for (const d of [26, 40, 58]) if (heightAt(p.x + rx * d * k, p.z + rz * d * k) > load.y - 6) { const m = T.guard * (1.2 - d / 70) * dt; p.x -= rx * k * m; p.z -= rz * k * m; break }
    let push = 0; for (const k of [-1, 1]) if (heightAt(p.x + rx * 21 * k, p.z + rz * 21 * k) > p.y - 4) push -= k
    if (push || heightAt(p.x - Math.sin(f.yaw) * 24, p.z - Math.cos(f.yaw) * 24) > p.y - 4) { if (!push) push = this.lat > 0 ? -1 : 1; const m = 60 * dt * push; p.x += rx * m; p.z += rz * m; f.yaw -= push * 0.7 * dt; this.hurt('dinding') }
    // beban: jari-jarinya di empat arah
    for (const [a, b] of [[SIZE, 0], [-SIZE, 0], [0, SIZE], [0, -SIZE]]) if (heightAt(load.x + a, load.z + b) > load.y - SIZE * 0.6) { const q = locate(load.x, load.z, this.s), rock = ROCKS.some(c => Math.hypot(q.lat - c.lat, q.s - c.s) < c.r * 1.5), away = rock ? Math.sign(this.sway || 1) : -Math.sign(q.lat); this.swayV = away * Math.max(0.9, Math.abs(this.swayV) * 0.6); this.hurt(rock ? 'karang' : 'dinding'); break }
  }

  private place(dt: number) {
    const lead = 620 - 250 * smooth(0, 3, this.gaze) // kapal terakhir melambat, mendekat, memandang
    this.foes.forEach(e => { if (e.gone) e.gone += dt; const go = e.i === 2 ? smooth(3.4, 7, this.gaze) : 0, p = at(this.s + lead + (e.i === 1 ? 0 : 60), [-70, 0, 62][e.i] * (1 - 0.6 * smooth(0, 3, this.gaze)) + go * 320); e.pos.set(p.x, 118 + e.i * 14 + go * 260 + 6 * Math.sin(this.time * 0.8 + e.i * 2), p.z); e.yaw = p.yaw + Math.PI + go * 2.4 })
  }
  private fight(dt: number) {
    const n = this.shot, { f } = this, T = this.tune
    if (this.foes[1].gone === 0 && this.t > 5.2) { this.foes[1].gone = 0.01; this.on.down?.(1) }
    if (this.foes[0].gone === 0 && this.fired > Math.floor(T.shots / 2)) { this.foes[0].gone = 0.01; this.on.down?.(0) }
    if (n) { n.t += dt
      if (!n.live) { n.pos.addScaledVector(n.vel, dt); if (n.t > 1.6) { this.shot = null; if (this.fired >= T.shots) this.on.leave?.() } return }
      v.copy(this.load).lerp(f.pos, 0.35); n.pos.addScaledVector(f.vel, dt); const d = n.pos.distanceTo(v); n.tti = d / n.close
      if (d < n.close * dt || n.tti < 0.04) { this.shot = null; this.next = T.rest + 1; this.swayV += 0.7; this.hurt('tembak'); if (this.fired >= T.shots && this.flying) this.on.leave?.(); return }
      n.pos.addScaledVector(v.sub(n.pos).normalize(), n.close * dt); n.vel.copy(f.vel).addScaledVector(v, n.close); return }
    if (this.fired >= T.shots || (this.next -= dt) > 0) return
    const from = this.foes[2].pos.clone(), eta = T.eta * (this.fired ? 1 : 1.35); this.fired++; this.shot = { pos: from, vel: new THREE.Vector3(), close: from.distanceTo(this.load) / eta, tti: eta, t: 0, live: true }; this.on.fire?.(this.fired)
  }
  /** letak menyamping yang aman untuk bebannya */
  safeAt(s: number) { let lat = 0; for (const c of ROCKS) if (s > c.s - 380 && s < c.s + 60) lat = c.lat > 0 ? c.lat - c.r - 44 : c.lat + c.r + 44; return lat }
}
