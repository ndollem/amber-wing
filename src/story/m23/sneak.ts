// Aturan misi 2.3 tanpa DOM: menyelinap di bawah radar mengikuti Raka, salam sayap, celah miring, laguna, lalu lari. Bisa diterbangkan pilot uji di Node.
import * as THREE from 'three'
import { sikap } from '../../laguna/sikap'
import { TUNING, type Level } from '../../difficulty'
import { ALAP, Flight, clamp, damp, lerp, type Input } from '../../flight'
import { heightAt, smooth } from '../../world'
import { wrap } from '../m11/course'
import { ARCHES, CRACK, FORKS, LONG, STACKS, at, half, locate } from './karst'

/** Walet: cepat, lincah, ringkih */
const FRAME = { ...ALAP, cruise: 122, burner: 164, turn: 0.98, margin: 9, floor: 7, brave: 0, ceiling: 300 }
/** detik terlihat sampai ketahuan */
export const SEEN = 5
/** titik bersembunyi di mulut laguna, dan ujung pelarian */
export const HIDE = { s: LONG - 560, lat: 38 }, AWAY = 7700
/** titik ulang: s dan arah (1 pergi, -1 pulang) */
export const FROM: [s: number, dir: 1 | -1][] = [[120, 1], [4900, 1], [8480, 1], [HIDE.s, -1], [10050, -1]]
/** adegan laguna, detik: kedua Walet terapung, kamera pindah ke desa, laut mulai terangkat, lepas landas, selesai. Dengan cutscene 2.3-tengah, yang tampil di 3D hanya lepas landasnya: sisanya sudah ada di cutscene */
export const FILM = { apung: 5, rem: 6.2, toleh: 18, armada: 25.4, naik: 28.4 }
/** besar jet di gambar */
export const BESAR = 1.75
/** salam: Raka mulai mengayun di sini, dan pemain boleh menjawab sampai sebelum persimpangan */
const GREET = 1150, REPLY = 330
export interface Beam { s: number; amp: number; w: number; ph: number; r: number; dir: 0 | 1 | -1; lat: number; pos: THREE.Vector3 }
export interface Rope { s: number; y: number; ph: number; dir: 0 | 1 | -1; hit: boolean }
export interface Shot { pos: THREE.Vector3; vel: THREE.Vector3; close: number; tti: number; t: number; live: boolean }
const v = new THREE.Vector3(), still: Input = { x: 0, y: 0, ax: 0, ay: 0, burner: false, top: false, cockpit: false }

/** lampu sorot dari kapal penjaga di atas. dir 0 = selalu ada, -1 = hanya waktu pulang */
const BEAMS: [s: number, amp: number, w: number, ph: number, r: number, dir: 0 | 1 | -1][] = [[3000, 46, 0.9, 0, 30, 1], [3950, 50, 1.1, 1, 30, 1], [4550, 44, 1, 2.4, 28, 1], [6900, 52, 1.2, 0, 30, 0], [7400, 46, 1, 1.9, 30, 1], [9050, 50, 1.1, 0.8, 30, 0], [9900, 48, 1.3, 2.2, 30, -1], [11500, 50, 1.2, 0.3, 30, 0], [12050, 46, 1, 1.4, 30, 0], [12800, 50, 1.4, 2.6, 30, 1], ...FORKS.map(f => [f.s, 122, 0, -f.side * Math.PI / 2, 46, 0] as [number, number, number, number, number, 0])] // yang diam: sisi yang tidak dipilih Raka
/** sulur damar di antara dinding: lewat atas atau bawah, tetap di bawah radar */
const ROPES: [s: number, ph: number, dir: 0 | 1 | -1][] = [[4150, 0, 1], [6700, 0.4, 0], [7250, 0.7, 0], [9150, 0.2, 0], [10000, 0.5, -1], [11650, 0.9, 0], [12400, 0.3, 0], [11250, 0.6, -1], [9650, 0.8, -1]]

export class Sneak {
  f = new Flight({ ...FRAME })
  phase: 'terbang' | 'laguna' | 'jatuh' | 'ketahuan' | 'selesai' = 'terbang'
  time = 0; t = 0; s = 0; lat = 0; road = 0; dir: 1 | -1 = 1
  hp = 3; safe = 0; hits = 0; missed = 0; dodged = 0
  /** 0..5 detik terlihat, terburuk sepanjang misi, dan alasannya */ seen = 0; worst = 0; spot: '' | 'radar' | 'sorot' = ''; checkpoint = 0; why: 'dinding' | 'kena' = 'dinding'
  /** miring untuk celah: tombol ditahan, dan 0..1 kemiringannya */ hold = false; tilt = 0
  /** Rem: tombol ditahan, dan 0..1 kuatnya */ brake = false; slow = 0
  /** salam sayap: persimpangan ke berapa, langkah yang sudah benar, dan yang sudah dibalas */ fork = -1; steps = 0; replied: boolean[] = [false, false, false]
  beams: Beam[] = BEAMS.map(([s, amp, w, ph, r, dir]) => ({ s, amp, w, ph, r, dir, lat: 0, pos: new THREE.Vector3() })); ropes: Rope[] = ROPES.map(([s, ph, dir]) => ({ s, ph, dir, y: 30, hit: false }))
  raka = { pos: new THREE.Vector3(), yaw: 0, pitch: 0, bank: 0, burn: 0.3, nod: 0, tilt: 0 }
  hunters = [0, 1, 2].map(() => ({ pos: new THREE.Vector3(), yaw: 0, bank: 0 })); shot: Shot | null = null; next = 0
  film = 0; armada = 0
  on: { bump?: () => void; crash?: () => void; spotted?: (w: 'radar' | 'sorot') => void; caught?: () => void; rope?: () => void; greet?: (n: number) => void; step?: (n: number) => void; reply?: (n: number) => void; crack?: () => void; through?: () => void; lagoon?: () => void; /** kembang = sisa bantalan yang masih harus dikempiskan */ run?: (kembang: number) => void; fire?: (s: Shot) => void; dodge?: () => void; bad?: () => void; hit?: () => void; out?: () => void } = {}
  private told = new Set<string>(); private heal = 0; /** tahap mendarat 0..4 pemain dan Raka, lihat laguna/sikap.ts */ turun: [number, number] = [0, 0]; private from = [0, 1].map(() => ({ pos: new THREE.Vector3(), s: 0, lat: 0 })); private greetT = 0; private stepT = 0; private rakaS = 0; private lastSpot = -9
  constructor(public level: Level) { this.reset() }

  get tune() { return TUNING[this.level].sneak }
  get radar() { return this.tune.radar }
  get now() { const n = this.shot; return !!n?.live && n.tti <= this.tune.early && n.tti >= this.tune.late }
  /** tidak pernah ketahuan: meter terlihatnya tidak pernah lewat separuh */
  get clean() { return this.worst < SEEN / 2 }
  /** jarak ke celah miring di depan, atau 1e9 */
  get crack() { const d = (CRACK.s - this.s) * this.dir; return d > -CRACK.long - 40 && d < 700 ? d : 1e9 }

  /** 0..1 perlu melambat: celah, atau penghalang yang menuntut pindah jauh */
  get tight() { if (this.phase !== 'terbang') return 0; if (this.crack < 520) return 1; const a = this.safeAt(this.s), b = this.safeAt(this.s + this.dir * 150); return Math.max(Math.abs(a.lat * this.dir - this.lat), Math.abs(b.lat * this.dir - this.lat)) > 46 ? 1 : 0 }

  reset(level = this.level, from = 0) {
    this.level = level; const [s, dir] = FROM[from], f = (this.f = new Flight({ ...FRAME })), p = at(s, dir < 0 && from === 3 ? HIDE.lat : 0)
    this.phase = 'terbang'; this.t = this.safe = this.seen = this.tilt = this.film = 0; this.turun = [0, 0]; this.hold = this.brake = false; this.slow = 0; this.spot = ''; this.shot = null; this.next = 3.4; this.hp = this.tune.hp; this.dir = dir; this.s = s; this.lat = 0; this.checkpoint = from; this.fork = -1; this.steps = 0; this.armada = dir < 0 ? 1 : 0; this.lastSpot = -9; this.told.clear(); f.slot = f.sheer = true
    if (!from) { this.time = this.worst = this.hits = this.missed = this.dodged = 0; this.replied = [false, false, false] }
    f.pos.set(p.x, 26, p.z); f.yaw = p.yaw + (dir < 0 ? Math.PI : 0); this.road = f.yaw; for (const r of this.ropes) r.hit = false; if (from >= 2) this.told.add('celah1'); this.rakaS = s + dir * 150; this.lead(0); this.chase(0)
  }
  private once(k: string) { if (this.told.has(k)) return false; this.told.add(k); return true }

  rolled() {
    const n = this.shot; if (!n?.live || n.tti > 3) return
    if (this.now) { n.live = false; n.t = 0; this.dodged++; this.next = this.tune.rest; this.on.dodge?.() } else this.on.bad?.()
  }

  step(dt: number, inp: Input) {
    const { f } = this; this.t += dt; this.time += dt
    for (const b of this.beams) { b.lat = b.amp * Math.sin(this.time * b.w * this.tune.sweep + b.ph); const p = at(b.s, b.lat); b.pos.set(p.x, 0, p.z) }
    for (const r of this.ropes) r.y = this.ropeY(r, this.time)
    if (this.phase === 'laguna') return this.play(dt)
    if (this.phase === 'jatuh') { f.fall(dt); this.lead(dt); return }
    if (this.phase === 'ketahuan') { f.step(dt, still); this.lead(dt); this.chase(dt); return }
    const want = this.phase !== 'terbang' ? 0 : this.brake ? 1 : inp.burner ? 0 : this.tune.ease * (this.tune.ease ? this.tight : 0); this.slow = lerp(this.slow, want, damp(this.brake ? 6 : 2.5, dt))
    if (this.tune.guide && this.phase === 'terbang') f.yaw += wrap(this.road - f.yaw) * damp(this.tune.guide * (1 - 0.7 * Math.abs(inp.x)), dt)
    // miring penuh hampir tidak bisa membelok, jadi jet harus sudah lurus
    this.tilt = lerp(this.tilt, this.hold && this.phase === 'terbang' ? 1 : 0, damp(this.hold ? 7 : 5, dt)); f.frame.turn = FRAME.turn * (1 - 0.55 * this.tilt); f.frame.turn *= 1 + 0.22 * this.slow; f.frame.cruise = (this.tune.cruise + (this.dir < 0 ? 12 : 0)) * (1 - 0.42 * this.slow); if (this.slow > 0.3 && f.speed > f.frame.cruise) f.speed = lerp(f.speed, f.frame.cruise, damp(1.6, dt)) // rem langsung terasa
    f.step(dt, this.phase === 'terbang' ? inp : { ...still, x: clamp(wrap(f.yaw - this.road) * 1.5, -0.6, 0.6), y: clamp((f.pos.y - 60) / 60, -0.4, 0.4) })
    const q = locate(f.pos.x, f.pos.z, this.s); this.s = q.s; this.lat = q.lat * this.dir; this.road = q.yaw + (this.dir < 0 ? Math.PI : 0)
    if (this.crack < 130) { const pull = clamp(-this.lat, -1, 1) * this.tune.pull * dt; f.pos.x += Math.cos(this.road) * pull; f.pos.z -= Math.sin(this.road) * pull; f.yaw += wrap(this.road - f.yaw) * damp(this.tune.pull * 0.12, dt) }
    this.safe = Math.max(0, this.safe - dt); this.lead(dt); if (this.dir < 0) this.chase(dt)
    if (this.phase !== 'terbang') return
    // terbang bersih sebentar: kondisi jet pulih satu
    if (this.hp < this.tune.hp && (this.heal += dt) > this.tune.heal) { this.hp++; this.heal = 0 }
    this.walls(dt); this.greet(dt); this.watch(dt); if (this.phase !== 'terbang') return
    if (this.dir < 0) this.hunt(dt)
    // kejadian di jalur
    if (this.crack < 420 && this.once('celah' + this.dir)) this.on.crack?.()
    if (this.crack === 1e9 && this.told.has('celah' + this.dir) && (this.s - CRACK.s) * this.dir > CRACK.long && this.once('lewat' + this.dir)) this.on.through?.()
    for (let i = FROM.length - 1; i > this.checkpoint; i--) { const [s, d] = FROM[i]; if (i !== 3 && d === this.dir && (this.s - s) * d >= 0) { this.checkpoint = i; break } }
    if (this.dir > 0 && this.s > HIDE.s - 260) { this.phase = 'laguna'; this.t = this.film = 0; this.moor(); this.on.lagoon?.() }
    if (this.dir < 0 && this.s < AWAY) { this.phase = 'selesai'; this.t = 0; if (this.shot) this.shot.live = false; this.on.out?.() }
  }

  private hurt(n = 1) { this.heal = 0; if (this.safe) return; this.safe = 1.5; this.hp -= n; this.hits++; if (this.hp <= 0) { this.why = 'dinding'; this.phase = 'jatuh'; this.t = 0; this.on.crash?.() } else this.on.bump?.() }
  private walls(dt: number) {
    const { f } = this, p = f.pos, wing = 9 * this.tune.wing * (1 - 0.72 * this.tilt), rx = Math.cos(f.yaw), rz = -Math.sin(f.yaw); let push = 0
    // Kadet: udara di dekat tebing mendorong jet pelan-pelan ke tengah sebelum sayapnya menyentuh
    if (this.tune.guard) for (const k of [-1, 1]) for (const d of [13, 20, 28]) if (heightAt(p.x + rx * d * k, p.z + rz * d * k) > p.y - 3) { const m = this.tune.guard * (1.25 - d / 32) * dt; p.x -= rx * k * m; p.z -= rz * k * m; break }
    for (const k of [-1, 1]) if (heightAt(p.x + rx * wing * k, p.z + rz * wing * k) > p.y - 3) push -= k
    const nose = heightAt(p.x - Math.sin(f.yaw) * 14, p.z - Math.cos(f.yaw) * 14) > p.y - 2
    if (push || nose) {
      if (!push) push = this.lat > 0 ? -1 : 1
      const m = Math.min(1, 1) * 78 * dt * push; p.x += Math.cos(this.road) * m; p.z -= Math.sin(this.road) * m; f.yaw += wrap(this.road - push * 0.12 - f.yaw) * damp(3.4, dt); f.speed = Math.max(Math.min(f.speed, 82), f.speed - 55 * dt); this.hurt(Math.abs(this.s - CRACK.s) < CRACK.long + 30 && this.tilt < 0.5 ? this.tune.gap : 1)
    }
    for (const a of ARCHES) if (Math.abs(this.s - a.s) < 14 && p.y > a.y - 5 && p.y < a.y + 34 && Math.abs(this.lat) < half(this.s) + 20) { p.y = Math.min(p.y, a.y - 5); f.pitch = Math.min(f.pitch, 0); this.hurt() }
    for (const r of this.ropes) if (!r.hit && (r.dir === 0 || r.dir === this.dir) && Math.abs(this.s - r.s) < 8 && Math.abs(p.y - r.y) < 8.5) { r.hit = true; f.speed *= 0.7; this.seen = Math.min(SEEN, this.seen + this.tune.rope); this.on.rope?.() }
  }
  ropeY(r: Rope, t: number) { const top = this.radar - 9; return 22 + (top - 22) * (0.5 - 0.5 * Math.cos((t / this.tune.ropeT + r.ph) * 6.2832)) }

  /** radar di atas puncak pulau, dan lampu sorot kapal penjaga */
  private watch(dt: number) {
    const p = this.f.pos; let hot: '' | 'radar' | 'sorot' = p.y > this.radar ? 'radar' : ''
    for (const b of this.beams) if ((b.dir === 0 || b.dir === this.dir) && Math.hypot(p.x - b.pos.x, p.z - b.pos.z) < b.r * this.tune.lampu) hot = 'sorot'
    if (hot && !this.spot && this.time - this.lastSpot > 1.5) this.on.spotted?.(hot); if (hot) this.lastSpot = this.time
    this.spot = hot; const over = (1 - 0.35 * this.slow) * (hot === 'radar' ? 1 + Math.min(1.2, (p.y - this.radar) / 30) : this.tune.beam) // mesin yang pelan lebih sulit terlihat
    this.seen = clamp(this.seen + (hot ? dt * over : -dt * this.tune.calm), 0, SEEN); this.worst = Math.max(this.worst, this.seen)
    if (this.seen >= SEEN) { this.phase = 'ketahuan'; this.t = 0; if (this.shot) this.shot.live = false; this.on.caught?.() }
  }

  /** salam sayap: kiri, kanan, kiri. Salah atau diam tidak apa-apa */
  private greet(dt: number) {
    if (this.dir < 0) return
    const n = FORKS.findIndex(f => this.s > f.s - GREET && this.s < f.s - REPLY); if (n !== this.fork) { this.fork = n; this.steps = 0; this.greetT = 0; if (n >= 0) this.on.greet?.(n) } if (n < 0 || this.replied[n]) return
    // ayunannya harus tegas dan berurutan; belokan biasa tidak dihitung
    this.greetT += dt; this.stepT += dt; if (this.steps && this.stepT > 1.5) this.steps = 0
    const want = this.steps % 2 ? 1 : -1, x = this.f.turn
    if (x * want > this.tune.wag) { this.steps++; this.stepT = 0; this.on.step?.(this.steps); if (this.steps >= 3) { this.replied[n] = true; this.on.reply?.(n) } }
  }

  /** jalan yang aman; look = sejauh apa penghalang mulai dihindari */
  safeAt(s: number, look = 1): { lat: number; y: number; tilt: boolean } {
    const d = this.dir, near = (o: number) => (o - s) * d; let lat = 0, y = Math.min(27, this.radar - 14), best = 1e9, by = 1e9
    const side = (q: number, l: number) => { if (q < best) { best = q; lat = l } }, high = (q: number, h: number) => { if (q < by) { by = q; y = h } }
    for (const f of FORKS) { const q = near(f.s); if (q > -f.long - 260 && q < f.long + 330 * Math.max(0.6, look)) side(Math.max(0, q - f.long), f.side * Math.min(124, Math.max(0, half(s + d * 70) - 50))) }
    for (const c of STACKS) { const q = near(c.s); if (q > -40 && q < 270 * look) side(q, c.lat > 0 ? c.lat - 48 : c.lat + 48) }
    for (const b of this.beams) if (b.w && (b.dir === 0 || b.dir === d)) { const q = near(b.s); if (q > -20 && q < 260 * look && best > q) { const l = b.amp * Math.sin((this.time + q / this.f.speed) * b.w * this.tune.sweep + b.ph), h = half(b.s); side(q, clamp(l > 0 ? l - b.r * this.tune.lampu - 16 : l + b.r * this.tune.lampu + 16, -h + 14, h - 14)) } }
    for (const a of ARCHES) { const q = near(a.s); if (q > -20 && q < 260 * look) high(q, a.y - 17) }
    for (const r of this.ropes) if (r.dir === 0 || r.dir === d) { const q = near(r.s); if (q > -12 && q < 250 * look) { const h = this.ropeY(r, this.time + Math.max(0, q) / this.f.speed); high(q, h > 36 ? h - 17 : Math.min(this.radar - 4, h + 16)) } }
    const c = near(CRACK.s), tilt = c > -CRACK.long - 30 && c < CRACK.long + 60; if (c > -CRACK.long - 30 && c < 420) side(0, 0)
    return { lat, y, tilt }
  }
  private lead(dt: number) {
    const r = this.raka, d = this.dir, hide = this.phase === 'laguna'
    this.rakaS = lerp(this.rakaS + (dt ? d * this.f.speed * dt : 0), this.s + d * 150, dt ? damp(1.6, dt) : 1); if (!hide && d > 0) this.rakaS = Math.min(this.rakaS, HIDE.s + 20)
    const a = this.safeAt(this.rakaS), p = at(this.rakaS, a.lat); v.set(p.x, a.y + 2, p.z); const yaw = p.yaw + (d < 0 ? Math.PI : 0)
    if (!dt || r.pos.distanceTo(v) > 500) { r.pos.copy(v); r.yaw = yaw; r.pitch = r.bank = 0; return }
    const ox = r.pos.x, oy = r.pos.y, oz = r.pos.z; r.pos.addScaledVector(this.f.vel, dt * 0.7).lerp(v, damp(Math.abs(this.rakaS - CRACK.s) < 280 ? 9 : 3.6, dt)); r.pos.y = Math.max(r.pos.y, 9)
    const dx = r.pos.x - ox, dz = r.pos.z - oz, e = wrap(Math.atan2(-dx, -dz) - r.yaw); r.yaw += e * damp(5, dt); r.pitch = lerp(r.pitch, clamp((r.pos.y - oy) / (Math.hypot(dx, dz) + 0.01), -0.4, 0.4), damp(3, dt)); r.tilt = lerp(r.tilt, a.tilt ? 1 : 0, damp(5, dt))
    // salam: kiri, kanan, kiri, masing-masing 0,8 detik. Menunggu sebentar supaya pemain sempat melihat
    const g = this.fork >= 0 ? this.greetT : -1; r.nod = g > 0.35 && g < 2.75 ? Math.sin(((g - 0.35) / 0.8) * Math.PI) * 0.75 : 0
    r.bank = lerp(r.bank, clamp(e * 3, -0.9, 0.9), damp(3.5, dt))
  }

  // --- laguna: bantalan mengembang, kedua Walet mendarat di air, lalu mengintip dari bawah ceruk
  private moor() { [this.f.pos, this.raka.pos].forEach((p, i) => { const q = locate(p.x, p.z, this.s), a = at(q.s, q.lat), o = this.from[i]; o.s = q.s; o.lat = q.lat; o.pos.set(p.x - a.x, 0, p.z - a.z) }) }
  private play(dt: number) {
    const { f, raka: r } = this; this.film += dt
    // lepas landas ke arah pulang: meluncur di atas bantalan, terangkat, lalu bantalannya mengempis dan masuk ke badan
    if (this.film > FILM.armada) {
      const up = (i: 0 | 1, p: THREE.Vector3, s1: number, lat: number, wait: number) => { const u = clamp((this.film - FILM.armada - wait) / (FILM.naik - FILM.armada - 0.2), 0, 1), a = at(s1 - 25 * u - 150 * u * u, lat), k = (this.turun[i] = 4 - 4 * Math.min(1, u * 1.25)), q = sikap(k); p.set(a.x, q.tinggi * BESAR + 14 * Math.max(0, u - 0.8), a.z); return { yaw: a.yaw + Math.PI, pitch: ((q.angguk + 5 * smooth(0.3, 0.7, u)) * Math.PI) / 180 } }
      const a = up(0, f.pos, HIDE.s - 20, HIDE.lat, 0.2), b = up(1, r.pos, HIDE.s - 66, HIDE.lat + 26, 0); f.yaw = a.yaw; f.pitch = a.pitch; r.yaw = b.yaw; r.pitch = b.pitch; f.bank = r.bank = 0; f.burn = r.burn = 0.8; this.armada = 1; if (this.film >= FILM.naik) this.skip(); return
    }
    // laju awalnya sama dengan laju terbang, lalu direm sampai diam
    const land = (i: 0 | 1, p: THREE.Vector3, long: number, s1: number, lat1: number) => {
      const o = this.from[i], u = Math.min(1, this.film / long), way = Math.max(20, s1 - o.s), v0 = Math.min(122 * long, way * 2.9), s = o.s + way * u * u * (3 - 2 * u) + v0 * u * (1 - u) ** 2, a = at(s, lerp(o.lat, lat1, smooth(0, 1, u))), fade = 1 - smooth(0, 1.5, this.film), k = (this.turun[i] = 4 * clamp((this.film - 0.7) / (long - 0.7), 0, 1)), q = sikap(k)
      const rock = k >= 4 ? 0.12 * Math.sin(this.time * 1.1 + i) : 0, yaw = a.yaw; p.set(a.x + o.pos.x * fade, lerp(p.y, q.tinggi * BESAR + rock, damp(2 + 7 * smooth(0, 2, this.film), dt)), a.z + o.pos.z * fade); return { yaw, pitch: (q.angguk * Math.PI) / 180, speed: q.laju }
    }
    const a = land(0, f.pos, FILM.apung, HIDE.s, HIDE.lat), b = land(1, r.pos, FILM.apung - 0.9, HIDE.s + 46, HIDE.lat + 30)
    f.yaw += wrap(a.yaw - f.yaw) * damp(3, dt); f.bank = lerp(f.bank, 0, damp(3, dt)); f.pitch = lerp(f.pitch, a.pitch, damp(4, dt)); f.speed = a.speed / 3.6; const off = -0.21 * smooth(FILM.apung - 1.8, FILM.apung, this.film); f.burn = off / 0.9; /* mesin diredam: apinya padam */ f.vel.set(0, 0, 0)
    r.yaw += wrap(b.yaw - r.yaw) * damp(3, dt); r.bank = lerp(r.bank, 0, damp(3, dt)); r.pitch = lerp(r.pitch, b.pitch, damp(4, dt)); r.nod = r.tilt = 0; r.burn = off; this.tilt = lerp(this.tilt, 0, damp(4, dt)); this.seen = Math.max(0, this.seen - dt)
    this.armada = smooth(FILM.toleh, FILM.armada, this.film)
  }
  /** sesudah cutscene tengah: langsung ke lepas landas */
  lepas() { if (this.phase === 'laguna') { this.film = FILM.armada + 1e-3; this.turun = [4, 4]; this.armada = 1 } }
  skip() { if (this.phase !== 'laguna') return; const keep = [this.time, this.worst, this.hits, this.missed, this.dodged] as const, k = this.turun[0]; this.reset(this.level, 3); [this.time, this.worst, this.hits, this.missed, this.dodged] = keep; this.safe = 1.5; this.on.run?.(k / 4) }

  // --- pulang: tiga kapal mengejar dan bertanya
  private chase(dt: number) {
    this.hunters.forEach((h, i) => { const s = this.s + (165 + i * 70), p = at(Math.min(LONG + 300, s), [0, -30, 30][i]); v.set(p.x, 44 + i * 12, p.z); const y = p.yaw + Math.PI; if (!dt || h.pos.distanceTo(v) > 900) { h.pos.copy(v); h.yaw = y; return } h.pos.addScaledVector(this.f.vel, dt * 0.85).lerp(v, damp(2.2, dt)); const e = wrap(y - h.yaw); h.yaw += e * damp(3, dt); h.bank = lerp(h.bank, clamp(e * 3, -0.8, 0.8), damp(2, dt)) })
  }
  private hunt(dt: number) {
    const n = this.shot, { f } = this
    if (n) {
      n.t += dt
      if (n.live) {
        n.pos.addScaledVector(f.vel, dt) // ikut maju bersama jet dulu, baru diukur: kalau terbalik, tembakannya bisa menempel di belakang jet selamanya
        const d = n.pos.distanceTo(f.pos), close = n.close * (1 - 0.25 * f.burn); n.tti = d / close
        if (d < close * dt || n.tti < 0.04) { this.shot = null; this.missed++; this.next = this.tune.rest + 1; if (!this.safe) { this.safe = 1.4; this.hp--; this.hits++; this.heal = 0; this.seen = Math.min(SEEN - 0.4, this.seen + 1.8); if (this.hp <= 0) { this.why = 'kena'; this.phase = 'ketahuan'; this.t = 0; this.on.caught?.() } else this.on.hit?.() } return }
        n.pos.addScaledVector(v.subVectors(f.pos, n.pos).normalize(), close * dt); n.vel.copy(f.vel).addScaledVector(v, close)
      } else { n.pos.addScaledVector(n.vel, dt); if (n.t > 2) this.shot = null }
      return
    }
    if ((this.next -= dt * (1 - 0.4 * this.slow)) > 0 || (this.crack < 330 && this.crack > -80) || this.s < AWAY + 330) return // di celah miring tidak bisa roll
    const h = this.hunters[0], pos = h.pos.clone(); this.shot = { pos, vel: new THREE.Vector3(), close: pos.distanceTo(f.pos) / this.tune.eta, tti: this.tune.eta, t: 0, live: true }; this.on.fire?.(this.shot)
  }
}
