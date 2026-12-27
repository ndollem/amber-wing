// Misi 3.2 Bangkai: membawa bangkai kapal musuh yang berayun di kabel lewat fjord malam, mengayunnya untuk menghindar, sampai ke Meridian. Aturannya di fjord.ts, gambarnya di view.ts.
import * as THREE from 'three'
import { level as savedLevel } from '../../difficulty'
import { onScreen } from '../../enemies'
import type { Input } from '../../flight'
import { onLang, t } from '../../i18n'
import { CAMAR_ANGKAT, KILI, gerakCamar } from '../../pesawat/fase3/camar'
import { beep, boom, buzz, danger, flyby, hurtSound, startMusic, water } from '../../sound'
import { $ } from '../../stage'
import { heightAt, smooth } from '../../world'
import { makeRing } from '../../ring'
import type { MissionHost, MissionStage } from '../missions'
import { PipitEngine } from '../pipit'
import { makeRig } from '../rig'
import { kawan, type Kawan } from '../skuadron'
import { SHIP, Tow, at, fjord } from './fjord'
import { HABITS, makePilot } from './pilot'
import { makeFjord } from './view'

const SIDE: [number, number] = [160, 84], TEAM: Kawan[] = ['cole', 'hana', 'mateo', 'zainab']
/** tikungan ke kiri pertama yang tegas, tempat Cole memanggilnya */
const LEFT = (() => { for (let s = 900; s < 3900; s += 50) if (Math.sin(at(s + 420).yaw - at(s + 60).yaw) > 0.34) return s; return 1500 })()

export function load(host: MissionHost): MissionStage | null {
  const { radio, signal } = host, q = new URLSearchParams(location.search), num = (k: string, d: number) => Number(q.get(k) ?? d)
  let mode: 'latar' | 'main' = 'latar', out = 0, amberT = 0, brake = false, beepT = 0, inside = false, alarm = false, failed = false, warned = ''
  const run = new Tow(savedLevel()), cold = new PipitEngine(), swing = () => mode === 'main' && run.swing()
  const rig = makeRig(host, { shape: fjord, bare: () => true, snow: true, skin: CAMAR_ANGKAT, size: 1.15, theme: 'petang', flight: () => run.f, canRoll: () => false, swing, urgent: () => !!run.shot?.live && run.shot.tti < 2.6 })
  if (!rig) return null
  const { scene, uniforms, jet, fx, input, msg, say } = rig, view = makeFjord(scene, uniforms, fx), team = TEAM.map(k => kawan(scene, uniforms, k)); uniforms.uClear.value = 0.42; const camar = gerakCamar(jet.group), hook = new THREE.Vector3(), hover = new THREE.Vector3(); camar.set(1, 1)
  /** mesin Camar: menengadah saat mengangkat dan menurunkan beban, sedikit menengadah saat mengerem, selebihnya mendatar */
  const engines = (dt: number) => camar.ikuti(mode === 'latar' || run.phase === 'selesai' || (run.checkpoint === 0 && run.time < 1.2) ? 1 : 0.4 * run.slow, 1, dt), rope = () => { jet.group.updateMatrixWorld(true); return jet.group.localToWorld(hook.fromArray(KILI)) }
  const rings: Record<string, ReturnType<typeof makeRing>> = {}, ringOf = () => (rings[run.level] ??= (() => { const r = makeRing(uniforms, run.tune); r.ring.frustumCulled = false; r.ring.renderOrder = 12; r.ring.visible = false; scene.add(r.ring); return r })())
  const glow = (a: number, b: number, c: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(a, b, c, THREE.LinearSRGBColorSpace), toneMapped: false }), orb = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), glow(1, 0.93, 0.7)), halo = new THREE.Mesh(orb.geometry, glow(0.95, 0.62, 0.17)); halo.material.side = THREE.BackSide; halo.scale.setScalar(1.7); orb.scale.setScalar(3.4); orb.add(halo); orb.visible = false; scene.add(orb)
  document.body.classList.add('ms-sneak', 'ms-pass', 'ms-tow'); radio.patient = true
  // tombol Roll menjadi Ayun selama misi ini
  const nama = $('fire').querySelector('.tb-nama')!, tulis = () => { nama.textContent = t('m32.swing') }; nama.classList.remove('kenal'); onLang(tulis, signal); tulis()
  signal.addEventListener('abort', () => { document.body.classList.remove('ms-sneak', 'ms-pass', 'ms-tow', 'ms-ring', 'ms-film'); $('brake').className = 'ngarai'; danger(false); water(0); radio.patient = false; nama.textContent = t('btn.roll') })
  const slow = $('brake'); slow.addEventListener('pointerdown', e => { slow.setPointerCapture((e as PointerEvent).pointerId); brake = true; beep(240, 0.12, 0.025, 170) }, { signal }); for (const k of ['pointerup', 'pointercancel']) slow.addEventListener(k, () => { brake = false }, { signal }); addEventListener('keydown', e => { if (e.code === 'KeyS') brake = true }, { signal }); addEventListener('keyup', e => { if (e.code === 'KeyS') brake = false }, { signal }); addEventListener('blur', () => { brake = false }, { signal })

  const el = (tag: string, cls: string) => { const n = document.createElement(tag); n.className = cls; return n }
  const amber = el('span', 'ms-amber'), cable = el('span', 'ms-obat'), bob = el('span', 'ms-bandul'), dot = el('i', ''), mark = el('span', 'ms-mark maju'); bob.append(dot); $('ms-world').replaceChildren(amber, cable, bob, mark)
  const hud = $('ms-hud'); let hearts: HTMLElement[] = []; const p = new THREE.Vector3(), back = new THREE.Vector3(), eul = new THREE.Euler(0, 0, 0, 'YXZ')

  run.on = {
    knock: what => { hurtSound(); if (what === 'tembak') { amberT = 1; msg(t('m32.hit'), false, 1.8) } else { for (let i = 0; i < 6; i++) fx.snow(run.load.x, run.load.y, run.load.z, 0, 0, 9); msg(t('m32.knock'), false, 1.8) } rig.shake = Math.max(rig.shake, 0.7); buzz([70, 40, 60]) },
    cut: () => { beep(1200, 0.5, 0.06, 90); hurtSound(); msg('', false, 0); buzz([90, 50, 200]); failed = true; out = -2.8; radio.clear() },
    enemy: () => { say(['3.2-06'], true); beep(520, 0.2, 0.05, 390); flyby() },
    down: i => { fx.kill(run.foes[i].pos) },
    fire: n => { beepT = 0; inside = false; beep(392, 0.4, 0.05, 523); if (n === 1) { say(['3.2-07'], true); msg(t('m32.ring'), true, 3) } if (n === 2) say(['3.2-08'], true) },
    dodge: n => { flyby(); beep(880, 0.16, 0.05, 1760); buzz(30); if (run.fired >= 2 || n >= run.tune.shots) say(['3.2-09'], true) },
    leave: () => { say(['3.2-09']) },
    calm: () => { msg(t('m32.home'), true, 4); beep(700, 0.2, 0.04, 1050) },
    out: () => { host.scene.warm('3.2-tutup', true); out = 0.01; hud.classList.remove('on'); beep(880, 0.2, 0.05, 1760); buzz([40, 40, 80]) },
  }
  function squad(dt: number) {
    const time = rig!.time, war = run.phase === 'musuh' && run.fired < run.tune.shots
    team.forEach((j, i) => { const s = run.s + (war ? 210 + i * 45 + 70 * Math.sin(time * 0.5 + i * 2) : 120 + (i >> 1) * 50), a = at(s, (i % 2 ? 1 : -1) * (war ? 60 + 30 * Math.sin(time * 0.7 + i) : 52)), b = at(s + 60), turn = Math.atan2(Math.sin(b.yaw - a.yaw), Math.cos(b.yaw - a.yaw)); j.group.visible = run.phase !== 'putus' && run.phase !== 'selesai'; j.trail.visible = false; j.group.position.set(a.x, 128 + i * 6 + Math.sin(time + i * 1.7) * 4, a.z); j.group.rotation.copy(eul.set(0, a.yaw, THREE.MathUtils.clamp(turn * 3, -0.8, 0.8) + (war ? Math.sin(time * 1.1 + i) * 0.5 : 0.04 * Math.sin(time + i)))); j.trailStep(dt); j.u.uBurn.value = war ? 0.7 : 0.25; j.u.uGround.value.y = Math.max(0, heightAt(a.x, a.z)); if (war && Math.random() < dt * 1.2) fx.flare(j.group.position) })
  }
  /** di atas geladak: Camar meluncur masuk, melayang, menurunkan bebannya, lalu naik pelan */
  function lower() { const s = at(SHIP.s), k = 1 - smooth(0, 1.6, run.t), up = smooth(3.1, 6, run.t); hover.copy(view.pad); hover.y += 34 - 7 * smooth(1.2, 2.3, run.t) + 40 * up; hover.x += Math.sin(s.yaw) * 95 * k; hover.z += Math.cos(s.yaw) * 95 * k; jet.group.position.copy(hover); jet.group.rotation.set(0.12 * k * (1 - k) * 4, s.yaw, 0.015 * Math.sin(run.t * 1.4)) }
  function step(dt: number, inp: Input) {
    if (mode === 'latar') { rig!.orbit(dt, run.f.pos.y - 6); rig!.pose(dt); engines(dt); jet.trail.visible = false; view.step(run, dt, rig!.time, rope()); squad(dt); fx.step(dt); return }
    if (!auto && !q.has('sim')) run.brake = brake
    run.step(dt, inp); const { f } = run; rig!.pose(dt); engines(dt); if (run.phase === 'selesai') lower(); jet.trail.visible = false; rig!.tick(dt); view.step(run, dt, rig!.time, rope()); squad(dt); water(0.07)
    if (run.phase === 'jalan') { if (run.time > 3) say(['3.2-03']); if (run.s > LEFT) { say(['3.2-04', '3.2-05']); if (warned !== 'kiri') { warned = 'kiri'; msg(t('m32.left'), true, 3) } } }
    const n = run.shot; orb.visible = !!n; if (n) { orb.position.copy(n.pos); if (Math.random() < 0.6) fx.flare(n.pos) } if (!!n?.live !== alarm) danger((alarm = !!n?.live))
    if (n?.live) { if ((beepT -= dt) < 0) { beepT = run.now ? 0.075 : Math.min(0.5, Math.max(0.11, n.tti * 0.2)); if (run.now) beep(1760, 0.055, 0.06); else beep(880, 0.05, 0.035) } if (run.now && !inside) { inside = true; buzz(70) } }
    // karang di depan: sebut sisi yang aman, selama pemain belum pernah dibiarkan sendiri
    const side = run.phase === 'jalan' || run.phase === 'pulang' ? Math.sign(run.safeAt(run.s + 40)) : 0; if (side && !rig!.talking && run.tune.cue && Math.abs(run.lat - run.safeAt(run.s + 40)) > 34) msg(t(side < 0 ? 'm32.rockL' : 'm32.rockR'), false, 0.7)
    uniforms.uClear.value = 0.42 - 0.12 * smooth(2000, 7000, run.s); amberT = Math.max(0, amberT - dt / 1.8)
    if (out < 0 && (out += dt) >= 0) { out = 0; radio.clear(); hud.classList.remove('on'); host.fail(0, 'm32.cut', run.checkpoint ? (`m32.a${run.checkpoint}` as 'm32.a1') : undefined) }
    else if (out > 0 && (out += dt) > 4.2 && (!radio.busy || out > 12)) { out = 0; host.win({ time: run.time, stars: [true, run.knocks === 0, run.taken === 0] }) }
    void f
  }
  function draw() {
    const on = mode === 'main', live = on && run.flying, { f } = run, { pin } = rig!, ringing = live && !!run.shot?.live && run.shot.tti < 2.6
    if (on && run.phase === 'selesai') { const c = rig!.camera, s = at(SHIP.s); c.position.set(view.pad.x - Math.cos(s.yaw) * 68 - Math.sin(s.yaw) * 46, 50 + run.t * 1.5, view.pad.z + Math.sin(s.yaw) * 68 - Math.cos(s.yaw) * 46); c.lookAt(p.copy(view.pad).setY(40)); c.fov = 52; rig!.lens(); rig!.reticle(false) }
    else if (on) { rig!.chase(); const c = rig!.camera; back.set(0, 0, 1).applyQuaternion(c.quaternion); c.position.addScaledVector(back, 48); c.position.y = Math.max(c.position.y + 13, heightAt(c.position.x, c.position.z) + 6); c.rotateX(-0.215); rig!.lens(); rig!.reticle(live && !ringing) }
    document.body.classList.toggle('ms-ring', ringing); document.body.classList.toggle('ms-film', on && run.phase === 'selesai')
    if (hearts.length !== run.tune.hp) { hearts = Array.from({ length: run.tune.hp }, () => document.createElement('i')); $('hp').replaceChildren(...hearts) } hearts.forEach((h, i) => { h.className = i < run.hp ? 'on' : '' })
    cable.hidden = bob.hidden = !live; cable.textContent = t('m32.cable'); dot.style.left = `${50 + THREE.MathUtils.clamp(run.sway / 0.9, -1, 1) * 46}%`; bob.classList.toggle('hot', Math.abs(run.sway) > 0.42); amber.style.opacity = on ? (amberT * 0.8).toFixed(3) : '0'
    mark.hidden = !(live && run.phase === 'pulang'); if (!mark.hidden) { mark.textContent = `Meridian ${Math.max(0, Math.round((SHIP.s - run.s) / 100) / 10).toFixed(1)} km`; pin(mark, p.copy(view.pad).setY(150), true, SIDE) }
    const r = ringOf(); for (const k in rings) rings[k].ring.visible = false; if (ringing) { r.ring.visible = true; onScreen(rig!.camera, p.copy(f.pos).lerp(run.load, 0.45), back); r.uniforms.uAt.value.set(back.x, back.y); r.uniforms.uTti.value = Math.max(0, run.shot!.tti) }
    slow.className = `ngarai${run.brake ? ' on' : ''}`; rig!.draw(cold); if (live && run.tune.cue && run.now && (failed || run.fired === 1)) $('fire').className = 'now'
  }
  function begin(quick: boolean, from = 0) {
    mode = 'main'; rig!.paused = false; out = amberT = 0; brake = false; warned = ''; if (!from) failed = false; run.reset(savedLevel(), from); input.top = false; input.used = false; jet.group.visible = true
    rig!.snap(); rig!.clear(); if (!quick) rig!.forget(); hud.classList.add('on'); startMusic(); buzz(20); msg(t(from === 1 ? 'm32.ring' : 'm32.first'), true, 4.5)
  }
  const api: MissionStage = {
    idle() { mode = 'latar'; water(0); rig.paused = false; hud.classList.remove('on'); rig.clear(); run.reset(savedLevel()); out = 0; jet.group.visible = true; if (alarm) danger((alarm = false)); rig.snap(); rig.orbit(0, run.f.pos.y - 6) },
    start: (_, quick) => begin(quick, num('dari', 0)), retry: () => begin(true, run.checkpoint), pause(on) { rig.paused = on; if (on) { water(0); brake = false } },
  }
  const bot = (name: string | null) => makePilot(run, HABITS[name ?? 'biasa'] ?? HABITS.biasa, () => { run.swing() })
  let auto: ReturnType<typeof bot> | null = null
  // ?misi=3.2&langsung=1&dari=1 : mulai saat musuh datang (2 = sesudahnya). &jarak=2500, &tembak=0.7 (sisa detik), atau &akhir=3 : bekukan gambar di sana
  if (q.has('jarak') || q.has('tembak') || q.has('akhir')) {
    document.body.classList.add('ms-fly'); begin(false, num('dari', 0)); const pilot = bot(q.get('pilot') ?? 'rapi'); host.fail = () => {}; host.win = () => {}
    for (let i = 0; i < 60 * 300; i++) { rig.time = uniforms.uTime.value += 1 / 60; auto = pilot; step(1 / 60, pilot(1 / 60)); if (i % 6 === 0) rig.chase(); if (q.has('tembak') ? !!run.shot?.live && run.shot.tti < num('tembak', 1) : q.has('akhir') ? run.phase === 'selesai' && run.t > num('akhir', 0) : run.s >= num('jarak', 0)) break }
    draw(); document.body.dataset.ready = JSON.stringify({ phase: run.phase, s: Math.round(run.s), lat: Math.round(run.lat), y: Math.round(run.f.pos.y), hp: run.hp, sway: +run.sway.toFixed(2), tris: rig.renderer.info.render.triangles, calls: rig.renderer.info.render.calls }); return { idle() {}, start() {}, retry() {}, pause() {} }
  }
  auto = q.has('pilot') ? bot(q.get('pilot')) : null; api.idle()
  rig.run({
    speed: num('cepat', 1), step: dt => step(dt, auto && mode === 'main' ? auto(dt) : input), frame: draw, playing: () => mode === 'main', quiet: () => mode === 'latar' || run.phase === 'selesai', burn: () => run.f.burn - 0.3 * run.slow,
    state: () => ({ misi: '3.2', mode, phase: run.phase, time: +run.time.toFixed(1), s: Math.round(run.s), lat: Math.round(run.lat), y: Math.round(run.f.pos.y), hp: run.hp, sway: +run.sway.toFixed(2), fired: run.fired, dodged: run.dodged, taken: run.taken, knocks: run.knocks, tti: +(run.shot?.live ? run.shot.tti : 9).toFixed(2), checkpoint: run.checkpoint, yaw: +run.f.yaw.toFixed(2), slow: +run.slow.toFixed(2) }),
  })
  return api
}
