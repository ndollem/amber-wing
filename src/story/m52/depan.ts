// Satu front misi 5.2 yang sudah dipilih, dengan dunianya sendiri: Tembok Besar atau Air Terjun. Aturannya di tembok.ts dan terjun.ts, gambarnya di gambar-*.ts.
import { searah } from '../searah'
import * as THREE from 'three'
import { level as savedLevel } from '../../difficulty'
import type { Input } from '../../flight'
import { t, type Key } from '../../i18n'
import { beep, boom, buzz, flareSound, flyby, startMusic, water } from '../../sound'
import { $ } from '../../stage'
import { heightAt, smooth } from '../../world'
import { beku, makeAlat } from '../fase5/alat'
import { HABITS_T, type Pesawat } from '../fase5/tempur'
import { BADAN, makeTempur } from '../fase5/tempur-gambar'
import type { MissionHost, MissionStage } from '../missions'
import { PipitEngine } from '../pipit'
import { makeRig } from '../rig'
import { markSeen, pilih, seen, type Front } from '../save'
import { kawan, type Kawan } from '../skuadron'
import { makeTembok } from './gambar-tembok'
import { makeTerjun } from './gambar-terjun'
import { GERBANG, MENARA, at as atT, gundul as gundulT, gunung, punggung } from './gunung'
import { HALANG, JANGKAR, KABUT, RETAK, at as atN, gundul as gundulN, ngarai } from './ngarai'
import { LAMA_AKHIR as AKHIR_T, Tembok, pilotTembok } from './tembok'
import { KABIN, LAMA_AKHIR as AKHIR_J, Terjun, pilotTerjun } from './terjun'

const TEAM: Kawan[] = ['zainab', 'cole', 'hana'], LATIH = { tembok: '5.2-latihan-tembok', airterjun: '5.2-latihan-airterjun' }
export function loadFront(host: MissionHost, front: Front, pesawat: Pesawat): MissionStage | null {
  const { radio, signal } = host, q = new URLSearchParams(location.search), num = (k: string, d: number) => Number(q.get(k) ?? d), T = front === 'tembok'
  let lihat: THREE.Vector3 | null = null, mode: 'latar' | 'main' = 'latar', out = 0, ledakT = 0, auto: ((dt: number) => Input) | null = null, ucap = false, gemuruh = 0
  const tembok = T ? new Tembok(savedLevel()) : null, terjun = T ? null : new Terjun(savedLevel()), run = (tembok ?? terjun)!, dingin = new PipitEngine(), B = BADAN[pesawat]; run.pesawat = pesawat; run.reset(savedLevel())
  const rig = makeRig(host, { shape: T ? gunung : ngarai, bare: T ? gundulT : gundulN, snow: T, skin: B.r, size: B.besar, theme: 'senja', pantul: T ? undefined : 0.25, flight: () => run.f, canRoll: () => mode === 'main' && run.hidup, rolled: () => run.rolled(), missile: misil, flare: khusus, urgent: () => run.cahaya.live && run.cahaya.tti < 2.6 })
  if (!rig) return null
  const { scene, uniforms, jet, fx, input, msg, say, camera } = rig, alat = makeAlat(host, T ? 'ms-tembok' : 'ms-terjun'), G = makeTempur(rig, alat, run), vT = tembok && makeTembok(rig, tembok), vJ = terjun && makeTerjun(rig, terjun), team = TEAM.map(k => kawan(scene, uniforms, k)), tanda = alat.penanda(9), hud = $('ms-hud'), p = new THREE.Vector3(), v = new THREE.Vector3(), eul = new THREE.Euler(0, 0, 0, 'YXZ')
  alat.kelas('b-suar', true); alat.namai('flare', 'btn.flare', T ? 'btn.suar' : 'btn.maju')
  function misil() { if (mode !== 'main' || rig!.paused) return; if (!run.fire() && run.hidup) beep(220, 0.1, 0.04) }
  function khusus() { if (mode !== 'main' || rig!.paused || !run.hidup) return; if (!(tembok ? tembok.menandai() : terjun!.suruh())) beep(220, 0.1, 0.04) }
  const ajar = (beres = false) => alat.ajar(run.latih ? { n: run.latih, dari: 3, judul: `m52.${T ? 'a' : 'b'}${run.latih}` as Key, isi: `m52.${T ? 'a' : 'b'}${run.latih}s` as Key, beres } : null), berhenti = () => { radio.clear(); msg('', false, 0); beep(262, 1.6, 0.05, 131); out = -2.4 }
  const latih = (n: number) => { ajar(); if (n) beep(620, 0.12, 0.05, 780); else { markSeen(LATIH[front]); alat.ajar(null); msg(t(T ? 'm52.mulaiT' : 'm52.mulaiJ'), true, 3) } }, beres = () => { ajar(true); beep(880, 0.14, 0.05, 1320); buzz(40) }
  alat.padaLewatiLatihan = () => { if (run.latih) run.selesaiLatihan() }; alat.padaLewati = () => { if (out > 0) out = 99; else run.t = 99 }
  if (tembok) tembok.on = {
    latih, beres, gelombang: (_, ke) => { beep(392, 0.25, 0.05, 523); ke.forEach((i, k) => setTimeout(() => { if (!signal.aborted) vT!.api(i) }, k * 160)); if (!rig.talking) msg(t('m52.serang', { n: ke.map(i => i + 1).join(', ') }), false, 3) }, regu: () => msg(t('m52.regu'), true, 1.8),
    hilang: i => { beep(262, 1.2, 0.05, 131); msg(t('m52.hilang', { n: i + 1 }), false, 2.6); rig.shake = 0.5 }, rambat: () => { host.part(1); gemuruh = 1; msg(t('m52.rambat'), false, 5); beep(140, 1.2, 0.06, 70) }, akar: () => {}, surut: () => { msg(t('m52.surut'), true, 3); beep(520, 0.3, 0.05, 1040) },
    besar: () => { host.part(2); host.scene.warm(T ? '5.2-tutup-tembok' : '5.2-tutup-terjun'); gemuruh = 1; msg(t('m52.besar'), false, 5); beep(98, 1.8, 0.07, 60) }, tanda: n => { flareSound(); launch3(); gemuruh = 1; rig.shake = 0.9; buzz([40, 30, 120]); msg(t('m52.tanda', { n }), true, 2); vT!.ledak(3) },
    karam: () => { say(['5.2-05'], true); alat.jam.hidden = true; hud.classList.remove('on'); ledakT = 0; rig.shake = 1; buzz([200, 60, 300]) }, selesai: tamat, gagal: berhenti, atas: () => msg(t('m52.atasT'), false, 2.2),
  }
  if (terjun) terjun.on = {
    latih, beres, celah: n => { if (n < 3 && !terjun.latih) msg(t(n === 2 ? 'm52.panjang' : 'm52.celah'), false, 4.5); beep(392, 0.25, 0.05, 523); if (n === 2) host.part(1) }, maju: () => { beep(660, 0.12, 0.05, 990); if (!terjun.latih) msg(t('m52.maju'), true, 1.8) }, sampai: n => { beep(880, 0.16, 0.05, 1320); if (n < 3) msg(t('m52.sembunyi'), true, 2) },
    tipis: () => msg(t('m52.tipis'), false, 3), terlihat: () => { msg(t('m52.terlihat'), false, 2.6); beep(988, 0.3, 0.05, 700) }, kabin: () => { beep(262, 0.9, 0.05, 131); rig.shake = 0.5; msg(t('m52.kabin'), false, 2.4) },
    tumpah: () => { const a = atN(RETAK.s, RETAK.lat); vJ!.retak(p.set(a.x, RETAK.y, a.z)); boom('land', [a.x, 100, a.z]); gemuruh = 1; rig.shake = 1; buzz([90, 40, 200]); msg(t('m52.tumpah'), true, 4) }, besar: () => { host.part(2); host.scene.warm(T ? '5.2-tutup-tembok' : '5.2-tutup-terjun'); msg(t('m52.halang'), false, 5); beep(98, 1.8, 0.07, 60) }, jangkar: n => msg(t('m52.jangkar', { n }), true, 2),
    banjir: () => { if (utuh()) say(['5.2-08'], true); else radio.clear(); hud.classList.remove('on'); gemuruh = 1; rig.shake = 1; buzz([200, 60, 300]); const a = atN(HALANG.s, 200); boom('land', [a.x, 220, a.z]) }, hantam: () => { boom('kill', [run.f.pos.x, 80, run.f.pos.z]); boom('water', [run.f.pos.x, 40, run.f.pos.z]); fx.kill(terjun.kapal); rig.shake = 1 }, selesai: tamat, gagal: berhenti, atas: () => msg(t('m52.atasJ'), false, 2.2),
  }
  const launch3 = () => { for (let i = 0; i < 3; i++) setTimeout(() => { if (!signal.aborted) boom('air', [run.f.pos.x + 80 * i, run.f.pos.y, run.f.pos.z]) }, i * 170) }
  /** front yang satunya jatuh: suaranya terdengar sekali lagi, lalu mendesis */
  function tamat() { host.scene.warm(T ? '5.2-tutup-tembok' : '5.2-tutup-terjun', true); out = 0.01; ucap = false }

  /** jet kawan berpatroli di sekitar yang dijaga */
  let pusat = NaN
  function regu(dt: number) { const W = rig!.time; if (tembok) { const ke = THREE.MathUtils.clamp(tembok.s, 400, 5300); pusat = Math.abs(ke - pusat) < 1500 ? pusat + THREE.MathUtils.clamp(ke - pusat, -45 * dt, 45 * dt) : ke } team.forEach((j, i) => { const a = W * (tembok ? 110 / (260 + i * 60) : 0.22) + i * 2.1, c = tembok ? atT(THREE.MathUtils.clamp(pusat + 380 - i * 300, 200, 5600)) : { x: terjun!.larasPos.x, z: terjun!.larasPos.z }, y = tembok ? punggung(pusat) + 170 + i * 22 : 285 + i * 18, R = 260 + i * 60, g = j.group; v.set(c.x + Math.cos(a) * R, y, c.z + Math.sin(a) * R); if (g.position.distanceTo(v) > 1800 || !dt) g.position.copy(v); else g.position.lerp(v, 1 - Math.exp(-(tembok ? 3 : 1.2) * dt)); g.rotation.copy(eul.set(0, Math.PI - a, -0.5)); searah(g, dt, true); g.visible = mode === 'main'; j.trail.visible = false; j.u.uBurn.value = 0.4; j.u.uGround.value.y = Math.max(0, heightAt(g.position.x, g.position.z)) }) }
  const sasaran = (e: { ke: number }) => tembok ? (() => { const a = atT(MENARA[e.ke]); return p.set(a.x, punggung(MENARA[e.ke]) + 26, a.z) })() : terjun!.tersembunyi ? null : p.copy(terjun!.larasPos)
  function step(dt: number, inp: Input) {
    const W = rig!.time; if (mode === 'latar') { rig!.orbit(dt, run.f.pos.y - 6); rig!.pose(dt); jet.trail.visible = false; vT?.step(dt, W); vJ?.step(dt, W); regu(dt); fx.step(dt); return }
    run.step(dt, inp); rig!.pose(dt); jet.trail.visible = run.hidup && run.f.burn > 0.3; rig!.tick(dt); G.step(dt, sasaran); vT?.step(dt, W); vJ?.step(dt, W); regu(dt)
    gemuruh = Math.max(0, gemuruh - dt * 0.3); if (terjun) { const d = Math.max(0, 1 - Math.hypot(run.f.pos.x - 2900, run.f.pos.z - 3200) / 2600); water(0.08 + 0.4 * d + 0.4 * gemuruh) } else water(gemuruh * 0.45)
    if (run.time > 1.2 && run.hidup && !run.latih) say([T ? '5.2-04' : '5.2-07'])
    if (tembok?.phase === 'karam') { if ((ledakT -= dt) < 0) { ledakT = 0.28; vT!.ledak(1) } gemuruh = Math.max(gemuruh, 0.7); rig!.shake = Math.max(rig!.shake, 0.5); if (tembok.kapal.y < heightAt(tembok.kapal.x, tembok.kapal.z) + 40 && !ucap) { ucap = true; vT!.longsor(); boom('land', [tembok.kapal.x, tembok.kapal.y, tembok.kapal.z]); rig!.shake = 1; buzz([260, 60, 400]) } }
    if (out < 0 && (out += dt) >= 0) { out = 0; radio.clear(); hud.classList.remove('on'); host.fail(0, run.phase === 'terbungkus' ? 'm21.wrapped' : T ? 'm52.failT' : 'm52.failJ', run.checkpoint ? (`m52.${T ? 'at' : 'aj'}${run.checkpoint}` as Key) : undefined) }
    else if (out > 0) { if (out < 90) say([T ? '5.2-06' : '5.2-09']); out += dt; if (out > 11 || (out > 1.5 && !radio.busy)) { out = 0; beep(700, 1.1, 0.02, 180); pilih('5.2', { front, utuh: utuh() }); host.win({ time: run.time, stars: [true, utuh(), run.hits <= 2] }) } }
  }
  const utuh = () => tembok ? tembok.hilang === 0 && !tembok.pernahHilang : Math.floor(terjun!.bungkusMax * KABIN + 1e-6) === 0
  function film() {
    const k = run.phase === 'selesai' ? (T ? AKHIR_T : AKHIR_J) + run.t : run.t
    if (run.phase === 'selesai') { const s = Math.sin(run.f.yaw + 0.9 + run.t * 0.05), c = Math.cos(run.f.yaw + 0.9 + run.t * 0.05); camera.position.set(run.f.pos.x + s * 44, run.f.pos.y + 7, run.f.pos.z + c * 44); camera.lookAt(p.copy(run.f.pos).add(v.set(0, 4, 0))); camera.fov = 46 } // Bayu sendirian, front yang satunya di radio
    else if (tembok) { const K = tembok.kapal; if (!lihat) lihat = K.clone(); const a = tembok.kapalYaw, m = Math.sin(a), c = Math.cos(a); camera.position.set(lihat.x - m * 330 + c * (250 - k * 16), lihat.y + 34 - k * 9, lihat.z - c * 330 - m * (250 - k * 16)); camera.position.y = Math.max(camera.position.y, heightAt(camera.position.x, camera.position.z) + 26); camera.lookAt(p.copy(K).setY(Math.max(K.y, lihat.y - 260) - 10)); camera.fov = 56 }
    else { const a = atN(HALANG.s - 420, -60); camera.position.set(a.x, 92 + k * 3, a.z); const h = atN(HALANG.s); camera.lookAt(p.set(h.x, 150 - 26 * Math.min(3, k), h.z)); camera.fov = 58 }
    const g = rig!.shake * rig!.shake * 5; camera.position.x += Math.sin(rig!.time * 61) * g; camera.position.y += Math.sin(rig!.time * 73) * g; rig!.lens(); rig!.reticle(false)
  }
  function draw() {
    const on = mode === 'main', live = on && run.hidup, { f } = run, sinema = on && (run.phase === 'karam' || run.phase === 'banjir' || run.phase === 'selesai'); if (sinema) film(); else if (on) rig!.chase()
    const cincin = G.cahaya.gambar(live ? run.cahaya : null, f.pos); if (on && !sinema) rig!.reticle(live && !cincin); alat.kelas('ms-film', sinema); alat.lewati.hidden = !sinema; G.draw(live && run.latih !== 1); alat.jam.hidden = true
    const penuh = run.phase === 'terbungkus' ? Math.min(1, run.t * 0.55) : 0; alat.amber.style.opacity = on ? Math.min(1, G.amber * 0.8 + penuh).toFixed(3) : '0'; alat.amber.style.setProperty('--in', `${Math.round(66 - penuh * 40)}%`)
    tanda.mulai(); if (!live) alat.tugas(null)
    else if (tembok) {
      const e = tembok, n = e.tanda.filter(Boolean).length, panas = e.menara.some((k, i) => k < 1 && e.diserang(i))
      if (e.phase === 'gelombang') alat.tugas(t('m52.tJaga'), Math.max(...e.menara.map(k => (k < 1 ? k : 0))), '', t('m52.menara', { n: 5 - e.hilang }), panas); else if (e.phase === 'rambat') alat.tugas(t('m52.tAkar'), 1 - (e.damar - MENARA[GERBANG]) / 3000, '', t('m52.akar', { n: e.akar.length }), true); else alat.tugas(t('m52.tBesar'), e.maju, '', t('m52.lubang', { n }), e.maju > 0.6)
      if (!e.latih) MENARA.forEach((s, i) => { const serang = e.diserang(i) && e.menara[i] < 1; if (!serang && !(e.phase === 'rambat' && i === GERBANG)) return; const a = atT(s); tanda.pasang(rig!, serang ? 'ms-big hot' : 'ms-big', p.set(a.x, punggung(s) + 60, a.z), serang ? t('m52.mMenara', { n: i + 1, k: Math.round(e.menara[i] * 100) }) : t('m52.mGerbang')) })
      for (const k of e.akar) if (k !== e.prey) tanda.pasang(rig!, 'ms-mark maju', p.copy(k.pos).setY(k.pos.y + 26), t('m52.mAkar'))
      if (e.phase === 'besar') { const b = e.bisa, j = [0, 1, 2].map(i => (e.tanda[i] ? 1e9 : e.lubang(i, p).distanceTo(f.pos))), dekat = j.indexOf(Math.min(...j)); for (let i = 0; i < 3; i++) if (!e.tanda[i]) { e.lubang(i, p); tanda.pasang(rig!, i === b ? 'ms-mark maju' : 'ms-mark', p, i === b ? t('m52.mTaruh') : i === dekat ? t('m52.mLubang') : '') } }
      if (e.latih === 1) { const a = atT(e.s + 420); tanda.pasang(rig!, 'ms-mark maju', p.set(a.x, punggung(e.s + 420) + 50, a.z), '') }
      $('flare').className = e.phase !== 'besar' ? 'wait' : e.bisa >= 0 ? 'now' : 'wait'; alat.kelas('b-suar', e.phase === 'besar')
    } else {
      const e = terjun!, n = e.penjaga.length; alat.tugas(t(e.phase === 'bendungan' ? 'm52.tBatu' : e.jalan ? 'm52.tKawal' : e.kabut === 2 && e.tumpah < 0 ? 'm52.tTebing' : e.aman ? 'm52.tSuruh' : 'm52.tBersih'), e.bungkus, t('m52.laras'), e.phase === 'bendungan' ? t('m52.sisaBatu', { n: e.jangkar.length }) : e.jalan ? '' : t('m52.kabut', { n: Math.round(e.tebal * 100) }), !e.tersembunyi && n > 0)
      tanda.pasang(rig!, e.tersembunyi ? 'ms-big' : 'ms-big hot', p.copy(e.larasPos).setY(e.larasPos.y + 24), t(e.tersembunyi ? 'm52.mLaras' : 'm52.mLihat')); if (e.batu && e.batu !== e.prey) tanda.pasang(rig!, 'ms-mark maju', p.copy(e.batu.pos), t('m52.mTebing')); e.jangkar.filter(k => k !== e.prey).forEach((k, i) => tanda.pasang(rig!, 'ms-mark maju', p.copy(k.pos), i ? '' : t('m52.mBatu')))
      if (e.jalan && !e.latih) { const a = atN(KABUT[e.kabut + 1][0] + 60); tanda.pasang(rig!, 'ms-mark', p.set(a.x, 90, a.z), t('m52.mKabut')) }
      $('flare').className = !e.bisaMaju ? 'wait' : e.aman && (!e.latih || e.latih === 3) ? 'now' : ''; alat.kelas('b-suar', e.phase === 'kawal'); alat.debu.style.opacity = (e.kabutDi(camera.position) * 0.42).toFixed(2)
    }
    if (run.latih) alat.tugas(null); tanda.selesai(); if (!on || sinema) alat.debu.style.opacity = '0'; rig!.draw(dingin); if (live && run.ring.cue && run.now && !f.rollWait) $('fire').className = 'now'; else if (live && f.rollWait > 0) $('fire').className = 'wait'
  }
  function begin(quick: boolean, from = 0) {
    const l = from === -1 || (!quick && from === 0 && !seen(LATIH[front]) && !q.has('pilot')); mode = 'main'; rig!.paused = false; out = gemuruh = 0; ucap = false; lihat = null; alat.ajar(null); run.reset(savedLevel(), Math.max(0, from)); input.top = input.used = false; jet.group.visible = true; G.cahaya.diam()
    rig!.snap(); rig!.clear(); if (!quick) rig!.forget(); hud.classList.add('on'); startMusic(); buzz(20); flyby(); if (l) run.mulaiLatihan(); else if (!from) msg(t(T ? 'm52.mulaiT' : 'm52.mulaiJ'), true, 3.5)
  }
  const api: MissionStage = {
    idle() { mode = 'latar'; water(0); rig.paused = false; hud.classList.remove('on'); alat.ajar(null); alat.lewati.hidden = true; rig.clear(); run.reset(savedLevel()); out = 0; G.cahaya.diam(); jet.group.visible = true; rig.snap(); rig.orbit(0, run.f.pos.y - 6) },
    start: (_, quick, from) => begin(quick, from || num('dari', 0)), retry: () => begin(true, run.checkpoint), pause(on) { rig.paused = on; if (on) water(0) },
  }
  const bot = (n: string | null) => { const h = HABITS_T[n ?? 'biasa'] ?? HABITS_T.biasa, act = { roll: () => { if (run.f.roll()) run.rolled() }, fire: misil, suar: khusus, maju: khusus }; return tembok ? pilotTembok(tembok, h, act) : pilotTerjun(terjun!, h, act) }
  const info = () => ({ misi: '5.2', front, pesawat, mode, phase: run.phase, time: +run.time.toFixed(1), t: +run.t.toFixed(1), s: Math.round(run.s), lat: Math.round(run.lat), y: Math.round(run.f.pos.y), hp: run.hp, hits: run.hits, dodged: run.dodged, downed: run.downed, foes: run.aktif.length, ammo: run.ammo, lock: +run.lock.toFixed(2), latih: run.latih, checkpoint: run.checkpoint, tti: +run.cahaya.tti.toFixed(2), yaw: +run.f.yaw.toFixed(2), ...(tembok ? { menara: tembok.menara.map(k => +k.toFixed(2)), rel: Math.round(tembok.rel), damar: Math.round(tembok.damar), maju: +tembok.maju.toFixed(2), tanda: tembok.tanda.filter(Boolean).length, gelombang: tembok.gelombang } : { kabut: terjun!.kabut, jalan: terjun!.jalan, laras: Math.round(terjun!.laras), bungkus: +terjun!.bungkus.toFixed(2), tebal: +terjun!.tebal.toFixed(2) }) })
  // &sejak=20 : bekukan di detik itu dari babak &dari. &tembak=0.6 : saat cincin. &film=2 : detik adegan akhir. &latih=2. &tumpah=1.5 : sesudah tebing retak pecah. &tanda=1 : sesudah suar pertama di kapal besar
  if (['sejak', 'tembak', 'film', 'latih', 'tumpah', 'tanda'].some(k => q.has(k))) {
    document.body.classList.add('ms-fly'); begin(true, q.has('latih') ? -1 : num('dari', 0)); const pilot = bot(q.get('pilot') ?? 'rapi'); host.fail = () => {}; host.win = () => {}
    return beku(rig, q, { maju: dt => { step(dt, pilot(dt)); if (run.hidup) rig.chase() }, draw, info, ambil: () => q.has('tembak') ? run.cahaya.live && run.cahaya.tti < num('tembak', 1) : q.has('film') ? run.phase === 'selesai' || ((run.phase === 'karam' || run.phase === 'banjir') && run.t >= num('film', 1)) : q.has('latih') ? run.latih === num('latih', 1) : q.has('tumpah') ? !!terjun && terjun.tumpah >= num('tumpah', 1) : q.has('tanda') ? !!tembok && tembok.tanda.filter(Boolean).length >= num('tanda', 1) : run.t >= num('sejak', 0) && run.checkpoint === num('dari', 0) })
  }
  auto = q.has('pilot') ? bot(q.get('pilot')) : null; api.idle(); void JANGKAR
  rig.run({ speed: num('cepat', 1), step: dt => step(dt, auto && mode === 'main' ? auto(dt) : input), frame: draw, playing: () => mode === 'main', quiet: () => mode === 'latar', burn: () => run.f.burn, state: info })
  return api
}
