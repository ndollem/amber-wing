// Seberapa berat tiap misi untuk jempol manusia di HP? Pilot "biasa" tiap misi diberi jeda reaksi, kemudi yang lebih lembut, dan sedikit goyah.
// Hanya mengukur, tidak pernah gagal: node tools/uji-jempol.mjs [misi ...]
import * as THREE from 'three'
import { denah, lapangan } from './m11/bangunan'
import { cleared } from './m11/course'
import { sandy } from './m12/range'
import { bareRock } from './m15/exam'
import type { Enemies } from '../enemies'
import { clamp, type Input } from '../flight'
import type { Fx } from '../fx'
import { makeMissiles } from '../missiles'
import { buildWorld } from '../world'
import { LEVELS, TUNING, type Level } from '../difficulty'
import { academy, makeLine } from './m11/course'
import { HABITS as H11, makePilot as p11 } from './m11/pilot'
import { Race } from './m11/race'
import { HABITS as H12, makePilot as p12 } from './m12/pilot'
import { Range, coast } from './m12/range'
import { Duel } from './m13/duel'
import { HABITS as H13, makePilot as p13 } from './m13/pilot'
import { Night, makeRocks } from './m14/night'
import { HABITS as H14, makePilot as p14 } from './m14/pilot'
import { Exam, volcano } from './m15/exam'
import { HABITS as H15, makePilot as p15 } from './m15/pilot'
import { capital } from './m21/capital'
import { Escape } from './m21/escape'
import { HABITS as H21, makePilot as p21 } from './m21/pilot'
import { caldera } from './m22/caldera'
import { Airlift } from './m22/airlift'
import { HABITS as H22, makePilot as p22 } from './m22/pilot'

interface Thumb { lag: number; gain: number; shake: number }
/** tanpa = pilot apa adanya, sebagai pembanding. Dua yang lain sama dengan jempol dan kikuk di 2.3 dan 2.4 */
const THUMBS: Record<string, Thumb> = { tanpa: { lag: 0, gain: 1, shake: 0 }, jempol: { lag: 0.28, gain: 0.6, shake: 0.12 }, kikuk: { lag: 0.42, gain: 0.55, shake: 0.24 } }
/** kemudi dan tombol sampai terlambat. later() dipakai untuk tombol sekali tekan */
function thumb(h: Thumb, seed: number) {
  let t = 0; const queue: { t: number; i: Input; hold: boolean }[] = [], taps: { t: number; go: () => void }[] = []
  return {
    later: (go: () => void) => { if (!h.lag) go(); else if (!taps.length || taps[taps.length - 1].t < t + h.lag - 0.25) taps.push({ t: t + h.lag, go }) }, // satu tekanan, bukan rentetan
    pass(dt: number, i: Input, hold = false) {
      t += dt; while (taps.length && taps[0].t <= t) taps.shift()!.go()
      if (!h.lag) return { i, hold }
      queue.push({ t, i, hold }); while (queue.length > 1 && queue[1].t <= t - h.lag) queue.shift()
      const q = queue[0], w = (k: number) => h.shake * Math.sin(t * k + seed) * Math.sin(t * k * 0.37 + seed * 2.3)
      // bidikan kamera atas: mata mengikuti sasaran terus-menerus dan mendahuluinya, jadi yang terlambat hanya tekanan tombolnya; ujung jarinya bergetar sedikit
      return { i: { ...q.i, ax: i.ax + w(5.3) * 0.12, ay: i.ay + w(4.1) * 0.12, x: clamp(q.i.x * h.gain + w(2.1), -1, 1), y: clamp(q.i.y * h.gain + w(1.7), -1, 1) }, hold: q.hold }
    },
  }
}
const only: string[] = (globalThis as unknown as { process: { argv: string[] } }).process.argv.slice(2)
// mencoba usul tanpa mengubah permainan: atur=kadet.city.gap:34,kadet.city.rest:5.5
for (const x of (only.find(x => x.startsWith('atur='))?.slice(5) ?? '').split(',').filter(Boolean)) { const [path, v] = x.split(':'), [l, m, k] = path.split('.'); (TUNING as unknown as Record<string, Record<string, Record<string, number>>>)[l][m][k] = Number(v) }
const names = only.filter(x => !x.includes('=')), tier = only.find(x => x.startsWith('tingkat='))?.slice(8)
type Result = { ok: boolean; fails: number; note?: string }
const RUNS = 12, DT = 1 / 60
function table(name: string, play: (l: Level, h: Thumb, seed: number) => Result) {
  if (names.length && !names.includes(name)) return
  for (const l of LEVELS) if (!tier || l === tier) console.log(name, l.padEnd(6), Object.entries(THUMBS).map(([k, h]) => { const r = Array.from({ length: RUNS }, (_, i) => play(l, h, i + 1)), n = new Map<string, number>(); for (const x of r) if (x.note) for (const w of x.note.split(' ')) n.set(w, (n.get(w) ?? 0) + 1); const why = [...n].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([a, b]) => `${a}x${b}`).join(' '); return `${k} ${String(r.filter(x => x.ok).length).padStart(2)}/${RUNS} gagal ${(r.reduce((s, x) => s + x.fails, 0) / RUNS).toFixed(1)} ${why}`.padEnd(44) }).join('| '))
}
buildWorld(academy, denah(cleared).bare); const line = makeLine()
table('1.1', (l, h, k) => { const g = new Race(line, l), p = p11(g, H11.biasa, k), m = thumb(h, k); g.on.timeout = () => g.retry(); for (let i = 0; i < 60 * 500 && g.phase !== 'finis' && g.retries < 8; i++) g.step(DT, m.pass(DT, p(DT)).i); return { ok: g.phase === 'finis', fails: g.retries } })
const rocks = makeRocks()
table('1.3', (l, h, k) => { let fails = 0; for (; fails < 5; fails++) { const g = new Duel(l), m = thumb(h, k + fails), p = p13(g, H13.biasa, { roll: () => m.later(() => { if (g.f.roll()) g.rolled() }), flare: () => m.later(() => { g.flare() }) }, k + fails * 31); for (let i = 0; i < 60 * 125 && g.phase === 'terbang'; i++) g.step(DT, m.pass(DT, p(DT)).i); if (g.phase === 'selesai') return { ok: true, fails } } return { ok: false, fails } })
table('1.4', (l, h, k) => { const g = new Night(rocks, l), p = p14(g, H14.biasa, k), m = thumb(h, k), why: string[] = []; g.on.crash = () => { why.push(g.why) }; for (let i = 0; i < 60 * 700 && g.phase !== 'selesai' && g.retries < 8; i++) { g.step(DT, m.pass(DT, p(DT)).i); if (g.phase === 'jatuh' && g.t > 1) g.retry() } return { ok: g.phase === 'selesai', fails: g.retries, note: why.join(' ') } })
buildWorld(coast, denah(sandy).bare); const none = () => {}, fx = { trail: none, land: none, water: none, air: none } as unknown as Fx
table('1.2', (l, h, k) => { let fails = 0; for (; fails < 5; fails++) { const g = new Range(l), jet = new THREE.Object3D(), ms = makeMissiles(new THREE.Scene(), fx, { list: [] } as unknown as Enemies, () => new THREE.Group(), () => new THREE.Object3D(), q => g.land(q), false), m = thumb(h, k + fails); let hint = 1e9
  const p = p12(g, H12.biasa, () => m.later(() => { if (ms.fire(jet, g.f.speed, g.aim, true, null)) { g.shots++; if (g.shots === 2) hint = g.time + 9 } }), k + fails * 31)
  for (let i = 0; i < 60 * 240 && (g.phase === 'terbang' || g.phase === 'masuk'); i++) { jet.position.copy(g.f.pos); jet.rotation.set(g.f.pitch, g.f.yaw, 0, 'YXZ'); jet.updateMatrixWorld(); if (g.time > hint) g.hinted = true; g.step(DT, m.pass(DT, p(DT)).i, ms); ms.step(DT) } if (g.phase === 'selesai') return { ok: true, fails } } return { ok: false, fails } })
buildWorld(volcano, lapangan(bareRock).bare)
table('1.5', (l, h, k) => { const g = new Exam(l), p = p15(g, H15.biasa, k), m = thumb(h, k), why: string[] = []; let fails = 0; g.on = { fail: () => { fails++; why.push(`${g.why}@${g.checkpoint}`) } }; for (let i = 0; i < 60 * 1200 && g.phase !== 'selesai' && fails < 8; i++) { const q = p(DT), o = m.pass(DT, q, g.hold); g.hold = o.hold; g.step(DT, o.i); if (g.phase === 'gagal' && g.t > 1) g.reset(l, g.checkpoint) } return { ok: g.phase === 'selesai', fails, note: why.join(' ') } })
buildWorld(capital); const JAUH = Number(only.find(x => x.startsWith('jauh='))?.slice(5) ?? 160)
table('2.1', (l, h, k) => { const g = new Escape(l), m = thumb(h, k), p = p21(g, { ...H21.biasa, ahead: h.lag ? JAUH : 95 }, () => m.later(() => { if (g.f.roll()) g.rolled() }), k), why: string[] = []; let fails = 0; g.on = { fail: () => { fails++; why.push(`${g.why}@${g.checkpoint}`) } }; for (let i = 0; i < 60 * 1500 && g.phase !== 'selesai' && fails < 8; i++) { const o = m.pass(DT, p(DT)).i; g.step(DT, o); if ((g.phase === 'terbungkus' || g.phase === 'jatuh') && g.t > 1.2) g.reset(l, g.checkpoint) } return { ok: g.phase === 'selesai', fails, note: why.join(' ') } })
buildWorld(caldera)
table('2.2', (l, h, k) => { const g = new Airlift(l), m = thumb(h, k), p = p22(g, H22.biasa, { roll: () => m.later(() => { if (g.f.roll()) g.rolled() }), fire: () => m.later(() => { g.fire() }) }, k), why: string[] = []; let fails = 0; g.on = { fail: () => { fails++; why.push(`${g.phase}@${g.checkpoint}`) } }; for (let i = 0; i < 60 * 1200 && g.phase !== 'selesai' && fails < 8; i++) { g.step(DT, m.pass(DT, p(DT)).i); if ((g.phase === 'habis' || g.phase === 'terbungkus') && g.t > 1) g.reset(l, true) } return { ok: g.phase === 'selesai', fails, note: why.join(' ') } })
