// Aturan misi 4.4 Konferensi, tanpa DOM: mengikuti Leyla di antara balon, menjadi perisainya dari titik cahaya, lalu satu misil tanpa cincin yang tidak bisa dihentikan.
import * as THREE from 'three'
import { TUNING, type Level } from '../../difficulty'
import { ALAP, Flight, clamp, damp, lerp, type Input } from '../../flight'
import { rng } from '../../world'
import { Tempur, wrap, type Musuh } from '../tempur'
import { BALON, BATAS, MULAI, SB, at, jalan, locate, type Balon } from './lembah'

const FRAME = { ...ALAP, cruise: 78, burner: 108, turn: 0.8, margin: 22, floor: 12, brave: 0, ceiling: 205 }
export const BESAR = 0.78
export type Sisi = 'kiri' | 'kanan' | 'atas' | 'bawah'
export type Fase = 'balon' | 'kawal' | 'tenang' | 'misil' | 'ledak' | 'selesai' | 'gagal'
/** letak perisai terhadap Leyla: ke kanan dan ke atas (m) */ export const SLOT: Record<Sisi, [number, number]> = { kiri: [-50, 2], kanan: [50, 2], atas: [0, 42], bawah: [0, -36] }
export const LAMA = { /** cukup lama supaya "BELOK!" terbaca sebelum ledakan, dan tetap terlambat */ misil: 4.6, ledak: 8.5 }
export interface Serang { sisi: Sisi; /** sisa detik sampai tiba */ tti: number; musuh: Musuh; hidup: boolean; t: number }
const v = new THREE.Vector3(), w = new THREE.Vector3()

export class Kawal {
  f = new Flight({ ...FRAME }); T: Tempur; phase: Fase = 'balon'; t = 0; time = 0; s = 0; lat = 0; road = 0; checkpoint = 0
  leyla = { s: 0, lat: 0, pos: new THREE.Vector3(), yaw: 0, bank: 0, pitch: 0, hp: 5, sting: 0, ada: true }
  senggol = 0; kena = 0; tangkis = 0; /** Leyla pernah kena, juga di percobaan yang gagal */ pernah = false; private aman = 0; berat = 0; jauh = 0
  /** goyangan tiap balon sesudah tersenggol atau terkena gelombang ledakan */ goyang = new Float32Array(BALON.length)
  serang: Serang | null = null; ke = 0; private jeda = 0; private urut: Sisi[] = []; private seq = 0
  misil = { pos: new THREE.Vector3(), dir: new THREE.Vector3(0, 0, -1) }; ledak = new THREE.Vector3(); private told = new Set<string>()
  busy = () => false
  on: { senggol?(i: number): void; jauh?(): void; kawal?(): void; serang?(s: Serang): void; tangkis?(): void; tembus?(aku: boolean): void; tenang?(): void; misil?(): void; ledak?(): void; bunyi?(): void; sunyi?(): void; out?(): void; gagal?(): void } = {}
  constructor(public level: Level) { this.T = new Tempur(this.f, TUNING[level].hold); this.reset() }
  get tune() { return TUNING[this.level].balon }
  get terbang() { return this.phase === 'balon' || this.phase === 'kawal' || this.phase === 'tenang' || this.phase === 'misil' }
  private once(k: string) { if (this.told.has(k)) return false; this.told.add(k); return true }
  reset(level = this.level, from = 0) {
    this.level = level; this.checkpoint = from; if (!from) { this.pernah = false; this.time = this.senggol = this.kena = this.tangkis = 0 } this.phase = from ? 'kawal' : 'balon'; this.t = this.aman = this.berat = this.jauh = this.ke = this.seq = 0; this.told.clear(); this.goyang.fill(0); this.serang = null; this.jeda = 3.5
    const f = (this.f = new Flight({ ...FRAME })), s = from ? SB : MULAI, l = this.leyla, p = at(s), j = jalan(s); f.slot = f.sheer = true; Object.assign(l, { s: s + 60, hp: this.tune.hp, sting: 0, ada: true, bank: 0 }); f.pos.set(at(s, j.lat).x, j.y + 4, at(s, j.lat).z); f.yaw = this.road = p.yaw; f.speed = 78; this.s = s; this.T = new Tempur(f, TUNING[level].hold); this.T.on = this.kait; this.pesawat(0)
    const r = rng(9 + from), S: Sisi[] = ['kiri', 'kanan', 'atas', 'bawah']; this.urut = ['kanan']; while (this.urut.length < this.tune.jumlah) { const n = S[Math.floor(r() * 4)]; if (n !== this.urut[this.urut.length - 1]) this.urut.push(n) }
  }
  kait: Tempur['on'] = {}
  pasang(o: Tempur['on']) { this.kait = o; this.T.on = o }
  /** letak balon sekarang; yang menyusul baru naik saat rombongan mendekat */
  balon(i: number, o: THREE.Vector3) { const b = BALON[i], p = at(b.s, b.lat + this.goyang[i] * 4 * Math.sin(this.time * 5)); const naik = b.susul ? clamp((620 - (b.s - this.s)) / 420, 0, 1) : 1, k = naik * naik * (3 - 2 * naik); return o.set(p.x, lerp(4, b.y, k) + b.ayun * Math.sin(this.time * 0.5 + b.ph), p.z) }
  nyala(b: Balon) { return b.susul && b.s - this.s < 640 && b.s - this.s > 180 ? 1 : Math.cos(this.time * 0.5 + b.ph) > 0.3 ? 1 : 0 }
  /** tempat menghalangi, dan apakah pemain sudah di sana */
  tempat(sisi: Sisi, o: THREE.Vector3) { const l = this.leyla, [x, y] = SLOT[sisi], p = at(this.s, l.lat + x); return o.set(p.x, l.pos.y + y, p.z) }
  get diTempat() { const n = this.serang; if (!n?.hidup) return false; this.tempat(n.sisi, w); return Math.hypot(w.x - this.f.pos.x, w.z - this.f.pos.z) < this.tune.lebar && Math.abs(w.y - this.f.pos.y) < this.tune.lebar }
  rolled() { if (this.serang?.hidup && this.diTempat) { const n = this.T.shot; if (n) n.tti = this.serang.tti; this.T.rolled(); if (n && !n.live) { this.serang.hidup = false; this.tangkis++; n.vel.copy(this.f.vel).add(v.set(Math.cos(this.road) * 160 * (SLOT[this.serang.sisi][0] || 40), 60, -Math.sin(this.road) * 160 * (SLOT[this.serang.sisi][0] || 40)).multiplyScalar(0.02)); this.on.tangkis?.(); this.usai() } } }
  private usai() { this.jeda = this.tune.jeda; const m = this.serang!.musuh; m.state = 'mundur'; m.t = 0 }

  step(dt: number, inp: Input) {
    const { f, T, leyla: l } = this; this.t += dt; if (this.phase !== 'gagal' && this.phase !== 'selesai') this.time += dt; this.aman = Math.max(0, this.aman - dt); this.berat = Math.max(0, this.berat - dt)
    for (let i = 0; i < this.goyang.length; i++) if (this.goyang[i]) this.goyang[i] = Math.max(0, this.goyang[i] - dt * 0.3)
    this.pesawat(dt)
    // Camar menyamakan lajunya dengan pesawat Leyla; pemain cukup mengemudi ke samping dan ke atas
    const bebas = this.terbang, gap = l.s - this.s, mau = this.phase === 'balon' ? 88 : this.phase === 'kawal' ? 24 : 120; f.power = (1 + clamp((gap - mau) / 90, -0.42, 0.5)) * (this.berat ? 0.8 : 1); f.step(dt, bebas ? { ...inp, burner: inp.burner && gap > mau - 20 } : { ...inp, x: clamp(wrap(f.yaw - this.road) * 1.5 + this.lat / 160, -0.6, 0.6), y: clamp((f.pos.y - 120) / 90, -0.4, 0.4), burner: false });
    if (this.phase === 'kawal' && bebas) { const e = wrap(this.road - f.yaw); f.yaw += clamp(e, -1, 1) * dt * 0.9 * (1 - 0.7 * Math.abs(inp.x)) } else if (bebas && this.tune.tuntun) { const j = jalan(this.s + 110), p = at(this.s + 110, j.lat), e = wrap(Math.atan2(-(p.x - f.pos.x), -(p.z - f.pos.z)) - f.yaw); f.yaw += clamp(e, -0.6, 0.6) * dt * this.tune.tuntun * (1 - 0.7 * Math.abs(inp.x)); if (Math.abs(inp.y) < 0.1) f.pos.y += clamp(j.y - f.pos.y, -20, 20) * dt * 0.35 * this.tune.tuntun }
    const q = locate(f.pos.x, f.pos.z, this.s, 12); this.s = q.s; this.lat = q.lat; this.road = q.yaw; const lebih = Math.abs(q.lat) - BATAS; if (lebih > 0) { const k = Math.sign(q.lat), m = Math.min(70, lebih * 2.2) * dt; f.pos.x -= Math.cos(q.yaw) * k * m; f.pos.z += Math.sin(q.yaw) * k * m; f.yaw += k * dt * Math.min(0.8, lebih * 0.03) }
    T.step(dt, false); if (bebas) this.balonan()
    if (this.phase === 'balon') { this.jauh = gap > 230 || Math.abs(this.lat - l.lat) > 120 || f.pos.y - l.pos.y > 75 ? this.jauh + dt : 0; if (this.jauh > 3) { this.jauh = -5; this.on.jauh?.() } if (l.s > SB) { this.phase = 'kawal'; this.checkpoint = 1; this.t = 0; this.jeda = 4; this.on.kawal?.() } }
    else if (this.phase === 'kawal') this.perisai(dt)
    else if (this.phase === 'tenang') { if ((this.t > 3.5 && !this.busy()) || this.t > 14) { this.phase = 'misil'; this.t = 0; this.misil.pos.copy(f.pos).add(v.set(Math.sin(f.yaw) * 460 + Math.cos(f.yaw) * 60, 26, Math.cos(f.yaw) * 460 - Math.sin(f.yaw) * 60)); this.on.misil?.() } }
    else if (this.phase === 'misil') { const n = this.misil, sisa = Math.max(0.02, LAMA.misil - this.t); v.subVectors(l.pos, n.pos); n.dir.copy(v).normalize(); n.pos.addScaledVector(v, Math.min(1, dt / sisa)); if (this.t >= LAMA.misil) { this.phase = 'ledak'; this.t = 0; l.ada = false; this.ledak.copy(l.pos); BALON.forEach((b, i) => { const d = Math.hypot(b.s - l.s, b.lat - l.lat); if (d < 420) this.goyang[i] = 1.6 * (1 - d / 420) + 0.3 }); this.on.ledak?.() } }
    else if (this.phase === 'ledak') { if (this.t > 0.5 && this.once('bunyi')) this.on.bunyi?.(); if (this.t > 2.6 && this.once('sunyi')) this.on.sunyi?.(); if (this.t > LAMA.ledak) { this.phase = 'selesai'; this.t = 0; this.on.out?.() } }
  }
  private pesawat(dt: number) {
    const l = this.leyla; l.sting = Math.max(0, l.sting - dt); const gap = l.s - this.s, laju = 74 * (gap > 260 ? clamp(1 - (gap - 260) / 260, 0.12, 1) : 1); l.s += laju * dt; const j = jalan(l.s), lat = this.phase === 'balon' ? j.lat : j.lat * 0.5, depan = this.phase === 'tenang' || this.phase === 'misil', y = depan ? this.f.pos.y + 7 : this.phase === 'balon' ? j.y : lerp(j.y, 112, 0.6)
    l.lat = dt ? lerp(l.lat, depan ? clamp(this.lat, -70, 70) : lat, damp(1.2, dt)) : lat; const p = at(l.s, l.lat), lama = l.pos.clone(); l.pos.set(p.x, dt ? lerp(l.pos.y, y, damp(1.2, dt)) : y, p.z); if (!dt) { l.yaw = p.yaw; return } const yaw = Math.atan2(-(l.pos.x - lama.x), -(l.pos.z - lama.z)), e = wrap(yaw - l.yaw); l.yaw += e * damp(3, dt); l.bank = lerp(l.bank, clamp(e * 6, -0.6, 0.6), damp(2.5, dt)); l.pitch = lerp(l.pitch, clamp((l.pos.y - lama.y) / Math.max(0.1, laju * dt), -0.3, 0.3), damp(3, dt))
  }
  private balonan() { const { f } = this; if (this.aman) return; for (let i = 0; i < BALON.length; i++) { const b = BALON[i]; if (Math.abs(b.s - this.s) > 45) continue; this.balon(i, v); const y = v.y + 13.5 * b.besar, dx = f.pos.x - v.x, dy = f.pos.y - y, dz = f.pos.z - v.z, R = 8 * b.besar + 8 + this.tune.longgar; if (dx * dx + dz * dz + dy * dy < R * R) { this.aman = 1.6; this.berat = 1; this.senggol++; this.goyang[i] = 1.4; const d = Math.hypot(dx, dz) || 1; f.pos.x += (dx / d) * 4; f.pos.z += (dz / d) * 4; this.on.senggol?.(i); return } } }
  private perisai(dt: number) {
    const { T, leyla: l } = this, n = this.serang, K = this.tune
    if (n) { const m = n.musuh, [x, y] = SLOT[n.sisi]; n.t += dt; if (m.state !== 'mundur') { const p = at(l.s + 150, l.lat + x * 2.3); m.pos.lerp(v.set(p.x, l.pos.y + y * 2.1 + 6, p.z), damp(1.6, dt)); m.yaw = Math.atan2(-(l.pos.x - m.pos.x), -(l.pos.z - m.pos.z)) } }
    if (n?.hidup) {
      n.tti -= dt; const s = T.shot; if (s) { s.close = 1e-3; s.tti = this.diTempat ? n.tti : 9; this.tempat(n.sisi, w); const di = this.diTempat ? this.f.pos : w; s.pos.lerpVectors(di, n.musuh.pos, clamp(n.tti / K.tiba, 0, 1)); s.vel.copy(this.f.vel) }
      if (n.tti <= 0) { const aku = this.diTempat; n.hidup = false; T.shot = null; l.hp -= aku ? 0.75 : 1; this.pernah = true; l.sting = 1; if (aku) { this.berat = 2.4; this.kena++ } this.on.tembus?.(aku); this.usai(); if (l.hp <= 0) { this.phase = 'gagal'; this.t = 0; this.on.gagal?.() } } return
    }
    if ((this.jeda -= dt) > 0) return
    if (this.ke >= this.urut.length) { this.phase = 'tenang'; this.t = 0; T.mundurkan(); this.on.tenang?.(); return }
    const sisi = this.urut[this.ke++], [x, y] = SLOT[sisi], p = at(l.s + 200, l.lat + x * 9), m = T.tambah('kecil', v.set(p.x, l.pos.y + y * 7, p.z), { state: 'diam', sasaran: false }), lama = K.tiba * (this.ke === 1 ? 1.35 : 1); this.serang = { sisi, tti: lama, musuh: m, hidup: true, t: 0 }; this.seq++; T.tembak(m); if (T.shot) T.shot.close = 1e-3; this.on.serang?.(this.serang)
  }
}

export interface Habit { shake: number; lag: number; at: number; spread: number; diam?: boolean; tinggi?: boolean; tanpaRoll?: boolean }
export const HABITS: Record<string, Habit> = { rapi: { shake: 0, lag: 0, at: 0.5, spread: 0 }, biasa: { shake: 0.14, lag: 0.12, at: 0.55, spread: 0.45 }, jempol: { shake: 0.22, lag: 0.26, at: 0.6, spread: 0.7 }, kikuk: { shake: 0.32, lag: 0.4, at: 0.6, spread: 0.9 }, tahan: { shake: 0.1, lag: 0.12, at: 0, spread: 0, tanpaRoll: true }, tinggi: { shake: 0.1, lag: 0.1, at: 0.5, spread: 0.2, tinggi: true }, diam: { shake: 0, lag: 0, at: 0, spread: 0, diam: true } }
export function makePilot(g: Kawal, h: Habit, roll: () => void, seed = 1) {
  let t = 0, r = seed * 7919, id: unknown = null, when = 0; const late: Input[] = [], rnd = () => (r = (r * 16807) % 2147483647) / 2147483647
  return (dt: number): Input => {
    t += dt; const { f } = g, n = g.serang, o: Input = { x: 0, y: 0, ax: 0, ay: 0, burner: false, top: false, cockpit: false }; if (h.diam) return o
    if (n?.hidup && n !== id) { id = n; when = h.at + (rnd() - 0.5) * h.spread } if (n?.hidup && !h.tanpaRoll && n.tti < when && g.diTempat && !f.rollWait) roll()
    let p = at(g.s + 95, jalan(g.s + 95).lat), y = jalan(g.s + 60).y; if (g.phase === 'kawal') { const [dx, dy] = n?.hidup ? SLOT[n.sisi] : [0, 14]; p = at(g.s + 70, g.leyla.lat + dx); y = g.leyla.pos.y + dy } if (h.tinggi) y = 400
    const e = wrap(Math.atan2(-(p.x - f.pos.x), -(p.z - f.pos.z)) - f.yaw), s = (k: number) => h.shake * Math.sin(t * k + seed) * Math.sin(t * k * 0.4 + seed * 2); o.x = clamp(-e * (h.lag > 0.2 ? 1.8 : 2.8) + s(2.1), -1, 1); o.y = clamp((f.pos.y - y) / 38 + s(1.7), -1, 1); if (!h.lag) return o; late.push(o); return late.length > h.lag / dt ? late.shift()! : late[0]
  }
}
