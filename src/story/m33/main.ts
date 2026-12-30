// Misi 3.3 Topan: menembus badai, menjaga pelabuhan evakuasi dari dalam dan luar mata topan, lalu mengawal kereta terakhir. Aturannya di badai.ts, dunianya di pantai.ts, gambarnya di pemandangan.ts.
import * as THREE from 'three'
import { level as savedLevel } from '../../difficulty'
import { onScreen } from '../../enemies'
import type { Input } from '../../flight'
import { t, type Key } from '../../i18n'
import { ALAP2, titikSayap } from '../../pesawat/fase3/alap2'
import { makeRing } from '../../ring'
import { beep, boom, buzz, danger, flyby, hurtSound, launch, startMusic, water } from '../../sound'
import { $ } from '../../stage'
import { cincin } from '../../tombol'
import { heightAt } from '../../world'
import type { MissionHost, MissionStage } from '../missions'
import { PipitEngine } from '../pipit'
import { tambahJatuh } from '../save'
import { makeRig } from '../rig'
import { kawan, type Kawan } from '../skuadron'
import { Badai, FERI, HABITS, KERETA, MISSILES, SAMBAR, makePilot } from './badai'
import { DESA, HARBOR, TINGGI_REL, gundul, pantai, rel } from './pantai'
import { makeBadai } from './pemandangan'

const SIDE: [number, number] = [190, 84], TEAM: Kawan[] = ['hana', 'cole', 'mateo', 'zainab']
export function load(host: MissionHost): MissionStage | null {
  const { radio, signal } = host, q = new URLSearchParams(location.search), num = (k: string, d: number) => Number(q.get(k) ?? d)
  let mode: 'latar' | 'main' = 'latar', out = 0, amberT = 0, beepT = 0, inside = false, alarm = false, failed = false, lockT = 0, desaT = -1, bolt = 5, guruh = -1, matanya = 0
  const run = new Badai(savedLevel()), cold = new PipitEngine()
  const rig = makeRig(host, { shape: pantai, bare: gundul, snow: 520, skin: ALAP2, size: 1.7, theme: 'badai', flight: () => run.f, canRoll: () => mode === 'main' && run.flying, rolled: () => run.rolled(), missile, urgent: () => !!run.shot?.live && run.shot.tti < 2.6 })
  if (!rig) return null
  const { scene, uniforms, jet, fx, input, msg, say } = rig, view = makeBadai(scene, uniforms, fx), team = TEAM.map(k => kawan(scene, uniforms, k)); uniforms.uClear.value = 0.4
  const pool = Array.from({ length: 8 }, () => { const m = jet.buildMissile(); m.scale.setScalar(2.4); m.visible = false; scene.add(m); return { m, puff: 0 } })
  const rings: Record<string, ReturnType<typeof makeRing>> = {}, ringOf = () => (rings[run.level] ??= (() => { const r = makeRing(uniforms, run.tune); r.ring.frustumCulled = false; r.ring.renderOrder = 12; r.ring.visible = false; scene.add(r.ring); return r })())
  const glow = (a: number, b: number, c: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(a, b, c, THREE.LinearSRGBColorSpace), toneMapped: false }), orb = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), glow(1, 0.93, 0.7)), halo = new THREE.Mesh(orb.geometry, glow(0.95, 0.62, 0.17)); halo.material.side = THREE.BackSide; halo.scale.setScalar(1.7); orb.scale.setScalar(3.4); orb.add(halo); orb.visible = false; scene.add(orb)
  document.body.classList.add('ms-hold', 'ms-badai'); radio.patient = true; signal.addEventListener('abort', () => { document.body.classList.remove('ms-hold', 'ms-badai', 'ms-ring'); danger(false); water(0); radio.patient = false })

  // --- HUD
  const el = (cls: string, text = '') => { const n = document.createElement('span'); n.className = cls; n.textContent = text; return n }, p = new THREE.Vector3(), back = new THREE.Vector3(), eul = new THREE.Euler(0, 0, 0, 'YXZ')
  const amber = el('ms-amber'), panel = el('ms-task'), title = document.createElement('b'), meter = document.createElement('i'), level = document.createElement('span'), count = document.createElement('small'), foes = Array.from({ length: 12 }, () => el('ms-foe')), lock = el('ms-lock'), goal = el('ms-mark maju'), desa = el('ms-mark'), mata = el('ms-mark'), bob = el('ms-bandul'), dot = document.createElement('i')
  meter.append(level); panel.append(title, meter, count); lock.append(document.createElement('b')); bob.append(dot); $('ms-world').replaceChildren(amber, ...foes, desa, mata, goal, lock, panel, bob)
  const hud = $('ms-hud'), isi = cincin('missile', MISSILES); let hearts: HTMLElement[] = []; const tulis = (n: HTMLElement, w: string) => { if (n.textContent !== w) n.textContent = w }

  function missile() { if (mode !== 'main' || rig!.paused) return; if (!run.fire() && run.jaga) beep(220, 0.1, 0.04) }
  run.on = {
    petir: s => { if (s.t < SAMBAR.tanda) { beep(1900, 0.09, 0.03, 2500); beep(1900, 0.09, 0.02, 2500); if (!rig.talking) msg(t('m33.petir'), false, 1.6) } else { uniforms.uFlash.value.set(s.x, 260, s.z, 1); boom('kill', [s.x, 60, s.z]); rig.shake = Math.max(rig.shake, 0.35); fx.water(s.x, s.z) } },
    kena: () => { msg(t('m33.kena'), false, 1.6) },
    naik: () => { msg(t('m33.naik'), true, 5); beep(700, 0.2, 0.04, 1050) },
    atas: () => { say(['3.3-05'], true); water(0) },
    turun: () => { msg(t('m33.turun'), true, 5) },
    babak: n => { host.scene.warm('3.3-tutup'); rig.msg(t(n === 1 ? 'm33.jaga' : 'm33.kawal'), true, 4.5); beep(520, 0.2, 0.05, 780) },
    omen: () => { beep(1500, 0.22, 0.018, 2300) }, // firasat: satu kilatan di sayap. Tidak ada tulisan atau ucapan yang menjelaskannya
    wave: () => { beep(392, 0.25, 0.05, 523) },
    down: (e, by) => { tambahJatuh(); view.shatter(e); fx.air(e.pos.x, e.pos.y, e.pos.z); boom('air', [e.pos.x, e.pos.y, e.pos.z]); if (by === 'aku') { msg(t('m22.down'), true, 1); buzz(40) } },
    feri: n => { beep(196, 0.9, 0.05, 185); if (n < FERI) msg(t('m33.feri', { n, of: FERI }), true, 2); else say(['3.3-08'], true) },
    desa: () => { say(['3.3-06']); desaT = 0 }, minta: () => { say(['3.3-07'], true) }, mata: () => { if (!rig.talking) msg(t('m33.mata'), true, 2.6) },
    lembah: () => { desaT = -100 },
    fire: () => { beepT = 0; inside = false; beep(392, 0.4, 0.05, 523) }, dodge: () => { flyby(); beep(880, 0.16, 0.05, 1760); buzz(30); rig.shake = Math.max(rig.shake, 0.25) },
    hit: () => { hurtSound(); amberT = 1; rig.shake = 0.9; buzz([120, 50, 160]) }, launch: () => launch(),
    fail: () => { failed = true; radio.clear(); out = -2.8; beep(262, 1.8, 0.05, 131) },
    out: () => { host.scene.warm('3.3-tutup', true); out = 0.01; hud.classList.remove('on'); beep(880, 0.2, 0.05, 1760); buzz([40, 40, 80]) },
  }
  function wings() { const u = jet.u as typeof jet.u & Record<'uSayap' | 'uNyala' | 'uKilat', { value: number }>; u.uSayap.value = run.sayap; u.uNyala.value = run.nyala; u.uKilat.value = run.kilat ? 1 - run.kilat : 0; const e = titikSayap(ALAP2.ujung!, run.sayap); for (let i = 0; i < 3; i++) jet.tip[i] = e[i] }
  /** kawan berpatroli di sekitar yang dijaga; di awal mereka terbang mendahului */
  function squad(dt: number) {
    const T = rig!.time, g = run.goal.clone(), kereta = run.phase === 'kereta'
    team.forEach((j, i) => {
      const a = T * 0.24 + i * 1.571, R = kereta ? 230 : 430 + i * 40; if (run.phase === 'tembus' || run.phase === 'atas') { const f = run.f; p.set(f.pos.x - Math.sin(f.yaw) * (190 + i * 45) + Math.cos(f.yaw) * (i % 2 ? 1 : -1) * (55 + i * 14), f.pos.y + 16 + i * 5, f.pos.z - Math.cos(f.yaw) * (190 + i * 45) - Math.sin(f.yaw) * (i % 2 ? 1 : -1) * (55 + i * 14)) } else p.set(g.x + Math.cos(a) * R, 190 + i * 22 + 8 * Math.sin(T + i), g.z + Math.sin(a) * R * 0.8)
      const o = j.group.position, jauh = o.distanceTo(p) > 1500; back.copy(o); if (jauh || !dt) o.copy(p); else o.lerp(p, 1 - Math.exp(-1.6 * dt)); if (dt && !jauh) { const dx = o.x - back.x, dz = o.z - back.z, h = Math.hypot(dx, dz) / dt; if (h > 12) { const yaw = Math.atan2(-dx, -dz), r = Math.atan2(Math.sin(yaw - j.group.rotation.y), Math.cos(yaw - j.group.rotation.y)), e = r * (1 - Math.exp(-4 * dt)), bank = j.group.rotation.z + (THREE.MathUtils.clamp(r * 3, -0.9, 0.9) - j.group.rotation.z) * (1 - Math.exp(-3 * dt)); j.group.rotation.copy(eul.set(THREE.MathUtils.clamp((o.y - back.y) / dt / 200, -0.4, 0.4), j.group.rotation.y + e, bank)) } }
      j.group.visible = mode === 'main'; j.trail.visible = false; j.trailStep(dt); j.u.uBurn.value = 0.4; j.u.uGround.value.y = Math.max(0, heightAt(o.x, o.z)) })
  }
  function step(dt: number, inp: Input) {
    const { f } = run; if ((bolt -= dt) < 0 && run.phase !== 'atas') { bolt = 6 + Math.random() * 7; const a = Math.random() * 6.28; uniforms.uFlash.value.set(f.pos.x + Math.cos(a) * 900, 420, f.pos.z + Math.sin(a) * 900, 0.7); guruh = 1.4 } if (guruh > 0 && (guruh -= dt) <= 0) boom('kill', [f.pos.x + 1700, 300, f.pos.z + 900])
    if (mode === 'latar') { rig!.orbit(dt, f.pos.y - 6); rig!.pose(dt); wings(); jet.trail.visible = false; squad(dt); view.step(run, dt, rig!.time, rig!.camera.position, false); uniforms.uClear.value = 0.4; fx.step(dt); return }
    run.step(dt, inp); wings(); rig!.pose(dt); jet.trail.visible = run.flying && (run.sayap > 0.4 || run.phase === 'atas'); rig!.tick(dt); squad(dt); view.step(run, dt, rig!.time, rig!.camera.position, run.phase === 'atas')
    const g = Math.min(1, run.push / run.tune.gust * 1.6); water(run.phase === 'atas' ? 0 : 0.05 + g * 0.3); if (g > 0.35) rig!.shake = Math.max(rig!.shake, 0.12 + 0.12 * g)
    const terang = run.phase === 'atas' || rig!.camera.position.y > 430 ? 1 : 0.36 + 0.4 * run.teduh * (run.phase === 'kereta' ? 0 : 1); uniforms.uClear.value += (terang - uniforms.uClear.value) * Math.min(1, dt * 1.6)
    pool.forEach((o, i) => { const m = run.rockets[i]; o.m.visible = !!m; if (m) { o.m.position.copy(m.pos); o.m.lookAt(p.copy(m.pos).sub(m.dir)); if ((o.puff += dt) > 0.018) { o.puff = 0; fx.trail(m.pos) } } })
    const n = run.shot; orb.visible = !!n; if (n) { orb.position.copy(n.pos); if (Math.random() < 0.6) fx.flare(n.pos) } if (!!n?.live !== alarm) danger((alarm = !!n?.live))
    if (n?.live) { if ((beepT -= dt) < 0) { beepT = run.now ? 0.075 : Math.min(0.5, Math.max(0.11, n.tti * 0.2)); if (run.now) beep(1760, 0.055, 0.06); else beep(880, 0.05, 0.035) } if (run.now && !inside) { inside = true; buzz(70) } }
    if (run.lock >= 1 && lockT < 1) beep(1320, 0.05, 0.03); lockT = run.lock; amberT = Math.max(0, amberT - dt / 2.4); matanya = Math.max(0, matanya - dt)
    // desa: Hana menjawab sesudah Bayu bicara, atau lebih cepat kalau pemain benar-benar terbang ke sana
    if (desaT >= 0) { desaT += dt; if (desaT > 7) { say(['3.3-07']); desaT = -1 } } else if (desaT < -2 && (desaT += dt) > -97) { say(['3.3-09']); desaT = -1 }
    if (out < 0 && (out += dt) >= 0) { out = 0; radio.clear(); hud.classList.remove('on'); host.fail(0, run.phase === 'terbungkus' ? 'm21.wrapped' : run.checkpoint === 2 ? 'm33.failT' : 'm33.fail', run.checkpoint ? (`m33.a${run.checkpoint}` as Key) : undefined) }
    else if (out > 0) { out += dt; if (out > 14 || (out > 4 && !radio.busy)) { out = 0; host.win({ time: run.time, stars: [true, run.trainMax < 0.02, run.harborMax < 0.5] }) } }
  }

  function draw() {
    const on = mode === 'main', live = on && run.flying, { f } = run, { pin } = rig!, ringing = live && !!run.shot?.live && run.shot.tti < 2.6, kereta = run.phase === 'kereta' || run.phase === 'jeda'
    if (on && run.phase === 'selesai') { const s = run.s + run.t * KERETA.laju * 0.6, a = rel(s + 40, 210), b = rel(s + 20); rig!.camera.position.set(a.x + 60, TINGGI_REL + 34 + run.t * 5, a.z); rig!.camera.lookAt(p.set((b.x * 2 + DESA.x) / 3, TINGGI_REL + 50, (b.z * 2 + DESA.z) / 3)); rig!.camera.fov = 46; /* keretanya lewat, dan di belakangnya lembah yang menyala */ rig!.lens(); rig!.reticle(false) }
    else if (on) { rig!.chase(); rig!.reticle(live && !ringing) }
    document.body.classList.toggle('ms-ring', ringing); document.body.classList.toggle('ms-film', on && run.phase === 'selesai')
    if (hearts.length !== run.tune.hp) { hearts = Array.from({ length: run.tune.hp }, () => document.createElement('i')); $('hp').replaceChildren(...hearts) } hearts.forEach((h, i) => { h.className = i < run.hp ? 'on' : '' })
    const full = run.phase === 'terbungkus' ? Math.min(1, run.t * 0.55) : 0; amber.style.opacity = on ? Math.min(1, amberT * 0.8 + full).toFixed(3) : '0'; amber.style.setProperty('--in', `${Math.round(66 - full * 40)}%`)
    // tugas sekarang, satu meternya, dan angin
    panel.hidden = !live; if (live) { const v = run.phase === 'kereta' ? run.train : run.harbor, ada = run.jaga; tulis(title, t(run.phase === 'atas' ? 'm33.t0' : kereta ? 'm33.t3' : run.phase === 'pelabuhan' ? 'm33.t2' : 'm33.t1')); meter.hidden = !ada; if (ada) { meter.style.setProperty('--k', `${Math.round(v * 100)}%`); meter.classList.toggle('hot', run.harm > 0); tulis(level, `${Math.round(v * 100)}%`) } tulis(count, run.phase === 'pelabuhan' ? t('m33.kapal', { n: run.gone, of: FERI }) : run.phase === 'kereta' ? t('m33.jarak', { n: (Math.max(0, KERETA.sampai - run.s) / 1000).toFixed(1) }) : run.phase === 'tembus' ? t('topan.angin') : ''); count.hidden = !count.textContent }
    const samping = -(run.dir.x * Math.cos(f.yaw) - run.dir.y * Math.sin(f.yaw)); bob.hidden = !live || run.phase === 'atas'; dot.style.left = `${50 - THREE.MathUtils.clamp((samping * run.push) / 40, -1, 1) * 46}%`; bob.classList.toggle('hot', run.push > 16)
    // penanda
    const jauhT = Math.hypot(f.pos.x - run.goal.x, f.pos.z - run.goal.z); goal.hidden = !live || ringing || (run.phase === 'pelabuhan' && jauhT < 700) || (kereta && run.phase !== 'jeda' && jauhT < 420) || (run.phase === 'tembus' && run.t < 17); if (!goal.hidden) { const atas = run.phase === 'atas', naik = run.phase === 'tembus'; tulis(goal, t(naik ? 'm33.mNaik' : atas ? 'm33.mMata' : kereta ? 'm33.mKereta' : 'm33.mPelabuhan')); if (naik) p.set(f.pos.x - Math.sin(f.yaw) * 700, 560, f.pos.z - Math.cos(f.yaw) * 700); else if (atas) p.set(run.mata.x, 430, run.mata.y); else p.copy(run.goal).setY(90); pin(goal, p, true, SIDE) }
    desa.hidden = !(live && run.phase === 'pelabuhan' && run.gone < FERI && desaTampil()); if (!desa.hidden) { tulis(desa, t('m33.mDesa')); pin(desa, p.set(DESA.x, 170, DESA.z), true, SIDE) }
    mata.hidden = !(live && run.phase === 'pelabuhan' && run.teduh < 0.3 && run.push > 9 && !ringing); if (!mata.hidden) { tulis(mata, t('m33.mTeduh')); pin(mata, p.set(run.mata.x, 210, run.mata.y), true, SIDE) }
    foes.forEach((n, i) => { const e = run.foes[i]; if (!live || !e || e.state === 'jatuh' || e.state === 'pergi' || e === run.prey) { n.hidden = true; return } pin(n, p.copy(e.pos).setY(e.pos.y + 10), true, SIDE); n.classList.toggle('kerja', e.tugas === 'bungkus') })
    const prey = live ? run.prey : null; lock.hidden = !prey; if (prey) { pin(lock, p.copy(prey.pos), false); lock.classList.toggle('on', run.lock >= 1); lock.style.setProperty('--k', `${Math.round(run.lock * 100)}%`) }
    isi(run.ammo, run.reload); $('missile').className = !run.jaga ? 'wait' : run.ammo ? (prey && run.lock >= 1 ? 'now' : '') : 'wait'
    const r = ringOf(); for (const k in rings) rings[k].ring.visible = false; if (ringing) { r.ring.visible = true; onScreen(rig!.camera, f.pos, back); r.uniforms.uAt.value.set(back.x, back.y); r.uniforms.uTti.value = Math.max(0, run.shot!.tti) }
    rig!.draw(cold); if (live && failed && run.tune.cue && run.now && !f.rollWait) $('fire').className = 'now'; else if (live && f.rollWait > 0) $('fire').className = 'wait'
  }
  let desaAda = false; const desaTampil = () => desaAda ||= desaT >= 0
  function begin(quick: boolean, from = 0) {
    mode = 'main'; rig!.paused = false; out = amberT = 0; desaT = -1; desaAda = false; bolt = 5; guruh = -1; if (!from) failed = false; run.reset(savedLevel(), from); input.top = false; input.used = false; jet.group.visible = true; orb.visible = false
    uniforms.uClear.value = 0.4; rig!.snap(); rig!.clear(); if (!quick) rig!.forget(); hud.classList.add('on'); startMusic(); buzz(20); msg(t(from === 1 ? 'm33.jaga' : from === 2 ? 'm33.kawal' : 'm33.awal'), true, 4.5)
  }
  const api: MissionStage = {
    idle() { mode = 'latar'; water(0); rig.paused = false; hud.classList.remove('on'); rig.clear(); run.reset(savedLevel()); out = 0; orb.visible = false; jet.group.visible = true; if (alarm) danger((alarm = false)); rig.snap(); rig.orbit(0, run.f.pos.y - 6) },
    start: (_, quick) => begin(quick, num('dari', 0)), retry: () => begin(true, run.checkpoint), pause(on) { rig.paused = on; if (on) water(0) },
  }
  const bot = (name: string | null) => makePilot(run, HABITS[name ?? 'biasa'] ?? HABITS.biasa, { roll: () => { if (run.f.roll()) run.rolled() }, fire: missile })
  let auto: ReturnType<typeof bot> | null = null
  // ?misi=3.3&langsung=1&dari=1 : mulai di pelabuhan (2 = kereta). &detik=20 : bekukan gambar di detik ke-20 babak itu. &kilat=0.5 : saat firasat pertama. &petir=1 : saat tanda petir. &tembak=0.6 : saat cincin. &akhir=1 : sesudah selesai. &atas=3 : di atas awan
  if (['sejak', 'kilat', 'petir', 'tembak', 'akhir', 'atas'].some(k => q.has(k))) {
    document.body.classList.add('ms-fly'); begin(false, num('dari', 0)); const pilot = bot(q.get('pilot') ?? 'rapi'); host.fail = () => {}; host.win = () => {}; const maju = () => { rig.time = uniforms.uTime.value += 1 / 60; step(1 / 60, pilot(1 / 60)) }
    for (let i = 0; i < 60 * 400; i++) { maju(); if (i % 6 === 0) rig.chase(); if (q.has('kilat') ? run.kilat > 0 && run.kilat < num('kilat', 0.5) : q.has('petir') ? run.petir.some(p => p.t > num('petir', 1)) : q.has('tembak') ? !!run.shot?.live && run.shot.tti < num('tembak', 1) : q.has('akhir') ? run.phase === 'selesai' && run.t > num('akhir', 1) : q.has('atas') ? run.phase === 'atas' && run.t > num('atas', 3) : run.phase !== 'atas' && run.t >= num('sejak', 0) && run.checkpoint === num('dari', 0)) break }
    addEventListener('uji-maju', () => { for (let i = 0; i < 3; i++) maju(); draw() })
    draw(); if (q.has('lihat')) { const [x, y, z, a, b, c] = q.get('lihat')!.split(',').map(Number); rig.camera.position.set(x, y, z); rig.camera.lookAt(a, b, c); rig.lens(); view.step(run, 0, rig.time, rig.camera.position, y > 430); rig.draw(cold) }
    document.body.dataset.ready = JSON.stringify({ phase: run.phase, t: +run.t.toFixed(1), hp: run.hp, harbor: +run.harbor.toFixed(2), train: +run.train.toFixed(2), gone: run.gone, wind: Math.round(run.wind), foes: run.foes.length, y: Math.round(run.f.pos.y), tris: rig.renderer.info.render.triangles, calls: rig.renderer.info.render.calls }); return { idle() {}, start() {}, retry() {}, pause() {} }
  }
  auto = q.has('pilot') ? bot(q.get('pilot')) : null; api.idle(); void HARBOR
  rig.run({
    speed: num('cepat', 1), step: dt => step(dt, auto && mode === 'main' ? auto(dt) : input), frame: draw, playing: () => mode === 'main', quiet: () => mode === 'latar' || run.phase === 'selesai', burn: () => run.f.burn,
    state: () => ({ misi: '3.3', mode, phase: run.phase, time: +run.time.toFixed(1), hp: run.hp, y: Math.round(run.f.pos.y), harbor: +run.harbor.toFixed(2), train: +run.train.toFixed(2), gone: run.gone, foes: run.foes.length, downed: run.downed, hits: run.hits, dodged: run.dodged, ammo: run.ammo, lock: +run.lock.toFixed(2), sayap: +run.sayap.toFixed(2), wind: Math.round(run.wind), nyala: +run.nyala.toFixed(2), checkpoint: run.checkpoint, tti: +(run.shot?.live ? run.shot.tti : 9).toFixed(2) }),
  })
  return api
}
