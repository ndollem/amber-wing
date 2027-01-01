// Misi 1.3 Tiga Lawan Satu: kaca spion, lampu dan nada peringatan, flare, dan duel dengan Raka. Aturannya di duel.ts.
// Misil manusia, jadi TANPA cincin di layar.
import { searah, searahMisil } from '../searah'
import * as THREE from 'three'
import { level as savedLevel } from '../../difficulty'
import type { Input } from '../../flight'
import { t } from '../../i18n'
import { makeJet } from '../../jet'
import { EKOR } from '../../pesawat/bentuk'
import { cincin } from '../../tombol'
import { beep, buzz, danger, flareSound, flyby, hurtSound, launch, startMusic } from '../../sound'
import { $ } from '../../stage'
import { heightAt } from '../../world'
import { RUNWAY, academy, cleared } from '../m11/course'
import type { Rival } from '../m11/race'
import { denah } from '../m11/bangunan'
import { airfield } from '../m11/view'
import { inMirror, makeMirror } from '../mirror'
import type { MissionHost, MissionStage } from '../missions'
import { PipitEngine } from '../pipit'
import { makeProps } from '../props'
import { makeRig, put } from '../rig'
import { Duel, HP, LAST, TURN } from './duel'
import { HABITS, makePilot } from './pilot'

const PAINT: Record<Rival, string> = EKOR, NAME: Record<Rival, string> = { raka: 'Raka', togar: 'Togar', gilang: 'Gilang' }

export function load(host: MissionHost): MissionStage | null {
  const { radio, signal } = host, q = new URLSearchParams(location.search), num = (k: string, d: number) => Number(q.get(k) ?? d)
  let mode: 'latar' | 'main' = 'latar', out = 0, beepT = 0, lit = 0, inside = false, half = false, taught = false, alarm = false
  const duel = new Duel(savedLevel()), cold = new PipitEngine() // Alap baru: mesinnya tidak kepanasan
  const rig = makeRig(host, { shape: academy, bare: cleared, plan: denah(cleared), skin: 'alap', size: 1.75, flight: () => duel.f, canRoll: () => mode === 'main' && duel.phase === 'terbang', rolled: () => duel.rolled(), flare, urgent: () => (duel.near?.tti ?? 9) < 2.4 })
  if (!rig) return null
  const { scene, uniforms, jet, fx, input, msg, say } = rig, hud = $('ms-hud'), mirror = makeMirror(scene, uniforms, [scene.children[0], scene.children.find(o => o.renderOrder === 2)!]) // langit, laut
  makeProps(scene, uniforms, airfield())
  const jets = duel.seniors.map(s => { const j = makeJet(scene, uniforms, 'senior', PAINT[s.who]); j.group.scale.setScalar(2.3); inMirror(j.group); return j })
  const pool = Array.from({ length: 4 }, () => { const m = jet.buildMissile(); m.scale.setScalar(2.6); m.visible = false; inMirror(m); scene.add(m); return { m, id: -1, puff: 0 } })
  let sparks: { pos: THREE.Vector3; vel: THREE.Vector3; t: number }[] = []
  document.body.classList.add('ms-duel'); signal.addEventListener('abort', () => { document.body.classList.remove('ms-duel'); $('rear').className = 'ngarai'; danger(false) })

  // --- HUD
  let ruas = 0, isi: ReturnType<typeof cincin>; const hearts = Array.from({ length: HP }, () => document.createElement('i')); $('hp').replaceChildren(...hearts)
  const el = (cls: string, text = '') => { const n = document.createElement('span'); n.className = cls; n.textContent = text; return n }
  const tags = duel.seniors.map(s => { const n = el('ms-tag', NAME[s.who]); n.style.setProperty('--who', PAINT[s.who]); return n }), lock = el('ms-lock'), lamp = el('ms-lamp'), glass = el('ms-paint')
  lock.append(document.createElement('b')); $('ms-world').replaceChildren(glass, ...tags, lock, lamp)
  /** cat kuning di kaca: beberapa bercak bersudut yang luntur pelan */
  function splat() {
    const spot = (x: number, y: number, s: number) => { const n = document.createElement('i'), a = Array.from({ length: 11 }, (_, i) => { const r = 32 + Math.random() * 18, g = (i / 11) * 6.283; return `${(50 + r * Math.cos(g)).toFixed(0)}% ${(50 + r * Math.sin(g)).toFixed(0)}%` }); n.style.cssText = `left:${x}%;top:${y}%;width:${s}vh;height:${s}vh;clip-path:polygon(${a.join()})`; n.addEventListener('animationend', () => n.remove()); glass.append(n) }
    const x = 25 + Math.random() * 50, y = 34 + Math.random() * 26; spot(x, y, 40); for (let i = 0; i < 6; i++) spot(x + (Math.random() - 0.5) * 46, y + (Math.random() - 0.5) * 56, 5 + Math.random() * 12)
  }

  function flare() {
    if (mode !== 'main' || rig!.paused) return
    if (!duel.flare()) { beep(220, 0.1, 0.04); return }
    flareSound(); buzz(20); const f = duel.f, fx_ = -Math.sin(f.yaw), fz = -Math.cos(f.yaw)
    for (let i = 0; i < 6; i++) { const s = (i - 2.5) * 13; sparks.push({ pos: f.pos.clone(), vel: new THREE.Vector3(fx_ * f.speed * 0.45 - fz * s, 14 - Math.abs(s) * 0.5, fz * f.speed * 0.45 + fx_ * s), t: 0 }) }
  }

  duel.on = {
    fire: (_, pair, first) => {
      beepT = 0; inside = false; launch(); beep(520, 0.28, 0.05, 260); if (!duel.locked || !pair) msg(t('say.missile'), false, 1)
      if (first) say(['1.3-04']); else if (pair) say(['1.3-08'], true)
    },
    dodge: s => { msg(t('say.dodged'), true, 1); flyby(); beep(880, 0.16, 0.05, 1760); buzz(30); rig.shake = Math.max(rig.shake, 0.25); if (s.who !== 'raka') say(['1.3-06']) },
    bad: why => msg(t(why === 'early' ? 'say.early' : 'say.late'), false, 1),
    hit: () => { splat(); hurtSound(); buzz([120, 50, 160]); rig.shake = 1; msg(t('m13.hit', { n: duel.hits }), false, 1.4); if (duel.hp > 0) say(['1.3-07']) },
    decoy: n => { if (n) msg(t('say.decoyed'), true, 1.1) },
    terrain: s => { msg(t('say.terrain'), true, 1.2); fx.dust(s.pos.x, s.pos.y, s.pos.z, 0, 0, 16) },
    turn: () => { say(['1.3-09'], true) },
    lock: () => { beep(1320, 0.05, 0.03); beep(1760, 0.2, 0.04); buzz([40, 30, 80]); msg(t('m13.locked'), true, 2); say(['1.3-10', '1.3-11'], true) },
    done: () => { host.scene.warm('1.3-tutup', true); out = 0.01; beep(880, 0.2, 0.05, 1760); msg(t('m13.done'), true, 2); say(['1.3-12'], true); hud.classList.remove('on') },
    out: () => { out = -1.8; beep(330, 0.4, 0.06, 110) },
  }

  const p = new THREE.Vector3(), v = new THREE.Vector3()
  function step(dt: number, inp: Input) {
    for (const s of sparks) { s.t += dt; s.vel.y -= 34 * dt; s.pos.addScaledVector(s.vel, dt); fx.flare(s.pos) } sparks = sparks.filter(s => s.t < 1.8)
    if (mode === 'latar') { rig!.orbit(dt, RUNWAY.y); rig!.pose(dt); jet.trail.visible = false; for (const j of jets) j.group.visible = j.trail.visible = false; fx.step(dt); return }
    const wasAhead = duel.ahead; duel.step(dt, inp); rig!.pose(dt); jet.trail.visible = true; rig!.tick(dt)
    if (duel.ahead !== wasAhead && duel.phase === 'terbang') flyby()
    duel.seniors.forEach((s, i) => { const j = jets[i]; j.group.visible = j.trail.visible = s.away < 0.96; j.group.position.copy(s.pos); j.group.rotation.set(s.pitch, s.yaw, s.bank); searah(j.group, dt); j.trailStep(dt); j.u.uBurn.value = s.burn; j.u.uGround.value.y = Math.max(0, heightAt(s.pos.x, s.pos.z)) })
    for (const m of pool) if (!duel.shots.some(s => s.id === m.id)) { m.id = -1; m.m.visible = false }
    for (const s of duel.shots) { let m = pool.find(m => m.id === s.id); if (!m) { m = pool.find(m => m.id < 0); if (!m) continue; m.id = s.id; m.puff = 0; m.m.visible = true } m.m.position.copy(s.pos); m.m.lookAt(v.copy(s.pos).sub(s.dir)); searahMisil(m.m, dt); if ((m.puff += dt) > 0.022) { m.puff = 0; fx.trail(s.pos) } }
    // lampu dan nada: makin rapat = makin dekat, lalu nada tinggi saat waktunya roll
    const n = duel.near; lit = Math.max(0, lit - dt)
    if (!!n !== alarm) danger((alarm = !!n))
    if (n) {
      if ((beepT -= dt) < 0) { beepT = duel.now ? 0.075 : Math.min(0.62, Math.max(0.11, n.tti * 0.18)); lit = beepT * 0.55; if (duel.now) beep(1760, 0.055, 0.06); else beep(880, 0.05, 0.04) }
      if (duel.now && !inside) { inside = true; buzz(60) }
      if (!taught && n.tti < duel.tune.early + 0.75) { taught = true; say(['1.3-05'], true) }
    } else inside = false
    if (out < 0 && (out += dt) >= 0) { out = 0; half = duel.time >= TURN; radio.clear(); hud.classList.remove('on'); host.fail(0, 'm13.out', half ? 'm13.again' : undefined) }
    else if (out > 0) { out += dt; if (out > 16 || (out > 2.4 && !radio.busy)) { out = 0; host.win({ stars: [true, duel.hits === 0, duel.locked] }) } }
  }

  function draw() {
    const on = mode === 'main' && duel.phase === 'terbang', n = duel.near, { pin } = rig!
    if (mode === 'main') { rig!.chase(); rig!.reticle(on) }
    lamp.hidden = !on || !n; if (!lamp.hidden) { lamp.className = `ms-lamp${lit > 0 ? ' lit' : ''}${duel.now && duel.tune.cue ? ' now' : ''}`; const k = duel.shots.filter(s => s.live).length; const text = k > 1 ? t('m13.lamp2', { n: k }) : t('m13.lamp'); if (lamp.textContent !== text) lamp.textContent = text }
    if (on) {
      const left = LAST - duel.time; put('ms-clock', `${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')}`); $('ms-clock').classList.remove('low'); put('ms-rank', ''); put('ms-gate', t(duel.time < TURN || duel.locked ? 'm13.hold' : 'm13.lockGoal'))
      duel.seniors.forEach((s, i) => { if (s.away > 0.6 || (i === 0 && duel.ahead && !duel.locked)) tags[i].hidden = true; else pin(tags[i], p.copy(s.pos).setY(s.pos.y + 15), false) })
      const aim = duel.time > TURN && !duel.locked && duel.ahead; lock.hidden = !aim
      if (aim) { pin(lock, p.copy(duel.raka.pos), true); lock.classList.toggle('on', duel.off < duel.tune.cone); lock.style.setProperty('--k', `${Math.round(duel.lock * 100)}%`) }
    } else { lock.hidden = true; for (const n of tags) n.hidden = true }
    hearts.forEach((h, i) => { h.className = i < duel.hp ? 'on' : '' }); if (ruas !== duel.tune.flares) isi = cincin('flare', ruas = duel.tune.flares); isi!(duel.flares, duel.refill)
    $('flare').className = on && duel.flares && duel.shots.filter(s => s.live).length > 1 ? 'now' : duel.flares ? '' : 'wait'
    rig!.draw(cold)
    if (on && duel.now && duel.tune.cue && !duel.f.rollWait) $('fire').className = 'now'; else if (duel.f.rollWait > 0 && on) $('fire').className = 'wait'
    mirror(rig!.renderer, duel.f, on, n ? (n.tti < 1.6 ? 'fire' : 'aim') : '', duel.seniors)
  }

  function begin(quick: boolean, late = false) {
    mode = 'main'; rig!.paused = false; out = beepT = 0; taught = quick; duel.reset(savedLevel(), late); input.top = false; input.used = false; sparks = []; glass.replaceChildren()
    rig!.snap(); rig!.clear(); if (!quick) rig!.forget(); for (const j of jets) j.trailReset(); hud.classList.add('on'); startMusic(); buzz(20)
    if (!quick) msg(t('m13.start'), true, 2)
  }
  const api: MissionStage = {
    idle() { mode = 'latar'; rig.paused = false; hud.classList.remove('on'); rig.clear(); duel.reset(savedLevel()); duel.park(); out = 0; sparks = []; glass.replaceChildren(); if (alarm) danger((alarm = false)); rig.snap(); rig.orbit(0, RUNWAY.y) },
    start: (_, quick) => begin(quick), retry: () => begin(true, half), pause(on) { rig.paused = on },
  }
  const bot = (name: string | null) => makePilot(duel, HABITS[name ?? 'biasa'] ?? HABITS.biasa, { roll: () => { if (duel.f.roll()) duel.rolled() }, flare })
  // ?misi=1.3&sim=detik : bekukan gambar; &kena=1 berhenti 0,3 detik setelah kena, &depan=1 saat Raka di depan
  if (q.has('sim')) {
    document.body.classList.add('ms-fly'); begin(false); const pilot = bot(q.get('pilot')); let since = 0
    for (let i = 0; i < 60 * num('sim', 0); i++) { rig.time = uniforms.uTime.value += 1 / 60; step(1 / 60, pilot(1 / 60)); if ((q.has('kena') && duel.hits) || (q.has('depan') && duel.ahead && duel.lock > 0.4)) since += 1 / 60; if (since > 0.3) break }
    draw(); document.body.dataset.ready = JSON.stringify({ phase: duel.phase, time: +duel.time.toFixed(1), hp: duel.hp, shots: duel.shots.length, tti: duel.near?.tti.toFixed(2), tris: rig.renderer.info.render.triangles, calls: rig.renderer.info.render.calls })
    return { idle() {}, start() {}, retry() {}, pause() {} }
  }
  const auto = q.has('pilot') ? bot(q.get('pilot')) : null
  api.idle()
  rig.run({
    speed: num('cepat', 1), step: dt => step(dt, auto && mode === 'main' ? auto(dt) : input), frame: draw, playing: () => mode === 'main', quiet: () => mode === 'latar', burn: () => duel.f.burn,
    state: () => ({ misi: '1.3', mode, phase: duel.phase, time: +duel.time.toFixed(1), hp: duel.hp, hits: duel.hits, dodged: duel.dodged, flares: duel.flares, shots: duel.shots.length, tti: +(duel.near?.tti ?? 9).toFixed(2), locked: duel.locked, y: Math.round(duel.f.pos.y), yaw: +duel.f.yaw.toFixed(2) }),
  })
  return api
}
