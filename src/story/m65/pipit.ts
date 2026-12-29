// Aturan misi 6.5 Siap?: satu putaran terakhir dengan Pipit lewat delapan gerbang 1.1, lalu satu cincin. Tanpa DOM. Tidak ada gagal dan tidak ada bintang.
import { Flight, PIPIT, clamp, damp, lerp, type Input } from '../../flight'
import { heightAt } from '../../world'
import { flyStrait } from '../strait'
import { wrap, type Line } from '../m11/course'

export type Fase = 'terbang' | 'mati' | 'luncur' | 'cincin' | 'siap' | 'penjaga'
/** cincinnya mengecil pelan, jauh lebih pelan dari yang mana pun sebelumnya. Radiusnya 26 + 64 x tti piksel */
export const CINCIN = { dari: 5, laju: 0.36, early: 1.05, late: 0.14 }
/** arah matahari terbit */
export const TERBIT = Math.atan2(0.42, 0.78)

export class Terakhir {
  f = new Flight({ ...PIPIT, burner: PIPIT.cruise, ceiling: 260 }); phase: Fase = 'terbang'; t = 0; time = 0; /** gerbang berikutnya 0..7 */ next = 0; tti = 9; private jauh = 1e9; private lama = 0; private bump = { t: 0 }; private dari = 0
  on: { gerbang?(n: number, lewat: boolean): void; mati?(): void; luncur?(): void; cincin?(): void; /** kira-kira dua detik sebelum pitanya hijau */ hampir?(): void; hijau?(): void; roll?(tepat: boolean): void; siap?(): void; penjaga?(): void } = {}
  constructor(public line: Line) { this.reset() }
  reset(dari = 0) {
    const L = this.line, f = (this.f = new Flight({ ...PIPIT, burner: PIPIT.cruise, ceiling: 260 })), g = L.gates[dari >= 8 ? 7 : dari], s = Math.max(0, Math.round((dari ? L.gates[Math.min(7, dari)].s - 420 : g.s - 1050) / 10)); f.pos.set(L.x[s], Math.max(L.y[s], heightAt(L.x[s], L.z[s]) + 60), L.z[s]); f.yaw = L.yaw[s]; this.next = Math.min(7, dari); this.t = this.time = this.lama = 0; this.jauh = 1e9; this.tti = 9; this.phase = 'terbang'; if (dari >= 8) { this.phase = 'luncur'; f.pos.set(g.x, 230, g.z); f.yaw = TERBIT; this.dari = 230 }
  }
  get now() { return this.phase === 'cincin' && this.tti <= CINCIN.early && this.tti >= CINCIN.late }
  /** Roll dari tombolnya. Hanya di dalam pita hijau ia berarti "tidak"; sebelum itu cincinnya tetap menunggu */
  rolled() { if (this.phase !== 'cincin') return; if (this.now) { this.phase = 'penjaga'; this.t = 0; this.on.roll?.(true); this.on.penjaga?.() } else { this.f.rollWait = Math.min(this.f.rollWait, 1) /* roll yang terlalu dini tidak boleh menutup kesempatan yang sebenarnya */; this.on.roll?.(false) } }

  step(dt: number, inp: Input) {
    const { f, line: L } = this; this.t += dt; this.time += dt
    if (this.phase === 'terbang') {
      const g = L.gates[this.next], i = Math.min(L.n - 1, Math.max(0, Math.round((g.s - 60 - Math.min(900, this.jarak(g) * 0.75)) / 10))), dekat = this.jarak(g) < 420, tx = dekat ? g.x : L.x[i], tz = dekat ? g.z : L.z[i], ty = dekat ? g.y : L.y[i]
      // tangan Bayu hafal jalannya: kalau stik dilepas, Pipit sendiri menuju gerbang berikutnya
      const mau = wrap(Math.atan2(-(tx - f.pos.x), -(tz - f.pos.z)) - f.yaw), lepas = 1 - Math.min(1, Math.hypot(inp.x, inp.y) * 1.6), x = clamp(inp.x + clamp(-mau * 1.8, -1, 1) * (0.25 + 0.75 * lepas), -1, 1), y = clamp(inp.y + clamp(((f.pos.y - ty) / Math.max(130, this.jarak(g))) * 2.4, -1, 1) * lepas, -1, 1)
      flyStrait(f, dt, { ...inp, x, y, burner: false, top: false }, 1, this.bump, () => { /* senggolan tidak ada akibatnya malam ini */ })
      const d = this.jarak(g), maju = -Math.sin(g.yaw) * (f.pos.x - g.x) - Math.cos(g.yaw) * (f.pos.z - g.z); this.lama += dt; if ((d < 90 && maju > -6) || (maju > 0 && d < 260) || (d > this.jauh + 500 && this.lama > 20) || this.lama > 48) this.lewat(d < 100); else this.jauh = Math.min(this.jauh, d)
      return
    }
    if (this.phase === 'mati') { f.power = lerp(f.power, 0.6, damp(0.8, dt)); f.step(dt, { ...inp, x: inp.x * 0.4 + clamp(wrap(f.yaw - TERBIT) * 1.4, -0.7, 0.7), y: -0.3, burner: false }); f.pos.y = lerp(f.pos.y, Math.max(f.pos.y, 210), damp(0.5, dt)); if (this.t > 7.5) { this.phase = 'luncur'; this.t = 0; this.dari = f.pos.y; this.on.luncur?.() } return }
    // melayang tanpa mesin ke arah matahari terbit; jet dituntun lembut
    const goyang = this.phase === 'luncur' ? 0.5 : 0.25; f.frame.turn = 0.5; f.power = 0.6; f.step(dt, { ...inp, x: inp.x * goyang + clamp(wrap(f.yaw - TERBIT) * 1.6, -0.8, 0.8), y: inp.y * 0.12, burner: false }); f.pos.y = Math.max(150, lerp(this.dari, 175, Math.min(1, this.t / 30)) + 2 * Math.sin(this.time * 0.5))
    if (this.phase === 'luncur' && this.t > 10.5) { this.phase = 'cincin'; this.t = 0; this.tti = CINCIN.dari; this.on.cincin?.() }
    else if (this.phase === 'cincin') { const was = this.tti; this.tti -= dt * CINCIN.laju; const H = CINCIN.early + 2 * CINCIN.laju; if (was > H && this.tti <= H) this.on.hampir?.(); if (was > CINCIN.early && this.tti <= CINCIN.early) this.on.hijau?.(); if (this.tti <= 0) { this.phase = 'siap'; this.t = 0; this.on.siap?.() } }
  }
  private jarak(g: { x: number; z: number }) { return Math.hypot(g.x - this.f.pos.x, g.z - this.f.pos.z) }
  private lewat(tepat: boolean) { const n = this.next; this.jauh = 1e9; this.lama = 0; if (n === 7) { this.phase = 'mati'; this.t = 0; this.on.gerbang?.(n, tepat); this.on.mati?.() } else { this.next++; this.on.gerbang?.(n, tepat) } }
}
/** pilot uji: diam (tidak menyentuh apa pun), roll (menjawab tidak), dan ngawur (menjauh dari gerbang sambil menekan Roll terus) */
export type Gaya = 'diam' | 'roll' | 'ngawur'
export function makePilot(e: Terakhir, gaya: Gaya, roll: () => void, seed = 1) { let t = 0; return (dt: number): Input => { t += dt; if (gaya === 'roll' && e.now && e.tti < 0.7) roll(); if (gaya === 'ngawur' && e.phase !== 'cincin' && Math.floor(t * 2) % 3 === 0) roll(); return { x: gaya === 'ngawur' ? Math.sin(t * 0.21 + seed) : 0, y: gaya === 'ngawur' ? Math.sin(t * 0.33 + seed) : 0, ax: 0, ay: 0, burner: gaya === 'ngawur', top: false, cockpit: false } } }
