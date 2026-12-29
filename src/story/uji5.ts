// Pilot uji Fase 5, tanpa browser: node tools/uji-fase5.mjs [5.1 5.2 ...]
import { buildWorld } from '../world'
import type { Input } from '../flight'
import { setMapSize } from '../glsl'
import { Es, HABITS as H51, NYAWA, makePilot as pilot51 } from './m51/es'
import { retakan } from './m51/retakan'

type L = 'kadet' | 'pilot' | 'ace'
const LEVELS: L[] = ['kadet', 'pilot', 'ace'], pad = (s: unknown, n: number) => String(s).padEnd(n), avg = (a: number[]) => a.reduce((x, y) => x + y, 0) / (a.length || 1), diam: Input = { x: 0, y: 0, ax: 0, ay: 0, burner: false, top: false, cockpit: false }
const minta = (globalThis as { MISI?: string[] }).MISI ?? [], mau = (id: string) => !minta.length || minta.includes(id)
let gagal = 0
export const cek = (ok: boolean, w: string) => { if (!ok) gagal++; console.log(ok ? 'OK   ' : 'GAGAL', w) }
/** harus = paling sedikit berapa dari 8 yang tamat, atau [paling sedikit, paling banyak] */
export const harus = (h: number | [number, number]) => (Array.isArray(h) ? h : [h, 8] as const)
setMapSize(12288)

if (mau('5.1')) {
  buildWorld(retakan, () => true); console.log('5.1: turun dengan suar, mengangkat inti, lalu keluar melawan waktu')
  { const bad: string[] = []; for (const l of LEVELS) for (const from of [0, 1, 2]) { const e = new Es(l); e.reset(l, from); for (let i = 0; i < 180; i++) e.step(1 / 60, diam); if (e.phase === 'jatuh' || e.phase === 'habis' || e.hits) bad.push(`${l}/${from}`) } cek(!bad.length, `5.1 mengulang dari tiap titik bertahan 3 detik tanpa disentuh ${bad.join(' ')}`) }
  const target: Record<string, Record<L, number | [number, number]>> = { rapi: { kadet: 8, pilot: 8, ace: 8 }, biasa: { kadet: 8, pilot: 8, ace: 5 }, jempol: { kadet: 8, pilot: 6, ace: 0 }, kikuk: { kadet: 6, pilot: 0, ace: 0 }, tegak: { kadet: [0, 8], pilot: [0, 0], ace: [0, 0] }, tinggi: { kadet: [0, 0], pilot: [0, 0], ace: [0, 0] }, diam: { kadet: [0, 0], pilot: [0, 0], ace: [0, 0] } }
  for (const l of LEVELS) for (const [name, h] of Object.entries(H51)) {
    const why: string[] = [], runs = Array.from({ length: 8 }, (_, k) => { const e = new Es(l), p = pilot51(e, h, k + 1); let fails = 0, all = 0, tamat = 0; e.on.selesai = () => tamat++; e.on.habis = () => why.push(`waktu@${Math.round(e.out / 100) * 100}`); e.on.crash = () => why.push(`jatuh@${Math.round(e.out / 100) * 100}`); if (k % 2) e.mulaiLatihan()
      for (let i = 0; i < 60 * 600 && !tamat && fails < 4; i++) { e.step(1 / 60, p(1 / 60)); all += 1 / 60; if ((e.phase === 'habis' && e.t > 1) || (e.phase === 'jatuh' && e.jatuh >= NYAWA && e.t > 1)) { fails++; e.reset(l, e.checkpoint) } } return { ok: tamat === 1, fails, all, jam: e.jam, hits: e.hits, bersih: e.bersih, suar: e.suar.filter(Boolean).length } })
    const ok = runs.filter(r => r.ok).length, [lo, hi] = harus(target[name][l]), ya = runs.filter(r => r.ok); cek(ok >= lo && ok <= hi && !(name === 'tegak' && ya.some(r => r.bersih)), `5.1 ${pad(l, 6)}${pad(name, 7)} tamat ${ok}/8  gagal ${avg(runs.map(r => r.fails)).toFixed(1)}  lama ${avg(ya.map(r => r.all)).toFixed(0)}  sisa ${avg(ya.map(r => r.jam)).toFixed(0)}  senggol ${avg(runs.map(r => r.hits)).toFixed(1)}  suar ${avg(runs.map(r => r.suar)).toFixed(1)}  ${[...new Set(why)].slice(0, 7).join(' ')}`)
  }
}
console.log(gagal ? `${gagal} GAGAL` : 'semua lolos')
