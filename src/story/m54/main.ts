// Misi 5.4 Jantung: lorong yang tidak menyerang siapa pun, duel melawan Cermin, satu tembakan yang menunggu pemain, lalu langit biru. Aturannya di jantung.ts, gambarnya di gambar-jantung.ts dan langit-biru.ts, kreditnya di kredit.ts.
import * as THREE from 'three'
import { level as savedLevel } from '../../difficulty'
import type { Input } from '../../flight'
import { t, type Key } from '../../i18n'
import { AMBER_WING } from '../../pesawat/fase5/amberwing'
import { beep, boom, buzz, diamkan, flyby, hiss, hurtSound, lagu, launch, startMusic, water, whoosh } from '../../sound'
import { $ } from '../../stage'
import { cincin as isiTombol } from '../../tombol'
import { smooth } from '../../world'
import type { Cahaya } from '../fase5/cahaya'
import { beku, el, makeAlat } from '../fase5/alat'
import { CINCIN } from '../fase5/tingkat'
import { makeMirror } from '../mirror'
import type { MissionHost, MissionStage } from '../missions'
import { PipitEngine } from '../pipit'
import { makeRig } from '../rig'
import { markSeen, pilih, pilihan, seen, type Front } from '../save'
import { pisahkanBumi } from '../m53/gambar-langit'
import { lautPulau } from '../m53/laut'
import { dengung, napas } from './bunyi'
import { makeKapal } from './gambar-jantung'
import { HABITS, Jantung, LAMA, LORONG, PUSAT, SIAP, RUANG_R, makePilot, type Fase } from './jantung'
import { JUDUL, LAMA_GAMBAR, SEPI, W, lapisan, pasangKredit } from './kredit'
import { GAMBAR, makeLangitBiru } from './langit-biru'

const LATIH = '5.4-latihan-2'
export function load(host: MissionHost): MissionStage | null {
  const { radio, signal } = host, q = new URLSearchParams(location.search), num = (k: string, d: number) => Number(q.get(k) ?? d)
  let mode: 'latar' | 'main' | 'kredit' = 'latar', out = 0, amberT = 0, putihT = 0, kunciT = 0, kreditT = 0, elakT = 0, auto: ReturnType<typeof makePilot> | null = null
  const front = (q.get('front') as Front) ?? pilihan()['5.2']?.front ?? 'tembok', run = new Jantung(savedLevel()), dingin = new PipitEngine()
  const rig = makeRig(host, { shape: lautPulau, skin: AMBER_WING, size: 1.6, theme: 'biru', flight: () => run.f, canRoll: () => false, swing: () => { if (mode !== 'main' || !run.hidup || rig!.paused) return false; return run.roll() }, missile: misil, urgent: () => !!run.T.shot?.live && run.T.shot.tti < 2.6 })
  if (!rig) return null
  const { scene, uniforms, jet, fx, input, msg, say, camera } = rig, bumi = pisahkanBumi(rig), kapal = makeKapal(rig, () => run), langit = makeLangitBiru(rig, front), alat = makeAlat(host, 'ms-jantung'), cahaya = alat.cincin(rig, () => CINCIN[run.level], () => run.level), tanda = alat.penanda(6), kunci = el('span', 'ms-lock'), cermin = makeMirror(scene, uniforms, []), hud = $('ms-hud'), isi = isiTombol('missile', 6), p = new THREE.Vector3(), v = new THREE.Vector3(), o3 = new THREE.Vector3(); kunci.append(document.createElement('b')); alat.tambah(kunci)
  signal.addEventListener('abort', () => { dengung(0, 0); hiss(0); lagu() })
  /** tembakan Cermin, dalam bentuk yang dikenal cincin bersama */ const tembakan = { pos: p.clone(), get ada() { return !!run.T.shot && run.phase === 'duel' }, get live() { return !!run.T.shot?.live && run.phase === 'duel' }, get tti() { return run.T.shot?.tti ?? 9 }, now() { return run.T.now } } as unknown as Cahaya
  /** cincin yang tidak mengecil */ const menunggu = { live: true, ada: false, tti: 1.75 } as unknown as Cahaya
  function misil() { if (mode !== 'main' || rig!.paused) return; if (run.fire()) launch(); else if (run.hidup) beep(220, 0.1, 0.04) }
  const ajar = (beres = false) => alat.ajar(run.d.latih ? { n: run.d.latih, dari: 4, judul: `m54.l${run.d.latih}` as Key, isi: `m54.l${run.d.latih}s` as Key, beres } : null)
  const putaran = (n: number) => `m54.p${n}` as Key
  alat.padaLewatiLatihan = () => { if (run.d.latih) { run.d.latih = 0; run.d.beres = 0; ajar(); markSeen(LATIH) } }
  alat.padaLewati = () => { if (out > 0) out = 99; else if (run.phase === 'masuk') run.t = 99; else if (run.phase === 'benteng') run.t = 99; else if (['jatuh', 'retak', 'langit'].includes(run.phase)) { if (run.tanpaLangit) { run.phase = 'retak'; run.t = 99 } else { run.phase = 'langit'; run.t = 99 } } }
  const pasang = () => { run.on = {
    padam: q => { boom('air', [q.x, 4000 + q.y, -q.a]); fx.flare(p.set(q.x, 4014 + q.y, -q.a)); beep(330, 1.6, 0.03, 82) }, pintu: () => { beep(131, 1.6, 0.03, 262); beep(196, 1.6, 0.02, 392) }, sentuh: () => { rig.shake = 0.35; buzz(30) },
    masuk: () => { putihT = 1; radio.clear(); diamkan(); if (!seen(LATIH) && !auto) run.mauLatih = true; dengung(0, 0) },
    gugur: () => { radio.clear(); msg('', false, 0); cahaya.diam(); beep(262, 1.8, 0.05, 98); rig.shake = 1; buzz([160, 60, 260]); out = -2.4 }, benteng: () => { radio.clear(); cahaya.diam(); msg('', false, 0); diamkan(); hud.classList.remove('on'); beep(523, 1.6, 0.03, 262); host.part(4); host.scene.warm('5.4-tutup') }, diam: () => { hud.classList.add('on'); beep(392, 0.5, 0.04, 523); buzz([40, 80, 40]) },
    lepas: () => { hud.classList.remove('on'); radio.clear(); cahaya.diam() }, jatuh: () => { const e = run.e.pos; boom('kill', [e.x, e.y, e.z]); fx.kill(e); fx.flare(e); rig.shake = 0.9; buzz([200, 60, 100]) }, retak: () => { napas(3.8); beep(98, 3, 0.05, 392) },
    langit: () => { putihT = 1.4; radio.clear(); boom('kill', [camera.position.x, camera.position.y, camera.position.z]); pilih('5.4', { biru: true, lembut: !run.ditembak }); rig.jet.trailReset(); water(0.1) }, selesai: () => { out = run.tanpaLangit ? 1 : 0.01 },
  }
  const di = (q: THREE.Vector3) => [q.x, q.y, q.z] as [number, number, number]
  run.onD = {
    hit: () => { hurtSound(); amberT = 1; rig.shake = 0.9; buzz([120, 50, 160]); if (!run.d.latih) msg(t('m22.hit'), false, 1.1) }, dodge: () => cahaya.lolos(), tembak: () => cahaya.mulai(), tiru: () => whoosh(),
    latih: n => { ajar(); if (n) beep(620, 0.12, 0.05, 780); else { markSeen(LATIH); alat.ajar(null); beep(880, 0.14, 0.05, 1320); msg(t('m54.p1'), true, 3) } }, beres: () => { ajar(true); beep(880, 0.14, 0.05, 1320); buzz(40) },
    putaran: n => { hud.classList.add('on'); host.part(n); if (n === 1) rig.snap(); lagu('red-skies'); if (!run.d.latih) msg(t(putaran(n)), n === 1, 3); beep(262, 0.5, 0.05, 523); if (n === 1 && !run.d.latih) say(['5.4-04']); else if (n === 2) say(['5.4-05'], true); else if (n === 3) say(['5.4-06'], true) },
    ruas: arah => { beep(784, 0.12, 0.05, 1046); buzz(30); msg(t(arah > 0 ? 'm54.kanan' : 'm54.kiri'), false, 1.4) }, lepas: () => { flyby(); whoosh(); beep(880, 0.14, 0.05, 1320); rig.shake = 0.5; buzz(40) },
    elak: () => { whoosh(); beep(1046, 0.1, 0.05, 1568); if (elakT <= 0) { elakT = 9; msg(t('m54.elak'), true, 1.6) } }, tepis: () => { boom('air', di(run.e.pos)); fx.flare(run.e.pos); if (elakT <= 0) { elakT = 6; msg(t('m54.tepis'), false, 1.8) } },
    goyah: () => { const e = run.e.pos; boom('air', di(e)); fx.kill(e); rig.shake = 0.7; buzz([40, 30, 90]); msg(t('m54.goyah'), true, 2) }, pulih: () => { beep(330, 0.4, 0.05, 660) }, jaga: () => { beep(520, 0.2, 0.04, 390) },
    siap: () => { beep(196, run.tune.terjang * 0.9, 0.05, 784); if (!seen('5.4-terjang')) { markSeen('5.4-terjang'); msg(t('m54.terjang'), false, 2) } }, terjang: () => { flyby(); rig.shake = 0.5 },
    kelopak: (k, sisa) => { boom('kill', di(k.e.pos)); fx.kill(k.e.pos); fx.kill(p.copy(k.e.pos).addScaledVector(k.arah, 30)); rig.shake = 0.8; buzz([60, 30, 140]); msg(t(sisa ? 'm54.patah' : 'm54.semua', { n: sisa }), true, 1.5) }, tanda: () => { beep(147, 0.8, 0.06, 440); if (!seen('5.4-cakram')) { markSeen('5.4-cakram'); msg(t('m54.cakram'), false, 2) } }, gelombang: () => { boom('land', di(PUSAT)); rig.shake = Math.max(rig.shake, 0.4) },
  }; run.sambung() }
  function step(dt: number, inp: Input) {
    const T = rig!.time
    if (mode === 'kredit') { fx.step(dt); return }
    if (mode === 'latar') { if (sudah()) { fx.step(dt); return } run.step(dt, { ...inp, x: 0.35 * Math.sin(T * 0.4), y: 0.2 * Math.sin(T * 0.3), burner: false }); if (run.maju > 1400) run.maju = 300; rig!.pose(dt); kapal.step(dt, T); fx.step(dt); return }
    run.step(dt, inp); rig!.pose(dt); rig!.tick(dt); const P = run.phase; elakT = Math.max(0, elakT - dt); jet.trail.visible = P === 'duel'; jet.group.visible = P !== 'tembak' || run.t < 0.9; if (P === 'gugur') { jet.group.visible = run.t < 2; if (Math.random() < 0.6) fx.burning(run.f.pos) }
    kapal.step(dt, T); if (run.T.shot) tembakan.pos.copy(run.T.shot.pos); cahaya.step(dt, P === 'duel' ? tembakan : ({ ada: false, live: false } as unknown as Cahaya)); const L = P === 'lorong' ? run.kunci : run.T.lock; if (L >= 1 && kunciT < 1 && P === 'duel') beep(1320, 0.05, 0.03); kunciT = L; amberT = Math.max(0, amberT - dt / 2); putihT = Math.max(0, putihT - dt / 1.1)
    if (P === 'lorong') { const k = run.maju / LORONG.panjang; dengung(1, smooth(0.5, 0.85, k)); if (run.maju > 900) say(['5.4-01']); if (k > 0.42) say(['5.4-02']); if (k > 0.62) say(['5.4-03']); if (k > 0.74) rig!.shake = Math.max(rig!.shake, 0.12 + 0.1 * Math.sin(T * 3)) } else dengung(P === 'diam' || P === 'benteng' ? 0.35 : P === 'tembak' ? 0.2 : 0, 0)
    hiss(P === 'duel' && run.putaran === 1 && run.t > 4 && run.t < 12 ? 0.04 + 0.22 * Math.max(0, Math.sin(run.t * 2.5)) : P === 'diam' && run.t > 1 ? 0.05 * Math.max(0, Math.sin(run.t * 1.3)) : 0)
    if (P === 'diam') { if (run.t > 6) say(['5.4-07']); if (run.t > 17) say(['5.4-08']); if (run.t > 27) say(['5.4-09']) } if (P === 'jatuh' && run.t > 3.6) say(['5.4-10'], true)
    if (P === 'duel' && run.putaran === 1 && !run.d.latih && run.t > 1.5) say(['5.4-04'])
    if (out < 0 && (out += dt) >= 0) { out = 0; radio.clear(); hud.classList.remove('on'); host.fail(0, 'm54.gugur', `m54.a${Math.max(1, run.checkpoint)}` as Key) }
    else if (out > 0 && ((out += dt) > 1.2)) { out = 0; host.win({ time: run.time, stars: [true, !run.ditembak, run.hits <= 5] }) }
  }
  const sudah = () => !!pilihan()['5.4']?.biru
  /** kamera adegan. Hasilnya gelapnya layar */
  function film(P: Fase) {
    const { f, e, t: T } = run; let fov = 50; const A = run.arah, kanan = o3.set(A.z, 0, -A.x)
    if (P === 'masuk') {
      if (T < 2.3) { const k = T / 2.3; camera.position.set(PUSAT.x - 90, PUSAT.y - 70 + 30 * k, PUSAT.z + 960 - 90 * k); camera.lookAt(v.copy(PUSAT)); fov = 62 }
      else { const k = (T - 2.3) / 2.9; camera.position.set(e.pos.x + 19 - 5 * k, e.pos.y - 17, e.pos.z + 62 - 6 * k); camera.lookAt(v.set(e.pos.x + 13, e.pos.y + 6, e.pos.z)); fov = 48 }
    } else if (P === 'benteng') {
      if (T < 3.4) { const k = smooth(0, 3.4, T); camera.position.copy(e.pos).addScaledVector(A, 80 - 12 * k).addScaledVector(kanan, -12 + 8 * k).setY(e.pos.y - 22 + 8 * k); camera.lookAt(v.copy(e.pos).addScaledVector(kanan, -4)); fov = 56 } else { belakang(0); fov = 40 }
    } else if (P === 'diam') { belakang(0); fov = 40 - 5 * smooth(0, 30, T) }
    else if (P === 'tembak') { if (T < 0.95) { belakang(0); fov = 38 } else { const k = (T - 0.95) / 1.65; camera.position.copy(e.pos).addScaledVector(A, 47 - 6 * k).addScaledVector(kanan, 18).setY(e.pos.y + 10); camera.lookAt(v.copy(e.pos).addScaledVector(A, 9).setY(e.pos.y + 1.5)); fov = 44 } }
    else if (P === 'jatuh') { if (T < 3.4) { const k = T / 3.4; camera.position.copy(PUSAT).addScaledVector(A, 640 - 50 * k).addScaledVector(kanan, 60).setY(PUSAT.y + 30); camera.lookAt(v.copy(e.pos).lerp(PUSAT, 0.25)); fov = 48 } else { belakang(0); fov = 34 - 3 * smooth(3.4, 6.4, T) } }
    else if (P === 'retak') { const k = smooth(0, LAMA.retak, T); camera.position.copy(PUSAT).addScaledVector(A, 470 - 150 * k).setY(PUSAT.y + 10 - 40 * k); camera.lookAt(v.copy(PUSAT)); camera.position.x += Math.sin(rig!.time * 57) * 2.4 * k; camera.position.y += Math.sin(rig!.time * 71) * 2.4 * k; fov = 56 }
    function belakang(k: number) { camera.position.copy(f.pos).addScaledVector(A, 40 - k).setY(f.pos.y + 11); camera.lookAt(v.copy(e.pos).setY(PUSAT.y + 4)); if (P === 'jatuh') camera.lookAt(v.copy(PUSAT)) }
    camera.fov = fov; rig!.lens()
  }
  function draw() {
    const on = mode === 'main', P = run.phase, { f, e } = run, luar = (on && (P === 'langit' || P === 'selesai')) || mode === 'kredit' || (mode === 'latar' && sudah()), live = on && run.hidup, adegan = on && !live && P !== 'diam' && P !== 'gugur'; bumi.visible = luar; let r = false
    if (luar) { kapal.dalam.visible = false; kapal.cermin.group.visible = false; kapal.tim.forEach(q => { q.j.group.visible = false }); kapal.misil.forEach(m => { m.visible = false }); for (const m of [...kapal.ekor, ...kapal.sasar, ...kapal.pita.map(q => q.m)]) m.visible = false; jet.trail.visible = jet.reticle.visible = false; cahaya.gambar(null, f.pos)
      if (mode === 'kredit') { const s = kreditT - SEPI; if (s >= 0) langit.sepi(s, W, jet.group); else if (kreditT < JUDUL) { langit.geladak(rig!.time, jet.group); v.set(-0.42, 0.75, -0.78).multiplyScalar(100).add(camera.position); camera.lookAt(v); rig!.lens() } else langit.kredit(Math.min(GAMBAR.length - 1, Math.floor((kreditT - JUDUL) / LAMA_GAMBAR)), (kreditT - JUDUL) % LAMA_GAMBAR, LAMA_GAMBAR, jet.group) }
      else if (on) langit.turun(Math.min(run.t, LAMA.langit), rig!.time, jet.group); else langit.geladak(rig!.time, jet.group)
    } else {
      langit.sembunyi(); uniforms.uClear.value = 0
      if (!on) { const a = 2.7 + 0.25 * Math.sin(rig!.time * 0.13); run.dunia(0, run.u, run.w, p); camera.position.set(p.x + Math.sin(a) * 34, p.y + 9, p.z - Math.cos(a) * 44); camera.lookAt(p.setZ(p.z - 14)); camera.fov = 56; rig!.lens(); rig!.reticle(false) }
      else if (adegan || P === 'diam') { film(P); rig!.reticle(false) } else rig!.chase(P === 'lorong' ? 0 : 0.04)
      r = cahaya.gambar(on && P === 'duel' ? tembakan : on && P === 'diam' && run.t > 0.5 ? menunggu : null, f.pos); if (live) { rig!.reticle(!r); if (P === 'lorong') { run.dunia(640, run.u + f.sx * 230, run.w - f.sy * 150, jet.reticle.position); jet.reticle.visible = true } }
    }
    alat.kelas('ms-film', adegan); alat.lewati.hidden = !adegan || P === 'tembak'; alat.kelas('b-misil', on && !adegan && (P !== 'duel' || !run.d.latih || run.d.latih > 2)); alat.kelas('b-polos', on && P === 'diam'); alat.kelas('m54-diam', on && P === 'diam'); alat.hati(run.d.hati, run.tune.hati); alat.kelas('m54-lorong', on && P === 'lorong')
    const D = run.d, buru = on && P === 'duel' && D.pola === 'buru' && D.menempel; alat.kelas('ms-hunted', buru);
    if (!live || D.latih) alat.tugas(null); else if (P === 'lorong') alat.tugas(t('m54.tLorong'), run.maju / LORONG.panjang, '', t('m54.jarak', { n: (Math.ceil(Math.max(0, LORONG.panjang - run.maju) / 100) / 10).toFixed(1) })); else { const sisa = D.sisaKelopak.length, sub = t('m54.kelopak', { n: 3 - sisa })
      if (buru) alat.tugas(t('m54.tLepas'), (D.ruas + D.lepas) / D.ruasnya, sub, t(D.arahLepas > 0 ? 'm54.iKanan' : D.arahLepas < 0 ? 'm54.iKiri' : 'm54.iLepas'), true)
      else if (D.pola === 'goyah') alat.tugas(t('m54.tPecah'), Math.max(0, D.pt / D.tune.goyah[D.putaran - 1]), sub, t('m54.iPecah')); else if (D.pola === 'siap' || D.pola === 'terjang') alat.tugas(t('m54.tMenjauh'), (3 - sisa) / 3, sub, t('m54.mTerjang'), true); else alat.tugas(t('m54.tKejar'), (3 - sisa) / 3, sub, t(D.terbuka ? 'm54.iSekarang' : D.pola === 'jaga' ? 'm54.iJaga' : 'm54.iKejar'), D.terbuka) }
    tanda.mulai(); if (on && P === 'duel') { p.copy(e.pos); p.y += D.pola === 'siap' || D.terbuka ? 27 : 13; if (D.pola === 'siap') tanda.pasang(rig!, 'ms-big hot', p, t('m54.mTerjang')); else if (D.pola !== 'goyah' && D.terbuka) tanda.pasang(rig!, 'ms-mark maju', p, t('m54.mBuka')); else if (!buru && D.pola !== 'goyah' && run.T.prey !== e) tanda.pasang(rig!, 'ms-foe', p)
      if (!D.latih || D.latih === 4) for (const k of D.sisaKelopak) if (run.T.prey !== k.e) { p.copy(k.e.pos).addScaledVector(k.arah, 26); tanda.pasang(rig!, D.pola === 'goyah' ? 'ms-mark maju' : 'ms-mark', p, D.pola === 'goyah' && k === D.sisaKelopak[0] ? t('m54.mKelopak') : '', D.pola === 'goyah') } } tanda.selesai()
    const g = live && P === 'lorong' ? run.incar : null, d = live && P === 'duel' ? run.T.prey : null, L = P === 'lorong' ? run.kunci : P === 'diam' ? Math.min(1, run.t / SIAP) : run.T.lock; kunci.hidden = !(g || d || (on && P === 'diam')); if (!kunci.hidden) { if (g) run.dunia(g.a - run.maju, g.x, g.y + 14, p); else p.copy(e.pos); rig!.pin(kunci, p, false); kunci.classList.toggle('on', L >= 1); kunci.style.setProperty('--k', `${Math.round(L * 100)}%`) }
    const ammo = P === 'lorong' ? run.ammo : P === 'diam' ? 1 : run.T.ammo; isi(P === 'diam' ? 6 : ammo, P === 'duel' ? run.T.reload : 0); $('missile').className = !on || !ammo || (P === 'diam' && run.t < SIAP) ? 'wait' : P === 'diam' || (P === 'duel' && run.T.lock >= 1 && (D.terbuka || (D.pola === 'goyah' && run.T.prey !== e))) ? 'now' : ''
    alat.amber.style.opacity = on ? (amberT * 0.75).toFixed(3) : '0'; alat.putih.style.opacity = on ? Math.min(1, Math.max(putihT, P === 'retak' ? smooth(3.6, LAMA.retak, run.t) : P === 'selesai' && run.tanpaLangit ? 1 : 0)).toFixed(3) : '0'; alat.hitam.style.opacity = on && P === 'gugur' ? smooth(1.3, 2.3, run.t).toFixed(2) : on && P === 'masuk' ? (Math.max(smooth(2.12, 2.3, run.t) * (run.t < 2.3 ? 1 : 0), 1 - smooth(2.3, 2.6, run.t) - (run.t < 2.3 ? 1 : 0), smooth(LAMA.masuk - 0.25, LAMA.masuk, run.t))).toFixed(2) : '0'
    rig!.draw(dingin); cermin(rig!.renderer, f, buru, run.T.shot?.live ? 'aim' : '', [{ pos: e.pos, away: 0 }]); jet.u.uBurn.value = P === 'diam' || P === 'benteng' ? 0.15 : f.burn; if (live && P === 'duel' && run.T.now && run.tune.cue && !f.rollWait) $('fire').className = 'now'; else if (live && f.rollWait > 0) $('fire').className = 'wait'
  }
  function begin(quick: boolean, from = 0) {
    const l = from === -1; mode = 'main'; rig!.paused = false; out = amberT = putihT = elakT = 0; alat.ajar(null); run.on = {}; run.onD = {}; run.reset(savedLevel(), l ? 1 : from); run.tanpaLangit = host.scene.manga('5.4-tutup') && !seen('5.4-tutup@3'); pasang(); if (l) { run.d.latih = 1; ajar() } input.top = input.used = false; jet.group.visible = true; jet.group.rotation.order = 'YXZ'; cahaya.diam(); langit.sembunyi(); rig!.snap(); rig!.clear(); if (!quick) rig!.forget(); hud.classList.add('on'); buzz(20)
    if (from <= 0 && !l) { diamkan(); msg(t('m54.mulai'), true, 4.5) } else if (from === 4) diamkan(); else { startMusic(); lagu('red-skies'); if (!l) msg(t(putaran(run.putaran)), true, 3) } kapal.step(0, rig!.time)
  }
  const api: MissionStage = {
    idle() { mode = 'latar'; water(0); hiss(0); dengung(0, 0); rig.paused = false; hud.classList.remove('on'); alat.ajar(null); alat.lewati.hidden = true; rig.clear(); run.on = {}; run.onD = {}; run.reset(savedLevel()); run.maju = 300; out = 0; cahaya.diam(); jet.group.visible = true; jet.group.rotation.order = 'YXZ'; rig.snap() },
    start: (_, quick, from) => begin(quick, from || num('dari', 0)), retry: () => begin(true, run.checkpoint), pause(on) { rig.paused = on; if (on) { water(0); hiss(0); dengung(0, 0) } },
  }
  pasangKredit(signal, front, k => { mode = 'kredit'; rig.paused = false; kreditT = k }, penuh => { mode = 'latar'; rig.jet.group.visible = true; if (penuh) markSeen('5.4-cincin'); lagu() })
  const bot = (n: string | null) => makePilot(run, HABITS[n ?? 'biasa'] ?? HABITS.biasa, { roll: () => { if (run.roll()) whoosh() }, fire: misil }, num('benih', 1), q.has('galak'))
  const info = () => ({ misi: '5.4', mode, phase: run.phase, time: +run.time.toFixed(1), t: +run.t.toFixed(1), maju: Math.round(run.maju), putaran: run.putaran, pola: run.d.pola, kelopak: run.d.sisaKelopak.length, hati: run.d.hati, hits: run.hits, terbuka: run.d.terbuka, lepas: +run.d.lepas.toFixed(2), kunci: +run.T.lock.toFixed(2), tti: +(run.T.shot?.tti ?? 9).toFixed(2), jauh: Math.round(run.f.pos.distanceTo(run.e.pos)), pusat: Math.round(run.f.pos.distanceTo(PUSAT)), ditembak: run.ditembak, latih: run.d.latih, checkpoint: run.checkpoint, kredit: +kreditT.toFixed(1), ruang: RUANG_R })
  // &fase=duel&pada=3 : bekukan di detik ke-3 fase itu, &dari=1..4 babak awalnya, &pola=siap&tti=0.6 syarat tambahan. &kredit=20 : detik ke-20 kreditnya. &latih=2
  if (q.has('kredit')) { mode = 'kredit'; const layer = $('ms-cut'), root = el('div', 'cs-root'); layer.classList.add('on'); layer.append(root); root.style.setProperty('--diam', '0s'); root.classList.add('kd-beku'); const g = lapisan(root, signal, front), akhir = num('kredit', 5); for (kreditT = Math.max(0, akhir - 8); kreditT < akhir; kreditT += 1 / 30) { rig.time = uniforms.uTime.value += 1 / 30; step(1 / 30, input); if (kreditT + 0.1 > akhir) draw() } kreditT = akhir; g(akhir); draw(); requestAnimationFrame(() => { g(akhir); document.body.dataset.ready = JSON.stringify({ ...info(), tris: rig.renderer.info.render.triangles, calls: rig.renderer.info.render.calls }) }); return { idle() {}, start() {}, retry() {}, pause() {} } }
  if (q.has('fase') || q.has('latih')) {
    document.body.classList.add('ms-fly'); let sejakLatih = 0; host.fail = () => {}; host.win = () => {}; begin(true, q.has('latih') ? -1 : num('dari', 0)); const pilot = bot(q.get('pilot') ?? 'rapi')
    return beku(rig, q, { maju: dt => { step(dt, pilot(dt)); if (run.hidup) rig.chase() }, draw, info, ambil: () => q.has('latih') ? run.d.latih === num('latih', 1) && (sejakLatih += 1 / 60) > 0.8 && !(run.d.beres > 0) : run.phase === q.get('fase') && run.t >= num('pada', 0) && (!q.has('pola') || run.d.pola === q.get('pola')) && (!q.has('cakram') || run.d.gelombang.some(k => k.t > num('cakram', 0) && !Number.isNaN(k.y))) && (!q.has('tti') || (!!run.T.shot?.live && run.T.shot.tti < num('tti', 1))) && (!q.has('jarak') || run.maju > num('jarak', 0)) })
  }
  auto = q.has('pilot') ? bot(q.get('pilot')) : null; api.idle()
  rig.run({ speed: num('cepat', 1), step: dt => step(dt, auto && mode === 'main' ? auto(dt) : input), frame: draw, playing: () => mode === 'main', quiet: () => mode !== 'main' || !run.hidup, burn: () => run.f.burn * (run.phase === 'lorong' ? 0.25 : 1), state: info })
  return api
}
