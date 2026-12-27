// Misi 2.3 Labirin Batu: menyelinap mengikuti Raka tanpa radio, menemukan armada, lalu lari. Aturannya di sneak.ts, gambarnya di view.ts.
import * as THREE from 'three'
import { level as savedLevel } from '../../difficulty'
import { onScreen } from '../../enemies'
import type { Input } from '../../flight'
import { t } from '../../i18n'
import { makeJet } from '../../jet'
import { ciprat } from '../../laguna/air'
import { sikap } from '../../laguna/sikap'
import { waletAir } from '../../laguna/walet'
import { WALET } from '../../pesawat/bentuk'
import { makeRing } from '../../ring'
import { tombolKecil } from '../../tombol'
import { beep, boom, buzz, danger, flyby, hurtSound, bird, hush, startMusic, water } from '../../sound'
import { $ } from '../../stage'
import { heightAt, smooth } from '../../world'
import { inMirror, makeMirror } from '../mirror'
import type { MissionHost, MissionStage } from '../missions'
import type { Code } from '../naskah.gen'
import { PipitEngine } from '../pipit'
import { makeRig } from '../rig'
import { markSeen } from '../save'
import { makeFilm } from './film'
import { FORKS, LONG, karst } from './karst'
import { HABITS, makePilot } from './pilot'
import { AWAY, BESAR, FILM as BABAK, SEEN, Sneak } from './sneak'
import { makeLabyrinth } from './view'

const FILM = '2.3-laguna', /** versi panel dari adegan laguna, dipakai kalau sudah ada */ PANEL = '2.3-tengah'
const SIDE: [number, number] = [150, 84], WAG = ['◀', '▶', '◀']

export function load(host: MissionHost): MissionStage | null {
  const { radio, signal } = host, q = new URLSearchParams(location.search), num = (k: string, d: number) => Number(q.get(k) ?? d)
  let mode: 'latar' | 'main' = 'latar', out = 0, beepT = 0, inside = false, alarm = false, failed = false, amberT = 0, tickT = 0, warmed = false, silent = false, bank = false, brake = false, tipped = false, panel = host.scene.ready(PANEL), /** cutscene tengah sedang diputar */ showing = false, /** 1..0: bantalan mengempis saat lepas landas */ lift = 0, nice = 0, birdT = 1.5
  const run = new Sneak(savedLevel()), cold = new PipitEngine()
  const rig = makeRig(host, { shape: karst, skin: 'walet', tail: WALET.bayu, size: BESAR, theme: 'petang', tight: true, flight: () => run.f, canRoll: () => mode === 'main' && run.phase === 'terbang' && run.tilt < 0.3, rolled: () => run.rolled(), urgent: () => (run.shot?.live ? run.shot.tti < 2.6 : false) })
  if (!rig) return null
  const { scene, uniforms, jet, fx, input, msg, say } = rig, view = makeLabyrinth(scene, uniforms, fx), mirror = makeMirror(scene, uniforms, [scene.children[0], scene.children.find(o => o.renderOrder === 2)!]); uniforms.uClear.value = 1; for (const s of view.ships) inMirror(s)
  scene.traverse(o => { if (o.renderOrder === 1) inMirror(o) }) // tebing ikut di kaca spion: di labirin, laut lepas di belakang jet tidak masuk akal
  const raka = makeJet(scene, uniforms, 'walet', WALET.raka); raka.group.scale.setScalar(BESAR); raka.reticle.visible = false
  // bantalan udara dan percikan airnya: satu untuk pemain, satu untuk Raka
  const alas = ([[jet, WALET.bayu], [raka, WALET.raka]] as const).map(([j, color]) => { const w = waletAir(uniforms, color, false), c = ciprat(scene, uniforms); j.group.add(w.root); c.scale.setScalar(BESAR); c.visible = w.root.visible = false; return { w, c, at: j.group } }); rig.renderer.compile(scene, rig.camera) // disusun sekarang, supaya tidak tersendat saat bantalan pertama kali muncul
  let wakeT = 0
  function mendarat(dt: number) {
    const at = run.phase === 'laguna'; lift = Math.max(0, lift - dt / 2.6); const puff = at && (wakeT -= dt) < 0; if (puff) wakeT = 0.11
    alas.forEach(({ w, c, at: g }, i) => {
      const k = run.turun[i], p = sikap(at ? k : 0); if (!at) p.kembang = p.pintu = smooth(0, 1, lift); w.root.visible = p.kembang > 0.01; if (w.root.visible) w.atur(p)
      c.visible = at && p.ciprat > 0.02; if (!c.visible) return
      const y = i ? run.raka.yaw : run.f.yaw; c.position.set(g.position.x, 0, g.position.z); c.rotation.y = y; c.u.uKuat.value = p.ciprat; c.u.uTitik.value.set(1.9, 0, p.ciprat > 0.8 ? 2.2 : -3, 1)
      if (puff) for (const s of [-1, 1]) fx.wake(g.position.x + Math.cos(y) * 3 * s + Math.sin(y) * 12, g.position.z - Math.sin(y) * 3 * s + Math.cos(y) * 12)
    })
  }
  const rings: Record<string, ReturnType<typeof makeRing>> = {}, ringOf = () => (rings[run.level] ??= (() => { const r = makeRing(uniforms, run.tune); r.ring.frustumCulled = false; r.ring.renderOrder = 12; r.ring.visible = false; scene.add(r.ring); return r })())
  const glow = (a: number, b: number, c: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(a, b, c, THREE.LinearSRGBColorSpace), toneMapped: false }), orb = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), glow(1, 0.93, 0.7)), halo = new THREE.Mesh(orb.geometry, glow(0.95, 0.62, 0.17)); halo.material.side = THREE.BackSide; halo.scale.setScalar(1.7); orb.scale.setScalar(3.2); orb.add(halo); orb.visible = false; inMirror(orb); scene.add(orb)
  const silence = (on: boolean) => { if (on !== silent) hush((silent = on)) }
  document.body.classList.add('ms-sneak'); signal.addEventListener('abort', () => { document.body.classList.remove('ms-sneak', 'ms-hunted', 'ms-ring', 'ms-film'); $('rear').className = $('bank').className = $('brake').className = 'ngarai'; danger(false); silence(false); water(0); radio.patient = false }); radio.patient = true

  // --- Miring dan Rem: tombol di layar yang ditahan, atau A dan S di papan ketik
  const tilt = $('bank'), slow = $('brake'), hold = (n: HTMLElement, key: string, set: (on: boolean) => void) => {
    n.addEventListener('pointerdown', e => { n.setPointerCapture((e as PointerEvent).pointerId); set(true) }, { signal }); for (const k of ['pointerup', 'pointercancel']) n.addEventListener(k, () => set(false), { signal })
    addEventListener('keydown', e => { if (e.code === key) set(true) }, { signal }); addEventListener('keyup', e => { if (e.code === key) set(false) }, { signal }); addEventListener('blur', () => set(false), { signal })
  }
  hold(tilt, 'KeyA', on => { bank = on }); hold(slow, 'KeyS', on => { if (on && !brake) beep(240, 0.12, 0.025, 170); brake = on })

  // --- HUD: meter terlihat, balasan salam, nama Raka, sisa jalan
  const el = (cls: string, text = '') => { const n = document.createElement('span'); n.className = cls; n.textContent = text; return n }
  const amber = el('ms-amber'), eye = el('ms-eye'), fill = document.createElement('i'), label = document.createElement('b'), road = el('ms-road'), here = document.createElement('i'), tag = el('ms-tag', 'Raka'), wag = el('ms-wag'), skip = document.createElement('button'); tag.style.setProperty('--who', '#e0341f'); eye.append(fill, label); road.append(here)
  const pips = WAG.map(w => { const n = document.createElement('i'); n.textContent = w; wag.append(n); return n }); skip.type = 'button'; skip.className = 'ms-skip'; tombolKecil(skip, 'lewati', 'story.skip'); skip.hidden = true; $('ms-world').replaceChildren(amber, tag, eye, road, wag, skip)
  // dengan cutscene tengah, Lewati membuka cutscenenya lebih cepat; cutscenenya punya tombol Lewati sendiri
  const jump = () => { if (run.phase !== 'laguna' || showing || rig.paused) return; radio.clear(); if (panel && run.film < BABAK.panel) run.film = BABAK.panel; else run.skip() }; skip.addEventListener('click', jump, { signal }); addEventListener('keydown', e => { if (e.code === 'Enter' && !e.repeat) jump() }, { signal })
  const hud = $('ms-hud'), film = makeFilm(rig.camera); let hearts: HTMLElement[] = []
  const heard = (codes: Code[]) => (panel ? codes.filter(c => !host.scene.says(PANEL, c)) : codes), v = new THREE.Vector3(), p = new THREE.Vector3()
  const fail = (sec: number) => { failed = true; out = -sec; radio.clear() }

  run.on = {
    bump: () => { hurtSound(); fx.scrape(run.f.pos, v.set(-Math.sign(run.lat) * Math.cos(run.road), 0, Math.sign(run.lat) * Math.sin(run.road)), run.f.vel, 18); rig.shake = Math.max(rig.shake, 0.7); buzz([60, 30, 40]) },
    crash: () => { fx.kill(run.f.pos); boom('land', [run.f.pos.x, run.f.pos.y, run.f.pos.z]); jet.group.visible = false; rig.shake = 1; buzz([120, 50, 200]); fail(2) },
    spotted: k => { msg(t(k === 'radar' ? 'm23.high' : 'm23.lamp'), false, 1.6); beep(988, 0.12, 0.05, 740); buzz(40) },
    caught: () => { if (run.why === 'kena') { amberT = 1; hurtSound() } msg('', false, 0); beep(262, 1.6, 0.05, 131); buzz([90, 50, 160]); fail(2.6) },
    rope: () => { beep(196, 0.3, 0.05, 131); amberT = 0.6; rig.shake = Math.max(rig.shake, 0.5); buzz([40, 30, 40]); msg(t('m23.rope'), false, 1.4) },
    step: n => { beep(520 + n * 130, 0.09, 0.04); buzz(18) },
    reply: () => { beep(784, 0.14, 0.05, 1175); buzz([25, 40, 25]); nice = 1.6 },
    crack: () => { msg(t('m23.crack'), true, 2.6); beep(660, 0.12, 0.04) }, through: () => { flyby() },
    lagoon: () => {
      silence(true); radio.clear(); film.begin(run.f.pos); bank = brake = false; input.top = false
    },
    run: k => { if (panel) rig.ease = 1; else markSeen(FILM); lift = k; silence(false); startMusic(); raka.trailReset(); rig.snap(); rig.clear(); hud.classList.add('on'); say(['2.3-09'], true); msg(t('m23.run'), false, 2.4) },
    fire: () => { beepT = 0; inside = false; beep(392, 0.4, 0.05, 523) },
    dodge: () => { flyby(); beep(880, 0.16, 0.05, 1760); buzz(30); rig.shake = Math.max(rig.shake, 0.25) },
    hit: () => { hurtSound(); amberT = 1; rig.shake = 0.8; buzz([120, 50, 160]) },
    out: () => { host.scene.warm('2.3-tutup', true); out = 0.01; hud.classList.remove('on'); beep(880, 0.2, 0.05, 1760); buzz([40, 40, 80]) },
  }

  function step(dt: number, inp: Input) {
    if (mode === 'latar') { rig!.orbit(dt, run.f.pos.y - 6); rig!.pose(dt); jet.trail.visible = false; raka.group.visible = raka.trail.visible = false; view.step(null, dt, rig!.time); fx.step(dt); return }
    if (!auto && !q.has('sim')) { run.hold = bank; run.brake = brake }
    if (showing) { fx.step(dt); return } // cutscene tengah sedang diputar di atasnya
    run.step(dt, inp); const { f, raka: r } = run, shown = jet.group.visible
    rig!.pose(dt); jet.group.visible = shown; if (run.tilt > 0.01) jet.group.rotation.z += run.tilt * 1.4; jet.trail.visible = run.phase === 'terbang' && f.burn > 0.3; rig!.tick(dt); view.step(run, dt, rig!.time)
    raka.group.visible = true; raka.group.position.copy(r.pos); raka.group.rotation.set(r.pitch, r.yaw, r.bank + r.nod + r.tilt * 1.4); raka.trailStep(dt); raka.trail.visible = false; raka.u.uBurn.value = r.burn; raka.u.uGround.value.y = Math.max(0, heightAt(r.pos.x, r.pos.z))
    mendarat(dt)
    // siang yang berawan menjadi malam selama perjalanan pulang
    uniforms.uClear.value = run.dir > 0 && run.phase !== 'laguna' ? 1 - 0.18 * smooth(9000, LONG, run.s) : run.phase === 'laguna' ? 0.82 - 0.12 * run.armada : 0.7 - 0.42 * smooth(1000, 7000, LONG - run.s)
    // dua garis putih di air, seperti di naskah
    if ((tickT -= dt) < 0) { tickT = 0.05; if (f.pos.y < 34 && run.phase === 'terbang') for (const [j, y] of [[f.pos, f.yaw], [r.pos, r.yaw]] as const) for (const s of [-1, 1]) fx.wake(j.x + Math.cos(y) * 8 * s, j.z - Math.sin(y) * 8 * s) }
    if (run.phase === 'laguna' && !panel) { if (run.film > BABAK.rem + 2) say(['2.3-06', '2.3-07']); if (run.film > BABAK.toleh + 1) say(['2.3-08'], true) }
    // cutscene tengah menggantikan dialog dan naiknya armada. Kalau gagal diputar, adegan 3D-nya diteruskan dari sini
    else if (run.phase === 'laguna' && run.film >= BABAK.panel) { showing = true; void host.scene.play(PANEL).then(ok => { showing = false; if (signal.aborted || run.phase !== 'laguna') return; if (ok) run.skip(); else panel = false }) }
    const n = run.shot; orb.visible = !!n; if (n) { orb.position.copy(n.pos); if (Math.random() < 0.6) fx.flare(n.pos) }
    if (!!n?.live !== alarm) danger((alarm = !!n?.live))
    if (n?.live) { if ((beepT -= dt) < 0) { beepT = run.now ? 0.075 : Math.min(0.5, Math.max(0.11, n.tti * 0.2)); if (run.now) beep(1760, 0.055, 0.06); else beep(880, 0.05, 0.035) } if (run.now && !inside) { inside = true; buzz(70) } }
    else if (run.spot && run.phase === 'terbang' && (beepT -= dt) < 0) { beepT = 0.5 - 0.07 * run.seen; beep(988, 0.06, 0.045) }
    if (run.spot && run.phase === 'terbang' && !rig!.talking) msg(t(run.spot === 'radar' ? 'm23.high' : 'm23.lamp'), false, 0.5) // bertahan selama masih terlihat
    if (!warmed && !panel && host.scene.ready(PANEL) && run.dir > 0) { panel = true } if (panel && !warmed && run.s > LONG - 3500) { warmed = true; host.scene.warm(PANEL) }
    // yang terdengar di labirin cuma mesin yang diredam, air, dan burung. Burungnya diam begitu sosok-sosok itu terlihat, dan jarang di malam hari
    const calm = run.phase === 'laguna' && run.film > 4, low = Math.max(0, 1 - f.pos.y / 95); water(run.phase === 'terbang' ? (run.dir > 0 ? 0.1 + 0.24 * low : 0.07 + 0.14 * low) : calm ? 0.1 : 0.14, run.phase === 'terbang' ? run.lat / 90 : 0)
    if ((birdT -= dt) < 0) { birdT = run.dir > 0 ? 1.6 + Math.random() * 3.2 : 7 + Math.random() * 8; if (!calm && (run.phase === 'terbang' || run.phase === 'laguna')) { const a = f.yaw + (Math.random() - 0.5) * 2.6, d = 130 + Math.random() * 220; bird(run.dir < 0 ? 2 : Math.random() < 0.5 ? 0 : Math.random() < 0.65 ? 1 : 2, [f.pos.x - Math.sin(a) * d, 90, f.pos.z - Math.cos(a) * d]) } }
    amberT = Math.max(0, amberT - dt / 1.8); nice = Math.max(0, nice - dt)
    if (out < 0 && (out += dt) >= 0) { out = 0; radio.clear(); hud.classList.remove('on'); host.fail(0, run.phase === 'jatuh' ? 'm23.rock' : run.why === 'kena' ? 'm21.wrapped' : 'm23.caught', run.checkpoint ? 'm23.again' : undefined) }
    else if (out > 0 && (out += dt) > 2.6 && (!radio.busy || out > 12)) { out = 0; host.win({ stars: [true, run.clean, run.replied.every(Boolean)] }) }
  }

  function draw() {
    const on = mode === 'main', live = on && run.phase === 'terbang', { f } = run, { pin } = rig!, ringing = live && !!run.shot?.live && run.shot.tti < 2.6, cut = on && run.phase === 'laguna'
    if (on) { if (cut) { film.frame(run, view); rig!.lens(); rig!.reticle(false) } else { rig!.chase(); rig!.reticle(live && !ringing) } }
    document.body.classList.toggle('ms-film', cut); document.body.classList.toggle('ms-hunted', live && run.dir < 0); document.body.classList.toggle('ms-ring', ringing)
    skip.hidden = !cut || showing;
    if (hearts.length !== run.tune.hp) { hearts = Array.from({ length: run.tune.hp }, () => document.createElement('i')); $('hp').replaceChildren(...hearts) } hearts.forEach((h, i) => { h.className = i < run.hp ? 'on' : '' })
    const full = run.phase === 'ketahuan' && run.why === 'kena' ? Math.min(1, run.t * 0.55) : 0; amber.style.opacity = on ? Math.min(1, amberT * 0.8 + full).toFixed(3) : '0'; amber.style.setProperty('--in', `${Math.round(66 - full * 40)}%`)
    eye.hidden = road.hidden = !live; const way = run.dir > 0 ? (run.s / LONG) * 0.6 : 0.6 + ((LONG - run.s) / (LONG - AWAY)) * 0.4; here.style.left = `${Math.min(100, way * 100).toFixed(1)}%`
    fill.style.width = `${Math.round((run.seen / SEEN) * 100)}%`; eye.classList.toggle('hot', !!run.spot); const say2 = t('m23.seen'); if (label.textContent !== say2) label.textContent = say2
    if (!live || ringing) tag.hidden = true; else pin(tag, p.copy(run.raka.pos).setY(run.raka.pos.y + 13), true, SIDE)
    // balasan salam: tiga panah, menyala satu per satu
    const greeting = live && !ringing && (nice > 0 || (run.fork >= 0 && !run.replied[run.fork])); wag.hidden = !greeting; if (greeting) { pips.forEach((n, i) => { n.className = nice > 0 || i < run.steps ? 'on' : i === run.steps ? 'next' : '' }); wag.classList.toggle('done', nice > 0) }
    const r = ringOf(); for (const k in rings) rings[k].ring.visible = false; if (ringing) { r.ring.visible = true; onScreen(rig!.camera, f.pos, p); r.uniforms.uAt.value.set(p.x, p.y); r.uniforms.uTti.value = Math.max(0, run.shot!.tti) }
    rig!.draw(cold)
    const narrow = live && !ringing && run.tune.cue && run.tight > 0; slow.className = `ngarai${run.brake ? ' on' : narrow ? ' now' : ''}`; if (narrow && !tipped && run.time > 3 && run.crack > 700 && !rig!.talking) { tipped = true; msg(t('m23.brake'), true, 2.8) }
    tilt.className = `ngarai${run.hold ? ' on' : live && run.crack < 330 && run.crack > -60 ? ' now' : ''}`
    if (live && failed && run.tune.cue && run.now && !f.rollWait) $('fire').className = 'now'; else if (live && f.rollWait > 0) $('fire').className = 'wait'
    mirror(rig!.renderer, f, live && run.dir < 0, run.shot?.live ? 'aim' : '', run.hunters.map(h => ({ pos: h.pos, away: 0 })))
  }

  function begin(quick: boolean, from = 0) {
    mode = 'main'; lift = 0; showing = false; rig!.paused = false; out = amberT = nice = 0; bank = brake = tipped = false; if (!from) failed = false; panel = host.scene.ready(PANEL); run.reset(savedLevel(), from); input.top = false; input.used = false; jet.group.visible = true
    rig!.snap(); rig!.clear(); raka.trailReset(); if (!quick) rig!.forget(); hud.classList.add('on'); silence(run.dir > 0); startMusic(); buzz(20); if (!from) msg(t('m23.first'), true, 4)
  }
  const api: MissionStage = {
    idle() { mode = 'latar'; water(0); rig.paused = false; hud.classList.remove('on'); rig.clear(); silence(false); run.reset(savedLevel()); lift = 0; mendarat(0); out = 0; uniforms.uClear.value = 1; jet.group.visible = true; if (alarm) danger((alarm = false)); rig.snap(); rig.orbit(0, run.f.pos.y - 6) },
    start: (_, quick) => begin(quick, num('dari', 0)), retry: () => begin(true, run.checkpoint), pause(on) { rig.paused = on; if (on) water(0); if (on) bank = brake = false },
  }
  const bot = (name: string | null) => makePilot(run, HABITS[name ?? 'biasa'] ?? HABITS.biasa, () => { if (run.f.roll()) run.rolled() })
  let auto: ReturnType<typeof bot> | null = null
  // ?misi=2.3&langsung=1&dari=3 : mulai dari titik ulang ke-3 (jalan pulang).
  // ?misi=2.3&jarak=2300 : bekukan gambar di jalur pergi. &pulang=11000 : jalan pulang. &adegan=16 : detik ke-16 di laguna. &cincin=1 : tunggu cincin
  if (q.has('jarak') || q.has('pulang') || q.has('adegan')) {
    document.body.classList.add('ms-fly'); begin(false); const pilot = bot(q.get('pilot') ?? 'rapi'); let since = -1; host.fail = () => {}; panel = false
    for (let i = 0; i < 60 * 400; i++) {
      rig.time = uniforms.uTime.value += 1 / 60; auto = pilot; step(1 / 60, pilot(1 / 60)); if ((run.phase === 'jatuh' || run.phase === 'ketahuan') && !q.has('gagal')) { const c = run.checkpoint; run.reset(run.level, c); jet.group.visible = true; out = 0 }
      const hit = q.has('adegan') ? run.phase === 'laguna' && run.film >= num('adegan', 0) : q.has('pulang') ? run.dir < 0 && run.s <= num('pulang', 0) && (!q.has('cincin') || (!!run.shot?.live && run.shot.tti < 1.1)) : run.s >= num('jarak', 0); if (since < 0 && hit) since = 0; if (since >= 0 && (since += 1 / 60) >= num('lagi', 0)) break
    }
    draw(); if (q.has('atas')) { rig.camera.position.set(run.f.pos.x + 260, num('atas', 700), run.f.pos.z + 500); rig.camera.lookAt(run.f.pos); rig.camera.fov = 60; rig.lens(); rig.draw(cold) }
    document.body.dataset.ready = JSON.stringify({ phase: run.phase, s: Math.round(run.s), lat: Math.round(run.lat), y: Math.round(run.f.pos.y), hp: run.hp, seen: +run.seen.toFixed(1), film: +run.film.toFixed(1), tris: rig.renderer.info.render.triangles, calls: rig.renderer.info.render.calls })
    return { idle() {}, start() {}, retry() {}, pause() {} }
  }
  auto = q.has('pilot') ? bot(q.get('pilot')) : null
  api.idle()
  rig.run({
    speed: num('cepat', 1), step: dt => step(dt, auto && mode === 'main' ? auto(dt) : input), frame: draw, playing: () => mode === 'main', quiet: () => mode === 'latar' || run.phase === 'laguna' || run.phase === 'selesai', burn: () => run.f.burn - (run.dir > 0 ? 0.35 : 0) - 0.3 * run.slow,
    state: () => ({ misi: '2.3', mode, phase: run.phase, time: +run.time.toFixed(1), s: Math.round(run.s), lat: Math.round(run.lat), y: Math.round(run.f.pos.y), dir: run.dir, hp: run.hp, seen: +run.seen.toFixed(2), worst: +run.worst.toFixed(2), spot: run.spot, fork: run.fork, steps: run.steps, replied: run.replied.filter(Boolean).length, tilt: +run.tilt.toFixed(2), slow: +run.slow.toFixed(2), speed: Math.round(run.f.speed), tight: run.tight, crack: Math.round(run.crack), film: +run.film.toFixed(1), tti: +(run.shot?.live ? run.shot.tti : 9).toFixed(2), checkpoint: run.checkpoint, bumps: run.hits, yaw: +run.f.yaw.toFixed(2), forks: FORKS.length }),
  })
  return api
}
