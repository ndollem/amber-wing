// Tempat uji berangin untuk Alap Mk II: laut di tengah topan, gerbang rapat dan jauh, hembusan dari samping, dan kapal yang muncul mendadak. Bukan misi cerita; hanya tampil selama masa uji. Aturannya di topan.ts.
import * as THREE from 'three'
import { level as savedLevel } from '../../difficulty'
import { onScreen } from '../../enemies'
import type { Input } from '../../flight'
import { t } from '../../i18n'
import { ALAP2, titikSayap } from '../../pesawat/fase3/alap2'
import { makeRing } from '../../ring'
import { beep, boom, buzz, danger, flyby, hurtSound, startMusic, water } from '../../sound'
import { $ } from '../../stage'
import { heightAt } from '../../world'
import { makeRain } from '../clouds'
import { makeGate } from '../m11/view'
import { hullMat, seed } from '../m21/view'
import type { MissionHost, MissionStage } from '../missions'
import { PipitEngine } from '../pipit'
import { makeRig } from '../rig'
import { makeArmada } from './armada'
import { GATES, HABITS, Topan, at, makePilot, sea } from './topan'

export function load(host: MissionHost): MissionStage | null {
  const { radio, signal } = host, q = new URLSearchParams(location.search), num = (k: string, d: number) => Number(q.get(k) ?? d)
  let mode: 'latar' | 'main' = 'latar', out = 0, amberT = 0, beepT = 0, inside = false, alarm = false, built = ''
  const run = new Topan(savedLevel()), cold = new PipitEngine()
  const rig = makeRig(host, { shape: sea, bare: () => true, snow: true, skin: ALAP2, size: 1.7, theme: 'badai', flight: () => run.f, canRoll: () => mode === 'main' && run.phase === 'terbang', rolled: () => run.rolled(), urgent: () => !!run.shot?.live && run.shot.tti < 2.6 })
  if (!rig) return null
  const { scene, uniforms, jet, fx, input, msg } = rig, rain = makeRain(scene, uniforms); uniforms.uClear.value = 0.4
  const rings: Record<string, ReturnType<typeof makeRing>> = {}, ringOf = () => (rings[run.level] ??= (() => { const r = makeRing(uniforms, run.tune); r.ring.frustumCulled = false; r.ring.renderOrder = 12; r.ring.visible = false; scene.add(r.ring); return r })())
  const ship = new THREE.Mesh(seed(), hullMat(uniforms, false)); ship.scale.setScalar(13); ship.renderOrder = 6; ship.rotation.order = 'YXZ'; ship.frustumCulled = false; ship.visible = false; scene.add(ship)
  const glow = (a: number, b: number, c: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(a, b, c, THREE.LinearSRGBColorSpace), toneMapped: false }), orb = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), glow(1, 0.93, 0.7)), halo = new THREE.Mesh(orb.geometry, glow(0.95, 0.62, 0.17)); halo.material.side = THREE.BackSide; halo.scale.setScalar(1.7); orb.scale.setScalar(3.4); orb.add(halo); orb.visible = false; scene.add(orb)
  // feri dan perahu nelayan yang mengungsi: di antara jalur dan pulau batu, tidak menghalangi gerbang
  const armada = makeArmada(scene, uniforms, ([[2700, -150, true], [2560, 110], [2900, -95], [3080, 150], [6050, 120, true], [5880, -110], [6250, -140], [6330, 95], [8700, -120], [8850, 130]] as [number, number, boolean?][]).map(([s, lat, feri]) => { const q = at(s, lat); return { feri, x: q.x, z: q.z, yaw: q.yaw + Math.PI + (feri ? 0.35 : 0.8 * Math.sin(s)) } }))
  let gates: ReturnType<typeof makeGate>[] = []
  const build = () => { if (built === run.level) return; built = run.level; for (const g of gates) { scene.remove(g.mesh); g.mesh.geometry.dispose() } const all = GATES.map(g => ({ ...at(g.s, g.lat), y: g.y, s: g.s })), w = run.tune.gate; gates = all.map((g, i) => makeGate(scene, uniforms, g as never, all[i + 1] as never, { half: w, high: w })) }
  document.body.classList.add('ms-sneak', 'ms-topan'); signal.addEventListener('abort', () => { document.body.classList.remove('ms-sneak', 'ms-topan', 'ms-ring'); danger(false); water(0) })

  const el = (tag: string, cls: string) => { const n = document.createElement(tag); n.className = cls; return n }
  const amber = el('span', 'ms-amber'), label = el('span', 'ms-obat'), bob = el('span', 'ms-bandul'), dot = el('i', ''), count = el('span', 'ms-hitung'); bob.append(dot); $('ms-world').replaceChildren(amber, label, bob, count)
  const hud = $('ms-hud'), p = new THREE.Vector3(), back = new THREE.Vector3(), w = new THREE.Vector3()
  run.on = {
    gate: ok => { beep(ok ? 990 : 420, 0.07, 0.035, ok ? 1320 : 380); buzz(ok ? 15 : [30, 30, 30]) },
    gust: dir => { msg(t(dir > 0 ? 'topan.kanan' : 'topan.kiri'), false, 2.2); beep(150, 0.7, 0.05, 90); buzz([40, 30, 80]) },
    omen: () => { beep(1500, 0.22, 0.018, 2300) }, // kilatan di sayap, dengan denting yang hampir tidak terdengar. Tidak ada tulisan
    foe: () => { beep(520, 0.2, 0.05, 390) }, fire: () => { beepT = 0; inside = false; beep(392, 0.4, 0.05, 523) },
    dodge: () => { flyby(); beep(880, 0.16, 0.05, 1760); buzz(30) },
    hit: () => { hurtSound(); amberT = 1; rig.shake = 1; buzz([90, 40, 90]); msg(t('topan.kena'), false, 1.6) },
    done: () => { out = 0.01; hud.classList.remove('on'); beep(880, 0.2, 0.05, 1760); buzz([40, 40, 80]) },
  }
  function wings() { const u = jet.u as typeof jet.u & Record<'uSayap' | 'uNyala' | 'uKilat', { value: number }>; u.uSayap.value = run.sayap; u.uNyala.value = run.nyala; u.uKilat.value = run.kilat ? 1 - run.kilat : 0; const e = titikSayap(ALAP2.ujung!, run.sayap); for (let i = 0; i < 3; i++) jet.tip[i] = e[i] }
  let bolt = 4
  function step(dt: number, inp: Input) {
    const { f } = run; if ((bolt -= dt) < 0) { bolt = 6 + Math.random() * 7; const a = Math.random() * 6.28; uniforms.uFlash.value.set(f.pos.x + Math.cos(a) * 700, 420, f.pos.z + Math.sin(a) * 700, 0.9); boom('kill', [f.pos.x + Math.cos(a) * 1500, 300, f.pos.z + Math.sin(a) * 1500]) }
    if (mode === 'latar') { rig!.orbit(dt, f.pos.y - 6); rig!.pose(dt); wings(); jet.trail.visible = false; rain(0.5, w.set(0, 0, 0)); fx.step(dt); return }
    run.step(dt, inp); wings(); rig!.pose(dt); jet.trail.visible = run.sayap > 0.4; rig!.tick(dt); const g = Math.abs(run.wind) / run.tune.gust; water(0.08 + g * 0.35); if (g > 0.3) rig!.shake = Math.max(rig!.shake, 0.16 + 0.12 * g)
    rain(0.45 + 0.55 * Math.min(1, g), w.copy(f.vel).multiplyScalar(0.6).add(p.set(-Math.cos(run.road), 0, Math.sin(run.road)).multiplyScalar(run.wind * 6)))
    const e = run.foe; ship.visible = !!e; if (e) { ship.position.copy(e.pos); ship.rotation.set(0, e.yaw, Math.sin(rig!.time * 0.9) * 0.15) }
    const n = run.shot; orb.visible = !!n; if (n) { orb.position.copy(n.pos); if (Math.random() < 0.6) fx.flare(n.pos) } if (!!n?.live !== alarm) danger((alarm = !!n?.live))
    if (n?.live) { if ((beepT -= dt) < 0) { beepT = run.now ? 0.075 : Math.min(0.5, Math.max(0.11, n.tti * 0.2)); if (run.now) beep(1760, 0.055, 0.06); else beep(880, 0.05, 0.035) } if (run.now && !inside) { inside = true; buzz(70) } }
    amberT = Math.max(0, amberT - dt / 1.8); if (out > 0 && (out += dt) > 2.4) { out = 0; host.win({ time: run.time, stars: [true, run.missed === 0, run.hits === 0] }) }
  }
  function draw() {
    const on = mode === 'main', live = on && run.phase === 'terbang', ringing = live && !!run.shot?.live && run.shot.tti < 2.6; if (on) { rig!.chase(); rig!.reticle(live && !ringing) }
    armada(rig!.time, rig!.camera.position); gates.forEach((g, i) => { g.u.uState.value = live && i === run.next ? 1 : 0; g.mesh.visible = !live || i >= run.next - 1 })
    document.body.classList.toggle('ms-ring', ringing); amber.style.opacity = on ? (amberT * 0.8).toFixed(3) : '0'
    label.hidden = bob.hidden = count.hidden = !live; label.textContent = t('topan.angin'); dot.style.left = `${50 + THREE.MathUtils.clamp(run.wind / 80, -1, 1) * 46}%`; bob.classList.toggle('hot', Math.abs(run.wind) > run.tune.gust * 0.3); count.textContent = t('topan.gerbang', { n: run.passed, of: GATES.length })
    const r = ringOf(); for (const k in rings) rings[k].ring.visible = false; if (ringing) { r.ring.visible = true; onScreen(rig!.camera, p.copy(run.f.pos), back); r.uniforms.uAt.value.set(back.x, back.y); r.uniforms.uTti.value = Math.max(0, run.shot!.tti) }
    rig!.draw(cold); if (live && run.tune.cue && run.now) $('fire').className = 'now'
  }
  function begin(quick: boolean) {
    mode = 'main'; rig!.paused = false; out = amberT = 0; run.reset(savedLevel()); build(); input.top = false; input.used = false; ship.visible = orb.visible = false; jet.group.visible = true
    rig!.snap(); rig!.clear(); if (!quick) rig!.forget(); radio.clear(); hud.classList.add('on'); startMusic(); buzz(20); msg(t('topan.awal'), true, 4.5)
  }
  const api: MissionStage = {
    idle() { mode = 'latar'; water(0); rig.paused = false; hud.classList.remove('on'); rig.clear(); run.reset(savedLevel()); build(); out = 0; ship.visible = orb.visible = false; if (alarm) danger((alarm = false)); rig.snap(); rig.orbit(0, run.f.pos.y - 6) },
    start: (_, quick) => begin(quick), retry: () => begin(true), pause(on) { rig.paused = on; if (on) water(0) },
  }
  const bot = (name: string | null) => makePilot(run, HABITS[name ?? 'biasa'] ?? HABITS.biasa, () => { if (run.f.roll()) run.rolled() })
  let auto: ReturnType<typeof bot> | null = null
  // ?misi=3.3-uji&langsung=1&jarak=1600 : bekukan gambar di sana. &kilat=0.5 : saat kilatan firasat pertama. &tembak=0.6 : saat cincin
  if (q.has('jarak') || q.has('kilat') || q.has('tembak')) {
    document.body.classList.add('ms-fly'); begin(false); const pilot = bot(q.get('pilot') ?? 'rapi'); host.win = () => {}
    for (let i = 0; i < 60 * 300; i++) { rig.time = uniforms.uTime.value += 1 / 60; step(1 / 60, pilot(1 / 60)); if (i % 6 === 0) rig.chase(); if (q.has('kilat') ? run.kilat > 0 && run.kilat < num('kilat', 0.5) : q.has('tembak') ? !!run.shot?.live && run.shot.tti < num('tembak', 1) : run.s >= num('jarak', 0)) break }
    draw(); document.body.dataset.ready = JSON.stringify({ s: Math.round(run.s), lat: Math.round(run.lat), laju: Math.round(run.f.speed), sayap: +run.sayap.toFixed(2), nyala: +run.nyala.toFixed(2), wind: Math.round(run.wind), tris: rig.renderer.info.render.triangles, calls: rig.renderer.info.render.calls }); return { idle() {}, start() {}, retry() {}, pause() {} }
  }
  auto = q.has('pilot') ? bot(q.get('pilot')) : null; api.idle()
  rig.run({
    speed: num('cepat', 1), step: dt => step(dt, auto && mode === 'main' ? auto(dt) : input), frame: draw, playing: () => mode === 'main', quiet: () => mode === 'latar' || run.phase === 'selesai', burn: () => run.f.burn,
    state: () => ({ misi: '3.3-uji', mode, phase: run.phase, time: +run.time.toFixed(1), s: Math.round(run.s), lat: Math.round(run.lat), y: Math.round(run.f.pos.y), laju: Math.round(run.f.speed), sayap: +run.sayap.toFixed(2), nyala: +run.nyala.toFixed(2), wind: Math.round(run.wind), passed: run.passed, hits: run.hits, dodged: run.dodged, tanah: Math.round(heightAt(run.f.pos.x, run.f.pos.z)) }),
  })
  return api
}
