// Aturan misi 4.1 Mesin yang Berbisik, tanpa DOM: burner damar yang kencang, tarikan yang harus dibujuk, dan gerbang uji yang hanya membaca jet saat damarnya menyala.
// Membujuk = condong sedikit ke arah tarikan sampai ia tenang, lalu membawa jet pulang. Melawan membuatnya makin liar.
import { TUNING, type Level } from '../../difficulty'
import { ALAP, Flight, clamp, damp, lerp, type Input } from '../../flight'
import { heightAt, smooth } from '../../world'
import { wrap } from '../m11/course'
import { AKHIR, GERBANG, LUBANG, MULAI, S1, S2, S3, S4, UAP, at, half, locate, type Gerbang } from './es'

const FRAME = { ...ALAP, cruise: 118, burner: 212, turn: 0.86, margin: 24, floor: 9, brave: 0, ceiling: 190 }
/** ketinggian jelajah: tepat di tengah lubang gerbang */ export const JELAJAH = 38
export const BESAR = 1.35, SAYAP = 7.85 * BESAR
export const LEPAS_MAKS = 3, TITIK_MAKS = 12
export interface Tarikan { arah: 1 | -1; /** detik sejak mulai */ t: number; /** 0..1 sudah dibujuk */ bujuk: number; /** detik tidak ditangani */ biar: number; selesai: number }
export type Fase = 'latihan' | 'uji' | 'lepas' | 'gagal' | 'selesai'
/** titik ulang: awal babak 1 sampai 4 */ export const DARI = [S1 - 900, S2 - 250, S3 - 250, S4 - 250]
export const babakDi = (s: number) => (s < S2 ? 1 : s < S3 ? 2 : s < S4 ? 3 : 4) as Gerbang['babak']
/** uap: 0 diam, 0..1 tanda, 1 menyembur penuh */
export const kuatUap = (i: number, t: number) => { const f = ((t + UAP[i].ph) % 4.6) / 4.6; return f < 0.42 ? 0 : f < 0.58 ? 0.12 * smooth(0.42, 0.5, f) : smooth(0.58, 0.64, f) * (1 - smooth(0.9, 1, f)) }

export class Uji {
  f = new Flight({ ...FRAME }); phase: Fase = 'uji'; time = 0; t = 0; s = 0; lat = 0; road = 0; safe = 0
  /** damar 0..1 nyala burner, liar 0..1 */ damar = 0; liar = 0; burner = false
  tarik: Tarikan | null = null; /** dorongan yang sedang terasa, -1 kiri..1 kanan */ dorong = 0; /** letak jempol yang sudah dihaluskan */ stick = 0
  /** 0..1 menuju hilang kendali */ goyah = 0; lepas = 0; sembuh = 0
  dibaca: boolean[] = GERBANG.map(() => false); lewat: boolean[] = GERBANG.map(() => false); berikut = 0; /** detik lampu gerbang berikutnya masih menyala */ nyala = 0; penuh = 1
  /** titik musuh di tepi radar */ titik = 0; private pakai = 0; private isiTitik = 0; /** sesudah jeda, burner yang belum sempat ditahan dimaafkan */ maaf() { this.tanpa = -3 }
  checkpoint = 0; /** tidak pernah melepas burner sejak uji dimulai */ setia = true; private tanpa = 0; pernahLepas = false; kurang = false
  /** 1 = tahan burner, 2 = tarikan pertama, 3 = tarikan kedua */ latih = 0; latihT = 0; beres = false; ulangLatih = 0
  /** detik jet yang jinak ikut menuntun pulang */ private pulang = 0; /** tarikan yang dihindari dengan melepas burner membuat yang berikutnya lebih kuat */ marah = 0; private jeda = 0; private arah: 1 | -1 = 1; private n = 0; private told = new Set<string>(); private uapKena = 0; private acak = 1
  on: { latih?(n: number): void; beres?(n: number): void; siap?(): void; ulang?(): void; nyala?(): void; tarik?(t: Tarikan): void; lepasBurner?(): void; tenang?(t: Tarikan): void; melawan?(): void; gerbang?(baca: boolean, i: number, telat: boolean): void; lepas?(n: number): void; pulih?(): void; bentur?(): void; uap?(i: number): void; titik?(n: number): void; babak?(n: number): void; kurang?(): void; gagal?(): void; out?(): void } = {}
  constructor(public level: Level) { this.reset() }
  get tune() { const T = TUNING[this.level]; return { ...T.liar, guide: T.pass.guide, guard: T.pass.guard } }
  get flying() { return this.phase === 'latihan' || this.phase === 'uji' || this.phase === 'lepas' }
  get babak() { return babakDi(this.s) }
  /** gerbang babak ini yang dihitung, dan berapa yang harus terbaca */
  hitung(b = this.babak) { const g = GERBANG.map((q, i) => ({ q, i })).filter(x => x.q.babak === b); return { ada: g.length, baca: g.filter(x => this.dibaca[x.i]).length, lewat: g.filter(x => this.lewat[x.i]).length, perlu: Math.ceil(g.length * this.tune.perlu - 1e-6) } }
  private once(k: string) { if (this.told.has(k)) return false; this.told.add(k); return true }
  private rnd() { this.acak = (this.acak * 16807) % 2147483647; return this.acak / 2147483647 }

  reset(level = this.level, from = 0, latihan = false) {
    this.level = level; this.phase = latihan ? 'latihan' : 'uji'; this.checkpoint = from; this.t = this.safe = this.damar = this.liar = this.dorong = this.stick = this.goyah = this.lepas = this.sembuh = this.tanpa = this.uapKena = this.marah = 0; this.burner = this.kurang = false; this.tarik = null; this.jeda = 1.6; this.n = from; this.acak = 77 + from * 13; this.told.clear(); this.latih = 0; this.beres = false; this.ulangLatih = 0
    if (!from) { this.time = this.pakai = this.titik = 0; this.setia = true; this.pernahLepas = false; this.dibaca.fill(false); this.lewat.fill(false) } else { this.setia = false; GERBANG.forEach((g, i) => { if (g.babak > from) this.dibaca[i] = this.lewat[i] = false }) }
    this.letak(latihan ? MULAI : DARI[from]); this.cari(); if (latihan) this.lanjutLatihan()
  }
  private letak(s: number) { const f = (this.f = new Flight({ ...FRAME })), p = at(s); f.slot = f.sheer = true; f.pos.set(p.x, JELAJAH, p.z); f.yaw = this.road = p.yaw; f.speed = FRAME.cruise; this.s = s; this.lat = 0 }
  private cari() { this.berikut = GERBANG.findIndex(g => g.s > this.s + 60); if (this.berikut < 0) this.berikut = GERBANG.length; this.isiLampu() }
  /** lampu gerbang padam kalau jet terlalu lama: cukup longgar dengan burner, tidak cukup tanpa */
  private isiLampu() { const g = GERBANG[this.berikut]; this.nyala = this.penuh = g ? Math.max(1, (g.s - this.s) / (118 + (212 - 118) * this.tune.sisa) + 0.8) : 0 }

  // --- latihan
  lanjutLatihan() { this.latih++; this.latihT = 0; this.beres = false; if (this.latih > 3) { this.selesaiLatihan(); return } this.on.latih?.(this.latih) }
  selesaiLatihan() { this.latih = 0; this.beres = false; this.phase = 'uji'; this.time = 0; this.goyah = 0; this.lepas = 0; this.pakai = this.titik = 0; this.liar = Math.min(this.liar, 0.2); this.setia = true; this.tanpa = 0; this.jeda = 2.4; this.tarik = null; const v = this.f.speed; this.letak(S1 - 900); this.f.speed = v; this.cari(); this.on.siap?.() }
  private latihan(dt: number) {
    this.latihT += dt; if (this.s > S2 - 1500) { this.letak(MULAI + 400); this.tarik = null; this.jeda = 1.5; this.ulangLatih++; this.on.ulang?.() }
    if (this.beres) { if (this.latihT > 1.9) this.lanjutLatihan(); return }
    if (this.latih === 1) { if (this.damar > 0.9 && (this.sembuh += dt) > 1.3) { this.sembuh = 0; this.usai() } }
    else if (!this.tarik && this.latihT > 0.7 && this.damar > 0.6) this.mulaiTarik(this.latih === 2 ? 1 : -1)
  }
  private usai() { this.beres = true; this.latihT = 0; this.on.beres?.(this.latih) }

  private mulaiTarik(arah: 1 | -1) { this.tarik = { arah, t: 0, bujuk: 0, biar: 0, selesai: 0 }; this.on.tarik?.(this.tarik) }
  /** jarak ke gerbang berikutnya: tarikan datang sesudah satu gerbang lewat, supaya masih ada jalan untuk membawa jet pulang */
  get ruang() { const g = GERBANG[this.berikut]; return g ? g.s - this.s : 1e9 }
  /** letak jempol yang benar: condong sedikit ke arah tarikan */
  get zona(): [number, number] { return this.tune.zona }

  step(dt: number, inp: Input) {
    const { f } = this, T = this.tune; this.t += dt; if (this.phase === 'uji' || this.phase === 'lepas') this.time += dt; this.safe = Math.max(0, this.safe - dt)
    if (this.phase === 'gagal') { f.step(dt, { ...inp, x: 0.2, y: -0.2, burner: false, top: false }); this.damar = lerp(this.damar, 0, damp(3, dt)); return }
    if (this.phase === 'lepas') { this.sembuh -= dt; if (this.sembuh <= 0) { this.phase = this.latih ? 'latihan' : 'uji'; this.goyah = 0; this.liar = 0.15; this.jeda = 2; this.safe = 1; this.on.pulih?.() } }
    const lepas = this.phase === 'lepas', selesai = this.phase === 'selesai', bisa = !lepas && !selesai; this.burner = inp.burner && bisa; this.damar = lerp(this.damar, this.burner ? 1 : 0, damp(this.burner ? 5 : 2.4, dt)); if (this.damar > 0.5 && this.once('nyala')) this.on.nyala?.()
    this.liar = clamp(this.liar + (this.burner ? dt / T.lama : -dt / 3.5), this.babak === 4 && this.burner && !this.latih ? 0.75 : 0, 1); this.stick = lerp(this.stick, bisa ? inp.x : 0, damp(12, dt))
    // makin lama dipakai, makin banyak yang mendengarkan. Tidak pernah dijelaskan
    if (this.burner && !this.latih) { this.pakai += dt; const n = Math.min(TITIK_MAKS, Math.floor(this.pakai / 5.2)); if (n > this.titik) { this.titik = n; this.on.titik?.(n) } }
    if (this.babak === 4 && this.phase === 'uji' && this.titik < TITIK_MAKS && (this.isiTitik += dt) > 1.3) { this.isiTitik = 0; this.titik++; this.on.titik?.(this.titik) } // di lari terakhir semuanya sudah berkumpul
    if (this.phase === 'uji') { this.tanpa = this.burner ? 0 : this.tanpa + dt; if (this.setia && this.tanpa > (this.time < 5 ? 5 : 0.7)) this.setia = false }

    // --- tarikan
    let mau = 0; const q = this.tarik
    if (q) {
      q.t += dt; const x = this.stick * q.arah, [a, b] = this.zona
      if (q.selesai) { q.selesai += dt; if (q.selesai > 0.5) { this.tarik = null; this.jeda = q.bujuk >= 1 || this.latih ? this.jedaBerikut() : 1; if (this.latih > 1 && !this.beres) this.usai() } }
      else if (!this.burner && this.damar < 0.3) { q.selesai = 0.01; if (!this.latih) { this.goyah += T.lepas; this.jeda = 1; this.marah = Math.min(1, this.marah + 0.5); this.on.lepasBurner?.() } } // jalan darurat yang ada harganya: Kendali terpotong, dan tarikan berikutnya datang lebih cepat dan lebih kuat
      else {
        const kuat = Math.min(1, q.t / 0.5); mau = q.arah * kuat * (0.55 + 0.45 * this.liar + 0.4 * this.marah) * (1 - 0.85 * q.bujuk)
        if (x >= a && x <= b) { q.bujuk = Math.min(1, q.bujuk + dt / T.bujuk); q.biar = Math.max(0, q.biar - dt) } else { q.bujuk = Math.max(0, q.bujuk - dt * 0.5); q.biar += dt; if (q.t > T.sabar && !this.latih) this.goyah += dt * (x < -0.2 ? T.lawan : T.biar); if (x < -0.35 && q.t > 0.6 && this.once(`lawan${this.n}`)) this.on.melawan?.() }
        if (q.bujuk >= 1) { q.selesai = 0.01; this.marah = 0; this.liar = Math.max(0, this.liar - 0.3); this.goyah = Math.max(0, this.goyah - 0.22); this.pulang = 1.1; this.on.tenang?.(q) }
      }
      if (q.selesai && !this.burner && this.latih > 1 && !this.beres && q.bujuk < 1) { this.tarik = null; this.jeda = 1 }
    } else if (this.phase === 'uji' && this.damar > 0.7 && this.s < AKHIR - 500 && (this.jeda -= dt) < 0 && this.ruang > T.ruang) { this.n++; this.arah = this.rnd() < 0.62 ? (-this.arah as 1 | -1) : this.arah; this.mulaiTarik(this.arah) }
    this.dorong = lerp(this.dorong, mau, damp(7, dt)); if (bisa) { f.yaw -= this.dorong * T.tarik * dt; this.goyah = clamp(this.goyah - (q && !q.selesai ? 0 : dt * T.reda), 0, 1.2) }

    // --- terbang
    const y0 = f.pos.y; let x = bisa ? inp.x : 0, y = bisa ? inp.y : 0; f.frame.turn = FRAME.turn * (1 - 0.18 * this.damar); this.pulang = Math.max(0, this.pulang - dt); if ((T.guide || this.pulang || this.latih) && bisa) { const g = GERBANG[this.berikut], p = g && g.s - this.s < 900 ? at(Math.min(g.s, this.s + 330), g.lat) : at(this.s + 260), ke = wrap(Math.atan2(-(p.x - f.pos.x), -(p.z - f.pos.z)) - f.yaw); f.yaw += clamp(ke, -0.5, 0.5) * damp((T.guide * 1.5 * (1 - 0.8 * Math.abs(x)) + (this.pulang ? 1.5 : this.latih && !q ? 1 : 0)) * (q && !q.selesai ? 0.35 : 1), dt) }
    if (Math.abs(y) < 0.08) y = clamp((y0 - JELAJAH) / 80, -0.4, 0.4); if (q && !q.selesai && x * q.arah > 0) x *= 0.3 /* condongnya dipakai membujuk, bukan berbelok */; if (lepas) { x = 0.9 * Math.sin(this.sembuh * 5); y = -0.25 } if (selesai) { x = clamp(wrap(f.yaw - this.road) * 1.5, -0.6, 0.6); y = -0.12 }
    f.step(dt, { ...inp, x, y, burner: this.burner, top: false }); f.speed = Math.min(f.speed, lepas ? 105 : 1e3)
    const l = locate(f.pos.x, f.pos.z, this.s, 10); this.s = l.s; this.lat = l.lat; this.road = l.yaw
    if (!bisa) { this.dinding(dt, false); return }
    this.dinding(dt, true); this.uapan(dt); if (this.phase === 'latihan') this.latihan(dt); else this.gerbang(dt)
    if (this.goyah >= 1) this.hilang(); if (this.phase !== 'uji') return
    const b = this.babak; if (b > this.checkpoint + 1) { const h = this.hitung((b - 1) as 1); if (h.baca < h.perlu) { this.gagal(true); return } this.checkpoint = b - 1; this.on.babak?.(b) }
    if (this.s > AKHIR) { const h = this.hitung(4); if (h.baca < h.perlu) { this.gagal(true); return } this.phase = 'selesai'; this.t = 0; this.tarik = null; this.on.out?.() }
  }
  private jedaBerikut() { const b = this.babak, T = this.tune; if (b === 3 && !this.latih && this.n % 2) return 0.5 /* di celah es datang berpasangan */; return lerp(T.jeda[0], T.jeda[1], this.liar) * (b === 4 ? 0.62 : 1) * (0.85 + 0.3 * this.rnd()) }
  private hilang() { this.lepas++; this.pernahLepas = true; this.goyah = 1; this.tarik = null; this.setia = false; if (this.lepas >= LEPAS_MAKS) { this.gagal(false); return } this.phase = 'lepas'; this.sembuh = 1.7; this.on.lepas?.(this.lepas) }
  private gagal(kurang: boolean) { this.kurang = kurang; this.phase = 'gagal'; this.t = 0; this.tarik = null; this.on.gagal?.() }

  private gerbang(dt: number) {
    const g = GERBANG[this.berikut]; if (!g) return; this.nyala = Math.max(0, this.nyala - dt); if (this.s < g.s) return
    const T = this.tune, y = this.f.pos.y, masuk = Math.abs(this.lat - g.lat) < LUBANG.w - 4 + T.longgar && y < LUBANG.atas - 2, telat = this.nyala <= 0, baca = masuk && !telat && this.damar > 0.55
    this.lewat[this.berikut] = true; this.dibaca[this.berikut] = baca; this.on.gerbang?.(baca, this.berikut, telat); this.berikut++; this.isiLampu(); { const h = this.hitung(g.babak); if (h.baca + h.ada - h.lewat < h.perlu) { this.gagal(true); return } } // sudah tidak mungkin cukup
    if (this.berikut < GERBANG.length && GERBANG[this.berikut].babak !== g.babak) this.nyala = this.penuh += 1.5
  }
  private uapan(dt: number) { this.uapKena = Math.max(0, this.uapKena - dt); UAP.forEach((u, i) => { if (Math.abs(u.s - this.s) > 40 || this.uapKena || kuatUap(i, this.t) < 0.5) return; if (Math.hypot(u.s - this.s, u.lat - this.lat) < 17 + SAYAP * 0.5 && this.f.pos.y < 105) { this.uapKena = 1.2; this.f.pitch += 0.5; this.f.pos.y += 6; this.liar = Math.min(1, this.liar + 0.25); this.goyah += this.tune.kena; this.on.uap?.(i) } }) }
  private dinding(dt: number, sakit: boolean) {
    const { f } = this, p = f.pos, rx = Math.cos(f.yaw), rz = -Math.sin(f.yaw), T = this.tune; let push = 0
    if (T.guard) for (const k of [-1, 1]) for (const d of [16, 24, 34]) if (heightAt(p.x + rx * d * k, p.z + rz * d * k) > p.y - 3) { const m = T.guard * 1.4 * (1.25 - d / 40) * dt; p.x -= rx * k * m; p.z -= rz * k * m; break }
    for (const k of [-1, 1]) if (heightAt(p.x + rx * SAYAP * k, p.z + rz * SAYAP * k) > p.y - 3) push -= k
    if (!push && heightAt(p.x - Math.sin(f.yaw) * 16, p.z - Math.cos(f.yaw) * 16) > p.y - 2) push = this.lat > 0 ? -1 : 1; if (!push) return
    const m = 95 * dt * push; p.x += rx * m; p.z += rz * m; f.yaw -= push * 1.1 * dt; if (sakit && !this.safe && !this.latih) { this.safe = 1.3; this.goyah += T.kena; f.speed *= 0.86; this.on.bentur?.() }
  }
  get half() { return half(this.s) }
}

export interface Habit { shake: number; lag: number; /** detik dari tarikan muncul sampai dibujuk; -1 = tidak pernah */ bujuk: number; lawan?: boolean; /** 1 = burner terus, 0 = tidak pernah, 0..1 = bagian waktunya */ burner: number; tinggi?: boolean; diam?: boolean; /** mengakali: melepas burner tiap ditarik, atau hanya menahannya menjelang gerbang */ akal?: 'lepas' | 'ketuk' }
export const HABITS: Record<string, Habit> = { rapi: { shake: 0, lag: 0, bujuk: 0.25, burner: 1 }, biasa: { shake: 0.12, lag: 0.12, bujuk: 0.5, burner: 1 }, jempol: { shake: 0.2, lag: 0.25, bujuk: 0.8, burner: 1 }, kikuk: { shake: 0.3, lag: 0.38, bujuk: 1.3, burner: 0.9 }, lawan: { shake: 0.1, lag: 0.12, bujuk: -1, lawan: true, burner: 1 }, pelan: { shake: 0.1, lag: 0.12, bujuk: 0.5, burner: 0 }, denyut: { shake: 0.1, lag: 0.12, bujuk: 0.5, burner: 0.5 }, tinggi: { shake: 0, lag: 0.1, bujuk: 0.4, burner: 1, tinggi: true }, diam: { shake: 0, lag: 0, bujuk: -1, burner: 1, diam: true }, lepas: { shake: 0.2, lag: 0.25, bujuk: 0.8, burner: 1, akal: 'lepas' }, ketuk: { shake: 0.2, lag: 0.25, bujuk: 0.8, burner: 1, akal: 'ketuk' } }
export function makePilot(e: Uji, h: Habit, seed = 1) {
  let t = 0; const late: Input[] = []
  return (dt: number): Input => {
    t += dt; const { f } = e, g = (k: number) => h.shake * Math.sin(t * k + seed) * Math.sin(t * k * 0.4 + seed * 2), out: Input = { x: 0, y: 0, ax: 0, ay: 0, burner: h.burner >= 1 || (h.burner > 0 && (t * 0.45 + seed * 0.1) % 1 < h.burner), top: false, cockpit: false }; if (h.diam) return out
    const q = e.tarik, n = GERBANG[e.berikut], p = n && n.s - e.s < 1000 ? at(Math.min(n.s, e.s + 250), n.lat) : at(e.s + 250); let u = 0; if (e.babak === 2) UAP.forEach((a, i) => { const d = a.s - e.s; if (d > 0 && d < 330 && Math.abs(a.lat - e.lat) < 34 && kuatUap(i, e.t + d / 200) > 0.3) u = a.lat > e.lat ? -0.6 : 0.6 })
    out.x = clamp(-wrap(Math.atan2(-(p.x - f.pos.x), -(p.z - f.pos.z)) - f.yaw) * (h.lag > 0.2 ? 1.6 : 2.6) + u + g(2.1), -1, 1); out.y = h.tinggi ? -1 : clamp((f.pos.y - JELAJAH) / 45 + g(1.7), -1, 1)
    if (h.akal && !e.latih) { const g = GERBANG[e.berikut]; out.burner = h.akal === 'lepas' ? !(q && !q.selesai) : !!g && g.s - e.s < 330 }
    if (q && !q.selesai && h.lawan) out.x = -q.arah * 0.8; else if (q && !q.selesai && h.bujuk >= 0 && q.t > h.bujuk) out.x = q.arah * (0.42 + g(3) * 0.6)
    late.push(out); return h.lag && late.length > h.lag / dt ? late.shift()! : h.lag ? late[0] : late.pop()!
  }
}
