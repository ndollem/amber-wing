// Misi 3.1 Siap: beriringan lewat celah salju, menunggu aba-aba yang tidak pernah jelas, longsor, lalu celah miring. Aturannya di pass.ts, gambarnya di view.ts.
import * as THREE from 'three'
import { level as savedLevel } from '../../difficulty'
import type { Input } from '../../flight'
import { t } from '../../i18n'
import { WALET_OBAT, gerakWalet, titikRapat } from '../../pesawat/fase3/walet3'
import { beep, boom, buzz, flyby, hurtSound, startMusic, water } from '../../sound'
import { $ } from '../../stage'
import { heightAt } from '../../world'
import type { MissionHost, MissionStage } from '../missions'
import { PipitEngine } from '../pipit'
import { makeRig } from '../rig'
import { kawan, type Kawan } from '../skuadron'
import { BESAR, GAP, Pass, at, pass } from './pass'
import { HABITS, makePilot } from './pilot'
import { makePass } from './view'

const SIDE: [number, number] = [160, 84], TEAM: Kawan[] = ['zainab', 'cole', 'hana', 'mateo']

export function load(host: MissionHost): MissionStage | null {
  const { radio, signal } = host, q = new URLSearchParams(location.search), num = (k: string, d: number) => Number(q.get(k) ?? d)
  let mode: 'latar' | 'main' = 'latar', out = 0, amberT = 0, roar = 0, bank = false, brake = false, tickT = 0
  const run = new Pass(savedLevel()), cold = new PipitEngine()
  const rig = makeRig(host, { shape: pass, bare: () => true, snow: true, skin: WALET_OBAT, size: BESAR, tight: true, flight: () => run.f, canRoll: () => mode === 'main' && run.flying && run.tilt < 0.3 })
  if (!rig) return null
  const { scene, uniforms, jet, fx, input, msg, say } = rig, view = makePass(scene, uniforms, fx), team = TEAM.map(k => kawan(scene, uniforms, k))
  document.body.classList.add('ms-sneak', 'ms-pass'); signal.addEventListener('abort', () => { document.body.classList.remove('ms-sneak', 'ms-pass'); $('bank').className = $('brake').className = 'ngarai'; water(0); radio.patient = false }); radio.patient = true

  // --- Miring dan Rem, sama seperti di 2.3
  const tilt = $('bank'), slow = $('brake'), hold = (n: HTMLElement, key: string, set: (on: boolean) => void) => {
    n.addEventListener('pointerdown', e => { n.setPointerCapture((e as PointerEvent).pointerId); set(true) }, { signal }); for (const k of ['pointerup', 'pointercancel']) n.addEventListener(k, () => set(false), { signal })
    addEventListener('keydown', e => { if (e.code === key) set(true) }, { signal }); addEventListener('keyup', e => { if (e.code === key) set(false) }, { signal }); addEventListener('blur', () => set(false), { signal })
  }
  hold(tilt, 'KeyA', on => { bank = on }); hold(slow, 'KeyS', on => { if (on && !brake) beep(240, 0.12, 0.025, 170); brake = on })

  // --- HUD: kotak obat, panel menunggu, penanda skuadron dan mulut celah
  const el = (tag: string, cls: string) => { const n = document.createElement(tag); n.className = cls; return n }
  const amber = el('span', 'ms-amber'), dust = el('span', 'ms-debu'), crates = el('span', 'ms-obat'), task = el('div', 'ms-task'), title = el('b', ''), fuel = el('i', ''), fuelText = el('span', ''), note = el('small', ''), tag = el('span', 'ms-tag'), mark = el('span', 'ms-mark maju'); tag.style.setProperty('--who', '#ff8a3c'); fuel.append(fuelText); task.append(title, fuel, note); $('ms-world').replaceChildren(dust, amber, crates, task, tag, mark)
  const hud = $('ms-hud'); let hearts: HTMLElement[] = []; const p = new THREE.Vector3(), v = new THREE.Vector3(), eul = new THREE.Euler(0, 0, 0, 'YXZ')
  const fail = (sec: number) => { out = -sec; radio.clear() }

  run.on = {
    bump: () => { hurtSound(); fx.scrape(run.f.pos, v.set(-Math.sign(run.lat) * Math.cos(run.road), 0, Math.sign(run.lat) * Math.sin(run.road)), run.f.vel, 10); for (let i = 0; i < 6; i++) fx.snow(run.f.pos.x, run.f.pos.y, run.f.pos.z, 0, 0, 9); rig.shake = Math.max(rig.shake, 0.7); buzz([60, 30, 40]) },
    crash: () => { fx.kill(run.f.pos); boom('land', [run.f.pos.x, run.f.pos.y, run.f.pos.z]); jet.group.visible = false; rig.shake = 1; buzz([120, 50, 200]); fail(2) },
    meds: () => { hurtSound(); amberT = 1; msg('', false, 0); beep(262, 1.6, 0.05, 131); buzz([90, 50, 160]); fail(2.4) },
    wait: () => { beep(660, 0.12, 0.04); msg(t('m31.circle'), true, 4) },
    blip: () => { beep(2350, 0.32, 0.05, 1180); beep(1500, 0.1, 0.03, 900); buzz([40, 40, 40]); msg(t('m31.noise'), true, 2.2) }, // gangguan sinyal yang terdengar seperti siulan
    go: early => {
      if (early) beep(2350, 0.32, 0.05, 1180); say(['3.1-10'], true); flyby(); setTimeout(() => { if (!signal.aborted && mode === 'main') flyby() }, 700); setTimeout(() => { if (!signal.aborted && mode === 'main') flyby() }, 1500); msg('', false, 0) // suara jet memantul di dinding, kembali tiga kali
    },
    slide: (n, h) => { roar = 1; const a = at(h.s, h.side * 60); boom('land', [a.x, 60, a.z]); setTimeout(() => { if (!signal.aborted && mode === 'main') boom('land', [a.x, 30, a.z]) }, 900); buzz([80, 40, 160]); rig.shake = Math.max(rig.shake, 0.55); msg(t(h.side > 0 ? 'm31.left' : 'm31.right'), false, 3.4); if (!n) say(['3.1-11']); if (n === 2) say(['3.1-12'], true) },
    ice: b => { beep(2600, 0.05, 0.05, 1500); beep(1900, 0.09, 0.05, 900); buzz([20, 30, 20]); msg(t(b.lat > run.lat ? 'm31.iceL' : 'm31.iceR'), false, 1.3) },
    struck: () => { beep(1700, 0.2, 0.06, 500); boom('land', [run.f.pos.x, run.f.pos.y, run.f.pos.z]) },
    high: () => { msg(t('m31.high'), false, 2.2); beep(170, 0.7, 0.05, 90); buzz([50, 30, 50]) },
    crack: () => { msg(t('m31.crack'), true, 4); beep(880, 0.12, 0.05) }, through: () => { flyby(); beep(880, 0.2, 0.05, 1760) },
    out: () => { host.scene.warm('3.1-tutup', true); out = 0.01; hud.classList.remove('on'); water(0) },
  }

  const sayap = gerakWalet(jet.group.userData.gerak); let lipat = 0
  /** sayap luar merapat saat masuk celah, dengan bunyi silinder yang pendek */
  function wings() { sayap.set(run.rapat); const e = titikRapat(WALET_OBAT.ujung!, run.rapat); for (let i = 0; i < 3; i++) jet.tip[i] = e[i]; const k = run.rapat > 0.5 ? 1 : 0; if (k !== lipat) { lipat = k; if (mode === 'main' && run.flying) beep(k ? 320 : 520, 0.28, 0.035, k ? 560 : 300) } }
  function fly(dt: number) {
    team.forEach((j, i) => {
      const s = run.lead + (3 - i) * 62, on = s < GAP + 2300 && s < run.s + 2600; j.group.visible = on; j.trail.visible = false; if (!on) return
      const a = at(s, (i % 2 ? 1 : -1) * 17), b = at(s + 60), turn = Math.atan2(Math.sin(b.yaw - a.yaw), Math.cos(b.yaw - a.yaw)); j.group.position.set(a.x, 66 + i * 5 + Math.sin(rig!.time * 0.9 + i * 1.7) * 2.2, a.z); j.group.rotation.copy(eul.set(0, a.yaw, THREE.MathUtils.clamp(turn * 3.2, -0.8, 0.8) + Math.sin(rig!.time * 0.7 + i) * 0.04)); j.trailStep(dt); j.u.uBurn.value = run.phase === 'iring' ? 0.3 : 0.9; j.u.uGround.value.y = Math.max(0, heightAt(a.x, a.z))
    })
  }
  function step(dt: number, inp: Input) {
    if (mode === 'latar') { rig!.orbit(dt, run.f.pos.y - 6); rig!.pose(dt); wings(); jet.trail.visible = false; view.step(null, dt); fly(dt); fx.step(dt); return }
    if (!auto && !q.has('sim')) { run.hold = bank; run.brake = brake }
    run.step(dt, inp); const { f } = run, shown = jet.group.visible
    rig!.pose(dt); wings(); jet.group.visible = shown; if (run.tilt > 0.01) jet.group.rotation.z += run.tilt * 1.4; jet.trail.visible = f.burn > 0.3; rig!.tick(dt); view.step(run, dt); fly(dt)
    if (run.phase === 'iring' && run.time > 5) say(['3.1-07'])
    if (run.phase === 'tunggu') { if (run.wt > 7) say(['3.1-08', '3.1-09']) }
    if (run.danger?.moving) { roar = Math.max(roar, 0.9); rig!.shake = Math.max(rig!.shake, 0.32) } roar = Math.max(0, roar - dt * 0.35); if (run.storm > 0.2) rig!.shake = Math.max(rig!.shake, 0.3 * run.storm); water(0.07 + Math.max(roar * 0.5, run.storm * 0.4))
    // selama menunggu, radio berdesis pendek-pendek: ada yang hidup, tetapi tidak ada yang jelas
    if (run.phase === 'tunggu' && !run.blip && (tickT -= dt) < 0) { tickT = 2.6 + Math.random() * 2.4; beep(420 + Math.random() * 500, 0.05, 0.012, 300) }
    amberT = Math.max(0, amberT - dt / 1.8)
    if (out < 0 && (out += dt) >= 0) { out = 0; radio.clear(); hud.classList.remove('on'); host.fail(0, run.phase === 'jatuh' ? 'm31.rock' : 'm31.meds', run.checkpoint ? (`m31.a${run.checkpoint}` as 'm31.a1') : undefined) }
    else if (out > 0 && (out += dt) > 2.4 && (!radio.busy || out > 10)) { out = 0; host.win({ time: run.time, stars: [true, run.hits === 0, run.clean] }) }
  }
  function draw() {
    const on = mode === 'main', live = on && run.flying, { pin } = rig!; if (on) { rig!.chase(run.danger?.moving ? 0.25 : 0, run.phase === 'tunggu' ? 0.35 : 0); rig!.reticle(live) }
    if (hearts.length !== run.own.hp) { hearts = Array.from({ length: run.own.hp }, () => document.createElement('i')); $('hp').replaceChildren(...hearts) } hearts.forEach((h, i) => { h.className = i < run.hp ? 'on' : '' })
    dust.style.opacity = live ? Math.min(0.86, Math.max(run.dust, run.storm * 0.8)).toFixed(3) : '0'; crates.hidden = !live; crates.textContent = t('m31.crates'); amber.style.opacity = on ? (amberT * 0.7).toFixed(3) : '0'
    const wait = live && run.phase === 'tunggu'; task.hidden = !wait
    if (wait) { const m = Math.floor(run.wt), dots = '.'.repeat(1 + (Math.floor(run.wt * 1.6) % 3)); title.textContent = run.blip ? t('m31.go') : t('m31.wait'); fuel.style.setProperty('--k', `${Math.round(run.fuel * 100)}%`); fuelText.textContent = t('m31.fuel'); note.textContent = run.blip ? t('m31.enter') : `${t('m31.waited', { t: `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}` })}${dots}` }
    tag.hidden = !(live && run.phase === 'iring'); if (!tag.hidden) { tag.textContent = t('m31.follow'); pin(tag, p.copy(team[3].group.position).setY(team[3].group.position.y + 14), true, SIDE) }
    mark.hidden = !(wait && run.blip); if (!mark.hidden) { const g = at(GAP + 30); mark.textContent = t('m31.go'); pin(mark, p.set(g.x, 74, g.z), true, SIDE); mark.style.transform = mark.style.transform.replace(/, ?(-?[\d.]+)px\)/, (_, y) => `,${Math.min(innerHeight - 96, Math.max(run.wt < 60 ? 128 : 60, Number(y)))}px)`) } // tidak pernah di belakang radio atau pesan
    slow.className = `ngarai${run.brake ? ' on' : ''}`; tilt.className = `ngarai${run.hold ? ' on' : live && run.crack < 380 && run.crack > -70 ? ' now' : ''}`
    rig!.draw(cold)
  }

  function begin(quick: boolean, from = 0) {
    mode = 'main'; rig!.paused = false; out = amberT = roar = 0; bank = brake = false; run.reset(savedLevel(), from); if (from) run.again(); if (!from || from < 2) view.reset(); input.top = false; input.used = false; jet.group.visible = true
    rig!.snap(); rig!.clear(); if (!quick) rig!.forget(); hud.classList.add('on'); startMusic(); buzz(20); if (!from) msg(t('m31.first'), true, 4)
  }
  const api: MissionStage = {
    idle() { mode = 'latar'; water(0); rig.paused = false; hud.classList.remove('on'); rig.clear(); run.reset(savedLevel()); view.reset(); out = 0; jet.group.visible = true; rig.snap(); rig.orbit(0, run.f.pos.y - 6) },
    start: (_, quick) => begin(quick, num('dari', 0)), retry: () => begin(true, run.checkpoint), pause(on) { rig.paused = on; if (on) { water(0); bank = brake = false } },
  }
  const bot = (name: string | null) => makePilot(run, HABITS[name ?? 'biasa'] ?? HABITS.biasa)
  let auto: ReturnType<typeof bot> | null = null
  // ?misi=3.1&langsung=1&dari=2 : mulai dari titik ulang (1 menunggu, 2 mulut celah, 3 celah sempit). &jarak=5200 atau &tunggu=36 : bekukan gambar di sana
  if (q.has('jarak') || q.has('tunggu')) {
    document.body.classList.add('ms-fly'); begin(false, num('dari', 0)); const pilot = bot(q.get('pilot') ?? 'rapi'); let since = -1; host.fail = () => {}
    for (let i = 0; i < 60 * 300; i++) { rig.time = uniforms.uTime.value += 1 / 60; auto = pilot; step(1 / 60, pilot(1 / 60)); const hit = q.has('tunggu') ? run.phase === 'tunggu' && run.wt >= num('tunggu', 0) : run.s >= num('jarak', 0) && run.phase !== 'tunggu'; if (since < 0 && hit) since = 0; if (since >= 0 && (since += 1 / 60) >= num('lagi', 0)) break; if (run.s > num('jarak', 1e9) - 250 || run.wt > num('tunggu', 1e9) - 2) rig.chase() }
    addEventListener('uji-maju', () => { for (let i = 0; i < 3; i++) { rig.time = uniforms.uTime.value += 1 / 60; auto = pilot; step(1 / 60, pilot(1 / 60)) } draw() })
    draw(); if (q.has('atas')) { rig.camera.position.set(run.f.pos.x + 200, num('atas', 600), run.f.pos.z + 420); rig.camera.lookAt(run.f.pos); rig.camera.fov = 60; rig.lens(); rig.draw(cold) }
    document.body.dataset.ready = JSON.stringify({ phase: run.phase, s: Math.round(run.s), lat: Math.round(run.lat), y: Math.round(run.f.pos.y), hp: run.hp, tris: rig.renderer.info.render.triangles, calls: rig.renderer.info.render.calls })
    return { idle() {}, start() {}, retry() {}, pause() {} }
  }
  auto = q.has('pilot') ? bot(q.get('pilot')) : null; api.idle()
  rig.run({
    speed: num('cepat', 1), step: dt => step(dt, auto && mode === 'main' ? auto(dt) : input), frame: draw, playing: () => mode === 'main', quiet: () => mode === 'latar' || run.phase === 'selesai', burn: () => run.f.burn - 0.3 * run.slow,
    state: () => ({ misi: '3.1', mode, phase: run.phase, time: +run.time.toFixed(1), s: Math.round(run.s), lat: Math.round(run.lat), y: Math.round(run.f.pos.y), hp: run.hp, hits: run.hits, wt: +run.wt.toFixed(1), blip: run.blip, tilt: +run.tilt.toFixed(2), slow: +run.slow.toFixed(2), crack: Math.round(run.crack), clean: run.clean, checkpoint: run.checkpoint, danger: run.danger?.side ?? 0, yaw: +run.f.yaw.toFixed(2) }),
  })
  return api
}
