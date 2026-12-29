// Aturan misi 6.1 KM Teratai: misil yang menyelamatkan. Badai matahari mematikan mesin para pengejar, dan pemain membungkus mereka sebelum menghantam laut. Tanpa DOM.
// Yang mesinnya masih hidup selalu menjawab "tidak": misilnya berbelok sendiri. Misil mereka misil manusia, tanpa cincin.
import * as THREE from 'three'
import type { Level } from '../../difficulty'
import { Flight, clamp, damp, lerp, type Input } from '../../flight'
import { N, CELL, fbm, smooth, type Shape } from '../../world'
import { AMBER_WING, RUDAL, TERATAI } from '../f6/angka'
import { Ancaman } from '../f6/rudal'
import { wrap } from '../m11/course'

/** titik kapal selam Sekar, di atas KM Teratai */
export const SEKAR = { x: 6144, z: 6144 }
/** Laut Banda: laut dalam dengan beberapa pulau karang kecil di kejauhan */
export const banda: Shape = H => {
  const PULAU = [[4300, 4900, 520, 190], [7900, 4500, 640, 260], [8300, 7300, 460, 120], [4600, 7900, 600, 210], [6500, 3300, 420, 150], [2300, 6500, 700, 300], [10300, 5900, 700, 280], [6000, 9500, 620, 230], [9300, 9700, 640, 240], [2400, 2600, 620, 230], [9900, 2300, 560, 200]]
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = i * CELL, z = j * CELL, u = i / N, v = j / N; let h = -72 + 16 * fbm(u, v, 9, 3, 12)
    for (const [px, pz, r, t] of PULAU) { const d = Math.hypot(x - px, z - pz) / (r * (1 + 0.75 * fbm(u, v, 16, 4, 31))); if (d < 1.9) h = Math.max(h, d > 1 ? -72 * smooth(1, 1.9, d) - 2 : 10 * (1 - smooth(0.8, 1, d)) + t * (1 - smooth(0, 0.78, d)) * (0.75 + 1.1 * fbm(u, v, 26, 4, 44)) - 2 * smooth(0.8, 1, d)) }
    H[j * N + i] = h
  }
}

export type Keadaan = 'datang' | 'kejar' | 'bom' | 'putar' | 'mati' | 'damar' | 'hilang' | 'pulang'
export interface Lawan { id: number; pembom: boolean; pos: THREE.Vector3; vel: THREE.Vector3; yaw: number; pitch: number; bank: number; state: Keadaan; /** detik di keadaan ini */ t: number; ph: number; tunggu: number; /** mati: lama jatuh dan tinggi awalnya */ lama: number; dari: number; /** detik sampai mesinnya ikut mati sesudah kilat; -1 = belum */ sekarat: number; /** pernah dipancing */ pancing: number }
/** pesawat komando: tiga titik yang harus dibungkus */
export interface Komando { pos: THREE.Vector3; yaw: number; pitch: number; bank: number; state: 'datang' | 'mati' | 'damar'; t: number; /** 0..1 jatuhnya */ jatuh: number; dari: number; titik: [boolean, boolean, boolean] }
export interface MisilDamar { pos: THREE.Vector3; vel: THREE.Vector3; t: number; ke: Lawan | null; titik: number; /** ia menjawab "tidak": misilnya berbelok */ tolak: boolean }
export interface Bom { pos: THREE.Vector3; vy: number }
export type Fase = 'latihan' | 'jaga' | 'tenang' | 'besar' | 'selesai' | 'gagal'
export type Alasan = 'jatuh' | 'selam' | 'hilang' | 'besar'
export const LAMA_TENANG = 30, AWAK = 24, TITIK: [x: number, y: number, z: number][] = [[-38, 6, -4], [38, 6, -4], [0, 8, 44]]
const v = new THREE.Vector3(), w = new THREE.Vector3()
const JANGKAU = 1150

export class Teratai {
  f = new Flight({ ...AMBER_WING }); phase: Fase = 'latihan'; time = 0; t = 0; hp = 5; hits = 0; checkpoint = 0; alasan: Alasan = 'jatuh'
  lawan: Lawan[] = []; komando: Komando | null = null; misil: MisilDamar[] = []; bom: Bom[] = []; ancam = new Ancaman(() => RUDAL[this.level])
  selamat = 0; hilang = 0; selam = 0; /** kena bom sejak misi mulai */ bocor = 0; gelombang = 0
  /** yang sedang ditanya, dan jawabannya 0..1 */ incar: Lawan | null = null; titik = -1; tanya = 0; /** jet hidup yang sedang dibidik: jawabannya tidak */ tidak: Lawan | null = null
  /** latihan: kunciannya ditahan sampai pertanyaannya selesai diucapkan */ tahan = false; private tahanJatuh = 0
  reload = 0; /** detik sampai badai matahari berikutnya; 99 = belum */ badai = 99; kilat = 0
  private tungguPancing = false; private seri = 0; private heal = 0; private aman = 0; private awal = { selamat: 0, hilang: 0, bocor: 0 }; private told = new Set<string>(); private jumlah = 0; private tembakan = 0; private lt = 0; private senggang = 0
  on: { mulai?(): void; datang?(): void; pembom?(): void; pancing?(): void; kilat?(): void; mati?(l: Lawan, n: number): void; ya?(): void; lepas?(): void; tolak?(): void; selamat?(l: Lawan | null, n: number): void; hilang?(l: Lawan): void; bom?(): void; selam?(sisa: number): void; tembak?(pertama: boolean): void; lolos?(): void; salah?(w: 'early' | 'late'): void; kena?(): void; gelombang?(n: number): void; tenang?(): void; komando?(): void; titik?(n: number): void; besar?(): void; gagal?(a: Alasan): void; selesai?(): void; ulangLatihan?(): void } = {}
  constructor(public level: Level) {
    this.ancam.on = { tembak: () => { const pertama = this.tembakan++ === 0; this.on.tembak?.(pertama) }, lolos: () => this.on.lolos?.(), salah: s => this.on.salah?.(s), kena: () => this.sakit() }; this.reset()
  }
  get tune() { return TERATAI[this.level] }
  get flying() { return this.phase !== 'gagal' && this.phase !== 'selesai' }
  get banyak() { return this.tune.gelombang.length }

  /** 0 latihan, 1.. gelombang, terakhir pesawat komando */
  reset(level = this.level, from = 0) {
    this.level = level; const f = (this.f = new Flight({ ...AMBER_WING })), T = this.tune; f.pos.set(SEKAR.x + 260, 190, SEKAR.z + 1150); f.yaw = 0.18
    this.t = this.tanya = this.reload = this.kilat = this.heal = this.aman = this.lt = 0; this.senggang = 0; this.badai = 99; this.lawan = []; this.misil = []; this.bom = []; this.komando = null; this.tungguPancing = false; this.tahanJatuh = 0; this.incar = this.tidak = null; this.titik = -1; this.ancam.bersih(); this.told.clear(); this.tembakan = from ? 1 : 0; this.hp = T.hp; this.selam = T.selam; this.checkpoint = from
    if (!from) { this.time = this.hits = 0; this.awal = { selamat: 0, hilang: 0, bocor: 0 } } this.selamat = this.awal.selamat; this.hilang = this.awal.hilang; this.bocor = this.awal.bocor
    if (!from) this.phase = 'latihan'; else if (from <= this.banyak) this.mulaiGelombang(from - 1); else this.mulaiBesar()
  }
  private once(k: string) { if (this.told.has(k)) return false; this.told.add(k); return true }
  private simpan(n: number) { this.checkpoint = n; this.awal = { selamat: this.selamat, hilang: this.hilang, bocor: this.bocor } }
  /** hilang dihitung per percobaan gelombang: tiga = gagal */
  get lolos() { return this.hilang - this.awal.hilang }

  private tambah(pembom: boolean, sudut: number, jauh: number) {
    const id = ++this.seri, pos = new THREE.Vector3(), pusat = pembom ? SEKAR : this.f.pos; pos.set(pusat.x + Math.sin(sudut) * jauh, pembom ? 135 : 280, pusat.z + Math.cos(sudut) * jauh)
    const l: Lawan = { id, pembom, pos, vel: new THREE.Vector3(), yaw: sudut, pitch: 0, bank: 0, state: pembom ? 'bom' : 'datang', t: 0, ph: id * 2.1, tunggu: 3 + (id % 3) * 1.6, lama: 0, dari: 0, sekarat: -1, pancing: 0 }; this.lawan.push(l); return l
  }
  private mulaiGelombang(n: number) {
    this.phase = 'jaga'; this.t = 0; this.gelombang = n; this.lawan = this.lawan.filter(l => l.state === 'damar'); const [p, b] = this.tune.gelombang[n], a = this.f.yaw + Math.PI
    for (let i = 0; i < p; i++) this.tambah(false, a + 0.5 * (i - (p - 1) / 2), 900 + i * 120)
    for (let i = 0; i < b; i++) this.tambah(true, 0.8 + n * 1.9 + i * 2.6, 1750 + i * 420)
    this.jumlah = p + b; this.badai = 17; this.tungguPancing = n === 0 && this.level === 'kadet' && b > 0; if (this.tungguPancing) this.badai = 99; this.on.gelombang?.(n + 1); if (b) this.on.pembom?.()
  }
  private mulaiBesar() {
    this.phase = 'besar'; this.t = 0; this.badai = 11; this.lawan = this.lawan.filter(l => l.state === 'damar'); const a = 2.5
    this.komando = { pos: new THREE.Vector3(SEKAR.x + Math.sin(a) * 2100, 470, SEKAR.z + Math.cos(a) * 2100), yaw: a, pitch: 0, bank: 0, state: 'datang', t: 0, jatuh: 0, dari: 470, titik: [false, false, false] }
    if (this.level !== 'kadet') this.tambah(false, this.f.yaw + Math.PI, 900); this.on.komando?.()
  }
  /** letak titik ke-i di dunia */
  letak(i: number, out: THREE.Vector3) { const k = this.komando!; return out.set(...TITIK[i]).applyEuler(new THREE.Euler(k.pitch, k.yaw, k.bank, 'YXZ')).add(k.pos) }

  rolled() { this.ancam.rolled() }
  /** true = misil keluar */
  lepas() {
    if (!this.flying || this.reload > 0) return false
    const { f } = this, yaw = f.yaw - f.sx * 0.42, p = f.pitch - f.sy * 0.2, arah = new THREE.Vector3(-Math.sin(yaw) * Math.cos(p), Math.sin(p), -Math.cos(yaw) * Math.cos(p)), ya = this.tanya >= 1
    this.misil.push({ pos: f.pos.clone(), vel: arah.multiplyScalar(f.speed + 260), t: 0, ke: ya ? this.incar : this.tidak, titik: ya && !this.incar ? this.titik : -1, tolak: !ya && !!this.tidak }); this.reload = this.tune.isi; if (ya) this.tanya = 0; this.on.lepas?.(); return true
  }

  step(dt: number, inp: Input) {
    const { f } = this; this.t += dt; if (this.flying) this.time += dt; this.aman = Math.max(0, this.aman - dt); this.reload = Math.max(0, this.reload - dt); this.kilat = Math.max(0, this.kilat - dt)
    if (this.phase === 'gagal') { if (this.alasan === 'jatuh') f.fall(dt); else f.step(dt, { ...inp, x: 0, y: 0, burner: false }); this.gerak(dt); return }
    f.step(dt, this.phase === 'selesai' ? { ...inp, x: 0.25, y: 0, burner: false } : inp)
    if (this.hp < this.tune.hp && (this.heal += dt) > 13) { this.hp++; this.heal = 0 }
    this.matahari(dt); this.gerak(dt); if (!this.flying) return; this.ancam.step(dt, f); if (!this.flying) return; this.bidik(dt); this.terbangMisil(dt); if (!this.flying) return
    if (this.phase === 'latihan') this.latihan()
    else if (this.phase === 'jaga') { const sisa = this.lawan.filter(l => l.state !== 'damar' && l.state !== 'hilang'); if (!sisa.length && this.t > 4 && !this.misil.length) { this.lt += dt; if (this.lt > 2.6) { this.lt = 0; this.badai = 99; if (this.gelombang + 1 < this.banyak) { this.simpan(this.gelombang + 2); this.mulaiGelombang(this.gelombang + 1) } else { this.simpan(this.banyak + 1); this.phase = 'tenang'; this.t = 0; this.ancam.bersih(); this.on.tenang?.() } } } }
    else if (this.phase === 'tenang' && this.t > LAMA_TENANG) this.mulaiBesar()
  }
  /** radionya sudah selesai lebih dulu: langsung lanjut */
  lanjut() { if (this.phase === 'tenang' && this.t > 6) this.t = LAMA_TENANG }

  private latihan() {
    if (this.lt === 0 && this.t > 8.2) { this.lt = 1; const l = this.tambah(false, this.f.yaw + Math.PI + 0.4, 700); l.tunggu = 99; this.on.datang?.() }
    if (this.lt === 1 && this.t > 14.5) { this.lt = 2; this.badai = 0.01 }
    if (this.lt >= 2) { const l = this.lawan[0]; if (l?.state === 'mati' && l.pos.y < 46) { l.t = Math.min(l.t, l.lama * 0.93); if (this.once('dekat')) this.on.ulangLatihan?.() } if (l?.state === 'damar' && l.t > 3.4) { this.simpan(1); this.mulaiGelombang(0) } }
  }
  /** badai matahari: langit berkedip putih, lalu mesin mereka mati satu demi satu */
  private matahari(dt: number) {
    // Kadet, gelombang pertama: badai menunggu sampai pembomnya pernah dipancing, supaya caranya sempat terasa
    if (this.tungguPancing && this.phase === 'jaga' && (this.t > 22 || this.lawan.some(l => l.pancing > 0))) { this.tungguPancing = false; this.badai = 9 }
    if (this.badai < 90) { this.badai -= dt; if (this.badai <= 0) { this.badai = 99; this.kilat = 1; this.on.kilat?.()
      if (this.phase === 'besar' && this.komando?.state === 'datang') { this.komando.state = 'mati'; this.komando.t = 0; this.komando.dari = this.komando.pos.y }
      const hidup = this.lawan.filter(l => ['datang', 'kejar', 'bom', 'putar'].includes(l.state) && l.sekarat < 0), n = this.phase === 'jaga' ? Math.ceil(this.jumlah / 2) : 9
      // yang paling dekat ke pemain lebih dulu, supaya selalu ada yang terjangkau
      hidup.sort((a, b) => a.pos.distanceTo(this.f.pos) - b.pos.distanceTo(this.f.pos)).slice(0, n).forEach((l, i) => { l.sekarat = 0.4 + i * this.tune.sela }); if (hidup.length > n) this.badai = 13 + this.tune.sela * n } }
  }
  private gerak(dt: number) {
    const { f } = this, T = this.tune
    for (const l of this.lawan) { l.t += dt
      if (l.sekarat >= 0 && ['datang', 'kejar', 'bom', 'putar'].includes(l.state) && (l.sekarat -= dt) < 0) { l.state = 'mati'; l.t = 0; l.dari = Math.max(l.pos.y, 210); l.lama = this.phase === 'latihan' ? 19 : T.jatuh * (l.pembom ? 1.3 : 1); l.vel.set(-Math.sin(l.yaw), 0, -Math.cos(l.yaw)).multiplyScalar(56); this.on.mati?.(l, this.lawan.filter(q => q.state === 'mati').length) }
      const old = w.copy(l.pos)
      if (l.state === 'damar') { l.pos.y = Math.max(5, l.pos.y - 15 * dt * clamp(l.pos.y / 30, 0.3, 1)); if (l.pos.y <= 5.1) l.pos.y = 5 + 0.8 * Math.sin(l.t * 0.9 + l.ph); l.pos.addScaledVector(l.vel, dt * Math.exp(-l.t * 1.6)); l.pitch = lerp(l.pitch, 0.04 * Math.sin(l.t * 0.8 + l.ph), damp(1.5, dt)); l.bank = lerp(l.bank, 0.06 * Math.sin(l.t * 0.7), damp(1.5, dt)); continue }
      if (l.state === 'hilang') continue
      if (l.state === 'mati') { const k = clamp(l.t / l.lama, 0, 1); l.pos.addScaledVector(l.vel, dt); l.yaw += 0.16 * Math.sin(l.ph) * dt; l.vel.set(-Math.sin(l.yaw), 0, -Math.cos(l.yaw)).multiplyScalar(56 - 24 * k); l.pos.y = Math.min(l.pos.y + 20 * dt, lerp(l.dari, 0, k ** 1.45)); l.pitch = lerp(l.pitch, -0.2 - 0.5 * k, damp(1.4, dt)); l.bank += (0.5 * Math.sin(l.t * 1.7 + l.ph) - l.bank) * damp(2, dt)
        if (k >= 1) { l.state = 'hilang'; l.t = 0; this.hilang++; if (this.incar === l) this.incar = null; this.on.hilang?.(l); if (this.lolos >= 3) this.gagal('hilang') } continue }
      if (l.state === 'bom' || l.state === 'putar') {
        const dx = SEKAR.x - l.pos.x, dz = SEKAR.z - l.pos.z, d = Math.hypot(dx, dz), ke = Math.atan2(-dx, -dz), mau = l.state === 'bom' ? ke : ke + Math.PI * 0.86; l.yaw += clamp(wrap(mau - l.yaw), -0.75, 0.75) * damp(1.6, dt); l.pos.x -= Math.sin(l.yaw) * T.pembom * dt; l.pos.z -= Math.cos(l.yaw) * T.pembom * dt; l.pos.y = lerp(l.pos.y, 118, damp(0.7, dt)); l.pitch = 0; l.bank = lerp(l.bank, clamp(wrap(mau - l.yaw) * 1.4, -0.7, 0.7), damp(3, dt))
        if (l.state === 'bom' && d < 44) { l.state = 'putar'; l.t = 0; this.bom.push({ pos: l.pos.clone().setY(l.pos.y - 6), vy: 0 }); this.on.bom?.() } else if (l.state === 'putar' && d > 1000) { l.state = 'bom'; l.t = 0 }
        if (l.pos.distanceTo(f.pos) < T.pancing) { l.state = 'kejar'; l.t = 0; l.pancing++; l.tunggu = 3.2; this.on.pancing?.() } continue }
      // mengejar pemain: membuntuti di belakang sambil berayun
      const a = f.yaw + Math.PI + 1.05 * Math.sin(this.time * 0.34 + l.ph), r = 340 + 60 * Math.sin(l.ph); v.set(f.pos.x - Math.sin(a) * r, Math.max(f.pos.y + 26 + 20 * Math.sin(this.time * 0.5 + l.ph), 230), f.pos.z - Math.cos(a) * r); l.pos.addScaledVector(f.vel, dt * 0.82).lerp(v, damp(l.state === 'datang' ? 0.5 : 0.95, dt)); if (l.state === 'datang' && l.pos.distanceTo(v) < 260) l.state = 'kejar'
      l.vel.copy(l.pos).sub(old).divideScalar(dt || 1); if (l.vel.lengthSq() > 60) { const y = Math.atan2(-l.vel.x, -l.vel.z), b = wrap(y - l.yaw); l.yaw += b * damp(4, dt); l.bank = lerp(l.bank, clamp(b * 3, -1, 1), damp(4, dt)); l.pitch = lerp(l.pitch, clamp(l.vel.y / 160, -0.5, 0.5), damp(4, dt)) }
      if (l.pembom && l.state === 'kejar' && l.t > (this.level === 'kadet' ? 99 : this.level === 'pilot' ? 19 : 13) && l.sekarat < 0) { l.state = 'bom'; l.t = 0 }
      // tidak pernah dua misil yang sampai terlalu berdekatan: satu Roll butuh dua detik
      if (l.state === 'kejar' && (l.tunggu -= dt) < 0) { const eta = RUDAL[this.level].eta, hidup = this.ancam.shots.filter(s => s.live); if (hidup.length < (this.level === 'ace' ? 2 : 1) && this.time > this.senggang && hidup.every(s => Math.abs(s.tti - eta) > 2.5) && this.phase !== 'tenang') { l.tunggu = T.jeda + (l.id % 3) * 0.7; this.senggang = this.time + T.jeda * 0.62; this.ancam.tembak(l.pos, f, this.tembakan ? undefined : eta + 1.4) } else l.tunggu = 0.6 }
    }
    for (const b of [...this.bom]) { b.vy += 62 * dt; b.pos.y -= b.vy * dt; if (b.pos.y <= 0) { this.bom.splice(this.bom.indexOf(b), 1); this.selam--; this.bocor++; this.on.selam?.(this.selam); if (this.selam <= 0 && this.flying) this.gagal('selam') } }
    const k = this.komando; if (!k) return; k.t += dt; const s = Math.sin(k.yaw), c = Math.cos(k.yaw), ke = Math.atan2(-(SEKAR.x - k.pos.x), -(SEKAR.z - k.pos.z)), d = Math.hypot(SEKAR.x - k.pos.x, SEKAR.z - k.pos.z)
    if (k.state === 'datang') { k.pos.x -= s * 74 * dt; k.pos.z -= c * 74 * dt }
    else if (k.state === 'mati') { const n = k.titik.filter(Boolean).length; if ((this.tahanJatuh -= dt) < 0) k.jatuh = Math.min(1, k.jatuh + (dt / T.besar) * [1, 0.72, 0.5, 0][n]); const laju = Math.min(74, 26 + d * 0.045); k.yaw += clamp(wrap(ke - k.yaw), -0.3, 0.3) * dt * 0.4; k.pos.x -= s * laju * dt; k.pos.z -= c * laju * dt; k.pos.y = lerp(k.dari, 6, k.jatuh ** 1.25); k.pitch = lerp(k.pitch, -0.13 - 0.12 * k.jatuh, damp(0.8, dt)); k.bank = 0.16 * Math.sin(k.t * 0.8) * (1 - n / 3); if (k.jatuh >= 1 && this.flying) this.gagal('besar') }
    else { k.pos.y = Math.max(9, k.pos.y - 24 * dt * clamp(k.pos.y / 60, 0.25, 1)); if (k.pos.y <= 9.2) k.pos.y = 9 + 0.7 * Math.sin(k.t * 0.8); k.pitch = lerp(k.pitch, 0.02 * Math.sin(k.t * 0.7), damp(1, dt)); k.bank = lerp(k.bank, 0.03 * Math.sin(k.t * 0.6), damp(1, dt)); const g = 40 * Math.exp(-k.t * 0.9) * dt; k.pos.x -= s * g; k.pos.z -= c * g }
  }
  /** sudut dari arah bidik ke sebuah titik, dan jaraknya */
  private arah(p: THREE.Vector3) { const { f } = this, dx = p.x - f.pos.x, dy = p.y - f.pos.y, dz = p.z - f.pos.z, datar = Math.hypot(dx, dz); return { d: Math.hypot(datar, dy), a: Math.hypot(wrap(Math.atan2(-dx, -dz) - (f.yaw - f.sx * 0.42)), Math.atan2(dy, datar) - (f.pitch - f.sy * 0.2)) } }
  private bidik(dt: number) {
    const T = this.tune, bebas = (l: Lawan) => !this.misil.some(m => m.ke === l && !m.tolak); let best: Lawan | null = null, titik = -1, sudut = T.kerucut
    for (const l of this.lawan) if (l.state === 'mati' && bebas(l)) { const q = this.arah(l.pos); if (q.d < JANGKAU && q.a < sudut) { sudut = q.a; best = l } }
    const k = this.komando; if (k?.state === 'mati') for (let i = 0; i < 3; i++) if (!k.titik[i] && !this.misil.some(m => m.titik === i)) { const q = this.arah(this.letak(i, v)); if (q.d < JANGKAU && q.a < sudut) { sudut = q.a; best = null; titik = i } }
    if (best !== this.incar || titik !== this.titik) { this.incar = best; this.titik = titik; this.tanya = 0 }
    const was = this.tanya; if (best || titik >= 0) { this.tanya = Math.min(this.phase === 'latihan' && this.tahan ? 0.9 : 1, this.tanya + dt / T.tanya); if (was < 1 && this.tanya >= 1) this.on.ya?.() } else this.tanya = 0
    this.tidak = null; if (!best && titik < 0) for (const l of this.lawan) if (['kejar', 'datang', 'bom', 'putar'].includes(l.state)) { const q = this.arah(l.pos); if (q.d < 800 && q.a < T.kerucut * 0.6) this.tidak = l }
  }
  private terbangMisil(dt: number) {
    for (const m of [...this.misil]) { m.t += dt; const laju = 460 + 420 * Math.min(1, m.t), tuju = m.titik >= 0 && this.komando ? this.letak(m.titik, w) : m.ke ? w.copy(m.ke.pos) : null, sah = m.titik >= 0 || (m.ke && m.ke.state === 'mati')
      if (tuju && !m.tolak && sah) { v.copy(tuju).sub(m.pos); const d = v.length(); m.vel.lerp(v.multiplyScalar(laju / d), damp(7, dt)).setLength(laju); m.pos.addScaledVector(m.vel, dt); if (d < Math.max(26, laju * dt * 1.2)) { this.misil.splice(this.misil.indexOf(m), 1); this.bungkus(m) } continue }
      if (m.tolak && tuju && m.pos.distanceTo(tuju) < 190) { v.copy(m.vel).cross(new THREE.Vector3(0, 1, 0)).normalize(); m.vel.addScaledVector(v, 900 * dt).setLength(laju); if (this.once(`tolak${Math.floor(this.time / 6)}`)) this.on.tolak?.() } else m.vel.setLength(laju)
      m.pos.addScaledVector(m.vel, dt); if (m.t > 3 || m.pos.y < 0) this.misil.splice(this.misil.indexOf(m), 1) }
  }
  private bungkus(m: MisilDamar) {
    if (m.titik >= 0) { const k = this.komando!; k.titik[m.titik] = true; this.tahanJatuh = 3; const n = k.titik.filter(Boolean).length; this.on.titik?.(n); if (n === 3) { k.state = 'damar'; k.t = 0; this.selamat += AWAK; this.on.selamat?.(null, this.selamat); this.on.besar?.(); this.phase = 'selesai'; this.t = 0; this.ancam.bersih(); for (const l of this.lawan) if (l.state !== 'damar' && l.state !== 'hilang') l.state = 'pulang'; this.on.selesai?.() } return }
    const l = m.ke!; if (l.state !== 'mati') return; l.state = 'damar'; l.t = 0; this.selamat++; this.on.selamat?.(l, this.selamat)
  }
  private sakit() { if (this.aman || !this.flying) return; this.aman = 1.2; this.heal = 0; this.hp--; this.hits++; this.on.kena?.(); if (this.hp <= 0) this.gagal('jatuh') }
  private gagal(a: Alasan) { this.phase = 'gagal'; this.t = 0; this.alasan = a; this.ancam.bersih(); this.on.gagal?.(a) }
}

export interface Habit { shake: number; lag: number; roll: number; /** terbang setinggi mungkin */ tinggi?: boolean; diam?: boolean; /** hanya menahan burner lurus */ gas?: boolean }
export const HABITS: Record<string, Habit> = { rapi: { shake: 0, lag: 0, roll: 1 }, biasa: { shake: 0.14, lag: 0.13, roll: 0.9 }, jempol: { shake: 0.24, lag: 0.24, roll: 0.78 }, goyah: { shake: 0.36, lag: 0.32, roll: 0.62 }, tinggi: { shake: 0.1, lag: 0.12, roll: 0.9, tinggi: true }, gas: { shake: 0, lag: 0, roll: 0, gas: true }, diam: { shake: 0, lag: 0, roll: 0, diam: true } }
/** pilot uji: menangkap yang jatuh, memancing pembom, dan berputar di dekat Sekar */
export function makePilot(e: Teratai, h: Habit, act: { roll(): void; lepas(): void }, seed = 1) {
  let t = 0, acak = (seed * 7919) % 9973, lama: object | null = null, mau = true, tunggu = 0, lebar = 0; const rnd = () => (acak = (acak * 7621 + 1) % 32768) / 32768, late: Input[] = [], p = new THREE.Vector3()
  return (dt: number): Input => {
    t += dt; const { f } = e, out: Input = { x: 0, y: 0, ax: 0, ay: 0, burner: false, top: false, cockpit: false }; if (h.diam) return out; if (h.gas) { out.burner = true; return out }
    const n = e.ancam.near; if (n !== lama) { lama = n; mau = rnd() < h.roll } if (n && mau && e.ancam.now && n.tti < RUDAL[e.level].early - h.lag * 0.8) act.roll()
    const mati = e.lawan.filter(l => l.state === 'mati' && !e.misil.some(m => m.ke === l)).sort((a, b) => (a.lama - a.t) - (b.lama - b.t))[0], bom = e.lawan.filter(l => l.state === 'bom').sort((a, b) => Math.hypot(a.pos.x - SEKAR.x, a.pos.z - SEKAR.z) - Math.hypot(b.pos.x - SEKAR.x, b.pos.z - SEKAR.z))[0], k = e.komando; let jauh = false
    if (mati) p.copy(mati.pos); else if (k?.state === 'mati') { const i = k.titik.indexOf(false); e.letak(Math.max(0, i), p); jauh = Math.hypot(p.x - f.pos.x, p.z - f.pos.z) < 210 } else if (bom) p.copy(bom.pos); else if (k?.state === 'datang') p.copy(k.pos).add(new THREE.Vector3(0, -150, 0)); else p.set(SEKAR.x + 520 * Math.sin(t * 0.22), 230, SEKAR.z + 520 * Math.cos(t * 0.22))
    const dx = p.x - f.pos.x, dz = p.z - f.pos.z, d = Math.hypot(dx, dz), err = wrap(Math.atan2(-dx, -dz) - f.yaw), g = (k: number) => h.shake * Math.sin(t * k + seed) * Math.sin(t * k * 0.4 + seed * 2)
    if (!jauh && (mati || k?.state === 'mati')) { if (d < 270 && Math.abs(err) > 0.8) lebar = 1.6; if ((lebar -= dt) > 0) { jauh = true; out.x = 0 } }
    out.x = lebar > 0 && jauh ? g(2.1) : jauh ? 0.9 : clamp(-err * 2.2 + g(2.1), -1, 1); const y = h.tinggi ? 620 : p.y; out.y = clamp(-(Math.atan2(y - f.pos.y, Math.max(90, d)) - f.pitch * 0.35) * 2 + g(1.7), -1, 1); out.burner = d > 750 && Math.abs(err) < 0.35 && !jauh
    if (e.tanya >= 1 && e.reload <= 0 && (tunggu += dt) > 0.1 + h.lag) { tunggu = 0; act.lepas() }
    late.push(out); return h.lag > 0 && late.length > h.lag / dt ? late.shift()! : h.lag ? late[0] : late.pop()!
  }
}
