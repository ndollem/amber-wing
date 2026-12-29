// Aturan misi 3.4 tanpa DOM: pengebom berat Rajawali di atas ladang damar. Bom digeser angin, kapal penjaga mengejar, dan misi hanya gagal kalau pesawatnya jatuh.
// Pemain boleh sengaja meleset atau tidak menjatuhkan bom. Tidak ada tulisan yang memberitahu, dan pilihannya dicatat.
import * as THREE from 'three'
import { TUNING, type Level } from '../../difficulty'
import { ALAP, Flight, clamp, damp, lerp, type Input } from '../../flight'
import { rng, smooth } from '../../world'
import { wrap } from '../m11/course'
import { LEWAT, MULAI, SEKTOR, SIMPUL, TANAH, simpul, type Sektor } from './kano'

const FRAME = { ...ALAP, cruise: 90, burner: 122, turn: 0.5, margin: 90, floor: 60, brave: 0, ceiling: 330 }
/** tinggi terbang yang dijaga, percepatan jatuh bom, dan jatah bom */
export const TINGGI = 215, JATUH = 88, BOM = 4
export const LAMA_JATUH = Math.sqrt((2 * (TINGGI - TANAH - 6)) / JATUH)
/** Elak: Rajawali tidak bisa berguling. Ia merebahkan badan dan meluncur ke samping */
export const ELAK = { jauh: 34, lama: 1.25 }
export type Phase = 'terbang' | 'sektor' | 'utara' | 'jatuh' | 'selesai'
/** perjalanan misi. ke = nomor sektor yang dituju; serang = kapal penjaga datang di bagian ini */
interface Bagian { jenis: 'lintas' | 'sektor' | 'lewat' | 'utara'; ke: number; serang?: number }
const JALAN: Bagian[] = [{ jenis: 'lintas', ke: 1 }, { jenis: 'sektor', ke: 1 }, { jenis: 'lintas', ke: 2, serang: 0 }, { jenis: 'sektor', ke: 2 }, { jenis: 'lewat', ke: 4, serang: 1 }, { jenis: 'lintas', ke: 5 }, { jenis: 'sektor', ke: 5, serang: 2 }, { jenis: 'utara', ke: 6 }]
/** titik ulang: awal tiap sektor pemain */ export const FROM = [0, 2, 5]
/** arah angin di tiap sektor (rad), dan kuatnya dibanding nilai tingkat */ const ANGIN: Record<number, [number, number]> = { 1: [0.6, 0.6], 2: [2.6, 0.9], 5: [-0.9, 1.15] }

export interface Bom { pos: THREE.Vector3; vel: THREE.Vector3; t: number; mine: boolean; /** sektor dan simpul tujuan, untuk bom kawan */ ke?: [number, number] }
export interface Foe { id: number; pos: THREE.Vector3; vel: THREE.Vector3; yaw: number; bank: number; state: 'datang' | 'kejar' | 'pergi' | 'jatuh'; t: number; phase: number; side: number; up: number }
export interface Shot { pos: THREE.Vector3; vel: THREE.Vector3; close: number; tti: number; t: number; live: boolean }
/** satu ladang: bakar[i] = 0 utuh, naik sampai 1 = habis terbakar */
export interface Ladang1 { s: Sektor; bakar: number[]; kena: number; /** sudah dilewati */ tutup: boolean; /** pemain membiarkannya */ utuh: boolean; /** ada bom pemain yang jatuh di dalam ladang, walaupun tidak kena simpul */ coba: boolean }
const v = new THREE.Vector3(), w = new THREE.Vector3(), halus = (u: number) => u * u * u * (u * (u * 6 - 15) + 10)

export class Ladang {
  f = new Flight({ ...FRAME }); phase: Phase = 'terbang'; time = 0; t = 0; langkah = 0; checkpoint = 0; hp = 4; safe = 0
  ladang: Ladang1[] = []; bom: Bom[] = []; ammo = BOM; reload = 0; gap = 0; dropped = 0; private jatuhDi = 0
  /** 0..1: kamera turun ke bidikan dari atas */ atas = 0; /** angin (m/detik) di x dan z */ angin = new THREE.Vector2(); /** 0..1 pasir yang menutup pandangan */ debu = 0
  /** titik jatuh kalau bom dilepas sekarang, seperti yang ditunjukkan bidikan */ bidik = new THREE.Vector3()
  foes: Foe[] = []; shot: Shot | null = null; dash = { t: 9, dir: 1 }; wait = 0; hits = 0; dodged = 0; missed = 0; downed = 0
  /** Zainab di atas sektor utara: 0..1 sepanjang lintasannya, -1 = belum */ ibu = -1; hening = 0
  on: { sektor?: (n: number) => void; bom?: (b: Bom) => void; ledak?: (b: Bom, kena: boolean) => void; retak?: (n: number, i: number) => void; tutup?: (l: Ladang1) => void; meleset?: () => void; wave?: (n: number) => void; fire?: () => void; dodge?: () => void; hit?: () => void; down?: (e: Foe) => void; hana?: () => void; cole?: () => void; utara?: () => void; tidur?: () => void; sepi?: () => void; pulang?: () => void; fail?: () => void; out?: () => void } = {}
  private rnd = rng(9); private next = 3; private susul = 0; private seq = 0; private mateo = 0; private path: THREE.Vector3[] = []; private acc = 0; private told = new Set<string>(); private snap: boolean[] = []
  constructor(public level: Level) { this.reset() }

  get tune() { const T = TUNING[this.level]; return { ...T.haul, ...T.ladang } }
  get now() { const n = this.shot; return !!n?.live && n.tti <= this.tune.early && n.tti >= this.tune.late }
  get bagian() { return JALAN[Math.min(this.langkah, JALAN.length - 1)] }
  get sektor() { return this.ladang[this.bagian.ke - 1] }
  get flying() { return this.phase === 'terbang' || this.phase === 'sektor' || this.phase === 'utara' }
  /** sektor pemain yang dibiarkan utuh */ get dibiarkan() { return this.ladang.filter(l => l.utuh).map(l => l.s.n) }
  get lean() { const u = this.dash.t / ELAK.lama; return u >= 1 ? 0 : -this.dash.dir * 0.62 * Math.sin(Math.PI * Math.min(1, u * 1.1)) * (u > 0.9 ? 0 : 1) }
  private once(k: string) { if (this.told.has(k)) return false; this.told.add(k); return true }

  reset(level = this.level, from = 0) {
    this.level = level; const lama = this.ladang; if (!from) { this.time = this.hits = this.dodged = this.missed = this.dropped = this.downed = 0; this.told.clear(); this.snap = [] }
    this.langkah = FROM[from]; this.checkpoint = from
    // ladang yang sudah dilewati tetap seperti adanya; yang belum, kembali utuh
    this.ladang = SEKTOR.map((s, i) => { const o = lama[i], k = from > 0 && o && this.snap[i]; return k ? o : { s, bakar: SIMPUL.map(() => 0), kena: 0, tutup: false, utuh: false, coba: false } })
    for (const l of this.ladang) if (l.tutup && !l.utuh && l.s.siapa !== 'hana') l.bakar.fill(1) // bom kawan yang masih di udara saat pemain jatuh dianggap sampai
    if (from < 2) for (const k of ['cole', 'hana']) this.told.delete(k)
    this.phase = 'terbang'; this.t = this.safe = this.atas = this.debu = this.reload = this.gap = this.wait = this.susul = this.mateo = this.hening = 0; this.ibu = -1; this.hp = this.tune.hp; this.bom = []; this.ammo = BOM; this.foes = []; this.shot = null; this.next = 3; this.dash = { t: 9, dir: 1 }; this.rnd = rng(9 + from); this.angin.set(0, 0)
    const f = (this.f = new Flight({ ...FRAME })), asal = from === 0 ? MULAI : from === 1 ? SEKTOR[0] : LEWAT, tuju = SEKTOR[JALAN[this.langkah].ke - 1]; f.pos.set(asal.x, TINGGI, asal.z); f.yaw = from ? Math.atan2(-(tuju.x - asal.x), -(tuju.z - asal.z)) : MULAI.yaw; if (from === 1) { f.pos.x -= Math.sin(f.yaw) * 500; f.pos.z -= Math.cos(f.yaw) * 500 }
    f.speed = FRAME.cruise; this.path = Array.from({ length: 90 }, (_, i) => f.pos.clone().add(new THREE.Vector3(Math.sin(f.yaw) * i * 5, 0, Math.cos(f.yaw) * i * 5))); this.aim()
  }

  /** tombol Elak */
  elak() {
    if (!this.flying || this.phase === 'utara' || this.wait > 0) return false; this.wait = 1.35; const n = this.shot, x = this.f.sx; this.dash = { t: 0, dir: Math.abs(x) > 0.2 ? Math.sign(x) : -this.dash.dir }
    if (n?.live && this.now) { n.live = false; n.t = 0; this.dodged++; this.next = this.susul > 0 ? 1.1 : this.tune.rest; this.on.dodge?.() } return true
  }
  /** lepaskan satu bom */
  lepas() {
    if (this.phase !== 'sektor' || this.ammo <= 0 || this.gap > 0) return false; const { f } = this; this.ammo--; this.gap = 0.32; this.dropped++; this.jatuhDi++
    const b: Bom = { pos: f.pos.clone().add(v.set(0, -4, 0)), vel: new THREE.Vector3(-Math.sin(f.yaw) * f.speed, 0, -Math.cos(f.yaw) * f.speed), t: 0, mine: true }; this.bom.push(b); this.on.bom?.(b); return true
  }
  /** yang ditunjukkan bidikan: di tingkat mudah anginnya sudah dihitung, di Ace pemain yang mengira-ngira */
  private aim() { const { f } = this, t = Math.sqrt((2 * Math.max(20, f.pos.y - 4 - TANAH)) / JATUH), k = this.tune.tahu; this.bidik.set(f.pos.x - Math.sin(f.yaw) * f.speed * t + this.angin.x * t * k, TANAH + 1.5, f.pos.z - Math.cos(f.yaw) * f.speed * t + this.angin.y * t * k) }

  step(dt: number, inp: Input) {
    const { f } = this; this.t += dt; if (this.flying) this.time += dt; this.safe = Math.max(0, this.safe - dt); this.wait = Math.max(0, this.wait - dt); this.gap = Math.max(0, this.gap - dt)
    if (this.phase === 'jatuh') { f.fall(dt); this.dunia(dt); return }
    f.step(dt, this.kemudi(inp, dt)); const D = this.dash, dulu = D.t; D.t += dt; if (dulu < ELAK.lama) { const g = (halus(Math.min(1, D.t / ELAK.lama)) - halus(dulu / ELAK.lama)) * ELAK.jauh * D.dir; f.pos.x += Math.cos(f.yaw) * g; f.pos.z -= Math.sin(f.yaw) * g }
    if ((this.acc += dt) > 0.05) { this.acc -= 0.05; const p = this.path.pop()!; this.path.unshift(p.copy(f.pos)) }
    this.aim(); if (this.flying) this.cerita(dt); this.dunia(dt); if (!this.flying) return
    if (this.ammo < BOM && (this.reload += dt / this.tune.isi) >= 1) { this.ammo++; this.reload = 0 }
    this.shoot(dt)
  }

  /** pesawat berat: tingginya dijaga sendiri, dan hidungnya pelan-pelan dibantu ke tempat tujuan. Di atas ladang bantuannya hanya untuk berbalik */
  private kemudi(inp: Input, dt: number): Input {
    const { f } = this, b = this.bagian, s = b.jenis === 'lewat' ? LEWAT : this.sektor.s, dx = f.pos.x - s.x, dz = f.pos.z - s.z, d = Math.hypot(dx, dz), arah = wrap(Math.atan2(dx, dz) - f.yaw), diam = 1 - 0.75 * Math.abs(inp.x)
    if (this.phase === 'terbang') f.yaw += clamp(arah, -0.7, 0.7) * dt * (0.25 + this.tune.bantu * 0.5) * diam
    else if (this.phase === 'utara') f.yaw += clamp(arah, -0.8, 0.8) * dt * 0.5 * diam
    else if (this.phase === 'sektor' && d > 330 && Math.abs(arah) > 0.5) f.yaw += Math.sign(arah) * dt * (0.16 + 0.3 * this.tune.bantu + Math.max(0, d - 620) / 500) * diam
    const tinggi = TINGGI + (this.phase === 'terbang' ? 55 * clamp(-inp.y, -0.5, 1) : 0); return { ...inp, y: clamp((f.pos.y - tinggi) / 60, -0.7, 0.7), top: false, burner: inp.burner && this.phase !== 'utara' }
  }

  private lanjut() { this.langkah++; this.t = 0; const b = this.bagian; this.phase = b.jenis === 'sektor' ? 'sektor' : b.jenis === 'utara' ? 'utara' : 'terbang'; if (b.serang !== undefined) this.spawn(b.serang); if (b.jenis === 'sektor') { this.jatuhDi = 0; this.ammo = BOM; this.on.sektor?.(b.ke) } const c = FROM.indexOf(this.langkah); if (c > 0) { this.checkpoint = c; this.snap = this.ladang.map(l => l.tutup) } }
  private cerita(dt: number) {
    const { f } = this, b = this.bagian, l = this.sektor, s = b.jenis === 'lewat' ? LEWAT : l.s, d = Math.hypot(f.pos.x - s.x, f.pos.z - s.z), [a, k] = ANGIN[b.ke] ?? [0.4, 0.4], q = this.tune.angin * k * (1 + 0.16 * Math.sin(this.time * 0.8))
    const serbu = this.phase === 'sektor' || (b.jenis === 'lintas' && d < 900) ? 1 : 0.4; this.angin.x = lerp(this.angin.x, Math.cos(a) * q * serbu, damp(1.2, dt)); this.angin.y = lerp(this.angin.y, Math.sin(a) * q * serbu, damp(1.2, dt))
    this.atas = clamp(this.atas + (this.phase === 'sektor' || (b.jenis === 'lintas' && d < 640) ? dt : -dt) / 1.5, 0, 1)
    // gelombang pasir lewat berkala; di atas ladang Hana ia menutup semuanya
    const badai = b.jenis === 'lewat' ? 0.95 * (1 - smooth(500, 1300, d)) : this.phase === 'sektor' && b.ke > 1 ? this.tune.debu * smooth(0.35, 0.8, Math.sin(this.t * 0.62 - 1.2)) : this.phase === 'utara' ? 0.35 : 0.08; this.debu = lerp(this.debu, badai, damp(1.3, dt))
    if (b.jenis === 'lintas' && d < 430) this.lanjut()
    else if (b.jenis === 'sektor') { if (l.bakar.every(x => x > 0) && this.t > 3 ? !this.bom.length : this.t > this.tune.lama && !this.bom.some(x => x.mine)) this.tutup(l) }
    else if (b.jenis === 'lewat') { if (this.t > 2 && this.once('cole')) { this.on.cole?.(); this.kawan(3) } if (d < 520 && this.once('hana')) this.on.hana?.(); if (d < 260 || this.t > 26) { this.ladang[2].tutup = this.ladang[3].tutup = true; this.lanjut() } }
    else if (b.jenis === 'utara') {
      if (this.once('utara')) { this.usir(); this.on.utara?.() }
      if (this.ibu < 0 && (d < 900 || this.t > 14)) { this.ibu = 0; this.on.tidur?.() } if (this.ibu >= 0 && this.ibu < 1) { const lalu = this.ibu; this.ibu = Math.min(1, this.ibu + dt / 9); SIMPUL.forEach((_, i) => { const p = 0.2 + i * 0.15; if (lalu < p && this.ibu >= p) this.nyala(l, i) }); if (this.ibu >= 1) { l.tutup = true; this.on.sepi?.() } }
      if (this.ibu >= 1) { this.hening += dt; if (this.hening > HENING && this.once('pulang')) this.on.pulang?.(); if (this.hening > HENING + 2.4) { this.phase = 'selesai'; this.t = 0; this.on.out?.() } }
    }
    for (const m of this.ladang) m.bakar.forEach((x, i) => { if (x > 0 && x < 1) m.bakar[i] = Math.min(1, x + dt / 3.4) })
  }
  /** ladang pemain selesai. Tidak ada bom, atau semuanya jatuh di luar ladang = dibiarkan. Selain itu, sisanya dituntaskan Cole */
  private tutup(l: Ladang1) {
    l.kena = l.bakar.filter(x => x > 0).length; l.tutup = true; if (!l.kena && !l.coba) { l.utuh = true; if (this.once('meleset')) this.on.meleset?.() } else if (l.kena < SIMPUL.length) this.kawan(l.s.n); this.on.tutup?.(l); this.lanjut()
  }
  private nyala(l: Ladang1, i: number) { if (l.bakar[i] > 0) return; l.bakar[i] = 0.02; this.on.retak?.(l.s.n, i) }
  /** bom kawan jatuh berurutan di simpul yang belum terbakar */
  private kawan(n: number) { const l = this.ladang[n - 1]; let k = 0; l.bakar.forEach((x, i) => { if (x > 0) return; const p = simpul(l.s, i), t = LAMA_JATUH + 0.8 + k++ * 0.7; this.bom.push({ pos: new THREE.Vector3(p.x + 60, TANAH + 0.5 * JATUH * t * t, p.z), vel: new THREE.Vector3(-60 / t, 0, 0), t: 0, mine: false, ke: [n, i] }) }) }

  private dunia(dt: number) {
    for (const b of this.bom) {
      b.t += dt; b.vel.y -= JATUH * dt; if (b.mine) { b.pos.x += this.angin.x * dt; b.pos.z += this.angin.y * dt } b.pos.addScaledVector(b.vel, dt); if (b.pos.y > TANAH + 2) continue
      b.t = 99; let kena = false; if (b.ke) { this.nyala(this.ladang[b.ke[0] - 1], b.ke[1]); kena = true } else for (const l of this.ladang) if (l.s.siapa === 'aku') { if (Math.hypot(b.pos.x - l.s.x, b.pos.z - l.s.z) < 250) l.coba = true; l.bakar.forEach((_, i) => { const p = simpul(l.s, i); if (Math.hypot(p.x - b.pos.x, p.z - b.pos.z) < this.tune.ledak) { this.nyala(l, i); kena = true } }) } this.on.ledak?.(b, kena)
    }
    this.bom = this.bom.filter(b => b.t < 90); for (const e of this.foes) this.drive(e, dt); this.foes = this.foes.filter(e => !((e.state === 'pergi' && e.t > 8) || (e.state === 'jatuh' && e.t > 5)))
  }

  // --- kapal penjaga. Rajawali tidak bisa membalas; Mateo yang menjaga dari atas
  private spawn(n: number) {
    const { f } = this, count = this.tune.kapal[n], a = f.yaw + [2.5, -2.2, 2.8][n]; this.mateo = -4; for (let i = 0; i < count; i++) this.foes.push({ id: ++this.seq, pos: new THREE.Vector3(f.pos.x - Math.sin(a + i * 0.12) * 1000, 330 + (i % 2) * 30, f.pos.z - Math.cos(a + i * 0.12) * 1000), vel: new THREE.Vector3(), yaw: a + Math.PI, bank: 0, state: 'datang', t: 0, phase: this.rnd() * 6.28, side: (i % 2 ? 1 : -1) * (0.5 + 0.5 * this.rnd()), up: this.rnd() * 2 - 1 }); this.on.wave?.(count)
  }
  private usir() { for (const e of this.foes) if (e.state !== 'jatuh') { e.state = 'pergi'; e.t = 0 } if (this.shot) this.shot.live = false }
  private drive(e: Foe, dt: number) {
    const { f } = this; e.t += dt; if (e.state === 'jatuh') { e.vel.y -= 46 * dt; e.pos.addScaledVector(e.vel, dt); e.bank += 2.4 * dt; if (e.pos.y < TANAH) { e.pos.y = TANAH; e.vel.set(0, 0, 0) } return }
    if (e.state === 'datang' && e.pos.distanceTo(f.pos) < 480) { e.state = 'kejar'; e.t = 0 }
    if (e.state === 'pergi' || !this.flying) w.copy(e.pos).add(v.set(Math.sin(e.phase) * 300, 260, Math.cos(e.phase) * 300))
    else { const ahead = smooth(0.1, 0.5, Math.sin(this.time * 0.4 + e.phase)), a = lerp(-(170 + 50 * e.up), 260 + 50 * e.up, ahead), b = e.side * 115, q = this.path[Math.min(this.path.length - 1, Math.round(Math.max(0, -a) / Math.max(50, f.speed) / 0.05))]; if (a < 0) w.copy(q); else w.copy(f.pos).add(v.set(-Math.sin(f.yaw) * a, 0, -Math.cos(f.yaw) * a)); w.x += Math.cos(f.yaw) * b; w.z -= Math.sin(f.yaw) * b; w.y += 14 + e.up * 16 }
    v.subVectors(w, e.pos).multiplyScalar(e.state === 'kejar' ? 1.1 : 0.7); if (e.state === 'kejar') v.addScaledVector(f.vel, 0.85); const max = e.state === 'kejar' ? 170 : 160; if (v.length() > max) v.setLength(max)
    e.vel.lerp(v, damp(1.9, dt)); e.pos.addScaledVector(e.vel, dt); const yaw = Math.hypot(e.vel.x, e.vel.z) > 12 ? Math.atan2(-e.vel.x, -e.vel.z) : e.yaw, r = wrap(yaw - e.yaw); e.yaw += r * damp(3.4, dt); e.bank = lerp(e.bank, clamp(r * 1.6, -0.9, 0.9), damp(2.4, dt))
  }
  private shoot(dt: number) {
    const n = this.shot, { f } = this, tail = this.foes.filter(e => e.state === 'kejar')
    if (tail.length && (this.mateo += dt) > this.tune.mateo) { this.mateo = 0; const e = tail[0]; e.state = 'jatuh'; e.t = 0; this.downed++; this.on.down?.(e) }
    if (n) {
      n.t += dt; if (!n.live) { n.pos.addScaledVector(n.vel, dt); if (n.t > (this.susul > 0 ? 0.8 : 2)) this.shot = null; return }
      n.pos.addScaledVector(f.vel, dt); const d = n.pos.distanceTo(f.pos); n.tti = d / n.close
      if (d < n.close * dt || n.tti < 0.04) { this.shot = null; this.missed++; this.next = this.susul > 0 ? 1.2 : this.tune.rest + 1.2; if (this.safe) return; this.hp--; this.hits++; this.safe = 1.4; this.on.hit?.(); if (this.hp <= 0) { this.phase = 'jatuh'; this.t = 0; this.on.fail?.() } return }
      n.pos.addScaledVector(v.subVectors(f.pos, n.pos).normalize(), n.close * dt); n.vel.copy(f.vel).addScaledVector(v, n.close); return
    }
    if (!tail.length || this.phase === 'utara' || (this.next -= dt * (0.8 + 0.12 * tail.length)) > 0) return
    const e = tail.find(e => { const l = e.pos.distanceTo(f.pos); return l > 120 && l < 520 }); if (!e) return; if (this.susul > 0) this.susul--; else if (this.rnd() < this.tune.beruntun) this.susul = 1
    const eta = this.susul || this.rnd() < 0.5 ? this.tune.eta : this.tune.eta * 0.82, pos = e.pos.clone(); this.shot = { pos, vel: new THREE.Vector3(), close: pos.distanceTo(f.pos) / eta, tti: eta, t: 0, live: true }; this.on.fire?.()
  }
}

// --- pilot uji
/** hening sesudah lintasan Zainab, sebelum ia bicara (detik). Naskahnya 10; di permainan terasa seperti macet */
export const HENING = 3
export interface Habit { at: number; spread: number; shake: number; /** jarak bidikan yang dianggap tepat (m) */ tepat: number; /** ikut menghitung angin */ angin: number; bom: boolean; lag: number }
export const HABITS: Record<string, Habit> = { rapi: { at: 0.5, spread: 0, shake: 0, tepat: 26, angin: 1, bom: true, lag: 0 }, biasa: { at: 0.55, spread: 0.45, shake: 0.15, tepat: 45, angin: 0.6, bom: true, lag: 0.12 }, jempol: { at: 0.6, spread: 0.85, shake: 0.28, tepat: 60, angin: 0.3, bom: true, lag: 0.25 }, sengaja: { at: 0.55, spread: 0.45, shake: 0.15, tepat: 0, angin: 0, bom: false, lag: 0.12 }, diam: { at: -1, spread: 0, shake: 0, tepat: 0, angin: 0, bom: false, lag: 0 } }
export function makePilot(a: Ladang, h: Habit, on: { elak: () => void; lepas: () => void }, seed = 1) {
  let t = 0, r = seed * 7919, id: unknown = null, when = 0; const late: Input[] = [], rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, nol: Input = { x: 0, y: 0, ax: 0, ay: 0, burner: false, top: false, cockpit: false }
  return (dt: number): Input => {
    t += dt; const { f, shot } = a; if (shot?.live && shot !== id) { id = shot; when = h.at + (rnd() - 0.5) * h.spread } if (shot?.live && h.at > 0 && shot.tti < when && !a.wait) on.elak()
    if (h.at < 0) return nol; let e = 0; const k = h.shake * Math.sin(t * 2 + seed) * Math.sin(t * 0.8 + seed * 2)
    if (a.phase === 'sektor') {
      const l = a.sektor, T = LAMA_JATUH, sisa = (h.angin - a.tune.tahu) * T, bx = a.bidik.x + a.angin.x * sisa, bz = a.bidik.z + a.angin.y * sisa, bebas = (i: number) => l.bakar[i] <= 0 && !a.bom.some(b => { const p = simpul(l.s, i), s = Math.sqrt(Math.max(0, 2 * (b.pos.y - TANAH) / JATUH)); void s; const kx = b.pos.x + b.vel.x * (T - b.t) + a.angin.x * (T - b.t), kz = b.pos.z + b.vel.z * (T - b.t) + a.angin.y * (T - b.t); return Math.hypot(kx - p.x, kz - p.z) < 55 })
      let best = -1, B = 1e9; for (let i = 0; i < SIMPUL.length; i++) { if (!bebas(i)) continue; const p = simpul(l.s, i), g = Math.hypot(p.x - bx, p.z - bz), sudut = Math.abs(wrap(Math.atan2(-(p.x - f.pos.x), -(p.z - f.pos.z)) - f.yaw)), nilai = g + sudut * 260; if (h.bom && g < h.tepat) on.lepas(); if (nilai < B) { B = nilai; best = i } }
      const p = best < 0 ? l.s : simpul(l.s, best), q = Math.hypot(p.x - f.pos.x, p.z - f.pos.z); e = h.bom ? wrap(Math.atan2(-(p.x - (bx - (a.bidik.x - a.angin.x * T * a.tune.tahu)) - f.pos.x), -(p.z - (bz - (a.bidik.z - a.angin.y * T * a.tune.tahu)) - f.pos.z)) - f.yaw) : 0; if (q < 150 && Math.abs(e) > 0.6) e = 0
    }
    const out = { ...nol, x: clamp(-e * 2.4 + k, -1, 1) }; late.push(out); return h.lag && late.length > h.lag / dt ? late.shift()! : h.lag ? late[0] : late.pop()!
  }
}
