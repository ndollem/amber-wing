// Misi 1.5 Ujian Akhir: lampu nilai, pilihan tanpa tulisan, menuntun Raka lewat kaca spion, menembus awan, dan mendarat. Aturannya di exam.ts.
import { searah } from '../searah'
import * as THREE from 'three'
import { level as savedLevel } from '../../difficulty'
import type { Input } from '../../flight'
import { t, type Key } from '../../i18n'
import { lapangan } from '../m11/bangunan'
import { makeJet } from '../../jet'
import { EKOR } from '../../pesawat/bentuk'
import { beep, boom, buzz, hurtSound, startMusic } from '../../sound'
import { $ } from '../../stage'
import { heightAt } from '../../world'
import { RUNWAY } from '../m11/course'
import { inMirror, makeMirror } from '../mirror'
import type { MissionHost, MissionStage } from '../missions'
import { PipitEngine } from '../pipit'
import { makeProps } from '../props'
import { makeRig } from '../rig'
import { DECK, Exam, bareRock, exam as gates, volcano } from './exam'
import { HABITS, makePilot } from './pilot'
import { makeStorm } from './view'

export function load(host: MissionHost): MissionStage | null {
  const { radio, signal } = host, q = new URLSearchParams(location.search), num = (k: string, d: number) => Number(q.get(k) ?? d)
  let mode: 'latar' | 'main' = 'latar', out = 0, bolt = 4, white = 0, smoke = 0, seen = 0, down = 0, brake = false
  const exam = new Exam(savedLevel())
  const rig = makeRig(host, { shape: volcano, bare: bareRock, plan: lapangan(bareRock), skin: 'alap', size: 1.75, theme: 'badai', flight: () => exam.f, canRoll: () => mode === 'main' && ['ujian', 'pilih', 'cari', 'tuntun'].includes(exam.phase) })
  if (!rig) return null
  const { scene, uniforms, jet, fx, input, msg, say } = rig, hud = $('ms-hud'), cold = new PipitEngine(), mirror = makeMirror(scene, uniforms, [scene.children[0], scene.children.find(o => o.renderOrder === 2)!])
  const storm = makeStorm(scene, uniforms, fx), raka = makeJet(scene, uniforms, 'senior', EKOR.raka), mates = ['#6f9f7a', '#9a7fc0'].map(k => makeJet(scene, uniforms, 'senior', k)); raka.group.scale.setScalar(2.1); inMirror(raka.group); for (const m of mates) m.group.scale.setScalar(2.05)
  // lampu ekor Bayu: satu-satunya warna di dalam abu
  const tail = makeProps(scene, uniforms, [{ x: -2.85, y: 4.3, z: 7.4, w: 0.7, h: 0.6, d: 0.9, color: '#ff3a22', lit: true }, { x: 2.85, y: 4.3, z: 7.4, w: 0.7, h: 0.6, d: 0.9, color: '#ff3a22', lit: true }]); jet.group.add(tail)
  radio.patient = true
  document.body.classList.add('ms-exam'); signal.addEventListener('abort', () => { document.body.classList.remove('ms-exam', 'ms-lead', 'ms-hurt'); $('rear').className = 'ngarai'; radio.patient = false })
  for (const [n, type, on] of [['brake', 'pointerdown', true], ['brake', 'pointerup', false], ['brake', 'pointercancel', false]] as const) $(n).addEventListener(type, e => { if (on) $(n).setPointerCapture((e as PointerEvent).pointerId); brake = on }, { signal })
  addEventListener('keydown', e => { if (e.code === 'KeyS') brake = true }, { signal }); addEventListener('keyup', e => { if (e.code === 'KeyS') brake = false }, { signal }); addEventListener('blur', () => { brake = false }, { signal })

  // --- HUD
  const el = (cls: string, text = '') => { const n = document.createElement('span'); n.className = cls; n.textContent = text; return n }
  const ash = el('ms-ash2'), flash = el('ms-flash'), grade = el('ms-grade'), lampDot = document.createElement('i'), word = document.createElement('b'), bar = el('ms-gapbar'), pin1 = document.createElement('i'), far = document.createElement('b'), mark = el('ms-mark'), tag = el('ms-tag', 'Raka')
  grade.append(word, lampDot); bar.append(pin1, far); tag.style.setProperty('--who', EKOR.raka); $('ms-world').replaceChildren(ash, flash, tag, mark, grade, bar)

  let hearts: HTMLElement[] = []
  const zones = new Set<string>()
  exam.on = {
    gate: (n, ok) => { beep(ok ? 990 : 420, 0.07, 0.035, ok ? 1320 : 380); buzz(15); if (n === 1) { beep(1320, 0.3, 0.04, 1320); say(['1.5-08']) } },
    dead: () => { strike(1); say(['1.5-09', '1.5-10', '1.5-11']) },
    call: n => say([n === 20 ? '1.5-12' : '1.5-13']),
    turn: () => { beep(200, 0.35, 0.05, 110); buzz([60, 40, 60]); say(['1.5-14', '1.5-15'], true); seen = 0 },
    found: () => { strike(0.8); say(['1.5-16', '1.5-17', '1.5-18']); msg(t('m15.keep'), true, 5) },
    far: () => say(['1.5-19']), gapIn: () => say(['1.5-20', '1.5-21']), above: () => say(['1.5-22', '1.5-23']), runway: () => say(['1.5-24']),
    scratch: why => { hurtSound(); buzz([50, 30, 50]); msg(t(why === 'abu' ? 'm15.hitAsh' : why === 'curam' ? 'm15.steep' : 'm15.hitRock'), false, 1.8); fx.air(exam.raka.pos.x, exam.raka.pos.y, exam.raka.pos.z) },
    hurt: why => { const p = exam.f.pos; hurtSound(); rig.shake = 1; buzz([90, 40, 90]); if (why === 'petir') strike(1); else fx.air(p.x, p.y, p.z); if (exam.hp > 0) msg(t(`m15.h.${why}`), false, 1.3) },
    zone: z => { zones.add(z); msg(t(`m15.z.${z}`), false, 3); beep(620, 0.1, 0.05); beep(620, 0.1, 0.05, 620) },
    strike: b => { white = Math.max(white, 0.7); uniforms.uFlash.value.set(b.x, 200, b.z, 1.4); boom('kill', [b.x, 200, b.z]); rig.shake = Math.max(rig.shake, 0.4) },
    land: () => { hud.classList.remove('on'); bar.hidden = true },
    touch: () => { const p = exam.raka.pos; for (let i = 0; i < 3; i++) fx.scrape(p, new THREE.Vector3(0, 0, i - 1), exam.f.vel, 26); beep(120, 0.4, 0.05, 60); buzz(60) },
    done: () => { host.scene.warm('1.5-tutup', true); out = 0.01; beep(880, 0.2, 0.05, 1760); buzz([40, 40, 80]) },
    fail: () => { out = -1.6; radio.clear(); if (exam.why === 'rusak') fx.kill(exam.f.pos); if (exam.why !== 'lulus') beep(330, 0.4, 0.06, 110) },
  }
  /** petir: seisi langit terang sekejap, gunturnya menyusul */
  function strike(k: number) { white = k; bolt = 5 + Math.random() * 6; const a = Math.random() * 6.28, p = exam.f.pos; uniforms.uFlash.value.set(p.x + Math.cos(a) * 500, 420, p.z + Math.sin(a) * 500, 1.5 * k); boom('kill', [p.x + Math.cos(a) * 900, 300, p.z + Math.sin(a) * 900]) }

  const auto = q.has('pilot') || q.has('sim') ? makePilot(exam, HABITS[q.get('pilot') ?? 'rapi'] ?? HABITS.biasa) : null
  const v = new THREE.Vector3()
  function step(dt: number, inp: Input) {
    const { f } = exam, on = mode === 'main'
    white = Math.max(0, white - dt * 3.2)
    if (!on) { rig!.orbit(dt, RUNWAY.y); rig!.pose(dt); jet.trail.visible = false; for (const j of [raka, ...mates]) j.group.visible = j.trail.visible = false; storm.step(null, dt, f.vel); fx.step(dt); uniforms.uClear.value = 0; if ((bolt -= dt) < 0) strike(0.6); return }
    if (!auto) exam.hold = brake; exam.step(dt, inp)
    rig!.pose(dt); jet.trail.visible = exam.clear > 0.4; rig!.tick(dt); storm.step(exam, dt, f.vel)
    uniforms.uClear.value = exam.clear
    if (white > 0.05) uniforms.uFlash.value.w = Math.max(uniforms.uFlash.value.w, white * 1.5)
    const under = exam.clear < 0.3; if (under && (bolt -= dt) < 0) strike(0.5 + Math.random() * 0.5)
    const r = exam.raka, g = raka.group; g.visible = true; g.position.copy(r.pos); g.rotation.set(r.pitch, r.yaw, r.bank); searah(g, dt); raka.trailStep(dt); raka.trail.visible = false; raka.u.uBurn.value = r.burn; raka.u.uGround.value.y = Math.max(0, heightAt(r.pos.x, r.pos.z))
    // jet Raka kehilangan nyala: badannya gelap, hanya asap hitam yang tertinggal
    if (exam.phase !== 'ujian' && exam.phase !== 'selesai' && (smoke -= dt) < 0) { smoke = exam.phase === 'pilih' ? 0.05 : 0.13; fx.damaged(v.set(0, 0, 8).applyMatrix4(g.matrixWorld), exam.phase === 'pilih' && exam.t < 2.5) }
    mates.forEach((m, i) => { const show = exam.phase === 'ujian' || exam.phase === 'pilih'; m.group.visible = show; m.trail.visible = false; m.group.position.copy(exam.mates[i]); m.group.rotation.set(0, exam.matesYaw, 0); searah(m.group, dt, true); m.trailStep(dt); m.u.uBurn.value = 0.45 })
    tail.visible = exam.phase === 'cari' || exam.phase === 'tuntun' ? rig!.time % 0.9 < 0.5 : false
    if (exam.phase === 'cari') seen += dt
    if (out < 0 && (out += dt) >= 0) {
      out = 0; radio.clear(); hud.classList.remove('on'); const c = exam.checkpoint, again: Key | undefined = c === 1 ? 'm15.fromB' : c === 2 ? 'm15.fromC' : c === 3 ? 'm15.fromD' : undefined
      host.fail(0, exam.why === 'lulus' ? 'm15.passed' : exam.why === 'hilang' ? 'm15.gone' : exam.why === 'rusak' ? 'm15.broken' : 'm15.lowRaka', again)
    } else if (out > 0) { out += dt; if (out > 18 || (out > 2 && !radio.busy)) { out = 0; host.win({ time: exam.time, stars: [true, exam.scratches === 0, exam.wideLost === 0] }) } }
  }

  function draw() {
    const on = mode === 'main', { f, phase } = exam, live = on && !['mendarat', 'selesai', 'gagal'].includes(phase), lead = live && phase === 'tuntun', { pin } = rig!
    if (on) { down += ((phase === 'mendarat' || phase === 'selesai' ? 1.5 : 0) - down) * 0.05; rig!.chase(live && !exam.clear ? 0.1 : 0, down); rig!.reticle(live) }
    document.body.classList.toggle('ms-lead', lead); $('brake').className = `ngarai${brake ? ' on' : ''}`
    const veil = on ? Math.max(exam.ashAt(f.pos) * 0.82, Math.max(0, 1 - Math.abs(f.pos.y - DECK) / 52) * 0.9) : 0; ash.style.opacity = veil.toFixed(3); ash.classList.toggle('up', f.pos.y > DECK - 40); flash.style.opacity = (white * 0.36).toFixed(3)
    if (hearts.length !== exam.tune.hp) { hearts = Array.from({ length: exam.tune.hp }, () => document.createElement('i')); $('hp').replaceChildren(...hearts) }
    hearts.forEach((h, i) => { h.className = i < exam.hp ? 'on' : '' }); document.body.classList.toggle('ms-hurt', live && exam.phase !== 'pilih'); if (live && exam.hp === 1 && Math.random() < 0.12) fx.damaged(f.pos, true)
    grade.hidden = !live; if (word.textContent !== t('m15.grade')) word.textContent = t('m15.grade'); lampDot.className = exam.grade
    bar.hidden = !lead; if (lead) { const k = Math.min(1, exam.gap / 300); pin1.style.left = `${(k * 100).toFixed(1)}%`; const ok = exam.gap >= 55 && exam.gap <= 150; bar.classList.toggle('ok', ok); const s = `Raka ${Math.round(exam.gap / 5) * 5} m${exam.gap > 150 ? `  ${t('m15.slow')}` : exam.gap < 55 ? `  ${t('m15.fast')}` : ''}`; if (far.textContent !== s) far.textContent = s }
    // penunjuk. Di babak pilihan sengaja tidak ada tulisan apa pun: hanya gerbang yang menyala di kanan, dan abu di kiri
    mark.hidden = true
    if (phase === 'ujian' && on && gates[exam.next]) { const g = gates[exam.next], d = Math.hypot(g.x - f.pos.x, g.z - f.pos.z); mark.textContent = `${exam.next + 1}  ${Math.round(d / 10) * 10} m`; pin(mark, v.set(g.x, g.y, g.z), true); if (d < 170) mark.hidden = true }
    else if (lead) { const w = exam.target, d = Math.hypot(w.x - f.pos.x, w.z - f.pos.z); mark.textContent = `${t(exam.way === 0 ? 'm15.gap' : exam.way < 3 ? 'm15.hot' : exam.way < 4 ? 'm15.on' : 'm15.runway')}  ${Math.round(d / 10) * 10} m`; pin(mark, v.set(w.x, exam.way < 2 ? 150 : exam.way === 2 ? DECK + 160 : exam.way < 5 ? DECK + 170 : 130, w.z), true); if (d < 160) mark.hidden = true }
    tag.hidden = true; if (on && (phase === 'ujian' || (phase === 'cari' && seen > 5))) pin(tag, v.copy(exam.raka.pos).setY(exam.raka.pos.y + 15), phase === 'cari')
    storm.deck(rig!.camera.position); rig!.draw(cold)
    mirror(rig!.renderer, f, lead, exam.gap > 150 || exam.gap < 50 ? 'aim' : '', [{ pos: exam.raka.pos, away: 0 }])
  }

  function begin(quick: boolean, from = 0) {
    mode = 'main'; rig!.paused = false; out = 0; brake = false; exam.reset(savedLevel(), from); input.top = false; input.used = false; bolt = 5; white = 0
    rig!.snap(); rig!.clear(); if (!quick) rig!.forget(); raka.trailReset(); hud.classList.add('on'); startMusic(); buzz(20); if (!from) say(['1.5-06', '1.5-07'])
  }
  const api: MissionStage = {
    idle() { mode = 'latar'; rig.paused = false; hud.classList.remove('on'); rig.clear(); exam.reset(savedLevel()); exam.f.pos.set(RUNWAY.start, RUNWAY.y + 5, RUNWAY.z); exam.f.yaw = -Math.PI / 2; exam.f.speed = 0; exam.f.pitch = exam.f.bank = 0; out = 0; rig.snap(); rig.orbit(0, RUNWAY.y) },
    start: (_, quick) => begin(quick, num('dari', 0)), // ?dari=2 : mulai dari menuntun, untuk uji
    retry: () => begin(true, exam.checkpoint), pause(on) { rig.paused = on; if (on) brake = false },
  }
  // ?misi=1.5&babak=cari&sim=6 : bekukan gambar `sim` detik setelah babak itu dimulai. zona-batu, zona-abu, zona-tiang, zona-lava, zona-petir = saat rintangan itu dimulai. Babak: ujian, pilih, cari, tuntun, atas, landas, mendarat, selesai
  if (q.has('sim')) {
    document.body.classList.add('ms-fly'); begin(false); const want = q.get('babak') ?? 'ujian'; let since = -1
    for (let i = 0; i < 60 * 400; i++) { rig.time = uniforms.uTime.value += 1 / 60; step(1 / 60, auto!(1 / 60)); if (since < 0 && (want.startsWith('zona-') ? zones.has(want.slice(5)) : want === 'atas' ? exam.clear > 0.9 : want === 'landas' ? exam.way >= 5 && exam.f.pos.y < DECK - 30 : exam.phase === want)) since = 0; if (since >= 0 && (since += 1 / 60) >= num('sim', 0) && (!q.has('sambar') || exam.bolts.some(b => (q.get('sambar') === '1') === b.done && b.t > 0.5))) break }
    rig.time = uniforms.uTime.value = Math.floor(rig.time / 0.24) * 0.24 // garis tanda sedang menyala
    if (q.has('kilat')) { strike(1); uniforms.uFlash.value.w = 1.5 }
    if (exam.phase === 'mendarat') down = 1.5
    draw()
    document.body.dataset.ready = JSON.stringify({ phase: exam.phase, way: exam.way, time: +exam.time.toFixed(1), y: Math.round(exam.f.pos.y), gap: Math.round(exam.gap), clear: +exam.clear.toFixed(2), tris: rig.renderer.info.render.triangles, calls: rig.renderer.info.render.calls })
    return { idle() {}, start() {}, retry() {}, pause() {} }
  }
  api.idle()
  rig.run({
    speed: num('cepat', 1), step: dt => step(dt, auto && mode === 'main' ? auto(dt) : input), frame: draw, playing: () => mode === 'main', quiet: () => mode === 'latar' || exam.phase === 'selesai', burn: () => exam.f.burn - (exam.hold ? 0.3 : 0),
    state: () => ({ misi: '1.5', mode, phase: exam.phase, grade: exam.grade, next: exam.next, way: exam.way, time: +exam.time.toFixed(1), t: +exam.t.toFixed(1), gap: Math.round(exam.gap), speed: Math.round(exam.f.speed), scratches: exam.scratches, hp: exam.hp, checkpoint: exam.checkpoint, clear: +exam.clear.toFixed(2), y: Math.round(exam.f.pos.y), yaw: +exam.f.yaw.toFixed(2) }),
  })
  return api
}
