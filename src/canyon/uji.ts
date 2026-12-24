// Bagian-bagian uji otomatis, dijalankan paralel oleh tools/uji-ngarai.cjs lewat ?mode=ngarai&uji=bagian
import { LEVELS, type Level } from '../difficulty'
import { heightAt } from '../world'
import { HUMAN, SHARP, slotTest, trial } from './pilot'
import { route } from './route'
import type { Run } from './run'
import { CHALLENGES, type Challenge } from './tune'

/** clear = jarak kamera dari batu, dihitung tiap langkah */
export function suite(run: Run, part: string, clear: () => number) {
  const [name, arg] = part.split(':'), calm = { ...HUMAN, wobble: 0.08 }
  // celah: persen selamat/bersih per celah
  if (name === 'celah') return { rapi: slotTest(run, SHARP), tenang: slotTest(run, calm), goyah: slotTest(run, HUMAN), rataRapi: slotTest(run, { ...SHARP, bank: false }), rataGoyah: slotTest(run, { ...HUMAN, bank: false }) }
  if (name === 'batu') return Object.fromEntries(LEVELS.map(l => [l, { tengah: lane(run, l, 0), sisiBahaya: lane(run, l, 1), sisiAman: lane(run, l, -1), terlihat: seen(run, l) }]))
  // rapi:longsor, goyah:longsor, lalai:dikejar, diam:latihan
  const ch = arg as Challenge, out: Record<string, unknown> = {}
  let low = 99
  for (const l of LEVELS) {
    const burner = ch === 'waktu' && l === 'ace', go = (skill: Parameters<typeof trial>[3], seed = 1, limit = 400) => trial(run, l, CHALLENGES[ch], skill && { ...skill, burner }, seed, name === 'rapi' ? () => { low = Math.min(low, clear()) } : undefined, limit)
    out[l] = name === 'rapi' ? go(SHARP) : name === 'lalai' ? go({ ...SHARP, dodge: false }) : name === 'diam' ? go(null, 1, 60) : [1, 2, 3, 4, 5, 6].map(k => go(name === 'tenang' ? calm : HUMAN, k))
  }
  return name === 'rapi' ? { ...out, kameraBebas: +low.toFixed(1) } : out
}

/** diterbangkan lurus di satu lajur melewati tiap batu runtuh: berapa kali kena */
function lane(run: Run, l: Level, u: number) {
  let hit = 0, n = 0
  run.setup(l, { rocks: true }); const list = run.hazards.map(h => h.s), f = run.f; f.onHurt = f.onCrash = () => {}
  list.forEach((s, j) => { for (const v of [-4, 0, 4]) {
    run.setup(l, { rocks: true }, s - 620); const h = run.hazards[j]; let go = s - 620, bad = 0
    while (route.gap(go, s) > -90 && !bad) {
      go += 118 / 60
      const i = route.idx(go), w = Math.min(1, Math.max(0, (500 - route.gap(go, s)) / 200)) * ((u < 0 ? h.safe : u * h.side * 18) + v)
      f.yaw = route.yaw[i]; f.down = 0; f.pos.set(route.x[i] + Math.cos(f.yaw) * w, 55, route.z[i] - Math.sin(f.yaw) * w)
      run.step(1 / 60, { x: 0, y: 0, burner: false, brake: false, bank: false }); if (f.stats.hits) bad = 1
    }
    hit += bad; n++
  } })
  return `${hit}/${n}`
}
/** detik terpendek dan rata-rata undakan yang runtuh terlihat oleh kamera sebelum batunya melintang di depan jet jelajah */
function seen(run: Run, l: Level) {
  run.setup(l, { rocks: true, slides: true })
  const all = run.hazards.map(h => {
    const k = route.idx(h.s), q = h.side * (route.half[k] + 20), x1 = route.x[k] + Math.cos(route.yaw[k]) * q, z1 = route.z[k] - Math.sin(route.yaw[k]) * q, y1 = heightAt(x1, z1) + 12
    let sec = 0
    for (let a = 0; a < h.lead; a += 0.1) {
      const i = route.idx(h.s - (h.lead - a) * 118 - 43), x = route.x[i], z = route.z[i], e = Math.atan2(-(x1 - x), -(z1 - z)) - route.yaw[i]
      let ok = Math.abs(Math.atan2(Math.sin(e), Math.cos(e))) < 0.75
      for (let j = 1; j < 60 && ok; j++) { const p = j / 60; if (heightAt(x + (x1 - x) * p, z + (z1 - z) * p) > 68 + (y1 - 68) * p) ok = false }
      if (ok) sec += 0.1
    }
    return sec
  })
  return { terpendek: +Math.min(...all).toFixed(1), rata: +(all.reduce((a, b) => a + b) / all.length).toFixed(1) }
}
