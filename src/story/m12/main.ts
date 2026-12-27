// Misi 1.2 Nilai Amber: kamera atas, misil darat, radio sesuai pemicu naskah, dan HUD. Aturannya di range.ts.
import * as THREE from 'three'
import { TUNING, level as savedLevel } from '../../difficulty'
import type { Enemies } from '../../enemies'
import type { Input } from '../../flight'
import { t } from '../../i18n'
import { makeMissiles } from '../../missiles'
import { cincin } from '../../tombol'
import { beep, boom, buzz, startMusic } from '../../sound'
import { $ } from '../../stage'
import { heightAt } from '../../world'
import { denah } from '../m11/bangunan'
import { RUNWAY } from '../m11/course'
import type { MissionHost, MissionStage } from '../missions'
import { FOV, makeRig, put } from '../rig'
import { HABITS, THUMBS, makePilot, makeThumb } from './pilot'
import { FAST, HIGH, LOADED, LOW, LOWS, PROMISED, Range, SHED, coast, sandy } from './range'
import { makeRange } from './view'

const SWITCH = 0.7

export function load(host: MissionHost): MissionStage | null {
  const { radio, signal } = host, q = new URLSearchParams(location.search), num = (k: string, d: number) => Number(q.get(k) ?? d)
  let mode: 'latar' | 'main' = 'latar', topT = 0, out = 0, fled = -1, calm = 0, wisp = 0, coached = false, coachedLow = false, nagged = 0, look = 0, focus = 0
  const range = new Range(savedLevel())
  const rig = makeRig(host, { top: true, shape: coast, bare: sandy, plan: denah(sandy), flight: () => range.f, canRoll: () => mode === 'main', missile: fire })
  if (!rig) return null
  const { scene, uniforms, jet, fx, input, msg, say, camera } = rig, view = makeRange(scene, uniforms, range.targets), hud = $('ms-hud')
  const none = { list: [] } as unknown as Enemies // tidak ada musuh di misi ini
  const missiles = makeMissiles(scene, fx, none, jet.buildMissile, jet.buildMark, p => { rig.shake = Math.max(rig.shake, 0.35); range.land(p) }, false)
  const sight = jet.buildSight(); let pop = 0, was = 0
  document.body.classList.add('ms-arm'); signal.addEventListener('abort', () => document.body.classList.remove('ms-arm', 'ms-low'))
  const isi = cincin('missile', PROMISED)

  function fire() {
    if (mode !== 'main' || rig!.paused) return
    if (range.phase === 'masuk') { msg(t('m12.closed'), false, 1.4); beep(300, 0.1, 0.04); return }
    if (range.phase !== 'terbang') return
    // Kadet dijaga supaya jatah misil tidak terbuang ke dalam kabut
    if (range.veiled && range.level === 'kadet') { msg(t('m12.fog'), false, 1.4); beep(300, 0.1, 0.04); return }
    if (!input.top || topT < 0.6) { msg(t('m12.camera'), false, 1.6); nagged = 2; beep(300, 0.1, 0.04); return } // jangan buang misil dari kamera belakang
    if (!missiles.fire(jet.group, range.f.speed, range.aim, true, null)) { if (missiles.ammo <= 0) beep(220, 0.12, 0.05); return }
    range.shots++; calm = 0; buzz(25)
    if (range.shots === 2) say(['1.2-06', '1.2-07'])
  }

  // --- penanda sasaran
  const tags = range.targets.map(o => { const n = document.createElement('span'); n.className = 'ms-mark ms-target'; n.textContent = String(o.n); return n }), depot = document.createElement('span'); depot.className = 'ms-mark ms-cut'
  const lead = document.createElement('span'); lead.className = 'ms-lead'
  const mark = document.createElement('span'); mark.className = 'ms-mark'
  $('ms-world').replaceChildren(...tags, depot, lead, mark)

  range.motor.onCough = rig.cough
  range.on = {
    gate: (n, ok) => { view.gates(n + 1); beep(ok ? 990 : 300, ok ? 0.07 : 0.18, 0.04, ok ? 1320 : 200); buzz(ok ? 15 : [50, 30, 50]); msg(ok ? t('m12.low', { n: LOWS.length - n - 1 }) : t('m12.lowMiss', { t: LOW.cost }), ok, 1.1) },
    open: () => { msg(t('m12.open'), true, 2.4); beep(880, 0.16, 0.05, 1320); say(['1.2-05'], true) },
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
    done: () => { host.scene.warm('1.2-tutup', true); out = 0.01; beep(880, 0.2, 0.05, 1760); buzz([40, 40, 80]); if (!host.scene.ready('1.2-tutup')) say(['1.2-10']); /* di versi bergerak, nilai ambernya diperlihatkan lewat lampu papan nilai lalu ditanyakan Bayu */ hud.classList.remove('on') },
    empty: () => { out = -1.4; beep(330, 0.4, 0.06, 110); buzz([120, 60, 120]) },
  }

  // --- satu langkah
  const p = new THREE.Vector3(), eye = new THREE.Vector3(), chaseP = new THREE.Vector3(), chaseQ = new THREE.Quaternion(), topQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0))
  /** tempat pointer boleh berada: tidak di bawah tombol kanan, dan tidak di bawah kotak radio */
  function room() {
    const W = innerWidth, H = innerHeight, half = H / 2, a = W / H, tb = $('fire').getBoundingClientRect().left || W - 114, r = $('ms-radio'), atas = r.classList.contains('on') ? r.offsetTop + r.offsetHeight + 24 : 34
    range.view.l = -a + 24 / half; range.view.r = Math.min(a, tb / half - a) - 24 / half; range.view.t = Math.min(-0.3, atas / half - 1); range.view.b = 1 - 26 / half
  }
  function step(dt: number, inp: Input) {
    const f = range.f
    if (fled >= 0) fled += dt
    view.step(range.targets, range.shed, fled, rig!.time, range.clock, TUNING[range.level].range.fog)
    if (mode === 'latar') { rig!.orbit(dt, RUNWAY.y); rig!.pose(dt); jet.trail.visible = false; fx.step(dt); return }
    if (range.phase === 'masuk' && inp.top) { input.top = inp.top = false; msg(t('m12.closed'), false, 1.4) }
    if (range.phase === 'masuk' && range.clock > 1.2 && !coachedLow) { coachedLow = true; msg(t('m12.dive'), true, 3.4) }
    room(); range.step(dt, inp, missiles); rig!.pose(dt); jet.trail.visible = true; missiles.step(dt)
    topT = Math.min(1, Math.max(0, topT + (inp.top ? dt : -dt) / SWITCH)); nagged = Math.max(0, nagged - dt); calm += dt
    look = Math.max(0, look - dt); focus += ((look > 0 ? 1 : 0) - focus) * (1 - Math.exp(-(look > 0 ? 9 : 3.5) * dt)) // kamera menoleh ke gudang selama hening dan ledakan
    if (range.phase === 'selesai' && !look && range.t > 1.4) input.top = false
    radio.hold = false; rig!.tick(dt); rig!.exhaust(dt, range.motor)
    if (range.phase === 'terbang') {
      if (range.veiled && inp.top && !rig!.talking) msg(t('m12.fog'), false, 0.5)
      if (inp.top && !coached) { coached = true; msg(t('m12.aim'), true, 3.2) }
      // Sekar baru memberi petunjuk setelah dua tembakan, saat radio sudah sepi
      if (range.shots >= 2 && range.shed && !radio.busy && calm > 1.5 && !range.hinted) { say(['1.2-08']); range.hinted = true }
      if (range.left <= 2 && !range.shed) range.hinted = false
    }
    // asap tipis di tiap sasaran supaya terlihat dari udara
    if ((wisp -= dt) < 0) { wisp = 0.16; const o = range.targets[(Math.random() * 5) | 0]; if (o.up) fx.foeTrail(p.set(o.x, heightAt(o.x, o.z) + (o.kind === 'menara' ? 34 : 11), o.z)); else if (o.t < 25) fx.damaged(p.set(o.x, heightAt(o.x, o.z) + 4, o.z), false) }
    if (out < 0 && (out += dt) >= 0) { out = 0; radio.clear(); hud.classList.remove('on'); host.fail(0, 'm12.empty', 'm12.again') }
    else if (out > 0) { out += dt; if (out > 24 || (out > 2.6 && !radio.busy)) { out = 0; host.win({ time: range.time, stars: [true, range.clean, range.time <= FAST] }) } }
  }

  function draw() {
    if (mode !== 'main') sight.visible = false
    const on = mode === 'main' && range.phase === 'terbang', enter = mode === 'main' && range.phase === 'masuk', f = range.f, top = topT * topT * (3 - 2 * topT), { pin } = rig!
    if (mode === 'main') {
      rig!.chase(range.motor.heat > 0.7 ? 0.18 : 0); rig!.reticle(on || enter)
      if (top > 0) {
        chaseP.copy(camera.position); chaseQ.copy(camera.quaternion); const s = rig!.shake * rig!.shake * 5
        camera.position.lerpVectors(chaseP, p.set(f.pos.x + Math.sin(rig!.time * 61) * s, f.pos.y + HIGH, f.pos.z + Math.sin(rig!.time * 73) * s).lerp(eye.set(SHED.x + Math.sin(rig!.time * 61) * s, f.pos.y + HIGH - 40, SHED.z + 20 + Math.sin(rig!.time * 73) * s), focus), top); camera.quaternion.slerpQuaternions(chaseQ, topQ, top)
        camera.fov = FOV + (56 - FOV) * top; rig!.lens(); jet.reticle.visible = false
      }
      jet.uSize.value = 13; const bidik = range.phase === 'terbang' && top > 0.5 && look < 0.1; sight.visible = bidik
      if (bidik) { sight.position.copy(range.aim); sight.mode.value = range.locked ? 1 : range.veiled ? 2 : 0; if (range.locked && range.locked !== was) { pop = 1; buzz(12) } was = range.locked; pop = Math.max(0, pop - 0.09); sight.size.value = (range.locked ? 47 : 43) + Math.round(pop * 8) * 2 }
    }
    if (on) {
      put('ms-clock', range.time.toFixed(1)); $('ms-clock').classList.toggle('low', range.time > FAST)
      put('ms-rank', `${5 - range.left}/5`); put('ms-gate', t('m12.targets'))
      const near = range.targets.filter(o => o.up).sort((a, b) => Math.hypot(a.x - f.pos.x, a.z - f.pos.z) - Math.hypot(b.x - f.pos.x, b.z - f.pos.z))[0]
      range.targets.forEach((o, i) => { if (!o.up || (o !== near && Math.hypot(o.x - f.pos.x, o.z - f.pos.z) > 900)) { tags[i].hidden = true; return } p.set(o.x, heightAt(o.x, o.z) + (top > 0.5 ? 0 : 46), o.z - (top > 0.5 ? 34 : 0)); pin(tags[i], p, o === near); tags[i].classList.toggle('lock', range.locked === o.n) })
      if (range.hinted && range.shed) { depot.textContent = t('m12.shed'); pin(depot, p.set(SHED.x, 40, SHED.z - (top > 0.5 ? 36 : 0)), true) } else depot.hidden = true
      const m = TUNING[range.level].range.lead ? range.targets.filter(o => o.up && o.moving && !o.fog && Math.hypot(o.x - f.pos.x, o.z - f.pos.z) < 500)[0] : undefined
      lead.hidden = !m || top < 0.6; if (!lead.hidden) pin(lead, p.set(m!.lx, Math.max(0, heightAt(m!.lx, m!.lz)), m!.lz), false)
    } else for (const n of [...tags, depot, lead]) n.hidden = true
    mark.hidden = !enter; document.body.classList.toggle('ms-low', enter)
    if (enter) {
      const g = LOWS[range.next], d = Math.hypot(g.x - f.pos.x, g.z - f.pos.z); put('ms-clock', `${range.next}/${LOWS.length}`); $('ms-clock').classList.remove('low'); put('ms-rank', ''); put('ms-gate', t('m12.run'))
      mark.textContent = `${Math.round(d / 10) * 10} m`; pin(mark, p.set(g.x, g.y, g.z), true); if (d < 150) mark.hidden = true
    }
    isi(missiles.ammo, 0, LOADED)
    $('missile').className = on && top > 0.6 && range.locked ? 'now' : missiles.ammo ? '' : 'wait'
    $('view').className = on && !input.top && (nagged > 0 || range.time > 2) && range.time % 0.8 < 0.45 ? 'now' : ''
    rig!.draw(range.motor)
  }

  /** quick = tidak mengulang obrolan dan petunjuk; open = langsung dari lapangan tembak */
  function begin(quick: boolean, open = false) {
    mode = 'main'; rig!.paused = false; look = focus = topT = out = calm = nagged = 0; fled = -1; coached = coachedLow = quick
    range.reset(savedLevel(), open); view.gates(open ? LOWS.length : 0); missiles.reset(LOADED); input.top = false; input.x = input.y = input.ax = input.ay = 0; rig!.snap(); rig!.clear(); if (!quick) rig!.forget()
    hud.classList.add('on'); startMusic(); buzz(20); say(['1.2-04', '1.2-04b'])
  }
  const api: MissionStage = {
    idle() {
      mode = 'latar'; rig.paused = false; hud.classList.remove('on'); rig.clear(); range.reset(savedLevel()); view.gates(LOWS.length); missiles.reset(LOADED); out = topT = 0; fled = -1; input.top = false
      range.f.pos.set(RUNWAY.start, RUNWAY.y + 4.5, RUNWAY.z); range.f.speed = 0; rig.snap(); rig.orbit(0, RUNWAY.y)
    },
    start: (_, quick) => begin(quick, q.has('lapangan')), retry: () => begin(true, true), pause(v) { rig.paused = v },
  }

  const bot = (name: string | null) => { if (name && THUMBS[name]) { const j = makeThumb(range, THUMBS[name], fire); return (dt: number) => { const v = j(dt); input.top = v.top; return v } } const b = makePilot(range, HABITS[name ?? 'biasa'] ?? HABITS.biasa, fire); return (dt: number) => { if (range.phase === 'masuk') return b(dt); if (range.phase === 'terbang') input.top = range.t > 0.5 || range.time > 1.5; const v = b(dt); if (range.phase !== 'terbang') return { ...input, x: 0, y: 0 }; return { ...v, top: input.top } } }
  // &bidik=x,z : bekukan kamera atas dengan pointer di titik itu; &kunci=1 dan &kabut=1 = keadaannya
  // ?misi=1.2&sim=detik&pilot=rapi : bekukan gambar. &ledak=0.4 = berhenti sekian detik sesudah gudang meledak
  if (q.has('sim')) {
    begin(false, q.has('lapangan')); const pilot = bot(q.get('pilot'))
    for (let i = 0; i < 60 * num('sim', 0); i++) { rig.time = uniforms.uTime.value += 1 / 60; step(1 / 60, pilot(1 / 60)); if (q.has('ledak') && fled >= num('ledak', 0)) break }
    if (q.has('bidik')) { const [x, z] = q.get('bidik')!.split(',').map(Number); range.f.pos.set(x - num('geser', 70), 118, z + 30); range.aim.set(x, Math.max(0, heightAt(x, z)), z); range.locked = num('kunci', 0); range.veiled = q.has('kabut'); topT = 1; look = focus = 0; $('msg').textContent = ''; radio.clear(); rig.pose(0) }
    draw(); document.body.dataset.ready = JSON.stringify({ phase: range.phase, time: +range.time.toFixed(1), left: range.left, ammo: missiles.ammo, tris: rig.renderer.info.render.triangles, calls: rig.renderer.info.render.calls })
    return { idle() {}, start() {}, retry() {}, pause() {} }
  }
  const auto = q.has('pilot') ? bot(q.get('pilot')) : null
  api.idle()
  rig.run({
    speed: num('cepat', 1), step: dt => step(dt, auto && mode === 'main' ? auto(dt) : input), frame: draw, playing: () => mode === 'main', quiet: () => mode === 'latar' || range.phase === 'habis', burn: () => (range.motor.cough ? 0 : range.f.burn), top: () => topT,
    state: () => ({ misi: '1.2', mode, phase: range.phase, time: +range.time.toFixed(1), left: range.left, ammo: missiles.ammo, shots: range.shots, gate: range.next, y: Math.round(range.f.pos.y), top: topT, ax: +input.ax.toFixed(3), ay: +input.ay.toFixed(3), locked: range.locked, kept: range.kept, near: range.nearest(), hinted: range.hinted, shed: range.shed, x: Math.round(range.f.pos.x), z: Math.round(range.f.pos.z) }),
  })
  return api
}
