// Aturan misi 6.2 Harmattan, tanpa gambar: bertahan dari Zainab di atas Kano yang hangus. Tidak ada cincin, radar, atau cara menang. Hanya menunggu Hana bicara.
import * as THREE from 'three'
import type { Level } from '../../difficulty'
import { Flight, type Input } from '../../flight'
import { AMBER, Bahaya, Damar, arahBidik, beda, depan, kemudi, setir, sudutKe, terbangBaru } from './tempur'

export const ARENA = new THREE.Vector3(5350, 12, 6150), TIANG_R = 62
/** tiang jelaga: yang masuk ke dalamnya tidak terlihat dari belakang */
export const TIANG: [number, number][] = [[-560, -420], [-120, -640], [380, -520], [700, -60], [520, 460], [40, 640], [-480, 520], [-760, 60], [-240, -120], [240, 60], [-60, 260], [980, -480], [-1020, -360], [920, 620], [-900, 760], [120, -1080], [80, 1080]].map(([x, z]) => [ARENA.x + x, ARENA.z + z])
/** lama tiap putaran (detik) */ export const LAMA = [42, 48, 30]
const nanti: [number, () => void][] = []
const TUNE = { kadet: { hp: 5, kunci: 4.6, jendela: 0.95, laju: 300, sapu: 1.15, r: 11, buta: 3.2 }, pilot: { hp: 4, kunci: 3.1, jendela: 0.72, laju: 335, sapu: 0.85, r: 16, buta: 2.4 }, ace: { hp: 3, kunci: 2.3, jendela: 0.55, laju: 365, sapu: 0.65, r: 21, buta: 1.8 } }
export interface Peluru6 { pos: THREE.Vector3; vel: THREE.Vector3; t: number }
export class Harmattan {
  f = new Flight({ ...AMBER }); tune = TUNE.pilot; hp = 4; time = 0; t = 0; phase: 'siap' | 'duel' | 'terkunci' | 'jatuh' | 'usai' = 'siap'; putaran = 0; checkpoint = 0
  z = terbangBaru(0, 0, 0, 0, 160); /** 0..1: seberapa terkunci Bayu */ k = 0; /** tiap tiang menipis sesudah dipakai, lalu mengepul lagi. 1 = pekat */ pekat = TIANG.map(() => 1); /** Zainab kehilangan jejak (detik) */ buta = 0; diTiang = false; jelaga = 1; tembakan = 0; kena = 0; peluru: Peluru6[] = []
  /** serangan dari depan: jauh = mengambil jarak, bidik = laras menyala, semprot, lewat */ serang: 'jauh' | 'bidik' | 'semprot' | 'lewat' = 'jauh'; st = 0; private sasar = new THREE.Vector3(); private kenaSapu = false; tinggal = 0; nadaT = 0
  damar = new Damar(4, 1.6); bahaya = new Bahaya(); hana = 0
  on = { putaran: (_: number) => {}, tiang: () => {}, luput: () => {}, tembak: () => {}, bidik: () => {}, semprot: () => {}, sapu: () => {}, tolak: () => {}, terkunci: () => {}, usai: () => {}, gagal: () => {} }
  constructor(public level: Level) { this.reset(level) }
  get flying() { return this.phase === 'siap' || this.phase === 'duel' || this.phase === 'terkunci' }
  get maxHp() { return this.tune.hp }
  reset(level: Level, dari = 0) { this.level = level; this.tune = TUNE[level]; this.f = new Flight({ ...AMBER, floor: 30, margin: 42, ceiling: 430 }); this.f.pos.set(ARENA.x + 300, 150, ARENA.z + 1150); this.f.yaw = 0.25; this.hp = this.tune.hp; if (!dari) { this.time = 0; this.tembakan = this.kena = 0 } this.putaran = this.checkpoint = dari; this.phase = 'siap'; this.t = 0; this.k = this.buta = this.tinggal = 0; this.jelaga = 1; this.pekat = TIANG.map(() => 1); this.peluru = []; this.serang = 'jauh'; this.st = 0; this.hana = 0; this.z = terbangBaru(this.f.pos.x - 60, 210, this.f.pos.z + 520, 0.25, 168); this.damar = new Damar(4, 1.6); const b = this.bahaya; this.bahaya = new Bahaya(this.tune.jendela, this.tune.laju, 1.35); this.bahaya.flare = 2; this.bahaya.on = b?.on ?? this.bahaya.on }
  rolled() { this.bahaya.roll() }
  /** menembaknya boleh dicoba, tetapi ia selalu menjawab tidak, dan misilnya berbelok sendiri */
  lepas() { if (this.phase === 'siap' || this.phase === 'usai') return false; const p = this.damar.tembak(this.f, null); if (!p) return false; this.tembakan++; p.tolak = arahBidik(this.f).x > 0 ? 1 : -1; this.on.tolak(); return true }
  private didalam(x: number, z: number) { return this.jelaga > 0.4 && TIANG.some(([a, b], i) => this.pekat[i] > 0.5 && Math.hypot(a - x, b - z) < TIANG_R) }
  private tertutup(a: THREE.Vector3, b: THREE.Vector3) { if (this.jelaga < 0.4) return false; const dx = b.x - a.x, dz = b.z - a.z, L = dx * dx + dz * dz; return TIANG.some(([x, z], i) => { if (this.pekat[i] < 0.5) return false; const t = Math.min(1, Math.max(0, ((x - a.x) * dx + (z - a.z) * dz) / L)); return Math.hypot(a.x + dx * t - x, a.z + dz * t - z) < TIANG_R * 0.9 }) }
  step(dt: number, inp: Input) {
    const { f } = this; this.t += dt; if (this.phase === 'usai') { f.step(dt, { ...inp, x: 0, y: 0, burner: false }); kemudi(this.z, f.yaw, f.pos.y + 14, dt, 0.4); return } if (this.phase === 'jatuh') { f.fall(dt); kemudi(this.z, this.z.yaw + 0.3, 260, dt); return }
    this.time += dt; f.step(dt, inp); const d = Math.hypot(f.pos.x - ARENA.x, f.pos.z - ARENA.z); if (d > 1300) f.yaw += beda(sudutKe(f.pos, ARENA), f.yaw) * Math.min(1, dt * 0.8 * Math.min(1, (d - 1300) / 400))
    this.damar.step(dt, [], () => {})
    TIANG.forEach(([x, z], i) => { const di = Math.hypot(x - f.pos.x, z - f.pos.z) < TIANG_R; this.pekat[i] = Math.min(1, Math.max(0, this.pekat[i] + (di && this.phase === 'duel' ? -dt / 0.9 : dt / 16))) }); const dalam = this.didalam(f.pos.x, f.pos.z); if (dalam && !this.diTiang) this.on.tiang(); this.diTiang = dalam
    if (this.phase === 'siap') { this.ekor(dt, 520); if (this.t > 3) { this.phase = 'duel'; this.t = 0; this.on.putaran(this.putaran) } return }
    if (this.phase === 'terkunci') { this.ekor(dt, 150); this.nadaT += dt; if (this.nadaT > 10) this.hana += dt; return } // yang menghentikannya Hana, lewat selesai()
    for (const w of [...nanti]) if ((w[0] -= dt) <= 0) { nanti.splice(nanti.indexOf(w), 1); if (this.phase === 'duel') w[1]() }
    this.bahaya.step(dt, f); this.pelurunya(dt); if (this.putaran === 0) this.kejar(dt, 1); else if (this.putaran === 1) this.sapuan(dt); else { this.jelaga = Math.max(0, this.jelaga - dt / 6); this.kejar(dt, 1.25) }
    if (this.hp <= 0) { this.phase = 'jatuh'; this.t = 0; this.on.gagal(); return }
    if (this.t > LAMA[this.putaran] && !this.bahaya.list.length && !this.peluru.length) { if (this.putaran < 2) { this.putaran++; this.checkpoint = this.putaran; this.hp = Math.min(this.maxHp, this.hp + 1); this.t = 0; this.k = 0; this.buta = 0; this.serang = 'jauh'; this.st = 0; this.on.putaran(this.putaran) } else { this.phase = 'terkunci'; this.t = 0; this.nadaT = 0; this.k = 1; this.on.terkunci() } }
  }
  /** Hana selesai bicara, nadanya mati */
  selesai() { if (this.phase !== 'terkunci') return; this.phase = 'usai'; this.t = 0; this.k = 0; this.on.usai() }
  /** menempel di belakang Bayu pada jarak tertentu */
  private ekor(dt: number, jarak: number) { const { f, z } = this, p = depan(f.yaw).multiplyScalar(-jarak).add(f.pos), L = Math.hypot(p.x - z.pos.x, p.z - z.pos.z), maju = Math.cos(beda(sudutKe(z.pos, p), z.yaw)) > 0; z.laju += ((maju ? f.speed + Math.min(110, L * 0.35) : f.speed * 0.82) - z.laju) * Math.min(1, dt * 1.4); kemudi(z, sudutKe(z.pos, f.pos), f.pos.y + 16, dt, 1.0) }
  /** putaran 1 dan 3: dari belakang. Kuncinya terisi selama ia melihat Bayu, dan lepas di balik jelaga atau tikungan tajam */
  private kejar(dt: number, cepat: number) {
    const { f, z } = this; this.buta = Math.max(0, this.buta - dt); const tutup = this.diTiang || this.tertutup(z.pos, f.pos)
    if (this.buta > 0) { z.laju += (150 - z.laju) * dt; kemudi(z, z.yaw + (this.buta > this.tune.buta * 0.5 ? 0.25 : 0), f.pos.y + 90, dt, 0.4); this.k = Math.max(0, this.k - dt * 1.4); return }
    this.ekor(dt, 330); if (this.diTiang) { if (this.k > 0.12) this.on.luput(); this.buta = this.tune.buta; return }
    const L = z.pos.distanceTo(f.pos), a = Math.abs(beda(sudutKe(z.pos, f.pos), z.yaw)), lihat = !tutup && L < 950 && a < 0.5, elak = Math.abs(f.turn) > 0.8 ? 0.3 : 1
    if (lihat && !this.bahaya.list.length) { this.k += (dt * cepat * elak) / this.tune.kunci; if (this.k >= 1) { this.k = 0.15; this.bahaya.luncur(z.pos, f.pos); this.on.tembak(); if (this.putaran === 2) nanti.push([2.7, () => this.bahaya.luncur(z.pos, f.pos)]) } } else this.k = Math.max(0, this.k - dt * (tutup ? 1.1 : 0.4))
  }
  /** putaran 2: datang dari depan. Larasnya menyala dulu, lalu pelurunya menuju tempat Bayu akan berada kalau ia tetap lurus */
  private sapuan(dt: number) {
    const { f, z } = this; this.st += dt; const L = z.pos.distanceTo(f.pos), hadap = Math.abs(beda(sudutKe(z.pos, f.pos), z.yaw)); this.k = 0
    if (this.serang === 'jauh') { const p = depan(f.yaw + 0.3 * Math.sin(this.t)).multiplyScalar(1500).add(f.pos); z.laju += (285 - z.laju) * dt * 2; kemudi(z, sudutKe(z.pos, p), f.pos.y + 60, dt, 1.1); if (this.st > 1.5 && Math.hypot(p.x - z.pos.x, p.z - z.pos.z) < 420) { this.serang = 'bidik'; this.st = 0; z.yaw = sudutKe(z.pos, f.pos); z.laju = 170; this.on.bidik() } }
    else if (this.serang === 'bidik') { kemudi(z, sudutKe(z.pos, f.pos), f.pos.y + 8, dt, 1.3); if (this.st > this.tune.sapu && L < 900) { this.serang = 'semprot'; this.st = 0; this.kenaSapu = false; this.on.semprot() } else if (this.st > 5) { this.serang = 'jauh'; this.st = 0 } }
    else if (this.serang === 'semprot') { kemudi(z, sudutKe(z.pos, f.pos), f.pos.y + 8, dt, 0.8); this.tinggal -= dt; if (this.tinggal <= 0) { this.tinggal = 0.075; const tiba = L / 760; this.sasar.copy(f.pos).addScaledVector(f.vel, tiba); const arah = this.sasar.clone().sub(z.pos).normalize(); arah.x += (Math.random() - 0.5) * 0.014; arah.y += (Math.random() - 0.5) * 0.014; this.peluru.push({ pos: z.pos.clone(), vel: arah.multiplyScalar(760), t: 0 }) } if (this.st > 1.5 || L < 170 || hadap > 0.9) { this.serang = 'lewat'; this.st = 0 } }
    else { z.laju += (230 - z.laju) * dt; kemudi(z, z.yaw, f.pos.y + 90, dt, 0.2); if (this.st > 2.2) { if (Math.random() < 0.45 && !this.bahaya.list.length) { this.bahaya.luncur(z.pos, f.pos); this.on.tembak() } this.serang = 'jauh'; this.st = 0 } }
  }
  private pelurunya(dt: number) { const { f } = this; for (const p of [...this.peluru]) { const a = p.pos.clone(); p.pos.addScaledVector(p.vel, dt); p.t += dt; const ab = p.pos.clone().sub(a), t = Math.min(1, Math.max(0, f.pos.clone().sub(a).dot(ab) / ab.lengthSq())); if (!this.kenaSapu && f.pos.distanceTo(a.addScaledVector(ab, t)) < this.tune.r) { this.kenaSapu = true; this.hp--; this.kena++; this.on.sapu() } if (p.t > 1.6 || p.pos.y < 8) this.peluru.splice(this.peluru.indexOf(p), 1) } }
}
export const KEBIASAAN = { biasa: { roll: 0.4, elak: 0.7 }, santai: { roll: 0.75, elak: 0.35 }, jago: { roll: 0.3, elak: 1 }, /** tidak menghindar sama sekali: harus kalah */ diam: { roll: -1, elak: 0 } }
export function pilot62(run: Harmattan, k: keyof typeof KEBIASAAN = 'biasa', aksi = { roll: () => { if (run.f.roll()) run.rolled() } }) {
  const H = KEBIASAAN[k], inp: Input = { x: 0, y: 0, ax: 0, ay: 0, burner: false, top: false, cockpit: false }, d = new THREE.Vector3(); let ke = 0, sisi = 1
  return (_: number) => { const { f } = run; if (k === 'diam') return inp
    if (run.putaran === 1 && run.phase === 'duel') { if (run.serang === 'jauh') sisi = f.yaw % 1 > 0.5 ? 1 : -1; const gerak = run.serang === 'bidik' || run.serang === 'semprot'; inp.x = gerak ? sisi * H.elak : 0.2; inp.y = gerak ? -0.5 * H.elak : (f.pos.y - 170) / 200 }
    else { const [x, z] = TIANG[ke]; if (Math.hypot(x - f.pos.x, z - f.pos.z) < 70) { let b = 1e9; TIANG.forEach(([a, c], i) => { if (i === ke) return; const L = Math.hypot(a - f.pos.x, c - f.pos.z), w = L + (run.pekat[i] < 0.6 ? 2000 : 0) + 900 * Math.abs(beda(sudutKe(f.pos, new THREE.Vector3(a, 0, c)), f.yaw)); if (L > 260 && w < b) { b = w; ke = i } }) } d.set(TIANG[ke][0] - f.pos.x, 150 - f.pos.y, TIANG[ke][1] - f.pos.z); setir(f, d, inp) }
    const m = run.bahaya.dekat; if (m && m.tti < H.roll && f.rollWait <= 0) aksi.roll(); return inp }
}
