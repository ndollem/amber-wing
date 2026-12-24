// Misi 2.1 Upacara: ibu kota jatuh, Gilang terbungkus, dan cincin pertama. Aturannya di escape.ts, gambarnya di view.ts.
// Tidak ada teks atau tanda di layar yang menjelaskan cincin.
import * as THREE from 'three'
import { level as savedLevel } from '../../difficulty'
import { onScreen } from '../../enemies'
import type { Input } from '../../flight'
import { t, type Key } from '../../i18n'
import { makeJet } from '../../jet'
import { makeRing } from '../../ring'
import { beep, boom, buzz, flyby, hurtSound, hush, startMusic } from '../../sound'
import { $ } from '../../stage'
import { heightAt, smooth } from '../../world'
import type { Rival } from '../m11/race'
import type { Code } from '../naskah.gen'
import { inMirror, makeMirror } from '../mirror'
import type { MissionHost, MissionStage } from '../missions'
import { PipitEngine } from '../pipit'
import { makeRig } from '../rig'
import { markSeen, seen } from '../save'
import { BALCONY, S, at, capital, paved, type Surge } from './capital'
import { Escape } from './escape'
import { makeFilm } from './film'
import { HABITS, makePilot } from './pilot'
import { makeCapital } from './view'

const PAINT: Record<Rival, string> = { raka: '#e0341f', togar: '#3f93c9', gilang: '#f2c230' }, NAME: Record<Rival, string> = { raka: 'Raka', togar: 'Togar', gilang: 'Gilang' }
const AGAIN: (Key | undefined)[] = [undefined, 'm21.fromB', 'm21.fromG', 'm21.fromC', 'm21.fromC', 'm21.fromD']

export function load(host: MissionHost): MissionStage | null {
  const { radio, signal } = host, q = new URLSearchParams(location.search), num = (k: string, d: number) => Number(q.get(k) ?? d)
  let mode: 'latar' | 'main' = 'latar', out = 0, beepT = 0, inside = false, warn = 0, silent = false, failed = false, home = 0
  const run = new Escape(savedLevel()), cold = new PipitEngine()
  const rig = makeRig(host, { shape: capital, bare: paved, skin: 'alap', size: 1.6, theme: 'petang', flight: () => run.f, canRoll: () => mode === 'main' && (run.phase === 'terbang' || run.phase === 'adegan'), rolled: () => run.rolled(), urgent: () => !!run.shot?.live })
  if (!rig) return null
  const { scene, uniforms, jet, fx, input, msg, say } = rig, city = makeCapital(scene, uniforms), mirror = makeMirror(scene, uniforms, [scene.children[0], scene.children.find(o => o.renderOrder === 2)!]); uniforms.uClear.value = 1
  const jets = run.mates.map(m => { const j = makeJet(scene, uniforms, 'senior', PAINT[m.who]); j.group.scale.setScalar(1.75); return j }); inMirror(city.ship)
  // satu cincin per tingkat, karena jendelanya berbeda
  const rings = { kadet: null, pilot: null, ace: null } as Record<string, ReturnType<typeof makeRing> | null>
  const ringOf = () => (rings[run.level] ??= (() => { const r = makeRing(uniforms, run.tune); r.ring.frustumCulled = false; r.ring.renderOrder = 12; r.ring.visible = false; scene.add(r.ring); return r })())
  const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(1, 0.93, 0.7, THREE.LinearSRGBColorSpace), toneMapped: false })), halo = new THREE.Mesh(orb.geometry, new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(0.95, 0.62, 0.17, THREE.LinearSRGBColorSpace), toneMapped: false, side: THREE.BackSide })); orb.scale.setScalar(3.2); halo.scale.setScalar(1.7); orb.add(halo); orb.visible = false; inMirror(orb); scene.add(orb)
  document.body.classList.add('ms-city'); signal.addEventListener('abort', () => { document.body.classList.remove('ms-city', 'ms-hunted', 'ms-film', 'ms-ring'); $('rear').className = 'ngarai'; hush(false); radio.patient = false })
  radio.patient = true

  const film = makeFilm(rig.camera), FILM = '2.1-gilang', PANEL = '2.1-tengah'; run.panel = host.scene.ready(PANEL); run.busy = () => radio.busy
  // adegan bisa dilewati kalau sudah pernah ditonton
  const skip = document.createElement('button'); skip.type = 'button'; skip.className = 'ms-skip'; skip.hidden = true; const jump = () => { if (run.phase === 'adegan' && seen(FILM) && !rig.paused) { radio.clear(); run.skip() } }
  skip.addEventListener('click', jump, { signal }); addEventListener('keydown', e => { if (e.code === 'Enter' && !e.repeat) jump() }, { signal })

  // --- HUD
  const el = (cls: string, text = '') => { const n = document.createElement('span'); n.className = cls; n.textContent = text; return n }
  const amber = el('ms-amber'), white = el('ms-flash'), tags = run.mates.map(m => { const n = el('ms-tag', NAME[m.who]); n.style.setProperty('--who', PAINT[m.who]); return n }); $('ms-world').replaceChildren(amber, white, ...tags, skip)
  /** aba-aba tiap jenis rintangan, sekali saja */
  const warned = new Set<string>(), once = (k: string, key: Key) => { if (!warned.has(k)) { warned.add(k); msg(t(key), false, 2.6) } }
  const hud = $('ms-hud'); let hearts: HTMLElement[] = [], glare = 0, warmed = false
  /** versi panel: kalimat yang diucapkan narator di adegannya tidak diulang di radio. Yang tidak ada di sana tetap di radio, supaya tidak ada yang hilang */
  const heard = (codes: Code[]) => (run.panel ? codes.filter(c => !host.scene.says(PANEL, c)) : codes)
  const silence = (on: boolean) => { if (on !== silent) hush((silent = on)) }

  run.on = {
    mark: k => {
      if (k === 'rumah' && run.panel) host.scene.warm(PANEL, true)
      if (k === 'jatuh') say(['2.1-08'], true); if (k === 'naik') { say(['2.1-09', '2.1-10']); msg(t('m21.rise'), false, 3) } if (k === 'rumah') say(run.panel ? heard(['2.1-11', '2.1-12']) : ['2.1-11', '2.1-12', '2.1-12d', '2.1-13'], true)
      if (k === 'celah') say(['2.1-19', '2.1-20'])
    },
    surge: (g: Surge) => { beep(150, 0.7, 0.06, 300); buzz(50); if (g.b - g.a > 150) once('naik', 'm21.surgeUp'); else once('semburan', 'm21.surge') },
    vine: () => { rig.shake = 1; glare = 0.35; beep(660, 0.5, 0.05, 330) },
    // panel manga kalau sudah ada; adegan 3D kalau belum, atau kalau panelnya gagal dimuat
    film: () => {
      const inGame = () => { run.panel = false; run.replied = false; film.begin(run.f.pos); silence(true); hud.classList.add('on') }
      if (!run.panel) return inGame()
      radio.clear(); void host.scene.play(PANEL).then(ok => { if (signal.aborted) return; if (ok) run.skip(); else inGame() })
    },
    reply: () => { buzz(30) },
    caught: () => { beep(196, 2.6, 0.03, 98); buzz([30, 60, 200]) },
    back: () => { if (run.panel) rig.ease = 1; else markSeen(FILM); silence(false); rig.snap(); rig.clear(); for (const j of jets) j.trailReset(); glare = 0.12; say(heard(['2.1-14'])) },
    under: () => { beep(1200, 0.12, 0.04, 1800); flyby(); msg(t('m21.under'), true, 1.6) },
    bump: why => { hurtSound(); rig.shake = 1; buzz([90, 40, 90]); fx.scrape(run.f.pos, new THREE.Vector3(Math.cos(run.f.yaw), 0, -Math.sin(run.f.yaw)), run.f.vel, 24); if (run.hp > 0) msg(t(why === 'titian' ? 'm21.bridge' : why === 'beku' ? 'm21.frozen' : why === 'derek' ? 'm21.crane' : why === 'sulur' ? 'm21.vine' : 'm21.wall'), false, 1.2) },
    mote: () => { beep(660, 0.5, 0.05, 330); buzz(60); rig.shake = Math.max(rig.shake, 0.3); glare = 0.25 },
    fire: s => { beepT = 0; inside = false; if (s.first) { silence(true); radio.clear(); say(['2.1-15'], true) } else beep(392, 0.4, 0.05, 523) },
    dodge: s => { silence(false); flyby(); beep(880, 0.16, 0.05, 1760); buzz(30); rig.shake = Math.max(rig.shake, s.first ? 0.7 : 0.25); if (s.first) { glare = 0.6; boom('kill', [run.f.pos.x, run.f.pos.y, run.f.pos.z]); say(['2.1-16', '2.1-17', '2.1-18']) } },
    fail: () => { failed = true; radio.clear(); if (run.why === 'rusak') { silence(false); beep(330, 0.4, 0.06, 110) } else { silence(true); beep(262, 1.8, 0.05, 131); buzz([200, 80, 300]) } out = run.why === 'rusak' ? -1.8 : -3 },
    out: () => { out = 0.01; hud.classList.remove('on'); beep(880, 0.2, 0.05, 1760); buzz([40, 40, 80]) },
  }

  const p = new THREE.Vector3()
  function posed(dt: number) {
    const { f } = run
    run.mates.forEach((m, i) => { const j = jets[i]; j.group.visible = m.pos.distanceTo(f.pos) < 2600; j.group.position.copy(m.pos); j.group.rotation.set(m.pitch, m.yaw, m.bank + (run.phase === 'terbang' ? m.nod : 0)); j.trailStep(dt); j.trail.visible = false; j.u.uBurn.value = m.burn; j.u.uGround.value.y = Math.max(0, heightAt(m.pos.x, m.pos.z)) })
  }
  function step(real: number, inp: Input) {
    if (mode === 'latar') { rig!.orbit(real, run.f.pos.y - 6); rig!.pose(real); jet.trail.visible = false; for (const j of jets) j.group.visible = j.trail.visible = false; city.step(null, real, 0); fx.step(real); return }
    run.step(real, inp); const dt = real * run.slow, { f } = run
    home = Math.max(home, smooth(-600, S.drops - 200, run.s)); uniforms.uClear.value = 1 - 0.96 * smooth(S.drops, 11200, run.s)
    if (run.phase === 'terbungkus') { f.pitch *= 1 - dt; f.bank *= 1 - dt }
    rig!.pose(dt); jet.trail.visible = run.phase === 'terbang'; city.step(run, dt, home); city.home(run, dt)
    if (run.phase === 'adegan') {
      radio.step(real); fx.step(dt); if (run.film >= 20.4) say(['2.1-14']) // sunyi dulu, baru Togar memanggil
      const l = at(8897, -103); uniforms.uFlash.value.set(l.x, BALCONY + 12, l.z, film.glow(run.film)); glare = 0; return posed(dt)
    }
    rig!.tick(dt); { const v = run.vines.find(g => g.s - run.s > 0 && g.s - run.s < 460); if (v) once('sulur', 'm21.strand') } if (run.phase === 'jatuh') fx.burning(f.pos)
    if (run.hp === 1 && run.phase === 'terbang' && Math.random() < 0.12) fx.damaged(f.pos, true)
    posed(dt)
    const n = run.shot; orb.visible = !!n; if (n) { orb.position.copy(n.pos); if (Math.random() < 0.6 && !n.first) fx.flare(n.pos) }
    // nada makin rapat = makin dekat. Cincin pertama sunyi
    if (n?.live && !n.first) { if ((beepT -= dt) < 0) { beepT = run.now ? 0.075 : Math.min(0.5, Math.max(0.11, n.tti * 0.2)); if (run.now) beep(1760, 0.055, 0.06); else beep(880, 0.05, 0.035) } }
    if (n?.live && run.now && !inside) { inside = true; buzz(70) }
    const close = run.s > S.fall && run.phase === 'terbang' && f.pos.y < run.damar + 24; if (close && (warn -= dt) < 0) { warn = 0.9; beep(520, 0.12, 0.05, 780); msg(t('m21.up'), false, 0.8) } if (!close) warn = 0
    glare = Math.max(0, glare - real * 0.9)
    if (out < 0 && (out += real) >= 0) { out = 0; silence(false); radio.clear(); hud.classList.remove('on'); const c = run.checkpoint; host.fail(0, run.why === 'rusak' ? 'm15.broken' : 'm21.wrapped', AGAIN[c]) }
    else if (out > 0) { out += real; if (out > 20 || (out > 4 && !radio.busy)) { out = 0; host.win({ stars: [true, run.missed === 0, run.under] }) } }
  }

  function draw() {
    const on = mode === 'main', live = on && run.phase === 'terbang', { f } = run, { pin } = rig!
    const cut = on && run.phase === 'adegan' && !run.panel
    if (on) { if (cut) { film.frame(run, rig!.time); rig!.lens(); rig!.reticle(false) } else { rig!.chase(); rig!.reticle(live && !run.shot?.live) } }
    document.body.classList.toggle('ms-film', cut); skip.hidden = !cut || !seen(FILM); if (!skip.hidden) { const w = t('story.skip'); if (skip.textContent !== w) skip.textContent = w }
    document.body.classList.toggle('ms-hunted', live && run.hunter.on)
    if (hearts.length !== run.tune.hp) { hearts = Array.from({ length: run.tune.hp }, () => document.createElement('i')); $('hp').replaceChildren(...hearts) }
    hearts.forEach((h, i) => { h.className = i < run.hp ? 'on' : '' })
    const full = run.phase === 'terbungkus' ? Math.min(1, run.t * 0.55) : 0; amber.style.opacity = on ? Math.min(1, run.wrapped * 0.85 + full).toFixed(3) : '0'; amber.style.setProperty('--in', `${Math.round(74 - run.wrapped * 34 - full * 40)}%`); white.style.opacity = on ? (glare * 0.7).toFixed(3) : '0'
    // nama jet: disembunyikan selama cincin tampil, dan disusun ke atas kalau berimpit
    const ringing = live && !!run.shot?.live, spots: [number, number][] = []; document.body.classList.toggle('ms-ring', ringing)
    run.mates.forEach((m, i) => {
      const d = m.pos.distanceTo(f.pos); if (!live || ringing || d > 900 || (m.still && d > 700)) { tags[i].hidden = true; return }
      p.copy(m.pos).setY(m.pos.y + 13); pin(tags[i], p, i === 0); if (tags[i].hidden) return
      onScreen(rig!.camera, p, p); const x = ((p.x + 1) * innerWidth) / 2; let y = ((1 - p.y) * innerHeight) / 2, up = 0; while (spots.some(q => Math.abs(q[0] - x) < 54 && Math.abs(q[1] - y) < 17) && up < 3) { y -= 18; up++ } spots.push([x, y]); if (radio.busy && y < 104 && Math.abs(x - innerWidth / 2) < Math.min(260, (innerWidth - 370) / 2) + 40) tags[i].hidden = true; tags[i].style.marginTop = up ? `${-18 * up}px` : ''
    })
    const r = ringOf(), n = run.shot; for (const k in rings) if (rings[k]) rings[k]!.ring.visible = false
    if (live && n?.live) { r.ring.visible = true; onScreen(rig!.camera, f.pos, p); r.uniforms.uAt.value.set(p.x, p.y); r.uniforms.uTti.value = Math.max(0, n.tti) }
    rig!.draw(cold)
    if (cut || run.greeting) $('fire').className = run.greeting ? 'now' : ''
    if (live && failed && run.tune.cue && run.now && !f.rollWait) $('fire').className = 'now'; else if (live && f.rollWait > 0) $('fire').className = 'wait'
    mirror(rig!.renderer, f, live && run.hunter.on, '', [{ pos: run.hunter.pos, away: run.hunter.away }])
  }

  function begin(quick: boolean, from = 0) {
    mode = 'main'; rig!.paused = false; out = 0; warn = glare = 0; run.reset(savedLevel(), from); city.settle(run.s); silence(false); if (!from) failed = false; input.top = false; input.used = false; if (!quick) warned.clear(); home = from ? 1 : 0
    run.panel = host.scene.ready(PANEL); if (run.panel && from < 2 && !warmed) { warmed = true; host.scene.warm(PANEL) } // puluhan MB: ambil sejak misi dimulai
    rig!.snap(); rig!.clear(); if (!quick) rig!.forget(); for (const j of jets) j.trailReset(); hud.classList.add('on'); startMusic(); buzz(20); if (!from) say(['2.1-06', '2.1-07'])
  }
  const api: MissionStage = {
    idle() { mode = 'latar'; rig.paused = false; hud.classList.remove('on'); rig.clear(); silence(false); run.reset(savedLevel()); out = 0; uniforms.uClear.value = 1; rig.snap(); rig.orbit(0, run.f.pos.y - 6) },
    start: (_, quick) => begin(quick, num('dari', 0)), retry: () => begin(true, run.checkpoint), pause(on) { rig.paused = on },
  }
  const bot = (name: string | null) => makePilot(run, HABITS[name ?? 'biasa'] ?? HABITS.biasa, () => { if (run.f.roll()) run.rolled() })
  // ?misi=2.1&sim=1&di=6000 : bekukan gambar `sim` detik setelah s = 6000. &cincin=1 : `sim` detik setelah cincin pertama muncul. &bungkus=1 : setelah terbungkus. &adegan=12 : detik ke-12 adegan Gilang
  if (q.has('sim')) {
    document.body.classList.add('ms-fly'); begin(false, num('dari', 0)); const pilot = bot(q.get('pilot') ?? 'rapi'), go = num('di', 0); let since = -1; host.fail = () => {}
    for (let i = 0; i < 60 * 300; i++) { rig.time = uniforms.uTime.value += run.slow / 60; if (q.has('adegan') && run.phase === 'terbang') rig.chase(); step(1 / 60, pilot(1 / 60)); if (since < 0 && (q.has('cincin') ? !!run.shot : q.has('bungkus') ? run.phase === 'terbungkus' : q.has('adegan') ? run.film >= num('adegan', 0) && run.phase === 'adegan' : run.s >= go)) since = 0; if (since >= 0 && (since += 1 / 60) >= num('sim', 0)) break }
    if (q.has('mundur')) rig.turnBack()
    draw(); document.body.dataset.ready = JSON.stringify({ phase: run.phase, s: Math.round(run.s), lat: Math.round(run.lat), y: Math.round(run.f.pos.y), damar: Math.round(run.damar), hp: run.hp, tti: run.shot?.tti.toFixed(2), tris: rig.renderer.info.render.triangles, calls: rig.renderer.info.render.calls })
    return { idle() {}, start() {}, retry() {}, pause() {} }
  }
  const auto = q.has('pilot') ? bot(q.get('pilot')) : null
  api.idle()
  rig.run({
    speed: num('cepat', 1), step: dt => step(dt, auto && mode === 'main' ? auto(dt) : input), frame: draw, playing: () => mode === 'main', quiet: () => mode === 'latar' || silent || run.phase === 'adegan', burn: () => run.f.burn,
    state: () => ({ misi: '2.1', mode, phase: run.phase, s: Math.round(run.s), lat: Math.round(run.lat), y: Math.round(run.f.pos.y), damar: Math.round(run.damar), hp: run.hp, missed: run.missed, dodged: run.dodged, tti: +(run.shot?.live ? run.shot.tti : 9).toFixed(2), checkpoint: run.checkpoint, film: +run.film.toFixed(1), replied: run.replied, under: run.under, yaw: +run.f.yaw.toFixed(2), speed: Math.round(run.f.speed), silent }),
  })
  return api
}
