// Misi 5.1 Di Bawah Es: turun pelan ke retakan sambil memasang suar, mengangkat inti tua, lalu keluar melawan waktu. Aturannya di es.ts, dunianya di retakan.ts, gambarnya di pemandangan.ts.
import { searah } from '../searah'
import * as THREE from 'three'
import { level as savedLevel } from '../../difficulty'
import type { Input } from '../../flight'
import { t, type Key } from '../../i18n'
import { gerakCamar } from '../../pesawat/fase3/camar'
import { CAMAR_KUTUB } from '../../pesawat/fase5/antartika'
import { beep, boom, buzz, flareSound, flyby, hurtSound, startMusic, water } from '../../sound'
import { $ } from '../../stage'
import { smooth } from '../../world'
import { beku, makeAlat } from '../fase5/alat'
import { inMirror, makeMirror } from '../mirror'
import type { MissionHost, MissionStage } from '../missions'
import { PipitEngine } from '../pipit'
import { makeRig } from '../rig'
import { markSeen, seen } from '../save'
import { kawan, type Kawan } from '../skuadron'
import { BESAR, Es, HABITS, LAMA_HEWAN, NYAWA, makePilot, type Jenis } from './es'
import { MEDAN, makeEs } from './pemandangan'
import { LONG, MULUT, RUANG, SUAR, at, half, lantai, retakan } from './retakan'

const LATIH = '5.1-latihan', TEAM: Kawan[] = ['zainab', 'cole', 'hana'], AKHIR = 3.4, PESAN: Record<Jenis, Key> = { batu: 'm51.mBatu', pilar: 'm51.mPilar', jembatan: 'm51.mJembatan', longsor: 'm51.mLongsor' }
export function load(host: MissionHost): MissionStage | null {
  const { radio, signal } = host, q = new URLSearchParams(location.search), num = (k: string, d: number) => Number(q.get(k) ?? d)
  let mode: 'latar' | 'main' = 'latar', out = 0, bank = false, brake = false, gemuruh = 0, gelapT = 0, tambahT = 0, tambahN = 0, auto: ReturnType<typeof makePilot> | null = null, kedip = 0
  const run = new Es(savedLevel()), dingin = new PipitEngine()
  const rig = makeRig(host, { shape: retakan, bare: () => true, skin: CAMAR_KUTUB, size: BESAR, theme: 'petang', tight: true, pantul: 0.42, medan: MEDAN, flight: () => run.f, canRoll: () => mode === 'main' && run.flying && run.phase !== 'angkat' && run.tilt < 0.3, flare: () => suar() })
  if (!rig) return null
  const { scene, uniforms, jet, fx, input, msg, say, camera } = rig, view = makeEs(scene, uniforms, fx), team = TEAM.map(k => ({ j: kawan(scene, uniforms, k), lat: 0 })), camar = gerakCamar(jet.group), alat = makeAlat(host, 'ms-es'), cermin = makeMirror(scene, uniforms, [scene.children[0]]); camar.set(0.4, 1); const cakar = jet.group.userData.gerak as Record<'uCakar' | 'uInti' | 'uTua', { value: number }>; inMirror(jet.group); void cermin
  const p = new THREE.Vector3(), v = new THREE.Vector3(), eul = new THREE.Euler(0, 0, 0, 'YXZ'), hud = $('ms-hud'), tanda = alat.penanda(8)
  for (const k of ['b-suar', 'b-rem', 'b-miring']) alat.kelas(k, true); alat.namai('flare', 'btn.flare', 'btn.suar')
  alat.tahan('bank', 'KeyA', on => { bank = on }); alat.tahan('brake', 'KeyS', on => { if (on && !brake) beep(240, 0.12, 0.025, 170); brake = on })
  alat.padaLewatiLatihan = () => { if (run.latih) run.selesaiLatihan() }; alat.padaLewati = () => { if (run.phase === 'hewan') run.t = LAMA_HEWAN; else if (run.phase === 'selesai' && out > 0) out = AKHIR }
  function suar() { if (mode !== 'main' || rig!.paused || run.phase !== 'turun') return; if (!run.pasang()) beep(220, 0.1, 0.04) }
  const ajar = (beres = false) => alat.ajar(run.latih ? { n: run.latih, dari: 3, judul: `m51.l${run.latih}` as Key, isi: `m51.l${run.latih}s` as Key, beres } : null)
  const salju = (n: number) => { for (let i = 0; i < n; i++) fx.snow(run.f.pos.x, run.f.pos.y, run.f.pos.z, 0, 0, 9) }
  run.on = {
    bongkah: () => { beep(988, 0.12, 0.05, 700); if (!seen('5.1-bongkah')) { markSeen('5.1-bongkah'); msg(t('m51.bongkah'), false, 2) } }, pecah: (_u, _w, kena) => { boom('land', [run.f.pos.x, run.f.pos.y, run.f.pos.z]); salju(12); gemuruh = Math.max(gemuruh, 0.5); rig.shake = Math.max(rig.shake, kena ? 0.9 : 0.35); if (kena) { hurtSound(); buzz([90, 40, 120]); msg(t('m51.terdorong'), false, 1.4) } },
    lelah: () => { beep(330, 0.25, 0.05, 196); msg(t('m51.lelah'), false, 1.4) },
    bump: () => { hurtSound(); fx.scrape(run.f.pos, v.set(-Math.sign(run.lat) * Math.cos(run.road), 0, Math.sign(run.lat) * Math.sin(run.road)), run.f.vel, 10); salju(6); rig.shake = Math.max(rig.shake, 0.7); buzz([60, 30, 40]) },
    crash: n => { hurtSound(); fx.kill(run.f.pos); salju(14); rig.shake = 1; buzz([120, 50, 200]); msg('', false, 0); if (n >= NYAWA) { radio.clear(); out = -2 } },
    lanjut: () => { gelapT = 1; rig.snap(); msg(t('m36.lagi', { n: NYAWA - run.jatuh }), false, 2.4) },
    latih: n => { ajar(); if (n) beep(620, 0.12, 0.05, 780); else { markSeen(LATIH); alat.ajar(null) } }, beres: () => { ajar(true); beep(880, 0.14, 0.05, 1320); buzz(40) },
    suar: () => { flareSound(); beep(740, 0.18, 0.05, 1180); buzz(30); if (!run.latih) msg(t('m51.terpasang'), true, 1.4) }, lewat: () => { if (!rig.talking) msg(t('m51.lewat'), false, 1.6) },
    tambah: (_, d) => { tambahT = 1.6; tambahN = Math.round(d); beep(988, 0.12, 0.05, 1480); buzz(25) }, atas: () => { msg(t('m51.atas'), false, 2.2); beep(170, 0.7, 0.05, 90) },
    hutan: () => say(['5.1-05']), hewan: () => { alat.ajar(null); msg('', false, 0); hud.classList.remove('on') },
    angkat: () => { hud.classList.add('on'); rig.snap(); msg(t('m51.ruang'), true, 5); run.tungguKata = radio.busy ? 7 : 0; host.part(1) },
    terangkat: () => { gemuruh = 1; rig.shake = 1; buzz([180, 60, 260]); beep(98, 1.6, 0.07, 46); boom('land', [run.f.pos.x, run.f.pos.y - 40, run.f.pos.z]); say(['5.1-10'], true); view.tembakan(run.runtuh[0] ?? { s: RUANG.s } as never) },
    keluar: () => { host.part(2); host.scene.warm('5.1-tutup'); msg(t('m51.keluar'), false, 3); beep(392, 0.3, 0.05, 784) },
    runtuh: r => { gemuruh = Math.max(gemuruh, 0.8); view.retak(r); const a = at(r.s); boom('land', [a.x, 180, a.z]); buzz([60, 30, 110]); rig.shake = Math.max(rig.shake, 0.45); const kiri = r.aman(run.lat).lat < run.lat; msg(t(r.j === 'pilar' ? 'm51.pilar' : r.j === 'jembatan' ? 'm51.jembatan' : r.j === 'batu' ? (kiri ? 'm51.batuL' : 'm51.batuR') : kiri ? 'm51.longsorL' : 'm51.longsorR'), false, 2.8) },
    hantam: r => { view.tembakan(r); const a = at(r.s); boom('land', [a.x, 40, a.z]); rig.shake = Math.max(rig.shake, 0.6); gemuruh = Math.max(gemuruh, 0.8) },
    mulut: () => { msg(t('m51.mulut'), false, 4); beep(880, 0.12, 0.05); boom('land', [at(MULUT.s).x, 260, at(MULUT.s).z]) }, tembus: ok => { flyby(); beep(ok ? 880 : 520, 0.2, 0.05, ok ? 1760 : 700); buzz(40); rig.shake = 0.6 },
    habis: () => { radio.clear(); msg('', false, 0); boom('land', [run.f.pos.x, run.f.pos.y, run.f.pos.z]); beep(262, 1.6, 0.05, 90); rig.shake = 1; buzz([200, 60, 300]); out = -2.2 },
    selesai: () => { host.scene.warm('5.1-tutup', true); out = 0.01; hud.classList.remove('on'); boom('land', [at(MULUT.s).x, 280, at(MULUT.s).z]) },
  }
  /** tiga jet kawan mendahului, turun maupun keluar. Di ruang inti mereka berputar di atas */
  function regu(dt: number) {
    const T = rig!.time, ruang = run.phase === 'hewan' || run.phase === 'angkat' || run.phase === 'balik'
    team.forEach((k, i) => { const g = k.j.group; k.j.trail.visible = false; g.visible = run.phase !== 'selesai' || i < 3; k.j.u.uBurn.value = run.arah < 0 ? 0.8 : 0.3
      if (ruang) { const a = T * 0.35 + i * 2.1; g.position.set(RUANG.x + Math.cos(a) * 170, 128 + i * 14, RUANG.z + Math.sin(a) * 170); g.rotation.copy(eul.set(0, Math.PI - a, -0.45)); searah(g, dt, true); return }
      const s = run.s + run.arah * (150 + i * 62 + 14 * Math.sin(T * 0.4 + i)), a = at(s, k.lat), b = at(s + run.arah * 60), aman = run.runtuh.find(r => r.t > 0 && Math.abs(r.s - s) < 130)?.aman(0), arah = run.arah < 0 ? Math.PI : 0; g.visible = s > -250 && s < RUANG.s - 60
      k.lat += (((aman?.lat ?? 0) * run.arah + (i % 2 ? 15 : -15)) * (Math.abs(s - MULUT.s) < 120 ? 0 : 1) - k.lat) * (1 - Math.exp(-2 * dt)); const belok = Math.atan2(Math.sin(b.yaw - a.yaw), Math.cos(b.yaw - a.yaw)) * run.arah, y = lantai(s) + (aman ? aman.y + 8 : 66 + i * 5)
      g.position.set(a.x, g.position.y + (y - g.position.y) * (Math.abs(y - g.position.y) > 200 ? 1 : 1 - Math.exp(-3 * dt)), a.z); g.rotation.copy(eul.set(0, a.yaw + arah, Math.abs(s - MULUT.s) < 120 && run.arah < 0 ? 1.4 : THREE.MathUtils.clamp(belok * 3.2, -0.8, 0.8))); searah(g, dt) })
  }
  function step(dt: number, inp: Input) {
    const T = rig!.time, { f } = run
    if (mode === 'latar') { rig!.orbit(dt, f.pos.y - 8); rig!.pose(dt); jet.trail.visible = false; camar.ikuti(0.35, 1, dt); view.step(run, dt, T); regu(dt); uniforms.uClear.value = 1; fx.step(dt); return }
    if (!auto && !q.has('sim')) { run.hold = bank; run.brake = brake }
    run.step(dt, inp); rig!.pose(dt); jet.group.visible = run.phase !== 'jatuh' || run.t < 1; if (run.tilt > 0.01) jet.group.rotation.z += run.tilt * 1.4; jet.trail.visible = false; rig!.tick(dt); view.step(run, dt, T); regu(dt)
    if (run.phase === 'selesai' && run.t < 1.6) for (let i = 0; i < 4; i++) { const a = at(MULUT.s - 40 - Math.random() * 60, (Math.random() - 0.5) * 220); fx.snow(a.x, 230 + Math.random() * 130, a.z, (Math.random() - 0.5) * 60, (Math.random() - 0.5) * 60, 26) }
    camar.ikuti(run.phase === 'angkat' ? 1 : run.phase === 'balik' ? 1 - smooth(0.4, 2.2, run.t) : 0.4 * run.slow, 1, dt)
    const bawa = run.arah < 0 || (run.phase === 'balik' && run.t > 1.3); cakar.uInti.value = bawa ? 1 : 0; cakar.uTua.value = bawa ? 1 : 0; cakar.uCakar.value += ((bawa ? 1 : 0) - cakar.uCakar.value) * Math.min(1, dt * 7)
    if (run.phase === 'hewan' && run.t > 4.2) say(['5.1-06', '5.1-07', '5.1-08', '5.1-09']); if (run.phase === 'angkat') { if (!radio.busy) run.tungguKata = 0; if (run.dalam && run.tahan > 0.05 && run.tahan < 0.12) msg('', true, 0) }
    if (run.phase === 'hewan') { const buka = smooth(2.1, 2.7, run.t) * (1 - smooth(4.2, 5.1, run.t)); view.mata.value = buka; if (buka > 0.5 && kedip === 0) { kedip = 1; beep(1240, 0.5, 0.012, 1180) } } else { view.mata.value = 0; kedip = 0 }
    // makin dalam makin gelap dan makin sunyi
    const terang = run.phase === 'hewan' ? 0.85 : 0.34 + 0.66 * smooth(1500, 120, run.s); uniforms.uClear.value += (terang - uniforms.uClear.value) * Math.min(1, dt * 2)
    if (run.phase === 'keluar') { gemuruh = Math.max(gemuruh, run.bahaya ? 0.55 : 0.28); if (Math.random() < 0.3) { const a = at(run.s - 60 - Math.random() * 380, (Math.random() - 0.5) * 2 * half(run.s)); fx.snow(a.x, lantai(run.s) + 170, a.z, 0, 0, 10) } if (run.jam < 10 && Math.ceil(run.jam) !== Math.ceil(run.jam + dt)) beep(run.jam < 5 ? 1180 : 880, 0.09, 0.05) }
    gemuruh = Math.max(0, gemuruh - dt * 0.35); water(run.phase === 'turun' ? 0.05 * smooth(2500, 0, run.s) : gemuruh * 0.5); if (run.phase === 'keluar') rig!.shake = Math.max(rig!.shake, 0.12 + gemuruh * 0.12)
    gelapT = Math.max(0, gelapT - dt / 0.7); tambahT = Math.max(0, tambahT - dt)
    if (out < 0 && (out += dt) >= 0) { out = 0; radio.clear(); hud.classList.remove('on'); host.fail(0, run.phase === 'habis' ? (run.telat > 1 ? 'm51.habis2' : 'm51.habis') : 'm36.tiga', run.checkpoint ? (`m51.a${run.checkpoint}` as Key) : undefined) }
    else if (out > 0 && (out += dt) > AKHIR) { out = 0; host.win({ time: run.time, stars: [true, run.sisaJujur > 15, run.suar.every(Boolean) && run.jatuhSemua === 0] }) }
  }
  function kameraHewan() { const g = view.hewan, k = smooth(0, LAMA_HEWAN, run.t), a = g.rotation.y; v.set(-13 - 6 * k, 13 - 4 * k, -36 + 13 * k).applyAxisAngle(p.set(0, 1, 0), a).add(g.position); camera.position.copy(v); p.set(-4.5, 4.5, -1).applyAxisAngle(v.set(0, 1, 0), a).add(g.position); camera.lookAt(p); camera.fov = 40; rig!.lens(); rig!.reticle(false) }
  function draw() {
    const on = mode === 'main', live = on && run.flying, { f } = run, film = on && (run.phase === 'hewan' || run.phase === 'selesai')
    if (on && run.phase === 'hewan') kameraHewan()
    else if (on && run.phase === 'selesai') { const m = at(-150, 46), k = run.t; camera.position.set(m.x, lantai(0) + 40 + k * 5, m.z); camera.lookAt(p.copy(f.pos).lerp(v.set(at(MULUT.s).x, 290, at(MULUT.s).z), 0.5)); camera.fov = 40; const s = 2.2 * Math.max(0, 1.4 - k); camera.position.x += Math.sin(rig!.time * 61) * s; camera.position.y += Math.sin(rig!.time * 73) * s; rig!.lens(); rig!.reticle(false) }
    else if (on && run.phase === 'angkat') { const s = Math.sin(f.yaw), c = Math.cos(f.yaw), g = at(RUANG.s); camera.position.set(g.x + s * 66 + c * run.u * 0.3, f.pos.y + 58, g.z + c * 66 - s * run.u * 0.3); camera.lookAt(g.x, 24, g.z); camera.fov = 56; rig!.lens(); rig!.reticle(false) }
    else if (on) { rig!.chase(gemuruh * 0.25, run.phase === 'turun' && run.s < 1500 ? 0.4 : 0); rig!.reticle(live && run.phase !== 'balik') }
    alat.kelas('ms-film', film); alat.lewati.hidden = !film; alat.hati(run.hp, run.tune.hp); alat.kelas('f5-angkat', on && (run.phase === 'angkat' || run.phase === 'balik')); alat.kelas('f5-keluar', on && run.phase === 'keluar')
    const n = run.suar.filter(Boolean).length; if (!live || run.phase === 'balik') alat.tugas(null); else if (run.phase === 'turun') alat.tugas(t('m51.tTurun'), (run.s - 60) / (RUANG.s - 210), '', t('m51.suar', { n, of: SUAR.length })); else if (run.phase === 'angkat') alat.tugas(t(run.tahan >= 0.9 ? 'm51.kunci' : 'm51.tAngkat'), run.tahan, `${Math.round(run.tahan * 100)}%`, '', !run.dalam); else alat.tugas(t('m51.tKeluar'), undefined, '', t('m51.jarak', { n: Math.max(0, Math.round((run.s - MULUT.s) / 10) * 10) }))
    alat.jam.hidden = !(live && run.phase === 'keluar'); if (!alat.jam.hidden) { alat.jam.textContent = run.jam.toFixed(1); alat.jam.classList.toggle('low', run.jam < 10); alat.jam.dataset.tambah = tambahT > 0 ? t('m51.tambah', { n: tambahN }) : '' }
    tanda.mulai(); if (live) {
      const s = run.suarDepan; if (s && s.d < 900) { p.copy(view.suar[s.i].pos); p.y += 12; tanda.pasang(rig!, run.bisaSuar ? 'ms-mark maju' : 'ms-mark', p, run.bisaSuar ? t('m51.pasang') : `${Math.max(0, Math.round(s.d / 10) * 10)} m`) }
      if (run.phase === 'angkat' && !run.dalam) { const g = at(RUANG.s); tanda.pasang(rig!, 'ms-mark maju', p.set(g.x, 46, g.z), '') }
      const r = run.arah < 0 ? run.bahaya : null; if (r && run.phase === 'keluar') { const aman = r.aman(run.lat), y = lantai(r.s); if (r.j === 'batu') r.lat.forEach(l => { const a = at(r.s, -l); tanda.pasang(rig!, 'ms-big hot', p.set(a.x, y + 60 + 60 * (1 - r.turun), a.z), t(PESAN.batu), false) }); else { const a = r.j === 'longsor' ? at(r.s, -r.sisi * (half(r.s) - 24)) : at(r.s); tanda.pasang(rig!, 'ms-big hot', p.set(a.x, y + (r.j === 'pilar' ? 58 : r.j === 'jembatan' ? 78 : 70), a.z), t(PESAN[r.j]), false) } if (run.level !== 'ace' && (r.j === 'batu' || r.j === 'longsor')) { const a = at(r.s, -aman.lat); tanda.pasang(rig!, 'ms-mark maju', p.set(a.x, y + 58, a.z), t('m51.mAman'), false) } }
      if (run.celah < 700 && run.celah > -20 && !r) { const a = at(MULUT.s); tanda.pasang(rig!, 'ms-mark maju', p.set(a.x, lantai(MULUT.s) + 60, a.z), t('m51.mMulut'), false) }
    } tanda.selesai()
    $('bank').className = `ngarai${run.hold ? ' on' : live && (run.celah < 340 || run.latih === 2) ? ' now' : ''}`; $('brake').className = `ngarai${run.brake ? ' on' : ''}`; $('flare').className = !live || run.phase !== 'turun' ? 'wait' : run.bisaSuar ? 'now' : 'wait'
    alat.hitam.style.opacity = (run.phase === 'jatuh' && run.jatuh < NYAWA ? smooth(1.2, 1.7, run.t) : run.phase === 'habis' ? smooth(1.2, 2.1, run.t) : run.phase === 'hewan' ? 1 - smooth(0, 0.5, run.t) : gelapT).toFixed(2); alat.debu.style.opacity = run.phase === 'habis' ? smooth(0, 1, run.t).toFixed(2) : run.phase === 'selesai' ? (0.8 * (1 - smooth(0, 1.4, run.t))).toFixed(2) : '0'
    rig!.draw(dingin)
  }
  function begin(quick: boolean, from = 0) {
    const latih = from === -1 || (!quick && from === 0 && !seen(LATIH) && !q.has('pilot')); mode = 'main'; rig!.paused = false; out = gemuruh = gelapT = tambahT = 0; bank = brake = false; run.reset(savedLevel(), Math.max(0, from)); input.used = false; jet.group.visible = true; alat.ajar(null)
    rig!.snap(); rig!.clear(); if (!quick) rig!.forget(); hud.classList.add('on'); startMusic(); buzz(20); if (latih) run.mulaiLatihan()
  }
  const api: MissionStage = {
    idle() { mode = 'latar'; water(0); rig.paused = false; hud.classList.remove('on'); alat.ajar(null); alat.lewati.hidden = true; rig.clear(); run.reset(savedLevel()); out = 0; jet.group.visible = true; rig.snap(); rig.orbit(0, run.f.pos.y - 8) },
    start: (_, quick, from) => begin(quick, from || num('dari', 0)), retry: () => begin(true, run.checkpoint), pause(on) { rig.paused = on; if (on) { water(0); bank = brake = false } },
  }
  const bot = (n: string | null) => makePilot(run, HABITS[n ?? 'biasa'] ?? HABITS.biasa)
  const info = () => ({ misi: '5.1', mode, phase: run.phase, time: +run.time.toFixed(1), s: Math.round(run.s), out: Math.round(run.out), lat: Math.round(run.lat), y: Math.round(run.rel), hp: run.hp, jatuh: run.jatuh, jam: +run.jam.toFixed(1), suar: run.suar.filter(Boolean).length, tilt: +run.tilt.toFixed(2), slow: +run.slow.toFixed(2), tahan: +run.tahan.toFixed(2), u: Math.round(run.u), w: Math.round(run.w), latih: run.latih, checkpoint: run.checkpoint, yaw: +run.f.yaw.toFixed(2), telat: run.telat })
  // &turun=3500 : bekukan waktu turun di jarak itu. &hewan=3 : detik adegan hewan. &angkat=2. &keluar=1500 : sesudah menempuh jarak itu keluar. &runtuh=pilar&rt=1.5 : detik sesudah runtuhan itu mulai. &akhir=1
  if (['turun', 'hewan', 'angkat', 'keluar', 'runtuh', 'akhir', 'latih'].some(k => q.has(k))) {
    document.body.classList.add('ms-fly'); begin(true, q.has('latih') ? -1 : q.has('runtuh') || q.has('keluar') || q.has('akhir') ? 2 : 0); if (run.checkpoint === 2) run.suar = SUAR.map(() => true); auto = bot(q.get('pilot') ?? 'rapi'); const pilot = auto; host.fail = () => {}; host.win = () => {}
    return beku(rig, q, { maju: dt => { step(dt, pilot(dt)); if (run.flying && run.phase !== 'angkat') rig.chase() }, draw, info, ambil: () => q.has('turun') ? run.s >= num('turun', 0) : q.has('hewan') ? run.phase === 'hewan' && run.t >= num('hewan', 3) : q.has('angkat') ? run.phase === 'angkat' && run.t >= num('angkat', 1) && (!q.has('bongkah') || (run.bongkah?.t ?? 0) > num('bongkah', 0.8)) : q.has('keluar') ? run.phase === 'keluar' && run.out >= num('keluar', 0) : q.has('runtuh') ? run.runtuh.some(r => r.j === q.get('runtuh') && r.t < 50 && r.t >= num('rt', 1.5)) : q.has('latih') ? run.latih === num('latih', 1) : run.phase === 'selesai' && run.t >= num('akhir', 1) })
  }
  auto = q.has('pilot') ? bot(q.get('pilot')) : null; api.idle(); void LONG
  rig.run({ speed: num('cepat', 1), step: dt => step(dt, auto && mode === 'main' ? auto(dt) : input), frame: draw, playing: () => mode === 'main', quiet: () => mode === 'latar' || run.phase === 'hewan', burn: () => (run.phase === 'angkat' ? 0.1 : run.f.burn - 0.3 * run.slow - (run.arah > 0 ? 0.35 * smooth(200, 3500, run.s) : 0)), state: info })
  return api
}
