// Aturan misi 4.3 Cermin, tanpa DOM: duel satu lawan satu di atas padang garam. Tidak ada yang gagal di sini.
// A saling mengukur. B ia menirukan gerakan pemain setengah detik kemudian: roll dulu, lalu tembak saat ia ikut berputar. C misil habis, dan ia selalu berakhir tepat di atas pemain.
import * as THREE from 'three'
import { TUNING, type Level } from '../../difficulty'
import { ALAP, Flight, clamp, damp, lerp, type Input } from '../../flight'
import { SUN } from '../../world'
import { Tempur, gerakCermin, wrap, type Musuh } from '../tempur'

const FRAME = { ...ALAP, cruise: 126, burner: 205, turn: 0.86, margin: 16, floor: 7, brave: 0, ceiling: 330 }
export const PUSAT = { x: 6144, z: 6144, r: 3300 }
export const TUNDA = 0.5, MISIL = 4, TIRU_MIN = 30
export type Fase = 'datang' | 'ukur' | 'tiru' | 'habis' | 'atas' | 'pergi' | 'salam' | 'selesai'
/** detik tiap adegan */ export const LAMA = { datang: 5, ukur: 34, tiru: 80, habis: 13, atas: 12.2, pergi: 4.5, salam: 11 }
export const GOYANG = 2.4
const v = new THREE.Vector3()

export class Duel {
  f = new Flight({ ...FRAME }); T: Tempur; e!: Musuh; phase: Fase = 'datang'; t = 0; time = 0
  kena = 0; /** pernah mengenai sayapnya */ gores = false; pola: 'silang' | 'buntut' | 'depan' = 'silang'; private polaT = 0; private n = 0; private cincin = 0
  /** gerakan pemain setengah detik yang lalu */ private jejak: { x: number; y: number; b: number }[] = []; private rolT: number[] = []; tiruan = { x: 0, y: 0, b: 0 }
  /** cincin terakhir: 0 belum, 1 mengecil, 2 berhenti sendiri, 3 pemain roll */ akhir = 0; /** 0..1 telapak di kaca */ tangan = 0
  langkah = 0; private langkahT = 0; dibalas = false; private told = new Set<string>()
  on: { pola?(p: Duel['pola']): void; mulai?(): void; tiru?(): void; petunjuk?(n: number): void; gores?(): void; elak?(): void; habis?(kosong: boolean): void; atas?(): void; berhenti?(): void; pergi?(): void; salam?(): void; langkah?(n: number): void; dibalas?(): void; out?(): void } = {}
  constructor(public level: Level) { this.T = new Tempur(this.f, TUNING[level].hold, MISIL); this.reset() }
  get tune() { return TUNING[this.level].duel2 }
  get tempur() { return this.phase === 'ukur' || this.phase === 'tiru' }
  get terbang() { return this.tempur || this.phase === 'habis' || this.phase === 'atas' || this.phase === 'salam' }
  private once(k: string) { if (this.told.has(k)) return false; this.told.add(k); return true }
  kait: Tempur['on'] = {}
  pasang(o: Tempur['on']) { this.kait = { ...o, elak: (e, m) => { o.elak?.(e, m); this.on.elak?.() }, kena: n => { o.kena?.(n); this.kena++ }, jatuh: (e, m) => { o.jatuh?.(e, m); e.hp = 1; e.sting = 1; if (!this.gores) { this.gores = true; this.on.gores?.() } } }; this.T.on = this.kait }
  reset(level = this.level, from: Fase = 'datang') {
    this.level = level; this.told.clear(); this.t = this.time = this.kena = this.polaT = this.n = this.cincin = this.akhir = this.tangan = this.langkah = this.langkahT = 0; this.gores = this.dibalas = false; this.jejak = []; this.rolT = []; this.pola = 'silang'; this.tiruan = { x: 0, y: 0, b: 0 }
    const f = (this.f = new Flight({ ...FRAME })), T = (this.T = new Tempur(f, TUNING[level].hold, MISIL)); T.isi = false; T.on = this.kait; f.slot = false; f.yaw = Math.atan2(-SUN.x, -SUN.z); f.pos.set(PUSAT.x - SUN.x * -1300, 110, PUSAT.z - SUN.z * -1300)
    this.e = T.tambah('cermin', v.set(f.pos.x - Math.sin(f.yaw) * 1500, 118, f.pos.z - Math.cos(f.yaw) * 1500), { sasaran: false, yaw: f.yaw + Math.PI }); this.e.r = 20; this.phase = from; if (from !== 'datang') this.taruh(-190)
    if (from === 'habis') T.ammo = 0
  }
  private taruh(a: number) { const { f, e } = this; e.pos.set(f.pos.x - Math.sin(f.yaw) * a, f.pos.y + 20, f.pos.z - Math.cos(f.yaw) * a); e.vel.copy(f.vel); e.yaw = f.yaw }
  rolled() { this.T.rolled(); if (this.phase === 'tiru') this.rolT.push(TUNDA); if (this.phase === 'atas' && this.akhir === 1) { this.akhir = 3; if (this.T.shot) this.T.shot.live = false } }

  step(dt: number, inp: Input) {
    const { f, T, e } = this; this.t += dt; this.time += dt
    // sesudah misil habis, tangan Bayu makin tidak berarti: jetnya makin lurus ke matahari
    const kendali = this.phase === 'atas' ? 0.25 : this.phase === 'habis' ? 1 - 0.5 * clamp(this.t / LAMA.habis, 0, 1) : this.phase === 'salam' ? 0.7 : this.terbang ? 1 : 0, ke = Math.atan2(-SUN.x, -SUN.z), bantu = clamp(wrap(f.yaw - ke) * 1.2, -0.6, 0.6)
    f.step(dt, { ...inp, x: inp.x * kendali + bantu * (1 - kendali), y: inp.y * kendali + clamp((f.pos.y - 120) / 90, -0.4, 0.4) * (1 - kendali), burner: inp.burner && kendali === 1 }); this.pagar(dt); T.boleh = false; T.step(dt, this.tempur); e.lengah = false
    if (this.phase === 'datang') { gerakCermin(e, f, { a: lerp(1500, 330, clamp(this.t / LAMA.datang, 0, 1)), b: 0, y: 6, kaku: 2, max: 500 }, dt); if (this.t > LAMA.datang) { this.phase = 'ukur'; this.t = this.polaT = 0; this.on.mulai?.() } }
    else if (this.phase === 'ukur') this.ukur(dt); else if (this.phase === 'tiru') this.tiru(dt); else if (this.phase === 'habis') this.habis(dt); else if (this.phase === 'atas') this.atas(dt); else this.salam(dt)
    if (e.pos.y < 9) e.pos.y = 9
  }
  private pagar(dt: number) { const { f } = this, dx = f.pos.x - PUSAT.x, dz = f.pos.z - PUSAT.z, d = Math.hypot(dx, dz) - PUSAT.r; if (d > 0) f.yaw += clamp(wrap(Math.atan2(dx, dz) - f.yaw), -1, 1) * dt * Math.min(1.2, 0.3 + d / 500) }
  private ganti(p: Duel['pola']) { this.pola = p; this.polaT = 0; this.cincin = 0; this.n++; this.on.pola?.(p) }
  /** pola di belakang: satu cincin yang lambat */
  private belakang(dt: number, lambat = this.tune.lambat) { const { f, T, e } = this, g = T.clock; e.sasaran = false; gerakCermin(e, f, { a: -190, b: 30 * Math.sin(g * 0.8), y: 16, kaku: 1.6 }, dt); if (!this.cincin && this.polaT > 1.6 && e.pos.distanceTo(f.pos) < 380) { this.cincin = 1; T.tembak(e, lambat) } }
  private ukur(dt: number) {
    const { f, T, e } = this; this.polaT += dt; const g = this.polaT
    if (this.pola === 'silang') { gerakCermin(e, f, { a: 330 - 90 * g, b: -30 * g, y: 14, kaku: 1.5, max: 420 }, dt); if (g > 4.5) this.ganti('buntut') } // ia selalu membuka ke kiri dulu
    else if (this.pola === 'buntut') { this.belakang(dt); if (g > 7 && !T.shot) this.ganti('depan') }
    else { e.sasaran = true; const buka = g < 2 ? -110 * Math.min(1, g) : 105 * Math.sin((g - 2) * 1.2 - 1.57); gerakCermin(e, f, { a: 240, b: buka, y: 16 + 34 * Math.sin(g * 0.9), kaku: 1.4 }, dt); if (g > 8.5 && !e.spin) this.ganti('buntut') }
    if (this.t > LAMA.ukur && this.pola !== 'silang' && !T.shot && !e.spin) { this.phase = 'tiru'; this.t = 0; T.ammo = MISIL; this.ganti('depan'); this.on.tiru?.() }
  }
  private tiru(dt: number) {
    const { f, T, e } = this, q = this.jejak, u = this.tiruan; this.polaT += dt; q.push({ x: f.sx, y: f.sy, b: f.bank }); const n = Math.round(TUNDA / dt); if (q.length > n) Object.assign(u, q[q.length - 1 - n]); if (q.length > 200) q.splice(0, 100)
    for (let i = this.rolT.length - 1; i >= 0; i--) if ((this.rolT[i] -= dt) <= 0) { this.rolT.splice(i, 1); if (!e.spin && this.pola === 'depan') { e.spin = 0.001; this.tertiru = true } } if (!e.spin) this.tertiru = false
    if (this.pola === 'depan') { e.sasaran = true; e.lengah = this.tertiru && e.spin > 0; gerakCermin(e, f, { a: 215, b: 70 * u.x, y: 12 - 46 * u.y, kaku: 2.1, bank: u.b }, dt); if (this.polaT > 17 && !e.spin) this.ganti('buntut') } else { this.belakang(dt, this.tune.lambat * 1.1); if (this.polaT > 7 && !T.shot) this.ganti('depan') }
    if (!this.gores) this.tune.petunjuk.forEach((d, i) => { if (this.t > d && this.once(`p${i}`)) this.on.petunjuk?.(i) })
    if ((this.t > TIRU_MIN && T.ammo === 0 && !T.rockets.length && !T.shot) || (this.t > (T.ammo === MISIL ? 34 : LAMA.tiru) && !T.shot)) { this.phase = 'habis'; this.t = 0; e.sasaran = false; this.on.habis?.(T.ammo === 0) }
  }
  tertiru = false
  /** apa pun yang dilakukan pemain, ia tetap di dekatnya, makin rapat, lalu naik ke atasnya */
  private habis(dt: number) { const { f, e } = this, k = clamp(this.t / LAMA.habis, 0, 1); gerakCermin(e, f, { a: lerp(-150, -6, k), b: lerp(60, 0, k) * Math.sin(this.t * 1.1), y: lerp(12, 34, k), kaku: 1.6 + 1.6 * k }, dt); if (this.t > LAMA.habis) { this.phase = 'atas'; this.t = 0; this.on.atas?.() } }
  private atas(dt: number) {
    const { f, T, e } = this, s = Math.sin(f.yaw), c = Math.cos(f.yaw), k = damp(4, dt); v.set(f.pos.x - s * 1.5, f.pos.y + 11.8, f.pos.z - c * 1.5); e.pos.lerp(v, this.t < 0.1 ? 1 : k).addScaledVector(f.vel, dt * (this.t < 0.1 ? 0 : 1 - k)); e.vel.copy(f.vel); e.yaw += wrap(f.yaw - e.yaw) * k; e.pitch = f.pitch; e.bank = lerp(e.bank, Math.PI, damp(this.t < 0.1 ? 99 : 3.2, dt)); e.spin = 0
    if (this.t > 2 && !this.akhir) { this.akhir = 1; T.tembak(e, 1); T.shot!.sunyi = true } if (this.t > 3.4) this.tangan = Math.min(1, this.tangan + dt / 1.2)
    // cincin yang paling lambat dari semuanya: waktunya diatur di sini, dan ia berhenti sendiri sebelum tertutup
    const n = T.shot; if (n) { n.pos.copy(e.pos); n.vel.set(0, 0, 0); if (this.akhir === 1) { n.close = 1e-3; n.tti = Math.max(0.42, 2.4 - (this.t - 2) * 0.32); if (n.tti <= 0.42) { this.akhir = 2; this.on.berhenti?.() } } if (this.akhir !== 1 && this.t > 8.6) T.shot = null }
    if (this.t > LAMA.atas) { T.shot = null; this.phase = 'pergi'; this.t = 0; this.on.pergi?.() }
  }
  private salam(dt: number) {
    const { f, e } = this, S = this.phase === 'salam', G = this.t; if (this.phase === 'selesai') { gerakCermin(e, f, { a: 420 + 160 * G, b: 0, y: 40 + 12 * G, kaku: 1.2, max: 600 }, dt); return } this.tangan = Math.max(0, this.tangan - dt)
    const nod = S && G > 0.6 && G < 0.6 + GOYANG ? Math.sin(((G - 0.6) / (GOYANG / 3)) * Math.PI) * 0.95 : S && G > 5.4 && G < 5.4 + GOYANG && !this.dibalas ? Math.sin(((G - 5.4) / (GOYANG / 3)) * Math.PI) * 0.95 : 0; gerakCermin(e, f, { a: S ? 190 + 5 * G : lerp(20, 190, clamp(G / LAMA.pergi, 0, 1)), b: 0, y: S ? 24 : 28, kaku: 1.8, bank: S ? nod : 0 }, dt)
    if (!S) { if (G > LAMA.pergi) { this.phase = 'salam'; this.t = 0; this.on.salam?.() } return }
    this.langkahT += dt; if (!this.dibalas && G > 0.6 + GOYANG * 0.6) { if (this.langkah && this.langkahT > 2) this.langkah = 0; const mau = this.langkah % 2 ? 1 : -1; if (f.turn * mau > this.tune.goyang) { this.langkah++; this.langkahT = 0; this.on.langkah?.(this.langkah); if (this.langkah >= 3) { this.dibalas = true; this.t = Math.max(this.t, LAMA.salam - 3); this.on.dibalas?.() } } }
    if (G > LAMA.salam) { this.phase = 'selesai'; this.t = 0; this.on.out?.() }
  }
}

export interface Habit { umpan: boolean; tembak: boolean; salam: boolean; shake: number; diam?: boolean }
export const HABITS: Record<string, Habit> = { rapi: { umpan: true, tembak: true, salam: true, shake: 0 }, biasa: { umpan: false, tembak: true, salam: true, shake: 0.2 }, damai: { umpan: false, tembak: false, salam: false, shake: 0.2 }, diam: { umpan: false, tembak: false, salam: false, shake: 0, diam: true } }
export function makePilot(g: Duel, h: Habit, on: { roll(): void; fire(): void }) {
  let t = 0, wait = 1, umpan = -1
  return (dt: number): Input => {
    t += dt; wait -= dt; const { f, T, e } = g, o: Input = { x: 0, y: 0, ax: 0, ay: 0, burner: false, top: false, cockpit: false }; if (h.diam) return o; const s = T.shot; if (s?.live && s.tti < 0.6 && g.phase !== 'atas' && !f.rollWait) on.roll()
    if (e.sasaran) { const a = wrap(Math.atan2(-(e.pos.x - f.pos.x), -(e.pos.z - f.pos.z)) - f.yaw); o.x = clamp(-a * 2.2 + h.shake * Math.sin(t * 2), -1, 1) * (g.phase === 'tiru' ? 0.35 : 1); o.y = clamp((f.pos.y - e.pos.y) / 70, -1, 1) }
    if (h.tembak && T.lock >= 1 && wait < 0) { if (h.umpan && g.phase === 'tiru') { if (umpan < 0) { if (!f.rollWait) { on.roll(); umpan = 0 } } else if ((umpan += dt) > 0.15) { on.fire(); umpan = -1; wait = 3.5 } } else if (!h.umpan || g.phase === 'tiru' || T.ammo > 4) { on.fire(); wait = 3 } }
    if (g.phase === 'salam' && h.salam && g.t > 2.6) o.x = g.langkah % 2 ? 1 : -1; return o
  }
}
