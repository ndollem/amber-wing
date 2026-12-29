// Misi 4.1 Mesin yang Berbisik: uji terbang Alap Damar di atas sungai lava. Aturannya di damar.ts, dunianya di es.ts, gambarnya di pemandangan.ts.
import * as THREE from 'three'
import { level as savedLevel } from '../../difficulty'
import type { Input } from '../../flight'
import { onLang, t } from '../../i18n'
import { ALAP_DAMAR } from '../../pesawat/fase4/alap'
import { titikSayap } from '../../pesawat/fase3/alap2'
import { beep, boom, buzz, flyby, hurtSound, startMusic, water } from '../../sound'
import { $ } from '../../stage'
import { heightAt, smooth } from '../../world'
import type { MissionHost, MissionStage } from '../missions'
import { PipitEngine } from '../pipit'
import { makeRig } from '../rig'
import { markSeen, seen } from '../save'
import { kawan } from '../skuadron'
import { BESAR, HABITS, LEPAS_MAKS, TITIK_MAKS, Uji, makePilot } from './damar'
import { AKHIR, GERBANG, at, islandia } from './es'
import { makeIslandia } from './pemandangan'

const LATIH = '4.1-latihan'
export function load(host: MissionHost): MissionStage | null {
  const { radio, signal } = host, q = new URLSearchParams(location.search), num = (k: string, d: number) => Number(q.get(k) ?? d)
  let mode: 'latar' | 'main' = 'latar', out = 0, gelapT = 0, ajak = 0, dengung = 0, putar = 0, geser = 0
  const run = new Uji(savedLevel()), cold = new PipitEngine()
  // lidah apinya bagian dari model, jadi api bawaan mesin dimatikan
  const rig = makeRig(host, { shape: islandia, bare: () => true, snow: true, skin: { ...ALAP_DAMAR, mesin: [] }, size: BESAR, tight: true, flight: () => run.f, canRoll: () => false })
  if (!rig) return null
  const { scene, uniforms, jet, fx, input, msg, say, camera } = rig, view = makeIslandia(scene, uniforms, fx), mateo = kawan(scene, uniforms, 'mateo'), u = jet.u as typeof jet.u & Record<'uSayap' | 'uDamar' | 'uLiar' | 'uTarik', { value: number }>
  document.body.classList.add('ms-sneak', 'ms-damar'); radio.patient = true
  const nama = $('fire').querySelector('.tb-nama')!

  // --- HUD: kendali, gerbang, radar, meter tarikan, penanda gerbang, dan papan latihan
  const el = (tag: string, cls = '') => { const n = document.createElement(tag); n.className = cls; return n }, tulis = (n: Element, w: string) => { if (n.textContent !== w) n.textContent = w }, v = new THREE.Vector3(), eul = new THREE.Euler(0, 0, 0, 'YXZ')
  const papan = el('div', 'ms-uji'), kJudul = el('b'), kBar = el('i'), kSisa = el('span'), pip = Array.from({ length: LEPAS_MAKS }, () => el('em')), gJudul = el('b'), gIsi = el('small'), radar = el('canvas', 'ms-radar') as HTMLCanvasElement; radar.width = radar.height = 39; kSisa.append(...pip); const sJudul = el('b'); papan.append(kJudul, el('u'), kBar, sJudul, kSisa, gJudul, gIsi, radar)
  const tarik = el('div', 'ms-tarik'), tTeks = el('b'), tBar = el('div'), tZona = el('i'), tJari = el('em'), tPanah = el('span'); tBar.append(tZona, tPanah, tJari); tarik.append(tTeks, tBar)
  const tanda = el('span', 'ms-mark maju ms-gerbang'), tNama = el('span'), tNyala = el('i'); tanda.append(tNama, tNyala)
  const ajar = el('div', 'ms-pandu'), aKe = el('small'), aJudul = el('b'), aIsi = el('span'), lewat = el('button') as HTMLButtonElement; ajar.append(aKe, aJudul, aIsi); lewat.type = 'button'; lewat.className = 'ms-lewatlatih'; lewat.hidden = ajar.hidden = true; lewat.addEventListener('click', () => { if (run.latih) { markSeen(LATIH); run.selesaiLatihan() } }, { signal }); const hitam = el('span', 'ms-black')
  $('ms-world').replaceChildren(tanda, tarik, papan, ajar, hitam); document.body.append(lewat)
  const tulisSemua = () => { nama.textContent = t('m41.damar'); nama.classList.remove('kenal'); tulis(kJudul, t('m41.kendali')); tulis(gJudul, t('m41.gerbang')); tulis(sJudul, t('m41.sisa')); tulis(lewat, t('m35.lewati')); pandu() }
  signal.addEventListener('abort', () => { lewat.remove(); document.body.classList.remove('ms-sneak', 'ms-damar', 'ms-film'); water(0); radio.patient = false; nama.textContent = t('btn.roll') })
  const hud = $('ms-hud'), sisi = () => t(run.tarik && run.tarik.arah > 0 ? 'm41.kanan' : 'm41.kiri')
  function pandu() { const n = run.latih, on = mode === 'main' && n > 0; ajar.hidden = lewat.hidden = !on; if (!on) return; ajar.classList.toggle('beres', run.beres); tulis(aKe, t('m41.l', { n })); const k = n === 1 ? (run.beres ? 'l1ok' : 'l1') : run.beres ? (n === 2 ? 'l2ok' : 'l3ok') : run.tarik ? 'l2' : 'l2a', d = { ke: sisi() }; tulis(aJudul, t(`m41.${k}` as 'm41.l1', d)); tulis(aIsi, t(`m41.${k}s` as 'm41.l1s', d)) }
  onLang(tulisSemua, signal); tulisSemua()

  run.on = {
    latih: n => { pandu(); beep(620, 0.12, 0.05, 780); if (n === 2) say(['4.1-08']) }, beres: () => { pandu(); beep(880, 0.14, 0.05, 1320); buzz(40) }, ulang: () => { gelapT = 1; rig.snap(); geser = 0 },
    siap: () => { markSeen(LATIH); pandu(); rig.snap(); gelapT = 0.6; geser = 0; msg(t('m41.mulai'), true, 4); beep(520, 0.2, 0.05, 1040); buzz([40, 40, 80]) },
    nyala: () => { say(['4.1-07']); flyby(); buzz([30, 30, 90]) },
    lepasBurner: () => { beep(200, 0.4, 0.05, 120); buzz([60, 40, 60]); msg(t('m41.lepasBurner'), false, 1.6) },
    tarik: () => { if (!run.latih) say(['4.1-08']); beep(240, 0.5, 0.05, 150); buzz([50, 30, 50]); pandu(); ajak++ },
    tenang: () => { beep(520, 0.16, 0.05, 1040); buzz(25); if (!run.latih && ajak < 7) msg(t('m41.pulang'), true, 1.3) }, melawan: () => { if (!run.latih) msg(t('m41.jangan', { ke: sisi() }), false, 1.8) },
    gerbang: (ok, i, telat) => { beep(ok ? 990 : 400, 0.09, 0.045, ok ? 1480 : 300); buzz(ok ? 18 : [30, 30, 30]); if (!ok) msg(t(telat ? 'm41.padam' : run.damar < 0.56 ? 'm41.tanpa' : 'm41.meleset'), false, 1.5); if (GERBANG[i].babak === 2) say(['4.1-09']) },
    lepas: n => { hurtSound(); boom('air', [run.f.pos.x, run.f.pos.y, run.f.pos.z]); rig.shake = 1; buzz([140, 50, 200]); msg(t('m41.lepas', { n, of: LEPAS_MAKS }), false, 2) }, pulih: () => { beep(440, 0.2, 0.05, 880) },
    bentur: () => { hurtSound(); fx.scrape(run.f.pos, v.set(-Math.sign(run.lat) * Math.cos(run.road), 0, Math.sign(run.lat) * Math.sin(run.road)), run.f.vel, 12); rig.shake = Math.max(rig.shake, 0.7); buzz([60, 30, 40]) }, uap: () => { boom('water', [run.f.pos.x, run.f.pos.y, run.f.pos.z]); rig.shake = 0.8; buzz([60, 30, 60]); msg(t('m41.uap'), false, 1.4) },
    titik: n => { if (n >= TITIK_MAKS) say(['4.1-10']) }, babak: n => { msg(t(`m41.b${n}` as 'm41.b2'), true, 3); beep(700, 0.2, 0.04, 1050) },
    gagal: () => { radio.clear(); msg('', false, 0); beep(262, 1.6, 0.05, 131); out = -2.2 }, out: () => { host.scene.warm('4.1-tutup', true); out = 0.01; hud.classList.remove('on'); beep(880, 0.2, 0.05, 1760); buzz([40, 40, 80]) },
  }

  /** nyala, urat, dan sayap mengikuti keadaan mesinnya */
  function mesin(dt: number) {
    const k = 1 - Math.exp(-5 * dt); u.uDamar.value = run.damar; u.uLiar.value += (Math.max(run.liar * run.damar, run.phase === 'lepas' ? 1 : 0) - u.uLiar.value) * k; u.uTarik.value += (run.dorong - u.uTarik.value) * k; const a = smooth(126, 196, run.f.speed); u.uSayap.value = a; const e = titikSayap(ALAP_DAMAR.ujung!, a); for (let i = 0; i < 3; i++) jet.tip[i] = e[i]
    geser += (run.dorong - geser) * k; jet.group.rotation.z -= geser * (0.3 + 0.1 * Math.sin(rig!.time * 9)); if (run.phase === 'lepas') { putar += dt * 7.5; jet.group.rotation.z += putar } else if (putar) { putar = putar % 6.283; putar = Math.max(0, putar - dt * 6); jet.group.rotation.z += putar }
  }
  /** Mateo menemani dari sisi yang aman, dan selalu tertinggal saat damarnya menyala */
  let sm = 0; function teman(dt: number) { const mau = run.s + 190 - 70 * run.damar; if (Math.abs(sm - mau) > 1500 || !dt) sm = mau; sm += (mau - sm) * (1 - Math.exp(-0.9 * dt)) + run.f.speed * dt; const s = Math.max(sm, run.s - 260), a = at(s, 58), y = Math.max(58 + 5 * Math.sin(rig!.time * 0.8), heightAt(a.x, a.z) + 40), g = mateo.group; g.visible = mode === 'main' && run.phase !== 'gagal'; g.position.set(a.x, y, a.z); g.rotation.copy(eul.set(0, a.yaw, 0.08 * Math.sin(rig!.time * 0.9))); mateo.trail.visible = false; mateo.trailStep(dt); mateo.u.uBurn.value = 0.6 }
  const c2 = radar.getContext('2d')!, letakTitik = Array.from({ length: TITIK_MAKS }, (_, i) => ({ a: i * 2.399 + 0.6, r: 14.5 + (i % 3) }))
  function gambarRadar() { const T = rig!.time; c2.clearRect(0, 0, 39, 39); c2.fillStyle = '#14203a'; for (let y = 0; y < 39; y++) for (let x = 0; x < 39; x++) { const d = Math.hypot(x - 19, y - 19); if (d < 18.6) { c2.fillStyle = d > 17.4 ? '#5fb0a8' : Math.abs(d - 9) < 0.5 ? '#24425a' : '#14203a'; c2.fillRect(x, y, 1, 1) } } const w = (T * 1.6) % 6.283; c2.fillStyle = '#2f6a72'; for (let k = 2; k < 17; k++) c2.fillRect(Math.round(19 + Math.cos(w) * k), Math.round(19 + Math.sin(w) * k), 1, 1); c2.fillStyle = '#f3e8da'; c2.fillRect(19, 17, 1, 4); c2.fillRect(17, 19, 5, 1); c2.fillStyle = '#ffb03a'; for (let i = 0; i < run.titik; i++) { const q = letakTitik[i], a = q.a + 0.05 * Math.sin(T * 0.3 + i); c2.fillRect(Math.round(18.5 + Math.cos(a) * q.r), Math.round(18.5 + Math.sin(a) * q.r), 2, 2) } }

  function step(dt: number, inp: Input) {
    const { f } = run; if (mode === 'latar') { rig!.orbit(dt, f.pos.y - 6); rig!.pose(dt); u.uDamar.value = u.uLiar.value = u.uTarik.value = 0; jet.trail.visible = false; view.step(run, dt); teman(dt); fx.step(dt); return }
    run.step(dt, inp); rig!.pose(dt); mesin(dt); jet.trail.visible = run.damar > 0.5; rig!.tick(dt); view.step(run, dt); teman(dt); water(0.05 + 0.1 * run.damar)
    if (run.latih) pandu(); if ((dengung -= dt) < 0 && run.damar > 0.4) { dengung = 0.34 - 0.14 * run.liar; beep(74 + 26 * run.liar + 6 * Math.random(), 0.3, 0.018, 70 + 40 * run.liar) }
    if (run.goyah > 0.35) rig!.shake = Math.max(rig!.shake, 0.32 * run.goyah); gelapT = Math.max(0, gelapT - dt / 0.7)
    if (out < 0 && (out += dt) >= 0) { out = 0; hud.classList.remove('on'); host.fail(0, run.kurang ? 'm41.kurang' : 'm41.hilang', run.checkpoint ? (`m41.a${run.checkpoint}` as 'm41.a1') : undefined) }
    else if (out > 0 && ((out += dt) > 7 || (out > 1.8 && !radio.busy))) { out = 0; host.win({ time: run.time, stars: [true, !run.pernahLepas, run.setia] }) }
  }
  function draw() {
    const on = mode === 'main', live = on && (run.phase === 'uji' || run.phase === 'latihan' || run.phase === 'lepas'), { f } = run, { pin } = rig!
    if (on) { rig!.chase(0.25 * run.damar + 0.5 * run.liar * run.damar); camera.fov += 13 * run.damar; camera.rotateZ(-geser * 0.06); rig!.lens(); rig!.reticle(live && run.phase !== 'lepas') }
    document.body.classList.toggle('ms-film', on && run.phase === 'selesai'); papan.hidden = !live; if (!live) ajar.hidden = lewat.hidden = true
    kBar.style.setProperty('--k', `${Math.round(100 - Math.min(1, run.goyah) * 100)}%`); kBar.classList.toggle('hot', run.goyah > 0.5); pip.forEach((n, i) => n.classList.toggle('on', i < LEPAS_MAKS - run.lepas)); const h = run.hitung(); tulis(gIsi, run.latih ? '-' : t('m41.hitung', { n: h.baca, perlu: h.perlu })); gIsi.classList.toggle('cukup', !run.latih && h.baca >= h.perlu); if (live) gambarRadar()
    const p = run.tarik, tampil = live && !!p && !p.selesai; tarik.hidden = !tampil; if (tampil) { const [a, b] = run.zona, d = p!.arah; tulis(tTeks, t('m41.condong', { ke: sisi() })); tarik.style.setProperty('--a', `${50 + (d > 0 ? a : -b) * 50}%`); tarik.style.setProperty('--w', `${(b - a) * 50}%`); tarik.style.setProperty('--isi', `${Math.round(p!.bujuk * 100)}%`); tJari.style.left = `${50 + run.stick * 50}%`; tulis(tPanah, d > 0 ? '▶' : '◀'); tPanah.style.left = d > 0 ? '96%' : '4%'; const x = run.stick * d; tarik.className = `ms-tarik ${x >= a && x <= b ? 'pas' : x < -0.2 ? 'lawan' : ''}` }
    const g = GERBANG[run.berikut]; tanda.hidden = !live || !g || run.latih > 0 || g.s - run.s > 1900; if (!tanda.hidden) { const a = at(g!.s, g!.lat); tulis(tNama, run.nyala > 0 ? `${Math.max(0, Math.round((g!.s - run.s) / 10) * 10)} m` : t('m41.mati')); tanda.classList.toggle('mati', run.nyala <= 0); tNyala.style.setProperty('--k', `${Math.round((run.nyala / Math.max(0.1, run.penuh)) * 100)}%`); pin(tanda, v.set(a.x, 50, a.z), true, [190, 150]) }
    hitam.style.opacity = gelapT.toFixed(2); rig!.draw(cold); if (live && run.latih === 1 && !run.beres) $('fire').className = 'now'; void f
  }
  function begin(quick: boolean, from = 0, latihan = false) {
    mode = 'main'; rig!.paused = false; out = gelapT = putar = geser = 0; run.reset(savedLevel(), from, latihan); input.top = false; input.used = false; jet.group.visible = true; if (!quick) ajak = 0; pandu()
    rig!.snap(); rig!.clear(); if (!quick) rig!.forget(); hud.classList.add('on'); startMusic(); buzz(20); if (!latihan) msg(t(from ? (`m41.b${from + 1}` as 'm41.b2') : 'm41.mulai'), true, 4)
  }
  const api: MissionStage = {
    idle() { mode = 'latar'; water(0); rig.paused = false; hud.classList.remove('on'); rig.clear(); run.reset(savedLevel()); out = 0; pandu(); papan.hidden = tarik.hidden = tanda.hidden = true; hitam.style.opacity = '0'; jet.group.visible = true; rig.snap(); rig.orbit(0, run.f.pos.y - 6) },
    start: (_, quick, from) => begin(quick, num('dari', 0), from === -1 || q.has('latihan') || (!quick && !q.has('langsung') && !seen(LATIH))), retry: () => begin(true, run.checkpoint), pause(on) { rig.paused = on; if (!on) run.maaf(); lewat.hidden = on || !run.latih; if (on) water(0) },
  }
  const bot = (name: string | null) => makePilot(run, HABITS[name ?? 'biasa'] ?? HABITS.biasa)
  let auto: ReturnType<typeof bot> | null = null
  // ?misi=4.1&langsung=1&dari=2 : mulai dari babak 3 (0..3). &jarak=9000 : bekukan gambar di sana. &tarikan=0.4 : detik sesudah tarikan berikutnya mulai. &latih=2 (&detik=1). &lagi=0.5 : sekian detik sesudahnya
  if (['jarak', 'tarikan', 'latih', 'hilang', 'akhir'].some(k => q.has(k))) {
    document.body.classList.add('ms-fly'); begin(false, num('dari', 0), q.has('latih')); const pilot = bot(q.get('pilot') ?? 'rapi'); host.fail = () => {}; host.win = () => {}; const maju = () => { rig.time = uniforms.uTime.value += 1 / 60; step(1 / 60, pilot(1 / 60)) }; let sejak = -1
    for (let i = 0; i < 60 * 300; i++) { maju(); if (i % 4 === 0) rig.chase(); const kena = q.has('latih') ? run.latih === num('latih', 1) && run.latihT > num('detik', 1) && run.beres === (num('beres', 0) > 0) : q.has('tarikan') ? !!run.tarik && !run.tarik.selesai && run.tarik.t > num('tarikan', 0.4) && run.s > num('sesudah', 0) : q.has('hilang') ? run.phase === 'lepas' : q.has('akhir') ? run.phase === 'selesai' && run.t > num('akhir', 1) : run.s >= num('jarak', 0); if (sejak < 0 && kena) sejak = 0; if (sejak >= 0 && (sejak += 1 / 60) >= num('lagi', 0)) break }
    addEventListener('uji-maju', () => { for (let i = 0; i < 3; i++) maju(); draw() }); draw(); if (q.has('lihat')) { const [s, l, y, s2, l2, y2] = q.get('lihat')!.split(',').map(Number), a = at(run.s + s, l), b = at(run.s + s2, l2); camera.position.set(a.x, y, a.z); camera.lookAt(b.x, y2, b.z); camera.fov = 50; rig.lens(); rig.draw(cold) }
    document.body.dataset.ready = JSON.stringify({ phase: run.phase, s: Math.round(run.s), lat: Math.round(run.lat), y: Math.round(run.f.pos.y), liar: +run.liar.toFixed(2), goyah: +run.goyah.toFixed(2), titik: run.titik, tris: rig.renderer.info.render.triangles, calls: rig.renderer.info.render.calls }); return { idle() {}, start() {}, retry() {}, pause() {} }
  }
  auto = q.has('pilot') ? bot(q.get('pilot')) : null; api.idle()
  rig.run({
    speed: num('cepat', 1), step: dt => step(dt, auto && mode === 'main' ? auto(dt) : input), frame: draw, playing: () => mode === 'main', quiet: () => mode === 'latar' || run.phase === 'selesai', burn: () => run.damar * (0.8 + 0.2 * run.liar),
    state: () => ({ misi: '4.1', mode, phase: run.phase, latih: run.latih, beres: run.beres, time: +run.time.toFixed(1), s: Math.round(run.s), lat: Math.round(run.lat), y: Math.round(run.f.pos.y), damar: +run.damar.toFixed(2), liar: +run.liar.toFixed(2), tarik: run.tarik && !run.tarik.selesai ? run.tarik.arah : 0, bujuk: +(run.tarik?.bujuk ?? 0).toFixed(2), goyah: +run.goyah.toFixed(2), lepas: run.lepas, berikut: run.berikut, baca: run.dibaca.filter(Boolean).length, titik: run.titik, setia: run.setia, checkpoint: run.checkpoint, speed: Math.round(run.f.speed), babak: run.babak }),
  })
  void AKHIR; return api
}
