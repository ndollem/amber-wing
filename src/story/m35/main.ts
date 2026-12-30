// Misi 3.5 Hujan di Sungai Nil: memimpin Cole, Hana, dan Mateo menjaga bendungan dan pompa. Aturannya di delta.ts, dunianya di nil.ts, gambarnya di pemandangan.ts.
import * as THREE from 'three'
import { level as savedLevel } from '../../difficulty'
import { onScreen } from '../../enemies'
import type { Input } from '../../flight'
import { onLang, t } from '../../i18n'
import { RAJAWALI } from '../../pesawat/fase3/besar'
import { makeRing } from '../../ring'
import { beep, boom, buzz, danger, flyby, hurtSound, startMusic, water } from '../../sound'
import { $ } from '../../stage'
import { cincin } from '../../tombol'
import { heightAt } from '../../world'
import type { MissionHost, MissionStage } from '../missions'
import { PipitEngine } from '../pipit'
import { WHO } from '../radio'
import { markSeen, seen, tambahJatuh } from '../save'
import { makeRig } from '../rig'
import { kawan } from '../skuadron'
import { ABA, BOM, Delta, HABITS, TANYA, TEMPAT, TIPIS, UMPAN, makePilot, tampak, type Pos, type Siapa } from './delta'
import { GAMBAR } from './gambar'
import { BENDUNGAN, BOTOL, POMPA, delta, gundul } from './nil'
import { makeDelta } from './pemandangan'

const REGU: Siapa[] = ['cole', 'hana', 'mateo'], ATAS = { tinggi: 330, depan: 78, fov: 52 }, TEMPATNYA: Pos[] = ['hulu', 'hilir'], NAMA = (s: string) => s[0].toUpperCase() + s.slice(1), SIFAT = { cole: 'm35.sCole', hana: 'm35.sHana', mateo: 'm35.sMateo' } as const, LATIH = '3.5-latihan'

export function load(host: MissionHost): MissionStage | null {
  const { radio, signal } = host, q = new URLSearchParams(location.search), num = (k: string, d: number) => Number(q.get(k) ?? d)
  let mode: 'latar' | 'main' = 'latar', out = 0, beepT = 0, inside = false, alarm = false, siap = false, hujan = 1, bolt = 4, guruh = -1, mesin = -1, dipakai = false, lihat = 0, lihatT = 0, langkah3b = false
  const run = new Delta(savedLevel()), cold = new PipitEngine()
  const rig = makeRig(host, { shape: delta, bare: gundul, dune: { h: 90, x: 6200, z: 6200, r: 9500 }, skin: RAJAWALI, size: 1, theme: 'badai', flight: () => run.f, canRoll: () => false, swing: () => mode === 'main' && run.elak(), missile: lepas, urgent: () => !!run.shot?.live && run.shot.tti < 2.6 })
  if (!rig) return null
  const { scene, uniforms, jet, fx, input, msg, say } = rig, view = makeDelta(scene, uniforms, fx), jets = { cole: kawan(scene, uniforms, 'cole'), hana: kawan(scene, uniforms, 'hana'), mateo: kawan(scene, uniforms, 'mateo') }, zainab = kawan(scene, uniforms, 'zainab'); uniforms.uClear.value = 0.3
  const rings: Record<string, ReturnType<typeof makeRing>> = {}, ringOf = () => (rings[run.level] ??= (() => { const r = makeRing(uniforms, run.tune); r.ring.frustumCulled = false; r.ring.renderOrder = 12; r.ring.visible = false; scene.add(r.ring); return r })())
  const glow = (a: number, b: number, c: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(a, b, c, THREE.LinearSRGBColorSpace), toneMapped: false }), orb = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), glow(1, 0.93, 0.7)), halo = new THREE.Mesh(orb.geometry, glow(0.95, 0.62, 0.17)); halo.material.side = THREE.BackSide; halo.scale.setScalar(1.7); orb.scale.setScalar(4); orb.add(halo); orb.visible = false; scene.add(orb)
  document.body.classList.add('ms-hold', 'ms-delta'); radio.patient = true
  const nama = [['fire', 'm34.elak', 'btn.roll'], ['missile', 'm34.bom', 'btn.missile']].map(([id, baru, lama]) => ({ n: $(id).querySelector('.tb-nama')!, baru, lama }))

  // --- HUD: dua tempat yang dijaga, tiga tombol kawan, dan tombol Ulangi
  const el = (tag: string, cls = '') => { const n = document.createElement(tag); n.className = cls; return n }, tulis = (n: Element, w: string) => { if (n.textContent !== w) n.textContent = w }, p = new THREE.Vector3(), back = new THREE.Vector3(), eul = new THREE.Euler(0, 0, 0, 'YXZ')
  const papan = el('div', 'ms-dua'), baris = TEMPATNYA.map(k => { const n = el('div'), i = el('span', 'gb'), b = el('b'), u = el('em'), m = el('i'), c = el('small'); i.innerHTML = GAMBAR[k]; n.append(i, b, u, m, c); papan.append(n); return { k, n, b, u, m, c } }), tanda = TEMPATNYA.map(k => { const n = el('span', 'ms-tempat'); n.innerHTML = GAMBAR[k]; n.append(el('b')); return n }), foes = Array.from({ length: 18 }, () => el('span', 'ms-foe')), giring = el('span', 'ms-mark maju')
  const tim = el('div', 'ms-regu'), chip = REGU.map(s => { const b = el('button') as HTMLButtonElement, w = el('b'), g = el('span', 'gb'), n = el('small'), x = el('em'); b.type = 'button'; b.dataset.siapa = s; b.style.setProperty('--who', WHO[s.toUpperCase() as 'COLE'].color); tulis(w, NAMA(s)); b.append(w, g, n, x); tim.append(b)
    b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (mode !== 'main' || rig.paused || run.latih === 1) return; if (run.suruh(s)) dipakai = true }, { signal }); b.addEventListener('click', e => { e.stopPropagation(); if (e.detail === 0 && mode === 'main' && run.suruh(s)) dipakai = true }, { signal }); return { s, b, g, n, x, di: '' } })
  const ulangi = el('button', 'ms-ulangi') as HTMLButtonElement, sisa = el('i'), ket = el('b'), ket2 = el('small'); ulangi.type = 'button'; ulangi.innerHTML = '<svg viewBox="0 0 20 18" shape-rendering="crispEdges"><path fill="#f3e8da" d="M2 1h16v11H9l-4 4v-4H2z"/><path fill="#1c1e39" d="M8 3h4v1h1v3h-1v1h-1v1H9V7h1V6h1V5H9v1H7V4h1zM9 10h2v1H9z"/></svg>'; ulangi.append(ket, ket2, sisa); ulangi.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (mode === 'main' && !rig.paused) run.bertanya() }, { signal }); ulangi.addEventListener('click', e => { if (e.detail === 0 && mode === 'main') run.bertanya() }, { signal })
  $('ms-world').replaceChildren(...foes, ...tanda, giring, papan); // papan latihan: satu langkah pada satu waktu, di tempat radio biasanya tampil
  const ajar = el('div', 'ms-ajar'), aKe = el('small'), aJudul = el('b'), aIsi = el('span'), aLanjut = el('button', 'go') as HTMLButtonElement, aLewat = el('button') as HTMLButtonElement; ajar.hidden = true; ajar.setAttribute('role', 'status'); ajar.append(aKe, aJudul, aIsi, aLanjut, aLewat)
  for (const [b, f] of [[aLanjut, () => { if (run.latih !== 1) return; beep(660, 0.08, 0.04, 880); if (lihat === 0) { lihat = 1; lihatT = 0; tulisAjar() } else run.lanjutLatihan() }], [aLewat, () => { if (run.latih) { markSeen(LATIH); run.selesaiLatihan() } }]] as const) { b.type = 'button'; b.addEventListener('pointerdown', e => e.stopPropagation(), { signal }); b.addEventListener('click', e => { e.stopPropagation(); if (mode === 'main' && !rig.paused) f() }, { signal }) }
  function tulisAjar() {
    const n = run.latih; ajar.hidden = !n || mode !== 'main'; if (!n) return; const k = run.penjaga, siapa = NAMA(k.siapa), di = t(`m35.${k.di}`), a = n === 1 ? (lihat ? 'l1b' : 'l1a') : n === 2 ? (run.beres ? 'l2ok' : 'l2') : n === 3 ? (run.beres ? 'l3ok' : langkah3b ? 'l3b' : 'l3') : run.beres ? 'l4ok' : ringkas ? 'l4c' : 'l4', o = n === 2 && pindahan ? { siapa: NAMA(pindahan.siapa), di: t(`m35.${pindahan.di}`) } : n === 3 && run.beres ? { siapa: NAMA(penembak), di } : { siapa, di }
    ajar.classList.toggle('beres', run.beres); tulis(aKe, t('m35.l', { n })); tulis(aJudul, t(`m35.${a}` as 'm35.l1a', o)); aIsi.hidden = a === 'l4c'; if (!aIsi.hidden) tulis(aIsi, t(`m35.${a}s` as 'm35.l1as', o)); tulis(aLanjut, t('m35.lanjut')); tulis(aLewat, t('m35.lewati')); aLanjut.hidden = n !== 1
  }
  /** dari atas, papannya dipendekkan supaya kapal dan bidikannya terlihat */ let ringkas = false
  let pindahan: { siapa: Siapa; di: Pos } | null = null, penembak: Siapa = 'cole'
  document.body.append(tim, ulangi, ajar)
  const tulisSemua = () => { for (const k of nama) { k.n.textContent = t(k.baru as 'm34.elak'); k.n.classList.remove('kenal') } baris.forEach(b => tulis(b.b, t(`m35.${b.k}`))); tulis(ket, t('m35.ulangi')); tulis(ket2, t('m35.tanyaCole')); for (const k of chip) k.di = ''; tulisAjar() }; onLang(tulisSemua, signal); tulisSemua()
  signal.addEventListener('abort', () => { tim.remove(); ulangi.remove(); ajar.remove(); for (let i = 1; i < 5; i++) document.body.classList.remove(`ms-lat${i}`); document.body.classList.remove('ms-hold', 'ms-delta', 'ms-ring', 'ms-film'); danger(false); water(0); radio.patient = false; for (const k of nama) k.n.textContent = t(k.lama as 'btn.roll') })
  const hud = $('ms-hud'), isi = cincin('missile', BOM)

  /** penanda di tepi layar: jangan sampai tertutup radio di atas atau tombol kawan di bawah */
  const tepi = (n: HTMLElement, at: THREE.Vector3) => { rig!.pin(n, at, true, [190, 110]); const sisi = n.offsetWidth / 2 + 6; n.style.transform = n.style.transform.replace(/translate\((-?[\d.]+)px/, (_, x) => `translate(${Math.min(innerWidth - sisi, Math.max(sisi, Number(x)))}px`).replace(/, ?(-?[\d.]+)px\)/, (_, y) => `,${Math.min(innerHeight - 122, Math.max(run.latih ? 158 : 108, Number(y)))}px)`) }
  function lepas() { if (mode !== 'main' || rig!.paused) return; if (!run.lepas()) beep(220, 0.1, 0.04) }
  run.on = {
    latih: () => { lihat = 0; lihatT = 0; langkah3b = false; pindahan = null; tulisAjar(); beep(620, 0.12, 0.05, 780) }, beres: () => { tulisAjar(); beep(880, 0.14, 0.05, 1320); buzz(40) },
    siap: () => { markSeen(LATIH); tulisAjar(); for (const k of chip) k.di = ''; fx.step(0); msg(t('m35.awal'), true, 4); beep(520, 0.2, 0.05, 1040); buzz([40, 40, 80]) },
    mulai: () => say(['3.5-04', '3.5-05']), ajar: () => { if (!dipakai) msg(t('m35.ajar'), true, 6) },
    aba: () => { say(['3.5-06'], true); mesin = 3.2; beep(520, 0.16, 0.05, 700); beep(700, 0.16, 0.05, 520) }, jawab: () => { mesin = -1; $('msg').textContent = ''; say(['3.5-07', '3.5-08'], true); beep(880, 0.12, 0.05, 1320); buzz(30) }, diam: () => { mesin = -1 },
    hana: () => say(['3.5-09'], true), hilir: () => { say(['3.5-10'], true); msg(t('m35.semua'), true, 4) },
    wave: (ke, n, b) => { beep(392, 0.25, 0.05, 523); if (run.time < UMPAN) msg(t(b ? 'm35.besar' : 'm35.datang', { n, di: t(`m35.${ke}`) }), false, 2.8); else if (ke === 'hilir') msg(t(b ? 'm35.besar' : 'm35.datang', { n, di: t('m35.hilir') }), false, 2.8) },
    pindah: k => { if (run.latih === 2) pindahan = { siapa: k.siapa, di: k.di }; beep(k.di === 'hulu' ? 620 : 520, 0.09, 0.05, k.di === 'hulu' ? 880 : 380); buzz(20) },
    tembak: (s, e) => { penembak = s; const o = jets[s].group.position; view.tembak(o, e.pos); beep(300, 0.12, 0.03, 90) },
    down: (e, oleh) => { tambahJatuh(); view.shatter(e); if (oleh === 'bom') { fx.kill(e.pos); if (!run.latih) msg(t('m35.karam'), true, 1.6) } else fx.air(e.pos.x, e.pos.y, e.pos.z); boom(e.besar ? 'kill' : 'air', [e.pos.x, e.pos.y, e.pos.z]) },
    pancing: n => { beep(660 + n * 90, 0.12, 0.04, 990 + n * 90); if (run.latih) { langkah3b = true; tulisAjar() } else if (n === 1 && !rig.talking) msg(t('m35.pancing'), true, 2.2) },
    fire: () => { beepT = 0; inside = false; beep(392, 0.4, 0.05, 523) }, dodge: () => { flyby(); beep(880, 0.16, 0.05, 1760); buzz(30) }, hit: () => { hurtSound(); rig.shake = 0.9; buzz([120, 50, 160]); msg(t('m35.oleng'), false, 1.8) },
    bom: () => { beep(640, 1.7, 0.022, 210); buzz(25) }, ledak: b => { if (heightAt(b.pos.x, b.pos.z) < 1) fx.water(b.pos.x, b.pos.z); else fx.land(b.pos.x, b.pos.y, b.pos.z); rig.shake = Math.max(rig.shake, 0.22); buzz(40) },
    rusak: k => { beep(262, 0.5, 0.045, 196); if (!rig.talking) { const besar = run.foes.some(e => e.ke === k && e.besar && e.state === 'kerja'), kecil = run.foes.some(e => e.ke === k && !e.besar && e.state === 'kerja'); msg(t(besar && !kecil ? 'm35.rusakBesar' : 'm35.rusak', { di: t(`m35.${k}`) }), false, 2.6) } },
    fail: () => { radio.clear(); out = -2.8; beep(262, 1.8, 0.05, 131) }, menang: () => { say(['3.5-11'], true) }, out: () => { host.scene.warm('3.5-tutup', true); out = 0.01; hud.classList.remove('on'); beep(880, 0.2, 0.05, 1760); buzz([40, 40, 80]) },
  }
  /** kawan berputar di atas tempat yang dijaganya; Zainab di belakang formasi, hanya menonton */
  function terbang(dt: number) {
    const T = rig!.time, { f } = run, gerak = (j: (typeof jets)['cole'], cepat: number) => { const o = j.group.position; back.copy(o); const jauh = o.distanceTo(p) > 4600; if (jauh || !dt) o.copy(p); else { p.sub(o); const L = p.length(), m = Math.min(L, (cepat + L * 0.4) * dt); if (L > 0.01) o.addScaledVector(p, m / L) } if (dt && !jauh) { const dx = o.x - back.x, dz = o.z - back.z, h = Math.hypot(dx, dz) / dt; if (h > 12) { const yaw = Math.atan2(-dx, -dz), r = Math.atan2(Math.sin(yaw - j.group.rotation.y), Math.cos(yaw - j.group.rotation.y)); j.group.rotation.copy(eul.set(0, j.group.rotation.y + r * (1 - Math.exp(-4 * dt)), j.group.rotation.z + (THREE.MathUtils.clamp(r * 3, -0.9, 0.9) - j.group.rotation.z) * (1 - Math.exp(-3 * dt)))) } } j.group.visible = mode === 'main'; j.trail.visible = false; j.trailStep(dt); j.u.uBurn.value = 0.4; j.u.uGround.value.y = Math.max(0, heightAt(o.x, o.z)) }
    run.kawan.forEach((k, i) => { const c = run.pusat(k), a = T * 0.42 + i * 2.1, R = 250 + i * 24; p.set(c.x + Math.cos(a) * R, 190 + i * 26, c.z + Math.sin(a) * R * 0.8); gerak(jets[k.siapa], 120) })
    p.set(f.pos.x + Math.sin(f.yaw) * 210 + Math.cos(f.yaw) * 85, f.pos.y + 34, f.pos.z + Math.cos(f.yaw) * 210 - Math.sin(f.yaw) * 85); gerak(zainab, 100); if (run.atas > 0.5) zainab.group.visible = false
  }
  function step(dt: number, inp: Input) {
    const { f } = run; if (hujan > 0.3 && (bolt -= dt) < 0) { bolt = 7 + Math.random() * 8; const a = Math.random() * 6.28; uniforms.uFlash.value.set(f.pos.x + Math.cos(a) * 1500, 420, f.pos.z + Math.sin(a) * 1500, 0.55); guruh = 1.9 } if (guruh > 0 && (guruh -= dt) <= 0) boom('kill', [f.pos.x + 2100, 300, f.pos.z + 900])
    if (mode === 'latar') { rig!.orbit(dt, f.pos.y - 6); rig!.pose(dt); jet.trail.visible = false; terbang(dt); view.step(run, dt, rig!.time, 0.8); fx.step(dt); return }
    if (run.latih === 1 && !(auto && lihatT > 0.4)) { lihatT += dt; view.step(run, dt, rig!.time, hujan, lihat ? 0 : 0.62 * Math.min(1, Math.max(0, (lihatT - 0.8) / 3.2))); fx.step(dt); terbang(dt); return }
    run.step(dt, inp); rig!.pose(dt); jet.group.rotation.z += run.lean + (run.oleng ? 0.2 * Math.sin(rig!.time * 7) * Math.min(1, run.oleng) : 0); jet.trail.visible = false; rig!.tick(dt); terbang(dt)
    hujan += ((run.phase === 'selesai' ? 0 : 1) - hujan) * Math.min(1, dt * 0.35); uniforms.uClear.value += ((run.phase === 'selesai' ? 1 : 0.3) - uniforms.uClear.value) * Math.min(1, dt * 0.5); siap = view.step(run, dt, rig!.time, hujan); water(0.05 + 0.05 * hujan)
    if (mesin > 0 && (mesin -= dt) <= 0) { mesin = -1; if (run.ulangi > 0) msg(t('m35.mesin'), false, run.ulangi) }
    const n = run.shot; orb.visible = !!n; if (n) { orb.position.copy(n.pos); if (Math.random() < 0.6) fx.flare(n.pos) } if (!!n?.live !== alarm) danger((alarm = !!n?.live))
    if (n?.live) { if ((beepT -= dt) < 0) { beepT = run.now ? 0.075 : Math.min(0.5, Math.max(0.11, n.tti * 0.2)); if (run.now) beep(1760, 0.055, 0.06); else beep(880, 0.05, 0.035) } if (run.now && !inside) { inside = true; buzz(70) } }
    if (out < 0 && (out += dt) >= 0) { out = 0; radio.clear(); hud.classList.remove('on'); host.fail(0, run.hilang === 'hulu' ? 'm35.gagalHulu' : 'm35.gagalHilir', run.checkpoint ? (`m35.a${run.checkpoint}` as 'm35.a1') : undefined) }
    else if (out > 0 && (out += dt) > 6 && (out > 13 || !radio.busy)) { out = 0; host.win({ time: run.time, stars: [true, run.parah.hulu <= TIPIS && run.parah.hilir <= TIPIS, run.tanya] }) }
  }

  const chaseP = new THREE.Vector3(), chaseQ = new THREE.Quaternion(), topP = new THREE.Vector3(), topQ = new THREE.Quaternion(), kompas = { yaw: 0 }
  function draw() {
    const on = mode === 'main', live = on && run.flying, { f } = run, { pin, camera } = rig!, ringing = live && !!run.shot?.live && run.shot.tti < 2.6, k = run.atas * run.atas * (3 - 2 * run.atas)
    for (let i = 1; i < 5; i++) document.body.classList.toggle(`ms-lat${i}`, on && run.latih === i); if (!on || !run.latih) ajar.hidden = true
    const menatap = on && run.latih === 1; if (menatap) { const c = camera, D = lihat ? POMPA : BENDUNGAN, a = 0.5 + lihatT * 0.05, R = lihat ? 420 : 560; c.position.set(D.x + Math.sin(a) * R * (lihat ? -1 : 0.7), 190, D.z - Math.cos(a) * R); c.lookAt(p.set(D.x, lihat ? 74 : 96, D.z)); c.fov = 46; rig!.lens(); rig!.reticle(false) }
    else if (on) {
      rig!.chase(); const c = camera; back.set(0, 0, 1).applyQuaternion(c.quaternion); c.position.addScaledVector(back, 34); c.position.y = Math.max(c.position.y + 8, heightAt(c.position.x, c.position.z) + 6); c.rotateX(-0.12)
      if (k > 0) { chaseP.copy(c.position); chaseQ.copy(c.quaternion); const g = rig!.shake * rig!.shake * 3, d = Math.atan2(Math.sin(f.yaw - kompas.yaw), Math.cos(f.yaw - kompas.yaw)); kompas.yaw += d * 0.12; topP.set(f.pos.x - Math.sin(kompas.yaw) * ATAS.depan + Math.sin(rig!.time * 61) * g, f.pos.y + ATAS.tinggi, f.pos.z - Math.cos(kompas.yaw) * ATAS.depan + Math.sin(rig!.time * 73) * g); topQ.setFromEuler(eul.set(-Math.PI / 2, kompas.yaw, 0)); c.position.lerpVectors(chaseP, topP, k); c.quaternion.slerpQuaternions(chaseQ, topQ, k); c.fov += (ATAS.fov - c.fov) * k } else kompas.yaw = f.yaw
      rig!.lens(); rig!.reticle(live && !ringing && k < 0.05)
    }
    document.body.classList.toggle('ms-ring', ringing); document.body.classList.toggle('ms-film', on && run.phase === 'selesai'); papan.hidden = !live; tim.hidden = !live || run.latih === 1; jet.group.visible = !menatap
    for (const b of baris) { const demo = menatap && !lihat && b.k === 'hulu' ? 0.62 * Math.min(1, Math.max(0, (lihatT - 0.8) / 3.2)) : 0, r = Math.max(demo, tampak(run.rusak[b.k])), n = run.latih ? run.foes.filter(e => e.besar && e.ke === b.k && e.state !== 'jatuh').length : run.hitung(b.k); tulis(b.u, `${Math.round(r * 100)}%`); b.n.classList.toggle('sorot', menatap && (b.k === 'hilir') === !!lihat); b.m.style.setProperty('--k', `${Math.round(r * 100)}%`); const kerja = run.foes.some(e => e.ke === b.k && e.state === 'kerja' && !e.palsu); b.n.classList.toggle('hot', kerja); tulis(b.c, kerja ? t(n === 1 ? 'm35.diserang1' : 'm35.diserang', { n }) : n ? t(n === 1 ? 'm35.kapal1' : 'm35.kapal', { n }) : t('m35.aman')) }
    tanda.forEach((n, i) => { const q = TEMPAT[TEMPATNYA[i]]; n.hidden = !live || menatap || ringing || k > 0.5 || (!run.beres && !!run.tuju && (run.latih === 4 || (!!run.tuju.siapa && run.tuju.x === q.x))) || (run.botol && !i); if (!n.hidden) { tepi(n, p.set(q.x, 120, q.z)); tulis(n.lastElementChild!, `${t(`m35.${TEMPATNYA[i]}`)} ${(Math.hypot(q.x - f.pos.x, q.z - f.pos.z) / 1000).toFixed(1)} km`); n.classList.toggle('hot', baris[i].n.classList.contains('hot')) } })
    const tuju = live && !run.beres ? run.tuju : null; if (ringkas !== (run.latih === 4 && k > 0.4)) { ringkas = !ringkas; tulisAjar() } if (tuju) { giring.hidden = k > 0.3; tulis(giring, tuju.siapa ? t('m35.keKawan', { siapa: NAMA(tuju.siapa) }) : t(run.latih === 4 ? 'm35.bomIni' : 'm35.dekati')); tepi(giring, p.set(tuju.x, tuju.siapa ? 150 : run.latih === 4 ? 70 : 200, tuju.z)) } else giring.hidden = !live || !run.botol || ringing; if (!tuju && !giring.hidden) { tulis(giring, t('m35.giring')); tepi(giring, p.set(BOTOL.x, 150, BOTOL.z)) }
    chip.forEach(c => { const m = run.kawan.find(k => k.siapa === c.s)!, di = `${m.di}${m.jalan > 0}`; if (c.di !== di) { c.di = di; c.g.innerHTML = GAMBAR[m.di]; tulis(c.n, t(`m35.${m.di}`)); tulis(c.x, t(m.jalan > 0 ? 'm35.jalan' : SIFAT[c.s])); c.b.classList.toggle('jalan', m.jalan > 0); c.b.setAttribute('aria-label', t('m35.kawan', { siapa: NAMA(c.s), di: t(`m35.${m.di}`) })) } }); chip.forEach(c => c.b.classList.toggle('ini', live && run.latih === 2 && !run.beres && c.s === 'hana')); tim.classList.toggle('baru', live && !run.latih && !dipakai && !run.perintah && run.time > 12)
    ulangi.hidden = !live || run.ulangi <= 0; if (!ulangi.hidden) sisa.style.setProperty('--k', `${(run.ulangi / TANYA) * 100}%`)
    foes.forEach((n, i) => { const e = run.foes[i]; if (!live || !e || e.state === 'jatuh' || e.state === 'pergi' || (e.palsu && run.time > UMPAN + 7) || p.copy(e.pos).distanceTo(f.pos) > 1700) { n.hidden = true; return } pin(n, p, e.state === 'kejar', [190, 96]); n.classList.toggle('kerja', e.state === 'kerja'); n.classList.toggle('besar', e.besar) })
    isi(run.ammo, run.reload); $('missile').className = !live ? 'wait' : run.ammo ? (siap && k > 0.3 ? 'now' : run.sasaran ? '' : 'wait') : 'wait'
    const r = ringOf(); for (const q in rings) rings[q].ring.visible = false; if (ringing) { r.ring.visible = true; onScreen(camera, f.pos, back); r.uniforms.uAt.value.set(back.x, back.y); r.uniforms.uTti.value = Math.max(0, run.shot!.tti) }
    jet.uSize.value = 13; rig!.draw(cold); if (live && run.wait > 0) $('fire').className = 'wait'; else if (live && run.tune.cue && run.now && run.hits > 0) $('fire').className = 'now'
  }
  function begin(quick: boolean, from = 0, latihan = false) {
    mode = 'main'; rig!.paused = false; out = 0; mesin = -1; hujan = 1; uniforms.uClear.value = 0.3; run.reset(savedLevel(), from); input.top = false; input.used = false; jet.group.visible = true; orb.visible = false; kompas.yaw = run.f.yaw; if (!from) dipakai = quick && dipakai
    rig!.snap(); rig!.clear(); if (!quick) rig!.forget(); hud.classList.add('on'); startMusic(); buzz(20); if (from < 1 && latihan) { run.mulaiLatihan(); tulisAjar() } else msg(t('m35.awal'), true, 4)
  }
  const api: MissionStage = {
    idle() { mode = 'latar'; water(0); rig.paused = false; hud.classList.remove('on'); rig.clear(); run.reset(savedLevel()); out = 0; orb.visible = false; jet.group.visible = true; tim.hidden = ulangi.hidden = papan.hidden = ajar.hidden = true; if (alarm) danger((alarm = false)); rig.snap(); rig.orbit(0, run.f.pos.y - 6) },
    start: (_, quick, from) => begin(quick, num('dari', 0), from === -1 || q.has('latihan') || (!quick && !q.has('langsung') && !seen(LATIH))), retry: () => begin(true, run.checkpoint), pause(on) { rig.paused = on; if (on) water(0) },
  }
  const bot = (name: string | null) => makePilot(run, HABITS[name ?? 'biasa'] ?? HABITS.biasa)
  let auto: ReturnType<typeof bot> | null = null
  // ?misi=3.5&langsung=1&dari=1 : mulai menjelang aba-aba Cole (2 = serangan pengalih). &sejak=30 : bekukan gambar di detik ke-30. &aba=4 : 4 detik sesudah aba-aba. &botol=6 : 6 detik sesudah bertanya. &sauh=1 : kapal besar di bidikan. &tembak=0.6 : saat cincin. &akhir=3 : sesudah selesai
  if (['sejak', 'aba', 'botol', 'sauh', 'tembak', 'akhir', 'latih'].some(k => q.has(k))) {
    document.body.classList.add('ms-fly'); begin(false, num('dari', 0), q.has('latih')); const pilot = bot(q.get('pilot') ?? 'rapi'); host.fail = () => {}; host.win = () => {}; const maju = () => { rig.time = uniforms.uTime.value += 1 / 60; step(1 / 60, pilot(1 / 60)) }; let sudah = -1
    const L = q.get('latih')?.split('.').map(Number); if (L?.[0] === 1) { lihat = L[1] ? 1 : 0; tulisAjar(); for (let i = 0; i < 200; i++) { lihatT += 1 / 60; view.step(run, 1 / 60, rig.time, 1, lihat ? 0 : 0.6) } }
    for (let i = 0; i < 60 * 400 && L?.[0] !== 1; i++) { if (run.latih === 1) run.lanjutLatihan(); maju(); if (L && run.latih === L[0] && (L[1] === 2 ? run.beres && run.latihT > 0.5 : L[1] === 1 ? langkah3b && run.latihT > num('detik', 2) : run.latihT > num('detik', 2))) break; if (L) { if (i % 6 === 0) rig.chase(); continue } if (i % 6 === 0) rig.chase(); if (run.botol && sudah < 0) sudah = run.time; if (q.has('aba') ? run.time >= ABA + num('aba', 4) : q.has('botol') ? sudah > 0 && run.time > sudah + num('botol', 6) : q.has('sauh') ? run.atas > 0.95 && (siap || num('sauh', 1) > 1) : q.has('tembak') ? !!run.shot?.live && run.shot.tti < num('tembak', 1) : q.has('akhir') ? run.phase === 'selesai' && run.t > num('akhir', 3) : run.time >= num('sejak', 0)) break }
    addEventListener('uji-maju', () => { for (let i = 0; i < 3; i++) maju(); draw() })
    kompas.yaw = run.f.yaw; draw(); if (q.has('lihat')) { const [x, y, z, a, b, c] = q.get('lihat')!.split(',').map(Number); rig.camera.position.set(x, y, z); rig.camera.lookAt(a, b, c); rig.camera.fov = 50; rig.lens(); rig.draw(cold) }
    document.body.dataset.ready = JSON.stringify({ phase: run.phase, time: Math.round(run.time), rusak: [run.rusak.hulu, run.rusak.hilir].map(x => +x.toFixed(2)), foes: run.foes.length, tail: run.tail, latih: run.latih, kawan: run.kawan.map(k => k.di).join(), tanya: run.tanya, tris: rig.renderer.info.render.triangles, calls: rig.renderer.info.render.calls }); return { idle() {}, start() {}, retry() {}, pause() {} }
  }
  auto = q.has('pilot') ? bot(q.get('pilot')) : null; api.idle()
  rig.run({
    speed: num('cepat', 1), step: dt => step(dt, auto && mode === 'main' ? auto(dt) : input), frame: draw, playing: () => mode === 'main', quiet: () => mode === 'latar' || run.phase === 'selesai', burn: () => run.f.burn * 0.6, top: () => run.atas,
    state: () => ({ misi: '3.5', latih: run.latih, beres: run.beres, mode, phase: run.phase, time: +run.time.toFixed(1), hulu: +run.rusak.hulu.toFixed(2), hilir: +run.rusak.hilir.toFixed(2), kawan: run.kawan.map(k => (k.di === 'hulu' ? 'U' : 'I')).join(''), ulangi: +run.ulangi.toFixed(1), tanya: run.tanya, foes: run.foes.length, tail: run.tail, downed: run.downed, dibom: run.dibom, hits: run.hits, dodged: run.dodged, atas: +run.atas.toFixed(2), checkpoint: run.checkpoint, yaw: +run.f.yaw.toFixed(2) }),
  })
  return api
}
