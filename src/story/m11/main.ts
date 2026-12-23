// Misi 1.1 Sayap Pinjaman: perakitan dunia, kamera, radio sesuai pemicu naskah, dan HUD. Aturannya di race.ts.
import * as THREE from 'three'
import { level as savedLevel, type Level } from '../../difficulty'
import { onScreen } from '../../enemies'
import { damp, lerp, type Input } from '../../flight'
import { makeFx } from '../../fx'
import { makeUniforms, setMapSize } from '../../glsl'
import { t } from '../../i18n'
import { makeInput } from '../../input'
import { RES, makeJet } from '../../jet'
import { makeSea } from '../../sea'
import { makeSky } from '../../sky'
import { beep, buzz, engine, flyby, hurtSound, listen, startMusic, whoosh } from '../../sound'
import { $, makeStage } from '../../stage'
import { makeTerrain, setQuality } from '../../terrain'
import { buildWorld, heightAt } from '../../world'
import type { MissionHost, MissionStage } from '../missions'
import type { Code } from '../naskah.gen'
import { RUNWAY, STRAIT, academy, cleared, makeLine } from './course'
import { HABITS, makePilot } from './pilot'
import { Race, type Rival } from './race'
import { makeScenery } from './view'

const FOV = 58, TAIL: Record<Rival, string> = { raka: '#e0341f', togar: '#3f93c9', gilang: '#f2c230' }
const NAME: Record<Rival, string> = { raka: 'Raka', togar: 'Togar', gilang: 'Gilang' }

export function load(host: MissionHost): MissionStage | null {
  const { signal, radio } = host, q = new URLSearchParams(location.search), num = (k: string, d: number) => Number(q.get(k) ?? d)
  const camera = new THREE.PerspectiveCamera(FOV, 16 / 9, 3, 20000), stage = makeStage(camera, signal)
  if (!stage) return null
  const { renderer, el } = stage
  setMapSize(12288)
  const world = buildWorld(academy, cleared), uniforms = makeUniforms(world), scene = new THREE.Scene(), line = makeLine()
  makeSky(scene, uniforms); makeSea(scene, uniforms)
  const updateTerrain = makeTerrain(scene, world, uniforms), jet = makeJet(scene, uniforms, 'pipit'), fx = makeFx(scene, uniforms), scenery = makeScenery(scene, uniforms, line)
  const race = new Race(line, savedLevel())
  const rivals = race.rivals.map(r => ({ r, jet: makeJet(scene, uniforms, 'senior', TAIL[r.who]) }))
  jet.group.scale.setScalar(1.9); for (const { jet: j } of rivals) j.group.scale.setScalar(2.05)

  let mode: 'latar' | 'main' = 'latar', paused = false, shake = 0, time = 0, sayT = 0, out = 0, smoke = 0, bolt = 0, tick = 0, hint = 0
  const said = new Set<Code>()
  const input = makeInput(el, $('fire'), $('view'), $('missile'), $('flare'), { roll: () => { if (mode === 'main' && race.phase === 'terbang' && race.f.roll()) whoosh() }, missile: () => {}, flare: () => {}, heading: () => race.f.yaw, urgent: () => false }, signal)

  // --- HUD
  const hud = $('ms-hud'), put = (id: string, text: string) => { const n = $(id); if (n.textContent !== text) n.textContent = text }
  const msg = (text: string, good: boolean, sec = 1.2) => { const m = $('msg'); m.textContent = text; m.className = good ? 'good' : 'bad'; sayT = sec }
  const tags = rivals.map(({ r }) => { const n = document.createElement('span'); n.className = 'ms-tag'; n.textContent = NAME[r.who]; n.style.setProperty('--who', TAIL[r.who]); return n })
  const mark = document.createElement('span'), cut = document.createElement('span'); mark.className = 'ms-mark'; cut.className = 'ms-mark ms-cut'
  $('ms-world').replaceChildren(...tags, mark, cut)
  /** ucapkan sekali saja per percobaan penuh; mengulang dari gerbang tidak mengulang obrolan */
  const say = (codes: Code[], soon = false) => { const fresh = codes.filter(c => !said.has(c)); if (!fresh.length) return; fresh.forEach(c => said.add(c)); radio.say(fresh, soon) }

  const boltOff = () => { bolt = 0.9; shake = Math.max(shake, 0.45); buzz(40); beep(2100, 0.04, 0.04, 700) }
  race.on = {
    lift: () => { if (!race.retries) hint = 5 },
    gate: (n, bonus) => {
      scenery.show(race.next); beep(990, 0.07, 0.035, 1320); buzz(15); msg(t('m11.plus', { t: bonus.toFixed(0) }), true, 0.9); triggers(n)
    },
    miss: (n, cost) => { scenery.show(race.next); beep(300, 0.18, 0.05, 200); buzz([50, 30, 50]); msg(t('m11.miss', { t: cost }), false, 1.4); triggers(n) },
    strait: () => { say(['1.1-15']); beep(1200, 0.12, 0.04, 1800); msg(t('m11.strait'), true, 1.8) },
    cough: () => { msg(t('m11.cough'), false, 1.8); beep(180, 0.3, 0.06, 90); buzz([60, 40, 60]); shake = Math.max(shake, 0.5) },
    scrape: (at, nx, nz) => { fx.scrape(at, new THREE.Vector3(nx, 0, nz), race.f.vel, 20); shake = Math.max(shake, 0.7); hurtSound(); buzz([60, 30, 40]) },
    timeout: () => { beep(330, 0.4, 0.06, 110); buzz([120, 60, 120]); radio.clear(); hud.classList.remove('on'); host.fail(race.next) },
    finish: () => {
      out = 6.5; beep(880, 0.2, 0.05, 1760); buzz([40, 40, 80]); msg(t('m11.finish', { n: race.rank }), race.beatGilang, 3)
      radio.hold = false; say([race.beatGilang ? '1.1-17' : '1.1-18'], true); hud.classList.remove('on')
    },
  }
  function triggers(n: number) {
    if (n === 0) say(['1.1-11']); if (n === 1) say(['1.1-12'])
    if (n === 3) { say(['1.1-13'], true); boltOff() }
    if (n === 4) say(['1.1-14'], true) // pilihan jalan sudah di depan mata
    if (n === 5 && !race.strait) say(['1.1-16'], true)
  }

  // --- satu langkah
  const eul = new THREE.Euler(0, 0, 0, 'YXZ'), camP = new THREE.Vector3(), camQ = new THREE.Quaternion(), off = new THREE.Vector3(), v = new THREE.Vector3()
  let camYaw = 0, camPitch = 0, camRoll = 0, orbit = 0
  function snap() { camYaw = race.f.yaw; camPitch = camRoll = 0; jet.trailReset(); for (const r of rivals) r.jet.trailReset(); pose(0) }
  function pose(dt: number) {
    const f = race.f, g = jet.group, idle = race.phase === 'antre' ? Math.sin(time * 38) * 0.06 : 0
    g.position.copy(f.pos); g.position.y += idle; g.rotation.set(f.pitch, f.yaw - f.turn * 0.12, f.bank + f.spin + idle * 0.05); jet.trailStep(dt); jet.trail.visible = race.phase !== 'antre' && race.phase !== 'lari'
    for (const { r, jet: j } of rivals) { j.group.position.copy(r.pos); j.group.rotation.set(r.pitch, r.yaw, r.bank); j.trailStep(dt); j.trail.visible = r.s > 700; j.u.uBurn.value = r.burn; j.u.uGround.value.y = Math.max(0, heightAt(r.pos.x, r.pos.z)); j.group.visible = r.pos.distanceTo(f.pos) < 5200 }
  }
  function step(dt: number, inp: Input) {
    time += dt; uniforms.uTime.value = time
    if (mode === 'latar') { orbit += dt; pose(dt); fx.step(dt); return }
    const f = race.f, before = rivals.map(o => o.r.s - race.s)
    race.step(dt, inp); pose(dt); radio.hold = race.inStrait; radio.step(dt); fx.step(dt); shake = Math.max(0, shake - dt * 1.9)
    rivals.forEach((o, i) => { const now = o.r.s - race.s; if (now * before[i] < 0 && race.phase === 'terbang' && o.r.pos.distanceTo(f.pos) < 160) flyby() }) // saling menyalip dari dekat
    if (sayT > 0 && (sayT -= dt) <= 0) $('msg').textContent = ''
    if (hint > 0 && race.phase === 'terbang') { hint -= dt; if (hint > 3.6 && sayT <= 0) msg(t('m11.steer'), true, 3.6) }
    if (race.phase === 'terbang' && race.left < 6 && Math.ceil(race.left) !== tick) { tick = Math.ceil(race.left); beep(760, 0.07, 0.05) }
    // mesin tua: berasap saat panas, dan bautnya benar-benar lepas di gerbang 4
    smoke -= dt; if (smoke < 0 && (race.heat > 0.78 || race.cough || race.phase === 'antre')) { smoke = race.cough ? 0.05 : 0.16; fx.damaged(v.set(0, 0, 8.6).applyMatrix4(jet.group.matrixWorld), race.cough > 1.6) }
    if (bolt > 0) { bolt -= dt; if (Math.random() < 0.5) fx.pebble(f.pos.x, f.pos.y, f.pos.z, f.vel.x * 0.5, f.vel.z * 0.5) }
    camYaw += Math.atan2(Math.sin(f.yaw - camYaw), Math.cos(f.yaw - camYaw)) * damp(4.6, dt); camPitch = lerp(camPitch, f.pitch * 0.75, damp(3.5, dt)); camRoll = lerp(camRoll, f.bank * 0.42, damp(3.5, dt))
    if (out > 0) { out -= dt; if (out <= 0 || (out < 3.2 && !radio.busy)) { out = 0; host.win({ time: race.time, rank: race.rank, stars: [true, race.beatGilang, race.strait] }) } }
  }

  function place() {
    const f = race.f
    camera.fov = FOV + f.burn * 7
    if (mode === 'latar') { // apron: kamera rendah berayun pelan di sekitar Pipit, jet senior berjajar di belakangnya
      const a = 0.62 + Math.sin(orbit * 0.12) * 0.3
      camP.set(f.pos.x + Math.cos(a) * 40, RUNWAY.y + 9, f.pos.z + Math.sin(a) * 40); camera.position.copy(camP); camera.lookAt(v.set(f.pos.x + 8, f.pos.y + 5, f.pos.z)); camera.fov = 50
    } else {
      camQ.setFromEuler(eul.set(camPitch - 0.07, camYaw, camRoll))
      camP.copy(f.pos).add(off.set(0, 9, 45 + f.burn * 8).applyQuaternion(camQ)); camP.y = Math.max(camP.y, Math.max(0, heightAt(camP.x, camP.z)) + 8)
      const s = shake * shake * 3 + f.burn * 0.2 + (race.heat > 0.7 ? 0.18 : 0)
      camera.position.copy(camP); camera.quaternion.copy(camQ); camera.position.x += Math.sin(time * 61) * s; camera.position.y += Math.sin(time * 73 + 1) * s
    }
    camera.updateProjectionMatrix(); camera.updateMatrixWorld()
    const fly = mode === 'main' && race.phase === 'terbang'
    jet.reticle.visible = fly; jet.reticle.position.set(0, 0, -700).applyEuler(eul.set(f.pitch - f.sy * 0.2, f.yaw - f.sx * 0.42, 0)).add(f.pos)
  }

  /** tempel elemen HUD ke titik dunia; di luar layar menempel ke tepi */
  function pin(n: HTMLElement, p: THREE.Vector3, edge: boolean) {
    const ok = onScreen(camera, p, v)
    n.hidden = !ok && !edge; if (n.hidden) return
    n.classList.toggle('edge', !ok); const x = ((v.x + 1) * innerWidth) / 2, m = ok ? 0 : 52 // tulisan di tepi jangan terpotong
    n.style.transform = `translate(${Math.min(innerWidth - m, Math.max(m, x))}px,${((1 - v.y) * innerHeight) / 2}px) translate(-50%,-50%)`
  }
  const spot = new THREE.Vector3()
  function draw() {
    const f = race.f, on = mode === 'main' && race.phase === 'terbang'
    jet.u.uBurn.value = race.cough ? 0.05 + 0.4 * Math.random() : f.burn * 0.9; jet.u.uGround.value.y = Math.max(0, heightAt(f.pos.x, f.pos.z)); uniforms.uCam.value.copy(camera.position)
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
    const fire = $('fire'); fire.className = race.cough ? 'cough' : ''; fire.style.setProperty('--heat', `${Math.round((race.cough ? 1 : race.heat) * 100)}%`)
    updateTerrain(camera.position); renderer.render(scene, camera)
  }

  const api: MissionStage = {
    idle() { mode = 'latar'; paused = false; hud.classList.remove('on'); $('msg').textContent = ''; radio.clear(); race.reset(savedLevel()); scenery.show(0); shake = out = 0; snap() },
    start(level, quick) {
      mode = 'main'; paused = false; input.used = false; hint = out = bolt = 0; race.reset(level, quick); scenery.show(0); snap(); radio.clear(); if (!quick) said.clear()
      $('msg').textContent = ''; hud.classList.add('on'); startMusic(); buzz(20); say(['1.1-09', '1.1-10'])
    },
    retry() { mode = 'main'; paused = false; out = 0; race.retry(); scenery.show(race.next); snap(); radio.clear(); $('msg').textContent = ''; hud.classList.add('on') },
    pause(v) { paused = v },
  }

  // ?misi=1.1&sim=detik&pilot=rapi : terbangkan pilot uji lalu bekukan gambar, untuk screenshot. &gerbang=5 = berhenti `sim` detik setelah gerbang itu
  if (q.has('sim')) {
    api.start(savedLevel(), false)
    const pilot = makePilot(race, HABITS[q.get('pilot') ?? 'rapi']), after = num('gerbang', -1); let since = after < 0 ? 0 : -1
    race.on.timeout = () => {}
    for (let i = 0; i < 60 * 300; i++) { step(1 / 60, pilot(1 / 60)); if (since < 0 && race.next >= after && race.phase !== 'antre' && race.phase !== 'lari') since = 0; if (since >= 0 && (since += 1 / 60) >= num('sim', 0)) break }
    if (q.has('mundur')) camYaw += Math.PI // lihat ke belakang
    place(); draw()
    document.body.dataset.ready = JSON.stringify({ phase: race.phase, time: +race.time.toFixed(1), next: race.next, rank: race.rank, s: race.s, tris: renderer.info.render.triangles, calls: renderer.info.render.calls })
    return { idle() {}, start() {}, retry() {}, pause() {} }
  }
  // ?pilot=biasa : pilot uji yang memegang kendali, untuk menguji alur dari awal sampai akhir
  const auto = q.has('pilot') ? makePilot(race, HABITS[q.get('pilot')!] ?? HABITS.biasa) : null, speed = num('cepat', 1)
  api.idle()
  let last = performance.now(), frames = 0, mark0 = last, slow = 0, quality = 2
  requestAnimationFrame(function frame(now) {
    if (signal.aborted) return
    const stop = paused || !$('panel').hidden, dt = stop ? 0 : Math.min(0.05, Math.max(0, now - last) / 1000); last = now
    if (dt) for (let k = 0; k < speed; k++) step(dt, auto && mode === 'main' ? auto(dt) : input)
    place(); draw(); frames++
    listen(camera); engine(race.cough ? 0 : race.f.burn, race.f.turn, 0, 0, stop || mode === 'latar' || race.phase === 'habis')
    if (now - mark0 > 1000) {
      const fps = Math.round((frames * 1000) / (now - mark0)); frames = 0; mark0 = now
      slow = fps < 40 && mode === 'main' && !stop ? slow + 1 : 0
      if (slow >= 3 && quality > 0) { setQuality(--quality); slow = 0 }
      $('fps').textContent = `${fps} fps${quality < 2 ? ` / ${t('hud.lite', { n: 2 - quality })}` : ''}`
      el.dataset.state = JSON.stringify({ mode, phase: race.phase, time: +race.time.toFixed(1), left: +race.left.toFixed(1), next: race.next, s: race.s, speed: Math.round(race.f.speed), y: Math.round(race.f.pos.y), yaw: +race.f.yaw.toFixed(2), heat: +race.heat.toFixed(2), rank: race.rank, tris: renderer.info.render.triangles, calls: renderer.info.render.calls, quality, size: `${RES.x}x${RES.y}` })
    }
    requestAnimationFrame(frame)
  })
  return api
}
