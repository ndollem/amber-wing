// Pilot uji mode cerita, dijalankan di Node lewat tools/uji-misi.mjs: tanpa browser dan tanpa gambar.
import { LEVELS } from '../difficulty'
import { heightAt, buildWorld } from '../world'
import { academy, makeLine } from './m11/course'
import { HABITS, makePilot } from './m11/pilot'
import { Race } from './m11/race'

buildWorld(academy)
const line = makeLine(), pad = (v: unknown, n: number) => String(v).padEnd(n), avg = (a: number[]) => a.reduce((s, x) => s + x, 0) / (a.length || 1)
console.log(`1.1: garis ${line.finish} m, gerbang di ${line.gates.map(g => g.s).join(' ')}`)
for (const level of LEVELS) for (const [name, habit] of Object.entries(HABITS)) {
  const runs = Array.from({ length: name === 'rapi' ? 1 : 6 }, (_, k) => {
    const race = new Race(line, level), pilot = makePilot(race, habit, k + 1); let thin = 1e9, low = 1e9, gap = 0, cough = 0
    race.motor.onCough = () => { cough++ }; race.on.timeout = () => race.retry()
    for (let i = 0; i < 60 * 400 && race.phase !== 'finis' && race.retries < 12; i++) {
      race.step(1 / 60, pilot(1 / 60))
      if (race.phase === 'terbang') { if (race.time > 3) thin = Math.min(thin, race.left); low = Math.min(low, race.f.pos.y - Math.max(0, heightAt(race.f.pos.x, race.f.pos.z))) }
    }
    gap = race.rival('gilang').s - race.s
    return { ok: race.phase === 'finis', time: race.time, rank: race.rank, beat: race.beatGilang, strait: race.strait, missed: race.missed, scrapes: race.scrapes, retries: race.retries, thin, low, gap, cough }
  })
  const n = (f: (r: typeof runs[0]) => number) => avg(runs.map(f)).toFixed(1), c = (f: (r: typeof runs[0]) => boolean) => `${runs.filter(f).length}/${runs.length}`
  console.log(pad(level, 7), pad(name, 8), 'finis', c(r => r.ok), ' waktu', n(r => r.time), ' urutan', n(r => r.rank), ' kalahkan Gilang', c(r => r.beat), ' jarak Gilang', n(r => r.gap), ' selat', c(r => r.strait), ' terlewat', n(r => r.missed), ' senggol', n(r => r.scrapes), ' batuk', n(r => r.cough), ' ulang', n(r => r.retries), ' sisa waktu tertipis', n(r => r.thin), ' terendah', n(r => r.low))
}
