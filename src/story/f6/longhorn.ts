// Aturan misi 6.4 Longhorn, tanpa gambar: mengantar Cole dari kutub ke khatulistiwa di bawah pecahan armada yang jatuh. Satu kali kena berarti gagal.
import * as THREE from 'three'
import type { Level } from '../../difficulty'
import { Flight, clamp, damp, type Input } from '../../flight'
import { CELL, N, fbm, smooth, type Shape } from '../../world'
import { AMBER, Damar, arahBidik, beda, setir } from './tempur'

export const AWAL = { x: 6100, z: 12000 }, TINGGI = 250
/** es kutub, laut beku, dan pulau-pulau di bawah aurora */
export const kutub: Shape = H => { for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const u = i / N, v = j / N, c = fbm(u, v, 6, 5, 640), r = Math.max(0, 1 - Math.abs(fbm(u, v, 11, 4, 655)) * 2.4) ** 2; H[j * N + i] = c > -0.02 ? 8 + 70 * smooth(0, 0.3, c) + 120 * r * smooth(0.06, 0.32, c) : -40 * smooth(0.02, 0.12, -c) } }
/** jalan yang dituju: melenggok pelan */ export const tengah = (s: number) => AWAL.x + 230 * Math.sin(s / 1500) + 90 * Math.sin(s / 610)
export const LEBAR = 250
/** awal tiap babak (m): ikuti Cole, hujan pecahan, bantuan, bangkai kapal, naik */ export const BABAK = [0, 2500, 6000, 8500, 11700]
export interface Pecah { S: number; lat: number; y: number; r: number; jenis: number; vl: number; vy: number; /** mengarah ke tempat pemain berada */ incar: boolean; kunci: boolean; /** menuju Cole: harus dibungkus */ cole: boolean; kunci2?: boolean; s: 'jatuh' | 'aman'; lewat: boolean; benih: number; pos: THREE.Vector3; vel: THREE.Vector3; id: number }
export interface Dinding { S: number; lat: number; y: number; r: number; lewat: boolean; /** Togar yang membuka lubangnya */ togar: boolean; buka: number }
const TUNE = { kadet: { celah: 54, jarak: 235, incar: 0.22, tanda: 3.6, lubang: 74, r: 1, bidik: 0.13, tempo: 118, tangkap: 32 }, pilot: { celah: 42, jarak: 185, incar: 0.32, tanda: 3.0, lubang: 60, r: 1.12, bidik: 0.1, tempo: 104, tangkap: 22 }, ace: { celah: 33, jarak: 150, incar: 0.42, tanda: 2.4, lubang: 48, r: 1.25, bidik: 0.075, tempo: 92, tangkap: 13 } }
const REF = 160
const acak = (b: number) => () => { b = (b * 16807) % 2147483647; return b / 2147483647 }
export class Longhorn {
  f = new Flight({ ...AMBER }); tune = TUNE.pilot; hp = 1; maxHp = 1; time = 0; t = 0; phase: 'siap' | 'main' | 'naik' | 'lontar' | 'jatuh' | 'usai' = 'siap'; s = 0; checkpoint = 0; list: Pecah[] = []; dinding: Dinding[] = []; damar = new Damar(3, 1.7, 620)
  /** Cole: jarak di depan, letak samping, tinggi */ cole = { s: 170, lat: 0, y: TINGGI, kena: false }; bantuan: 'togar' | 'laras'; /** pengisian bahan bakar 0..1 */ isi = 0; selang = new THREE.Vector3(); diSelang = false; naik = 0; bidik = 0; luncur = -1; private babak = 0; private aman: [number, number, number][] = []; upaya = 0
  on = { babak: (_: number) => {}, tanda: (_: Pecah) => {}, dekat: (_: Pecah) => {}, bungkus: (_: Pecah) => {}, kena: () => {}, coleKena: () => {}, cole: (_: Pecah) => {}, lubang: (_: Dinding) => {}, lewat: () => {}, penuh: () => {}, naik: () => {}, lontar: () => {}, luput: () => {}, tangkap: () => {} }
  constructor(public level: Level, bantuan: 'togar' | 'laras' = 'togar') { this.bantuan = bantuan; this.reset(level) }
  get flying() { return this.phase === 'siap' || this.phase === 'main' || this.phase === 'naik' }
  reset(level: Level, dari = 0) {
    this.level = level; this.tune = TUNE[level]; this.f = new Flight({ ...AMBER, ceiling: 430, margin: 70, floor: 40 }); this.s = BABAK[dari] + (dari ? 60 : 0); this.hp = 1; if (!dari) this.time = 0; this.checkpoint = this.babak = dari; this.f.pos.set(tengah(this.s), TINGGI, AWAL.z - this.s); this.f.yaw = 0; this.phase = 'siap'; this.t = dari ? 1.4 : 0; this.cole = { s: 170, lat: 0, y: TINGGI + 10, kena: false }; this.isi = this.naik = this.bidik = 0; if (this.geser) this.geser = { x: 0, y: 0 }; this.luncur = -1; this.damar = new Damar(3, 1.7, 620); this.susun(dari)
  }
  /** jalur aman: titik-titik (s, samping, tinggi) yang dilewati Cole; pecahan ditaruh mengelilinginya */
  amanDi(s: number): [number, number] { const A = this.aman; let i = 0; while (i < A.length - 2 && A[i + 1][0] < s) i++; const [a, l0, y0] = A[i], [b, l1, y1] = A[i + 1] ?? A[i], k = smooth(a, b, s); return [l0 + (l1 - l0) * k, y0 + (y1 - y0) * k] }
  private susun(dari: number) {
    const r = acak((this.bantuan === 'laras' ? 91 : 77) + { kadet: 0, pilot: 1, ace: 2 }[this.level] * 13), T = this.tune; let id = 1; this.list = []; this.dinding = []; this.aman = []; for (let s = 0; s <= BABAK[4] + 3000; s += 420) this.aman.push([s, s < 500 || s > BABAK[4] ? 0 : (r() - 0.5) * 2 * LEBAR * 0.72, TINGGI + (s < 500 ? 0 : (r() - 0.5) * 150)])
    // dinding bangkai kapal: jalur amannya dipaksa lewat lubangnya
    const lubang = (S: number, togar: boolean) => { const lat = (r() - 0.5) * 2 * LEBAR * 0.5, y = TINGGI + (r() - 0.5) * 100; this.dinding.push({ S, lat, y, r: T.lubang * (togar ? 1.15 : 1), lewat: false, togar, buka: togar ? 0 : 1 }); const A = this.aman.filter(a => Math.abs(a[0] - S) < 440); for (const a of A) { a[1] = lat; a[2] = y } }; if (this.bantuan === 'togar') lubang(7300, true); for (const S of [9250, 10060, 11250]) lubang(S, false)
    const BAHAYA_COLE = [3700, 5200, 10700], taruh = (S: number, incar: boolean, besar: number, cole = false) => { if (this.dinding.some(d => Math.abs(d.S - S) < 260 && !cole) || (!cole && BAHAYA_COLE.some(c => S > c - 900 && S < c + 150))) return; const [al, ay] = this.amanDi(S), a = r() * 6.283, R = besar * T.r, D = R + T.celah + r() * 90; this.list.push({ S, lat: cole ? al : clamp(al + Math.cos(a) * D, -LEBAR - 60, LEBAR + 60), y: cole ? ay : clamp(ay + Math.sin(a) * D * 0.8, 90, 440), r: R, jenis: Math.floor(r() * 4), vl: cole ? 0 : (r() - 0.5) * 60, vy: cole ? 34 : 70 + r() * 90, incar, kunci: !incar, cole, s: 'jatuh', lewat: false, benih: r() * 10, pos: new THREE.Vector3(0, 9e3, 0), vel: new THREE.Vector3(), id: id++ }) }
    for (let S = 900; S < BABAK[1]; S += T.jarak * 1.5) taruh(S, false, 12 + r() * 8); for (let S = BABAK[1] + 150; S < BABAK[2]; S += T.jarak * 0.62) taruh(S, r() < T.incar, 11 + r() * 15); for (const S of BAHAYA_COLE) taruh(S, false, 20, true)
    for (let S = BABAK[2] + 200; S < BABAK[3]; S += T.jarak * (this.bantuan === 'laras' ? 1.5 : 1.0)) taruh(S, r() < T.incar * 0.7, 10 + r() * 12); for (let S = BABAK[3] + 100; S < BABAK[4]; S += T.jarak * 0.95) taruh(S, r() < T.incar * 0.8, 11 + r() * 13); this.list.sort((a, b) => a.S - b.S); this.list = this.list.filter(p => p.S > BABAK[dari] + 580)
  }
  sasaran() { return this.list.filter(p => p.s === 'jatuh' && !p.lewat && p.S - this.s > 40 && p.S - this.s < 1500) }
  lepas() { if (this.phase === 'naik') { if (this.luncur >= 0) return false; if (this.bidik >= 1) { this.luncur = 0; this.on.lontar(); return true } this.upaya++; this.on.luput(); return false } return this.phase === 'main' && !!this.damar.tembak(this.f, null) }
  /** letak benda di sekitar jalur */
  dunia(S: number, lat: number, y: number, ke = new THREE.Vector3()) { return ke.set(tengah(S) + lat, y, AWAL.z - S) }
  step(dt: number, inp: Input) {
    const { f } = this; this.t += dt; if (this.phase === 'jatuh') { f.fall(dt); return } if (this.phase === 'usai' || this.phase === 'lontar') return
    this.time += dt; if (this.phase === 'naik') { this.naikStep(dt, inp); return }
    const lama = f.pos.x; f.step(dt, inp); this.s = AWAL.z - f.pos.z; const pusat = tengah(this.s), arah = Math.atan2(-(tengah(this.s + 200) - pusat), 200), d = beda(f.yaw, arah); if (Math.abs(d) > 0.55) f.yaw -= (d - Math.sign(d) * 0.55) * Math.min(1, dt * 5); const lat = f.pos.x - pusat; if (Math.abs(lat) > LEBAR) { f.yaw += Math.sign(lat) * (Math.abs(lat) - LEBAR) * 0.012 * dt * 4 } const vl = (f.pos.x - lama) / dt
    if (this.phase === 'siap') { this.coleStep(dt); if (this.t > 2.6) { if (this.babak === 4) { this.phase = 'naik'; this.t = 0; this.list = []; this.on.naik() } else { this.phase = 'main'; this.on.babak(this.babak) } } return }
    this.coleStep(dt); const b = BABAK.findIndex((x, i) => this.s >= x && this.s < (BABAK[i + 1] ?? 1e9)); if (b > this.babak) { this.babak = b; this.checkpoint = b; if (b === 4) { this.phase = 'naik'; this.t = 0; this.list = []; this.on.naik(); return } this.on.babak(b) }
    for (const p of this.list) {
      const u = (p.S - this.s) / REF; if (u > (p.cole ? 7.6 : this.tune.tanda + 2.2) || p.lewat) continue; if (!p.kunci && u < this.tune.tanda * 0.86) { p.kunci = true; p.lat = clamp(lat + (vl - 0) * 0.9 - (tengah(p.S) - pusat) * 0.0, -LEBAR - 40, LEBAR + 40); p.y = clamp(f.pos.y + f.vel.y * 0.8, 90, 430); this.on.tanda(p) } if (p.cole && u < 7.4 && !p.kunci2) { p.kunci2 = true; this.on.cole(p) }
      if (p.s === 'aman') { p.y -= 26 * dt; this.dunia(p.S, p.lat, p.y + 1, p.pos); continue } const S = p.S; this.dunia(S, p.lat + p.vl * Math.max(u, -1), p.y + p.vy * u, p.pos); p.vel.set(-p.vl, -p.vy, 0)
      if (p.cole && S - this.s <= this.cole.s + 4) { p.lewat = true; this.cole.kena = true; this.gagal(true); return } if (!p.cole && this.s > p.S - 4 && p.pos.distanceTo(f.pos) < p.r + 6) { this.gagal(false); return } if (this.s > p.S + 60) { p.lewat = true; if (Math.hypot(p.lat - lat, p.y - f.pos.y) < p.r + 60) this.on.dekat(p) }
    }
    for (const d of this.dinding) { const u = (d.S - this.s) / REF; if (d.togar && !d.buka && u < 3.4) { d.buka = 0.01; this.on.lubang(d) } if (d.buka) d.buka = Math.min(1, d.buka + dt * 1.4); if (!d.lewat && this.s >= d.S) { d.lewat = true; if (Math.hypot(lat - d.lat, f.pos.y - d.y) > d.r) { this.gagal(false); return } this.on.lewat() } }
    this.damar.step(dt, this.sasaran().map(p => ({ id: p.id, pos: p.pos, vel: p.vel, r: p.r + (p.cole ? this.tune.tangkap : 5) })), s => { const p = this.list.find(x => x.id === s.id)!; p.s = 'aman'; p.lewat = !p.cole ? p.lewat : p.lewat; this.on.bungkus(p) })
    // Laras: selang bahan bakar di belakang pesawatnya; tetap di dekat ujungnya sampai penuh
    if (this.bantuan === 'laras' && this.babak === 2) { const [al, ay] = this.amanDi(this.s + 90); this.selang.set(tengah(this.s + 90) + al * 0.8, ay + 6, AWAL.z - this.s - 90); this.diSelang = Math.hypot(f.pos.x - this.selang.x, f.pos.y - this.selang.y) < 34; if (this.isi < 1) { this.isi = Math.min(1, this.isi + (this.diSelang ? dt / 5 : -dt / 14)); if (this.isi < 0) this.isi = 0; if (this.isi >= 1) this.on.penuh() } }
  }
  private coleStep(dt: number) { const [l, y] = this.amanDi(this.s + this.cole.s + 40); this.cole.lat += (l - this.cole.lat) * damp(1.6, dt); this.cole.y += (y - this.cole.y) * damp(1.6, dt); this.cole.s += (170 - this.cole.s) * dt }
  private gagal(cole: boolean) { this.phase = 'jatuh'; this.hp = 0; this.t = 0; if (cole) this.on.coleKena(); else this.on.kena() }
  /** naik: udara menipis, kendali makin licin, dan jet kehabisan tenaga. Benih dilontarkan saat kait Cole tepat di bidikan */
  private naikStep(dt: number, inp: Input) {
    const { f } = this; this.naik = Math.min(1, this.naik + dt / 24); const licin = 1 - 0.55 * this.naik; f.sx += (inp.x - f.sx) * damp(5 * licin, dt); f.sy += (inp.y - f.sy) * damp(5 * licin, dt); f.pitch += (0.95 - 0.35 * this.naik - f.pitch) * dt * 0.8; f.speed += (150 - 60 * this.naik - f.speed) * dt * 0.5; f.burn += ((inp.burner ? 1 : 0.4) - f.burn) * dt * 3; f.turn += (f.sx - f.turn) * damp(3 * licin, dt); f.bank += (-f.turn * 0.7 - f.bank) * damp(4, dt); this.s += f.speed * Math.cos(f.pitch) * dt; f.pos.y += f.speed * Math.sin(f.pitch) * dt; f.pos.z = AWAL.z - this.s; const g = this.geser; g.x = clamp(g.x + f.sx * 95 * dt * licin, -120, 120); g.y = clamp(g.y - f.sy * 80 * dt * licin, -80, 80); f.pos.x = tengah(this.s) + g.x; f.pos.y += -f.sy * 80 * dt * licin
    // Cole berayun oleh angin tipis; makin tinggi makin lambat ayunannya
    const T = this.t, a = 1 - 0.35 * this.naik; this.cole.s = 95; this.cole.lat = 78 * a * Math.sin(T * 0.55) + 22 * Math.sin(T * 1.3); this.cole.y = f.pos.y + 95 * Math.tan(f.pitch) * 0.9 + 34 * a * Math.sin(T * 0.8 + 1) - g.y
    const dx = this.cole.lat - g.x, dy = 34 * a * Math.sin(T * 0.8 + 1) - g.y; this.salah = [dx / 95, dy / 95]; const m = Math.hypot(...this.salah); this.bidik = this.naik > 0.45 && m < this.tune.bidik * 1.9 ? Math.min(1, this.bidik + dt / 0.55) : Math.max(0, this.bidik - dt * 2.5)
    if (this.luncur >= 0 && (this.luncur += dt / 1.3) >= 1) { this.phase = 'lontar'; this.t = 0; this.on.tangkap() }
  }
  geser = { x: 0, y: 0 }; salah: [number, number] = [1, 1]
}
export const KEBIASAAN = { biasa: { lihat: 1.9, api: 0, ragu: 0.1 }, santai: { lihat: 1.3, api: 0, ragu: 0.3 }, jago: { lihat: 2.4, api: 0.4, ragu: 0 }, diam: { lihat: 0, api: 0, ragu: 9 } }
export function pilot64(run: Longhorn, k: keyof typeof KEBIASAAN = 'biasa', aksi = { lepas: () => { run.lepas() } }) {
  const H = KEBIASAAN[k], inp: Input = { x: 0, y: 0, ax: 0, ay: 0, burner: false, top: false, cockpit: false }, d = new THREE.Vector3(), a = new THREE.Vector3(); let jeda = 1
  return (dt: number) => { const { f } = run; jeda -= dt; if (k === 'diam') return inp
    if (run.phase === 'naik') { inp.x = clamp(run.salah[0] * 4, -1, 1); inp.y = clamp(-run.salah[1] * 4, -1, 1); if (run.bidik >= 1 && jeda < 0) { aksi.lepas(); jeda = 1 } return inp }
    const S = run.s + 260, [al, ay] = run.amanDi(run.s + 200); let best = 1e9, bl = al, by = ay; const P = run.list.filter(p => p.s === 'jatuh' && !p.cole && p.S > run.s - 20 && p.S < run.s + H.lihat * 200), D = run.dinding.find(x => x.S > run.s && x.S < run.s + 700), lat = f.pos.x - tengah(run.s)
    if (run.bantuan === 'laras' && run.s > BABAK[2] && run.s < BABAK[3] && run.isi < 1) { bl = al * 0.8; by = ay + 6 } if (D) { bl = D.lat; by = D.y }
    const L0 = bl, Y0 = by; for (let i = -4; i <= 4; i++) for (let j = -2; j <= 2; j++) { const l = clamp(L0 + i * 26, -LEBAR, LEBAR), y = clamp(Y0 + j * 26, 110, 400); let w = Math.hypot(l - L0, y - Y0) * (D ? 8 : 1) + Math.hypot(l - lat, y - f.pos.y) * 0.15; for (const p of P) { const m = Math.hypot(p.lat - l, p.y - y) - p.r - 16; if (m < 14) w += (14 - m) * 30 } if (w < best) { best = w; bl = l; by = y } }
    d.set(tengah(S) + bl - f.pos.x, (by - f.pos.y) * 1.2, -260); const C = run.list.find(p => p.cole && p.s === 'jatuh' && !p.lewat && p.S - run.s < 1050 && p.S > run.s); const bahaya = P.some(p => p.S - run.s < 260 && Math.hypot(p.lat - lat, p.y - f.pos.y) < p.r + 34); if (C && jeda < 0 && !bahaya) { d.copy(C.pos).addScaledVector(C.vel, C.pos.distanceTo(f.pos) / 680).sub(f.pos); if (arahBidik(f, a).angleTo(d) < (C.r + run.tune.tangkap) * 0.8 / d.length()) { aksi.lepas(); jeda = 0.9 + H.ragu } } setir(f, d, inp, 3); inp.burner = H.api > 0 && !D && run.s % 1500 < 1500 * H.api; return inp }
}
