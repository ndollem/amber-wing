// Perakitan: dunia, jet, misil, kamera, input, dan loop.
import * as THREE from 'three'
import { LAYOUT, makeCockpit, type Dash } from './cockpit'
import { VIEW_LOW, makeEnemies } from './enemies'
import { Flight, damp, lerp } from './flight'
import { makeFx } from './fx'
import { makeUniforms } from './glsl'
import { lastPlane, makeHangar } from './hangar'
import { makeInput } from './input'
import { RES, makeJet } from './jet'
import { AMMO, castGround, makeMissiles } from './missiles'
import { planeById } from './planes'
import { makeProps } from './props'
import { makeSea } from './sea'
import { makeSky } from './sky'
import { TRACKS, applyPrefs, beep, buzz, engine, listen, nextTrack, prefs, songTime, startMusic, whoosh } from './sound'
import { FLARES, HP, makeThreats } from './threats'
import { makeTerrain, setQuality } from './terrain'
import { buildWorld, heightAt } from './world'

const $ = (id: string) => document.getElementById(id)!
const FOV = 56, TOP_HEIGHT = 250, SWITCH_TIME = 0.75, AIR_RANGE = 1500

function start() {
  let renderer: THREE.WebGLRenderer
  try { renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' }) }
  catch { $('load').textContent = 'Perangkat ini tidak mendukung WebGL 2.'; return }
  const el = renderer.domElement
  document.body.prepend(el)

  const world = buildWorld(), uniforms = makeUniforms(world), scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(FOV, 16 / 9, 4, 20000)
  makeSky(scene, uniforms); makeSea(scene, uniforms)
  const updateTerrain = makeTerrain(scene, world, uniforms), updateProps = makeProps(scene, world.places, uniforms), jet = makeJet(scene, uniforms, lastPlane())
  const flight = new Flight(), input = makeInput(el, $('fire'), $('view'), $('missile'), $('flare'), {
    roll: () => { if (!threats.down && flight.roll()) { whoosh(); threats.rolled() } },
    missile: shoot, flare: () => threats.flare(), heading: () => flight.yaw, urgent: () => threats.urgent,
  })
  const fx = makeFx(scene, uniforms)
  let shake = 0
  const boom = (p: THREE.Vector3) => { shake = Math.max(shake, Math.min(1, 220 / (p.distanceTo(flight.pos) + 60))) }
  const enemies = makeEnemies(scene, uniforms, fx, boom)
  const missiles = makeMissiles(scene, fx, enemies, jet.buildMissile, jet.buildMark, boom)
  const cockpit = makeCockpit($('cockpit') as HTMLCanvasElement)
  let sayT = 0
  const threats = makeThreats(scene, uniforms, fx, enemies, flight, jet.buildMissile, {
    say: (text, good) => { const m = $('msg'); m.textContent = text; m.className = good ? 'good' : 'bad'; sayT = 1.1 },
    shake: s => { shake = Math.max(shake, s) },
  })
  // hangar: pesawat ditetapkan di sini sebelum masuk ke permainan. Ganti pesawat di tengah jalan = penerbangan baru
  const hangar = makeHangar(renderer, uniforms, world.places, (plane, fresh) => {
    input.off = false; input.used = true
    if (fresh) { jet.setPlane(plane); if (playing) threats.restart() }
  })
  const openHangar = () => { panel.hidden = true; input.off = true; document.getElementById('title')?.remove(); hangar.show() }
  $('title').addEventListener('click', openHangar); $('to-hangar').addEventListener('click', openHangar); $('title').focus({ preventScroll: true })
  // panel suara; permainan berhenti selama panel terbuka
  const panel = $('panel'), slide = (id: string) => $(id) as HTMLInputElement
  const showPrefs = () => {
    $('music-on').textContent = `Musik: ${prefs.musicOn ? 'nyala' : 'mati'}`; $('sfx-on').textContent = `Efek: ${prefs.sfxOn ? 'nyala' : 'mati'}`
    slide('music-vol').value = String(prefs.music * 100); slide('sfx-vol').value = String(prefs.sfx * 100); $('track').textContent = TRACKS[prefs.track][1]
  }
  const change = (f: () => void) => () => { f(); applyPrefs(); showPrefs() }
  $('sound').addEventListener('click', () => { panel.hidden = !panel.hidden; showPrefs() }); $('panel-close').addEventListener('click', () => { panel.hidden = true })
  $('music-on').addEventListener('click', change(() => { prefs.musicOn = !prefs.musicOn })); $('sfx-on').addEventListener('click', change(() => { prefs.sfxOn = !prefs.sfxOn }))
  $('music-vol').addEventListener('input', change(() => { prefs.music = Number(slide('music-vol').value) / 100; prefs.musicOn = true }))
  $('sfx-vol').addEventListener('input', change(() => { prefs.sfx = Number(slide('sfx-vol').value) / 100; prefs.sfxOn = true })); $('sfx-vol').addEventListener('change', () => beep(880, 0.08))
  $('track-prev').addEventListener('click', () => { nextTrack(-1); showPrefs() }); $('track-next').addEventListener('click', () => { nextTrack(1); showPrefs() })
  addEventListener('keydown', e => { if (e.code === 'KeyM' && !e.repeat && playing) change(() => { prefs.musicOn = !prefs.musicOn })() })
  const hearts = Array.from({ length: HP }, () => $('hp').appendChild(document.createElement('i')))
  const flarePips = Array.from({ length: FLARES }, () => $('flares').appendChild(document.createElement('i')))
  const pips = Array.from({ length: AMMO }, () => $('ammo').appendChild(document.createElement('i')))
  const aim = new THREE.Vector3(), ray = new THREE.Vector3()
  function shoot() {
    if (threats.down) return
    // darat: titik yang ditunjuk pointer. Udara: jauh di sepanjang garis kamera -> reticle
    if (input.top) aim.copy(aimTop)
    else aim.copy(camera.position).addScaledVector(ray.subVectors(jet.reticle.position, camera.position).normalize(), AIR_RANGE)
    missiles.fire(jet.group, flight.speed, aim, input.top, input.top ? null : enemies.locked, jet.plane.mount)
  }

  // ~360 baris pixel, dibesarkan dengan kelipatan bulat supaya grid pixelnya rata
  const resize = () => {
    const dpr = window.devicePixelRatio || 1, W = innerWidth * dpr, H = innerHeight * dpr
    const k = Math.max(1, Math.round(Math.min(W, H) / 360)), w = Math.ceil(W / k), h = Math.ceil(H / k)
    renderer.setPixelRatio(1); renderer.setSize(w, h, false)
    el.style.width = `${(w * k) / dpr}px`; el.style.height = `${(h * k) / dpr}px`
    camera.aspect = w / h; RES.set(w, h)
    const o = $('cockpit') as HTMLCanvasElement; o.style.width = el.style.width; o.style.height = el.style.height; cockpit.resize(w, h)
  }
  addEventListener('resize', resize); resize()

  let playing = false, shown = 0, time = 0, topT = 0, cockT = 0, cock = 0, camYaw = 0, camPitch = 0, camRoll = 0, idle = 0
  const sight = new THREE.Vector2(), cockQ = new THREE.Quaternion(), cockP = new THREE.Vector3(), chaseQ = new THREE.Quaternion(), topQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0))
  const eul = new THREE.Euler(0, 0, 0, 'YXZ'), off = new THREE.Vector3(), chaseP = new THREE.Vector3(), topP = new THREE.Vector3(), aimTop = new THREE.Vector3(), crashP = new THREE.Vector3()

  function step(dt: number) {
    time += dt; uniforms.uTime.value = time
    // sebelum disentuh, jet melenggang sendiri di belakang layar judul
    if (input.used && !playing) { playing = true; startMusic(); document.body.classList.remove('menu'); beep(660, 0.09, 0.03); buzz(20) }
    if (!input.used) { idle += dt; input.x = Math.sin(idle * 0.5) * 0.35; input.y = Math.sin(idle * 0.37) * 0.12 }
    if (!threats.down) flight.step(dt, input); else if (threats.down < 3) flight.fall(dt)
    const f = flight, g = jet.group
    g.position.copy(f.pos); g.rotation.set(f.pitch, f.yaw - f.turn * 0.12, f.bank + f.spin); jet.trailStep(dt)
    jet.trail.visible = threats.down < 3
    if (input.used) threats.step(dt) // musuh baru menyerang setelah pemain mulai bermain
    if (sayT > 0 && (sayT -= dt) <= 0) $('msg').textContent = ''
    enemies.step(dt, f.pos, f.yaw); missiles.step(dt); fx.step(dt); shake = Math.max(0, shake - dt * 1.8)
    // kamera mengejar dengan sedikit jeda; barrel roll sengaja tidak diikuti
    camYaw = lerp(camYaw, f.yaw, damp(4.5, dt)); camPitch = lerp(camPitch, f.pitch * 0.75, damp(3.5, dt)); camRoll = lerp(camRoll, threats.down ? 0 : f.bank * 0.45, damp(3.5, dt))
    cockT = Math.min(1, Math.max(0, cockT + (input.cockpit && !threats.down ? dt : -dt) / SWITCH_TIME))
    topT = Math.min(1, Math.max(0, topT + (input.top ? dt : -dt) / SWITCH_TIME))
  }

  /** posisi kamera dan reticle; dipisah dari render supaya bisa disimulasikan cepat */
  function place() {
    const f = flight, top = topT * topT * (3 - 2 * topT)
    chaseQ.setFromEuler(eul.set(camPitch - 0.05, camYaw, camRoll))
    chaseP.copy(f.pos).add(off.set(0, 9.5, 50 + f.burn * 9).applyQuaternion(chaseQ))
    chaseP.y = Math.max(chaseP.y, heightAt(chaseP.x, chaseP.z) + 22, 22)
    topP.copy(f.pos); topP.y += TOP_HEIGHT
    // kokpit: kamera menempel di jet dan ikut miring penuh, termasuk saat barrel roll
    cock = cockT * cockT * (3 - 2 * cockT)
    cockQ.copy(jet.group.quaternion); cockP.set(0, 3.2, -7).applyQuaternion(cockQ).add(f.pos)
    chaseP.lerp(cockP, cock); chaseQ.slerp(cockQ, cock)
    camera.position.lerpVectors(chaseP, topP, top); camera.quaternion.slerpQuaternions(chaseQ, topQ, top)
    // saat jatuh, kamera berhenti mengejar dan menonton jet menukik
    if (!threats.down) crashP.set(0, 0, 0)
    else if (topT < 0.5) {
      if (!crashP.lengthSq()) crashP.copy(chaseP)
      camera.position.copy(crashP); camera.position.y = Math.max(crashP.y + 14 * threats.down, heightAt(crashP.x, crashP.z) + 30)
      camera.lookAt(f.pos)
    }
    const s = shake * shake * 3.5 + (threats.down ? 0 : flight.burn * 0.16 * (1 - top))
    camera.position.x += Math.sin(time * 61) * s; camera.position.y += Math.sin(time * 73 + 1) * s
    camera.fov = FOV + f.burn * 7 * (1 - top); 
    // titik bidik kokpit ada di atas tengah layar, karena bagian bawah tertutup panel
    const lift = ((RES.y / 2 - LAYOUT.sight) * cock * (1 - top)) | 0
    if (lift) camera.setViewOffset(RES.x, RES.y, 0, lift, RES.x, RES.y); else camera.clearViewOffset()
    camera.updateProjectionMatrix()
    sight.set(0, (lift * 2) / RES.y); VIEW_LOW.y = cock > 0.5 ? 1 - (2 * LAYOUT.panel) / RES.y : -0.95
    jet.group.visible = threats.down < 3 && (cock < 0.05 || top > 0.3 || camera.position.distanceTo(f.pos) > 24)

    // reticle: arah terbang + misil udara pada chase; titik jatuh misil di tanah pada kamera atas
    eul.set(f.pitch - f.sy * 0.2, f.yaw - f.sx * 0.42, 0)
    jet.reticle.position.set(0, 0, -900).applyEuler(eul).add(f.pos)
    const k = Math.tan((FOV * Math.PI) / 360)
    castGround(topP, ray.set(f.ax * k, -1, f.ay * k).normalize(), 2500, aimTop)
    jet.reticle.position.lerp(aimTop, top); jet.uSize.value = top > 0.5 ? 19 : 13
  }

  const spot = new THREE.Vector3()
  function track(dt: number) {
    camera.updateMatrixWorld()
    spot.copy(jet.reticle.position).project(camera)
    enemies.track(dt, camera, spot.x, spot.y, !input.top && topT < 0.5 && !threats.down)
    threats.track(camera, cock > 0.5 ? sight : null); jet.reticle.visible = !threats.down
  }

  const dash: Dash = { speed: 0, alt: 0, agl: 0, climb: 0, yaw: 0, pitch: 0, roll: 0, turn: 0, burn: 0, ammo: 0, incoming: false, rollNow: false, rollReady: true, auto: false, x: 0, z: 0, time: 0, blips: [] }
  function instruments(dt: number) {
    const f = flight, foe = threats.foe
    Object.assign(dash, {
      speed: 430 + (f.speed - 130) * 1.62 + Math.sin(time * 0.9) * 3, alt: f.pos.y * 3.85, agl: f.pos.y - Math.max(0, heightAt(f.pos.x, f.pos.z)), climb: f.vel.y,
      yaw: f.yaw, pitch: f.pitch, roll: f.bank + f.spin, turn: f.turn, burn: f.burn, ammo: missiles.ammo, incoming: !!foe, rollNow: threats.now && !f.rollWait, rollReady: !f.rollWait,
      auto: f.auto, x: f.pos.x, z: f.pos.z, time,
    })
    dash.blips = enemies.list.filter(e => e.alive).map(e => ({ x: e.pos.x, z: e.pos.z, kind: e === enemies.locked ? 1 : 0 }))
    if (foe) dash.blips.push({ x: foe.x, z: foe.z, kind: 2 })
    cockpit.draw(cock, dash, dt)
  }

  function draw() {
    const f = flight
    jet.u.uBurn.value = f.burn; jet.u.uGround.value.y = Math.max(0, heightAt(f.pos.x, f.pos.z))
    uniforms.uCam.value.copy(camera.position)
    pips.forEach((p, i) => { p.className = i < missiles.ammo ? 'on' : '' })
    hearts.forEach((p, i) => { p.className = i < threats.hp ? 'on' : '' }); flarePips.forEach((p, i) => { p.className = i < threats.flares ? 'on' : '' })
    $('fire').className = threats.now && !flight.rollWait ? 'now' : flight.rollWait ? 'wait' : ''
    if (enemies.downs !== shown) $('downs').textContent = `Musuh jatuh ${(shown = enemies.downs)}`
    updateTerrain(camera.position); updateProps(camera.position)
    renderer.render(scene, camera)
  }

  // ?x&z&yaw&y = titik awal. Dengan &sim=detik: simulasikan (sx, sy, ab, top, roll) lalu bekukan, untuk screenshot dan uji.
  const q = new URLSearchParams(location.search), num = (k: string, d: number) => Number(q.get(k) ?? d)
  flight.pos.set(num('x', 2600), num('y', 280), num('z', 9000)); flight.yaw = camYaw = num('yaw', 0.4)
  $('load').remove()
  if (q.has('plane')) jet.setPlane(planeById(q.get('plane')))
  if (q.has('q')) setQuality(num('q', 2))
  // ?hangar=id : langsung ke halaman hangar, untuk screenshot
  if (q.has('hangar')) { openHangar(); hangar.view(q.get('hangar')!); hangar.render(0); document.body.dataset.ready = JSON.stringify({ calls: renderer.info.render.calls }); if (q.has('still')) return }
  if (q.has('sim')) {
    $('title').remove(); document.body.classList.remove('menu'); input.off = false
    input.used = true; input.x = num('sx', 0); input.y = num('sy', 0); input.burner = num('ab', 0) > 0; input.top = num('top', 0) > 0; input.cockpit = num('cock', 0) > 0; input.ax = flight.ax = num('ax', -Math.sin(flight.yaw) * 0.5); input.ay = flight.ay = num('ay', -Math.cos(flight.yaw) * 0.5)
    const n = Math.round(num('sim', 0) * 60), rollAt = n - Math.round(num('roll', -1) * 60)
    // fire=2.5,1 : tembak pada 2.5 dan 1 detik sebelum gambar diambil
    const shots = (q.get('fire') ?? '').split(',').filter(Boolean).map(s => n - Math.round(Number(s) * 60))
    let enemyClear = 1e9, clear = 1e9, maxY = 0, maxTurn = 0
    for (let i = 0; i < n; i++) {
      if (i === rollAt) flight.roll()
      if (shots.includes(i) || (q.has('wander') && i % 40 === 39)) { place(); track(1 / 60); shoot() }
      if (q.has('wander')) { input.x = Math.sin(i * 0.004) * Math.sin(i * 0.0013) * 1.5; input.y = Math.sin(i * 0.0061); input.ax = 1.4 * Math.sin(i * 0.011); input.ay = 0.8 * Math.sin(i * 0.0173) }
      if (q.has('bot')) {
        // pilot uji: arahkan pointer ke musuh terdekat di depan, tembak saat terkunci
        let best = 1e9; input.x = 0.5; input.y = 0
        for (const e of enemies.list) {
          const dx = e.pos.x - flight.pos.x, dz = e.pos.z - flight.pos.z, d = Math.hypot(dx, dz)
          if (!e.alive || d > best) continue
          best = d; const a = Math.atan2(-dx, -dz) - flight.yaw
          input.x = Math.max(-1, Math.min(1, -Math.atan2(Math.sin(a), Math.cos(a)) * 2)); input.y = Math.max(-1, Math.min(1, -(e.pos.y - flight.pos.y) / d * 2))
        }
        place(); track(1 / 60)
        if (enemies.locked && i % 90 === 0 && num('bot', 0) < 2) shoot() // bot=2: hanya membuntuti
      }
      // dodge=0.5 : roll saat sisa waktu misil 0.5 detik; flare=1 : pakai flare
      if (q.has('dodge') || q.has('flare') || q.has('foe')) threats.hurry()
      if (threats.tti <= num('dodge', -1) && flight.roll()) threats.rolled()
      if (q.has('flare') && threats.tti < 1.2) { threats.flares = FLARES; threats.flare() }
      if (q.has('crash') && threats.down >= num('crash', 0) && threats.down) break
      if (q.has('stop') && threats.tti <= num('stop', 0)) break
      step(1 / 60)
      for (const e of enemies.list) if (e.alive) enemyClear = Math.min(enemyClear, e.pos.y - Math.max(0, heightAt(e.pos.x, e.pos.z)))
      clear = Math.min(clear, flight.pos.y - Math.max(0, heightAt(flight.pos.x, flight.pos.z))); maxY = Math.max(maxY, flight.pos.y); maxTurn = Math.max(maxTurn, flight.pitch)
    }
    place(); track(1 / 60); draw()
    const t0 = performance.now(); for (let i = 0; i < 90; i++) if (cock) instruments(1 / 60) // satu sapuan radar penuh
    const dashMs = (performance.now() - t0) / 90
    document.body.dataset.ready = JSON.stringify({ props: Object.entries(world.places).map(([k, l]) => `${k} ${l.length}`).join(', '), at: q.has('near') ? world.places[q.get('near') as 'rumah'].filter((_, i) => i % 9 === 0).slice(0, 8).map(p => [p.x | 0, p.z | 0, p.y | 0]) : 0, tris: renderer.info.render.triangles, calls: renderer.info.render.calls, clear: +clear.toFixed(1), maxY: +maxY.toFixed(0), maxPitch: +maxTurn.toFixed(2), speed: +flight.speed.toFixed(0), fired: missiles.fired, hits: missiles.hits, miss: +missiles.miss.toFixed(1), over12: missiles.over12, foe: threats.stats, hp: threats.hp, downs: enemies.downs, enemyClear: +enemyClear.toFixed(0), dashMs: +dashMs.toFixed(2), yaw: +flight.yaw.toFixed(2) })
    return
  }
  let slow = 0, quality = 2, last = performance.now(), frames = 0, mark = last
  requestAnimationFrame(function frame(now) {
    const paused = !panel.hidden || hangar.open, raw = Math.min(0.05, Math.max(0, now - last) / 1000), dt = paused ? 0 : raw; last = now
    if (q.has('foe')) threats.hurry()
    if (dt) step(dt)
    if (hangar.open) { uniforms.uTime.value = time += raw; hangar.render(raw) } else { place(); track(dt); draw(); instruments(dt) }
    frames++
    listen(camera); engine(flight.burn, flight.turn, cock * (1 - topT), topT, threats.down > 0 || paused)
    if (now - mark > 1000) {
      const fps = Math.round((frames * 1000) / (now - mark)); frames = 0; mark = now
      // HP tidak kuat? kurangi pohon. Tiga detik berturut-turut supaya tidak bereaksi pada sendatan sesaat
      slow = fps < 40 && playing && !hangar.open ? slow + 1 : 0
      if (slow >= 3 && quality > 0) { setQuality(--quality); slow = 0 }
      $('fps').textContent = `${fps} fps${quality < 2 ? ` / ringan ${2 - quality}` : ''}`
      el.dataset.state = JSON.stringify({ tris: renderer.info.render.triangles, calls: renderer.info.render.calls, sx: flight.sx, yaw: flight.yaw, speed: flight.speed, top: topT, ax: flight.ax, ay: flight.ay, ammo: missiles.ammo, hits: missiles.hits, downs: enemies.downs, foe: threats.stats, hp: threats.hp, song: songTime() })
    }
    requestAnimationFrame(frame)
  })
}
// beri browser kesempatan menampilkan teks loading sebelum dunia dihitung
requestAnimationFrame(() => setTimeout(start, 30))
