// Mode ngarai: menu tantangan, gambar, kamera, dan suara. Aturan main ada di run.ts, angka rasa di tune.ts, angka per tingkat di src/difficulty.ts.
import * as THREE from 'three'
import { LEVELS, TUNING, level, setLevel, type Level } from '../difficulty'
import { damp, lerp, clamp } from '../flight'
import { makeFx } from '../fx'
import { makeUniforms } from '../glsl'
import { onLang, t, type Key } from '../i18n'
import { makeInput } from '../input'
import { makeJet } from '../jet'
import { makeSea } from '../sea'
import { makeSky } from '../sky'
import { cincin } from '../tombol'
import { onBack } from '../kembali'
import { tertahan } from '../layar'
import { beep, boom, buzz, engine, guns, hurtSound, listen, startMusic, whoosh } from '../sound'
import { $, makeStage, wirePanel } from '../stage'
import { makeTerrain, setQuality } from '../terrain'
import { buildWorld } from '../world'
import type { Stick } from './flight'
import { makeGates } from './gates'
import { groundAt, solid } from './ground'
import { makeHunter } from './hunter'
import { SHARP, makePilot } from './pilot'
import { carve, route } from './route'
import { kapalPlus } from '../plus'
import { makeRubble } from './rubble'
import { Run } from './run'
import { slabs } from './slots'
import { BRAKE_RADIUS, CAMERA, CHALLENGES, CHALLENGE_LIST, HIT, SLOTS, type Challenge, type Rules } from './tune'
import { suite } from './uji'

const KEY = 'amber-wing.tantangan'
const clock = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`

export function startCanyon(signal: AbortSignal, leave: () => void) {
  const q = new URLSearchParams(location.search), num = (k: string, d: number) => Number(q.get(k) ?? d)
  const camera = new THREE.PerspectiveCamera(CAMERA.fov, 16 / 9, 3, 8000), stage = makeStage(camera, signal)
  if (!stage) return
  const { renderer, el } = stage
  const world = buildWorld(carve), uniforms = makeUniforms(world), scene = new THREE.Scene()
  makeSky(scene, uniforms); makeSea(scene, uniforms)
  const updateTerrain = makeTerrain(scene, world, uniforms), jet = makeJet(scene, uniforms, kapalPlus()), fx = makeFx(scene, uniforms), gates = makeGates(scene, uniforms), rubble = makeRubble(scene, uniforms, fx), hunter = makeHunter(scene, uniforms)
  const run = new Run(), f = run.f, panel = wirePanel(signal)
  /** menu = pilih tantangan (jet terbang sendiri di belakangnya), main, akhir = layar hasil */
  let state: 'menu' | 'main' | 'akhir' = 'menu', challenge: Challenge = 'latihan'
  const tenaga = cincin('fire', 1), input = makeInput(el, $('fire'), $('view'), $('missile'), $('flare'), {
    roll: () => { if (state === 'main' && f.roll()) whoosh() }, missile: () => {}, flare: () => {}, heading: () => f.yaw,
    urgent: () => !!run.chaser && run.chaser.tti < 1, // saat ditembak, Roll langsung jalan begitu tombol ditekan
  }, signal)

  // --- tombol yang ditahan: Rem (tombol, klik kanan, S) dan Miring (tombol, spasi, A)
  const held = { brake: false, bank: false }
  const hold = (key: keyof typeof held, codes: string[]) => {
    const n = $(key)
    n.addEventListener('pointerdown', e => { n.setPointerCapture(e.pointerId); held[key] = true }, { signal })
    for (const type of ['pointerup', 'pointercancel']) n.addEventListener(type, () => { held[key] = false }, { signal })
    addEventListener('keydown', e => { if (codes.includes(e.code)) held[key] = true }, { signal }); addEventListener('keyup', e => { if (codes.includes(e.code)) held[key] = false }, { signal })
    addEventListener('blur', () => { held[key] = false }, { signal })
  }
  hold('brake', ['KeyS']); hold('bank', ['Space', 'KeyA'])
  for (const [type, v] of [['pointerdown', true], ['pointerup', false]] as const) el.addEventListener(type, e => { if (e.pointerType === 'mouse' && e.button === 2) held.brake = v }, { signal })

  const hearts = Array.from({ length: HIT.hp }, () => document.createElement('i')); $('hp').replaceChildren(...hearts)
  let sayT = 0
  function say(text: string, good: boolean, time = 1.1) { if (state !== 'main') return; const m = $('msg'); m.textContent = text; m.className = good ? 'good' : 'bad'; sayT = time }

  // --- rekor per tantangan dan tingkat, tersimpan di perangkat
  const best: Record<string, number> = {}
  try { Object.assign(best, JSON.parse(localStorage.getItem(KEY) ?? '{}')) } catch { /* mulai kosong */ }

  // --- menu
  const button = (click: () => void) => { const b = document.createElement('button'); b.type = 'button'; b.addEventListener('click', () => { beep(700, 0.06); click() }, { signal }); return b }
  const pick = (l: Level) => { setLevel(l); showBoard(); demo() }
  const levelBtns = LEVELS.map(l => button(() => pick(l))), cards = CHALLENGE_LIST.map(ch => button(() => begin(ch)))
  $('levels').replaceChildren(...levelBtns); $('cards').replaceChildren(...cards)
  function showBoard() {
    LEVELS.forEach((l, i) => { levelBtns[i].textContent = t(`level.${l}`); levelBtns[i].setAttribute('aria-pressed', String(l === level())) })
    $('level-d').textContent = t(`level.${level()}.d`)
    CHALLENGE_LIST.forEach((ch, i) => {
      const b = best[`${ch}:${level()}`], part = (tag: string, text: string) => { const n = document.createElement(tag); n.textContent = text; return n }
      cards[i].replaceChildren(part('b', t(`ch.${ch}`)), part('small', t(`ch.${ch}.d` as Key)), part('i', b ? t('menu.best', { t: clock(b) }) : t('menu.none')))
    })
  }
  let result: { won: boolean; record: boolean } | null = null
  function showResult() {
    if (!result) return
    $('result').className = result.won ? 'on' : 'on bad'
    $('result-t').textContent = result.won ? t(result.record ? 'end.record' : 'end.done', { t: clock(run.time) }) : t('end.time')
    const s = t('end.stats', { c: f.stats.scrapes, d: f.stats.crashes })
    $('result-d').textContent = `${t(`ch.${challenge}`)}, ${t(`level.${run.level}`)}. ${result.won ? s : t('end.gates', { a: passed(), b: route.gates.length })}`
  }
  onLang(() => { showBoard(); showResult() }, signal)
  function show(next: typeof state) {
    state = next; document.body.classList.toggle('di-menu', next !== 'main')
    $('board').classList.toggle('on', next === 'menu'); if (next !== 'akhir') { result = null; $('result').className = '' }
    $('msg').textContent = ''; $('clock').textContent = ''; held.brake = held.bank = false
  }
  $('exit').addEventListener('click', leave, { signal }); $('again').addEventListener('click', () => begin(challenge), { signal })
  for (const id of ['menu', 'to-board']) $(id).addEventListener('click', toBoard, { signal })
  signal.addEventListener('abort', () => { for (const h of run.hazards) h.reset(); document.body.classList.remove('di-menu'); $('board').className = $('result').className = '' })

  // --- mulai dan akhir
  let shake = 0, time = 0, wrong = 0, hinted = -1, warned = false, tick = 0
  const passed = () => (run.next + route.gates.length - 1) % route.gates.length
  /** jet terbang sendiri di belakang menu, tanpa bahaya */
  function load(l: Level, rules: Rules, s = 0) {
    run.setup(l, rules, s); listenChaser(); gates.setup(TUNING[l].slot.use); gates.show(run.next); rubble.setup(); hunter.reset(); again()
  }
  function demo() { load(level(), { endless: true }, f.at * route.step) }
  onBack(() => { if (!$('panel').hidden) { $('panel').hidden = true; return true } if (state === 'menu') leave(); else toBoard(); return true }, signal)
  addEventListener('keydown', e => { if (e.code === 'Escape' && !e.repeat && state !== 'menu') toBoard() }, { signal })
  function toBoard() { show('menu'); showBoard(); demo() }
  function begin(ch: Challenge) {
    challenge = ch; (document.activeElement as HTMLElement | null)?.blur(); show('main'); load(level(), CHALLENGES[ch]); startMusic(); buzz(20)
  }
  function again() { hinted = -1; warned = false; wrong = 0; snap(); jet.trailReset() }
  run.on.gate = bonus => { gates.show(run.next); if (state !== 'main') return; beep(990, 0.07, 0.035, 1320); buzz(15); if (bonus) say(t('say.plus', { t: bonus.toFixed(1) }), true, 0.8) }
  run.on.respawn = () => { gates.show(run.next); again() }
  run.on.finish = () => {
    if (state !== 'main') { gates.show(1); return }
    const key = `${challenge}:${run.level}`, record = !best[key] || run.time < best[key]
    if (record) { best[key] = +run.time.toFixed(2); try { localStorage.setItem(KEY, JSON.stringify(best)) } catch { /* tidak apa-apa */ } }
    beep(880, 0.2, 0.05, 1760); buzz([40, 40, 80])
    if (run.rules.endless) { say(t(record ? 'end.record' : 'end.done', { t: clock(run.time) }), true, 4); gates.show(1) }
    else { show('akhir'); result = { won: true, record }; showResult() }
  }
  run.on.timeout = () => { beep(330, 0.4, 0.06, 110); buzz([120, 60, 120]); show('akhir'); result = { won: false, record: false }; showResult() }
  run.on.warn = h => {
    // petunjuk sisi aman di layar hanya di Kadet dan Pilot; Ace membaca debunya sendiri
    boom('land', [route.x[route.idx(h.s)], 150, route.z[route.idx(h.s)]]); shake = Math.max(shake, 0.35); buzz(60)
    if (TUNING[run.level].rocks.hint) { say(t(`say.${h.kind === 'batu' ? 'rocks' : 'slide'}.${h.side > 0 ? 'l' : 'r'}`), false, 1.8); beep(420, 0.12, 0.05); }
  }
  f.onHurt = why => {
    fx.scrape(f.hitAt, f.hitN, f.vel, why === 'tembak' ? 14 : 26); shake = Math.max(shake, 0.75); hurtSound(); buzz([70, 30, 50])
    if (why === 'dasar' && solid(f.hitAt.x, f.hitAt.z) === 0) say(t('say.low'), false, 0.7)
    if (why === 'batu') say(t('say.rock'), false, 0.9)
    if (why === 'tembak') say(t('say.shot'), false, 0.9)
  }
  f.onCrash = why => { fx.kill(f.pos); boom('land', [f.pos.x, f.pos.y, f.pos.z]); shake = 1; buzz([120, 50, 200]); say(t(why === 'celah' ? 'say.wing' : why === 'batu' ? 'say.rock' : 'say.crash'), false, HIT.respawn) }
  /** tanda tembakan: nada naik saat dibidik, nada tinggi saat waktunya Roll. Sengaja tanpa cincin */
  function listenChaser() {
    const h = run.chaser
    if (!h) return
    h.onArrive = () => { say(t('say.chase'), false, 1.6); beep(300, 0.25, 0.05, 520) }
    h.onAim = () => { beep(620, 0.08, 0.05); beep(620, 0.08, 0.05, 620); buzz(30) }
    h.onCue = () => { beep(1240, 0.14, 0.05); buzz(50) }
    h.onFire = () => guns()
  }

  const demoPilot = makePilot(run, SHARP)
  const stick: Stick = { x: 0, y: 0, burner: false, brake: false, bank: false }

  function step(dt: number, auto?: (dt: number) => Stick) {
    time += dt; uniforms.uTime.value = time
    input.top = input.cockpit = false // hanya ada satu kamera di mode ini
    if (auto || state !== 'main') Object.assign(stick, (auto ?? demoPilot)(dt))
    else { stick.x = input.x; stick.y = input.y; stick.burner = input.burner; stick.brake = held.brake; stick.bank = held.bank }
    if (state !== 'akhir') run.step(dt, stick)
    const g = jet.group
    g.position.copy(f.pos); g.rotation.set(f.pitch, f.yaw - f.turn * 0.14, f.lean); jet.trailStep(dt)
    let fell = 0
    rubble.step(dt, run.hazards, (x, y, z) => { if (!fell++) { boom('land', [x, y, z]); shake = Math.max(shake, Math.min(0.5, 70 / (Math.hypot(x - f.pos.x, z - f.pos.z) + 60))) } })
    hunter.step(dt, run.chaser, f)
    const s = f.at * route.step, dir = Math.cos(f.yaw - route.yaw[f.at])
    if (state === 'main' && !f.down) {
      const k = slabs.findIndex(b => { const d = route.gap(s, b.s); return d > 60 && d < f.speed * 2.9 })
      if (k >= 0 && k !== hinted) { hinted = k; say(t('say.slot'), true, 1.5); beep(1200, 0.09, 0.05) }
      // tikungan yang lebih tajam dari radius belok jelajah: ingatkan rem sekali
      const b = route.bend[route.idx(s + 190)], sharp = Math.abs(b) > 1 / BRAKE_RADIUS
      if (sharp && !warned) { say(t(b > 0 ? 'say.right' : 'say.left'), false, 1.2); beep(520, 0.09, 0.05) }
      warned = sharp || (warned && Math.abs(route.bend[f.at]) > 1 / 300)
      wrong = dir < -0.2 ? wrong + dt : 0
      if (wrong > 1) say(t('say.wrong'), false, 0.5)
      if (run.rules.clock && run.left < 5 && Math.ceil(run.left) !== tick) { tick = Math.ceil(run.left); beep(760, 0.07, 0.05) }
    }
    if (sayT > 0 && (sayT -= dt) <= 0) $('msg').textContent = ''
    fx.step(dt); shake = Math.max(0, shake - dt * 2.2)
    if (f.hp === 1 && !f.down) { smoke -= dt; if (smoke < 0) { smoke = 0.07; fx.damaged(f.pos, true) } }
    follow(dt)
  }
  let smoke = 0

  // --- kamera: di belakang jet, melihat ke tikungan, ditarik mendekat kalau ada batu di jalurnya
  const eul = new THREE.Euler(0, 0, 0, 'YXZ'), ideal = new THREE.Vector3(), camP = new THREE.Vector3(), camQ = new THREE.Quaternion(), pivot = new THREE.Vector3(), look = new THREE.Quaternion()
  let camYaw = 0, camPitch = 0, camRoll = 0, lead = 0, pull = 1, camClear = 99
  function snap() { camYaw = f.yaw; camPitch = camRoll = lead = 0; pull = 1 }
  /** batu tertinggi di sekitar kamera, supaya pojok bidang dekat kamera juga bebas */
  const around = (x: number, z: number, r: number) => Math.max(solid(x, z), groundAt(x + r, z), groundAt(x - r, z), groundAt(x, z + r), groundAt(x, z - r))
  function follow(dt: number) {
    if (f.down) { camP.y += dt * 8; return } // menonton dari tempat terakhir
    camYaw = f.yaw + Math.atan2(Math.sin(camYaw - f.yaw), Math.cos(camYaw - f.yaw)) * (1 - damp(CAMERA.follow, dt))
    camPitch = lerp(camPitch, f.pitch * 0.7, damp(5, dt)); camRoll = lerp(camRoll, f.bank * 0.38 + f.tilted * 0.12, damp(5, dt))
    const j = route.idx(f.at * route.step + f.speed * CAMERA.leadTime), ahead = Math.atan2(Math.sin(route.yaw[j] - f.yaw), Math.cos(route.yaw[j] - f.yaw))
    lead = lerp(lead, clamp((Math.abs(ahead) < 1.4 ? ahead * CAMERA.leadRoute : 0) - f.turn * CAMERA.leadTurn, -CAMERA.leadMax, CAMERA.leadMax), damp(3.5, dt))
    // pilih jarak terjauh yang garis pandangnya bebas batu
    pivot.copy(f.pos); pivot.y += 3
    ideal.set(0, CAMERA.up, CAMERA.back + f.burn * CAMERA.burnerBack - f.braking * 4).applyQuaternion(look.setFromEuler(eul.set(camPitch, camYaw, 0))).add(f.pos)
    let free = 0
    for (let k = 1; k <= 12; k++) {
      const t = k / 12, x = lerp(pivot.x, ideal.x, t), y = lerp(pivot.y, ideal.y, t), z = lerp(pivot.z, ideal.z, t)
      if (around(x, z, CAMERA.clear * Math.min(1, 0.4 + t)) > y - 3) break
      free = t
    }
    pull = Math.min(Math.max(0.3, free), lerp(pull, free, damp(2.5, dt)))
    camP.lerpVectors(pivot, ideal, pull); camP.y = Math.max(camP.y, around(camP.x, camP.z, 3) < f.pos.y + 25 ? around(camP.x, camP.z, 3) + 3.5 : 0)
    camClear = camP.y - around(camP.x, camP.z, 2.5)
    camQ.setFromEuler(eul.set(camPitch - 0.09, camYaw + lead, camRoll))
  }
  function place() {
    const s = shake * shake * 2.4 + f.burn * 0.14
    camera.position.copy(camP); camera.quaternion.copy(camQ)
    camera.position.y += Math.sin(time * 73 + 1) * s; camera.rotateZ(Math.sin(time * 57) * s * 0.012); camera.rotateY(Math.sin(time * 49) * s * 0.008)
    camera.fov = CAMERA.fov + f.burn * 9 - f.braking * 4; camera.updateProjectionMatrix()
    jet.group.visible = jet.trail.visible = !f.down; jet.reticle.visible = state === 'main' && !f.down
    jet.reticle.position.set(0, 0, -170).applyEuler(eul.set(f.pitch - f.sy * 0.1, f.yaw - f.turn * 0.35, 0)).add(f.pos)
  }

  const put = (id: string, text: string) => { const n = $(id); if (n.textContent !== text) n.textContent = text }
  function draw() {
    jet.u.uBurn.value = f.burn * 0.9 + 0.1 * (1 - f.braking); tenaga(0, f.burn); jet.u.uGround.value.y = solid(f.pos.x, f.pos.z); uniforms.uCam.value.copy(camera.position)
    hearts.forEach((h, i) => { h.className = i < f.hp ? 'on' : '' })
    const on = state === 'main', d = run.slot, h = run.chaser
    $('fire').className = on && h?.cue && f.rollReady ? 'now' : f.rollReady ? '' : 'wait'; $('brake').className = `ngarai${stick.brake ? ' on' : ''}`
    $('bank').className = `ngarai${stick.bank ? ' on' : on && !f.down && d < f.speed * 1.5 ? ' now' : ''}` // hijau = tahan sekarang
    put('lap', on ? clock(run.time) : ''); put('count', on ? t('hud.count', { a: passed(), b: route.gates.length, c: f.stats.scrapes, d: f.stats.crashes }) : '')
    if (on && run.rules.clock) { put('clock', run.left.toFixed(1)); $('clock').classList.toggle('low', run.left < 5) }
    updateTerrain(camera.position); renderer.render(scene, camera)
    hunter.mirror(renderer, h, f, on && !!h)
  }

  setQuality(num('q', 2))
  if (LEVELS.includes(q.get('tingkat') as Level)) setLevel(q.get('tingkat') as Level)
  $('load').remove()
  // ?uji=bagian : pilot uji terbang tanpa gambar, hasilnya di data-ready. Dijalankan oleh tools/uji-ngarai.cjs
  if (q.has('uji')) { document.body.dataset.ready = JSON.stringify(suite(run, q.get('uji')!, () => { follow(1 / 60); return f.down ? 99 : camClear })); return }
  const ask = q.get('tantangan') as Challenge | null
  // ?s=jarak&sim=detik&tantangan=longsor : simulasikan lalu bekukan untuk screenshot. pilot=1 pakai pilot uji; sx, sy, ab, rem, miring, roll = kendali tetap
  if (q.has('sim')) {
    show('main'); challenge = ask && ask in CHALLENGES ? ask : 'latihan'; load(level(), CHALLENGES[challenge], num('s', 0))
    const n = Math.round(num('sim', 0) * 60), rollAt = n - Math.round(num('roll', -1) * 60), bankAt = n - Math.round(num('miring', -1) * 60), pilot = makePilot(run, { ...SHARP, dodge: !q.has('lalai'), roll: !q.has('roll') })
    const fixed = (): Stick => ({ x: num('sx', 0), y: num('sy', 0), burner: num('ab', 0) > 0, brake: num('rem', 0) > 0, bank: false })
    for (let i = 0; i < n; i++) {
      if (i === rollAt) f.roll()
      step(1 / 60, dt => { const v = q.has('pilot') ? pilot(dt) : fixed(); if (q.has('miring')) v.bank = i >= bankAt; return v })
      if (q.get('stop') === run.chaser?.phase && run.chaser!.t > num('lewat', 0.1)) break // stop=aim&lewat=0.9
    }
    place(); draw()
    document.body.dataset.ready = JSON.stringify({ s: Math.round(f.at * route.step), y: +f.pos.y.toFixed(0), speed: +f.speed.toFixed(0), hp: f.hp, ...f.stats, tilt: +f.tilt.toFixed(2), slot: Math.round(run.slot), chaser: run.chaser?.phase, camClear: +camClear.toFixed(1), pull: +pull.toFixed(2) })
    return
  }
  toBoard(); follow(1 / 60)
  if (ask && ask in CHALLENGES) begin(ask)

  let last = performance.now(), frames = 0, mark = last, slow = 0, quality = 2
  requestAnimationFrame(function frame(now) {
    if (signal.aborted) return
    const dt = panel.hidden && !tertahan() ? Math.min(0.05, Math.max(0, now - last) / 1000) : 0; last = now
    if (dt) step(dt)
    place(); draw(); frames++
    listen(camera); engine(f.burn, f.turn, 0, 0, f.down > 0 || !panel.hidden || state === 'akhir')
    if (now - mark > 1000) {
      const fps = Math.round((frames * 1000) / (now - mark)); frames = 0; mark = now
      slow = fps < 40 && state === 'main' ? slow + 1 : 0
      if (slow >= 3 && quality > 0) { setQuality(--quality); slow = 0 }
      $('fps').textContent = `${fps} fps${quality < 2 ? ` / ${t('hud.lite', { n: 2 - quality })}` : ''}`
      el.dataset.state = JSON.stringify({ mode: 'ngarai', state, challenge, level: run.level, tris: renderer.info.render.triangles, calls: renderer.info.render.calls, s: Math.round(f.at * route.step), speed: +f.speed.toFixed(0), sx: +f.sx.toFixed(2), burn: +f.burn.toFixed(2), tilt: +f.tilt.toFixed(2), rolling: f.rolling, hp: f.hp, time: +run.time.toFixed(1), left: +run.left.toFixed(1), next: run.next, ...f.stats })
    }
    requestAnimationFrame(frame)
  })
}
