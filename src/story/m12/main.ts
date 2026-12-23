// Misi 1.2 Nilai Amber: kamera atas, misil darat, radio sesuai pemicu naskah, dan HUD. Aturannya di range.ts.
import * as THREE from 'three'
import { level as savedLevel } from '../../difficulty'
import type { Enemies } from '../../enemies'
import type { Input } from '../../flight'
import { t } from '../../i18n'
import { makeMissiles } from '../../missiles'
import { beep, boom, buzz, startMusic } from '../../sound'
import { $ } from '../../stage'
import { heightAt } from '../../world'
import { RUNWAY } from '../m11/course'
import type { MissionHost, MissionStage } from '../missions'
import { FOV, makeRig, put } from '../rig'
import { HABITS, makePilot } from './pilot'
import { FAST, HIGH, LOADED, PROMISED, Range, SHED, coast, sandy } from './range'
import { makeRange } from './view'

const SWITCH = 0.7

export function load(host: MissionHost): MissionStage | null {
  const { radio, signal } = host, q = new URLSearchParams(location.search), num = (k: string, d: number) => Number(q.get(k) ?? d)
  let mode: 'latar' | 'main' = 'latar', topT = 0, out = 0, fled = -1, calm = 0, wisp = 0, coached = false, nagged = 0, look = 0, focus = 0
  const range = new Range(savedLevel())
  const rig = makeRig(host, { shape: coast, bare: sandy, flight: () => range.f, canRoll: () => mode === 'main', missile: fire })
  if (!rig) return null
  const { scene, uniforms, jet, fx, input, msg, say, camera } = rig, view = makeRange(scene, uniforms, range.targets), hud = $('ms-hud')
  const none = { list: [] } as unknown as Enemies // tidak ada musuh di misi ini
  const missiles = makeMissiles(scene, fx, none, jet.buildMissile, jet.buildMark, p => { rig.shake = Math.max(rig.shake, 0.35); range.land(p) }, false)
  document.body.classList.add('ms-arm'); signal.addEventListener('abort', () => document.body.classList.remove('ms-arm'))
  const pips = Array.from({ length: PROMISED }, () => document.createElement('i')); $('ammo').replaceChildren(...pips)

  function fire() {
    if (mode !== 'main' || range.phase !== 'terbang' || rig!.paused) return
    if (!input.top || topT < 0.6) { msg(t('m12.camera'), false, 1.6); nagged = 2; beep(300, 0.1, 0.04); return } // jangan buang misil dari kamera belakang
    if (!missiles.fire(jet.group, range.f.speed, range.aim, true, null)) { if (missiles.ammo <= 0) beep(220, 0.12, 0.05); return }
    range.shots++; calm = 0; buzz(25)
    if (range.shots === 2) say(['1.2-06', '1.2-07'])
  }

  // --- penanda sasaran
  const tags = range.targets.map(o => { const n = document.createElement('span'); n.className = 'ms-mark ms-target'; n.textContent = String(o.n); return n }), depot = document.createElement('span'); depot.className = 'ms-mark ms-cut'
  $('ms-world').replaceChildren(...tags, depot)

  range.motor.onCough = rig.cough
  range.on = {
    hit: (kind, x, z) => {
      if (kind === 'gudang') { beep(140, 0.12, 0.05, 70); return } // sengaja tanpa tulisan: hening dulu
      msg(t(`m12.${kind}`), kind !== 'meleset', 1.1); beep(kind === 'meleset' ? 260 : 990, 0.09, 0.04, kind === 'meleset' ? 180 : 1400)
      if (kind === 'meleset') for (let i = 0; i < 5; i++) fx.dust(x, Math.max(0, heightAt(x, z)) + 3, z, 0, 0, 14)
    },
    fall: o => { rig.shake = Math.max(rig.shake, 0.3); for (let i = 0; i < 8; i++) fx.dust(o.x, heightAt(o.x, o.z) + 4, o.z, (Math.random() - 0.5) * 50, (Math.random() - 0.5) * 50, 14) },
    fuse: () => { look = 2.9 },
    blast: () => {
      const y = heightAt(SHED.x, SHED.z); fled = 0; look = Math.max(look, 2.3)
      fx.land(SHED.x, y, SHED.z); for (const [dx, dz] of [[-26, 10], [24, -14], [6, 26]]) fx.land(SHED.x + dx, y + 6, SHED.z + dz)
      boom('kill', [SHED.x, y, SHED.z]); rig.shake = 1; buzz([160, 40, 220]); msg(t('m12.blast'), true, 1.8); say(['1.2-09'], true)
    },
    done: () => { out = 0.01; beep(880, 0.2, 0.05, 1760); buzz([40, 40, 80]); say(['1.2-10']); hud.classList.remove('on') },
    empty: () => { out = -1.4; beep(330, 0.4, 0.06, 110); buzz([120, 60, 120]) },
  }

  // --- satu langkah
  const p = new THREE.Vector3(), eye = new THREE.Vector3(), chaseP = new THREE.Vector3(), chaseQ = new THREE.Quaternion(), topQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0))
  function step(dt: number, inp: Input) {
    const f = range.f
    if (fled >= 0) fled += dt
    view.step(range.targets, range.shed, fled, rig!.time)
    if (mode === 'latar') { rig!.orbit(dt, RUNWAY.y); rig!.pose(dt); jet.trail.visible = false; fx.step(dt); return }
    range.step(dt, inp, missiles); rig!.pose(dt); jet.trail.visible = true; missiles.step(dt)
    topT = Math.min(1, Math.max(0, topT + (inp.top ? dt : -dt) / SWITCH)); nagged = Math.max(0, nagged - dt); calm += dt
    look = Math.max(0, look - dt); focus += ((look > 0 ? 1 : 0) - focus) * (1 - Math.exp(-(look > 0 ? 9 : 3.5) * dt)) // kamera menoleh ke gudang selama hening dan ledakan
    if (range.phase === 'selesai' && !look && range.t > 1.4) input.top = false
    radio.hold = false; rig!.tick(dt); rig!.exhaust(dt, range.motor)
    if (range.phase === 'terbang') {
      if (range.time > 0.6) say(['1.2-05'])
      if (inp.top && !coached) { coached = true; msg(t('m12.aim'), true, 3.2) }
      // Sekar baru memberi petunjuk setelah dua tembakan, saat radio sudah sepi
      if (range.shots >= 2 && range.shed && !radio.busy && calm > 1.5 && !range.hinted) { say(['1.2-08']); range.hinted = true }
      if (range.left <= 2 && !range.shed) range.hinted = false
    }
    // asap tipis di tiap sasaran supaya terlihat dari udara
    if ((wisp -= dt) < 0) { wisp = 0.16; const o = range.targets[(Math.random() * 5) | 0]; if (o.up) fx.foeTrail(p.set(o.x, heightAt(o.x, o.z) + (o.kind === 'menara' ? 34 : 11), o.z)); else if (o.t < 25) fx.damaged(p.set(o.x, heightAt(o.x, o.z) + 4, o.z), false) }
    if (out < 0 && (out += dt) >= 0) { out = 0; radio.clear(); hud.classList.remove('on'); host.fail(0, 'm12.empty') }
    else if (out > 0) { out += dt; if (out > 24 || (out > 2.6 && !radio.busy)) { out = 0; host.win({ time: range.time, stars: [true, range.clean, range.time <= FAST] }) } }
  }

  function draw() {
    const on = mode === 'main' && range.phase === 'terbang', f = range.f, top = topT * topT * (3 - 2 * topT), { pin } = rig!
    if (mode === 'main') {
      rig!.chase(range.motor.heat > 0.7 ? 0.18 : 0); rig!.reticle(on)
      if (top > 0) {
        chaseP.copy(camera.position); chaseQ.copy(camera.quaternion); const s = rig!.shake * rig!.shake * 5
        camera.position.lerpVectors(chaseP, p.set(f.pos.x + Math.sin(rig!.time * 61) * s, f.pos.y + HIGH, f.pos.z + Math.sin(rig!.time * 73) * s).lerp(eye.set(SHED.x + Math.sin(rig!.time * 61) * s, f.pos.y + HIGH - 40, SHED.z + 20 + Math.sin(rig!.time * 73) * s), focus), top); camera.quaternion.slerpQuaternions(chaseQ, topQ, top)
        camera.fov = FOV + (56 - FOV) * top; rig!.lens(); jet.reticle.position.lerp(range.aim, top)
      }
      jet.uSize.value = top > 0.5 ? (range.locked ? 25 : 19) : 13
    }
    if (on) {
      put('ms-clock', range.time.toFixed(1)); $('ms-clock').classList.toggle('low', range.time > FAST)
      put('ms-rank', `${5 - range.left}/5`); put('ms-gate', t('m12.targets'))
      const near = range.targets.filter(o => o.up).sort((a, b) => Math.hypot(a.x - f.pos.x, a.z - f.pos.z) - Math.hypot(b.x - f.pos.x, b.z - f.pos.z))[0]
      range.targets.forEach((o, i) => { if (!o.up || (o !== near && Math.hypot(o.x - f.pos.x, o.z - f.pos.z) > 900)) { tags[i].hidden = true; return } p.set(o.x, heightAt(o.x, o.z) + (top > 0.5 ? 0 : 46), o.z - (top > 0.5 ? 34 : 0)); pin(tags[i], p, o === near); tags[i].classList.toggle('lock', range.locked === o.n) })
      if (range.hinted && range.shed) { depot.textContent = t('m12.shed'); pin(depot, p.set(SHED.x, 40, SHED.z - (top > 0.5 ? 36 : 0)), true) } else depot.hidden = true
    } else for (const n of [...tags, depot]) n.hidden = true
    pips.forEach((n, i) => { n.className = i < missiles.ammo ? 'on' : i >= LOADED ? 'dead' : '' })
    $('missile').className = on && top > 0.6 && range.locked ? 'now' : missiles.ammo ? '' : 'wait'
    $('view').className = on && !input.top && (nagged > 0 || range.time > 7) && range.time % 0.8 < 0.45 ? 'now' : ''
    rig!.draw(range.motor)
  }

  function begin(quick: boolean) {
    mode = 'main'; rig!.paused = false; look = focus = topT = out = calm = nagged = 0; fled = -1; coached = quick
    range.reset(savedLevel(), quick); missiles.reset(LOADED); input.top = false; input.x = input.y = input.ax = input.ay = 0; rig!.snap(); rig!.clear(); if (!quick) rig!.forget()
    hud.classList.add('on'); startMusic(); buzz(20); say(['1.2-04'])
  }
  const api: MissionStage = {
    idle() {
      mode = 'latar'; rig.paused = false; hud.classList.remove('on'); rig.clear(); range.reset(savedLevel()); missiles.reset(LOADED); out = topT = 0; fled = -1; input.top = false
      range.f.pos.set(RUNWAY.start, RUNWAY.y + 4.5, RUNWAY.z); range.f.speed = 0; rig.snap(); rig.orbit(0, RUNWAY.y)
    },
    start: (_, quick) => begin(quick), retry: () => begin(true), pause(v) { rig.paused = v },
  }

  const bot = (name: string | null) => { const b = makePilot(range, HABITS[name ?? 'biasa'] ?? HABITS.biasa, fire); return (dt: number) => { if (range.phase === 'terbang') input.top = range.time > 9 || range.hinted; const v = b(dt); if (range.phase !== 'terbang') return { ...input, x: 0, y: 0 }; return { ...v, top: input.top } } }
  // ?misi=1.2&sim=detik&pilot=rapi : bekukan gambar. &ledak=0.4 = berhenti sekian detik sesudah gudang meledak
  if (q.has('sim')) {
    begin(false); const pilot = bot(q.get('pilot'))
    for (let i = 0; i < 60 * num('sim', 0); i++) { rig.time = uniforms.uTime.value += 1 / 60; step(1 / 60, pilot(1 / 60)); if (q.has('ledak') && fled >= num('ledak', 0)) break }
    draw(); document.body.dataset.ready = JSON.stringify({ phase: range.phase, time: +range.time.toFixed(1), left: range.left, ammo: missiles.ammo, tris: rig.renderer.info.render.triangles, calls: rig.renderer.info.render.calls })
    return { idle() {}, start() {}, retry() {}, pause() {} }
  }
  const auto = q.has('pilot') ? bot(q.get('pilot')) : null
  api.idle()
  rig.run({
    speed: num('cepat', 1), step: dt => step(dt, auto && mode === 'main' ? auto(dt) : input), frame: draw, playing: () => mode === 'main', quiet: () => mode === 'latar' || range.phase === 'habis', burn: () => (range.motor.cough ? 0 : range.f.burn), top: () => topT,
    state: () => ({ misi: '1.2', mode, phase: range.phase, time: +range.time.toFixed(1), left: range.left, ammo: missiles.ammo, shots: range.shots, top: topT, ax: +range.f.ax.toFixed(2), locked: range.locked, hinted: range.hinted, shed: range.shed, x: Math.round(range.f.pos.x), z: Math.round(range.f.pos.z) }),
  })
  return api
}
