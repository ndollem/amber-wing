// Pilot uji mode cerita, dijalankan di Node lewat tools/uji-misi.mjs: tanpa browser dan tanpa gambar.
import * as THREE from 'three'
import { LEVELS } from '../difficulty'
import type { Enemies } from '../enemies'
import type { Fx } from '../fx'
import { makeMissiles } from '../missiles'
import { heightAt, buildWorld } from '../world'
import { academy, makeLine } from './m11/course'
import { HABITS, makePilot } from './m11/pilot'
import { Race } from './m11/race'
import { HABITS as H12, makePilot as pilot12 } from './m12/pilot'
import { Range, coast } from './m12/range'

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

buildWorld(coast)
console.log('1.2: 5 sasaran, 4 misil')
const nothing = () => {}, fx = { trail: nothing, land: nothing, water: nothing, air: nothing } as unknown as Fx
for (const level of LEVELS) for (const [name, habit] of Object.entries(H12)) {
  const runs = Array.from({ length: name === 'rapi' ? 1 : 12 }, (_, k) => {
    const r = new Range(level), jet = new THREE.Object3D(), m = makeMissiles(new THREE.Scene(), fx, { list: [] } as unknown as Enemies, () => new THREE.Group(), () => new THREE.Object3D(), p => r.land(p), false)
    const pilot = pilot12(r, habit, () => { if (m.fire(jet, r.f.speed, r.aim, true, null)) { r.shots++; if (r.shots === 2) hint = r.time + 9 } }, k + 1); let hint = 1e9, low = 1e9
    for (let i = 0; i < 60 * 240 && r.phase === 'terbang'; i++) {
      jet.position.copy(r.f.pos); jet.rotation.set(r.f.pitch, r.f.yaw, 0, 'YXZ'); jet.updateMatrixWorld()
      if (r.time > hint) r.hinted = true
      r.step(1 / 60, pilot(1 / 60), m); m.step(1 / 60); low = Math.min(low, r.f.pos.y)
    }
    return { ok: r.phase === 'selesai', time: r.time, shots: r.shots, clean: r.clean, left: r.left, low }
  })
  const won = runs.filter(r => r.ok)
  console.log(pad(level, 7), pad(name, 8), `selesai ${won.length}/${runs.length}`, ' waktu', avg(won.map(r => r.time)).toFixed(1), ' misil', avg(won.map(r => r.shots)).toFixed(1), ' tanpa meleset', `${won.filter(r => r.clean).length}/${runs.length}`, ' sisa sasaran', avg(runs.map(r => r.left)).toFixed(1), ' terendah', Math.min(...runs.map(r => r.low)).toFixed(0))
}
