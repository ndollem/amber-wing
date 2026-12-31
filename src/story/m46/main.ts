// Misi 4.6 Fajar: memberi peringatan dengan Pipit, mengantar penduduk lembah dengan Rajawali Damar, lalu keluar sebelum hitungannya habis. Aturannya di ungsi.ts, dunianya di andes.ts, gambarnya di pemandangan.ts.
import * as THREE from 'three'
import { level as savedLevel } from '../../difficulty'
import type { Input } from '../../flight'
import { t } from '../../i18n'
import { makeJet } from '../../jet'
import { PIPIT_TUA } from '../../pesawat/fase4/gurun'
import { RAJAWALI_DAMAR } from '../../pesawat/fase4/rajawali'
import { smooth } from '../../world'
import { beep, boom, buzz, guns, hurtSound, hush, setVoice, startMusic, water } from '../../sound'
import { $ } from '../../stage'
import { tombolKecil } from '../../tombol'
import type { MissionHost, MissionStage } from '../missions'
import { PipitEngine } from '../pipit'
import { makeRig } from '../rig'
import { KOTA, KOTA_S, LAPANG, andes, at, lapangTerbuka } from './andes'
import { makeAndes } from './pemandangan'
import { BESAR, HABITS, JADWAL, LAMA, PULANG, Ungsi, makePilot } from './ungsi'

const SISI: [number, number] = [178, 118], jamTeks = (d: number) => `${Math.floor(Math.max(0, d) / 60)}:${String(Math.floor(Math.max(0, d) % 60)).padStart(2, '0')}`
export function load(host: MissionHost): MissionStage | null {
  const { radio, signal } = host, q = new URLSearchParams(location.search), num = (k: string, d: number) => Number(q.get(k) ?? d)
  let mode: 'latar' | 'main' = 'latar', out = 0, gelap = 0, detik = 0, sunyi = false
  const g = new Ungsi(savedLevel()), cold = new PipitEngine()
  // dua mesin dalamnya damar: lidah apinya bagian dari model, jadi api bawaan hanya untuk dua mesin luar
  const rig = makeRig(host, { shape: andes, bare: lapangTerbuka, skin: { ...RAJAWALI_DAMAR, mesin: [RAJAWALI_DAMAR.mesin[0], RAJAWALI_DAMAR.mesin[3]] }, size: BESAR, snow: 470, flight: () => g.f, canRoll: () => mode === 'main' && g.phase === 'pipit' })
  if (!rig) return null
  const { scene, uniforms, jet, fx, input, msg, say, camera } = rig, view = makeAndes(scene, uniforms, fx), pipit = makeJet(scene, uniforms, PIPIT_TUA); pipit.group.scale.setScalar(1.7); pipit.reticle.visible = false
  const u = jet.u as typeof jet.u & Record<'uTegak' | 'uRoda' | 'uPintu' | 'uDamar' | 'uLiar' | 'uTarik', { value: number }>
  document.body.classList.add('ms-fajar', 'ms-lawan'); radio.patient = true; signal.addEventListener('abort', () => { document.body.classList.remove('ms-fajar', 'ms-lawan', 'ms-film', 'ms-turun', 'ms-abu'); hush(false); water(0); radio.patient = false; setVoice('jet') })
  const el = (tag: string, cls = '') => { const n = document.createElement(tag); n.className = cls; return n }, tulis = (n: Element, w: string) => { if (n.textContent !== w) n.textContent = w }, v = new THREE.Vector3(), aim = new THREE.Vector3(), m4 = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0)
  const panel = el('div', 'ms-task ms-atas'), judul = el('b'), isi = el('small'), kecil = el('small'), hitam = el('span', 'ms-black'), putih = el('span', 'ms-putih'), tuju = el('span', 'ms-mark maju'), lapang = el('div', 'ms-lapang'), lTeks = el('b'), lBulat = el('i'), lTitik = el('em'), skip = document.createElement('button'); panel.append(judul, isi, kecil); lBulat.append(lTitik); lapang.append(lTeks, lBulat); putih.style.background = '#fff'
  skip.type = 'button'; skip.className = 'ms-skip'; tombolKecil(skip, 'lewati', 'story.skip'); skip.hidden = true; skip.addEventListener('click', () => { if (g.film && !rig.paused) { radio.clear(); g.lewati() } }, { signal })
  $('ms-world').replaceChildren(hitam, tuju, lapang, panel, putih, skip); const hud = $('ms-hud')
  g.busy = () => radio.busy
  g.on = {
    tembak: p => { guns(6); void p }, kena: () => { hurtSound(); fx.damaged(g.f.pos, true); rig.shake = 0.6; buzz([60, 30, 60]); msg(t('m46.kena'), false, 1.8) }, henti: () => { say(['4.6-04', '4.6-05']); beep(660, 0.14, 0.05, 990); msg(t('m46.henti'), true, 3) }, daratPipit: () => { hud.classList.remove('on') },
    muat: n => { hud.classList.remove('on'); setVoice('jet'); beep(392, 0.2, 0.04, 523); if (n === 1) say(['4.6-06']) }, naik: n => { hud.classList.add('on'); rig.snap(); buzz([40, 40, 80]); msg(t(n === 4 ? 'm46.pergi' : `m46.naik${n}` as 'm46.naik1'), true, 4.5) }, antar: n => { if (n === 2) say(['4.6-07', '4.6-08']) },
    turun: () => { beep(523, 0.16, 0.04, 392) }, luput: cepat => { hurtSound(); beep(262, 0.4, 0.05, 196); msg(t(cepat ? 'm46.cepat' : 'm46.luput'), false, 2.2) }, bongkar: (_, telat) => { beep(784, 0.2, 0.05, 1175); buzz(40); msg(t(telat ? 'm46.telat' : 'm46.sampai'), !telat, 2.6) },
    pamit: () => { hud.classList.remove('on'); say(['4.6-09', '4.6-10', '4.6-11', '4.6-12']) }, keluar: () => { say(['4.6-13', '4.6-14']) }, tengah: () => say(['4.6-15']), mepet: () => { beep(330, 0.4, 0.05, 247); msg(t('m46.mepet'), false, 2.4) },
    putih: () => { sunyi = true; hush(true); radio.clear(); hud.classList.remove('on') }, bunyi: () => { boom('kill', [camera.position.x, camera.position.y, camera.position.z]); boom('land', [camera.position.x, camera.position.y, camera.position.z]); rig.shake = 1.7; buzz([500, 80, 300]); view.abu(); water(0.6) },
    bentur: () => { hurtSound(); fx.scrape(g.f.pos, v.set(-Math.sign(g.lat) * Math.cos(g.road), 0, Math.sign(g.lat) * Math.sin(g.road)), g.f.vel, 12); rig.shake = Math.max(rig.shake, 0.5) }, out: () => { host.scene.warm('4.6-tutup', true); out = 0.01 }, gagal: () => { radio.clear(); out = -2.2; beep(262, 1.8, 0.05, 131) },
  }
  function step(dt: number, inp: Input) {
    const { f } = g; if (mode === 'latar') { rig!.orbit(dt, f.pos.y - 8); rig!.pose(dt); jet.group.visible = false; pipit.group.visible = true; pipit.group.position.copy(f.pos); pipit.group.rotation.copy(jet.group.rotation); jet.trail.visible = pipit.trail.visible = false; view.step(g, dt, camera.position, false); fx.step(dt); return }
    g.step(dt, inp); rig!.pose(dt); rig!.tick(dt); view.step(g, dt, camera.position, true); jet.trail.visible = pipit.trail.visible = false; const k = 1 - Math.exp(-4 * dt), R = g.rajawali; jet.group.visible = R && !view.muat.visible; pipit.group.visible = !R; if (!R) { pipit.group.position.copy(jet.group.position); pipit.group.rotation.copy(jet.group.rotation); pipit.u.uBurn.value = 0.3 + 0.6 * f.burn; pipit.u.uGround.value.copy(jet.u.uGround.value); if (Math.random() < 0.4) fx.damaged(v.set(0, 0, 8).applyMatrix4(pipit.group.matrixWorld), g.kena > 2) }
    u.uTegak.value = g.tegak; u.uRoda.value = g.roda; u.uPintu.value = g.pintu; u.uDamar.value += (Math.max(f.burn, g.phase === 'turun' || g.phase === 'naik' ? 0.7 : 0) - u.uDamar.value) * k; u.uLiar.value += ((g.phase === 'keluar' ? f.burn * 0.35 : 0) - u.uLiar.value) * k; const mu = view.muat.userData.gerak as typeof u; mu.uTegak.value = 1; mu.uRoda.value = 1; mu.uPintu.value = g.phase === 'bongkar' ? g.pintu : 1
    if ((g.phase === 'antar' || g.phase === 'turun' || g.phase === 'keluar') && (detik -= dt) < 0) { detik = g.jam < JADWAL[3] + 240 ? 0.5 : 1; beep(g.phase === 'keluar' ? 740 : 620, 0.04, 0.018) }
    if (g.phase === 'selesai' || (g.phase === 'putih' && g.t > 5)) water(Math.max(0, 0.6 - (g.t - 5) * 0.12)); if (out < 0 && (out += dt) >= 0) { out = 0; hud.classList.remove('on'); host.fail(0, g.ke === 4 ? 'm46.xdekat' : 'm46.xwaktu', g.checkpoint ? 'm46.ulang' : undefined) } else if (out > 0 && (out += dt) > 0.3) { out = 0; hush(false); water(0); host.win({ stars: [true, !g.telat, g.ulangDarat === 0] }) }
  }
  /** kamera adegan di teras kota: antrean naik, lalu (perjalanan keempat) sekolah di puncak dan jet Mateo */
  function film() {
    const T = g.t, s = Math.sin(LAPANG.yaw), c = Math.cos(LAPANG.yaw); let fov = 46, hit = 0
    if (g.phase === 'daratPipit') { hit = smooth(LAMA.daratPipit - 0.6, LAMA.daratPipit, T); return hit } // kamera kejar tetap dipakai
    const p = LAPANG, sudut = g.phase === 'pamit' && T > 6 ? (T < 11 ? 1 : 2) : 0
    if (sudut === 0) { const a = 0.75 + (g.ke % 2 ? 1 : -1) * 0.35 + T * 0.035, R = 46; camera.position.set(p.x + s * Math.cos(a) * R + c * Math.sin(a) * R, p.y + 11 + T * 0.4, p.z + c * Math.cos(a) * R - s * Math.sin(a) * R); aim.set(p.x + s * 8, p.y + 4, p.z + c * 8); hit = Math.max(1 - smooth(0, 0.5, T), g.phase === 'muat' ? smooth(LAMA.muat - 0.4, LAMA.muat, T) : 0) }
    else if (sudut === 1) { const x = at(KOTA_S - 60, -40); camera.position.set(x.x, KOTA.y + 48, x.z); aim.set(KOTA.x, KOTA.y + 62 + (T - 6) * 1.4, KOTA.z); fov = 34 - (T - 6) * 0.8; hit = 1 - smooth(6, 6.4, T) }
    else { camera.position.set(p.x + c * 58 + s * 30, p.y + 15, p.z - s * 58 + c * 30); aim.set(KOTA.x, KOTA.y + 74, KOTA.z).lerp(v.set(p.x, p.y + 30, p.z), 0.5); fov = 54; hit = 1 - smooth(11, 11.4, T) }
    camera.quaternion.setFromRotationMatrix(m4.lookAt(camera.position, aim, UP)); camera.fov = fov; rig!.lens(); return hit
  }
  /** sesudah cahaya: menengok ke lembah dari jauh, ke kolom abu yang naik dari tempat kota itu */
  function abu() { const T = g.phase === 'selesai' ? LAMA.putih : g.t, p = at(KOTA_S + 1500, 120); camera.position.set(p.x, 560 + T * 5, p.z); camera.position.x += Math.sin(rig!.time * 49) * rig!.shake * 1.3; camera.position.y += Math.sin(rig!.time * 57) * rig!.shake * 1.3; aim.set(LAPANG.x, 470, LAPANG.z); camera.quaternion.setFromRotationMatrix(m4.lookAt(camera.position, aim, UP)); camera.fov = 58 - T; rig!.lens() }
  function draw() {
    const on = mode === 'main', live = on && (g.terbang || g.phase === 'naik' || g.phase === 'bongkar'), sesudah = on && ((g.phase === 'putih' && g.t > 1.2) || g.phase === 'selesai'), { f } = g; gelap = 0
    if (on) { if (sesudah) abu(); else if (g.film) { if (g.phase === 'daratPipit') { rig!.chase(0, 0.4); gelap = film() } else gelap = film() } else { rig!.chase(0, g.phase === 'turun' || g.phase === 'bongkar' ? 0.95 : 0.35); if (g.phase === 'turun' || g.phase === 'bongkar' || g.phase === 'naik') { camera.fov += 10; rig!.lens() } } rig!.reticle(on && (g.phase === 'pipit' || g.phase === 'antar' || g.phase === 'keluar')) } if (on && g.phase === 'bongkar') gelap = smooth(LAMA.bongkar - 0.5, LAMA.bongkar, g.t)
    hitam.style.opacity = gelap.toFixed(2); putih.style.opacity = (on && g.phase === 'putih' ? Math.min(1, g.t / 0.35) * (1 - smooth(3.6, 7, g.t)) : 0).toFixed(2); skip.hidden = !(on && g.film && g.phase !== 'daratPipit'); const cls = document.body.classList; cls.toggle('ms-film', on && (g.film || g.phase === 'putih' || g.phase === 'selesai')); cls.toggle('ms-turun', on && g.phase !== 'pipit'); cls.toggle('ms-abu', sesudah)
    panel.hidden = !live; if (live) { const p = g.phase === 'pipit', kel = g.phase === 'keluar' || g.ke === 4; tulis(judul, p ? t('m46.j0') : jamTeks(g.jam)); tulis(isi, p ? t(g.henti ? 'm46.i0b' : 'm46.i0') : kel ? t('m46.i4') : t('m46.ke', { n: g.ke })); kecil.hidden = p; tulis(kecil, kel ? (g.s < g.tune.luar ? t('m46.sisa', { n: Math.max(0, Math.round((g.tune.luar - g.s) / 50) * 50) }) : t('m46.aman')) : t('m46.batas', { t: jamTeks(JADWAL[Math.min(3, g.ke)] + PULANG) })); panel.classList.toggle('gawat', !p && (kel || g.jam < JADWAL[Math.min(3, g.ke)] + PULANG + 45)) }
    const T = g.phase === 'pipit' ? { x: LAPANG.x, y: LAPANG.y, z: LAPANG.z } : g.phase === 'antar' ? g.tujuan : null; tuju.hidden = !live || (!T && g.phase !== 'keluar'); if (!tuju.hidden) { if (T) { tulis(tuju, `${t(g.phase === 'pipit' ? 'm46.teras' : 'm46.amanDi')} ${Math.round(Math.hypot(T.x - f.pos.x, T.z - f.pos.z) / 50) * 50} m`); rig!.pin(tuju, v.set(T.x, T.y + 34, T.z), true, SISI) } else { const a = at(Math.min(g.tune.luar + 500, g.s + 900)); tulis(tuju, t('m46.hilir')); rig!.pin(tuju, v.set(a.x, 190, a.z), true, SISI) } }
    lapang.hidden = !(live && g.phase === 'turun'); if (!lapang.hidden) { const G = g.geser, s = Math.sin(f.yaw), c = Math.cos(f.yaw), S = g.tune.lingkar * 3.4, kanan = G.x * c - G.z * s, belakang = G.x * s + G.z * c, B = (n: number) => 50 + Math.max(-1, Math.min(1, n / S)) * 46, ok = Math.hypot(G.x, G.z) < g.tune.lingkar; lTitik.style.left = `${B(kanan)}%`; lTitik.style.top = `${B(belakang)}%`; lapang.classList.toggle('pas', ok); lBulat.style.setProperty('--r', `${(g.tune.lingkar / S) * 92}%`); tulis(lTeks, t(ok ? 'm46.pas' : 'm46.geser')) }
    rig!.draw(cold); if (on && g.phase === 'pipit' && f.rollWait > 0) $('fire').className = 'wait'
  }
  function begin(quick: boolean, from = 0) {
    mode = 'main'; rig!.paused = false; out = 0; view.bersih(); if (sunyi) hush((sunyi = false)); water(0); setVoice(from ? 'jet' : 'pipit'); input.top = false; input.used = false; rig!.clear(); if (!quick) rig!.forget(); hud.classList.toggle('on', !from || from === 4); g.reset(savedLevel(), from); rig!.snap(); startMusic(); buzz(20); if (!from) { say(['4.6-03']); msg(t('m46.awal'), false, 5) } else if (from === 4) { hud.classList.add('on'); msg(t('m46.pergi'), true, 4.5) }
  }
  const api: MissionStage = {
    idle() { mode = 'latar'; water(0); if (sunyi) hush((sunyi = false)); rig.paused = false; hud.classList.remove('on'); rig.clear(); view.bersih(); g.reset(savedLevel()); out = 0; panel.hidden = tuju.hidden = lapang.hidden = skip.hidden = true; hitam.style.opacity = putih.style.opacity = '0'; document.body.classList.remove('ms-film', 'ms-turun', 'ms-abu'); rig.snap(); rig.orbit(0, g.f.pos.y - 8) },
    start: (_, quick, from) => begin(quick, from || num('dari', 0)), retry: () => begin(true, g.checkpoint), pause(on) { rig.paused = on; if (on) water(0) },
  }
  const bot = (n: string | null) => makePilot(g, HABITS[n ?? 'biasa'] ?? HABITS.biasa)
  // ?misi=4.6&langsung=1&dari=1 : perjalanan pertama (2, 3; 4 = keluar dari lembah). &tunggu=pipit|muat|naik|antar|turun|bongkar|pamit|keluar|putih&lagi=2 : bekukan gambar
  if (q.has('tunggu')) {
    document.body.classList.add('ms-fly'); begin(false, num('dari', 0)); const pilot = bot(q.get('pilot') ?? 'rapi'), ok = () => g.phase === q.get('tunggu') && g.t >= num('lagi', 0) && g.ke >= num('ke', 0); host.win = () => {}; host.fail = () => {}
    for (let i = 0; i < 60 * 400 && !ok(); i++) { rig.time = uniforms.uTime.value += 1 / 60; step(1 / 60, pilot(1 / 60)); if (i % 4 === 0) { if (g.film && g.phase !== 'daratPipit') film(); else rig.chase(0, 0.3) } } rig.draw(cold); draw(); document.body.dataset.ready = JSON.stringify({ phase: g.phase, ke: g.ke, jam: jamTeks(g.jam), s: Math.round(g.s), y: Math.round(g.f.pos.y), tris: rig.renderer.info.render.triangles, calls: rig.renderer.info.render.calls }); return { idle() {}, start() {}, retry() {}, pause() {} }
  }
  const auto = q.has('pilot') ? bot(q.get('pilot')) : null; api.idle()
  rig.run({ speed: num('cepat', 1), step: dt => step(dt, auto && mode === 'main' ? auto(dt) : input), frame: draw, playing: () => mode === 'main', quiet: () => mode === 'latar' || g.phase === 'putih' || g.phase === 'selesai', burn: () => 0.25 + g.f.burn * 0.7,
    state: () => ({ misi: '4.6', mode, phase: g.phase, t: +g.t.toFixed(1), time: +g.time.toFixed(1), ke: g.ke, jam: Math.round(g.jam), s: Math.round(g.s), y: Math.round(g.f.pos.y), geser: Math.round(Math.hypot(g.geser.x, g.geser.z)), gx: Math.round(g.geser.x * Math.cos(g.f.yaw) - g.geser.z * Math.sin(g.f.yaw)), gz: Math.round(g.geser.x * Math.sin(g.f.yaw) + g.geser.z * Math.cos(g.f.yaw)), ulang: g.ulangDarat, telat: g.telat, kena: g.kena, checkpoint: g.checkpoint }) })
  return api
}
