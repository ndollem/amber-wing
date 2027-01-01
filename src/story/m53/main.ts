// Misi 5.3 Pintu Langit: naik bersama armada gabungan lewat badai, lautan awan, dan batas udara, menolong kawan yang dikejar, lalu menembus perisai. Aturannya di naik.ts, gambarnya di gambar-langit.ts.
import * as THREE from 'three'
import { level as savedLevel } from '../../difficulty'
import type { Input } from '../../flight'
import { t, type Key } from '../../i18n'
import { AMBER_WING } from '../../pesawat/fase5/amberwing'
import { beep, boom, buzz, flyby, hurtSound, lagu, launch, startMusic, water } from '../../sound'
import { $ } from '../../stage'
import { cincin as isiTombol } from '../../tombol'
import { smooth } from '../../world'
import { lautPulau } from './laut'
import { beku, el, makeAlat } from '../fase5/alat'
import type { MissionHost, MissionStage } from '../missions'
import { PipitEngine } from '../pipit'
import { WHO } from '../radio'
import { makeRig } from '../rig'
import { markSeen, pilihan, seen, tambahJatuh, type Front } from '../save'
import { FROM, HABITS, LAMA, Naik, SAMBAR, YAW, makePilot } from './naik'
import { makeLangit } from './gambar-langit'

const LATIH = '5.3-latihan'
export function load(host: MissionHost): MissionStage | null {
  const { radio, signal } = host, q = new URLSearchParams(location.search), num = (k: string, d: number) => Number(q.get(k) ?? d)
  let mode: 'latar' | 'main' = 'latar', out = 0, amberT = 0, putihT = 0, kunciT = 0, susulT = 0, auto: ReturnType<typeof makePilot> | null = null
  const front = (q.get('front') as Front) ?? pilihan()['5.2']?.front ?? 'tembok', run = new Naik(savedLevel(), front), dingin = new PipitEngine()
  const rig = makeRig(host, { shape: lautPulau, skin: AMBER_WING, size: 1.6, theme: 'naik', flight: () => run.f, canRoll: () => false, swing: () => mode === 'main' && run.roll(), missile: misil, urgent: () => run.cahaya.live && run.cahaya.tti < 2.6 })
  if (!rig) return null
  const { scene, uniforms, jet, fx, input, msg, say, camera } = rig, view = makeLangit(rig, run), alat = makeAlat(host, 'ms-naik53'), cahaya = alat.cincin(rig, () => run.ring, () => run.level), tanda = alat.penanda(20), kunci = el('span', 'ms-lock'), hud = $('ms-hud'), isi = isiTombol('missile', 6), p = new THREE.Vector3(), v = new THREE.Vector3(); void scene; kunci.append(document.createElement('b')); alat.tambah(kunci); alat.kelas('b-misil', true)
  signal.addEventListener('abort', () => lagu())
  const nama = (s: string) => WHO[s.toUpperCase()].id.replace('Kapten ', '')
  function misil() { if (mode !== 'main' || rig!.paused) return; if (!run.fire() && run.hidup) beep(220, 0.1, 0.04) }
  const ajar = (beres = false) => alat.ajar(run.latih ? { n: run.latih, dari: 3, judul: `m53.l${run.latih}` as Key, isi: `m53.l${run.latih}s` as Key, beres } : null)
  alat.padaLewatiLatihan = () => { if (run.latih) run.selesaiLatihan() }; alat.padaLewati = () => { if (out > 0) out = 99; else if (run.phase === 'tembus' || run.phase === 'luar') run.t = 99 }
  run.on = {
    gelombang: l => { if (l === 'v' || l === 'silang' || l === 'jepit') { beep(330, 0.2, 0.05, 247); beep(247, 0.3, 0.04, 196) } if (l === 'pintal') msg(t('m53.pintal'), false, 2.6); if (l === 'jepit') msg(t('m53.jepit'), false, 1.8) },
    tanda: () => { beep(220, run.tune.tanda * 0.9, 0.05, 740); if (!seen('5.3-serbu')) { markSeen('5.3-serbu'); msg(t('m53.serbu'), false, 2) } }, lesat: () => { flyby(); rig.shake = Math.max(rig.shake, 0.3) }, tirai: () => { beep(160, 0.5, 0.05, 110) }, gores: m => { run.dunia(m.a, m.u, m.w, p); fx.flare(p); boom('air', [p.x, p.y, p.z]); buzz(25) },
    susul: () => { susulT = 5.5 },
    latih: n => { ajar(); if (n) beep(620, 0.12, 0.05, 780); else { markSeen(LATIH); alat.ajar(null); msg(t('m53.mulai'), true, 3) } }, beres: () => { ajar(true); beep(880, 0.14, 0.05, 1320); buzz(40) },
    petir: () => { beep(1900, 0.09, 0.03, 2500); beep(1900, 0.09, 0.02, 2500) }, sambar: s => { run.dunia(70, s.u, 0, p); uniforms.uFlash.value.set(p.x, p.y, p.z, 1); putihT = Math.max(putihT, 0.35); boom('kill', [p.x, p.y, p.z]); rig.shake = Math.max(rig.shake, 0.4) },
    kejar: k => { beep(392, 0.3, 0.05, 523); if (!run.latih) msg(t('m53.dikejar', { siapa: nama(k.siapa) }), false, 3) }, selamat: k => { beep(880, 0.2, 0.05, 1320); if (!run.latih) msg(t('m53.selamat', { siapa: nama(k.siapa) }), true, 1.8) }, tertinggal: k => { beep(262, 1, 0.05, 131); msg(t('m53.tertinggal', { siapa: nama(k.siapa) }), false, 2.6) },
    lapis: n => { host.part(n); beep(520, 0.3, 0.05, 1040) }, tembusAwan: () => { putihT = 1; view.kepul(); flyby(); buzz([40, 30, 90]) }, musik: () => { lagu('rising-hero'); msg(t('m53.lautan'), true, 3) }, licin: () => { putihT = 0.8; msg(t('m53.licin'), true, 5); beep(1400, 0.6, 0.03, 700) },
    pintu: () => { host.scene.warm('5.3-tutup'); say(['5.3-18', '5.3-19'], true); msg(t('m53.simpul'), true, 5) }, terbuka: () => { hud.classList.remove('on'); radio.clear(); beep(440, 1.4, 0.05, 1760); buzz([60, 40, 60, 40, 200]); rig.shake = 0.8 }, luar: () => { putihT = 1; say(['5.3-20', '5.3-21'], true) }, selesai: () => { out = 0.01 },
    lepas: () => { radio.clear(); msg('', false, 0); view.gugur(); hurtSound(); beep(262, 1.8, 0.05, 98); rig.shake = 1; buzz([160, 60, 260]); out = -2.6 }, hit: () => { hurtSound(); amberT = 1; rig.shake = 0.9; buzz([120, 50, 160]); msg(t('m53.goyah'), false, 1.6) }, tembak: () => cahaya.mulai(), dodge: () => cahaya.lolos(), luncur: () => launch(), jatuh: m => { tambahJatuh(); run.dunia(m.a, m.u, m.w, p); fx.kill(p); boom('air', [p.x, p.y, p.z]); buzz(40) },
  }
  function step(dt: number, inp: Input) {
    const W = rig!.time; run.step(dt, mode === 'main' ? inp : { ...inp, x: 0.3 * Math.sin(W * 0.4), y: 0.1 * Math.sin(W * 0.3), burner: false }); rig!.pose(dt); jet.group.rotation.z += run.spin; jet.trail.visible = run.licin < 0.8 && run.phase !== 'lepas'; jet.group.visible = run.phase !== 'lepas' || run.t < 0.8; view.step(dt, W, camera.position)
    if (mode === 'latar') { if (run.t > 9) run.reset(savedLevel()); fx.step(dt); return }
    rig!.tick(dt); cahaya.step(dt, run.cahaya, !!run.latih && false); if (run.kunci >= 1 && kunciT < 1) beep(1320, 0.05, 0.03); kunciT = run.kunci; amberT = Math.max(0, amberT - dt / 2); putihT = Math.max(0, putihT - dt / 0.9)
    if (run.phase === 'lautan' && run.t > 4.5) say([run.penyintas === 'togar' ? '5.3-16' : '5.3-17']); if (run.phase === 'pintu') { if (run.t < 0.4) run.tungguKata = 11; if (run.t > 0.5) { say(['5.3-18', '5.3-19']); if (!radio.busy) run.tungguKata = 0 } if (susulT > 0 && (susulT -= dt) <= 0) msg(t('m53.menyusul'), true, 2.6) }
    water(run.phase === 'badai' ? 0.32 : run.phase === 'lautan' ? 0.05 : 0); if (run.phase === 'badai') rig!.shake = Math.max(rig!.shake, 0.16)
    if (out < 0 && (out += dt) >= 0) { out = 0; radio.clear(); hud.classList.remove('on'); host.fail(0, 'm53.lepas', run.checkpoint ? (`m53.a${run.checkpoint}` as Key) : undefined) }
    else if (out > 0 && ((out += dt) > 4 || !radio.busy)) { out = 0; host.win({ time: run.time, stars: [true, run.lengkap, run.hits <= 3] }) }
  }
  function draw() {
    const on = mode === 'main', live = on && run.hidup, { f } = run, film = on && ['tembus', 'luar', 'selesai'].includes(run.phase)
    if (!on || run.phase === 'luar' || run.phase === 'selesai') { const k = on ? smooth(0, LAMA.luar, run.t) : 0.3 + 0.15 * Math.sin(rig!.time * 0.1), a = YAW + (on ? 0.5 - 0.9 * k : 2.5 + k), R = on ? 62 - 8 * k : 52; run.dunia(0, run.u, run.w, p); camera.position.set(p.x + Math.sin(a) * R, p.y + (on ? 10 + 6 * k : 12), p.z + Math.cos(a) * R); camera.lookAt(p.add(v.set(-Math.sin(YAW) * 30, on ? 7 : 4, -Math.cos(YAW) * 30))); camera.fov = 54; rig!.lens(); rig!.reticle(false) }
    else { rig!.chase(0.05); const s = live && !cahaya.gambar(null, f.pos); rig!.reticle(false); jet.reticle.visible = s; const b = run.bidik; run.dunia(640, run.u + Math.tan(b.u) * 640, run.w + Math.tan(b.w) * 640, jet.reticle.position) }
    const cincin = cahaya.gambar(live ? run.cahaya : null, f.pos); if (cincin) jet.reticle.visible = false; alat.kelas('ms-film', film); alat.lewati.hidden = !film; alat.hati(run.inti, run.tune.inti); alat.kelas('b-misil', on && run.latih !== 1)
    const P = run.phase, k = run.dikejar; if (!live || run.latih) alat.tugas(null); else if (P === 'pintu') alat.tugas(t('m53.tSimpul'), run.tahan, `${Math.round(run.tahan * 100)}%`, t('m53.km', { n: run.km.toFixed(0) }), !run.dalam); else alat.tugas(k ? t('m53.tTolong', { siapa: nama(k.siapa) }) : run.hidupnya.some(m => m.jenis === 'pintal') ? t('m53.tPintal') : run.hidupnya.length ? t('m53.tHadang') : t(P === 'badai' ? 'm53.tBadai' : P === 'lautan' ? 'm53.tAwan' : 'm53.tBatas'), run.kemajuan, '', t('m53.km', { n: run.km.toFixed(run.km < 10 ? 1 : 0) }))
    tanda.mulai(); if (live) {
      for (const s of run.petir) if (!s.lewat && Math.abs(s.u - run.u) < 75) { run.dunia(70, s.u, 22, p); tanda.pasang(rig!, 'ms-big hot', p, t('m33.petir'), false) }
      if (k) { run.dunia(k.a, k.u, k.w + 16, p); tanda.pasang(rig!, 'ms-big hot', p, run.latih ? nama(k.siapa) : t('m53.mDikejar', { siapa: nama(k.siapa), n: Math.ceil(k.sisa) })) } for (const m of run.musuh) if (m.jenis === 'serbu' && !m.jatuh && !m.pergi && m.t >= 0 && Math.hypot(m.tu - run.u, m.tw - run.w) < 60) { run.dunia(60, m.tu, m.tw, p); tanda.pasang(rig!, 'ms-big hot', p, t('m53.menjauh'), false) }
      { const c = run.tirai.filter(q => q.a > 20).sort((x, y) => x.a - y.a)[0]; if (c) { run.dunia(c.a, c.tegak ? c.celah : run.u, c.tegak ? run.w : c.celah, p); tanda.pasang(rig!, 'ms-mark maju', p, t('m53.celah')) } }
      for (const m of run.musuh) if (!m.jatuh && !m.pergi && m !== run.incar) { run.dunia(m.a, m.u, m.w + 8, p); tanda.pasang(rig!, 'ms-foe', p) }
      if (P === 'pintu' && !run.dalam) { run.dunia(46, run.su, run.sw + run.tune.simpul, p); tanda.pasang(rig!, 'ms-mark maju', p, t('m53.mSimpul')) }
    } tanda.selesai(); const m = live ? run.incar : null; kunci.hidden = !m; if (m) { run.dunia(m.a, m.u, m.w, p); rig!.pin(kunci, p, false); kunci.classList.toggle('on', run.kunci >= 1); kunci.style.setProperty('--k', `${Math.round(run.kunci * 100)}%`) }
    isi(run.ammo, run.reload); $('missile').className = !live || !run.ammo ? 'wait' : m && run.kunci >= 1 ? 'now' : ''; alat.amber.style.opacity = on ? (amberT * 0.75).toFixed(3) : '0'; alat.putih.style.opacity = on ? Math.min(1, putihT * (run.phase === 'luar' ? 1 : 0.8) + (run.phase === 'luar' || run.phase === 'selesai' ? 0.1 : 0)).toFixed(3) : '0'; alat.hitam.style.opacity = run.phase === 'lepas' ? smooth(1.4, 2.4, run.t).toFixed(2) : '0'
    rig!.draw(dingin); jet.u.uBurn.value = f.burn; if (live && run.ring.cue && run.now && !run.rollWait) $('fire').className = 'now'; else if (live && run.rollWait > 0) $('fire').className = 'wait'
  }
  function begin(quick: boolean, from = 0) {
    const l = from === -1 || (!quick && from === 0 && !seen(LATIH) && !q.has('pilot')); mode = 'main'; rig!.paused = false; out = amberT = putihT = 0; alat.ajar(null); run.reset(savedLevel(), Math.max(0, from)); input.top = input.used = false; jet.group.visible = true; cahaya.diam()
    rig!.snap(); rig!.clear(); if (!quick) rig!.forget(); hud.classList.add('on'); startMusic(); if (from > 0) lagu('rising-hero'); buzz(20); flyby(); view.step(0, rig!.time, camera.position); if (l) run.mulaiLatihan(); else msg(t(from === 3 ? 'm53.simpul' : from === 2 ? 'm53.licin' : 'm53.mulai'), true, 3.5)
  }
  const api: MissionStage = {
    idle() { mode = 'latar'; water(0); rig.paused = false; hud.classList.remove('on'); alat.ajar(null); alat.lewati.hidden = true; rig.clear(); run.reset(savedLevel()); out = 0; cahaya.diam(); jet.group.visible = true; rig.snap(); view.step(0, rig.time, camera.position) },
    start: (_, quick, from) => begin(quick, from || num('dari', 0)), retry: () => begin(true, run.checkpoint), pause(on) { rig.paused = on; if (on) water(0) },
  }
  const bot = (n: string | null) => makePilot(run, HABITS[n ?? 'biasa'] ?? HABITS.biasa, { roll: () => { if (run.roll()) flyby() }, fire: misil })
  const info = () => ({ misi: '5.3', mode, phase: run.phase, time: +run.time.toFixed(1), t: +run.t.toFixed(1), u: Math.round(run.u), w: Math.round(run.w), y: Math.round(run.f.pos.y), hp: run.inti, hits: run.hits, dodged: run.dodged, downed: run.downed, musuh: run.musuh.length, ammo: run.ammo, lock: +run.kunci.toFixed(2), dikejar: run.dikejar?.siapa ?? '', lengkap: run.lengkap, penyintas: run.penyintas, tahan: +run.tahan.toFixed(2), latih: run.latih, checkpoint: run.checkpoint, tti: +run.cahaya.tti.toFixed(2), licin: +run.licin.toFixed(2) })
  // &sejak=20 : detik ke-20 dari babak &dari (0 badai, 1 lautan, 2 batas, 3 pintu). &petir=1.2, &tembak=0.6, &tolong=4 : detik sesudah kawan dikejar, &pintu=0.7 : meteran simpul, &luar=3, &latih=2
  if (['sejak', 'petir', 'tembak', 'tolong', 'pintu', 'luar', 'latih', 'tembus'].some(k => q.has(k))) {
    document.body.classList.add('ms-fly'); begin(true, q.has('latih') ? -1 : q.has('luar') || q.has('pintu') || q.has('tembus') ? 3 : num('dari', 0)); const pilot = makePilot(run, HABITS[q.get('pilot') ?? 'rapi'], { roll: () => run.roll(), fire: misil }); host.fail = () => {}; host.win = () => {}
    return beku(rig, q, { maju: dt => { step(dt, pilot(dt)); if (run.hidup) rig.chase() }, draw, info, ambil: () => q.has('petir') ? run.petir.some(s => s.t >= num('petir', 1) && Math.abs(s.u - run.u) < 70) : q.has('tembak') ? run.cahaya.live && run.cahaya.tti < num('tembak', 1) : q.has('tolong') ? !!run.dikejar && run.tune.tolong - run.dikejar.sisa >= num('tolong', 2) : q.has('pintu') ? run.phase === 'pintu' && run.tahan >= num('pintu', 0.5) : q.has('tembus') ? run.phase === 'tembus' && run.t >= num('tembus', 1) : q.has('luar') ? run.phase === 'luar' && run.t >= num('luar', 2) : q.has('latih') ? run.latih === num('latih', 1) : run.phase === FROM[num('dari', 0)] && run.t >= num('sejak', 0) && (!q.has('jenis') || run.hidupnya.some(m => m.jenis === q.get('jenis') && m.t > num('usia', 1.5))) && (!q.has('tirai') || run.tirai.some(k => k.a < num('tirai', 400))) })
  }
  auto = q.has('pilot') ? bot(q.get('pilot')) : null; api.idle(); void SAMBAR
  rig.run({ speed: num('cepat', 1), step: dt => step(dt, auto && mode === 'main' ? auto(dt) : input), frame: draw, playing: () => mode === 'main', quiet: () => mode === 'latar' || run.phase === 'luar' || run.phase === 'selesai' || run.licin > 0.93, burn: () => Math.max(0, run.f.burn * (1 - run.licin)), state: info })
  return api
}
