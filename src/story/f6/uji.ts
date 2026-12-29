// Pilot uji Fase 6: tiap misi, tiga tingkat, tiga kebiasaan. Yang dilaporkan: tamat atau gagal, lamanya, dan bintangnya.
import { buildWorld } from '../../world'
import type { Level } from '../../difficulty'
import { KEBIASAAN, Teratai, banda, pilot61 } from './teratai'

import { Harmattan, pilot62 } from './harmattan'
import { kano } from '../m34/kano'

import { Siaran, alpen, pilot63 } from './siaran'

import { Longhorn, kutub, pilot64 } from './longhorn'

const LV: Level[] = ['kadet', 'pilot', 'ace'], KB = Object.keys(KEBIASAAN) as (keyof typeof KEBIASAAN)[], DT = 1 / 60
declare const process: { exitCode: number }
const tamat = new Set<string>(); let buruk = 0; const cek = (l: string, ok: boolean) => { if (!ok) { buruk++; console.log('GAGAL', l) } }
buildWorld(banda)
for (const l of LV) for (const k of KB) {
  const run = new Teratai(l), p = pilot61(run, k); let sebab = '', n = 0; run.on.gagal = s => { sebab = s }; run.bahaya.on.kena = () => { run.hp-- }
  for (; n < 60 * 600 && run.phase !== 'gagal' && run.phase !== 'jatuh' && run.phase !== 'usai'; n++) { if (run.phase === 'film') run.lanjut(); run.step(DT, p(DT)) }
  console.log(`6.1 ${l.padEnd(6)} ${k.padEnd(7)} ${run.phase === 'usai' ? 'tamat' : `gagal (${sebab || 'waktu'})`} ${run.time.toFixed(0)} d, selamat ${run.diselamatkan}, hilang ${run.hilang}, hp ${run.hp}, selam kena ${run.selamKena}, gelombang ${run.gelombang + 1}`)
  if (run.phase === 'usai') tamat.add('6.1' + l); if (k === 'jago') cek(`6.1 ${l}: paling tidak satu pilot harus tamat`, tamat.has('6.1' + l)); if (l === 'kadet' && k !== 'santai') cek('6.1 kadet: pilot biasa harus tamat', run.phase === 'usai')
}
buildWorld(kano)
for (const l of LV) for (const k of [...KB, 'diam'] as const) {
  const run = new Harmattan(l), p = pilot62(run, k); run.bahaya.on.kena = () => { run.hp-- }; let n = 0, putar = [0, 0, 0]; run.on.putaran = i => { putar[i] = run.hp }
  for (; n < 60 * 300 && run.phase !== 'jatuh' && run.phase !== 'usai'; n++) { run.step(DT, p(DT)); if (run.hana > 5) run.selesai() }
  console.log(`6.2 ${l.padEnd(6)} ${k.padEnd(7)} ${run.phase === 'usai' ? 'tamat' : 'gagal'} ${run.time.toFixed(0)} d, hp ${run.hp}/${run.maxHp}, misil lolos ${run.bahaya.hindar}, putaran ${run.putaran + 1} (hp ${putar.join(' ')})`)
  if (k === 'jago') cek(`6.2 ${l}: pilot jago harus tamat`, run.phase === 'usai'); if (k === 'diam') cek(`6.2 ${l}: diam saja harus kalah`, run.phase !== 'usai')
}
buildWorld(alpen)
for (const l of LV) for (const k of [...KB, 'diam'] as const) {
  const run = new Siaran(l), p = pilot63(run, k); let n = 0, sebab = ''; run.on.gagal = x => { sebab = x }; run.bahaya.on.kena = () => { run.hp-- }
  for (; n < 60 * 400 && run.flying; n++) { run.step(DT, p(DT)); if (run.phase === 'jawab' && run.t > 1) run.siapTanya(); if (run.phase === 'tanya') run.bertanya(); if (run.phase === 'menjawab') run.selesai() }
  console.log(`6.3 ${l.padEnd(6)} ${k.padEnd(7)} ${run.phase === 'usai' ? 'tamat' : `gagal (${sebab || run.phase}) di ${run.persen.toFixed(0)}%`} ${run.time.toFixed(0)} d, menara ${run.menara}, hp ${run.hp}/${run.maxHp}, tertolong ${run.tertolong}/${run.mesinMati}`)
  if (run.phase === 'usai') tamat.add('6.3' + l); if (k === 'jago') cek(`6.3 ${l}: paling tidak satu pilot harus tamat`, tamat.has('6.3' + l)); if (k === 'diam') cek(`6.3 ${l}: diam saja harus kalah`, run.phase !== 'usai')
}
buildWorld(kutub)
for (const bantuan of ['togar', 'laras'] as const) for (const l of LV) for (const k of [...KB, 'diam'] as const) {
  const run = new Longhorn(l, bantuan), p = pilot64(run, k); let n = 0, ulang = 0, dekat = 0; const di: number[] = []; run.on.dekat = () => { dekat++ }
  for (; n < 60 * 500 && run.phase !== 'lontar' && ulang < 7; n++) { run.step(DT, p(DT)); if (run.phase === 'jatuh') { ulang++; di.push(Math.round(run.s)); const c = run.checkpoint; run.reset(l, c) } }
  console.log(`6.4 ${bantuan} ${l.padEnd(6)} ${k.padEnd(7)} ${run.phase === 'lontar' ? 'tamat' : 'gagal'} ${run.time.toFixed(0)} d, ulang ${ulang} ${di.join(' ')}, nyaris ${dekat}, isi ${run.isi.toFixed(2)}`)
  if (run.phase === 'lontar') tamat.add('6.4' + bantuan + l); if (k === 'jago') cek(`6.4 ${l}: paling tidak satu pilot harus tamat`, tamat.has('6.4' + bantuan + l)); if (k === 'diam') cek(`6.4 ${l}: diam saja harus kalah`, run.phase !== 'lontar')
}
console.log(buruk ? `${buruk} gagal` : 'semua lolos'); if (buruk) process.exitCode = 1
