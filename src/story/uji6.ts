// Pilot uji Fase 6, dijalankan di Node: node tools/uji-fase6.mjs [6.1 6.2 ...]. Terpisah dari uji.ts supaya bisa dijalankan per misi.
import { LEVELS } from '../difficulty'
import { buildWorld } from '../world'
import { HABITS as H61, Teratai, banda, makePilot as pilot61 } from './m61/teratai'
import { HABITS as H62, Harmattan, makePilot as pilot62 } from './m62/harmattan'
import { kano } from './m34/kano'
import { HABITS as H63, Siaran, alpen, makePilot as pilot63 } from './m63/siaran'
import { HABITS as H64, Longhorn, makePilot as pilot64, setengahBumi } from './m64/longhorn'
import { Terakhir, makePilot as pilot65, type Gaya } from './m65/pipit'
import { academy, cleared, makeLine } from './m11/course'

const pilih = ((globalThis as { MISI?: string[] }).MISI ?? []), ikut = (m: string) => !pilih.length || pilih.includes(m)
const pad = (s: string, n: number) => s.padEnd(n), avg = (l: number[]) => l.reduce((a, b) => a + b, 0) / Math.max(1, l.length)
/** pilot yang tidak boleh bisa menamatkan misi */ const CURANG = ['diam', 'tinggi', 'gas', 'asal']
let salah = 0
const lapor = (misi: string, level: string, nama: string, ok: number, dari: number, isi: string, lain = false) => {
  const malas = ['putar', 'abai'].includes(nama), curang = CURANG.includes(nama) || (malas && level !== 'kadet') /* Kadet memaafkan yang malas, dengan beberapa kali kena */, buruk = lain || (curang ? ok > 0 : level === 'kadet' ? ok < dari && !malas : !['goyah'].includes(nama) && ok < dari * (level === 'ace' && nama === 'jempol' ? 0.35 : 0.85)); if (buruk) salah++
  console.log(buruk ? 'GAGAL' : '     ', misi, pad(level, 6), pad(nama, 7), `tamat ${ok}/${dari}`, isi)
}

if (ikut('6.1')) {
  buildWorld(banda, () => false)
  for (const level of LEVELS) for (const [nama, habit] of Object.entries(H61)) {
    const runs = Array.from({ length: 8 }, (_, k) => { const e = new Teratai(level), p = pilot61(e, habit, { roll: () => { if (e.f.roll()) e.rolled() }, lepas: () => { e.lepas() } }, k + 1); if (CURANG.includes(nama)) e.reset(level, 1); let gagal = 0; const kenapa: string[] = []; for (let i = 0; i < 60 * 900 && e.phase !== 'selesai' && gagal < 5; i++) { e.step(1 / 60, p(1 / 60)); if (e.phase === 'gagal' && e.t > 0.5) { gagal++; kenapa.push(e.alasan + e.checkpoint); e.reset(level, e.checkpoint) } } return { ok: e.phase === 'selesai', gagal, kenapa, time: e.time, hits: e.hits, hilang: e.hilang, bocor: e.bocor, selamat: e.selamat } })
    lapor('6.1', level, nama, runs.filter(r => r.ok).length, 8, ` gagal ${avg(runs.map(r => r.gagal)).toFixed(1)}  waktu ${avg(runs.map(r => r.time)).toFixed(0)}  kena ${avg(runs.map(r => r.hits)).toFixed(1)}  hilang ${avg(runs.map(r => r.hilang)).toFixed(1)}  bom ${avg(runs.map(r => r.bocor)).toFixed(1)}  selamat ${avg(runs.map(r => r.selamat)).toFixed(0)}  bintang ${runs.filter(r => r.ok && !r.hilang).length}/${runs.filter(r => r.ok && !r.bocor).length}  ${[...new Set(runs.flatMap(r => r.kenapa))].join(' ')}`)
  }
}
if (ikut('6.2')) {
  buildWorld(kano, () => true)
  for (const level of LEVELS) for (const [nama, habit] of Object.entries(H62)) {
    const runs = Array.from({ length: 8 }, (_, k) => { const e = new Harmattan(level), p = pilot62(e, habit, { roll: () => { if (e.f.roll()) e.rolled() }, lepas: () => { e.lepas() } }, k + 1); if (CURANG.includes(nama)) e.reset(level, 1); let gagal = 0; const kenapa: string[] = []; for (let i = 0; i < 60 * 700 && e.phase !== 'selesai' && gagal < 5; i++) { e.step(1 / 60, p(1 / 60)); if (e.phase === 'terkunci' && e.t > 9) e.hanaDatang(); if (e.phase === 'hana' && e.t > 9) e.reda(); if (e.phase === 'gagal' && e.t > 0.5) { gagal++; kenapa.push(String(e.checkpoint)); e.reset(level, e.checkpoint) } } return { ok: e.phase === 'selesai', gagal, kenapa, time: e.time, hits: e.hits, nembak: e.nembak } })
    lapor('6.2', level, nama, runs.filter(r => r.ok).length, 8, ` gagal ${avg(runs.map(r => r.gagal)).toFixed(1)}  waktu ${avg(runs.map(r => r.time)).toFixed(0)}  kena ${avg(runs.map(r => r.hits)).toFixed(1)}  menembak ${avg(runs.map(r => r.nembak)).toFixed(0)}  putaran ${runs.flatMap(r => r.kenapa).sort().join('')}`)
  }
}
if (ikut('6.3')) {
  buildWorld(alpen, () => false)
  for (const level of LEVELS) for (const [nama, habit] of Object.entries(H63)) {
    const runs = Array.from({ length: 8 }, (_, k) => { const e = new Siaran(level), p = pilot63(e, habit, { roll: () => { if (e.f.roll()) e.rolled() }, lepas: () => { e.lepas() } }, k + 1); if (CURANG.includes(nama)) e.reset(level, 1); let gagal = 0; const kenapa: string[] = []; for (let i = 0; i < 60 * 700 && e.phase !== 'tanya' && gagal < 5; i++) { e.step(1 / 60, p(1 / 60)); if (e.phase === 'gagal' && e.t > 0.5) { gagal++; kenapa.push(e.alasan + e.checkpoint); e.reset(level, e.checkpoint) } } return { ok: e.phase === 'tanya', gagal, kenapa, time: e.time, hits: e.hits, menara: e.menara, akurat: e.kena / Math.max(1, e.tembak), hilang: e.hilang } })
    lapor('6.3', level, nama, runs.filter(r => r.ok).length, 8, ` gagal ${avg(runs.map(r => r.gagal)).toFixed(1)}  waktu ${avg(runs.map(r => r.time)).toFixed(0)}  kena ${avg(runs.map(r => r.hits)).toFixed(1)}  menara ${avg(runs.map(r => r.menara)).toFixed(0)}  akurat ${avg(runs.map(r => r.akurat)).toFixed(2)}  hilang ${avg(runs.map(r => r.hilang)).toFixed(1)}  utuh ${runs.filter(r => r.ok && r.menara === 100).length}  ${[...new Set(runs.flatMap(r => r.kenapa))].join(' ')}`)
  }
}
if (ikut('6.4')) {
  buildWorld(setengahBumi, () => true)
  for (const siapa of ['togar', 'laras'] as const) for (const level of LEVELS) for (const [nama, habit] of Object.entries(H64)) {
    const runs = Array.from({ length: 6 }, (_, k) => { const e = new Longhorn(level, siapa), p = pilot64(e, habit, { lepas: () => { e.lepas() } }, k + 1); if (CURANG.includes(nama)) e.reset(level, 1); let gagal = 0; const kenapa: string[] = []; for (let i = 0; i < 60 * 600 && e.phase !== 'selesai' && gagal < 12; i++) { e.step(1 / 60, p(1 / 60)); if (e.phase === 'gagal' && e.t > 0.3) { gagal++; kenapa.push(String(e.checkpoint)); e.reset(level, e.checkpoint) } } return { ok: e.phase === 'selesai', gagal, kenapa, time: e.time, waktu: e.time <= e.tune.waktu } })
    lapor(`6.4 ${siapa}`, level, nama, runs.filter(r => r.ok).length, 6, ` gagal ${avg(runs.map(r => r.gagal)).toFixed(1)}  waktu ${avg(runs.map(r => r.time)).toFixed(0)}  tepat waktu ${runs.filter(r => r.ok && r.waktu).length}  bersih ${runs.filter(r => r.ok && !r.gagal).length}  ruas ${runs.flatMap(r => r.kenapa).sort().join('')}`)
  }
}
if (ikut('6.5')) {
  buildWorld(academy, cleared); const line = makeLine()
  for (const gaya of ['diam', 'roll', 'ngawur'] as Gaya[]) for (const dari of [0, 5, 8]) for (let k = 1; k <= 3; k++) { const e = new Terakhir(line), p = pilot65(e, gaya, () => { if (e.f.roll()) e.rolled() }, k); e.reset(dari); const l: number[] = [], w: string[] = []; let tepat = 0; e.on.gerbang = (n, ok) => { l.push(n + 1); w.push(e.time.toFixed(0)); if (ok) tepat++ }; let i = 0; for (; i < 60 * 700 && e.phase !== 'siap' && e.phase !== 'penjaga'; i++) e.step(1 / 60, p(1 / 60)); const ok = e.phase === (gaya === 'roll' ? 'penjaga' : 'siap'); if (!ok) salah++; console.log(ok ? '     ' : 'GAGAL', '6.5', pad(gaya, 7), 'dari', dari, '->', e.phase, ' waktu', e.time.toFixed(0), ' gerbang', l.join(''), `tepat ${tepat}`, w.join(' ')) }
}
console.log(salah ? `${salah} GAGAL` : 'semua lolos')
