// Aturan misi 4.6 Fajar, tanpa DOM: memberi peringatan dengan Pipit di tengah tembakan, tiga kali mengantar penduduk dengan Rajawali Damar, lalu keluar dari lembah pada perjalanan keempat.
// Jamnya jam cerita: berjalan beberapa kali lebih cepat, dan antrean di kota selalu selesai pada waktu yang sama kalau pemain tidak terlambat.
import * as THREE from 'three'
import { TUNING, type Level } from '../../difficulty'
import { ALAP, Flight, PIPIT, clamp, damp, lerp, type Input } from '../../flight'
import { heightAt } from '../../world'
import { wrap } from '../tempur'
import { AMAN, KOTA_S, LAPANG, at, half, locate, pad } from './andes'

const F_PIPIT = { ...PIPIT, cruise: 104, burner: 146, margin: 40, floor: 14, brave: 0.5, climb: 0.2, ceiling: 330 }, F_RAJA = { ...ALAP, cruise: 92, burner: 138, turn: 0.66, margin: 30, floor: 18, brave: 0.4, ceiling: 400 }
export const BESAR = 0.92, KAKI = 4.6 * BESAR
export type Fase = 'pipit' | 'daratPipit' | 'muat' | 'naik' | 'antar' | 'turun' | 'bongkar' | 'pamit' | 'keluar' | 'putih' | 'selesai' | 'gagal'
/** detik tiap adegan */ export const LAMA = { daratPipit: 2.2, muat: 6.5, naik: 2.8, bongkar: 3, pamit: 27, putih: 9.5 }
/** jam cerita (detik) saat antrean tiap perjalanan selesai naik; terbang pulang dan antre memakan PULANG */
export const JADWAL = [32 * 60, 24 * 60, 16 * 60, 6 * 60], PULANG = 150, /** jam cerita yang hilang tiap kali Pipit kena */ HILANG = 30
export interface Peluru { pos: THREE.Vector3; vel: THREE.Vector3; t: number }
const v = new THREE.Vector3(), diam: Input = { x: 0, y: 0, ax: 0, ay: 0, burner: false, top: false, cockpit: false }

export class Ungsi {
  f = new Flight({ ...F_PIPIT }); phase: Fase = 'pipit'; t = 0; time = 0; s = 0; lat = 0; road = 0; checkpoint = 0
  /** jam cerita, detik */ jam = 38 * 60; /** perjalanan ke-1 sampai 4 */ ke = 0; telat = false; ulangDarat = 0; kena = 0; private batuk = 0
  peluru: Peluru[] = []; private tembakT = 2; /** senapan sudah diperintah berhenti */ henti = false
  /** letak saat turun: geseran dari pusat lapangan, dan ketinggian di atasnya */ geser = { x: 0, z: 0, y: 0, vx: 0, vz: 0 }; tegak = 0; roda = 0; pintu = 0; private dari = new THREE.Vector3()
  angin = 0; private told = new Set<string>(); private benturT = 0; private rnd = 7
  busy = () => false
  on: { tembak?(p: THREE.Vector3): void; kena?(): void; henti?(): void; daratPipit?(): void; muat?(n: number): void; naik?(n: number): void; antar?(n: number): void; turun?(): void; luput?(cepat: boolean): void; bongkar?(n: number, telat: boolean): void; pamit?(): void; keluar?(): void; tengah?(): void; mepet?(): void; putih?(): void; bunyi?(): void; bentur?(): void; out?(): void; gagal?(): void } = {}
  constructor(public level: Level) { this.reset() }
  get tune() { return TUNING[this.level].ungsi }
  get terbang() { return this.phase === 'pipit' || this.phase === 'antar' || this.phase === 'turun' || this.phase === 'keluar' }
  get film() { return this.phase === 'muat' || this.phase === 'pamit' || this.phase === 'daratPipit' }
  get rajawali() { return this.phase !== 'pipit' && this.phase !== 'daratPipit' }
  get tujuan() { return pad(AMAN[clamp(this.ke, 1, 3) - 1]) }
  private once(k: string) { if (this.told.has(k)) return false; this.told.add(k); return true }
  private acak() { this.rnd = (this.rnd * 16807) % 2147483647; return this.rnd / 2147483647 }
  /** 0 = dari Pipit, 1 sampai 3 = perjalanan itu, 4 = keluar dari lembah */
  reset(level = this.level, from = 0) {
    this.level = level; this.checkpoint = from; this.told.clear(); this.peluru = []; this.t = this.batuk = this.angin = this.benturT = 0; this.tembakT = 2; if (!from) { this.time = this.ulangDarat = this.kena = 0; this.telat = false } this.henti = from > 0; this.ke = Math.max(0, from - 1); this.tegak = 1; this.roda = 1; this.pintu = 1
    if (!from) { this.jam = 38 * 60; const f = (this.f = new Flight({ ...F_PIPIT })), p = at(420, 10); f.pos.set(p.x, 150, p.z); f.yaw = this.road = p.yaw; this.s = 420; this.lat = 10; this.phase = 'pipit' } else { this.jam = (JADWAL[from - 2] ?? 38 * 60) - (from > 1 ? 330 : 0); this.parkir(); if (from === 4) { this.ke = 4; this.jam = JADWAL[3]; this.phase = 'naik' } else { this.phase = 'muat' ; this.muatkan() } }
  }
  /** Rajawali di teras kota, siap berangkat */
  private parkir() { const f = (this.f = new Flight({ ...F_RAJA })); f.pos.set(LAPANG.x, LAPANG.y + KAKI, LAPANG.z); f.yaw = this.road = LAPANG.yaw; f.speed = 0; this.s = KOTA_S; this.lat = -200; this.tegak = this.roda = this.pintu = 1 }
  private muatkan() { this.ke++; this.checkpoint = this.ke; this.phase = this.ke === 4 ? 'pamit' : 'muat'; this.t = 0; this.jam = Math.min(this.jam, 38 * 60); this.parkir(); if (this.ke === 4) this.on.pamit?.(); else this.on.muat?.(this.ke) }
  lewati() { if (this.phase === 'muat') this.t = Math.max(this.t, LAMA.muat - 0.05); else if (this.phase === 'pamit') this.t = Math.max(this.t, 99) }

  step(dt: number, inp: Input) {
    const { f } = this, K = this.tune; this.t += dt; if (this.phase !== 'gagal' && this.phase !== 'selesai' && this.phase !== 'putih') this.time += dt; this.benturT = Math.max(0, this.benturT - dt); this.peluruan(dt)
    if (this.phase === 'pipit') this.pipit(dt, inp)
    else if (this.phase === 'daratPipit') { f.step(dt, { ...diam, y: 0 }); if (this.t > LAMA.daratPipit) this.muatkan() }
    else if (this.phase === 'muat') { const mau = Math.min(JADWAL[this.ke - 1] - (this.ke === 1 ? HILANG * Math.min(6, this.kena) : 0), this.jam); this.jam = lerp(this.jam, mau, damp(1.2, dt)); if (this.t > LAMA.muat) { this.jam = mau; this.berangkat() } }
    else if (this.phase === 'pamit') { this.jam = lerp(this.jam, JADWAL[3], damp(1.4, dt)); if ((this.t > 17.5 && !this.busy()) || this.t > 60) { this.jam = JADWAL[3]; this.berangkat() } }
    else if (this.phase === 'naik') { const k = clamp(this.t / LAMA.naik, 0, 1), e = k * k * (3 - 2 * k); this.pintu = Math.max(0, 1 - k * 2.4); this.roda = 1 - e; this.tegak = 1 - 0.85 * smoothstep(0.45, 1, k); f.pos.y = lerp(LAPANG.y + KAKI, LAPANG.y + 46, e); f.speed = 60 * k * k; f.pos.x -= Math.sin(f.yaw) * f.speed * dt; f.pos.z -= Math.cos(f.yaw) * f.speed * dt; f.pitch = 0.1 * k; f.vel.set(-Math.sin(f.yaw) * f.speed, 12, -Math.cos(f.yaw) * f.speed); this.letak(); if (k >= 1) { this.phase = this.ke === 4 ? 'keluar' : 'antar'; this.t = 0; if (this.ke === 4) this.on.keluar?.(); else this.on.antar?.(this.ke) } }
    else if (this.phase === 'antar') this.antar(dt, inp)
    else if (this.phase === 'turun') this.turun(dt, inp)
    else if (this.phase === 'bongkar') { this.pintu = clamp(this.t * 1.4, 0, 1); if (this.t > LAMA.bongkar) { this.jam -= PULANG; if (this.jam < JADWAL[Math.min(3, this.ke)] - 1) this.telat = true; if (this.ke === 3 && this.jam < JADWAL[3]) { this.gagal(); return } this.muatkan() } }
    else if (this.phase === 'keluar') { this.angkasa(dt, inp, false); this.jam = Math.max(0, JADWAL[3] * (1 - this.t / K.keluar)); if (this.t > K.keluar * 0.5 && this.once('tengah')) this.on.tengah?.(); if ((this.t >= K.keluar && !this.busy()) || this.t > K.keluar + 9) { if (this.s < K.luar) { this.gagal(); return } this.jam = 0; this.phase = 'putih'; this.t = 0; this.on.putih?.() } }
    else if (this.phase === 'putih') { this.angkasa(dt, diam, false); if (this.t > 3.4 && this.once('bunyi')) this.on.bunyi?.(); if (this.t > LAMA.putih) { this.phase = 'selesai'; this.t = 0; this.on.out?.() } }
    else this.angkasa(dt, diam, false)
    if ((this.phase === 'antar' || this.phase === 'turun') && (this.jam -= dt * K.laju * (0.9 + 0.1 * this.ke)) < JADWAL[3] + PULANG) { if (this.once('mepet')) this.on.mepet?.(); if (this.jam < JADWAL[3]) this.gagal() }
  }
  private berangkat() { this.phase = 'naik'; this.t = 0; this.on.naik?.(this.ke) }
  private gagal() { if (this.phase === 'gagal') return; this.phase = 'gagal'; this.t = 0; this.on.gagal?.() }
  private letak() { const q = locate(this.f.pos.x, this.f.pos.z, this.s, 40); this.s = q.s; this.lat = q.lat; this.road = q.yaw }

  // --- babak A: ditembaki orang yang mengira ia musuh
  private pipit(dt: number, inp: Input) {
    const { f } = this, K = this.tune; this.batuk = Math.max(0, this.batuk - dt); f.power = this.batuk ? 0.72 : 1; const y = Math.abs(inp.y) < 0.08 ? clamp((f.pos.y - 170) / 120, -0.3, 0.3) : inp.y; f.step(dt, { ...inp, y }); this.letak(); this.tepi(dt); this.tuntun(dt, inp, at(this.s + 260, this.s > KOTA_S - 700 ? -120 : 0))
    if (!this.henti && (this.tembakT -= dt) < 0) { this.tembakT = K.tembak * (0.9 + 0.3 * this.acak()); const sisi = this.acak() < 0.5 ? -1 : 1, a = at(this.s + 620, sisi * (half(this.s + 620) * 0.9)), p = v.set(a.x, heightAt(a.x, a.z) + 6, a.z).clone(); for (let i = 0; i < 5; i++) { const lama = p.distanceTo(f.pos) / 430, t = new THREE.Vector3().copy(f.pos).addScaledVector(f.vel, lama * K.jitu).add(new THREE.Vector3((this.acak() - 0.5) * 34, (this.acak() - 0.5) * 26, (this.acak() - 0.5) * 34)); this.peluru.push({ pos: p.clone(), vel: t.sub(p).setLength(430), t: -0.11 * i }) } this.on.tembak?.(p) }
    const d = Math.hypot(LAPANG.x - f.pos.x, LAPANG.z - f.pos.z); if (this.s > KOTA_S - 1250 && this.once('henti')) { this.henti = true; this.on.henti?.() } if (d < 175 && f.pos.y < LAPANG.y + 170) { this.phase = 'daratPipit'; this.t = 0; this.on.daratPipit?.() } else if (this.s > KOTA_S + 420) { f.yaw += dt * 1.1 } // kelewatan: berputar pelan kembali ke teras
  }
  private peluruan(dt: number) { for (const p of this.peluru) { p.t += dt; if (p.t < 0) continue; p.pos.addScaledVector(p.vel, dt); if (this.phase === 'pipit' && !this.batuk && this.f.rollWait < 1.1 /* sedang berguling: pelurunya lewat */ && p.pos.distanceTo(this.f.pos) < 11) { p.t = 9; this.batuk = 2.2; this.kena++; this.on.kena?.() } } this.peluru = this.peluru.filter(p => p.t < 2.6) }

  // --- babak B: mengantar
  private tuntun(dt: number, inp: Input, p: { x: number; z: number }) { const { f } = this, k = this.tune.tuntun * (this.phase === 'pipit' ? 0.35 : 1); if (!k) return; const e = wrap(Math.atan2(-(p.x - f.pos.x), -(p.z - f.pos.z)) - f.yaw); f.yaw += clamp(e, -0.6, 0.6) * dt * k * (1 - 0.8 * Math.abs(inp.x)) }
  private tepi(dt: number) { const { f } = this, p = f.pos, rx = Math.cos(f.yaw), rz = -Math.sin(f.yaw); let push = 0; for (const k of [-1, 1]) if (heightAt(p.x + rx * 26 * k, p.z + rz * 26 * k) > p.y - 6) push -= k; if (push) { const m = 60 * dt * push; p.x += rx * m; p.z += rz * m; f.yaw -= push * 0.8 * dt; if (!this.benturT) { this.benturT = 1.4; f.speed *= 0.86; this.on.bentur?.() } } }
  private angkasa(dt: number, inp: Input, ke: boolean) {
    const { f } = this, berat = this.ke === 3 && this.phase === 'antar'; f.power = berat ? 0.9 : 1; const y = Math.abs(inp.y) < 0.08 ? clamp((f.pos.y - (berat ? 210 : 165)) / 140, -0.25, 0.25) : inp.y * (berat && inp.y < 0 ? 0.72 : 1); f.step(dt, { ...inp, y }); this.letak(); this.tegak = Math.max(0, this.tegak - dt * 0.5); this.roda = Math.max(0, this.roda - dt); this.pintu = 0; this.tepi(dt); const p = this.tujuan; this.tuntun(dt, inp, ke && Math.hypot(p.x - f.pos.x, p.z - f.pos.z) < 900 ? p : at(this.s + 240)); if (this.phase === 'putih' || this.phase === 'selesai' || this.phase === 'gagal') f.yaw += clamp(wrap(this.road - f.yaw), -1, 1) * dt * 0.6
    // perjalanan kedua: angin lembah dari samping, datang bergelombang
    this.angin = this.ke === 2 && this.phase === 'antar' ? this.tune.angin * Math.max(0, Math.sin(this.t * 0.9 - 0.6)) * (Math.sin(this.t * 0.23) > -0.2 ? 1 : -1) : lerp(this.angin, 0, damp(2, dt)); if (this.angin) { f.pos.x += Math.cos(this.road) * this.angin * dt; f.pos.z -= Math.sin(this.road) * this.angin * dt }
  }
  private antar(dt: number, inp: Input) {
    this.angkasa(dt, inp, true); const p = this.tujuan, { f } = this, d = Math.hypot(p.x - f.pos.x, p.z - f.pos.z)
    if (d < 230 && f.pos.y < p.y + 190) { this.phase = 'turun'; this.t = 0; this.dari.copy(f.pos); this.geser = { x: f.pos.x - p.x, z: f.pos.z - p.z, y: f.pos.y - p.y, vx: f.vel.x, vz: f.vel.z }; this.on.turun?.() } else if (this.s > AMAN[this.ke - 1].s + 520) f.yaw += dt * 0.9
  }
  /** turun tegak: jempol menggeser Rajawali di atas lapangan, dan ketinggiannya berkurang sendiri selama dekat ke tengah */
  private turun(dt: number, inp: Input) {
    const { f } = this, g = this.geser, p = this.tujuan, K = this.tune, s = Math.sin(f.yaw), c = Math.cos(f.yaw), d = Math.hypot(g.x, g.z), w = K.angin * (this.ke === 2 ? 0.42 : 0.16) * Math.sin(this.t * 1.1), tahan = Math.min(1, this.t / 1.6); this.tegak = Math.min(1, this.tegak + dt * 0.75); this.roda = Math.min(1, this.roda + dt * 0.6)
    // bantuan: jauh dari tengah ditarik mendekat; di dekat tengah pemain yang menentukan
    const tarik = clamp((d - 34) / 60, 0, 1), ax = (inp.x * c + inp.y * s) * 34 - (g.x / (d || 1)) * tarik * 42 + Math.cos(this.road) * w, az = (-inp.x * s + inp.y * c) * 34 - (g.z / (d || 1)) * tarik * 42 - Math.sin(this.road) * w; g.vx = lerp(g.vx, ax, damp(0.6 + 1.2 * tahan, dt)); g.vz = lerp(g.vz, az, damp(0.6 + 1.2 * tahan, dt)); g.x += g.vx * dt; g.z += g.vz * dt
    const dekat = d < K.lingkar * 2.1, laju = g.y > 60 ? 26 : dekat ? 13 : 3; g.y = Math.max(KAKI, g.y - laju * tahan * dt); f.pos.set(p.x + g.x, p.y + g.y, p.z + g.z); f.vel.set(g.vx, -laju, g.vz); f.speed = Math.hypot(g.vx, g.vz); f.turn = lerp(f.turn, inp.x * 0.4, damp(3, dt)); f.bank = lerp(f.bank, -inp.x * 0.16, damp(3, dt)); f.pitch = lerp(f.pitch, inp.y * 0.08, damp(3, dt)); f.burn = lerp(f.burn, 0, damp(2, dt)); this.letak()
    if (g.y <= KAKI + 0.01) { if (d < K.lingkar && Math.hypot(g.vx, g.vz) < K.pelan) { this.phase = 'bongkar'; this.t = 0; g.vx = g.vz = 0; f.pitch = 0; f.bank = 0; f.speed = 0; this.on.bongkar?.(this.ke, this.jam - PULANG < JADWAL[Math.min(3, this.ke)] - 1) } else { this.ulangDarat++; g.y = 42; this.on.luput?.(d < K.lingkar) } }
  }
}
const smoothstep = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }

export interface Habit { shake: number; lag: number; burner: boolean; diam?: boolean; tinggi?: boolean; santai?: boolean }
export const HABITS: Record<string, Habit> = { rapi: { shake: 0, lag: 0, burner: true }, biasa: { shake: 0.14, lag: 0.12, burner: true }, jempol: { shake: 0.22, lag: 0.26, burner: true }, kikuk: { shake: 0.32, lag: 0.4, burner: true }, santai: { shake: 0.14, lag: 0.12, burner: false }, tinggi: { shake: 0.1, lag: 0.1, burner: true, tinggi: true }, diam: { shake: 0, lag: 0, burner: false, diam: true } }
export function makePilot(g: Ungsi, h: Habit, seed = 1) {
  let t = 0; const late: Input[] = []
  return (dt: number): Input => {
    t += dt; const { f } = g, o: Input = { ...diam }; if (h.diam) return o; const n = (k: number) => h.shake * Math.sin(t * k + seed) * Math.sin(t * k * 0.4 + seed * 2)
    if (g.phase === 'turun') { const q = g.geser, s = Math.sin(f.yaw), c = Math.cos(f.yaw), ex = -(q.x + q.vx * 0.7) / 26, ez = -(q.z + q.vz * 0.7) / 26; o.x = clamp(ex * c - ez * s + n(2), -1, 1); o.y = clamp(ex * s + ez * c + n(1.6), -1, 1) }
    else { if (!h.diam && g.phase === 'pipit' && !f.rollWait && g.peluru.some(p => p.t > 0 && p.pos.distanceTo(f.pos) < 95 + 60 * h.shake)) f.roll(); let p = at(g.s + 230, g.phase === 'pipit' ? -40 : 0), y = 170; const G = g.phase === 'pipit' ? { ...LAPANG } : g.phase === 'antar' ? g.tujuan : null, d = G ? Math.hypot(G.x - f.pos.x, G.z - f.pos.z) : 9e9; if (G && d < 1000) { p = { ...p, x: G.x, z: G.z }; y = G.y + 90 } if (g.phase === 'antar' && g.ke === 3) y = 300; if (h.tinggi) y = 900; const e = wrap(Math.atan2(-(p.x - f.pos.x), -(p.z - f.pos.z)) - f.yaw); o.x = clamp(-e * 2.4 + n(2.1), -1, 1); o.y = clamp((f.pos.y - y) / 60 + n(1.7), -1, 1); o.burner = h.burner && (d > 500 || g.phase === 'keluar') }
    if (!h.lag) return o; late.push(o); return late.length > h.lag / dt ? late.shift()! : late[0]
  }
}
