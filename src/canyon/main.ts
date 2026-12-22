// Mode ngarai: prototipe terbang di celah sempit. Tanpa musuh dan misil. Angka rasa ada di tune.ts.
import * as THREE from 'three'
import { damp, lerp, clamp } from '../flight'
import { makeFx } from '../fx'
import { makeUniforms } from '../glsl'
import { makeInput } from '../input'
import { makeJet } from '../jet'
import { makeSea } from '../sea'
import { makeSky } from '../sky'
import { beep, boom, buzz, engine, hurtSound, listen, startMusic, whoosh } from '../sound'
import { $, makeStage, wirePanel } from '../stage'
import { makeTerrain, setQuality } from '../terrain'
import { buildWorld, heightAt } from '../world'
import { CanyonFlight, solid, type Stick } from './flight'
import { makeGates } from './gates'
import { HUMAN, SHARP, lap, makePilot } from './pilot'
import { carve, route } from './route'
import { BRAKE_RADIUS, CAMERA, HIT, LEVELS, type AssistLevel } from './tune'

const KEY = 'amber-wing.ngarai'
const clock = (t: number) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`

export function startCanyon(signal: AbortSignal, leave: () => void) {
  const camera = new THREE.PerspectiveCamera(CAMERA.fov, 16 / 9, 3, 8000), stage = makeStage(camera, signal)
  if (!stage) return
  const { renderer, el } = stage, q = new URLSearchParams(location.search), num = (k: string, d: number) => Number(q.get(k) ?? d)
  const world = buildWorld(carve), uniforms = makeUniforms(world), scene = new THREE.Scene()
  makeSky(scene, uniforms); makeSea(scene, uniforms)
  const updateTerrain = makeTerrain(scene, world, uniforms), jet = makeJet(scene, uniforms), fx = makeFx(scene, uniforms), gates = makeGates(scene, uniforms)
  const f = new CanyonFlight(), panel = wirePanel(signal)
  const slotNear = () => { const d = route.slotS - f.at * route.step; return d > -60 && d < 260 }
  const input = makeInput(el, $('fire'), $('view'), $('missile'), $('flare'), {
    roll: () => { if (playing && f.roll()) whoosh() }, missile: () => {}, flare: () => {}, heading: () => f.yaw,
    urgent: slotNear, // di depan celah, Roll langsung jalan saat ditekan
  }, signal)

  // --- tersimpan di perangkat: tingkat bantuan dan waktu terbaik tiap tingkat
  const saved: { level: AssistLevel; best: Partial<Record<AssistLevel, number>> } = { level: 'kuat', best: {} }
  try { Object.assign(saved, JSON.parse(localStorage.getItem(KEY) ?? '{}')) } catch { /* pakai bawaan */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)) } catch { /* tidak apa-apa */ } }
  const showLevel = () => { f.level = saved.level; $('assist').textContent = `Bantuan: ${saved.level}`; $('best').textContent = saved.best[saved.level] ? `Terbaik ${clock(saved.best[saved.level]!)}` : '' }
  if (!LEVELS.includes(saved.level)) saved.level = 'kuat'
  let mixed = false // bantuan diganti di tengah putaran: waktunya tidak dicatat sebagai rekor
  $('assist').addEventListener('click', () => { saved.level = LEVELS[(LEVELS.indexOf(saved.level) + 1) % LEVELS.length]; mixed = true; save(); showLevel(); say(`Bantuan ${saved.level}`, true, 1.2); beep(700, 0.06) }, { signal })
  $('menu').addEventListener('click', leave, { signal })
  showLevel()

  // --- rem: tombol, klik kanan, atau S
  let brake = false
  const hold = (v: boolean) => () => { brake = v; if (v) input.used = true }
  for (const [type, v] of [['pointerdown', true], ['pointerup', false], ['pointercancel', false]] as const) $('brake').addEventListener(type, e => { if (v) $('brake').setPointerCapture(e.pointerId); hold(v)() }, { signal })
  for (const [type, v] of [['pointerdown', true], ['pointerup', false]] as const) el.addEventListener(type, e => { if (e.pointerType === 'mouse' && e.button === 2) hold(v)() }, { signal })
  for (const [type, v] of [['keydown', true], ['keyup', false]] as const) addEventListener(type, e => { if (e.code === 'KeyS') hold(v)() }, { signal })
  addEventListener('blur', hold(false), { signal })

  const hearts = Array.from({ length: HIT.hp }, () => document.createElement('i')); $('hp').replaceChildren(...hearts)
  let sayT = 0
  function say(text: string, good: boolean, time = 1.1) { const m = $('msg'); m.textContent = text; m.className = good ? 'good' : 'bad'; sayT = time }

  // --- putaran
  let playing = false, shake = 0, time = 0, lapT = 0, next = 1, wrong = 0, hinted = false, warned = false, lapScrapes = 0, lapCrashes = 0, lastS = 0
  const G = gates.list
  function begin() {
    playing = true; f.stats = { scrapes: 0, crashes: 0 }; f.place(0); newLap(); snap(); jet.trailReset()
  }
  function newLap() { lapT = 0; next = 1; lapScrapes = f.stats.scrapes; lapCrashes = f.stats.crashes; lastS = f.at * route.step; mixed = false; gates.show(next) }
  function passGates() {
    const s = f.at * route.step, moved = s - lastS
    // lewat garis kalau letak sebelumnya di belakang dan sekarang di depan (jarak melingkar)
    const rel = (a: number) => ((a - G[next].s + route.len * 1.5) % route.len) - route.len / 2
    if (rel(lastS) < 0 && rel(s) >= 0 && Math.abs(moved) < 200 + route.len * Number(Math.abs(moved) > route.len / 2)) {
      if (next === 0) finish()
      else { next = (next + 1) % G.length; gates.show(next); if (playing) { beep(990, 0.07, 0.035, 1320); buzz(15) } }
    }
    lastS = s
  }
  function finish() {
    if (playing) {
      const sc = f.stats.scrapes - lapScrapes, cr = f.stats.crashes - lapCrashes, best = saved.best[saved.level], record = !mixed && (!best || lapT < best)
      if (record) { saved.best[saved.level] = +lapT.toFixed(2); save(); showLevel() }
      say(`${record ? 'Rekor! ' : 'Putaran '}${clock(lapT)}, senggolan ${sc}, jatuh ${cr}`, true, 5); beep(880, 0.2, 0.05, 1760); buzz([40, 40, 80])
    }
    newLap()
  }
  /** kembali ke gerbang terakhir */
  function respawn() {
    const g = G[(next + G.length - 1) % G.length]
    f.place(g.s + 4); lastS = f.at * route.step; hinted = false; snap(); jet.trailReset(); wrong = 0
  }
  f.onScrape = floor => {
    fx.scrape(f.hitAt, f.hitN, f.vel, 26); shake = Math.max(shake, 0.75); hurtSound(); buzz([70, 30, 50])
    if (floor && solid(f.hitAt.x, f.hitAt.z) === 0 && playing) say('Terlalu rendah!', false, 0.7)
  }
  f.onCrash = () => { fx.kill(f.pos); boom('land', [f.pos.x, f.pos.y, f.pos.z]); shake = 1; buzz([120, 50, 200]); if (playing) say('Jatuh!', false, HIT.respawn) }

  // --- terbang di belakang layar judul
  const demo = makePilot(f, { ...SHARP, burner: false })
  const stick: Stick = { x: 0, y: 0, burner: false, brake: false }

  function step(dt: number, auto?: (dt: number) => Stick) {
    time += dt; uniforms.uTime.value = time
    if (input.used && !playing) { begin(); startMusic(); $('title').classList.add('off'); buzz(20) }
    input.top = input.cockpit = false // hanya ada satu kamera di mode ini
    if (auto || !playing) Object.assign(stick, (auto ?? demo)(dt))
    else { stick.x = input.x; stick.y = input.y; stick.burner = input.burner; stick.brake = brake }
    f.step(dt, stick)
    if (playing) lapT += dt
    if (f.down > HIT.respawn) respawn()
    const g = jet.group
    g.position.copy(f.pos); g.rotation.set(f.pitch, f.yaw - f.turn * 0.14, f.lean); jet.trailStep(dt)
    if (!f.down) passGates()
    const s = f.at * route.step, dir = Math.cos(f.yaw - route.yaw[f.at])
    if (playing && !f.down) {
      const d = route.slotS - s
      if (d > 60 && d < 230 && !hinted) { hinted = true; say('Celah! Tap Roll', true, 1.3); beep(1200, 0.09, 0.05) }
      if (d < 0 || d > 400) hinted = false
      // tikungan yang lebih tajam dari radius belok jelajah: ingatkan rem sekali
      const sharp = Math.abs(route.bend[route.idx(s + 190)]) > 1 / BRAKE_RADIUS
      if (sharp && !warned) { say(`Tajam ${route.bend[route.idx(s + 190)] > 0 ? 'ke kanan' : 'ke kiri'}: Rem`, false, 1.2); beep(520, 0.09, 0.05) }
      warned = sharp || (warned && Math.abs(route.bend[f.at]) > 1 / 300)
      wrong = dir < -0.2 ? wrong + dt : 0
      if (wrong > 1) say('Berbalik arah!', false, 0.5)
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
  const around = (x: number, z: number, r: number) => Math.max(solid(x, z), heightAt(x + r, z), heightAt(x - r, z), heightAt(x, z + r), heightAt(x, z - r))
  function follow(dt: number) {
    if (f.down) { camP.y += dt * 8; return } // menonton dari tempat terakhir
    camYaw = f.yaw + Math.atan2(Math.sin(camYaw - f.yaw), Math.cos(camYaw - f.yaw)) * (1 - damp(CAMERA.follow, dt))
    camPitch = lerp(camPitch, f.pitch * 0.7, damp(5, dt)); camRoll = lerp(camRoll, f.bank * 0.38 + f.spin * 0.12, damp(5, dt))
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
    jet.group.visible = jet.trail.visible = !f.down; jet.reticle.visible = playing && !f.down
    jet.reticle.position.set(0, 0, -170).applyEuler(eul.set(f.pitch - f.sy * 0.1, f.yaw - f.turn * 0.35, 0)).add(f.pos)
  }

  const put = (id: string, text: string) => { const n = $(id); if (n.textContent !== text) n.textContent = text }
  function draw() {
    jet.u.uBurn.value = f.burn * 0.9 + 0.1 * (1 - f.braking); jet.u.uGround.value.y = solid(f.pos.x, f.pos.z); uniforms.uCam.value.copy(camera.position)
    hearts.forEach((h, i) => { h.className = i < f.hp ? 'on' : '' })
    $('fire').className = playing && slotNear() && f.rollReady ? 'now' : f.rollReady ? '' : 'wait'; $('brake').className = `ngarai${stick.brake ? ' on' : ''}`
    put('lap', playing ? clock(lapT) : ''); put('count', playing ? `Gerbang ${(next + G.length - 1) % G.length}/${G.length}  Senggolan ${f.stats.scrapes - lapScrapes}  Jatuh ${f.stats.crashes - lapCrashes}` : '')
    updateTerrain(camera.position); renderer.render(scene, camera)
  }

  f.place(num('s', 0)); lastS = f.at * route.step; snap(); follow(1 / 60); gates.show(1); setQuality(num('q', 2))
  $('load').remove()
  if (q.has('bantuan')) { f.level = q.get('bantuan') as AssistLevel; $('assist').textContent = `Bantuan: ${f.level}` }
  // ?uji=1 : pilot uji terbang satu putaran di tiap tingkat bantuan, hasilnya di data-ready
  if (q.has('uji')) {
    $('title').remove(); f.onScrape = f.onCrash = () => {}
    const out: Record<string, unknown> = {}
    let low = 1e9
    for (const level of LEVELS) {
      f.level = level
      out[level] = { tanpaKendali: lap(f, null), pilot: lap(f, SHARP, 1, () => { follow(1 / 60); if (!f.down) low = Math.min(low, camClear) }), manusia: lap(f, HUMAN, 3, () => { follow(1 / 60); if (!f.down) low = Math.min(low, camClear) }) }
    }
    document.body.dataset.ready = JSON.stringify({ ...out, kameraBebas: +low.toFixed(1) })
    return
  }
  // ?s=jarak&sim=detik : simulasikan lalu bekukan untuk screenshot. pilot=1 pakai pilot uji; sx, sy, ab, rem, roll = kendali tetap
  if (q.has('sim')) {
    $('title').remove(); playing = input.used = true; gates.show(next = (G.findIndex(g => g.s > lastS + 1) + G.length) % G.length); f.stats = { scrapes: 0, crashes: 0 }
    const n = Math.round(num('sim', 0) * 60), rollAt = n - Math.round(num('roll', -1) * 60), pilot = makePilot(f, { ...SHARP, roll: q.has('roll') ? false : true })
    const fixed = (): Stick => ({ x: num('sx', 0), y: num('sy', 0), burner: num('ab', 0) > 0, brake: num('rem', 0) > 0 })
    for (let i = 0; i < n; i++) {
      if (i === rollAt) f.roll()
      step(1 / 60, q.has('pilot') ? pilot : fixed)
      if (q.has('stop') && f.stats.scrapes + f.stats.crashes > 0) { for (let k = 0; k < num('stop', 0) * 60; k++) step(1 / 60, fixed); break }
    }
    place(); draw()
    document.body.dataset.ready = JSON.stringify({ s: Math.round(f.at * route.step), y: +f.pos.y.toFixed(0), speed: +f.speed.toFixed(0), hp: f.hp, ...f.stats, half: +route.half[f.at].toFixed(0), camClear: +camClear.toFixed(1), pull: +pull.toFixed(2) })
    return
  }

  let last = performance.now(), frames = 0, mark = last, slow = 0, quality = 2
  requestAnimationFrame(function frame(now) {
    if (signal.aborted) return
    const dt = panel.hidden ? Math.min(0.05, Math.max(0, now - last) / 1000) : 0; last = now
    if (dt) step(dt)
    place(); draw(); frames++
    listen(camera); engine(f.burn, f.turn, 0, 0, f.down > 0 || !panel.hidden)
    if (now - mark > 1000) {
      const fps = Math.round((frames * 1000) / (now - mark)); frames = 0; mark = now
      slow = fps < 40 && playing ? slow + 1 : 0
      if (slow >= 3 && quality > 0) { setQuality(--quality); slow = 0 }
      $('fps').textContent = `${fps} fps${quality < 2 ? ` / ringan ${2 - quality}` : ''}`
      el.dataset.state = JSON.stringify({ mode: 'ngarai', playing, tris: renderer.info.render.triangles, calls: renderer.info.render.calls, s: Math.round(f.at * route.step), speed: +f.speed.toFixed(0), sx: +f.sx.toFixed(2), burn: +f.burn.toFixed(2), hp: f.hp, level: f.level, lapT: +lapT.toFixed(1), next, ...f.stats })
    }
    requestAnimationFrame(frame)
  })
}
