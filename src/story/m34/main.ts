// Misi 3.4 Ladang Damar: Rajawali membakar ladang damar di atas Kano, dilihat dari atas. Aturannya di ladang.ts, dunianya di kano.ts, gambarnya di pemandangan.ts.
// Pemain boleh sengaja meleset. Tidak ada pesan, penanda, atau petunjuk yang menyebutnya; pilihannya disimpan untuk 6.2 dan epilog.
import * as THREE from 'three'
import { level as savedLevel } from '../../difficulty'
import { onScreen } from '../../enemies'
import type { Input } from '../../flight'
import { onLang, t } from '../../i18n'
import { RAJAWALI } from '../../pesawat/fase3/besar'
import { makeRing } from '../../ring'
import { beep, boom, buzz, danger, flyby, hurtSound, hush, startMusic, water } from '../../sound'
import { $ } from '../../stage'
import { cincin } from '../../tombol'
import { heightAt } from '../../world'
import type { MissionHost, MissionStage, Sektor34 } from '../missions'
import { PipitEngine } from '../pipit'
import { makeRig } from '../rig'
import { pilih, tambahJatuh } from '../save'
import { kawan, type Kawan } from '../skuadron'
import { SEKTOR, SIMPUL, gundul, kano } from './kano'
import { BOM, HABITS, HENING, Ladang, makePilot } from './ladang'
import { makeKano } from './pemandangan'

const TEAM: Kawan[] = ['mateo', 'cole', 'hana', 'zainab'], ATAS = { tinggi: 330, depan: 78, fov: 52 }
export function load(host: MissionHost): MissionStage | null {
  const { radio, signal } = host, q = new URLSearchParams(location.search), num = (k: string, d: number) => Number(q.get(k) ?? d)
  let mode: 'latar' | 'main' = 'latar', out = 0, amberT = 0, beepT = 0, inside = false, alarm = false, failed = false, sepi = false, siap = false, layar = 1.8
  const run = new Ladang(savedLevel()), cold = new PipitEngine(), elak = () => mode === 'main' && run.elak()
  const rig = makeRig(host, { shape: kano, bare: gundul, dune: { h: 80, x: 5600, z: 6200, r: 9000 }, skin: RAJAWALI, size: 1, theme: 'badai', flight: () => run.f, canRoll: () => false, swing: elak, missile: lepas, urgent: () => !!run.shot?.live && run.shot.tti < 2.6 })
  if (!rig) return null
  const { scene, uniforms, jet, fx, input, msg, say } = rig, view = makeKano(scene, uniforms, fx), team = TEAM.map(k => kawan(scene, uniforms, k)); uniforms.uClear.value = 0.14
  const rings: Record<string, ReturnType<typeof makeRing>> = {}, ringOf = () => (rings[run.level] ??= (() => { const r = makeRing(uniforms, run.tune); r.ring.frustumCulled = false; r.ring.renderOrder = 12; r.ring.visible = false; scene.add(r.ring); return r })())
  const glow = (a: number, b: number, c: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(a, b, c, THREE.LinearSRGBColorSpace), toneMapped: false }), orb = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), glow(1, 0.93, 0.7)), halo = new THREE.Mesh(orb.geometry, glow(0.95, 0.62, 0.17)); halo.material.side = THREE.BackSide; halo.scale.setScalar(1.7); orb.scale.setScalar(4); orb.add(halo); orb.visible = false; scene.add(orb)
  document.body.classList.add('ms-hold', 'ms-ladang'); radio.patient = true; const senyap = (on: boolean) => { if (on !== sepi) hush((sepi = on)) }
  // tombol Roll menjadi Elak, dan tombol Misil menjadi Bom selama misi ini
  const nama = [['fire', 'm34.elak', 'btn.roll'], ['missile', 'm34.bom', 'btn.missile']].map(([id, baru, lama]) => ({ n: $(id).querySelector('.tb-nama')!, baru, lama })), tulisTombol = () => { for (const k of nama) { k.n.textContent = t(k.baru as 'm34.elak'); k.n.classList.remove('kenal') } }; onLang(tulisTombol, signal); tulisTombol()
  signal.addEventListener('abort', () => { document.body.classList.remove('ms-hold', 'ms-ladang', 'ms-ring', 'ms-film'); danger(false); water(0); senyap(false); radio.patient = false; for (const k of nama) k.n.textContent = t(k.lama as 'btn.roll') })

  const el = (cls: string, text = '') => { const n = document.createElement('span'); n.className = cls; n.textContent = text; return n }, p = new THREE.Vector3(), back = new THREE.Vector3(), eul = new THREE.Euler(0, 0, 0, 'YXZ')
  const amber = el('ms-amber'), pasir = el('ms-pasir'), panel = el('ms-task'), title = document.createElement('b'), meter = document.createElement('i'), level = document.createElement('span'), count = document.createElement('small'), foes = Array.from({ length: 6 }, () => el('ms-foe')), goal = el('ms-mark maju'), arah = el('ms-angin'), panah = document.createElement('i'), laju = document.createElement('b')
  meter.append(level); panel.append(title, meter, count); arah.append(panah, laju); $('ms-world').replaceChildren(pasir, amber, ...foes, goal, panel, arah)
  const hud = $('ms-hud'), isi = cincin('missile', BOM); let hearts: HTMLElement[] = []; const tulis = (n: HTMLElement, w: string) => { if (n.textContent !== w) n.textContent = w }

  function lepas() { if (mode !== 'main' || rig!.paused) return; if (!run.lepas()) beep(220, 0.1, 0.04) }
  run.on = {
    sektor: n => { msg(t('m34.sektor', { n }), true, 3); beep(520, 0.2, 0.045, 780) },
    bom: () => { beep(640, 1.7, 0.022, 210); buzz(25) },
    ledak: (b, kena) => { fx.land(b.pos.x, b.pos.y, b.pos.z); if (b.mine) { rig.shake = Math.max(rig.shake, 0.22); buzz(40) } void kena },
    // damarnya tidak meledak: ia retak seperti es di danau, lalu cahayanya padam
    retak: () => { for (let i = 0; i < 5; i++) beep(2300 - i * 260, 0.07, 0.03 - i * 0.003, 900 - i * 90, undefined); say(['3.4-06']) },
    meleset: () => say(['3.4-09']), cole: () => { /* Cole mengambil alih sektor Mateo tanpa berkata apa-apa */ }, hana: () => say(['3.4-07'], true),
    wave: n => { beep(392, 0.25, 0.05, 523); msg(t('m34.kapal', { n }), false, 2.2) }, down: e => { tambahJatuh(); view.shatter(e); fx.air(e.pos.x, e.pos.y, e.pos.z); boom('air', [e.pos.x, e.pos.y, e.pos.z]) },
    fire: () => { beepT = 0; inside = false; beep(392, 0.4, 0.05, 523) }, dodge: () => { flyby(); beep(880, 0.16, 0.05, 1760); buzz(30) }, hit: () => { hurtSound(); amberT = 1; rig.shake = 0.9; buzz([120, 50, 160]) },
    utara: () => { $('msg').textContent = '' }, tidur: () => { say(['3.4-08'], true); host.scene.warm('3.4-tutup', true) }, sepi: () => { senyap(true) }, pulang: () => { say(['3.4-10'], true) },
    fail: () => { failed = true; radio.clear(); out = -2.6; beep(262, 1.8, 0.05, 131) },
    out: () => { host.scene.warm('3.4-tutup', true); out = 0.01; hud.classList.remove('on') },
  }
  /** Mateo menjaga dari atas; Cole, Hana, dan Zainab ke sektornya masing-masing */
  function squad(dt: number) {
    const T = rig!.time, { f } = run, b = run.bagian
    team.forEach((j, i) => {
      const k = TEAM[i], o = j.group.position, sisi = [0, -1, 1, -1][i], mundur = [40, 110, 120, 220][i]; let kuat = 1.5; p.set(f.pos.x + Math.sin(f.yaw) * mundur + Math.cos(f.yaw) * sisi * 95, f.pos.y + [120, 18, 22, 30][i], f.pos.z + Math.cos(f.yaw) * mundur - Math.sin(f.yaw) * sisi * 95)
      if (k === 'cole' && b.jenis === 'lewat') { const s = SEKTOR[2], q = Math.min(1, run.t / 9); p.set(s.x - 400 + 900 * q, 200, s.z + 40) } else if (k === 'hana' && (b.jenis === 'lewat' || (b.jenis === 'lintas' && b.ke === 5))) { const s = SEKTOR[3], q = T * 0.3; p.set(s.x + Math.cos(q) * 260, 200, s.z + Math.sin(q) * 260) }
      else if (k === 'zainab' && b.jenis === 'utara') { const s = SEKTOR[5], q = run.ibu < 0 ? -0.35 : run.ibu * 1.35 - 0.2, m = (q - 0.5) * 760; kuat = 4; p.set(s.x - Math.sin(s.arah) * m, 74, s.z - Math.cos(s.arah) * m) } else if (run.atas > 0.3 && k !== 'mateo') p.y = f.pos.y - 20
      back.copy(o); const jauh = o.distanceTo(p) > 1600; if (jauh || !dt) o.copy(p); else o.lerp(p, 1 - Math.exp(-kuat * dt)); if (dt && !jauh) { const dx = o.x - back.x, dz = o.z - back.z, h = Math.hypot(dx, dz) / dt; if (h > 12) { const yaw = Math.atan2(-dx, -dz), r = Math.atan2(Math.sin(yaw - j.group.rotation.y), Math.cos(yaw - j.group.rotation.y)); j.group.rotation.copy(eul.set(0, j.group.rotation.y + r * (1 - Math.exp(-4 * dt)), j.group.rotation.z + (THREE.MathUtils.clamp(r * 3, -0.9, 0.9) - j.group.rotation.z) * (1 - Math.exp(-3 * dt)))) } }
      j.group.visible = mode === 'main' && !(run.atas > 0.6 && k === 'mateo'); j.trail.visible = false; j.trailStep(dt); j.u.uBurn.value = 0.35; j.u.uGround.value.y = Math.max(0, heightAt(o.x, o.z)) })
  }
  function step(dt: number, inp: Input) {
    const { f } = run; if (mode === 'latar') { rig!.orbit(dt, f.pos.y - 6); rig!.pose(dt); jet.trail.visible = false; squad(dt); view.step(run, dt, rig!.time, rig!.camera.position); fx.step(dt); return }
    run.step(dt, inp); rig!.pose(dt); jet.group.rotation.z += run.lean; jet.trail.visible = false; rig!.tick(dt); squad(dt); siap = view.step(run, dt, rig!.time, rig!.camera.position); water(0.04 + 0.22 * run.debu)
    if (run.checkpoint === 0 && run.langkah === 0) { if (run.t > 1.5) say(['3.4-03']); if (run.t > 11) say(['3.4-04', '3.4-05']) }
    if (run.phase === 'utara' && run.hening > HENING - 0.2) senyap(false)
    uniforms.uClear.value += (0.14 - 0.1 * run.debu - uniforms.uClear.value) * Math.min(1, dt * 2)
    const n = run.shot; orb.visible = !!n; if (n) { orb.position.copy(n.pos); if (Math.random() < 0.6) fx.flare(n.pos) } if (!!n?.live !== alarm) danger((alarm = !!n?.live))
    if (n?.live) { if ((beepT -= dt) < 0) { beepT = run.now ? 0.075 : Math.min(0.5, Math.max(0.11, n.tti * 0.2)); if (run.now) beep(1760, 0.055, 0.06); else beep(880, 0.05, 0.035) } if (run.now && !inside) { inside = true; buzz(70) } }
    amberT = Math.max(0, amberT - dt / 2.2)
    if (out < 0 && (out += dt) >= 0) { out = 0; radio.clear(); hud.classList.remove('on'); host.fail(0, 'm34.fail', run.checkpoint ? (`m34.a${run.checkpoint}` as 'm34.a1') : undefined) }
    else if (out > 0) { out += dt; if (out > 9 || (out > 0.4 && !radio.busy)) { out = 0; selesai() } }
  }
  /** peta hasilnya jujur; tulisannya tidak selalu. Sektor empat dilaporkan bersih, tetapi di petanya masih keemasan */
  function selesai() {
    const peta: Sektor34[] = run.ladang.map(l => { const bagian = l.bakar.filter(x => x > 0).length / SIMPUL.length; return { n: l.s.n, x: l.s.x, z: l.s.z, siapa: l.s.siapa === 'aku' ? 'Karam' : l.s.siapa[0].toUpperCase() + l.s.siapa.slice(1), gosong: bagian > 0, lapor: l.s.n === 4 ? 100 : Math.round(bagian * 100), tepat: l.s.siapa === 'aku' && !l.utuh ? Math.round((l.kena / SIMPUL.length) * 100) : undefined } })
    pilih('3.4', { dibiarkan: run.dibiarkan }); host.win({ time: undefined, stars: [true, false, false], peta })
  }

  const chaseP = new THREE.Vector3(), chaseQ = new THREE.Quaternion(), topP = new THREE.Vector3(), topQ = new THREE.Quaternion(), kompas = { yaw: 0 }
  function draw() {
    const on = mode === 'main', live = on && run.flying, { f } = run, { pin, camera } = rig!, ringing = live && !!run.shot?.live && run.shot.tti < 2.6, k = run.atas * run.atas * (3 - 2 * run.atas)
    if (on && run.phase === 'utara' && run.ibu >= 0) { // Zainab sendirian di atas sektor utara
      const s = SEKTOR[5], z = team[3].group.position, a = s.arah + 1.75, x = z.x * 0.7 + s.x * 0.3, y = z.z * 0.7 + s.z * 0.3; camera.position.set(x - Math.sin(a) * 210, 112, y - Math.cos(a) * 210); camera.lookAt(p.set(z.x * 0.92 + x * 0.08, 52, z.z * 0.92 + y * 0.08)); camera.fov = 48; rig!.lens(); rig!.reticle(false)
    } else if (on) {
      rig!.chase(); const c = camera; back.set(0, 0, 1).applyQuaternion(c.quaternion); c.position.addScaledVector(back, 34); c.position.y = Math.max(c.position.y + 8, heightAt(c.position.x, c.position.z) + 6); c.rotateX(-0.12)
      if (k > 0) { chaseP.copy(c.position); chaseQ.copy(c.quaternion); const g = rig!.shake * rig!.shake * 3, d = Math.atan2(Math.sin(f.yaw - kompas.yaw), Math.cos(f.yaw - kompas.yaw)); kompas.yaw += d * 0.12; topP.set(f.pos.x - Math.sin(kompas.yaw) * ATAS.depan + Math.sin(rig!.time * 61) * g, f.pos.y + ATAS.tinggi, f.pos.z - Math.cos(kompas.yaw) * ATAS.depan + Math.sin(rig!.time * 73) * g); topQ.setFromEuler(eul.set(-Math.PI / 2, kompas.yaw, 0)); c.position.lerpVectors(chaseP, topP, k); c.quaternion.slerpQuaternions(chaseQ, topQ, k); c.fov += (ATAS.fov - c.fov) * k } else kompas.yaw = f.yaw
      rig!.lens(); rig!.reticle(live && !ringing && k < 0.05)
    }
    document.body.classList.toggle('ms-ring', ringing); document.body.classList.toggle('ms-film', on && (run.phase === 'utara' || run.phase === 'selesai'))
    if (hearts.length !== run.tune.hp) { hearts = Array.from({ length: run.tune.hp }, () => document.createElement('i')); $('hp').replaceChildren(...hearts) } hearts.forEach((h, i) => { h.className = i < run.hp ? 'on' : '' })
    amber.style.opacity = on ? (amberT * 0.8).toFixed(3) : '0'; pasir.style.opacity = on ? ((0.16 * (1 - k) + run.debu * 0.56)).toFixed(3) : '0'
    const b = run.bagian, di = run.phase === 'sektor', l = run.sektor; panel.hidden = arah.hidden = !live || run.phase === 'utara'
    if (!panel.hidden) { tulis(title, b.jenis === 'lewat' ? t('m34.lewat') : t('m34.judul', { n: b.ke })); meter.hidden = !di; const n = l.bakar.filter(x => x > 0).length; if (di) { meter.style.setProperty('--k', `${(n / SIMPUL.length) * 100}%`); tulis(level, `${n}/${SIMPUL.length}`) } tulis(count, di ? t('m34.waktu', { n: Math.max(0, Math.ceil(run.tune.lama - run.t)) }) : `${(Math.hypot(f.pos.x - l.s.x, f.pos.z - l.s.z) / 1000).toFixed(1)} km`)
      const q = Math.hypot(run.angin.x, run.angin.y), a = Math.atan2(run.angin.x * Math.cos(f.yaw) - run.angin.y * Math.sin(f.yaw), -(run.angin.x * Math.sin(f.yaw) + run.angin.y * Math.cos(f.yaw)) * -1); panah.style.transform = `rotate(${(Math.atan2(run.angin.x * Math.cos(f.yaw) - run.angin.y * Math.sin(f.yaw), -(run.angin.x * Math.sin(f.yaw) + run.angin.y * Math.cos(f.yaw))) * 57.3).toFixed(0)}deg)`; void a; tulis(laju, t('m34.angin', { n: Math.round(q) })) }
    goal.hidden = !live || ringing || di || run.phase === 'utara' || b.jenis === 'lewat' || k > 0.4; if (!goal.hidden) { tulis(goal, t('m34.judul', { n: b.ke })); pin(goal, p.set(l.s.x, 70, l.s.z), true, [190, 84]) }
    foes.forEach((n, i) => { const e = run.foes[i]; if (!live || !e || e.state === 'jatuh' || e.state === 'pergi') { n.hidden = true; return } pin(n, p.copy(e.pos), true, [190, 84]) })
    isi(run.ammo, run.reload); $('missile').className = !di ? 'wait' : run.ammo ? (siap && run.tune.tahu > 0.9 ? 'now' : '') : 'wait'
    const r = ringOf(); for (const k in rings) rings[k].ring.visible = false; if (ringing) { r.ring.visible = true; onScreen(camera, f.pos, back); r.uniforms.uAt.value.set(back.x, back.y); r.uniforms.uTti.value = Math.max(0, run.shot!.tti) }
    jet.uSize.value = 13; void layar; rig!.draw(cold); if (live && failed && run.tune.cue && run.now && !run.wait) $('fire').className = 'now'; else if (live && run.wait > 0) $('fire').className = 'wait'
  }
  function begin(quick: boolean, from = 0) {
    mode = 'main'; rig!.paused = false; out = amberT = 0; senyap(false); if (!from) failed = false; run.reset(savedLevel(), from); input.top = false; input.used = false; jet.group.visible = true; orb.visible = false; kompas.yaw = run.f.yaw
    rig!.snap(); rig!.clear(); if (!quick) rig!.forget(); hud.classList.add('on'); startMusic(); buzz(20); layar = innerWidth / innerHeight; msg(t('m34.awal'), true, 4)
  }
  const api: MissionStage = {
    idle() { mode = 'latar'; water(0); senyap(false); rig.paused = false; hud.classList.remove('on'); rig.clear(); run.reset(savedLevel()); out = 0; orb.visible = false; jet.group.visible = true; if (alarm) danger((alarm = false)); rig.snap(); rig.orbit(0, run.f.pos.y - 6) },
    start: (_, quick) => begin(quick, num('dari', 0)), retry: () => begin(true, run.checkpoint), pause(on) { rig.paused = on; if (on) water(0) },
  }
  const bot = (name: string | null) => makePilot(run, HABITS[name ?? 'biasa'] ?? HABITS.biasa, { elak: () => { run.elak() }, lepas })
  let auto: ReturnType<typeof bot> | null = null
  // ?misi=3.4&langsung=1&dari=1 : mulai sebelum sektor 2 (2 = sektor 5). &sektor=6 : bekukan gambar 6 detik sesudah masuk sektor berikutnya. &sejak=10 : detik ke-10. &tembak=0.6 : saat cincin. &ibu=0.5 : Zainab di sektor utara. &pilot=sengaja : membiarkan ladangnya
  if (['sejak', 'sektor', 'tembak', 'ibu', 'lewat'].some(k => q.has(k))) {
    document.body.classList.add('ms-fly'); begin(false, num('dari', 0)); const pilot = bot(q.get('pilot') ?? 'rapi'); host.fail = () => {}; host.win = () => {}; const maju = () => { rig.time = uniforms.uTime.value += 1 / 60; step(1 / 60, pilot(1 / 60)) }
    for (let i = 0; i < 60 * 400; i++) { maju(); if (i % 6 === 0) rig.chase(); if (q.has('sektor') ? run.phase === 'sektor' && run.t > num('sektor', 5) : q.has('tembak') ? !!run.shot?.live && run.shot.tti < num('tembak', 1) : q.has('ibu') ? run.ibu >= num('ibu', 0.5) : q.has('lewat') ? run.bagian.jenis === 'lewat' && run.t > num('lewat', 5) : run.time >= num('sejak', 0)) break }
    addEventListener('uji-maju', () => { for (let i = 0; i < 3; i++) maju(); draw() })
    kompas.yaw = run.f.yaw; draw(); if (q.has('lihat')) { const [x, y, z, a, b, c] = q.get('lihat')!.split(',').map(Number); rig.camera.position.set(x, y, z); rig.camera.lookAt(a, b, c); rig.camera.fov = 50; rig.lens(); rig.draw(cold) }
    document.body.dataset.ready = JSON.stringify({ phase: run.phase, langkah: run.langkah, t: +run.t.toFixed(1), hp: run.hp, ladang: run.ladang.map(l => l.bakar.filter(x => x > 0).length).join(''), angin: Math.round(Math.hypot(run.angin.x, run.angin.y)), foes: run.foes.length, tris: rig.renderer.info.render.triangles, calls: rig.renderer.info.render.calls }); return { idle() {}, start() {}, retry() {}, pause() {} }
  }
  auto = q.has('pilot') ? bot(q.get('pilot')) : null; api.idle()
  rig.run({
    speed: num('cepat', 1), step: dt => step(dt, auto && mode === 'main' ? auto(dt) : input), frame: draw, playing: () => mode === 'main', quiet: () => mode === 'latar' || run.phase === 'selesai' || (sepi && run.phase === 'utara'), burn: () => run.f.burn * 0.6, top: () => run.atas,
    state: () => ({ misi: '3.4', mode, phase: run.phase, langkah: run.langkah, time: +run.time.toFixed(1), t: +run.t.toFixed(1), hp: run.hp, ammo: run.ammo, atas: +run.atas.toFixed(2), ladang: run.ladang.map(l => l.bakar.filter(x => x > 0).length).join(''), dibiarkan: run.dibiarkan.join(''), foes: run.foes.length, hits: run.hits, dodged: run.dodged, dropped: run.dropped, checkpoint: run.checkpoint, yaw: +run.f.yaw.toFixed(2), tti: +(run.shot?.live ? run.shot.tti : 9).toFixed(2) }),
  })
  return api
}
