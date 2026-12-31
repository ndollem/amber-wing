// Pilot uji Fase 5, tanpa browser: node tools/uji-fase5.mjs [5.1 5.2 ...]
import { buildWorld } from '../world'
import type { Input } from '../flight'
import { setMapSize } from '../glsl'
import { Es, HABITS as H51, NYAWA, makePilot as pilot51 } from './m51/es'
import { retakan } from './m51/retakan'
import { HABITS_T } from './fase5/tempur'
import { gundul, gunung } from './m52/gunung'
import { gundul as gundulN, ngarai } from './m52/ngarai'
import { Terjun, pilotTerjun } from './m52/terjun'
import { Tembok, pilotTembok } from './m52/tembok'

import { HABITS as H54, Jantung, LAMA as LAMA54, makePilot as pilot54 } from './m54/jantung'
import { HABITS as H53, Naik, makePilot as pilot53 } from './m53/naik'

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
if (mau('5.2a')) {
  buildWorld(gunung, gundul); console.log('5.2 Tembok Besar: lima menara, damar yang merambat, lalu kapal besar')
  { const bad: string[] = []; for (const l of LEVELS) for (const from of [0, 1, 2]) { const e = new Tembok(l); e.reset(l, from); for (let i = 0; i < 240; i++) e.step(1 / 60, diam); if (!e.hidup || e.hits) bad.push(`${l}/${from}:${e.phase}`) } cek(!bad.length, `5.2a mengulang dari tiap titik bertahan 4 detik tanpa disentuh ${bad.join(' ')}`) }
  const target: Record<string, Record<L, number | [number, number]>> = { rapi: { kadet: 8, pilot: 8, ace: 8 }, biasa: { kadet: 8, pilot: 8, ace: 6 }, jempol: { kadet: 8, pilot: 7, ace: 3 }, kikuk: { kadet: 7, pilot: 0, ace: 0 }, tinggi: { kadet: [0, 0], pilot: [0, 0], ace: [0, 0] }, lupa: { kadet: [0, 8], pilot: [0, 4], ace: [0, 0] }, diam: { kadet: [0, 0], pilot: [0, 0], ace: [0, 0] } }
  for (const l of LEVELS) for (const [name, h] of Object.entries(HABITS_T)) {
    const why: string[] = [], runs = Array.from({ length: 8 }, (_, k) => { const e = new Tembok(l); e.pesawat = (['alap', 'walet', 'damar'] as const)[k % 3]; e.reset(l); const p = pilotTembok(e, h, { roll: () => { if (e.f.roll()) e.rolled() }, fire: () => e.fire(), suar: () => { e.menandai() } }, k + 1); let fails = 0, all = 0, tamat = 0; e.on.selesai = () => tamat++; e.on.gagal = () => why.push(`${e.phase === 'terbungkus' ? 'kena' : 'menara'}@${e.checkpoint}`); if (k % 2) e.mulaiLatihan()
      for (let i = 0; i < 60 * 700 && !tamat && fails < 4; i++) { e.step(1 / 60, p(1 / 60)); all += 1 / 60; if ((e.phase === 'gagal' || e.phase === 'terbungkus') && e.t > 1) { fails++; e.reset(l, e.checkpoint) } } return { ok: tamat === 1, fails, all, hits: e.hits, hilang: e.hilang, down: e.downed } })
    const ok = runs.filter(r => r.ok).length, [lo, hi] = harus(target[name][l]), ya = runs.filter(r => r.ok); cek(ok >= lo && ok <= hi, `5.2a ${pad(l, 6)}${pad(name, 7)} tamat ${ok}/8  gagal ${avg(runs.map(r => r.fails)).toFixed(1)}  lama ${avg(ya.map(r => r.all)).toFixed(0)}  kena ${avg(runs.map(r => r.hits)).toFixed(1)}  menara hilang ${avg(runs.map(r => r.hilang)).toFixed(1)}  jatuh ${avg(runs.map(r => r.down)).toFixed(0)}  ${[...new Set(why)].slice(0, 7).join(' ')}`)
  }
}
if (mau('5.2b')) {
  buildWorld(ngarai, gundulN); console.log('5.2 Air Terjun: kabut, tebing retak, lalu sungai yang dijatuhkan')
  { const bad: string[] = []; for (const l of LEVELS) for (const from of [0, 1, 2]) { const e = new Terjun(l); e.reset(l, from); for (let i = 0; i < 240; i++) e.step(1 / 60, diam); if (!e.hidup || e.hits) bad.push(`${l}/${from}:${e.phase}`) } cek(!bad.length, `5.2b mengulang dari tiap titik bertahan 4 detik tanpa disentuh ${bad.join(' ')}`) }
  const target: Record<string, Record<L, number | [number, number]>> = { rapi: { kadet: 8, pilot: 8, ace: 8 }, biasa: { kadet: 8, pilot: 8, ace: 6 }, jempol: { kadet: 8, pilot: 7, ace: 2 }, kikuk: { kadet: 7, pilot: 0, ace: 0 }, tinggi: { kadet: [0, 0], pilot: [0, 0], ace: [0, 0] }, lupa: { kadet: [0, 0], pilot: [0, 0], ace: [0, 0] }, diam: { kadet: [0, 0], pilot: [0, 0], ace: [0, 0] } }
  for (const l of LEVELS) for (const [name, h] of Object.entries(HABITS_T)) {
    const why: string[] = [], runs = Array.from({ length: 8 }, (_, k) => { const e = new Terjun(l); e.pesawat = (['alap', 'walet', 'damar'] as const)[k % 3]; e.reset(l); const p = pilotTerjun(e, h, { roll: () => { if (e.f.roll()) e.rolled() }, fire: () => e.fire(), maju: () => { e.suruh() } }, k + 1); let fails = 0, all = 0, tamat = 0; e.on.selesai = () => tamat++; e.on.gagal = () => why.push(`${e.phase === 'terbungkus' ? 'kena' : 'laras'}@${e.kabut}`); if (k % 2) e.mulaiLatihan()
      for (let i = 0; i < 60 * 600 && !tamat && fails < 4; i++) { e.step(1 / 60, p(1 / 60)); all += 1 / 60; if ((e.phase === 'gagal' || e.phase === 'terbungkus') && e.t > 1) { fails++; e.reset(l, e.checkpoint) } } return { ok: tamat === 1, fails, all, hits: e.hits, b: e.bungkusMax, down: e.downed, kabut: e.kabut } })
    const ok = runs.filter(r => r.ok).length, [lo, hi] = harus(target[name][l]), ya = runs.filter(r => r.ok); cek(ok >= lo && ok <= hi, `5.2b ${pad(l, 6)}${pad(name, 7)} tamat ${ok}/8  gagal ${avg(runs.map(r => r.fails)).toFixed(1)}  lama ${avg(ya.map(r => r.all)).toFixed(0)}  kena ${avg(runs.map(r => r.hits)).toFixed(1)}  terbungkus ${avg(runs.map(r => r.b)).toFixed(2)}  jatuh ${avg(runs.map(r => r.down)).toFixed(0)}  kabut ${avg(runs.map(r => r.kabut)).toFixed(1)} ${[...new Set(why)].slice(0, 7).join(' ')}`)
  }
}
if (mau('5.3')) {
  console.log('5.3: tiga lapis langit, empat kawan, lalu pintu perisai')
  { const bad: string[] = []; for (const l of LEVELS) for (const from of [0, 1, 2, 3]) { const e = new Naik(l); e.reset(l, from); for (let i = 0; i < 180; i++) e.step(1 / 60, diam); if (!e.hidup || e.hits) bad.push(`${l}/${from}:${e.phase}`) } cek(!bad.length, `5.3 mengulang dari tiap titik bertahan 3 detik tanpa disentuh ${bad.join(' ')}`) }
  const target: Record<string, Record<L, number | [number, number]>> = { rapi: { kadet: 8, pilot: 8, ace: 8 }, biasa: { kadet: 8, pilot: 8, ace: 6 }, jempol: { kadet: 8, pilot: 6, ace: 0 }, kikuk: { kadet: 6, pilot: 0, ace: 0 }, lupa: { kadet: [0, 8], pilot: [0, 8], ace: [0, 8] }, pojok: { kadet: [0, 0], pilot: [0, 0], ace: [0, 0] }, diam: { kadet: [0, 0], pilot: [0, 0], ace: [0, 0] } }
  for (const l of LEVELS) for (const [name, h] of Object.entries(H53)) {
    const why: string[] = [], runs = Array.from({ length: 8 }, (_, k) => { const e = new Naik(l, k % 2 ? 'tembok' : 'airterjun'), p = pilot53(e, h, { roll: () => e.roll(), fire: () => e.fire() }, k + 1); let fails = 0, all = 0, tamat = 0; e.on.selesai = () => tamat++; e.on.lepas = () => why.push(`inti@${e.checkpoint}`); e.on.tertinggal = q => why.push(q.siapa); if (k % 2) e.mulaiLatihan()
      for (let i = 0; i < 60 * 600 && !tamat && fails < 4; i++) { e.step(1 / 60, p(1 / 60)); all += 1 / 60; if (e.phase === 'lepas' && e.t > 1) { fails++; e.reset(l, e.checkpoint) } } return { ok: tamat === 1, fails, all, hits: e.hits, lengkap: e.lengkap } })
    const ok = runs.filter(r => r.ok).length, [lo, hi] = harus(target[name][l]), ya = runs.filter(r => r.ok); cek(ok >= lo && ok <= hi && !(name === 'lupa' && runs.some(r => r.ok && r.lengkap)), `5.3 ${pad(l, 6)}${pad(name, 7)} tamat ${ok}/8  gagal ${avg(runs.map(r => r.fails)).toFixed(1)}  lama ${avg(ya.map(r => r.all)).toFixed(0)}  kena ${avg(runs.map(r => r.hits)).toFixed(1)}  lengkap ${runs.filter(r => r.lengkap).length}/8  ${[...new Set(why)].slice(0, 7).join(' ')}`)
  }
}
if (mau('5.4')) {
  console.log('5.4: lorong yang diam, duel tiga putaran, satu tembakan')
  { const bad: string[] = []; for (const l of LEVELS) for (const from of [0, 1, 2, 3, 4]) { const e = new Jantung(l); e.reset(l, from); for (let i = 0; i < 180; i++) e.step(1 / 60, diam); if (e.phase === 'gugur' || e.hits) bad.push(`${l}/${from}:${e.phase}`) } cek(!bad.length, `5.4 mengulang dari tiap titik bertahan 3 detik tanpa disentuh ${bad.join(' ')}`) }
  { const e = new Jantung('ace'); e.reset('ace', 4); for (let i = 0; i < 60 * 300; i++) e.step(1 / 60, diam); cek(e.phase === 'diam', '5.4 babak C menunggu lima menit tanpa berbuat apa-apa'); e.fire(); let habis = 0; e.on.selesai = () => habis++; for (let i = 0; i < 60 * 60; i++) e.step(1 / 60, diam); cek(habis === 1, `5.4 sesudah ditekan ceritanya selesai sendiri (${LAMA54.langit} detik langit)`) }
  { const e = new Jantung('ace'), p = pilot54(e, H54.rapi, { roll: () => e.roll(), fire: () => { e.fire() } }, 1); for (let i = 0; i < 60 * 300 && e.putaran < 2; i++) e.step(1 / 60, p(1 / 60)); for (let i = 0; i < 60 * 120 && e.phase === 'duel'; i++) e.step(1 / 60, diam); const n = e.hits, cp = e.checkpoint; e.reset('ace', cp); cek(e.phase === 'duel' && cp === 2 && e.putaran === 2 && e.hits === n && n >= 4 && e.d.kelopak.filter(k => k.patah).length === 3, `5.4 gugur di putaran 2 mengulang dari putaran 2, dan hitungan kenanya tetap (${n})`) }
  { const e = new Jantung('pilot'), p = pilot54(e, H54.rapi, { roll: () => e.roll(), fire: () => { e.fire() } }, 1, true); for (let i = 0; i < 60 * 70 && e.phase === 'lorong'; i++) e.step(1 / 60, p(1 / 60)); cek(e.ditembak > 3 && e.hits === 0, `5.4 penjaga lorong bisa ditembak (${e.ditembak}) dan tidak ada yang membalas`) }
const target: Record<string, Record<L, number | [number, number]>> = { rapi: { kadet: 8, pilot: 8, ace: 8 }, biasa: { kadet: 8, pilot: 8, ace: 5 }, jempol: { kadet: 8, pilot: 6, ace: 0 }, kikuk: { kadet: 8, pilot: 0, ace: 0 }, manusia: { kadet: 8, pilot: 5, ace: 0 }, pemula: { kadet: 6, pilot: 0, ace: 0 }, liar: { kadet: [0, 8], pilot: [0, 6], ace: [0, 1] }, lurus: { kadet: [0, 8], pilot: [0, 8], ace: [0, 8] }, lupa: { kadet: [0, 8], pilot: [0, 8], ace: [0, 8] }, diam: { kadet: [0, 0], pilot: [0, 0], ace: [0, 0] } }
  for (const l of LEVELS) for (const [name, h] of Object.entries(H54)) {
    const why: string[] = [], runs = Array.from({ length: 8 }, (_, k) => { const e = new Jantung(l); let fails = 0, all = 0, tamat = 0, jauh = 0; const p = pilot54(e, h, { roll: () => e.roll(), fire: () => { e.fire() } }, k + 1); e.mauLatih = k % 2 > 0; e.on.selesai = () => tamat++; e.on.gugur = () => why.push(`p${e.putaran}`)
      for (let i = 0; i < 60 * 600 && !tamat && fails < 4; i++) { e.step(1 / 60, p(1 / 60)); all += 1 / 60; if (e.phase === 'duel') jauh = Math.max(jauh, e.f.pos.distanceTo(e.e.pos)); if (e.phase === 'gugur' && e.t > 1) { fails++; e.reset(l, e.checkpoint) } } return { ok: tamat === 1, fails, all, hits: e.hits, putaran: e.putaran, jauh, lembut: !e.ditembak, duel: e.time - 52 } })
    const ok = runs.filter(r => r.ok).length, [lo, hi] = harus(target[name][l]), ya = runs.filter(r => r.ok); cek(ok >= lo && ok <= hi, `5.4 ${pad(l, 6)}${pad(name, 7)} tamat ${ok}/8  gagal ${avg(runs.map(r => r.fails)).toFixed(1)}  duel ${avg(ya.map(r => r.duel)).toFixed(0)}  kena ${avg(runs.map(r => r.hits)).toFixed(1)}  putaran ${avg(runs.map(r => r.putaran)).toFixed(1)}  terjauh ${Math.max(...runs.map(r => r.jauh)).toFixed(0)}  ${[...new Set(why)].join(' ')}`)
  }
}
console.log(gagal ? `${gagal} GAGAL` : 'semua lolos')
