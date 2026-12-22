// Perakitan: dunia, jet, misil, kamera, input, dan loop.
import * as THREE from 'three'
import { Flight, damp, lerp } from './flight'
import { makeFx } from './fx'
import { makeUniforms } from './glsl'
import { makeInput } from './input'
import { makeJet } from './jet'
import { AMMO, castGround, makeMissiles } from './missiles'
import { makeSea } from './sea'
import { makeSky } from './sky'
import { makeTerrain } from './terrain'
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
  const updateTerrain = makeTerrain(scene, world, uniforms), jet = makeJet(scene, uniforms)
  const flight = new Flight(), input = makeInput(el, $('fire'), $('view'), $('missile'), () => flight.roll(), shoot, () => flight.yaw)
  const fx = makeFx(scene, uniforms)
  let shake = 0
  const missiles = makeMissiles(scene, fx, jet.buildMissile, jet.buildMark, p => { shake = Math.max(shake, Math.min(1, 220 / (p.distanceTo(flight.pos) + 60))) })
  const pips = Array.from({ length: AMMO }, () => $('ammo').appendChild(document.createElement('i')))
  const aim = new THREE.Vector3(), ray = new THREE.Vector3()
  function shoot() {
    // darat: titik yang ditunjuk pointer. Udara: jauh di sepanjang garis kamera -> reticle
    if (input.top) aim.copy(aimTop)
    else aim.copy(camera.position).addScaledVector(ray.subVectors(jet.reticle.position, camera.position).normalize(), AIR_RANGE)
    missiles.fire(jet.group, flight.speed, aim, input.top)
  }

  // ~360 baris pixel, dibesarkan dengan kelipatan bulat supaya grid pixelnya rata
  const resize = () => {
    const dpr = window.devicePixelRatio || 1, W = innerWidth * dpr, H = innerHeight * dpr
    const k = Math.max(1, Math.round(Math.min(W, H) / 360)), w = Math.ceil(W / k), h = Math.ceil(H / k)
    renderer.setPixelRatio(1); renderer.setSize(w, h, false)
    el.style.width = `${(w * k) / dpr}px`; el.style.height = `${(h * k) / dpr}px`
    camera.aspect = w / h; jet.u.uRes.value.set(w, h)
  }
  addEventListener('resize', resize); resize()

  let time = 0, topT = 0, camYaw = 0, camPitch = 0, camRoll = 0, idle = 0
  const chaseQ = new THREE.Quaternion(), topQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0))
  const eul = new THREE.Euler(0, 0, 0, 'YXZ'), off = new THREE.Vector3(), chaseP = new THREE.Vector3(), topP = new THREE.Vector3(), aimTop = new THREE.Vector3()

  function step(dt: number) {
    time += dt; uniforms.uTime.value = time
    // sebelum disentuh, jet melenggang sendiri
    if (!input.used) { idle += dt; input.x = Math.sin(idle * 0.5) * 0.35; input.y = Math.sin(idle * 0.37) * 0.12 }
    flight.step(dt, input)
    const f = flight, g = jet.group
    g.position.copy(f.pos); g.rotation.set(f.pitch, f.yaw - f.turn * 0.12, f.bank + f.spin); jet.trailStep(dt)
    missiles.step(dt); fx.step(dt); shake = Math.max(0, shake - dt * 1.8)
    // kamera mengejar dengan sedikit jeda; barrel roll sengaja tidak diikuti
    camYaw = lerp(camYaw, f.yaw, damp(4.5, dt)); camPitch = lerp(camPitch, f.pitch * 0.75, damp(3.5, dt)); camRoll = lerp(camRoll, f.bank * 0.45, damp(3.5, dt))
    topT = Math.min(1, Math.max(0, topT + (input.top ? dt : -dt) / SWITCH_TIME))
  }

  /** posisi kamera dan reticle; dipisah dari render supaya bisa disimulasikan cepat */
  function place() {
    const f = flight, top = topT * topT * (3 - 2 * topT)
    chaseQ.setFromEuler(eul.set(camPitch - 0.05, camYaw, camRoll))
    chaseP.copy(f.pos).add(off.set(0, 9.5, 50 + f.burn * 9).applyQuaternion(chaseQ))
    chaseP.y = Math.max(chaseP.y, heightAt(chaseP.x, chaseP.z) + 22, 22)
    topP.copy(f.pos); topP.y += TOP_HEIGHT
    camera.position.lerpVectors(chaseP, topP, top); camera.quaternion.slerpQuaternions(chaseQ, topQ, top)
    const s = shake * shake * 3.5
    camera.position.x += Math.sin(time * 61) * s; camera.position.y += Math.sin(time * 73 + 1) * s
    camera.fov = FOV + f.burn * 7 * (1 - top); camera.updateProjectionMatrix()

    // reticle: arah terbang + misil udara pada chase; titik jatuh misil di tanah pada kamera atas
    eul.set(f.pitch - f.sy * 0.2, f.yaw - f.sx * 0.42, 0)
    jet.reticle.position.set(0, 0, -900).applyEuler(eul).add(f.pos)
    const k = Math.tan((FOV * Math.PI) / 360)
    castGround(topP, ray.set(f.ax * k, -1, f.ay * k).normalize(), 2500, aimTop)
    jet.reticle.position.lerp(aimTop, top); jet.uSize.value = top > 0.5 ? 19 : 13
  }

  function draw() {
    place()
    const f = flight
    jet.u.uBurn.value = f.burn; jet.u.uGround.value.y = Math.max(0, heightAt(f.pos.x, f.pos.z))
    uniforms.uCam.value.copy(camera.position)
    pips.forEach((p, i) => { p.className = i < missiles.ammo ? 'on' : '' })
    updateTerrain(camera.position)
    renderer.render(scene, camera)
  }

  // ?x&z&yaw&y = titik awal. Dengan &sim=detik: simulasikan (sx, sy, ab, top, roll) lalu bekukan, untuk screenshot dan uji.
  const q = new URLSearchParams(location.search), num = (k: string, d: number) => Number(q.get(k) ?? d)
  flight.pos.set(num('x', 2600), num('y', 280), num('z', 9000)); flight.yaw = camYaw = num('yaw', 0.4)
  $('load').remove()
  if (q.has('sim')) {
    input.used = true; input.x = num('sx', 0); input.y = num('sy', 0); input.burner = num('ab', 0) > 0; input.top = num('top', 0) > 0; input.ax = flight.ax = num('ax', -Math.sin(flight.yaw) * 0.5); input.ay = flight.ay = num('ay', -Math.cos(flight.yaw) * 0.5)
    const n = Math.round(num('sim', 0) * 60), rollAt = n - Math.round(num('roll', -1) * 60)
    // fire=2.5,1 : tembak pada 2.5 dan 1 detik sebelum gambar diambil
    const shots = (q.get('fire') ?? '').split(',').filter(Boolean).map(s => n - Math.round(Number(s) * 60))
    let clear = 1e9, maxY = 0, maxTurn = 0
    for (let i = 0; i < n; i++) {
      if (i === rollAt) flight.roll()
      if (shots.includes(i) || (q.has('wander') && i % 40 === 39)) { place(); shoot() }
      if (q.has('wander')) { input.x = Math.sin(i * 0.004) * Math.sin(i * 0.0013) * 1.5; input.y = Math.sin(i * 0.0061); input.ax = 1.4 * Math.sin(i * 0.011); input.ay = 0.8 * Math.sin(i * 0.0173) }
      step(1 / 60)
      clear = Math.min(clear, flight.pos.y - Math.max(0, heightAt(flight.pos.x, flight.pos.z))); maxY = Math.max(maxY, flight.pos.y); maxTurn = Math.max(maxTurn, flight.pitch)
    }
    draw()
    document.body.dataset.ready = JSON.stringify({ clear: +clear.toFixed(1), maxY: +maxY.toFixed(0), maxPitch: +maxTurn.toFixed(2), speed: +flight.speed.toFixed(0), fired: missiles.fired, hits: missiles.hits, miss: +missiles.miss.toFixed(1), over12: missiles.over12, yaw: +flight.yaw.toFixed(2) })
    return
  }
  let last = performance.now(), frames = 0, mark = last
  requestAnimationFrame(function frame(now) {
    step(Math.min(0.05, Math.max(0, now - last) / 1000)); last = now
    draw(); frames++
    if (now - mark > 1000) {
      $('fps').textContent = `${Math.round((frames * 1000) / (now - mark))} fps`; frames = 0; mark = now
      el.dataset.state = JSON.stringify({ tris: renderer.info.render.triangles, calls: renderer.info.render.calls, sx: flight.sx, yaw: flight.yaw, speed: flight.speed, top: topT, ax: flight.ax, ay: flight.ay, ammo: missiles.ammo, hits: missiles.hits })
    }
    requestAnimationFrame(frame)
  })
}
// beri browser kesempatan menampilkan teks loading sebelum dunia dihitung
requestAnimationFrame(() => setTimeout(start, 30))
