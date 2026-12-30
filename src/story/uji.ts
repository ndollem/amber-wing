// Pilot uji mode cerita, dijalankan di Node lewat tools/uji-misi.mjs: tanpa browser dan tanpa gambar.
import * as THREE from 'three'
import { KINDS } from '../bangunan/letak'
import { benturan } from '../bangunan/padat'
import { denah, lapangan } from './m11/bangunan'
import { cleared } from './m11/course'
import { sandy } from './m12/range'
import { bareRock } from './m15/exam'
import { LEVELS as SEMUA } from '../difficulty'
import type { Enemies } from '../enemies'
import type { Fx } from '../fx'
import { makeMissiles } from '../missiles'
import { heightAt, buildWorld } from '../world'
import { ALAP, Flight, PIPIT, clamp } from '../flight'
import { GATE, STRAIT, academy, makeLine, wrap } from './m11/course'
import { HABITS, makePilot } from './m11/pilot'
import { Race } from './m11/race'
import { HABITS as H12, THUMBS as T12, makePilot as pilot12, makeThumb } from './m12/pilot'
import { Range, coast } from './m12/range'
import { Duel } from './m13/duel'
import { BEACONS, Night, makeRocks } from './m14/night'
import { Exam, volcano } from './m15/exam'
import { LINES } from './naskah.gen'
import { spokenIn } from './ucapan'
import { S as S21, capital, locate, towerAt, towers } from './m21/capital'
import { Escape, FROM } from './m21/escape'
import { HABITS as H21, makePilot as pilot21 } from './m21/pilot'
import { Airlift } from './m22/airlift'
import { caldera } from './m22/caldera'
import { HABITS as H22, makePilot as pilot22 } from './m22/pilot'
import { LONG as L23, karst } from './m23/karst'
import { HABITS as H23, makePilot as pilot23 } from './m23/pilot'
import { FROM as F23, Sneak } from './m23/sneak'
import { FROM as F31, Pass, pass } from './m31/pass'
import { HABITS as H31, makePilot as pilot31 } from './m31/pilot'
import { FROM as F32, Tow, fjord } from './m32/fjord'
import { GATES as G33, HABITS as H33, Topan, makePilot as pilot33, sea } from './m33/topan'
import { Badai, FROM as F33, HABITS as HB, makePilot as pilotB } from './m33/badai'
import { pantai } from './m33/pantai'
import { Delta, HABITS as H35, makePilot as pilot35 } from './m35/delta'
import { delta } from './m35/nil'
import { HABITS as H34, Ladang, makePilot as pilot34 } from './m34/ladang'
import { kano } from './m34/kano'
import { HABITS as H32, makePilot as pilot32 } from './m32/pilot'
import { HABITS as H24, makePilot as pilot24 } from './m24/pilot'
import { Hold } from './m24/hold'
import { HABITS as H15, makePilot as pilot15 } from './m15/pilot'
import { HABITS as H14, makePilot as pilot14 } from './m14/pilot'
import { HABITS as H13, makePilot as pilot13 } from './m13/pilot'
import { HABITS as H36, Serbu, makePilot as pilot36 } from './m36/lumbung'
import { ngarai } from './m36/ngarai'
import { PENOPANG } from '../pesawat/fase3/lain3'
import { HABITS as H42, Sergap, makePilot as pilot42 } from './m42/sergap'
import { tepui } from './m42/tepui'
import { Duel as Duel43, HABITS as H43, makePilot as pilot43 } from './m43/duel'
import { garam } from './m43/garam'
import { HABITS as H44, Kawal, makePilot as pilot44 } from './m44/kawal'
import { kapadokia } from './m44/lembah'
import { HABITS as H45, Lari, makePilot as pilot45 } from './m45/lari'
import { gurun } from './m45/gurun'
import { HABITS as H46, Ungsi, makePilot as pilot46 } from './m46/ungsi'
import { andes } from './m46/andes'
import { HABITS as H41, Uji, makePilot as pilot41 } from './m41/damar'
import { islandia } from './m41/es'

// hitung benturan dengan bangunan di semua misi: dicetak di akhir tiap baris lewat console.log yang dibungkus
let knocks = 0; { const step = Flight.prototype.step, say = console.log; Flight.prototype.step = function (dt, inp) { step.call(this, dt, inp); if (this.knocked) knocks++ }; console.log = (...a: unknown[]) => { say(...a, knocks ? ` benturan bangunan ${knocks}` : ''); knocks = 0 } }
declare const process: { argv: string[]; exit(n: number): never }
buildWorld(academy, denah(cleared).bare)
/** --kelas=kadet : satu tingkat saja, supaya ketiganya bisa diuji bersamaan */
const LEVELS = SEMUA.filter(l => !process.argv.some(a => a.startsWith('--kelas=')) || process.argv.includes(`--kelas=${l}`))
const line = makeLine(), pad = (v: unknown, n: number) => String(v).padEnd(n), avg = (a: number[]) => a.reduce((s, x) => s + x, 0) / (a.length || 1)
{ // jet diarahkan lurus ke tiap jenis bangunan dari delapan arah dan beberapa ketinggian: tidak pernah tembus, tidak tersangkut, dan selalu lolos lagi
  const r = denah(cleared); buildWorld(academy, r.bare); let runs = 0, hits = 0, stuck = 0, deep = 0; const kena: string[] = [], macet: string[] = []
  for (const kind of KINDS) { let k = 0; for (const p of r.places[kind].slice(0, 12)) for (let a = 0; a < 8; a++) for (const up of [6, 16, 34, 60]) for (const frame of [PIPIT, ALAP]) {
    const f = new Flight({ ...frame, margin: -900, floor: 4, ceiling: 2000 }), yaw = a * 0.785 + 0.1; f.pos.set(p.x + Math.sin(yaw) * 190, p.y + up, p.z + Math.cos(yaw) * 190); f.yaw = yaw; if (heightAt(f.pos.x, f.pos.z) > p.y + up - 5) continue
    let n = 0; for (let i = 0; i < 60 * 6; i++) { f.pos.y = Math.max(f.pos.y, 1); f.step(1 / 60, { x: 0, y: 0, ax: 0, ay: 0, burner: a % 2 > 0, top: false, cockpit: false }); if (f.knocked) n++; const b = benturan(f.pos.x, f.pos.y, f.pos.z); if (b) deep = Math.max(deep, b.push) }
    runs++; if (n) { hits++; k++ } if (Math.hypot(f.pos.x - p.x, f.pos.z - p.z) < 60 || n > 5) { stuck++; if (macet.length < 4) macet.push(`${kind} arah ${a} tinggi ${up} jarak ${Math.hypot(f.pos.x - p.x, f.pos.z - p.z).toFixed(0)} kena ${n}`) }
  } if (k) kena.push(`${kind} ${k}`) }
  console.log(`${stuck || deep > 4 ? 'GAGAL' : 'OK   '} tabrakan: ${hits} dari ${runs} membentur (${kena.join(', ')}), tersangkut ${stuck}, sisa tembus ${deep.toFixed(1)} m ${macet.join('; ')}`); if (process.argv.includes('--tabrakan')) process.exit(stuck || deep > 4 ? 1 : 0)
}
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

// Stick turun penuh harus benar-benar menurunkan jet: tiap gerbang bisa dicapai sampai dekat tepi bawahnya, dan selat bisa dimasuki dari ketinggian mana pun
const dive = (r: Race, tx: number, tz: number) => r.step(1 / 60, { x: clamp(-wrap(Math.atan2(-(tx - r.f.pos.x), -(tz - r.f.pos.z)) - r.f.yaw) * 2.4, -1, 1), y: 1, ax: 0, ay: 0, burner: false, top: false, cockpit: false })
const place = (r: Race, n: number, x: number, y: number, z: number, yaw: number) => { r.phase = 'terbang'; r.next = n; r.left = 99; r.f.pos.set(x, y, z); r.f.yaw = yaw; r.s = n ? line.gates[n - 1].s : 0 }
const lows = line.gates.map((g, n) => { const r = new Race(line, 'kadet'), i = Math.max(0, Math.round(g.s / 10) - 90); let low = 1e9; place(r, n, line.x[i], 200, line.z[i], line.yaw[i]); r.on.gate = r.on.miss = () => { low = r.f.pos.y }
  for (let k = 0; k < 900 && r.next === n; k++) { const j = Math.min(line.n - 1, Math.round(r.s / 10) + 22); dive(r, line.x[j], line.z[j]) } return low })
console.log(`${lows.every((y, n) => y < line.gates[n].y - GATE.high + 15) ? 'OK   ' : 'GAGAL'} gerbang rendah tercapai (terendah / tepi bawah): ${lows.map((y, n) => `${y.toFixed(0)}/${(line.gates[n].y - GATE.high).toFixed(0)}`).join(' ')}`)
const into = LEVELS.flatMap(l => [115, 230, 330].flatMap(y => [-30, 0, 30].flatMap(dx => [2800, 4150].map(z => { const r = new Race(line, l); let max = 0, deep = 1e9; place(r, 5, z < 3000 ? 8330 : STRAIT.x + dx, z < 3000 ? y : Math.max(y, 230), z, z < 3000 ? line.gates[4].yaw : Math.PI)
  for (let k = 0; k < 2400 && r.next === 5; k++) { const p = r.f.pos; dive(r, p.z < 4900 ? STRAIT.x + dx * (p.z < 3900 ? 4 : 0) : line.gates[5].x, p.z < 3750 ? 3760 : p.z < 4900 ? p.z + 260 : line.gates[5].z); max = Math.max(max, p.y); deep = Math.min(deep, p.y - Math.max(0, heightAt(p.x, p.z))) }
  return { l, y, dx, z, s: r.strait, m: r.missed, ok: r.strait && r.missed === 0, up: max - Math.max(y, z < 3000 ? 0 : 230), deep, sc: r.scrapes } }))))
console.log(`${into.every(r => r.ok && r.up < 8 && r.deep > 0) ? 'OK   ' : 'GAGAL'} selat dari ketinggian 115-330 m: masuk ${into.filter(r => r.ok).length}/${into.length}, terangkat paling banyak ${Math.max(...into.map(r => r.up)).toFixed(0)} m, senggolan ${into.reduce((s, r) => s + r.sc, 0)}, jarak batu ${Math.min(...into.map(r => r.deep)).toFixed(0)} m`)

buildWorld(coast, denah(sandy).bare)
{ // 1.2 tidak punya gerbang; cukup pastikan jet bisa turun di atas pantai dari kamera belakang
  const f = new Flight({ ...PIPIT }); f.pos.set(8300, 118, 7120); f.yaw = -Math.PI / 2; let low = 1e9; for (let k = 0; k < 900; k++) { f.step(1 / 60, { x: 0, y: 1, ax: 0, ay: 0, burner: false, top: false, cockpit: false }); low = Math.min(low, f.pos.y) }
  console.log(`${low < 60 ? 'OK   ' : 'GAGAL'} 1.2 terbang rendah di atas pantai: ${low.toFixed(0)} m`)
}
console.log('1.2: 5 sasaran, 4 misil')
const nothing = () => {}, fx = { trail: nothing, land: nothing, water: nothing, air: nothing } as unknown as Fx
for (const level of LEVELS) for (const [name, habit] of Object.entries(H12)) {
  const runs = Array.from({ length: name === 'rapi' ? 1 : 12 }, (_, k) => {
    const r = new Range(level), jet = new THREE.Object3D(), m = makeMissiles(new THREE.Scene(), fx, { list: [] } as unknown as Enemies, () => new THREE.Group(), () => new THREE.Object3D(), p => r.land(p), false)
    const pilot = pilot12(r, habit, () => { if (m.fire(jet, r.f.speed, r.aim, true, null)) { r.shots++; if (r.shots === 2) hint = r.time + 9 } }, k + 1); let hint = 1e9, low = 1e9
    for (let i = 0; i < 60 * 240 && (r.phase === 'terbang' || r.phase === 'masuk'); i++) {
      jet.position.copy(r.f.pos); jet.rotation.set(r.f.pitch, r.f.yaw, 0, 'YXZ'); jet.updateMatrixWorld()
      if (r.time > hint) r.hinted = true
      r.step(1 / 60, pilot(1 / 60), m); m.step(1 / 60); low = Math.min(low, r.f.pos.y)
    }
    return { ok: r.phase === 'selesai', time: r.time, all: r.clock, grazed: r.grazed, shots: r.shots, clean: r.clean, left: r.left, low }
  })
  const won = runs.filter(r => r.ok)
  console.log(pad(level, 7), pad(name, 8), `selesai ${won.length}/${runs.length}`, ' seluruhnya', avg(won.map(r => r.all)).toFixed(0), ' gerbang rendah terlewat', avg(runs.map(r => r.grazed)).toFixed(1), ' di bawah 90', `${won.filter(r => r.time <= 90).length}`, ' waktu', avg(won.map(r => r.time)).toFixed(1), ' misil', avg(won.map(r => r.shots)).toFixed(1), ' tanpa meleset', `${won.filter(r => r.clean).length}/${runs.length}`, ' sisa sasaran', avg(runs.map(r => r.left)).toFixed(1), ' terendah', Math.min(...runs.map(r => r.low)).toFixed(0))
}

// jempol sungguhan: geser, lepas, lihat, baru tekan Misil. Bidikan harus tetap di sasaran walau jetnya bergerak
for (const level of LEVELS) for (const [name, habit] of Object.entries(T12)) {
  let win = 0, time = 0, miss = 0, lost = 0, turn = 0, all = 0; const N = 12
  for (let k = 1; k <= N; k++) {
    const r = new Range(level), jet = new THREE.Object3D(), m = makeMissiles(new THREE.Scene(), fx, { list: [] } as unknown as Enemies, () => new THREE.Group(), () => new THREE.Object3D(), p => r.land(p), false); r.reset(level, true); r.hinted = false
    const thumb = makeThumb(r, habit, () => { if (!(r.veiled && level === 'kadet') && m.fire(jet, r.f.speed, r.aim, true, null)) r.shots++ }, k)
    for (let i = 0, y = r.f.yaw; i < 60 * 400 && r.phase === 'terbang'; i++, all++) { if (r.shots >= 2 && r.shed) r.hinted = true; r.step(1 / 60, thumb(1 / 60), m); jet.position.copy(r.f.pos); jet.rotation.set(r.f.pitch, r.f.yaw, 0, 'YXZ'); jet.updateMatrixWorld(); m.step(1 / 60); turn += Math.abs(wrap(r.f.yaw - y)); y = r.f.yaw }
    if (r.phase === 'selesai') { win++; time += r.time } miss += r.sloppy; lost += thumb.stat.lepas
  }
  console.log(win >= N * 0.75 ? 'OK   ' : 'GAGAL', '1.2', pad(level, 6), pad(name, 7), `selesai ${win}/${N}`, ' waktu', avg([time / Math.max(1, win)]).toFixed(0), ' meleset', (miss / N).toFixed(1), ' bidikan lepas', (lost / N).toFixed(1), ' putaran per menit', (turn / 6.2832 / (all / 3600)).toFixed(1))
}

buildWorld(academy, denah(cleared).bare)
console.log('1.3: bertahan 120 detik, kena 3 kali = gagal')
for (const level of LEVELS) for (const [name, habit] of Object.entries(H13)) {
  const runs = Array.from({ length: name === 'rapi' || name === 'diam' ? 1 : 20 }, (_, k) => {
    const d = new Duel(level), pilot = pilot13(d, habit, { roll: () => { if (d.f.roll()) d.rolled() }, flare: () => { d.flare() } }, k + 1); let shots = 0, low = 1e9, front = 0, inside = 0, at = 0
    d.on.fire = () => { shots++ }; d.on.lock = () => { at = d.time }
    for (let i = 0; i < 60 * 125 && d.phase === 'terbang'; i++) { d.step(1 / 60, pilot(1 / 60)); low = Math.min(low, d.f.pos.y - Math.max(0, heightAt(d.f.pos.x, d.f.pos.z))); if (d.ahead) front += 1 / 60; for (const s of d.seniors) if (s.pos.y < heightAt(s.pos.x, s.pos.z)) inside++ }
    return { ok: d.phase === 'selesai', time: d.time, hits: d.hits, shots, lock: d.locked, at, flares: d.flares, low, front, inside }
  }), n = (f: (r: typeof runs[0]) => number) => avg(runs.map(f)).toFixed(1), c = (f: (r: typeof runs[0]) => boolean) => `${runs.filter(f).length}/${runs.length}`
  console.log(pad(level, 7), pad(name, 11), 'selesai', c(r => r.ok), ' bertahan', n(r => r.time), ' misil', n(r => r.shots), ' kena', n(r => r.hits), ' tanpa kena', c(r => r.ok && !r.hits), ' mengunci Raka', c(r => r.lock), 'detik ke', avg(runs.filter(r => r.lock).map(r => r.at)).toFixed(0), ' Raka di depan', n(r => r.front), 'detik  terendah', n(r => r.low), ' senior di dalam bukit', n(r => r.inside))
}

{ const rocks = makeRocks()
  console.log(`1.4: ${rocks.length} karang, tanah di mercusuar ${BEACONS.map(b => heightAt(b.x, b.z).toFixed(0)).join(' ')}`)
  // mercusuar palsu tidak boleh berdiri di garis yang benar: pemain yang benar jangan sampai dianggap salah
  const off = BEACONS.slice(5).map(b => Math.min(...BEACONS.slice(1, 5).map((e, i) => { const a = BEACONS[i], ux = e.x - a.x, uz = e.z - a.z, k = clamp(((b.x - a.x) * ux + (b.z - a.z) * uz) / (ux * ux + uz * uz), 0, 1); return Math.hypot(b.x - a.x - ux * k, b.z - a.z - uz * k) })))
  console.log(`${off.every(d => d > 550) ? 'OK   ' : 'GAGAL'} jarak mercusuar palsu dari jalur benar: ${off.map(d => d.toFixed(0)).join(' ')} m`)
  for (const level of LEVELS) for (const [name, habit] of Object.entries(H14)) {
    const runs = Array.from({ length: name === 'rapi' ? 1 : 12 }, (_, k) => {
      const g = new Night(rocks, level), pilot = pilot14(g, habit, k + 1); let ash = 0, scrape = 0, calm = 0, thin = 1e9, all = 0; const why: string[] = []
      g.on.crash = () => { why.push(`${g.why}${g.next}`) }; g.on.scrape = () => { scrape++ }
      for (let i = 0; i < 60 * 600 && g.phase !== 'selesai' && g.retries < 15; i++) { g.step(1 / 60, pilot(1 / 60)); all += 1 / 60; if (g.ash > 0.4) ash += 1 / 60; if (g.calm > 0.5) calm += 1 / 60; if (g.phase === 'terbang') thin = Math.min(thin, g.fuel); if (g.phase === 'jatuh' && g.t > 1) g.retry() }
      return { ok: g.phase === 'selesai', all, time: g.time, wrong: g.wrong, retries: g.retries, ash, scrape, calm, thin, why }
    }), n = (f: (r: typeof runs[0]) => number) => avg(runs.map(f)).toFixed(1), c = (f: (r: typeof runs[0]) => boolean) => `${runs.filter(f).length}/${runs.length}`
    console.log(pad(level, 7), pad(name, 7), 'pulang', c(r => r.ok), ' terbang', n(r => r.time), ' seluruhnya', n(r => r.all), ' salah arah', n(r => r.wrong), ' mengulang', n(r => r.retries), ' senggol', n(r => r.scrape), ' di abu', n(r => r.ash), ' tenang', n(r => r.calm), ' bbm tertipis', n(r => r.thin), ' ', [...new Set(runs.flatMap(r => r.why))].join(' '))
  }
}

buildWorld(volcano, lapangan(bareRock).bare)
console.log('1.5: ujian, pilihan, menuntun, mendarat')
{ // mengulang dari titik mana pun tidak boleh langsung gagal lagi, walaupun pemain belum menyentuh apa-apa
  const bad: string[] = []; for (const level of LEVELS) for (const from of [0, 1, 2, 3]) { const e = new Exam(level); e.raka.pos.set(8420, 49, 6700); e.reset(level, from); for (let i = 0; i < 60 * 8; i++) e.step(1 / 60, { x: 0, y: 0, ax: 0, ay: 0, burner: false, top: false, cockpit: false }); if (e.phase === 'gagal') bad.push(`${level}/${from}:${e.why}`) }
  console.log(`${bad.length ? 'GAGAL' : 'OK   '} mengulang dari tiap titik bertahan 8 detik tanpa disentuh ${bad.join(' ')}`)
}
for (const level of LEVELS) for (const [name, habit] of Object.entries(H15)) {
  const runs = Array.from({ length: name === 'rapi' || name === 'taat' || name === 'lurus' ? 1 : 10 }, (_, k) => {
    const e = new Exam(level), pilot = pilot15(e, habit, k + 1); let fails = 0, all = 0, low = 1e9, bumps = 0, gapSum = 0, gapN = 0, inside = 0; const at: Record<string, number> = {}, why: string[] = [], sc: string[] = []
    e.on = { fail: () => { fails++; why.push(`${e.why}@${e.checkpoint}/${e.way}`) }, dead: () => { at.mati = all }, turn: () => { at.belok = all }, found: () => { at.ketemu = all }, above: () => { at.atas = all }, land: () => { at.turun = all }, hurt: w => { bumps++; sc.push('kena-' + w) }, scratch: w => { sc.push(w) } }
    for (let i = 0; i < 60 * 900 && e.phase !== 'selesai' && fails < 6; i++) { e.step(1 / 60, pilot(1 / 60)); all += 1 / 60; if (e.phase === 'gagal' && e.t > 1) e.reset(level, e.checkpoint); if (e.phase === 'tuntun') { low = Math.min(low, e.raka.pos.y); gapSum += e.gap; gapN++; if (e.raka.pos.y < heightAt(e.raka.pos.x, e.raka.pos.z)) inside++ } }
    return { ok: e.phase === 'selesai', all, fails, scratches: e.scratches, lost: e.wideLost, low, bumps, gap: gapSum / (gapN || 1), at, why, sc, inside }
  }), n = (f: (r: typeof runs[0]) => number) => avg(runs.map(f)).toFixed(1), c = (f: (r: typeof runs[0]) => boolean) => `${runs.filter(f).length}/${runs.length}`
  console.log(pad(level, 7), pad(name, 8), 'pulang', c(r => r.ok), ' lama', n(r => r.all), ' gagal', n(r => r.fails), ' goresan', n(r => r.scratches), ' tanpa goresan', c(r => r.ok && !r.scratches && !r.fails), ' jarak', n(r => r.gap), ' hilang', n(r => r.lost), ' terbentur', n(r => r.bumps), ' di bukit', n(r => r.inside), ' ', Object.entries(runs[0].at).map(([a, b]) => `${a} ${b.toFixed(0)}`).join(' '), ' ', [...new Set(runs.flatMap(r => r.why))].join(' '), [...new Set(runs.flatMap(r => r.sc))].join(' '))
}

{ // baris radio yang juga diucapkan di cutscene 2.1-tengah
  // subtitle dari cutscene yang dipasang: 2.1-11 dan 2.1-12 tetap di radio, 2.1-13 dan 2.1-14 tidak diulang
  const scene = ['Gedung biru. Lantai dua belas.', 'Ibunya di sana!', '"Lang, mau ke mana?!"', '"Sekali ini saja, Ka. Biar Ibu tahu aku di sini."', '"Karam, soal foto itu... maaf, ya!"', '"Lang?" Suara Togar mengecil.', '"Lang, sudah, jangan bercanda. Lang...?"'], line = (c: '2.1-11' | '2.1-12' | '2.1-12d' | '2.1-13' | '2.1-14') => LINES[c][1]
  const ok = !spokenIn(line('2.1-11'), scene) && !spokenIn(line('2.1-12'), scene) && spokenIn(line('2.1-12d'), scene) && spokenIn(line('2.1-13'), scene) && spokenIn(line('2.1-14'), scene) && !spokenIn(line('2.1-13'), scene.slice(0, 4))
  console.log(`${ok ? 'OK   ' : 'GAGAL'} baris radio hanya dilewati kalau kalimatnya ada di cutscene`)
}
buildWorld(capital)
console.log(`2.1: ${towers.filter(Boolean).length} gedung, jalur ${S21.end.toFixed(0)} m`)
{
  const bad: string[] = []; for (const level of LEVELS) for (let from = 0; from < FROM.length; from++) { const e = new Escape(level); e.reset(level, from); for (let i = 0; i < 60 * 4; i++) e.step(1 / 60, { x: 0, y: 0, ax: 0, ay: 0, burner: false, top: false, cockpit: false }); if (e.phase !== 'terbang') bad.push(`${level}/${from}:${e.why}`) }
  console.log(`${bad.length ? 'GAGAL' : 'OK   '} mengulang dari tiap titik bertahan 4 detik tanpa disentuh ${bad.join(' ')}`)
}
{ // Raka, Togar, dan Gilang tidak boleh terlihat menembus semburan, sulur, atau gedung
  const bad = new Map<string, number>()
  for (const level of LEVELS) for (const h of ['rapi', 'ngebut', 'lambat']) {
    const e = new Escape(level), pilot = pilot21(e, H21[h], () => { if (e.f.roll()) e.rolled() })
    for (let i = 0; i < 60 * 300 && e.phase !== 'selesai'; i++) {
      e.step(1 / 60, pilot(1 / 60)); const ph = e.phase as string; if (ph === 'terbungkus' || ph === 'jatuh') { if (e.t > 1) e.reset(level, e.checkpoint); continue }
      for (const m of e.mates) if (!m.still) {
        const q = locate(m.pos.x, m.pos.z), y = m.pos.y, b = towerAt(m.pos.x, m.pos.z)
        if (e.topAt(q.s, q.lat) > y || [...e.cross()].some(c => Math.abs(q.s - c.s) < c.half && q.lat > c.a && q.lat < c.b && y > c.y0 && y < c.y1) || e.vines.some(g => Math.abs(q.s - g.s) < 5 && Math.abs(y - g.y + 5) < 6) || (b && Math.abs(m.pos.x - b.x) < b.w / 2 && Math.abs(m.pos.z - b.z) < b.d / 2 && y < b.h)) { const k = `${level}/${m.who}@${Math.round(q.s / 100) * 100}`; bad.set(k, (bad.get(k) ?? 0) + 1) }
      }
    }
  }
  const out = [...bad].filter(([, n]) => n > 3).map(([k]) => k); console.log(`${out.length ? 'GAGAL' : 'OK   '} kawan tidak menembus rintangan ${out.join(' ')}`)
}
for (const level of LEVELS) for (const [name, habit] of Object.entries(H21)) {
  const runs = Array.from({ length: name === 'biasa' || name === 'goyah' || name === 'ngebut' || name === 'telat' || name === 'lambat' ? 10 : 1 }, (_, k) => {
    const e = new Escape(level); let fails = 0, all = 0, thin = 1e9, shots = 0, high = 0; const why: string[] = [], bumps: string[] = [], pilot = pilot21(e, habit, () => { if (e.f.roll()) e.rolled() }, k + 1)
    e.on = { fail: () => { fails++; why.push(`${e.why}@${Math.round(e.s / 100) * 100}`) }, bump: w => { bumps.push(`${w}@${Math.round(e.s / 100) * 100}`) }, mote: () => { bumps.push('titik') }, vine: () => {}, fire: () => { shots++ } }
    for (let i = 0; i < 60 * 900 && e.phase !== 'selesai' && fails < 8; i++) { e.step(1 / 60, pilot(1 / 60)); all += 1 / 60; if (e.phase === 'terbang' && e.s > S21.fall + 300) { thin = Math.min(thin, e.f.pos.y - e.damar); high = Math.max(high, e.f.pos.y) } if ((e.phase === 'terbungkus' || e.phase === 'jatuh') && e.t > 1.2) e.reset(level, e.checkpoint) }
    return { ok: e.phase === 'selesai', all, fails, missed: e.missed, shots, under: e.under, thin, high, why, bumps, hits: e.hits }
  }), n = (f: (r: typeof runs[0]) => number) => avg(runs.map(f)).toFixed(1), c = (f: (r: typeof runs[0]) => boolean) => `${runs.filter(f).length}/${runs.length}`
  console.log(pad(level, 7), pad(name, 8), 'keluar', c(r => r.ok), ' lama', n(r => r.all), ' gagal', n(r => r.fails), ' cincin', n(r => r.shots), ' terlewat', n(r => r.missed), ' jembatan', c(r => r.under), ' tabrak', n(r => r.hits), ' tertipis', n(r => r.thin), ' ', [...new Set(runs.flatMap(r => r.why))].slice(0, 6).join(' '), '|', [...new Set(runs.flatMap(r => r.bumps))].slice(0, 8).join(' '))
}

buildWorld(caldera)
console.log('2.2: mengawal tiga pesawat angkut menyeberangi kaldera')
for (const level of LEVELS) for (const [name, habit] of Object.entries(H22)) {
  const runs = Array.from({ length: name === 'rapi' || name === 'diam' || name === 'kabur' ? 1 : 8 }, (_, k) => {
    const a = new Airlift(level); let fails = 0, all = 0, shots = 0, near = 0, chased = 0, locked = 0; const why: string[] = [], pilot = pilot22(a, habit, { roll: () => { if (a.f.roll()) a.rolled() }, fire: () => { a.fire() } }, k + 1)
    a.on = { fail: () => { fails++; why.push(`${a.phase}@${a.checkpoint}`) }, fire: () => { shots++ } }
    for (let i = 0; i < 60 * 1200 && a.phase !== 'selesai' && fails < 6; i++) { a.step(1 / 60, pilot(1 / 60)); all += 1 / 60; if (a.tail) chased += 1 / 60; if (a.lock >= 1) locked += 1 / 60; if (a.foes.some(e => e.harm)) near += 1 / 60; if ((a.phase === 'terbungkus' || a.phase === 'habis') && a.t > 1) a.reset(level, true) }
    return { ok: a.phase === 'selesai', all, fails, lost: a.lost, wrap: Math.max(...a.haulers.map(h => h.wrap)), lured: a.lured, downed: a.downed, shots, missed: a.missed, near, chased, locked, why }
  }), n = (f: (r: typeof runs[0]) => number) => avg(runs.map(f)).toFixed(1), c = (f: (r: typeof runs[0]) => boolean) => `${runs.filter(f).length}/${runs.length}`
  console.log(pad(level, 7), pad(name, 7), 'sampai', c(r => r.ok), ' lama', n(r => r.all), ' gagal', n(r => r.fails), ' hilang', n(r => r.lost), ' tiga selamat', c(r => r.ok && !r.lost), ' terkecoh', n(r => r.lured), ' lima sekaligus', c(r => r.lured >= 5), ' jatuh', n(r => r.downed), ' cincin', n(r => r.shots), ' kena', n(r => r.missed), ' dikejar', n(r => r.chased), ' terkunci', n(r => r.locked), ' membahayakan', n(r => r.near), ' ', [...new Set(runs.flatMap(r => r.why))].slice(0, 5).join(' '))
}

buildWorld(karst)
console.log(`2.3: labirin karst, jalur ${L23} m`)
{
  const bad: string[] = []; for (const level of LEVELS) for (let from = 0; from < F23.length; from++) { const e = new Sneak(level); e.reset(level, from); for (let i = 0; i < 60 * 3; i++) e.step(1 / 60, { x: 0, y: 0, ax: 0, ay: 0, burner: false, top: false, cockpit: false }); if (e.phase !== 'terbang') bad.push(`${level}/${from}:${e.phase}`) }
  console.log(`${bad.length ? 'GAGAL' : 'OK   '} mengulang dari tiap titik bertahan 3 detik tanpa disentuh ${bad.join(' ')}`)
}
{ const e = new Sneak('ace'), pilot = pilot23(e, H23.rapi, () => { if (e.f.roll()) e.rolled() }), bad = new Map<number, number>(); for (let i = 0; i < 60 * 300 && e.phase !== 'selesai'; i++) { e.step(1 / 60, pilot(1 / 60)); if (e.phase === 'jatuh' || e.phase === 'ketahuan') { if (e.t > 1) e.reset('ace', e.checkpoint); continue } if (e.phase === 'terbang' && heightAt(e.raka.pos.x, e.raka.pos.z) > e.raka.pos.y - 2) { const k = Math.round(e.s / 100) * 100; bad.set(k, (bad.get(k) ?? 0) + 1) } } const out = [...bad].filter(([, n]) => n > 3); console.log(`${out.length ? 'GAGAL' : 'OK   '} Raka tidak menembus batu ${out.map(([k, n]) => `${k}:${n}`).join(' ')}`) }
for (const level of LEVELS) for (const [name, habit] of Object.entries(H23)) {
  const runs = Array.from({ length: ['biasa', 'telat', 'lambat', 'ngebut', 'jempol', 'kikuk', 'jempolRem', 'kikukRem'].includes(name) ? 8 : 1 }, (_, k) => {
    const e = new Sneak(level); let fails = 0, all = 0; const why: string[] = [], bumps: string[] = [], pilot = pilot23(e, habit, () => { if (e.f.roll()) e.rolled() }, k + 1), w = (x: string) => `${x}@${Math.round(e.s / 100) * 100}${e.dir < 0 ? 'p' : ''}`
    e.on = { caught: () => { fails++; why.push(w('ketahuan')) }, crash: () => { fails++; why.push(w('jatuh')) }, bump: () => { bumps.push(w('batu')) }, rope: () => { bumps.push(w('sulur')) }, spotted: q => { bumps.push(w(q)) } }
    for (let i = 0; i < 60 * 1500 && e.phase !== 'selesai' && fails < 8; i++) { e.step(1 / 60, pilot(1 / 60)); all += 1 / 60; if ((e.phase === 'jatuh' || e.phase === 'ketahuan') && e.t > 1) e.reset(level, e.checkpoint) }
    return { ok: e.phase === 'selesai', all, fails, worst: e.worst, hits: e.hits, missed: e.missed, salute: e.replied.filter(Boolean).length, why, bumps }
  }), n = (f: (r: typeof runs[0]) => number) => avg(runs.map(f)).toFixed(1), c = (f: (r: typeof runs[0]) => boolean) => `${runs.filter(f).length}/${runs.length}`
  console.log(pad(level, 7), pad(name, 7), 'pulang', c(r => r.ok), ' lama', n(r => r.all), ' gagal', n(r => r.fails), ' terlihat', n(r => r.worst), ' senggol', n(r => r.hits), ' kena', n(r => r.missed), ' salam', n(r => r.salute), ' ', [...new Set(runs.flatMap(r => r.why))].slice(0, 6).join(' '), '|', [...new Set(runs.flatMap(r => r.bumps))].slice(0, 9).join(' '))
}

buildWorld(academy, denah(cleared).bare)
console.log('2.4: menahan musuh di atas akademi')
{
  const bad: string[] = []; for (const level of LEVELS) for (const from of [0, 1, 2]) { const e = new Hold(level); e.reset(level, from); for (let i = 0; i < 60 * 8; i++) e.step(1 / 60, { x: 0, y: 0, ax: 0, ay: 0, burner: false, top: false, cockpit: false }); if (e.phase !== 'ABC'[from]) bad.push(`${level}/${from}:${e.phase}`) }
  const e = new Hold('kadet'); e.reset('kadet', 2); for (let i = 0; i < 60 * 230; i++) { e.step(1 / 60, { x: 0, y: 0, ax: 0, ay: 0, burner: false, top: false, cockpit: false }); for (const s of e.ships) if (s.gone && heightAt(s.pos.x, s.pos.z) > -12) bad.push(`kapal kandas ${Math.round(s.pos.x)},${Math.round(s.pos.z)}`) }
  console.log(`${bad.length ? 'GAGAL' : 'OK   '} mengulang dari tiap babak, dan jalur kapal di air dalam ${[...new Set(bad)].slice(0, 5).join(' ')}`)
}
for (const level of LEVELS) for (const [name, habit] of Object.entries(H24)) {
  const runs = Array.from({ length: ['biasa', 'goyah', 'sendiri', 'jempol', 'kikuk'].includes(name) ? 8 : 1 }, (_, k) => {
    const e = new Hold(level); let fails = 0, near = 1e9, covered = 0, both = 0; const why: string[] = [], pilot = pilot24(e, habit, { roll: () => { if (e.f.roll()) e.rolled() }, fire: () => { e.fire() } }, k + 1)
    e.on = { fail: () => { fails++; why.push(`${e.phase === 'terbungkus' ? 'kena' : e.caught ? 'raka' : 'kapal'}@${'ABC'[e.checkpoint]}${e.wave}`) }, covered: () => { covered++ } }
    for (let i = 0; i < 60 * 1800 && e.phase !== 'selesai' && fails < 8; i++) { e.step(1 / 60, pilot(1 / 60)); if (e.stalkers.length && e.foes.some(x => x.big && x.state !== 'jatuh' && x.state !== 'mundur')) both++; if (e.phase === 'C' && e.time > 40) near = Math.min(near, e.f.pos.distanceTo(e.raka.pos)); if ((e.phase === 'terbungkus' || e.phase === 'habis') && e.t > 1) e.reset(level, e.checkpoint) }
    return { ok: e.phase === 'selesai', clock: e.clock, fails, worst: e.worst, hits: e.hits, downed: e.downed, saved: e.saved, covered, replied: e.replied ? 1 : 0, near, both, why }
  }), n = (f: (r: typeof runs[0]) => number) => avg(runs.map(f)).toFixed(1), c = (f: (r: typeof runs[0]) => boolean) => `${runs.filter(f).length}/${runs.length}`
  console.log(pad(level, 7), pad(name, 8), 'selesai', c(r => r.ok), ' lama', n(r => r.clock), ' gagal', n(r => r.fails), ' meter', avg(runs.map(r => r.worst)).toFixed(2), ' kena', n(r => r.hits), ' jatuh', n(r => r.downed), ' tolong', n(r => r.saved), ' ditutup', n(r => r.covered), ' salam', n(r => r.replied), ' dekat', n(r => Math.min(9999, r.near)), ' ', [...new Set(runs.flatMap(r => r.why))].slice(0, 6).join(' '), runs.some(r => r.both) ? 'GAGAL dua tujuan sekaligus' : '')
}

{ // tembakan yang tidak dijawab harus selalu sampai, juga di HP yang gambarnya lambat. Dulu bisa menempel di belakang jet selamanya dan misinya macet
  const bad: string[] = [], still = { x: 0, y: 0, ax: 0, ay: 0, burner: false, top: false, cockpit: false }
  const run = (name: string, make: (l: typeof LEVELS[number]) => { step(dt: number, i: typeof still, real: number): void; phase: string; t: number }, shots: (g: never) => ({ live: boolean; t: number } | null)[], again: (g: never) => void) => { for (const fps of [60, 30, 20]) for (const l of LEVELS) { const g = make(l); let worst = 0, n = 0; for (let w = 0; w < 60; w += 1 / fps) { g.step(1 / fps, { ...still, x: 0.5 * Math.sin(w * 0.7) }, 1 / fps); for (const s of shots(g as never)) if (s?.live) { n++; worst = Math.max(worst, s.t) } if (['jatuh', 'ketahuan', 'terbungkus', 'habis', 'selesai'].includes(g.phase) && g.t > 1) again(g as never) } if (worst > 10.5 || !n) bad.push(`${name}/${l}/${fps}: ${worst.toFixed(1)}`) } }
  buildWorld(academy, denah(cleared).bare); run('1.3', l => new Duel(l) as never, (g: Duel) => g.shots, (g: Duel) => g.reset(g.level))
  run('2.4', l => { const g = new Hold(l); g.reset(l, 1); g.wave = 1; return g as never }, (g: Hold) => [g.shot], (g: Hold) => { g.reset(g.level, 1); g.wave = 1 })
  buildWorld(caldera); run('2.2', l => new Airlift(l) as never, (g: Airlift) => [g.shot], (g: Airlift) => g.reset(g.level))
  buildWorld(karst); run('2.3', l => { const g = new Sneak(l); g.reset(l, 3); return g as never }, (g: Sneak) => [g.shot], (g: Sneak) => g.reset(g.level, 3))
  buildWorld(capital); run('2.1', l => { const g = new Escape(l); g.reset(l, 3); return g as never }, (g: Escape) => [g.shot], (g: Escape) => g.reset(g.level, 3))
  console.log(`${bad.length ? 'GAGAL' : 'OK   '} tembakan selalu sampai di 60, 30, dan 20 gambar per detik ${bad.join(' ')}`)
}

buildWorld(pass, () => true)
console.log('3.1: celah salju, 34 detik menunggu, tiga longsor, satu celah miring')
{ const bad: string[] = []; for (const level of LEVELS) for (let from = 0; from < F31.length; from++) { const e = new Pass(level); e.reset(level, from); for (let i = 0; i < 180; i++) e.step(1 / 60, { x: 0, y: 0, ax: 0, ay: 0, burner: false, top: false, cockpit: false }); if (!e.flying || e.hits) bad.push(`${level}/${from}`) } console.log(bad.length ? 'GAGAL' : 'OK   ', '3.1 mengulang dari tiap titik bertahan 3 detik tanpa disentuh', bad.join(' ')) }
for (const level of LEVELS) for (const [name, habit] of Object.entries(H31)) {
  const runs = Array.from({ length: 8 }, (_, k) => { const e = new Pass(level), p = pilot31(e, habit, k + 1); let fails = 0, all = 0; for (let i = 0; i < 60 * 600 && e.phase !== 'selesai' && fails < 8; i++) { e.step(1 / 60, p(1 / 60)); all += 1 / 60; if ((e.phase === 'jatuh' || e.phase === 'rusak') && e.t > 1.5) { fails++; e.reset(level, e.checkpoint); e.again() } } return { ok: e.phase === 'selesai', fails, all, hits: e.hits, clean: e.clean } }), ok = runs.filter(r => r.ok).length
  console.log(level === 'kadet' && ok < 8 ? 'GAGAL' : '     ', '3.1', pad(level, 6), pad(name, 9), `sampai ${ok}/8`, ' lama', avg(runs.map(r => r.all)).toFixed(0), ' gagal', avg(runs.map(r => r.fails)).toFixed(1), ' senggol', avg(runs.map(r => r.hits)).toFixed(1), ' celah bersih', `${runs.filter(r => r.clean && r.ok).length}/8`)
}

buildWorld(fjord, () => true)
console.log('3.2: fjord malam, bangkai di kabel 44 m, tujuh karang')
{ const bad: string[] = []; for (const level of LEVELS) for (let from = 0; from < F32.length; from++) { const e = new Tow(level); e.reset(level, from); for (let i = 0; i < 180; i++) e.step(1 / 60, { x: 0, y: 0, ax: 0, ay: 0, burner: false, top: false, cockpit: false }); if (!e.flying || e.knocks) bad.push(`${level}/${from}`) } console.log(bad.length ? 'GAGAL' : 'OK   ', '3.2 mengulang dari tiap titik bertahan 3 detik tanpa disentuh', bad.join(' ')) }
for (const level of LEVELS) for (const [name, habit] of Object.entries(H32)) {
  const runs = Array.from({ length: 8 }, (_, k) => { const e = new Tow(level), p = pilot32(e, habit, () => e.swing(), k + 1); let fails = 0, all = 0; for (let i = 0; i < 60 * 600 && e.phase !== 'selesai' && fails < 8; i++) { e.step(1 / 60, p(1 / 60)); all += 1 / 60; if (e.phase === 'putus' && e.t > 1.5) { fails++; e.reset(level, e.checkpoint) } } return { ok: e.phase === 'selesai', fails, all, knocks: e.knocks, taken: e.taken } }), ok = runs.filter(r => r.ok).length
  console.log(level === 'kadet' && ok < 8 ? 'GAGAL' : '     ', '3.2', pad(level, 6), pad(name, 7), `sampai ${ok}/8`, ' lama', avg(runs.map(r => r.all)).toFixed(0), ' gagal', avg(runs.map(r => r.fails)).toFixed(1), ' beban membentur', avg(runs.map(r => r.knocks)).toFixed(1), ' kena', avg(runs.map(r => r.taken)).toFixed(1))
}

buildWorld(pantai, () => true)
console.log('3.3: menembus topan, lima feri dijaga, lalu kereta dikawal')
{ const bad: string[] = []; for (const level of LEVELS) for (let from = 0; from < F33.length; from++) { const e = new Badai(level); e.reset(level, from); for (let i = 0; i < 180; i++) e.step(1 / 60, { x: 0, y: 0, ax: 0, ay: 0, burner: false, top: false, cockpit: false }); if (!e.flying || e.hits > 1) bad.push(`${level}/${from}`) } console.log(bad.length ? 'GAGAL' : 'OK   ', '3.3 mengulang dari tiap titik bertahan 3 detik tanpa disentuh', bad.join(' ')) }
for (const level of LEVELS) for (const [name, habit] of Object.entries(HB)) {
  const runs = Array.from({ length: 8 }, (_, k) => { const e = new Badai(level), p = pilotB(e, habit, { roll: () => { if (e.f.roll()) e.rolled() }, fire: () => e.fire() }, k + 1); let fails = 0, omen = 0, baik = true; e.on.omen = () => { omen = e.time }; e.on.wave = () => { if (e.time - omen < 1.3 || e.time - omen > 1.8) baik = false }; for (let i = 0; i < 60 * 900 && e.phase !== 'selesai' && fails < 6; i++) { e.step(1 / 60, p(1 / 60)); if ((e.phase === 'gagal' || e.phase === 'terbungkus') && e.t > 1.5) { fails++; e.reset(level, e.checkpoint) } } return { ok: e.phase === 'selesai', fails, baik, h: e.harborMax, t: e.trainMax, hits: e.hits } }), ok = runs.filter(r => r.ok).length
  const salah = runs.some(r => !r.baik) || (level === 'kadet' && !['tinggi', 'diam'].includes(name) && ok < 8) || (['tinggi', 'diam'].includes(name) && ok > 0); console.log(salah ? 'GAGAL' : '     ', '3.3', pad(level, 6), pad(name, 7), `tamat ${ok}/8`, ' gagal', avg(runs.map(r => r.fails)).toFixed(1), ' pelabuhan', avg(runs.map(r => r.h)).toFixed(2), ' kereta', avg(runs.map(r => r.t)).toFixed(2), ' kena', avg(runs.map(r => r.hits)).toFixed(1))
}

buildWorld(kano, () => true)
console.log('3.4: enam ladang damar, tiga di antaranya milik pemain')
for (const level of LEVELS) for (const [name, habit] of Object.entries(H34)) {
  const runs = Array.from({ length: 8 }, (_, k) => { const e = new Ladang(level), p = pilot34(e, habit, { elak: () => e.elak(), lepas: () => e.lepas() }, k + 1); let fails = 0, bisik = 0, habis = 0; e.on.meleset = () => bisik++; e.on.out = () => habis++; for (let i = 0; i < 60 * 700 && e.phase !== 'selesai' && fails < 6; i++) { e.step(1 / 60, p(1 / 60)); if (e.phase === 'jatuh' && e.t > 1.5) { fails++; e.reset(level, e.checkpoint) } } for (let i = 0; i < 120; i++) e.step(1 / 60, p(1 / 60)); return { ok: e.phase === 'selesai' && habis === 1, fails, bisik, kena: [0, 1, 4].reduce((n, q) => n + e.ladang[q].kena, 0), utuh: e.dibiarkan.join(''), empat: e.ladang[3].bakar.every(x => x === 0), gosong: [0, 1, 2, 4, 5].every(q => e.ladang[q].utuh || e.ladang[q].bakar.every(x => x > 0)) } }), ok = runs.filter(r => r.ok).length
  const salah = runs.some(r => r.ok && (!r.empat || !r.gosong || (name === 'sengaja' ? r.utuh !== '125' || r.bisik !== 1 : name !== 'diam' && r.utuh !== ''))) || (name !== 'diam' && ok < 8); console.log(salah ? 'GAGAL' : '     ', '3.4', pad(level, 6), pad(name, 8), `tamat ${ok}/8`, ' gagal', avg(runs.map(r => r.fails)).toFixed(1), ' simpul kena', `${avg(runs.map(r => r.kena)).toFixed(1)}/15`, ' dibiarkan', runs[0].utuh || '-')
}

buildWorld(delta, () => true)
console.log('3.5: bendungan dan pompa dijaga tiga kawan')
for (const level of LEVELS) for (const [name, habit] of Object.entries(H35)) {
  const runs = Array.from({ length: 8 }, (_, k) => { const e = new Delta(level), p = pilot35(e, habit, k + 1); let fails = 0, habis = 0; e.on.out = () => habis++; for (let i = 0; i < 60 * 900 && e.phase !== 'selesai' && fails < 6; i++) { e.step(1 / 60, p(1 / 60)); if (e.phase === 'gagal' && e.t > 1.5) { fails++; e.reset(level, e.checkpoint) } } for (let i = 0; i < 120; i++) e.step(1 / 60, p(1 / 60)); return { ok: e.phase === 'selesai' && habis === 1, fails, u: e.parah.hulu, i: e.parah.hilir, tanya: e.tanya } }), ok = runs.filter(r => r.ok).length, pasif = ['diam', 'komandan'].includes(name)
  console.log((pasif ? ok > 0 : ok < 8 || (level === 'kadet' && runs.some(r => r.fails))) || runs.some(r => r.ok && r.tanya !== habit.tanya) ? 'GAGAL' : '     ', '3.5', pad(level, 6), pad(name, 8), `tamat ${ok}/8`, ' gagal', avg(runs.map(r => r.fails)).toFixed(1), ' hulu', avg(runs.map(r => r.u)).toFixed(2), ' hilir', avg(runs.map(r => r.i)).toFixed(2))
}

buildWorld(ngarai, () => true)
console.log('3.6: ngarai, dikejar, lalu tiga penopang')
{ const o = new THREE.Object3D(), a = new THREE.Vector3(), bad: string[] = []; for (const patah of [[], [0], [2], [1, 0]]) { const e = new Serbu('kadet'); e.reset('kadet', 3); e.patahKe = patah; e.goyah = patah.length; for (let i = 0; i < 3; i++) { e.titik(i, a); if (e.geserLampu(i)) continue; const b = e.pose(o).localToWorld(new THREE.Vector3(PENOPANG[i][0], PENOPANG[i][1] + 10, PENOPANG[i][2])); if (a.distanceTo(b) > 3) bad.push(`${patah}/${i}`) } const u = [0, 1, 2].map(i => e.bidang(e.titik(i, a)).u); if (!(u[0] < u[1] && u[1] < u[2])) bad.push(`urutan ${u.map(Math.round)}`) } console.log(bad.length ? 'GAGAL' : 'OK   ', '3.6 penanda dan sasaran tepat di lampu penopangnya', bad.join(' ')) }
for (const level of LEVELS) for (const [name, habit] of Object.entries(H36)) {
  const runs = Array.from({ length: 8 }, (_, k) => { const e = new Serbu(level), p = pilot36(e, habit, { roll: () => { if (e.f.roll()) e.rolled() }, lepas: () => { e.lepas() } }, k + 1); let fails = 0, habis = 0, campur = false, tA = 0; e.on.out = () => habis++; e.on.kejar = () => { tA = e.time }
    for (let i = 0; i < 60 * 900 && fails < 5 && !habis; i++) { e.step(1 / 60, p(1 / 60)); if (e.shot?.live && e.ngarai && e.bahaya) campur = true; if ((e.phase === 'ketahuan' && e.t > 1.5) || (e.phase === 'jatuh' && e.jatuh >= 3 && e.t > 2)) { fails++; e.reset(level, e.checkpoint) } } return { ok: habis === 1, fails, campur, hits: e.hits, serang: e.serang, satu: e.satu, bersih: e.bersih, time: e.time, tA, s: e.s } })
  const ok = runs.filter(r => r.ok).length, mustahil = ['diam', 'tinggi'].includes(name); console.log((mustahil ? ok > 0 : level === 'kadet' ? ok < 8 : !['kikuk', 'tegak'].includes(name) && ok < (level === 'ace' && name === 'jempol' ? 3 : 7)) || runs.some(r => r.campur) || (name === 'tegak' && runs.some(r => r.ok && r.bersih)) ? 'GAGAL' : '     ', '3.6', pad(level, 6), pad(name, 7), `tamat ${ok}/8`, ' gagal', avg(runs.map(r => r.fails)).toFixed(1), ' kena', avg(runs.map(r => r.hits)).toFixed(1), ' serangan', avg(runs.map(r => r.serang)).toFixed(1), ' sekaligus', runs.filter(r => r.satu).length, ' celah bersih', runs.filter(r => r.bersih).length, ' lama', avg(runs.map(r => r.time)).toFixed(0), ' s', Math.round(avg(runs.map(r => r.s))))
}

buildWorld(islandia, () => true)
console.log('4.1: mesin damar di atas sungai lava')
for (const level of LEVELS) for (const [name, habit] of Object.entries(H41)) {
  const runs = Array.from({ length: 8 }, (_, k) => { const e = new Uji(level), p = pilot41(e, habit, k + 1); let fails = 0, habis = 0, latih = 0; const di: string[] = []; e.on.out = () => habis++; e.reset(level, 0, true); e.on.siap = () => { latih = e.t }
    for (let i = 0; i < 60 * 900 && fails < 6 && !habis; i++) { e.step(1 / 60, p(1 / 60)); if (e.phase === 'gagal' && e.t > 1) { fails++; di.push(`${e.babak}${e.kurang ? 'g' : 'k'}`); e.reset(level, e.checkpoint) } } return { ok: habis === 1, fails, di, latih, time: e.time, setia: e.setia, lepas: e.pernahLepas, baca: e.dibaca.filter(Boolean).length, ada: e.lewat.filter(Boolean).length, titik: e.titik } })
  const ok = runs.filter(r => r.ok).length, mustahil = ['lawan', 'pelan', 'tinggi', 'diam'].includes(name); console.log((mustahil ? ok > 0 : !['denyut', 'lepas', 'ketuk'].includes(name) && (level === 'kadet' ? ok < 8 : name !== 'kikuk' && ok < (level === 'ace' && name === 'jempol' ? 3 : 7))) || (name === 'rapi' && runs.some(r => !r.setia)) || (['lepas', 'ketuk'].includes(name) && (level === 'ace' ? ok > 3 : level === 'pilot' && avg(runs.map(r => r.fails)) < 1)) ? 'GAGAL' : '     ', '4.1', pad(level, 6), pad(name, 7), `tamat ${ok}/8`, ' gagal', avg(runs.map(r => r.fails)).toFixed(1), pad(runs[0].di.join(','), 12), ' latihan', avg(runs.map(r => r.latih)).toFixed(0), ' lama', avg(runs.map(r => r.time)).toFixed(0), ' terbaca', `${avg(runs.map(r => r.baca)).toFixed(0)}/${avg(runs.map(r => r.ada)).toFixed(0)}`, ' setia', runs.filter(r => r.setia).length, ' tanpa hilang', runs.filter(r => !r.lepas).length, ' titik', avg(runs.map(r => r.titik)).toFixed(0))
}

buildWorld(tepui, () => true)
console.log('4.2: tepui, penyergapan, dan Cermin')
for (const level of LEVELS) for (const [name, habit] of Object.entries(H42)) {
  const runs = Array.from({ length: 6 }, (_, k) => { const g = new Sergap(level); let fails = 0, habis = 0; const p = pilot42(g, habit, { roll: () => { if (g.f.roll()) g.T.rolled() }, fire: () => { g.T.fire() } }, k + 1), di: string[] = []; g.reset(level); g.pasang({}); g.on.out = () => habis++; const at: Record<string, number> = {}
    for (let i = 0; i < 60 * 900 && fails < 5 && !habis; i++) { g.step(1 / 60, p(1 / 60)); at[g.phase] ??= g.time; if (g.phase === 'gagal' && g.t > 1) { fails++; di.push(`${g.checkpoint}`); g.reset(level, g.checkpoint) } } return { ok: habis === 1, fails, at, time: g.time, kena: g.kena, elak: g.elak, buruk: g.terburuk, hilang: g.hilang, phase: g.phase } })
  const ok = runs.filter(r => r.ok).length, mustahil = ['damai', 'diam', 'tinggi'].includes(name); console.log((mustahil ? ok > 0 : level === 'kadet' ? ok < 6 : !['kikuk', 'goyah', 'tinggi'].includes(name) && ok < 5) ? 'GAGAL' : '     ', '4.2', pad(level, 6), pad(name, 7), `tamat ${ok}/6`, ' gagal', avg(runs.map(r => r.fails)).toFixed(1), ' lama', avg(runs.map(r => r.time)).toFixed(0), ' sergap', (runs[0].at.sergap ?? 0).toFixed(0), ' cermin', (runs[0].at.cermin ?? 0).toFixed(0), ' kena Cermin', avg(runs.map(r => r.kena)).toFixed(1), ' ia mengelak', avg(runs.map(r => r.elak)).toFixed(0), ' balutan terburuk', avg(runs.map(r => r.buruk)).toFixed(2), ' terbungkus', avg(runs.map(r => r.hilang)).toFixed(1), runs[0].ok ? '' : runs[0].phase)
}

buildWorld(garam, () => true)
console.log('4.3: duel dengan Cermin, tidak pernah gagal')
for (const level of LEVELS) for (const [name, habit] of Object.entries(H43)) {
  const g = new Duel43(level), p = pilot43(g, habit, { roll: () => { if (g.f.roll()) g.rolled() }, fire: () => { if (g.tempur) g.T.fire() } }), at: Record<string, string> = {}; let habis = 0; g.pasang({}); g.on.out = () => habis++
  for (let i = 0; i < 60 * 400 && !habis; i++) { g.step(1 / 60, p(1 / 60)); at[g.phase] ??= g.time.toFixed(0) } console.log(!habis || (name === 'rapi' && (!g.gores || !g.dibalas)) || (name !== 'rapi' && g.gores && name !== 'biasa') || (name === 'diam' && g.dibalas) ? 'GAGAL' : '     ', '4.3', pad(level, 6), pad(name, 6), habis ? 'tamat' : g.phase, ' sayapnya kena', g.gores, ' salam', g.dibalas, ' kena', g.kena, JSON.stringify(at))
}

buildWorld(kapadokia, () => true)
console.log('4.4: balon, perisai, dan misil tanpa cincin')
for (const level of LEVELS) for (const [name, habit] of Object.entries(H44)) {
  const runs = Array.from({ length: 8 }, (_, k) => { const g = new Kawal(level), p = pilot44(g, habit, () => { if (g.f.roll()) g.rolled() }, k + 1); let habis = 0, fails = 0; g.on.out = () => habis++; g.reset(level); for (let i = 0; i < 60 * 500 && fails < 5 && !habis; i++) { g.step(1 / 60, p(1 / 60)); if (g.phase === 'gagal' && g.t > 1) { fails++; g.reset(level, g.checkpoint) } } return { ok: habis === 1, fails, time: g.time, senggol: g.senggol, tangkis: g.tangkis, hp: g.leyla.hp, phase: g.phase } })
  const ok = runs.filter(r => r.ok).length, mustahil = ['tahan', 'tinggi', 'diam'].includes(name); console.log((mustahil ? ok > 0 : level === 'kadet' ? ok < 8 : name !== 'kikuk' && ok < 6) || (name === 'rapi' && runs.some(r => r.senggol > 0)) ? 'GAGAL' : '     ', '4.4', pad(level, 6), pad(name, 7), `tamat ${ok}/8`, ' gagal', avg(runs.map(r => r.fails)).toFixed(1), ' lama', avg(runs.map(r => r.time)).toFixed(0), ' senggol', avg(runs.map(r => r.senggol)).toFixed(1), ' tangkis', avg(runs.map(r => r.tangkis)).toFixed(1), ' sisa Leyla', avg(runs.map(r => r.hp)).toFixed(1), runs[0].ok ? '' : runs[0].phase)
}

buildWorld(gurun, () => true)
console.log('4.5: lari dari kawan sendiri')
for (const level of LEVELS) for (const [name, habit] of Object.entries(H45)) {
  const runs = Array.from({ length: 8 }, (_, k) => { const g = new Lari(level), p = pilot45(g, habit, () => { if (g.f.roll()) g.rolled() }, k + 1); let habis = 0, fails = 0, bentur = 0, batu = 99; const di: string[] = []; g.on.out = () => habis++; g.on.bentur = () => bentur++; g.reset(level); for (let i = 0; i < 60 * 600 && fails < 5 && !habis; i++) { g.step(1 / 60, p(1 / 60)); for (const k of g.kejar) if (k.pergi < 9) for (const w of [-9, 0, 9]) batu = Math.min(batu, k.pos.y - heightAt(k.pos.x + Math.cos(k.yaw) * w, k.pos.z - Math.sin(k.yaw) * w)); if (g.phase === 'gagal' && g.t > 1) { fails++; di.push(`${g.checkpoint}${g.alasan[0]}`); g.reset(level, g.checkpoint) } } return { ok: habis === 1, fails, di, time: g.time, kena: g.kena, elak: g.elak, bentur, batu, gores: g.gores, phase: g.phase } })
  const ok = runs.filter(r => r.ok).length, mustahil = ['lurus', 'tanpaRoll', 'burner', 'tinggi', 'diam'].includes(name) || (name === 'lepas' && level !== 'kadet'); console.log((mustahil ? ok > 0 : level === 'kadet' ? ok < 8 : name !== 'kikuk' && ok < 6) || (name === 'rapi' && runs.some(r => r.kena > 0)) || runs.some(r => r.batu < 5) ? 'GAGAL' : '     ', '4.5', pad(level, 6), pad(name, 9), `tamat ${ok}/8`, ' gagal', avg(runs.map(r => r.fails)).toFixed(1), pad(runs[0].di.join(','), 14), ' lama', avg(runs.map(r => r.time)).toFixed(0), ' kena', avg(runs.map(r => r.kena)).toFixed(1), ' elak', avg(runs.map(r => r.elak)).toFixed(0), ' bentur', avg(runs.map(r => r.bentur)).toFixed(1), ' pengejar ke batu', Math.min(...runs.map(r => r.batu)).toFixed(0), runs[0].ok ? '' : runs[0].phase)
}

buildWorld(andes, () => true)
console.log('4.6: mengungsikan lembah')
for (const level of LEVELS) for (const [name, habit] of Object.entries(H46)) {
  const runs = Array.from({ length: 6 }, (_, k) => { const g = new Ungsi(level), p = pilot46(g, habit, k + 1); let habis = 0, fails = 0; const di: string[] = [], jam: number[] = []; g.on.out = () => habis++; g.on.bongkar = () => jam.push(Math.round(g.jam / 60)); g.reset(level); for (let i = 0; i < 60 * 900 && fails < 4 && !habis; i++) { g.step(1 / 60, p(1 / 60)); if (g.phase === 'gagal' && g.t > 1) { fails++; di.push(`${g.checkpoint}`); g.reset(level, g.checkpoint) } } return { ok: habis === 1, fails, di, jam, time: g.time, kena: g.kena, ulang: g.ulangDarat, telat: g.telat, phase: `${g.phase}${g.ke}` } })
  const ok = runs.filter(r => r.ok).length, mustahil = ['tinggi', 'diam'].includes(name); console.log((mustahil ? ok > 0 : level === 'kadet' ? ok < 6 : name !== 'kikuk' && name !== 'santai' && ok < 5) ? 'GAGAL' : '     ', '4.6', pad(level, 6), pad(name, 7), `tamat ${ok}/6`, ' gagal', avg(runs.map(r => r.fails)).toFixed(1), pad(runs[0].di.join(','), 8), ' lama', avg(runs.map(r => r.time)).toFixed(0), ' jam saat sampai', pad(runs[0].jam.join('/'), 12), ' telat', runs.filter(r => r.telat).length, ' mendarat ulang', avg(runs.map(r => r.ulang)).toFixed(1), ' kena', avg(runs.map(r => r.kena)).toFixed(1), runs[0].ok ? '' : runs[0].phase)
}

buildWorld(sea, () => true)
console.log('3.3 tempat uji: Alap Mk II di topan, dengan dan tanpa pelat')
for (const level of LEVELS) for (const [name, habit] of Object.entries(H33)) for (const pelat of [true, false]) {
  const runs = Array.from({ length: 6 }, (_, k) => { const e = new Topan(level, pelat), p = pilot33(e, habit, () => { if (e.f.roll()) e.rolled() }, k + 1); let kilat = 0, duluan = true; e.on.omen = () => { kilat++; if (e.foe) duluan = false }; for (let i = 0; i < 60 * 300 && e.phase !== 'selesai'; i++) e.step(1 / 60, p(1 / 60)); return { ok: e.phase === 'selesai', time: e.time, passed: e.passed, hits: e.hits, kilat: pelat ? kilat === e.tune.shots && duluan : kilat === 0 } })
  const bad = runs.some(q => !q.ok || !q.kilat); console.log(bad ? 'GAGAL' : '     ', '3.3', pad(level, 6), pad(name, 7), pelat ? 'berpelat   ' : 'tanpa pelat', ` waktu ${avg(runs.map(q => q.time)).toFixed(0)}  gerbang ${avg(runs.map(q => q.passed)).toFixed(1)}/${G33.length}  kena ${avg(runs.map(q => q.hits)).toFixed(1)}`)
}
