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
/** rintangan batu. satu = karang di satu sisi; pasang = dua karang, bebannya harus lewat di tengah; lengkung = dua pilar tinggi yang disambung batu di atas: pesawat dan bebannya lewat di dalamnya */
export interface Batu { jenis: 'satu' | 'pasang' | 'lengkung'; s: number; lat: number }
export const BATU: Batu[] = [{ jenis: 'satu', s: 1300, lat: 30 }, { jenis: 'pasang', s: 1880, lat: 0 }, { jenis: 'satu', s: 2430, lat: -32 }, { jenis: 'lengkung', s: 3010, lat: 0 }, { jenis: 'pasang', s: 3560, lat: -24 }, { jenis: 'satu', s: 4060, lat: 28 }, { jenis: 'pasang', s: CALM + 420, lat: 22 }, { jenis: 'lengkung', s: CALM + 980, lat: -6 }, { jenis: 'satu', s: CALM + 1480, lat: 30 }]
/** karang tunggal yang membentuk tiap rintangan. tinggi 66: pesawat lewat di atasnya, bebannya tidak. tinggi 170: pilar */
export const ROCKS: { s: number; lat: number; r: number; h: number }[] = BATU.flatMap(b => b.jenis === 'satu' ? [{ s: b.s, lat: b.lat, r: 34, h: 66 }] : [-1, 1].map(k => b.jenis === 'pasang' ? { s: b.s, lat: b.lat + k * 51, r: 28, h: 66 } : { s: b.s, lat: b.lat + k * 60, r: 25, h: 170 }))
/** angin yang turun dari lembah samping dan mendorong bangkainya: dari s sampai s, dan arahnya (1 = ke kanan) */
export const ANGIN = [{ from: 1480, to: 1800, dir: -1 }, { from: 2560, to: 2930, dir: 1 }, { from: 3640, to: 4000, dir: -1 }, { from: CALM + 540, to: CALM + 900, dir: 1 }]
/** pola tembakan. depan = satu dari depan; samping = dari sisi, datangnya lebih cepat; dua dan tiga = beruntun, tiap cahaya punya cincinnya sendiri */
export type Pola = 'depan' | 'samping' | 'dua' | 'tiga'
export const JEDA = 1.7
/** panjang kabel dan jari-jari bangkai */
export const CABLE = 44, SIZE = 10
const FLY = 98, G = 30

export const half = (s: number) => 118 + 16 * Math.sin(s / 520) - 14 * smooth(1700, 2100, s) * (1 - smooth(3500, 3900, s)) + 600 * smooth(CALM + 1650, SHIP.s - 200, s)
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
    if (D[k] < 200) for (const c of ROCKS) { const q = Math.hypot(L[k] - c.lat, S[k] - c.s) / c.r; if (q < 1.5) h = Math.max(h, c.h * (1 - smooth(0.62, 1.3, q)) - 24 * smooth(1, 1.5, q)) }
    H[k] = h
  }
}

const FRAME = { ...ALAP, cruise: 86, burner: 108, turn: 0.62, margin: 60, floor: 30, brave: 0, ceiling: 300 }
const v = new THREE.Vector3()
/** geseran menghindar: jauhnya (m) dan lamanya (detik) */
export const DASH = { jauh: 24, lama: 0.95 }
const halus = (u: number) => u * u * u * (u * (u * 6 - 15) + 10)
export class Tow {
  f = new Flight({ ...FRAME })
  phase: 'jalan' | 'musuh' | 'pulang' | 'putus' | 'selesai' = 'jalan'
  time = 0; t = 0; s = 0; lat = 0; road = 0; hp = 5; safe = 0; checkpoint = 0; brake = false; slow = 0
  /** kali bebannya menyentuh sesuatu, tembakan yang kena, dan yang dihindari */ knocks = 0; taken = 0; dodged = 0
  /** ayunan ke kanan (rad) dan lajunya, ayunan maju mundur, dan letak bebannya */ sway = 0; swayV = 0; fore = 0; foreV = 0; load = new THREE.Vector3()
  shot: Shot | null = null; /** tembakan beruntun berikutnya, sudah terbang tetapi belum punya cincin */ queue: Shot[] = []; fired = 0; next = 0
  /** geseran menghindar: pesawatnya yang memulai, bebannya menyusul karena beratnya */ dash = { t: 9, dir: 1 }
  /** angin pada bangkai, -1..1 */ wind = 0; private zone = -1
  /** tiga kapal di depan: 0 jatuh lebih dulu, 1 menyusul, 2 yang akhirnya pergi */ foes = [0, 1, 2].map(i => ({ pos: new THREE.Vector3(), yaw: 0, gone: 0, i })); /** kapal terakhir memandangi bangkai temannya */ gaze = 0
  on: { knock?: (what: 'karang' | 'dinding' | 'tembak') => void; cut?: () => void; enemy?: () => void; fire?: (n: number, pola?: Pola) => void; dodge?: (n: number) => void; gust?: (dir: number) => void; bad?: () => void; down?: (i: number) => void; leave?: () => void; calm?: () => void; out?: () => void } = {}
  private heal = 0; private swung = 0; private volley = 0
  /** kemiringan badan saat bergeser (rad), untuk gambarnya */
  get lean() { const u = this.dash.t / DASH.lama; return u >= 1 ? 0 : -this.dash.dir * 0.52 * Math.sin(Math.PI * Math.min(1, u * 1.15)) * (u > 0.87 ? 0 : 1) }
  constructor(public level: Level) { this.reset() }

  get tune() { return { ...TUNING[this.level].tow, guide: TUNING[this.level].pass.guide, guard: TUNING[this.level].pass.guard } }
  get flying() { return this.phase === 'jalan' || this.phase === 'musuh' || this.phase === 'pulang' }
  get now() { const n = this.shot; return !!n?.live && n.tti <= this.tune.early && n.tti >= this.tune.late }

  reset(level = this.level, from = 0) {
    this.level = level; const s = FROM[from], p = at(s), f = (this.f = new Flight({ ...FRAME })); this.phase = from === 0 ? 'jalan' : from === 1 ? 'musuh' : 'pulang'; this.t = this.safe = this.slow = this.lat = this.sway = this.swayV = this.fore = this.foreV = this.gaze = this.heal = this.swung = 0; this.brake = false; this.hp = this.tune.hp; this.s = s; this.checkpoint = from
    if (!from) this.time = this.knocks = this.taken = this.dodged = 0; this.shot = null; this.queue = []; this.dash = { t: 9, dir: 1 }; this.wind = 0; this.zone = -1; this.volley = 0; this.fired = 0; this.next = 7; f.slot = f.sheer = true; f.pos.set(p.x, FLY, p.z); f.yaw = this.road = p.yaw; f.speed = FRAME.cruise; this.foes.forEach(e => { e.gone = from === 2 ? 99 : 0 }); this.place(0); this.hang()
  }
  private hang() { const { f } = this, L = CABLE, side = Math.sin(this.sway) * L, back = Math.sin(this.fore) * L; this.load.set(f.pos.x + Math.cos(f.yaw) * side + Math.sin(f.yaw) * back, f.pos.y - 4 - Math.cos(this.sway) * Math.cos(this.fore) * L, f.pos.z - Math.sin(f.yaw) * side + Math.cos(f.yaw) * back) }

  /** tombol Ayun: Camar memiringkan badan dan bergeser ke samping. Kabelnya menegang, bangkainya tertinggal oleh beratnya lalu menyusul, dan cahayanya lewat di sela yang terbuka di antara keduanya */
  swing() {
    if (!this.flying || this.swung > 0) return false
    this.swung = 1.0; const n = this.shot, side = Math.abs(this.lat) > 16 ? -Math.sign(this.lat) : Math.abs(this.f.sx) > 0.2 ? Math.sign(this.f.sx) : -this.dash.dir; this.dash = { t: 0, dir: side || 1 }
    if (n?.live && n.tti < 3) { if (this.now) { n.live = false; n.t = 0; this.dodged++; const f = this.f; n.vel.x -= Math.cos(f.yaw) * this.dash.dir * 16; n.vel.z += Math.sin(f.yaw) * this.dash.dir * 16; this.on.dodge?.(this.dodged) } else this.on.bad?.() } return true
  }

  step(dt: number, inp: Input) {
    const { f } = this, T = this.tune, free = this.flying; this.t += dt; if (free) this.time += dt; this.swung = Math.max(0, this.swung - dt); this.safe = Math.max(0, this.safe - dt)
    this.slow = lerp(this.slow, this.brake && free ? 1 : 0, damp(3, dt)); f.frame.cruise = FRAME.cruise * (1 - 0.38 * this.slow); let x = free ? inp.x : 0, y = free ? inp.y : 0
    if (T.guide && free) f.yaw += wrap(this.road - f.yaw) * damp(T.guide * 0.8 * (1 - 0.7 * Math.abs(x)), dt); if (Math.abs(y) < 0.08) y = clamp((f.pos.y - FLY) / 80, -0.3, 0.3); if (f.pos.y > FLY + 16) y = Math.max(y, 0.25)
    const yaw = f.yaw, was = f.speed; f.step(dt, free ? { ...inp, x, y, top: false } : { ...inp, x: clamp(wrap(f.yaw - this.road) * 1.5, -0.6, 0.6), y: clamp((f.pos.y - FLY) / 60, -0.3, 0.3), burner: false, top: false })
    // geseran: letaknya mengikuti lengkung halus, dan percepatannya diteruskan ke bandul. Jadi bangkai bergerak karena ditarik kabel, bukan karena diberi laju
    const D = this.dash, u0 = Math.min(1, D.t / DASH.lama), u1 = Math.min(1, (D.t += dt) / DASH.lama), geser = D.dir * DASH.jauh * (halus(u1) - halus(u0)), tarik = u0 < 1 ? (D.dir * DASH.jauh * 60 * u0 * (1 - u0) * (1 - 2 * u0)) / DASH.lama ** 2 : 0
    f.pos.x += Math.cos(this.road) * geser; f.pos.z -= Math.sin(this.road) * geser
    const g = ANGIN.findIndex(a => this.s > a.from && this.s < a.to), a = ANGIN[g]; if (g !== this.zone) { this.zone = g; if (a) this.on.gust?.(a.dir) } this.wind = a ? a.dir * smooth(a.from, a.from + 70, this.s) * (1 - smooth(a.to - 70, a.to, this.s)) * (0.8 + 0.2 * Math.sin(this.time * 2.3)) : 0
    const q = locate(f.pos.x, f.pos.z, this.s); this.s = q.s; this.lat = q.lat; this.road = q.yaw
    // bandul: belokan melempar beban keluar, mengerem melemparnya ke depan. Kabelnya meredam sedikit, lebih banyak di Kadet
    const right = (-wrap(f.yaw - yaw) / Math.max(dt, 1e-4)) * f.speed * T.pull + tarik * 0.9 - this.wind * T.gust, ahead = ((f.speed - was) / Math.max(dt, 1e-4)) * 0.5, n = 2, h = dt / n
    for (let i = 0; i < n; i++) { this.swayV += (-(G / CABLE) * Math.sin(this.sway) - (right / CABLE) * Math.cos(this.sway) - T.damp * this.swayV) * h; this.sway = clamp(this.sway + this.swayV * h, -1.25, 1.25); this.foreV += (-(G / CABLE) * Math.sin(this.fore) + (ahead / CABLE) * Math.cos(this.fore) - 0.6 * this.foreV) * h; this.fore = clamp(this.fore + this.foreV * h, -0.7, 0.7) }
    this.hang(); if (!free) return
    if (this.hp < T.hp && (this.heal += dt) > T.heal) { this.hp++; this.heal = 0 }
    this.touch(dt); if (!this.flying) return
    if (this.phase === 'jalan' && this.s > ENEMY) { this.phase = 'musuh'; this.t = 0; this.checkpoint = 1; this.next = 7; this.on.enemy?.() }
    if (this.phase === 'musuh') { this.fight(dt); if (this.volley >= T.pola.length && !this.shot && (this.gaze += dt) > 6.5) { this.phase = 'pulang'; this.t = 0; this.checkpoint = 2; this.on.calm?.() } else if (this.s > CALM) { this.phase = 'pulang'; this.checkpoint = 2; this.on.calm?.() } }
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
  /** berapa cahaya di satu pola */
  static isi(p: Pola) { return p === 'dua' ? 2 : p === 'tiga' ? 3 : 1 }
  get shots() { return this.tune.pola.reduce((n, p) => n + Tow.isi(p), 0) }
  private fight(dt: number) {
    const { f } = this, T = this.tune, lepas = (n: Shot) => { v.copy(this.load).lerp(f.pos, 0.35); n.pos.addScaledVector(f.vel, dt); const d = n.pos.distanceTo(v); n.tti = d / n.close; if (d < n.close * dt || n.tti < 0.04) return true; n.pos.addScaledVector(v.sub(n.pos).normalize(), n.close * dt); n.vel.copy(f.vel).addScaledVector(v, n.close); return false }
    if (this.foes[1].gone === 0 && this.t > 5.2) { this.foes[1].gone = 0.01; this.on.down?.(1) }
    if (this.foes[0].gone === 0 && this.volley > Math.floor(T.pola.length / 2)) { this.foes[0].gone = 0.01; this.on.down?.(0) }
    for (const q of this.queue) { q.t += dt; lepas(q) }
    const n = this.shot; if (n) { n.t += dt
      if (!n.live) { n.pos.addScaledVector(n.vel, dt); if (n.t > (this.queue.length ? 0.35 : 1.6)) this.maju() ; return }
      if (lepas(n)) { this.swayV += 0.5; this.hurt('tembak'); if (this.flying) this.maju() } return }
    if (this.volley >= T.pola.length || (this.next -= dt) > 0) return
    const pola = T.pola[this.volley++], isi = Tow.isi(pola), sisi = pola === 'samping' ? (this.volley % 2 ? 1 : -1) : 0, from = sisi ? this.foes[2].pos.clone().set(f.pos.x + Math.cos(f.yaw) * sisi * 330 - Math.sin(f.yaw) * 240, 150, f.pos.z - Math.sin(f.yaw) * sisi * 330 - Math.cos(f.yaw) * 240) : this.foes[2].pos.clone(), eta = T.eta * (this.volley === 1 ? 1.35 : pola === 'samping' ? 0.82 : 1)
    const buat = (k: number): Shot => { const e = eta + k * JEDA; return { pos: from.clone(), vel: new THREE.Vector3(), close: from.distanceTo(this.load) / e, tti: e, t: 0, live: true } }
    this.shot = buat(0); this.queue = Array.from({ length: isi - 1 }, (_, k) => buat(k + 1)); this.fired++; this.on.fire?.(this.fired, pola)
  }
  /** cahaya berikutnya dalam rentetan, atau jeda sampai pola berikutnya */
  private maju() { const n = this.queue.shift() ?? null; this.shot = n; if (n) { this.fired++; this.on.fire?.(this.fired) } else { this.next = this.tune.rest; if (this.volley >= this.tune.pola.length) this.on.leave?.() } }
  /** letak menyamping yang aman untuk bebannya */
safeAt(s: number) { let lat = 0; for (const b of BATU) if (s > b.s - 380 && s < b.s + 60) lat = b.jenis === 'satu' ? (b.lat > 0 ? b.lat - 78 : b.lat + 78) : b.lat; return lat }
  /** rintangan berikutnya di depan, untuk peringatannya */
  get ahead() { return BATU.find(b => this.s > b.s - 420 && this.s < b.s + 10) ?? null }
}
