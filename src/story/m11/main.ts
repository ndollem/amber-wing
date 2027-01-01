// Misi 1.1 Sayap Pinjaman: radio sesuai pemicu naskah, lawan, penunjuk jalan, dan HUD. Aturannya di race.ts, perlengkapan bersama di ../rig.ts.
import { searah } from '../searah'
import * as THREE from 'three'
import { level as savedLevel, type Level } from '../../difficulty'
import type { Input } from '../../flight'
import { t, type Key } from '../../i18n'
import { makeJet } from '../../jet'
import { EKOR } from '../../pesawat/bentuk'
import { beep, buzz, flyby, hurtSound, startMusic } from '../../sound'
import { $ } from '../../stage'
import { heightAt } from '../../world'
import type { MissionHost, MissionStage } from '../missions'
import { makeRig, put } from '../rig'
import { denah } from './bangunan'
import { RUNWAY, STRAIT, academy, cleared, makeLine } from './course'
import { HABITS, makePilot } from './pilot'
import { Race, type Rival } from './race'
import { makeScenery } from './view'

const TAIL: Record<Rival, string> = EKOR
const NAME: Record<Rival, string> = { raka: 'Raka', togar: 'Togar', gilang: 'Gilang' }

export function load(host: MissionHost): MissionStage | null {
  const { radio } = host, q = new URLSearchParams(location.search), num = (k: string, d: number) => Number(q.get(k) ?? d)
  let mode: 'latar' | 'main' = 'latar', out = 0, bolt = 0, tick = 0, hint = 0
  // race dibuat sesudah dunia, karena garis balap mengikuti tanah
  const rig = makeRig(host, { shape: academy, bare: cleared, plan: denah(cleared), flight: () => race.f, canRoll: () => mode === 'main' && race.phase === 'terbang' })
  if (!rig) return null
  const { scene, uniforms, jet, fx, input, msg, say } = rig, line = makeLine(), scenery = makeScenery(scene, uniforms, line), race = new Race(line, savedLevel())
  const rivals = race.rivals.map(r => ({ r, jet: makeJet(scene, uniforms, 'senior', TAIL[r.who]) }))
  for (const { jet: j } of rivals) j.group.scale.setScalar(2.05)

  // --- HUD
  const hud = $('ms-hud')
  const tags = rivals.map(({ r }) => { const n = document.createElement('span'); n.className = 'ms-tag'; n.textContent = NAME[r.who]; n.style.setProperty('--who', TAIL[r.who]); return n })
  const mark = document.createElement('span'), cut = document.createElement('span'); mark.className = 'ms-mark'; cut.className = 'ms-mark ms-cut'
  $('ms-world').replaceChildren(...tags, mark, cut)
  const boltOff = () => { bolt = 0.9; rig.shake = Math.max(rig.shake, 0.45); buzz(40); beep(2100, 0.04, 0.04, 700) }
  race.motor.onCough = rig.cough
  race.on = {
    lift: () => { if (!race.retries) hint = 1 },
    gate: (n, bonus) => {
      scenery.show(race.next); beep(990, 0.07, 0.035, 1320); buzz(15); msg(t('m11.plus', { t: bonus.toFixed(0) }), true, 0.9); triggers(n)
    },
    miss: (n, cost) => { scenery.show(race.next); beep(300, 0.18, 0.05, 200); buzz([50, 30, 50]); msg(t('m11.miss', { t: cost }), false, 1.4); triggers(n) },
    strait: () => { say(['1.1-15']); beep(1200, 0.12, 0.04, 1800); msg(t('m11.strait'), true, 1.8) },
    scrape: (at, nx, nz) => { fx.scrape(at, new THREE.Vector3(nx, 0, nz), race.f.vel, 20); rig.shake = Math.max(rig.shake, 0.7); hurtSound(); buzz([60, 30, 40]) },
    timeout: () => { beep(330, 0.4, 0.06, 110); buzz([120, 60, 120]); radio.clear(); hud.classList.remove('on'); host.fail(race.next) },
    finish: () => {
      host.scene.warm('1.1-tutup', true); out = 6.5; beep(880, 0.2, 0.05, 1760); buzz([40, 40, 80]); msg(t('m11.finish', { n: race.rank }), race.beatGilang, 3)
      radio.hold = false; say([race.beatGilang ? '1.1-17' : '1.1-18'], true); hud.classList.remove('on')
    },
  }
  function triggers(n: number) {
    if (n === 0) say(['1.1-11']); if (n === 1) say(['1.1-12'])
    if (n === 3) { say(['1.1-13'], true); boltOff(); if (hint === 0.5) hint = 3 }
    if (n === 4) say(['1.1-14'], true) // pilihan jalan sudah di depan mata
    if (n === 5 && !race.strait) say(['1.1-16'], true)
  }

  /** Pelajaran pertama, satu per satu, dan tiap petunjuk hilang begitu dilakukan: 1 = geser jari, 2 = ke penanda kuning, 3 = tahan Roll (bersamaan dengan saran Sekar) */
  const finger = document.createElement('i'), mouse = matchMedia('(hover: hover) and (pointer: fine)').matches; finger.className = 'ms-finger'; finger.hidden = true; $('ms-world').append(finger); let held = 0, wait = 0
  function coach(dt: number, inp: Input) {
    if (hint < 1) return
    const tell = (key: Key) => { if ((wait -= dt) <= 0) { wait = 2.5; msg(t(key), true, 2.7) } }, next = (n: number) => { hint = n; held = wait = 0 }; held += (hint === 1 && Math.hypot(inp.x, inp.y) > 0.3) || (hint === 3 && inp.burner) ? dt : 0
    finger.hidden = hint !== 1 || mouse
    if (hint === 1) { tell(mouse ? 'm11.steerMouse' : 'm11.steer'); if (held > 0.7 || race.next > 0) next(2) }
    else if (hint === 2) { held += dt; tell('m11.toMark'); if (held > 4 || race.next > 0) next(0.5) }
    else if (hint === 3) { tell(mouse ? 'm11.boostMouse' : 'm11.boost'); $('fire').classList.add('now'); if (held > 0.8 || race.next > 4) next(0) }
  }
  // --- satu langkah
  function snap() { rig!.snap(); for (const r of rivals) r.jet.trailReset(); pose(0) }
  function pose(dt: number) {
    const f = race.f, wait = race.phase === 'antre'
    rig!.pose(dt, wait ? 1 : 0); jet.trail.visible = !wait && race.phase !== 'lari'
    for (const { r, jet: j } of rivals) { j.group.position.copy(r.pos); j.group.rotation.set(r.pitch, r.yaw, 0); searah(j.group, dt, true); j.group.rotation.z += r.goyang; j.trailStep(dt); j.trail.visible = r.s > 700; j.u.uBurn.value = r.burn; j.u.uGround.value.y = Math.max(0, heightAt(r.pos.x, r.pos.z)); j.group.visible = r.pos.distanceTo(f.pos) < 5200 }
  }
  function step(dt: number, inp: Input) {
    if (mode === 'latar') { rig!.orbit(dt, RUNWAY.y); pose(dt); fx.step(dt); return }
    const f = race.f, before = rivals.map(o => o.r.s - race.s)
    race.step(dt, inp); pose(dt); radio.hold = race.inStrait; rig!.tick(dt); rig!.exhaust(dt, race.motor, race.phase === 'antre')
    rivals.forEach((o, i) => { const now = o.r.s - race.s; if (now * before[i] < 0 && race.phase === 'terbang' && o.r.pos.distanceTo(f.pos) < 160) flyby() }) // saling menyalip dari dekat
    if (race.phase === 'terbang') coach(dt, inp)
    if (race.phase === 'terbang' && race.left < 6 && Math.ceil(race.left) !== tick) { tick = Math.ceil(race.left); beep(760, 0.07, 0.05) }
    if (bolt > 0) { bolt -= dt; if (Math.random() < 0.5) fx.pebble(f.pos.x, f.pos.y, f.pos.z, f.vel.x * 0.5, f.vel.z * 0.5) } // bautnya benar-benar lepas
    if (out > 0) { out -= dt; if (out <= 0 || (out < 3.2 && !radio.busy)) { out = 0; host.win({ time: race.time, rank: race.rank, stars: [true, race.beatGilang, race.strait] }) } }
  }
  const spot = new THREE.Vector3()
  function draw() {
    const f = race.f, on = mode === 'main' && race.phase === 'terbang', { pin } = rig!
    if (mode === 'main') { rig!.chase(race.motor.heat > 0.7 ? 0.18 : 0); rig!.reticle(on) }
    if (on) {
      put('ms-clock', race.left.toFixed(1)); $('ms-clock').classList.toggle('low', race.left < 6)
      put('ms-rank', t('m11.rank', { n: race.rank })); put('ms-gate', t(race.next < 8 ? 'm11.gate' : 'm11.toFinish', { a: Math.min(8, race.next + 1) }))
      rivals.forEach(({ r }, i) => { const d = r.pos.distanceTo(f.pos); if (d > 1500 || d < 14 || r.s < 900) tags[i].hidden = true; else pin(tags[i], spot.copy(r.pos).setY(r.pos.y + 15), false) })
      // penunjuk: gerbang berikutnya. Di ruas selat ada dua: jalan biasa (kuning) dan selat (toska)
      const g = line.gates[race.next], split = race.next === 5 && f.pos.z < STRAIT.to + 100
      if (!g) { const i = Math.round(line.finish / 10); spot.set(line.x[i], 30, line.z[i]) }
      else if (split) { const i = Math.min(Math.round(g.s / 10), Math.round((race.s + 800) / 10)); spot.set(line.x[i], line.y[i], line.z[i]) }
      else spot.set(g.x, g.y, g.z)
      mark.hidden = split && race.inStrait
      if (!mark.hidden) { const d = g && !split ? race.gateLeft : spot.distanceTo(f.pos); mark.textContent = split ? t('m11.normal') : `${g ? race.next + 1 : t('m11.line')}  ${Math.round(d / 10) * 10} m`; pin(mark, spot, true); if (d < 170) mark.hidden = true }
      const enter = split && f.pos.z < STRAIT.from - 60
      if (enter) { cut.textContent = t('m11.cut'); pin(cut, spot.set(STRAIT.x, 90, STRAIT.from - 100), true) } else cut.hidden = true
    } else { mark.hidden = cut.hidden = true; for (const n of tags) n.hidden = true }
    if (mode !== 'main' || race.phase !== 'terbang') finger.hidden = true
    rig!.draw(race.motor); if (hint === 3 && !race.motor.cough) $('fire').classList.add('now')
  }

  const api: MissionStage = {
    idle() { mode = 'latar'; rig.paused = false; hud.classList.remove('on'); rig.clear(); race.reset(savedLevel()); scenery.show(0); out = 0; snap(); rig.orbit(0, RUNWAY.y) },
    start(level: Level, quick) {
      mode = 'main'; rig.paused = false; input.used = false; hint = out = bolt = 0; race.reset(level, quick); scenery.show(0); snap(); rig.clear(); if (!quick) rig.forget()
      hud.classList.add('on'); startMusic(); buzz(20); say(['1.1-09', '1.1-10'])
    },
    retry() { mode = 'main'; rig.paused = false; out = 0; race.retry(); scenery.show(race.next); snap(); rig.clear(); hud.classList.add('on') },
    pause(v) { rig.paused = v },
  }

  // ?misi=1.1&sim=detik&pilot=rapi : terbangkan pilot uji lalu bekukan gambar, untuk screenshot. &gerbang=5 = berhenti `sim` detik setelah gerbang itu
  if (q.has('sim')) {
    api.start(savedLevel(), false)
    const pilot = makePilot(race, HABITS[q.get('pilot') ?? 'rapi']), after = num('gerbang', -1); let since = after < 0 ? 0 : -1
    race.on.timeout = () => {}
    for (let i = 0; i < 60 * 300; i++) { rig.time = uniforms.uTime.value += 1 / 60; step(1 / 60, pilot(1 / 60)); if (since < 0 && race.next >= after && race.phase !== 'antre' && race.phase !== 'lari') since = 0; if (since >= 0 && (since += 1 / 60) >= num('sim', 0)) break }
    if (q.has('mundur')) rig.turnBack() // lihat ke belakang
    draw()
    document.body.dataset.ready = JSON.stringify({ phase: race.phase, time: +race.time.toFixed(1), next: race.next, rank: race.rank, s: race.s, tris: rig.renderer.info.render.triangles, calls: rig.renderer.info.render.calls })
    return { idle() {}, start() {}, retry() {}, pause() {} }
  }
  // ?pilot=biasa : pilot uji yang memegang kendali, untuk menguji alur dari awal sampai akhir
  const auto = q.has('pilot') ? makePilot(race, HABITS[q.get('pilot')!] ?? HABITS.biasa) : null
  api.idle()
  rig.run({
    speed: num('cepat', 1), step: dt => step(dt, auto && mode === 'main' ? auto(dt) : input), frame: draw, playing: () => mode === 'main', quiet: () => mode === 'latar' || race.phase === 'habis', burn: () => (race.motor.cough ? 0 : race.f.burn),
    state: () => ({ misi: '1.1', mode, phase: race.phase, time: +race.time.toFixed(1), left: +race.left.toFixed(1), next: race.next, s: race.s, speed: Math.round(race.f.speed), y: Math.round(race.f.pos.y), yaw: +race.f.yaw.toFixed(2), heat: +race.motor.heat.toFixed(2), rank: race.rank }),
  })
  return api
}
