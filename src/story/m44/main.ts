// Misi 4.4 Konferensi: mengawal pesawat Dr. Leyla di antara balon Kapadokia. Aturannya di kawal.ts, dunianya di lembah.ts, gambarnya di pemandangan.ts.
import * as THREE from 'three'
import { level as savedLevel } from '../../difficulty'
import type { Input } from '../../flight'
import { t } from '../../i18n'
import { CAMAR, gerakCamar } from '../../pesawat/fase3/camar'
import { smooth } from '../../world'
import { beep, boom, buzz, hurtSound, hush, startMusic } from '../../sound'
import { $ } from '../../stage'
import type { MissionHost, MissionStage } from '../missions'
import { PipitEngine } from '../pipit'
import { makeRig } from '../rig'
import { kawan } from '../skuadron'
import { makeLayarTempur } from '../tempur-layar'
import { BESAR, HABITS, Kawal, makePilot } from './kawal'
import { BALON, SB, at, kapadokia } from './lembah'
import { TUF, makeKapadokia } from './pemandangan'

const SISI: [number, number] = [178, 118]
export function load(host: MissionHost): MissionStage | null {
  const { radio, signal } = host, q = new URLSearchParams(location.search), num = (k: string, d: number) => Number(q.get(k) ?? d)
  let mode: 'latar' | 'main' = 'latar', out = 0, kilat = 0, nada = 0, tenangK = 0
  const g = new Kawal(savedLevel()), cold = new PipitEngine()
  const rig = makeRig(host, { shape: kapadokia, bare: () => true, lapis: TUF, skin: CAMAR, size: BESAR, tight: true, flight: () => g.f, canRoll: () => mode === 'main' && g.terbang, rolled: () => g.rolled(), urgent: () => g.diTempat })
  if (!rig) return null
  const { scene, uniforms, jet, fx, input, msg, say, camera } = rig, view = makeKapadokia(scene, uniforms, fx), layar = makeLayarTempur(rig, () => g.T, { kapal: 4, besar: 14 }), cole = kawan(scene, uniforms, 'cole'), camar = gerakCamar(jet.group); camar.set(0, 1)
  document.body.classList.add('ms-balon', 'ms-lawan'); radio.patient = true; signal.addEventListener('abort', () => { document.body.classList.remove('ms-balon', 'ms-lawan', 'ms-film', 'ms-ring'); layar.bersih(); hush(false); radio.patient = false })
  const el = (tag: string, cls = '') => { const n = document.createElement(tag); n.className = cls; return n }, tulis = (n: Element, w: string) => { if (n.textContent !== w) n.textContent = w }, v = new THREE.Vector3()
  const panel = el('div', 'ms-task ms-atas'), judul = el('b'), bar = el('i'), barIsi = el('span'), isi = el('small'), putih = el('span', 'ms-putih'), lampu = el('span', 'ms-lamp2'), tuju = el('span', 'ms-mark maju ms-halang'), tNama = el('span'), tBar = el('i'), dok = el('span', 'ms-tag'); dok.style.setProperty('--who', '#c9a0d8'); bar.append(barIsi); panel.append(judul, isi, bar); tuju.append(tNama, tBar)
  $('ms-world').replaceChildren(putih, ...layar.nodes, dok, tuju, lampu, panel); const hud = $('ms-hud')
  g.busy = () => radio.busy
  const kait = layar.pasang({})
  g.on = {
    senggol: i => { hurtSound(); beep(300, 0.2, 0.05, 200); buzz([50, 30, 50]); rig.shake = 0.6; msg(t('m44.senggol'), false, 1.6); g.balon(i, v); fx.flare(v) }, jauh: () => msg(t('m44.jauh'), false, 2.2),
    kawal: () => { beep(392, 0.4, 0.05, 523); buzz([40, 40, 80]); msg(t('m44.kawal'), false, 4) }, serang: n => { beep(523, 0.12, 0.05, 784); msg(t(`m44.${n.sisi}`), false, 2.6); if (g.ke === 3) say(['4.4-05']) }, tangkis: () => { msg(t('m44.tangkis'), true, 1.4); if (g.ke >= 3) say(['4.4-05', '4.4-06']) },
    tembus: aku => { hurtSound(); beep(262, 0.6, 0.05, 160); buzz([120, 50, 160]); rig.shake = 0.8; msg(t(aku ? 'm44.telat' : 'm44.kena'), false, 2); if (g.ke >= 3) say(['4.4-05', '4.4-06']) }, tenang: () => { beep(660, 0.14, 0.05, 990); msg(t('m44.lolos'), true, 2.6); say(['4.4-05', '4.4-06']) },
    misil: () => { nada = 0; say(['4.4-07'], true); buzz([200, 40, 200]) }, ledak: () => { kilat = 1; view.ledakkan(g.ledak); hush(true); radio.hold = false },
    bunyi: () => { boom('land', [g.ledak.x, g.ledak.y, g.ledak.z]); boom('kill', [g.ledak.x, g.ledak.y, g.ledak.z]); rig.shake = 1.5; buzz([300, 60, 200]) }, sunyi: () => say(['4.4-08']), out: () => { host.scene.warm('4.4-tutup', true); out = 0.01 },
    gagal: () => { radio.clear(); out = -2.4; boom('air', [g.leyla.pos.x, g.leyla.pos.y, g.leyla.pos.z]); beep(262, 1.8, 0.05, 131) },
  }
  function pasangCole(dt: number) { const l = g.leyla, G = cole.group, p = at(g.s + 120, 96 + 10 * Math.sin(rig!.time * 0.4)); G.visible = g.phase === 'balon' || g.phase === 'tenang'; v.set(p.x, 172 + 4 * Math.sin(rig!.time * 0.7), p.z); if (dt && G.position.distanceTo(v) < 300) G.position.lerp(v, 1 - Math.exp(-2 * dt)); else G.position.copy(v); G.rotation.order = 'YXZ'; G.rotation.set(0, p.yaw, 0.1 * Math.sin(rig!.time)); cole.trail.visible = false; cole.trailStep(dt); cole.u.uBurn.value = 0.3; void l }
  function step(dt: number, inp: Input) {
    const { f } = g; if (mode === 'latar') { rig!.orbit(dt, f.pos.y - 8); rig!.pose(dt); camar.ikuti(0, 1, dt); jet.trail.visible = false; g.time += dt; view.step(g, dt); view.leyla.visible = false; cole.group.visible = false; fx.step(dt); return }
    g.step(dt, inp); rig!.pose(dt); rig!.tick(dt); jet.trail.visible = false; camar.ikuti(f.burn * 0.05, 1, dt); layar.step(dt); view.step(g, dt); pasangCole(dt); if (g.T.shot && g.T.shot.tti > 8) layar.orb.visible = true
    kilat = Math.max(0, kilat - dt * 2.4); if (g.phase === 'misil' && (nada -= dt) < 0) { nada = 0.075; beep(1480, 0.06, 0.07) } tenangK += ((g.phase === 'ledak' || g.phase === 'selesai' ? 1 : 0) - tenangK) * Math.min(1, dt * 1.2)
    if (out < 0 && (out += dt) >= 0) { out = 0; hud.classList.remove('on'); host.fail(0, 'm44.gagal', g.checkpoint ? 'm44.ulang' : undefined) } else if (out > 0 && ((out += dt) > 4 || (out > 0.4 && !radio.busy))) { out = 0; hud.classList.remove('on'); hush(false); host.win({ time: g.time, stars: [true, g.leyla.hp >= g.tune.hp, g.senggol === 0] }) }
  }
  /** sesudah ledakan: kamera berhenti, menatap tempatnya, lalu mengikuti selembar kertas yang turun */
  const cam = { ada: false, pos: new THREE.Vector3(), aim: new THREE.Vector3() }, m4 = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0)
  function lihat() { const T = g.phase === 'selesai' ? 9 : g.t; if (!cam.ada) { cam.ada = true; cam.pos.copy(camera.position); cam.pos.y += 6 } const k = smooth(3.4, 5.2, T); cam.aim.copy(g.ledak).setY(g.ledak.y + 10 * smooth(0, 3, T)); if (view.kertas.visible) cam.aim.lerp(view.kertas.position, k * 0.75); camera.position.copy(cam.pos); camera.position.x += Math.sin(rig!.time * 47) * rig!.shake * 1.4; camera.position.y += Math.sin(rig!.time * 53) * rig!.shake * 1.4; camera.quaternion.setFromRotationMatrix(m4.lookAt(camera.position, cam.aim, UP)); camera.fov = 52 - 14 * k; rig!.lens(); view.depan(cam.pos, cam.aim) }
  function draw() {
    const on = mode === 'main', live = on && g.terbang, { f, leyla: l } = g, n = g.serang?.hidup ? g.serang : null, akhir = on && (g.phase === 'ledak' || g.phase === 'selesai')
    if (on) { rig!.chase(0, 0.25); if (akhir) lihat() }
    const ringing = layar.draw(live && g.diTempat, false); if (on) rig!.reticle(live && !ringing && g.phase !== 'misil'); putih.style.opacity = (kilat * 0.85).toFixed(2); document.body.classList.toggle('ms-film', akhir)
    lampu.classList.toggle('on', on && g.phase === 'misil'); panel.hidden = !live; if (live) { tulis(judul, t(g.phase === 'balon' ? 'm44.j0' : g.phase === 'kawal' ? 'm44.j1' : 'm44.j2')); tulis(isi, g.phase === 'balon' ? t(g.senggol ? 'm44.senggolN' : 'm44.bersih', { n: g.senggol }) : t('m44.leyla')); bar.hidden = g.phase !== 'kawal'; isi.hidden = g.phase === 'tenang' || g.phase === 'misil'; bar.style.setProperty('--k', `${Math.round((Math.max(0, l.hp) / g.tune.hp) * 100)}%`); bar.classList.toggle('hot', l.sting > 0 || l.hp <= 1.5); tulis(barIsi, g.phase === 'kawal' ? t('m44.ke', { n: g.ke, of: g.tune.jumlah }) : '') }
    dok.hidden = !live; if (live) { tulis(dok, 'Dr. Leyla'); rig!.pin(dok, v.copy(l.pos).setY(l.pos.y + 11), true, SISI) }
    tuju.hidden = !live || !n || ringing; if (!tuju.hidden) { g.tempat(n!.sisi, v); const di = g.diTempat; tulis(tNama, di ? '' : t('m44.sini')); if (di) tulis(isi, t('m44.siap')); tuju.classList.toggle('di', di); tBar.style.setProperty('--k', `${Math.round(Math.max(0, n!.tti / g.tune.tiba) * 100)}%`); rig!.pin(tuju, v, true, SISI) }
    rig!.draw(cold); if (on) layar.tombol(live && g.diTempat)
  }
  function begin(quick: boolean, from = 0) {
    mode = 'main'; rig!.paused = false; out = kilat = tenangK = 0; cam.ada = false; layar.bersih(); view.bersih(); hush(false); g.reset(savedLevel(), from); g.pasang(kait); input.top = false; input.used = false; jet.group.visible = true; rig!.snap(); rig!.clear(); if (!quick) rig!.forget(); hud.classList.add('on'); startMusic(); buzz(20)
    if (!from) { msg(t('m44.awal'), true, 4.5); say(['4.4-04']) } else msg(t('m44.kawal'), false, 4)
  }
  const api: MissionStage = {
    idle() { mode = 'latar'; hush(false); rig.paused = false; hud.classList.remove('on'); rig.clear(); layar.bersih(); view.bersih(); g.reset(savedLevel()); g.pasang(kait); g.s = 900; { const p = at(900, 20); g.f.pos.set(p.x, 96, p.z); g.f.yaw = p.yaw } out = kilat = 0; panel.hidden = tuju.hidden = dok.hidden = true; putih.style.opacity = '0'; document.body.classList.remove('ms-film'); rig.snap(); rig.orbit(0, g.f.pos.y - 8) },
    start: (_, quick, from) => begin(quick, from || num('dari', 0)), retry: () => begin(true, g.checkpoint), pause(on) { rig.paused = on },
  }
  const bot = (n: string | null) => makePilot(g, HABITS[n ?? 'biasa'] ?? HABITS.biasa, () => { if (g.f.roll()) g.rolled() })
  // ?misi=4.4&langsung=1&dari=1 : babak perisai. &jarak=2600 : bekukan di sana. &ke=2&sisa=0.8 : tembakan ke-2, sekian detik sebelum tiba. &tunggu=misil|ledak&lagi=1
  if (['jarak', 'ke', 'tunggu'].some(k => q.has(k))) {
    document.body.classList.add('ms-fly'); begin(false, num('dari', 0)); const pilot = bot(q.get('pilot') ?? 'rapi'), ok = () => q.has('tunggu') ? g.phase === q.get('tunggu') && g.t >= num('lagi', 0) : q.has('ke') ? g.ke >= num('ke', 1) && !!g.serang?.hidup && g.serang.tti < num('sisa', 1) : g.s >= num('jarak', 0); host.win = () => {}; host.fail = () => {}
    for (let i = 0; i < 60 * 300 && !ok(); i++) { rig.time = uniforms.uTime.value += 1 / 60; step(1 / 60, pilot(1 / 60)); if (i % 4 === 0) { if (g.phase === 'ledak') lihat(); else rig.chase(0, 0.25) } } rig.draw(cold); draw(); document.body.dataset.ready = JSON.stringify({ phase: g.phase, s: Math.round(g.s), senggol: g.senggol, hp: g.leyla.hp, balon: BALON.length, tris: rig.renderer.info.render.triangles, calls: rig.renderer.info.render.calls }); return { idle() {}, start() {}, retry() {}, pause() {} }
  }
  const auto = q.has('pilot') ? bot(q.get('pilot')) : null; api.idle()
  rig.run({ speed: num('cepat', 1), step: dt => step(dt, auto && mode === 'main' ? auto(dt) : input), frame: draw, playing: () => mode === 'main', quiet: () => mode === 'latar' || g.phase === 'selesai', burn: () => 0.15 + g.f.burn * 0.5,
    state: () => ({ misi: '4.4', mode, phase: g.phase, t: +g.t.toFixed(1), time: +g.time.toFixed(1), s: Math.round(g.s), lat: Math.round(g.lat), y: Math.round(g.f.pos.y), hp: g.leyla.hp, senggol: g.senggol, ke: g.ke, sisi: g.serang?.hidup ? g.serang.sisi : '', tti: +(g.serang?.hidup ? g.serang.tti : 9).toFixed(2), diTempat: g.diTempat, tangkis: g.tangkis, checkpoint: g.checkpoint }) })
  void SB; return api
}
