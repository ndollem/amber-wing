// Misi 4.3 Cermin: duel di atas padang garam yang memantulkan langit. Tidak ada layar gagal dan tidak ada musik. Aturannya di duel.ts, gambarnya di pemandangan.ts.
import * as THREE from 'three'
import { level as savedLevel } from '../../difficulty'
import type { Input } from '../../flight'
import { t } from '../../i18n'
import { ALAP_DAMAR } from '../../pesawat/fase4/alap'
import { titikSayap } from '../../pesawat/fase3/alap2'
import { SUN, smooth } from '../../world'
import { beep, boom, buzz, flyby, hiss, hush, water } from '../../sound'
import { $ } from '../../stage'
import { makeCermin } from '../m42/pemandangan'
import { makeMirror } from '../mirror'
import type { MissionHost, MissionStage } from '../missions'
import { PipitEngine } from '../pipit'
import { makeRig } from '../rig'
import { makeLayarTempur } from '../tempur-layar'
import { Duel, HABITS, LAMA, makePilot, type Fase } from './duel'
import { garam } from './garam'
import { makeGaram } from './pemandangan'
import { BESAR } from './ukuran'

const WAG = ['◀', '▶', '◀'], SISI: [number, number] = [178, 118]
export function load(host: MissionHost): MissionStage | null {
  const { radio, signal } = host, q = new URLSearchParams(location.search), num = (k: string, d: number) => Number(q.get(k) ?? d)
  let mode: 'latar' | 'main' = 'latar', out = 0, derau = 0, senang = 0, petunjuk = false
  const g = new Duel(savedLevel()), cold = new PipitEngine()
  const rig = makeRig(host, { shape: garam, bare: () => true, skin: { ...ALAP_DAMAR, mesin: [] }, size: BESAR, flight: () => g.f, canRoll: () => mode === 'main' && g.terbang && g.phase !== 'salam', rolled: () => g.rolled(), missile, urgent: () => !!g.T.shot?.live && g.T.shot.tti < 2.6 })
  if (!rig) return null
  const { scene, uniforms, jet, input, msg, say, camera, fx } = rig, view = makeGaram(rig), cermin = makeCermin(scene, uniforms), layar = makeLayarTempur(rig, () => g.T, { kapal: 1 }), mirror = makeMirror(scene, uniforms, [scene.children[0]]), u = jet.u as typeof jet.u & Record<'uSayap' | 'uDamar' | 'uLiar' | 'uTarik', { value: number }>
  document.body.classList.add('ms-garam', 'ms-lawan'); radio.patient = true; signal.addEventListener('abort', () => { document.body.classList.remove('ms-garam', 'ms-lawan', 'ms-kokpit', 'ms-film', 'ms-ring', 'ms-hunted'); layar.bersih(); hiss(0); water(0); hush(false); radio.patient = false; $('missile').hidden = false; $('rear').className = 'ngarai' })
  const el = (tag: string, cls = '') => { const n = document.createElement(tag); n.className = cls; return n }, tulis = (n: Element, w: string) => { if (n.textContent !== w) n.textContent = w }, v = new THREE.Vector3(), aim = new THREE.Vector3(), m4 = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0)
  const panel = el('div', 'ms-task ms-atas'), judul = el('b'), isi = el('small'), hitam = el('span', 'ms-black'), wag = el('span', 'ms-wag'), dia = el('span', 'ms-foe'); panel.append(judul, isi); const pips = WAG.map(w => { const n = el('i'); n.textContent = w; wag.append(n); return n })
  $('ms-world').replaceChildren(hitam, ...layar.nodes, dia, wag, panel); const hud = $('ms-hud')
  function missile() { if (mode !== 'main' || rig!.paused) return; if (g.tempur) layar.tembak(); else if (g.phase === 'habis') beep(220, 0.1, 0.04) }
  const kait = layar.pasang({ kena: () => msg(t('m22.hit'), false, 1.6), elak: (_, mine) => { flyby(); beep(1560, 0.12, 0.03, 2300); if (mine) msg(t(g.phase === 'tiru' ? 'm43.elakTiru' : 'm42.elak'), false, 1.8) } })
  g.on = {
    mulai: () => { rig.snap(); hud.classList.add('on'); msg(t('m43.mulai'), true, 3.5) }, pola: p => { if (p === 'depan' && g.phase === 'ukur') { beep(523, 0.16, 0.04, 784); msg(t('m42.depan'), true, 2.4); if (g.t > 12) say(['4.3-03']) } },
    tiru: () => { say(['4.3-03', '4.3-04']); derau = 0.01; msg(t('m43.isi'), true, 3) }, petunjuk: n => { if (n) petunjuk = true; msg(t(`m43.p${n}` as 'm43.p0'), true, 5) }, gores: () => { boom('air', [g.e.pos.x, g.e.pos.y, g.e.pos.z]); fx.flare(g.e.pos); buzz([40, 30, 90]); rig.shake = 0.5; msg(t('m43.kena'), true, 3) },
    habis: kosong => { beep(262, 1.2, 0.04, 196); if (kosong) say(['4.3-05']) }, atas: () => { radio.clear(); hush(true) }, berhenti: () => { beep(660, 1.4, 0.03, 330) }, pergi: () => { rig.snap(); flyby() }, salam: () => { hush(false) },
    langkah: n => { beep(520 + n * 130, 0.09, 0.04); buzz(18) }, dibalas: () => { senang = 2; beep(784, 0.14, 0.05, 1175); buzz([25, 40, 25]) }, out: () => { say(['4.3-06']); host.scene.warm('4.3-tutup', true); out = 0.01; hud.classList.remove('on') },
  }
  function step(dt: number, inp: Input) {
    const { f, e } = g; if (mode === 'latar') { rig!.orbit(dt, f.pos.y - 6); rig!.pose(dt); u.uDamar.value = u.uLiar.value = 0; jet.trail.visible = false; cermin.pose(null, dt); view.step(cermin.group, dt, false); fx.step(dt); return }
    g.step(dt, inp); rig!.pose(dt); rig!.tick(dt); const k = 1 - Math.exp(-5 * dt); u.uDamar.value += (f.burn - u.uDamar.value) * k; u.uLiar.value += (f.burn * 0.3 - u.uLiar.value) * k * 0.3; const a = smooth(132, 190, f.speed); u.uSayap.value = a; const p = titikSayap(ALAP_DAMAR.ujung!, a); for (let i = 0; i < 3; i++) jet.tip[i] = p[i]
    layar.step(dt); if (g.phase === 'atas') layar.orb.visible = false; cermin.pose(e, dt); cermin.u.uTangan.value = g.tangan; jet.group.updateMatrixWorld(); cermin.group.updateMatrixWorld(); jet.trail.visible = false; view.step(cermin.group, dt, g.phase !== 'atas' && g.phase !== 'datang')
    view.kain.visible = g.phase === 'atas'; if (view.kain.visible) { view.kain.position.copy(cermin.group.position); view.kain.quaternion.copy(cermin.group.quaternion); view.kain.scale.copy(cermin.group.scale) }
    // derau yang masuk di frekuensinya: naik dan turun, naik dan turun, naik
    if (derau > 0 && (derau += dt)) hiss(g.phase === 'tiru' || g.phase === 'habis' ? 0.05 + 0.3 * Math.max(0, Math.sin(derau * 1.05 - 0.6)) * (derau % 15 < 14 ? 1 : 0) : g.phase === 'atas' ? 0.03 : 0); water(f.pos.y < 14 ? 0.25 : 0); senang = Math.max(0, senang - dt)
    if (out > 0 && ((out += dt) > 6 || (out > 1.5 && !radio.busy))) { out = 0; derau = 0; hiss(0); host.win({ time: g.time, stars: [true, g.gores, g.dibalas] }) }
  }
  /** datang: komposisi yang sama dengan 4.2. atas: dari samping, dua kokpit berhadapan */
  function film() {
    const { f, e } = g, T = g.t; let gelap = 0, fov = 44
    if (g.phase === 'datang') { const h = Math.hypot(SUN.x, SUN.z), x = SUN.x / h, z = SUN.z / h, d = 74; camera.position.set(e.pos.x - x * d, e.pos.y - 15, e.pos.z - z * d); aim.set(e.pos.x - z * 17, e.pos.y + 4, e.pos.z + x * 17); gelap = Math.max(1 - smooth(0, 0.6, T), smooth(LAMA.datang - 0.35, LAMA.datang, T)) }
    else { const s = Math.sin(f.yaw), c = Math.cos(f.yaw), k = smooth(0, LAMA.atas, T), R = 27 - 11 * k, q = 0.5 + 0.35 * k, a = 6.9 + Math.cos(q) * R * 0.55, sam = Math.sin(q) * R + 5; camera.position.set(f.pos.x - s * a + c * sam, f.pos.y + 5.6, f.pos.z - c * a - s * sam); aim.set(f.pos.x - s * 6.6, f.pos.y + 6, f.pos.z - c * 6.6); { const z = smooth(4.8, 7.8, T); aim.lerp(v.set(f.pos.x - s * 7.4, f.pos.y + 9.8, f.pos.z - c * 7.4), z); fov = 46 - 4 * k - 21 * z } gelap = Math.max(1 - smooth(0, 0.5, T), smooth(LAMA.atas - 0.4, LAMA.atas, T)) }
    camera.quaternion.setFromRotationMatrix(m4.lookAt(camera.position, aim, UP)); camera.fov = fov; rig!.lens(); return gelap
  }
  function draw() {
    const on = mode === 'main', cut = on && (g.phase === 'datang' || g.phase === 'atas'), live = on && (g.tempur || g.phase === 'habis'), salam = on && g.phase === 'salam', { f, e } = g; let gelap = 0; if (cut) gelap = film(); else if (on) rig!.chase(0.1 * f.burn)
    const ringing = layar.draw(live || (on && g.phase === 'atas'), false, g.phase === 'atas' ? v.set(-Math.sin(f.yaw) * 7, 8.2, -Math.cos(f.yaw) * 7).add(f.pos) : undefined); if (on) rig!.reticle(live && !ringing); hitam.style.opacity = gelap.toFixed(2); document.body.classList.toggle('ms-kokpit', on && g.phase === 'atas'); $('missile').hidden = salam; document.body.classList.toggle('ms-film', cut || (on && (g.phase === 'pergi' || g.phase === 'selesai')))
    panel.hidden = !(live || salam); if (!panel.hidden) { tulis(judul, t(g.phase === 'ukur' ? 'm43.j0' : g.phase === 'tiru' ? 'm43.j1' : g.phase === 'habis' ? (g.T.ammo ? 'm43.j0' : 'm43.j2') : 'm43.j3')); tulis(isi, t(g.phase === 'ukur' ? 'm43.i0' : g.phase === 'tiru' ? (g.gores ? 'm43.i1b' : petunjuk ? 'm43.i1' : 'm43.i1a') : g.phase === 'habis' ? 'm43.i2' : 'm43.i3')) }
    dia.hidden = true; if (live && !ringing && e !== g.T.prey) rig!.pin(dia, v.copy(e.pos).setY(e.pos.y + 8), true, SISI)
    wag.hidden = !(salam && (senang > 0 || (!g.dibalas && g.t > 1.6))); if (!wag.hidden) pips.forEach((n, i) => { n.className = senang > 0 || i < g.langkah ? 'on' : i === g.langkah ? 'next' : '' })
    rig!.draw(cold); if (on) { layar.tombol(live); if (g.phase === 'habis') $('missile').className = 'wait' } const belakang = live && !cut && Math.sin(f.yaw) * (e.pos.x - f.pos.x) + Math.cos(f.yaw) * (e.pos.z - f.pos.z) > 60; document.body.classList.toggle('ms-hunted', belakang); mirror(rig!.renderer, f, belakang, g.T.shot?.live ? 'aim' : '', [{ pos: e.pos, away: 0 }])
  }
  function begin(quick: boolean, from: Fase = 'datang') {
    mode = 'main'; rig!.paused = false; out = derau = senang = 0; petunjuk = false; layar.bersih(); hush(false); g.reset(savedLevel(), from); g.pasang(kait); input.top = false; input.used = false; jet.group.visible = true; rig!.snap(); rig!.clear(); if (!quick) rig!.forget(); hud.classList.toggle('on', from !== 'datang'); buzz(20)
  }
  const api: MissionStage = {
    idle() { mode = 'latar'; hiss(0); water(0); hush(false); rig.paused = false; hud.classList.remove('on'); rig.clear(); layar.bersih(); g.reset(savedLevel()); g.pasang(kait); out = derau = 0; panel.hidden = wag.hidden = dia.hidden = true; hitam.style.opacity = '0'; document.body.classList.remove('ms-film', 'ms-hunted'); view.kain.visible = false; rig.snap(); rig.orbit(0, g.f.pos.y - 6) },
    start: (_, quick) => begin(quick, (q.get('dari') as Fase) ?? 'datang'), retry: () => begin(true), pause(on) { rig.paused = on; if (on) { hiss(0); water(0) } },
  }
  const bot = (n: string | null) => makePilot(g, HABITS[n ?? 'biasa'] ?? HABITS.biasa, { roll: () => { if (g.f.roll()) g.rolled() }, fire: missile })
  // ?misi=4.3&langsung=1&dari=tiru : ukur, tiru, habis, atas, pergi, atau salam. &sim=3 : bekukan gambar di detik ke-3 babak itu
  if (q.has('sim')) {
    document.body.classList.add('ms-fly'); begin(false, (q.get('dari') as Fase) ?? 'datang'); const pilot = bot(q.get('pilot') ?? 'rapi'), awal = q.get('sampai') ?? g.phase; host.win = () => {}
    for (let i = 0; i < 60 * 300; i++) { rig.time = uniforms.uTime.value += 1 / 60; step(1 / 60, pilot(1 / 60)); if (i % 5 === 0 && (g.phase === 'atas' || g.phase === 'datang')) film(); if (g.phase === awal && g.t >= num('sim', 0)) break }
    rig.draw(cold); draw(); document.body.dataset.ready = JSON.stringify({ phase: g.phase, t: +g.t.toFixed(1), pola: g.pola, gores: g.gores, tris: rig.renderer.info.render.triangles, calls: rig.renderer.info.render.calls }); return { idle() {}, start() {}, retry() {}, pause() {} }
  }
  const auto = q.has('pilot') ? bot(q.get('pilot')) : null; api.idle()
  rig.run({ speed: num('cepat', 1), step: dt => step(dt, auto && mode === 'main' ? auto(dt) : input), frame: draw, playing: () => mode === 'main', quiet: () => mode === 'latar', burn: () => g.f.burn * 0.85,
    state: () => ({ misi: '4.3', mode, phase: g.phase, t: +g.t.toFixed(1), time: +g.time.toFixed(1), pola: g.pola, misil: g.T.ammo, kunci: +g.T.lock.toFixed(2), gores: g.gores, akhir: g.akhir, langkah: g.langkah, dibalas: g.dibalas, kena: g.kena, spin: +g.e.spin.toFixed(2), y: Math.round(g.f.pos.y) }) })
  return api
}
