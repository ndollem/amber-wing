// Misi 2.2 Jembatan Udara: mengawal pengungsi menyeberangi kaldera. Aturannya di airlift.ts, gambarnya di view.ts.
import * as THREE from 'three'
import { level as savedLevel } from '../../difficulty'
import { onScreen } from '../../enemies'
import type { Input } from '../../flight'
import { t } from '../../i18n'
import { makeJet } from '../../jet'
import { EKOR } from '../../pesawat/bentuk'
import { makeRing } from '../../ring'
import { cincin } from '../../tombol'
import { beep, boom, buzz, danger, flyby, hurtSound, launch, startMusic } from '../../sound'
import { $ } from '../../stage'
import { heightAt } from '../../world'
import { inMirror, makeMirror } from '../mirror'
import type { MissionHost, MissionStage } from '../missions'
import { PipitEngine } from '../pipit'
import { tambahJatuh } from '../save'
import { makeRig } from '../rig'
import { Airlift, MISSILES } from './airlift'
import { CRATER, LONG, RIM, barren, caldera } from './caldera'
import { HABITS, makePilot } from './pilot'
import { makeCaldera } from './view'

const PAINT = EKOR, NAME = { raka: 'Raka', togar: 'Togar' }
/** penanda di tepi layar tidak boleh menimpa panel kiri dan tombol kanan */
const SIDE: [number, number] = [150, 84]

export function load(host: MissionHost): MissionStage | null {
  const { radio, signal } = host, q = new URLSearchParams(location.search), num = (k: string, d: number) => Number(q.get(k) ?? d)
  let mode: 'latar' | 'main' = 'latar', out = 0, beepT = 0, inside = false, failed = false, alarm = false, amberT = 0, rumble = 0, lockT = 0
  const lift = new Airlift(savedLevel()), cold = new PipitEngine()
  const rig = makeRig(host, { shape: caldera, bare: barren, skin: 'alap', size: 1.75, dune: { h: 62, x: RIM.x, z: RIM.z, r: RIM.r + 500 }, flight: () => lift.f, canRoll: () => mode === 'main' && lift.phase === 'terbang', rolled: () => lift.rolled(), missile, urgent: () => (lift.shot?.live ? lift.shot.tti < 2.6 : false) })
  if (!rig) return null
  const { scene, uniforms, jet, fx, input, msg, say } = rig, view = makeCaldera(scene, uniforms, fx), mirror = makeMirror(scene, uniforms, [scene.children[0], scene.children.find(o => o.renderOrder === 2)!]); for (const s of view.ships) inMirror(s)
  const jets = lift.mates.map(m => { const j = makeJet(scene, uniforms, 'senior', PAINT[m.who]); j.group.scale.setScalar(1.95); return j }), pool = Array.from({ length: 8 }, () => { const m = jet.buildMissile(); m.scale.setScalar(2.4); m.visible = false; scene.add(m); return { m, puff: 0 } })
  const rings: Record<string, ReturnType<typeof makeRing>> = {}, ringOf = () => (rings[lift.level] ??= (() => { const r = makeRing(uniforms, lift.tune); r.ring.frustumCulled = false; r.ring.renderOrder = 12; r.ring.visible = false; scene.add(r.ring); return r })())
  const glow = (a: number, b: number, c: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(a, b, c, THREE.LinearSRGBColorSpace), toneMapped: false }), orb = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), glow(1, 0.93, 0.7)), halo = new THREE.Mesh(orb.geometry, glow(0.95, 0.62, 0.17)); halo.material.side = THREE.BackSide; halo.scale.setScalar(1.7); orb.scale.setScalar(3.2); orb.add(halo); orb.visible = false; inMirror(orb); scene.add(orb)
  document.body.classList.add('ms-lift'); signal.addEventListener('abort', () => { document.body.classList.remove('ms-lift', 'ms-hunted', 'ms-ring'); $('rear').className = 'ngarai'; danger(false); radio.patient = false }); radio.patient = true

  // --- HUD
  const el = (cls: string, text = '') => { const n = document.createElement('span'); n.className = cls; n.textContent = text; return n }
  const amber = el('ms-amber'), panel = el('ms-convoy'), road = el('ms-road'), here = document.createElement('i'), tags = [...lift.mates.map(m => { const n = el('ms-tag', NAME[m.who]); n.style.setProperty('--who', PAINT[m.who]); return n })], plane = el('ms-tag', 'Laras'), foes = Array.from({ length: 12 }, () => el('ms-foe')), lock = el('ms-lock'), crater = el('ms-mark ms-cut'), come = el('ms-mark ms-come')
  plane.style.setProperty('--who', '#f3b27a'); lock.append(document.createElement('b')); road.append(here)
  const cells = lift.haulers.map((_, i) => { const n = document.createElement('i'); n.textContent = String(i + 1); panel.append(n); return n }); $('ms-world').replaceChildren(amber, ...foes, ...tags, plane, lock, crater, come, panel, road)
  const hud = $('ms-hud'), isi = cincin('missile', MISSILES); let hearts: HTMLElement[] = [], arrive = 0; const from = new THREE.Vector3()

  function missile() { if (mode !== 'main' || rig!.paused) return; if (!lift.fire()) beep(220, 0.1, 0.04) }
  lift.on = {
    wave: (n, count, at) => { from.copy(at); arrive = 5.5; beep(392, 0.25, 0.05, 523); msg(t('m22.wave', { n: count }), false, 2.4); if (n === 0) say(['2.2-06']); if (n === 1) say(['2.2-08', '2.2-09']) },
    down: (e, by) => { tambahJatuh(); view.shatter(e); fx.air(e.pos.x, e.pos.y, e.pos.z); boom('air', [e.pos.x, e.pos.y, e.pos.z]); if (by === 'togar') say(['2.2-07']); else { msg(t('m22.down'), true, 1); buzz(40) } },
    lure: n => { beep(660 + n * 90, 0.14, 0.05, 990 + n * 90); msg(t(n > 1 ? 'm22.lureN' : 'm22.lure', { n }), true, 1.8); buzz(30) },
    fire: () => { beepT = 0; inside = false; beep(392, 0.4, 0.05, 523) },
    dodge: () => { flyby(); beep(880, 0.16, 0.05, 1760); buzz(30); rig.shake = Math.max(rig.shake, 0.25) },
    hit: () => { hurtSound(); amberT = 1; rig.shake = 0.8; buzz([120, 50, 160]); if (lift.hp > 0) msg(t('m22.hit'), false, 1.6) },
    stray: () => { beep(262, 0.6, 0.05, 131); msg(t('m22.stray'), false, 2) },
    lost: n => { beep(262, 1.8, 0.05, 131); buzz([80, 60, 200]); if (n < 2) msg(t('m22.lost'), false, 3) },
    launch: () => { launch() },
    follow: () => say(['2.2-10', '2.2-11']), far: () => { say(['2.2-12']); msg(t('m22.goal'), true, 4) }, crater: () => say(['2.2-13', '2.2-14']),
    fail: () => { failed = true; radio.clear(); out = -2.8; if (lift.phase === 'terbungkus') beep(262, 1.8, 0.05, 131) },
    out: () => { host.scene.warm('2.2-tutup', true); out = 0.01; hud.classList.remove('on'); beep(880, 0.2, 0.05, 1760); buzz([40, 40, 80]); say([lift.lost ? '2.2-16' : '2.2-15'], true) },
  }

  const p = new THREE.Vector3(), v = new THREE.Vector3()
  function step(dt: number, inp: Input) {
    if (mode === 'latar') { rig!.orbit(dt, lift.f.pos.y - 6); rig!.pose(dt); jet.trail.visible = false; for (const j of jets) j.group.visible = j.trail.visible = false; view.step(null, dt, rig!.time); fx.step(dt); return }
    lift.step(dt, inp); const { f } = lift
    rig!.pose(dt); jet.trail.visible = lift.phase === 'terbang'; rig!.tick(dt); view.step(lift, dt, rig!.time)
    lift.mates.forEach((m, i) => { const j = jets[i]; j.group.visible = m.pos.distanceTo(f.pos) < 3200; j.group.position.copy(m.pos); j.group.rotation.set(m.pitch, m.yaw, m.bank); j.trailStep(dt); j.trail.visible = false; j.u.uBurn.value = 0.45; j.u.uGround.value.y = Math.max(0, heightAt(m.pos.x, m.pos.z)) })
    pool.forEach((o, i) => { const m = lift.rockets[i]; o.m.visible = !!m; if (m) { o.m.position.copy(m.pos); o.m.lookAt(v.copy(m.pos).sub(m.dir)); if ((o.puff += dt) > 0.018) { o.puff = 0; fx.trail(m.pos) } } })
    const n = lift.shot; orb.visible = !!n; if (n) { orb.position.copy(n.pos); if (Math.random() < 0.6) fx.flare(n.pos) }
    if (!!n?.live !== alarm) danger((alarm = !!n?.live))
    if (n?.live) { if ((beepT -= dt) < 0) { beepT = lift.now ? 0.075 : Math.min(0.5, Math.max(0.11, n.tti * 0.2)); if (lift.now) beep(1760, 0.055, 0.06); else beep(880, 0.05, 0.035) } if (lift.now && !inside) { inside = true; buzz(70) } }
    if (lift.lock >= 1 && lockT < 1) beep(1320, 0.05, 0.03); lockT = lift.lock
    // kawah bergemuruh sebelum menyembur, dan mengguncang jet di dalam uapnya
    const near = Math.hypot(f.pos.x - CRATER.x, f.pos.z - CRATER.z); if (lift.steam.soon && near < 1300 && (rumble -= dt) < 0) { rumble = 0.35; beep(62, 0.4, 0.05, 48) } if (lift.steam.k > 0.4 && near < 190) rig!.shake = Math.max(rig!.shake, 0.4)
    amberT = Math.max(0, amberT - dt / 2.6); arrive = Math.max(0, arrive - dt)
    if (out < 0 && (out += dt) >= 0) { out = 0; radio.clear(); hud.classList.remove('on'); host.fail(0, lift.phase === 'habis' ? 'm22.fail' : 'm21.wrapped', lift.checkpoint ? 'm22.again' : undefined) }
    else if (out > 0) { out += dt; if (out > 18 || (out > 3 && !radio.busy)) { out = 0; host.win({ stars: [true, lift.lost === 0, lift.lured >= 5] }) } }
  }

  function draw() {
    const on = mode === 'main', live = on && lift.phase === 'terbang', { f } = lift, { pin } = rig!, ringing = live && !!lift.shot?.live && lift.shot.tti < 2.6
    if (on) { rig!.chase(); rig!.reticle(live && !ringing) }
    document.body.classList.toggle('ms-hunted', live && lift.foes.length > 0); document.body.classList.toggle('ms-ring', ringing)
    if (hearts.length !== lift.tune.hp) { hearts = Array.from({ length: lift.tune.hp }, () => document.createElement('i')); $('hp').replaceChildren(...hearts) } hearts.forEach((h, i) => { h.className = i < lift.hp ? 'on' : '' })
    const full = lift.phase === 'terbungkus' ? Math.min(1, lift.t * 0.55) : 0; amber.style.opacity = on ? Math.min(1, amberT * 0.8 + full).toFixed(3) : '0'; amber.style.setProperty('--in', `${Math.round(66 - full * 40)}%`)
    panel.hidden = road.hidden = !live; here.style.left = `${Math.min(100, (lift.s / LONG) * 100).toFixed(1)}%`
    cells.forEach((n, i) => { const h = lift.haulers[i], harm = !h.lost && lift.foes.some(e => e.harm) && i === (lift.haulers[2].lost ? 1 : 2); n.className = h.lost ? 'lost' : harm ? 'harm' : ''; n.style.setProperty('--w', `${Math.round(Math.min(1, h.wrap) * 100)}%`) })
    lift.mates.forEach((m, i) => { if (!live || ringing || m.pos.distanceTo(f.pos) > 900) tags[i].hidden = true; else pin(tags[i], p.copy(m.pos).setY(m.pos.y + 14), false) })
    const h = lift.haulers[0]; if (!live || ringing || h.pos.distanceTo(f.pos) < 120) plane.hidden = true; else pin(plane, p.copy(h.pos).setY(h.pos.y + 26), true, SIDE)
    foes.forEach((n, i) => { const e = lift.foes[i]; if (!live || !e || e.state === 'jatuh' || e.state === 'pergi' || e === lift.prey) { n.hidden = true; return } pin(n, p.copy(e.pos).setY(e.pos.y + 10), true, SIDE) })
    const prey = live ? lift.prey : null; lock.hidden = !prey; if (prey) { pin(lock, p.copy(prey.pos), false); lock.classList.toggle('on', lift.lock >= 1); lock.style.setProperty('--k', `${Math.round(lift.lock * 100)}%`) }
    // kawah ditunjukkan setelah Bayu tahu mereka mengejarnya
    const st = lift.steam, showC = live && !ringing && lift.tail >= 2 && lift.checkpoint >= 1 && Math.hypot(f.pos.x - CRATER.x, f.pos.z - CRATER.z) > 260; crater.hidden = !showC; if (showC) { const s = t(st.k > 0.4 ? 'm22.steamOn' : st.soon ? 'm22.steamSoon' : 'm22.crater'); if (crater.textContent !== s) crater.textContent = s; crater.classList.toggle('hot', st.k > 0.4 || st.soon); pin(crater, p.set(CRATER.x, 330, CRATER.z), true, SIDE) }
    come.hidden = !(live && arrive > 0 && !lift.foes.some(e => e.state === 'kejar')); if (!come.hidden) { const s = t('m22.come'); if (come.textContent !== s) come.textContent = s; pin(come, lift.foes.length ? p.copy(lift.foes[lift.foes.length - 1].pos) : from, true, SIDE) }
    isi(lift.ammo, lift.reload); $('missile').className = lift.ammo ? (prey && lift.lock >= 1 ? 'now' : '') : 'wait'
    const r = ringOf(); for (const k in rings) rings[k].ring.visible = false; if (ringing) { r.ring.visible = true; onScreen(rig!.camera, f.pos, p); r.uniforms.uAt.value.set(p.x, p.y); r.uniforms.uTti.value = Math.max(0, lift.shot!.tti) }
    rig!.draw(cold)
    if (live && failed && lift.tune.cue && lift.now && !f.rollWait) $('fire').className = 'now'; else if (live && f.rollWait > 0) $('fire').className = 'wait'
    mirror(rig!.renderer, f, live && lift.foes.length > 0, lift.shot?.live ? 'aim' : '', lift.foes.filter(e => e.state === 'kejar').map(e => ({ pos: e.pos, away: 0 })))
  }

  function begin(quick: boolean, again = false) {
    mode = 'main'; rig!.paused = false; out = amberT = arrive = 0; if (!again) failed = false; lift.reset(savedLevel(), again); input.top = false; input.used = false
    rig!.snap(); rig!.clear(); if (!quick) rig!.forget(); for (const j of jets) j.trailReset(); hud.classList.add('on'); startMusic(); buzz(20); if (!again) say(['2.2-05'])
  }
  const api: MissionStage = {
    idle() { mode = 'latar'; rig.paused = false; hud.classList.remove('on'); rig.clear(); lift.reset(savedLevel()); out = 0; if (alarm) danger((alarm = false)); rig.snap(); rig.orbit(0, lift.f.pos.y - 6) },
    start: (_, quick) => begin(quick), retry: () => begin(true, true), pause(on) { rig.paused = on },
  }
  const bot = (name: string | null) => makePilot(lift, HABITS[name ?? 'biasa'] ?? HABITS.biasa, { roll: () => { if (lift.f.roll()) lift.rolled() }, fire: missile })
  // ?misi=2.2&sim=60 : bekukan gambar di detik ke-60. &uap=1 : setelah detik itu, tunggu sampai uapnya menyembur dan jet di dekat kawah. &hilang=1 : 4 detik setelah satu pesawat terbungkus
  if (q.has('sim')) {
    document.body.classList.add('ms-fly'); begin(false); const pilot = bot(q.get('pilot') ?? 'rapi'); let since = -1; host.fail = () => {}
    for (let i = 0; i < 60 * 300; i++) { rig.time = uniforms.uTime.value += 1 / 60; step(1 / 60, pilot(1 / 60)); if (since < 0 && lift.time >= num('sim', 0) && (!q.has('uap') || (lift.steam.k > 0.8 && Math.hypot(lift.f.pos.x - CRATER.x, lift.f.pos.z - CRATER.z) < 700)) && (!q.has('hilang') || lift.lost)) since = 0; if (since >= 0 && (since += 1 / 60) >= num('lagi', 0)) break }
    draw(); if (q.has('lihat')) { const c = lift.haulers[num('lihat', 0)].pos, a = num('sudut', 0.6); rig.camera.position.set(c.x + Math.sin(a) * 120, c.y + 26, c.z + Math.cos(a) * 120); rig.camera.lookAt(c); rig.camera.fov = 46; rig.lens(); rig.draw(cold) }
    document.body.dataset.ready = JSON.stringify({ phase: lift.phase, time: +lift.time.toFixed(1), s: Math.round(lift.s), foes: lift.foes.map(e => e.state[0]).join(''), wrap: lift.haulers.map(h => +h.wrap.toFixed(2)), hp: lift.hp, tris: rig.renderer.info.render.triangles, calls: rig.renderer.info.render.calls })
    return { idle() {}, start() {}, retry() {}, pause() {} }
  }
  const auto = q.has('pilot') ? bot(q.get('pilot')) : null
  api.idle()
  rig.run({
    speed: num('cepat', 1), step: dt => step(dt, auto && mode === 'main' ? auto(dt) : input), frame: draw, playing: () => mode === 'main', quiet: () => mode === 'latar', burn: () => lift.f.burn,
    state: () => ({ misi: '2.2', mode, phase: lift.phase, time: +lift.time.toFixed(1), s: Math.round(lift.s), wave: lift.wave, foes: lift.foes.length, tail: lift.tail, lock: +lift.lock.toFixed(2), ammo: lift.ammo, hp: lift.hp, lost: lift.lost, wrap: lift.haulers.map(h => +h.wrap.toFixed(2)), lured: lift.lured, downed: lift.downed, dodged: lift.dodged, missed: lift.missed, tti: +(lift.shot?.live ? lift.shot.tti : 9).toFixed(2), checkpoint: lift.checkpoint, yaw: +lift.f.yaw.toFixed(2), y: Math.round(lift.f.pos.y) }),
  })
  return api
}
