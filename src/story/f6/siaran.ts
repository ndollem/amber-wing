// Aturan misi 6.3 Suara Dunia, tanpa gambar: melindungi menara siaran sampai pesannya selesai. Misil dibidik dengan tangan.
import * as THREE from 'three'
import type { Level } from '../../difficulty'
import { Flight, type Input } from '../../flight'
import { CELL, N, fbm, heightAt, smooth, type Shape } from '../../world'
import { AMBER, Bahaya, Damar, arahBidik, beda, depan, kemudi, setir, sudutKe, terbangBaru, type Sasaran, type Terbang } from './tempur'

export const DANAU = { x: 6100, z: 6300, r: 980 }, MENARA = new THREE.Vector3(6100, 0, 6060), MARKAS_DI = new THREE.Vector3(6420, 0, 5080)
/** arah keempat lembah, dilihat dari menara */ export const LEMBAH = [0.35, 1.75, 3.3, 4.9]
/** Pegunungan Alpen: danau di tengah, gunung bersalju mengelilinginya, empat lembah sebagai jalan masuk */
export const alpen: Shape = H => { for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
  const x = i * CELL, z = j * CELL, u = i / N, v = j / N, d = Math.hypot(x - DANAU.x, z - DANAU.z), a = Math.atan2(z - MENARA.z, x - MENARA.x), rough = fbm(u, v, 26, 4, 631), lembah = Math.max(...LEMBAH.map(l => Math.exp(-(((Math.atan2(Math.sin(a - l), Math.cos(a - l)) * Math.max(d, 700)) / 330) ** 2))))
  const naik = smooth(DANAU.r + 60, 2500, d + rough * 420), punggung = Math.max(0, 1 - Math.abs(fbm(u, v, 9, 5, 622)) * 2.3) ** 1.6; let h = -34 + 58 * smooth(DANAU.r - 90, DANAU.r + 150, d + rough * 200) + naik * (150 + 430 * punggung + 90 * rough) * (1 - 0.86 * lembah)
  const m = Math.hypot(x - MENARA.x, z - MENARA.z); h = Math.max(h, 96 * (1 - smooth(60, 330, m + rough * 90)) - 30 * smooth(60, 330, m)); const k = Math.hypot(x - MARKAS_DI.x, z - MARKAS_DI.z); h = h + (250 - h) * (1 - smooth(110, 420, k + rough * 60)); H[j * N + i] = h } }
export type Jenis = 'rudal' | 'rendah' | 'drone' | 'penyerang'
export interface Lawan6 extends Terbang, Sasaran { jenis: Jenis; s: 'datang' | 'serang' | 'mundur' | 'aman' | 'lewat' | 'mati' | 'selamat' | 'jatuh' | 'kawan'; t: number; lembah: number; sisa: number; tembak: number; geser: THREE.Vector3 }
/** [persen siaran, jenis, lembah]. Angka lembah dihitung dari arah pertama */
const JADWAL: [number, Jenis, number][] = [
  [2, 'rudal', 0], [9, 'rudal', 0], [15, 'rudal', 1], [16.5, 'rudal', 1], [23, 'rendah', 3], [26, 'rendah', 3], [31, 'penyerang', 2], [33, 'penyerang', 0], [40, 'rudal', 3], [43, 'rendah', 1], [46, 'penyerang', 1],
  [61, 'drone', 2], [66, 'rudal', 0], [67, 'rudal', 2], [73, 'drone', 3], [78, 'rendah', 1], [79.5, 'rudal', 3], [84, 'drone', 0], [88, 'rudal', 1], [89, 'rudal', 2], [90, 'rudal', 3],
]
const TUNE = { kadet: { hp: 5, menara: 6, laju: 92, r: 34, jendela: 0.95, muat: 0.95, tolong: 1 }, pilot: { hp: 4, menara: 5, laju: 108, r: 27, jendela: 0.75, muat: 1.15, tolong: 0.6 }, ace: { hp: 3, menara: 4, laju: 124, r: 21, jendela: 0.58, muat: 1.35, tolong: 0.35 } }
/** detik untuk satu persen siaran */ export const LAJU_SIARAN = 1.42
export class Siaran {
  f = new Flight({ ...AMBER }); tune = TUNE.pilot; hp = 4; time = 0; t = 0; phase: 'siap' | 'tempur' | 'jawab' | 'tanya' | 'menjawab' | 'jatuh' | 'gagal' | 'usai' = 'siap'; persen = 0; menara = 5; checkpoint = 0; list: Lawan6[] = []; diselamatkan = 10; mesinMati = 0; tertolong = 0; badai = -1; private sudahBadai = false; private ke = 0; private id = 1
  damar = new Damar(5, 1.15, 600); bahaya = new Bahaya(); simpan = { menara: 5, tertolong: 0, mesinMati: 0 }; tergores = 0; private bantu = 6
  on = { datang: (_: Lawan6) => {}, bungkus: (_: Lawan6, __: number) => {}, kenaMenara: (_: Lawan6) => {}, mundur: (_: Lawan6) => {}, tembak: () => {}, tanda: () => {}, kilat: () => {}, mati: (_: Lawan6) => {}, tolong: (_: Lawan6, __: number) => {}, hilang: (_: Lawan6) => {}, raka: () => {}, jawab: () => {}, tanya: () => {}, gagal: (_: 'menara' | 'jet') => {} }
  constructor(public level: Level) { this.reset(level) }
  get flying() { return this.phase !== 'jatuh' && this.phase !== 'gagal' && this.phase !== 'usai' } get maxHp() { return this.tune.hp }
  reset(level: Level, dari = 0) { this.level = level; this.tune = TUNE[level]; MENARA.y = heightAt(MENARA.x, MENARA.z); MARKAS_DI.y = heightAt(MARKAS_DI.x, MARKAS_DI.z); this.f = new Flight({ ...AMBER, ceiling: 520 }); this.f.pos.set(MENARA.x - 240, 170, MENARA.z + 620); this.f.yaw = -0.4; this.hp = this.tune.hp; if (!dari) { this.time = this.tergores = 0; this.simpan = { menara: this.tune.menara, tertolong: 0, mesinMati: 0 } }
    this.persen = [0, 30, 58][dari] ?? 0; this.checkpoint = dari; this.menara = Math.max(2, this.simpan.menara); this.tertolong = this.simpan.tertolong; this.mesinMati = this.simpan.mesinMati; this.diselamatkan = 10 + this.tertolong; this.ke = JADWAL.findIndex(j => j[0] >= this.persen); this.sudahBadai = dari > 1; this.badai = -1; this.list = []; this.phase = 'siap'; this.t = 0; this.bantu = 6; this.damar = new Damar(5, this.tune.muat, 600); const b = this.bahaya; this.bahaya = new Bahaya(this.tune.jendela); this.bahaya.on = b?.on ?? this.bahaya.on }
  sasaran(): Sasaran[] { return this.list.filter(l => (l.jenis !== 'penyerang' && (l.s === 'datang' || l.s === 'serang')) || l.s === 'mati') }
  rolled() { this.bahaya.roll() }
  lepas() { return this.phase === 'tempur' && !!this.damar.tembak(this.f, null) }
  private lahir(jenis: Jenis, lembah: number, geser = new THREE.Vector3()) { const a = LEMBAH[lembah], R = jenis === 'penyerang' ? 2500 : 2700, x = MENARA.x + Math.cos(a) * R, z = MENARA.z + Math.sin(a) * R, y = jenis === 'rendah' ? 150 : 230, T = terbangBaru(x + geser.x, y + geser.y, z + geser.z, sudutKe(new THREE.Vector3(x, 0, z), MENARA), jenis === 'penyerang' ? 150 : this.tune.laju * (jenis === 'rendah' ? 1.12 : jenis === 'drone' ? 0.9 : 1)); const l: Lawan6 = { ...T, id: this.id++, r: jenis === 'penyerang' ? this.tune.r + 6 : this.tune.r, jenis, s: 'datang', t: 0, lembah, sisa: 0, tembak: 5, geser }; this.list.push(l); return l }
  step(dt: number, inp: Input) {
    const { f } = this; this.t += dt; if (this.phase === 'jatuh') { f.fall(dt); return } if (this.phase === 'gagal') return; if (this.phase === 'usai') { f.step(dt, { ...inp, x: 0.1, y: -0.1, burner: false }); return }
    this.time += dt; f.step(dt, inp); const d = Math.hypot(f.pos.x - MENARA.x, f.pos.z - MENARA.z); if (d > 1500) f.yaw += beda(sudutKe(f.pos, MENARA), f.yaw) * Math.min(1, dt * 0.9 * Math.min(1, (d - 1500) / 350)); this.lawanStep(dt)
    this.damar.step(dt, this.sasaran(), s => this.kena(s as Lawan6)); this.bahaya.step(dt, f); if (this.phase === 'siap') { if (this.t > 2.5) { this.phase = 'tempur'; this.t = 0 } return }
    if (this.phase !== 'tempur') return; if (this.hp <= 0) { this.phase = 'jatuh'; this.t = 0; this.on.gagal('jet'); return }
    const dulu = this.persen; this.persen += dt / LAJU_SIARAN; for (const [i, p] of [30, 58].entries()) if (dulu < p && this.persen >= p) { this.checkpoint = i + 1; this.simpan = { menara: this.menara, tertolong: this.tertolong, mesinMati: this.mesinMati } }
    while (this.ke < JADWAL.length && JADWAL[this.ke][0] <= this.persen) { const [, j, l] = JADWAL[this.ke++]; if (j === 'drone') { const L = Array.from({ length: 6 }, (_, i) => this.lahir('drone', l, new THREE.Vector3(Math.cos(i * 1.05) * 17, Math.sin(i * 2.1) * 9, Math.sin(i * 1.05) * 17))); this.on.datang(L[0]) } else this.on.datang(this.lahir(j, l)) }
    // nama Raka disebut: satu demi satu penyerang mematikan senjatanya, lalu badai mematikan mesin dua di antaranya
    if (dulu < 50 && this.persen >= 50) { this.on.raka(); for (const l of this.list) if (l.jenis === 'penyerang' && l.s !== 'mati') { l.s = 'kawan'; l.t = 0 } } if (!this.sudahBadai && this.persen > 53) { this.sudahBadai = true; this.badai = 2.4; this.on.tanda() }
    if (this.badai >= 0 && (this.badai -= dt) < 0) { this.badai = -1; this.on.kilat(); let n = 0; for (const l of this.list) if (l.jenis === 'penyerang' && l.s === 'kawan' && n < 2) { l.s = 'mati'; l.t = 0; l.sisa = (n++ ? 6 : 0) + (this.level === 'kadet' ? 19 : this.level === 'pilot' ? 16.5 : 14); this.mesinMati++; this.on.mati(l) } }
    this.kawan(dt); if (this.persen >= 100) { this.persen = 100; if (!this.list.some(l => ['datang', 'serang', 'mati'].includes(l.s) && l.jenis !== 'penyerang')) { this.phase = 'jawab'; this.t = 0; this.bahaya.list = []; this.on.jawab() } }
  }
  /** Zainab, Hana, dan Cole ikut menembak jatuh rudal: yang paling dekat ke menara, sesekali */
  private kawan(dt: number) { if ((this.bantu -= dt) > 0) return; this.bantu = 7.5 / this.tune.tolong; const l = this.list.filter(x => (x.jenis === 'rudal' || x.jenis === 'rendah') && x.s === 'datang' && x.pos.distanceTo(MENARA) < 900).sort((a, b) => a.pos.distanceTo(MENARA) - b.pos.distanceTo(MENARA))[0]; if (l && this.list.filter(x => x.s === 'datang').length > 1) { l.s = 'aman'; l.t = 0; this.on.tolong(l, 0) } else this.bantu = 1 }
  private kena(s: Lawan6) { if (s.s === 'mati') { s.s = 'selamat'; s.t = 0; this.tertolong++; this.diselamatkan++; this.on.tolong(s, 1); return } const semua = s.jenis === 'drone' ? this.list.filter(x => x.jenis === 'drone' && x.s === 'datang' && x.pos.distanceTo(s.pos) < 62) : [s]; for (const x of semua) { x.s = 'aman'; x.t = 0 } this.on.bungkus(s, semua.length) }
  private lawanStep(dt: number) {
    const { f } = this, T = new THREE.Vector3(MENARA.x, MENARA.y + 62, MENARA.z)
    for (const l of [...this.list]) { l.t += dt; const D = Math.hypot(l.pos.x - T.x, l.pos.z - T.z)
      if (l.s === 'aman' || l.s === 'selamat') { const air = Math.max(1, heightAt(l.pos.x, l.pos.z) + 3); l.pos.y += (air - l.pos.y) * Math.min(1, dt * 0.6); l.pos.addScaledVector(l.vel, dt * 0.4 * Math.max(0, 1 - l.t / 2.5)); l.pitch *= 1 - dt; if (l.t > 40) this.buang(l); continue }
      if (l.s === 'mati') { l.sisa -= dt; const lama = 18, p = 1 - Math.max(0, l.sisa) / lama, dasar = Math.max(0, heightAt(l.pos.x, l.pos.z)); l.yaw += 0.2 * dt; l.bank += (0.7 - l.bank) * dt; l.pitch = -0.15 - 0.45 * p; l.laju = 84; l.vel.set(-Math.sin(l.yaw) * 84, -(l.pos.y - dasar) / Math.max(0.1, l.sisa) * (0.55 + 0.9 * Math.max(0, p)), -Math.cos(l.yaw) * 84); l.pos.addScaledVector(l.vel, dt); if (l.sisa <= 0 || l.pos.y < dasar + 3) { l.s = 'jatuh'; l.t = 0; this.on.hilang(l); this.buang(l) } continue }
      if (l.jenis === 'penyerang') { this.penyerang(l, dt, D); continue }
      // rudal: melewati lembah, lalu lurus ke menara; yang rendah menyusur air
      const bawah = Math.max(0, heightAt(l.pos.x, l.pos.z)), mau = D < 260 ? T.y : l.jenis === 'rendah' ? Math.max(22, bawah + 20) : Math.max(T.y + D * 0.03, bawah + 45); const w = sudutKe(l.pos, T) + (l.jenis === 'drone' ? 0.1 * Math.sin(l.t * 1.4 + l.lembah) : 0), pos = l.pos.y; kemudi(l, w, mau, dt, 0.9); if (l.jenis === 'rendah') l.pos.y = pos + (mau - pos) * Math.min(1, dt * 1.6)
      if (D < 15) { this.buang(l); if (l.jenis === 'drone' && l.id % 3) continue; this.menara--; this.tergores++; this.on.kenaMenara(l); if (this.menara <= 0 && this.phase === 'tempur') { this.phase = 'gagal'; this.on.gagal('menara') } } }
    void f
  }
  /** pilotnya masih bisa menjawab tidak, jadi tidak ditembak. Lewat tepat di depannya, dan ia mundur */
  private penyerang(l: Lawan6, dt: number, D: number) {
    const { f } = this; if (l.s === 'kawan') { kemudi(l, sudutKe(l.pos, MENARA) + (D > 520 ? 0.9 : D < 380 ? 2.1 : 1.57), MENARA.y + 130 + 20 * (l.id % 3), dt, 0.7); l.laju += (135 - l.laju) * dt; return }
    if (l.s === 'mundur') { kemudi(l, sudutKe(l.pos, MENARA) + Math.PI, 320, dt, 0.9); if (l.t > 13) { l.s = 'datang'; l.t = 0; l.tembak = 5 } return }
    if (l.s === 'datang' && D < 1050) { l.s = 'serang'; l.t = 0 } kemudi(l, D > 620 ? sudutKe(l.pos, MENARA) : sudutKe(l.pos, MENARA) + 1.5, MENARA.y + 95, dt, 0.8); const d = l.pos.distanceTo(f.pos)
    if (d < 95) { l.s = 'mundur'; l.t = 0; this.on.mundur(l); return }
    if (l.s === 'serang' && (l.tembak -= dt) < 0) { l.tembak = 11; const r = this.lahir('rudal', l.lembah); r.pos.copy(l.pos); r.yaw = sudutKe(l.pos, MENARA); r.t = 0; this.on.datang(r) } else if (l.s === 'serang' && l.tembak > 5 && l.tembak < 5.03 && d < 900 && !this.bahaya.list.length) { this.bahaya.luncur(l.pos, f.pos); this.on.tembak() }
  }
  private buang(l: Lawan6) { const i = this.list.indexOf(l); if (i >= 0) this.list.splice(i, 1) }
  /** Solheim menggeser mikrofon: tombol pertanyaan muncul */
  siapTanya() { if (this.phase === 'jawab') { this.phase = 'tanya'; this.t = 0; this.on.tanya() } } bertanya() { if (this.phase !== 'tanya') return false; this.phase = 'menjawab'; this.t = 0; return true } selesai() { if (this.phase === 'menjawab') { this.phase = 'usai'; this.t = 0 } }
}
/** titik bidik di depan sasaran, supaya misil dan sasarannya bertemu */
export function temu(f: Flight, s: Sasaran, laju: number, ke = new THREE.Vector3()) { let k = s.pos.distanceTo(f.pos) / laju; for (let i = 0; i < 3; i++) { ke.copy(s.pos).addScaledVector(s.vel, k); k = ke.distanceTo(f.pos) / laju } return ke }
export const KEBIASAAN = { biasa: { sudut: 0.035, roll: 0.4, jauh: 620 }, santai: { sudut: 0.06, roll: 0.75, jauh: 480 }, jago: { sudut: 0.022, roll: 0.3, jauh: 800 }, diam: { sudut: -1, roll: -1, jauh: 0 } }
export function pilot63(run: Siaran, k: keyof typeof KEBIASAAN = 'biasa', aksi = { roll: () => { if (run.f.roll()) run.rolled() }, lepas: () => { run.lepas() } }) {
  const H = KEBIASAAN[k], inp: Input = { x: 0, y: 0, ax: 0, ay: 0, burner: false, top: false, cockpit: false }, d = new THREE.Vector3(), a = new THREE.Vector3(); let jeda = 0, jauh = 0
  return (dt: number) => { const { f } = run; jeda -= dt; if (k === 'diam') { inp.x = 0.4; return inp }
    const S = run.sasaran() as Lawan6[], P = run.list.filter(l => l.jenis === 'penyerang' && l.s === 'serang'), nilai = (l: Lawan6) => (l.s === 'mati' ? l.sisa * 70 : l.pos.distanceTo(MENARA)) + l.pos.distanceTo(f.pos) * 0.6; let best = S.sort((x, y) => nilai(x) - nilai(y))[0]; if (P.length && (!best || nilai(best) > 1300)) best = P[0]
    if (best) { if (best.jenis === 'penyerang' && best.s !== 'mati') d.copy(best.pos).addScaledVector(best.vel, 0.8).sub(f.pos); else { temu(f, best, 640, d).sub(f.pos) } } else { depan(sudutKe(f.pos, MENARA) + 1.1, d); d.y = (150 - f.pos.y) / 300; d.multiplyScalar(300) }
    const L = d.length(); if (best && L < 260 && Math.abs(beda(Math.atan2(-d.x, -d.z), f.yaw)) > 0.8) jauh = 1.3; if ((jauh -= dt) > 0) { depan(f.yaw, d); d.multiplyScalar(300) } setir(f, d, inp, 3.2); inp.burner = !!best && L > 900 && Math.abs(inp.x) < 0.4
    if (best && jauh <= 0 && jeda < 0 && L < H.jauh && (best.jenis !== 'penyerang' || best.s === 'mati') && arahBidik(f, a).angleTo(d) < H.sudut + best.r / L * 0.7) { aksi.lepas(); jeda = 0.8 }
    const m = run.bahaya.dekat; if (m && m.tti < H.roll && f.rollWait <= 0) aksi.roll(); return inp }
}
