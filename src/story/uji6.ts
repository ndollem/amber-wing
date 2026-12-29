// Pilot uji Fase 6, dijalankan di Node: node tools/uji-fase6.mjs [6.1 6.2 ...]. Terpisah dari uji.ts supaya bisa dijalankan per misi.
import { LEVELS } from '../difficulty'
import { buildWorld } from '../world'
import { HABITS as H61, Teratai, banda, makePilot as pilot61 } from './m61/teratai'

const pilih = ((globalThis as { MISI?: string[] }).MISI ?? []), ikut = (m: string) => !pilih.length || pilih.includes(m)
const pad = (s: string, n: number) => s.padEnd(n), avg = (l: number[]) => l.reduce((a, b) => a + b, 0) / Math.max(1, l.length)
/** pilot yang tidak boleh bisa menamatkan misi */ const CURANG = ['diam', 'tinggi', 'gas']
let salah = 0
const lapor = (misi: string, level: string, nama: string, ok: number, dari: number, isi: string, lain = false) => {
  const curang = CURANG.includes(nama), buruk = lain || (curang ? ok > 0 : level === 'kadet' ? ok < dari : !['goyah'].includes(nama) && ok < dari * (level === 'ace' && nama === 'jempol' ? 0.5 : 0.85)); if (buruk) salah++
  console.log(buruk ? 'GAGAL' : '     ', misi, pad(level, 6), pad(nama, 7), `tamat ${ok}/${dari}`, isi)
}

if (ikut('6.1')) {
  buildWorld(banda, () => false)
  for (const level of LEVELS) for (const [nama, habit] of Object.entries(H61)) {
    const runs = Array.from({ length: 8 }, (_, k) => { const e = new Teratai(level), p = pilot61(e, habit, { roll: () => { if (e.f.roll()) e.rolled() }, lepas: () => { e.lepas() } }, k + 1); let gagal = 0; const kenapa: string[] = []; for (let i = 0; i < 60 * 900 && e.phase !== 'selesai' && gagal < 5; i++) { e.step(1 / 60, p(1 / 60)); if (e.phase === 'gagal' && e.t > 0.5) { gagal++; kenapa.push(e.alasan + e.checkpoint); e.reset(level, e.checkpoint) } } return { ok: e.phase === 'selesai', gagal, kenapa, time: e.time, hits: e.hits, hilang: e.hilang, bocor: e.bocor, selamat: e.selamat } })
    lapor('6.1', level, nama, runs.filter(r => r.ok).length, 8, ` gagal ${avg(runs.map(r => r.gagal)).toFixed(1)}  waktu ${avg(runs.map(r => r.time)).toFixed(0)}  kena ${avg(runs.map(r => r.hits)).toFixed(1)}  hilang ${avg(runs.map(r => r.hilang)).toFixed(1)}  bom ${avg(runs.map(r => r.bocor)).toFixed(1)}  selamat ${avg(runs.map(r => r.selamat)).toFixed(0)}  bintang ${runs.filter(r => r.ok && !r.hilang).length}/${runs.filter(r => r.ok && !r.bocor).length}  ${[...new Set(runs.flatMap(r => r.kenapa))].join(' ')}`)
  }
}
console.log(salah ? `${salah} GAGAL` : 'semua lolos')
