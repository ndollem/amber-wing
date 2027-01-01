// Misi 4.2 Tamu Tak Diundang: tiga pos di puncak tepui, penyergapan, bertahan dari Cermin, lalu keluar lewat air terjun. Aturannya di sergap.ts, dunianya di tepui.ts, gambarnya di pemandangan.ts.
import { searah } from '../searah'
import * as THREE from 'three'
import { level as savedLevel } from '../../difficulty'
import type { Input } from '../../flight'
import { onLang, t } from '../../i18n'
import { WALET_DAMAR } from '../../pesawat/fase4/walet'
import { SUN, heightAt, smooth } from '../../world'
import { beep, boom, buzz, hurtSound, startMusic, water } from '../../sound'
import { $ } from '../../stage'
import { tombolKecil } from '../../tombol'
import { inMirror, makeMirror } from '../mirror'
import { tambahJatuh } from '../save'
import type { MissionHost, MissionStage } from '../missions'
import { PipitEngine } from '../pipit'
import { makeRig } from '../rig'
import { SKUADRON, kawan } from '../skuadron'
import { makeLayarTempur } from '../tempur-layar'
import { makeCermin, makeTepui } from './pemandangan'
import { BERTAHAN, FILM, HABITS, NAMA, Sergap, TIBA, makePilot } from './sergap'
import { CELAH, TERJUN, tepui } from './tepui'

const SISI: [number, number] = [178, 118], WARNA = { zainab: '#ffd766', cole: '#8fd0ff', mateo: '#ff9a5a', hana: '#f3e8da' }
export function load(host: MissionHost): MissionStage | null {
  const { radio, signal } = host, q = new URLSearchParams(location.search), num = (k: string, d: number) => Number(q.get(k) ?? d)
  let mode: 'latar' | 'main' = 'latar', out = 0, putih = 0
  const g = new Sergap(savedLevel()), cold = new PipitEngine()
  const rig = makeRig(host, { shape: tepui, bare: () => false, skin: { ...WALET_DAMAR, mesin: [] }, size: 1.45, flight: () => g.f, canRoll: () => mode === 'main' && g.terbang, rolled: () => g.T.rolled(), missile, urgent: () => !!g.T.shot?.live && g.T.shot.tti < 2.6 })
  if (!rig) return null
  const { scene, uniforms, jet, fx, input, msg, say, camera } = rig, view = makeTepui(scene, uniforms, fx), cermin = makeCermin(scene, uniforms), layar = makeLayarTempur(rig, () => g.T), mirror = makeMirror(scene, uniforms, [scene.children[0]]), teman = NAMA.map(n => { const k = kawan(scene, uniforms, n); inMirror(k.group); return k }), u = jet.u as typeof jet.u & Record<'uSayapLuar' | 'uDamar' | 'uLiar' | 'uTarik', { value: number }>
  document.body.classList.add('ms-tepui', 'ms-lawan'); radio.patient = true; signal.addEventListener('abort', () => { document.body.classList.remove('ms-tepui', 'ms-lawan', 'ms-film', 'ms-ring', 'ms-hunted'); layar.bersih(); water(0); radio.patient = false; $('rear').className = 'ngarai' })

  const el = (tag: string, cls = '') => { const n = document.createElement(tag); n.className = cls; return n }, tulis = (n: Element, w: string) => { if (n.textContent !== w) n.textContent = w }, v = new THREE.Vector3(), aim = new THREE.Vector3(), m4 = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0)
  const panel = el('div', 'ms-task ms-atas'), judul = el('b'), isi = el('small'), bar = el('i'), barIsi = el('span'), hitam = el('span', 'ms-black'), terang = el('span', 'ms-putih'), tuju = el('span', 'ms-mark maju ms-arrow'), skip = document.createElement('button'); bar.append(barIsi); panel.append(judul, bar, isi)
  const label = NAMA.map(n => { const a = el('span', 'ms-tag ms-arrow'), b = el('u'), c = el('b'); a.style.setProperty('--who', WARNA[n]); b.textContent = n[0].toUpperCase() + n.slice(1); a.append(b, c); return { a, c } })
  skip.type = 'button'; skip.className = 'ms-skip'; tombolKecil(skip, 'lewati', 'story.skip'); skip.hidden = true; skip.addEventListener('click', () => { if (g.film && !rig.paused) { radio.clear(); g.lewatiFilm() } }, { signal })
  $('ms-world').replaceChildren(terang, hitam, ...layar.nodes, ...label.map(l => l.a), tuju, panel, skip); const hud = $('ms-hud'); onLang(() => {}, signal)
  function missile() { if (mode === 'main' && !rig!.paused && g.tempur) layar.tembak() }
  const nama = (k: { nama: string }) => k.nama[0].toUpperCase() + k.nama.slice(1), sisi = (p: THREE.Vector3) => { const a = Math.atan2(-(p.x - g.f.pos.x), -(p.z - g.f.pos.z)) - g.f.yaw; return Math.sin(a) > 0 ? 'kiri' : 'kanan' }
  const tandai = (n: HTMLElement, at: THREE.Vector3, up: number) => { rig.pin(n, v.copy(at).setY(at.y + up), true, SISI); n.style.transform = n.style.transform.replace(/, ?(-?[\d.]+)px\)/, (_, y) => `,${Math.min(innerHeight - 56, Math.max(92, Number(y)))}px)`); n.dataset.side = sisi(at) }

  g.busy = () => radio.busy
  const kait = layar.pasang({ kena: () => msg(t('m22.hit'), false, 1.6), elak: (_, mine) => { beep(1560, 0.12, 0.03, 2300); if (mine) msg(t('m42.elak'), false, 1.6) }, jatuh: e => { tambahJatuh(); if (e.jenis === 'pos' && g.pos[2].m !== e) { fx.land(e.pos.x, e.pos.y - 20, e.pos.z); boom('land', [e.pos.x, e.pos.y, e.pos.z]) } } })
  g.on = {
    pos: (i, kosong) => { if (!kosong) { msg(t('m42.pos', { n: i + 1 }), true, 2.4); beep(784, 0.14, 0.05, 1175) } }, jebakan: () => { radio.clear(); beep(196, 1.8, 0.05, 98); say(['4.2-03']); hud.classList.remove('on') },
    beku: i => { const k = g.kedua[i]; beep(520 - i * 40, 0.9, 0.05, 260); boom('air', [k.pos.x, k.pos.y, k.pos.z]); buzz(60) }, sergap: () => { say(['4.2-04']); rig.snap(); hud.classList.add('on'); teman.forEach(k => k.trailReset()) },
    gelombang: (n, k) => { beep(392, 0.25, 0.05, 523); buzz(30); msg(t(k.length > 1 ? 'm42.tolong2' : 'm42.tolong', { a: nama(k[0]), b: k[1] ? nama(k[1]) : '' }), false, 3.2); if (n > 1) return }, bersih: n => { beep(660, 0.14, 0.05, 990); msg(t('m24.clear', { n }), true, 1.8) },
    hangat: k => { beep(330, 0.3, 0.05, 247); msg(t('m42.hampir', { a: nama(k) }), false, 1.8) }, terbungkus: k => { hurtSound(); beep(262, 1.4, 0.05, 131); msg(t('m42.terbungkus', { a: nama(k) }), false, 3) },
    datang: () => { radio.clear(); layar.bersih(); beep(131, 2.4, 0.05, 196); say(['4.2-05']); hud.classList.remove('on') }, lawan: () => { rig.snap(); hud.classList.add('on'); teman.forEach(k => k.trailReset()); msg(t('m42.tahan'), false, 4) },
    elak: () => say(['4.2-06']), pola: p => { if (p === 'depan') { beep(523, 0.16, 0.04, 784); if (g.lawan < 30) msg(t('m42.depan'), true, 2.4) } }, bantu: () => msg(t('m42.tahan'), false, 3), kenaLagi: () => msg(t('m42.lagi'), false, 2),
    celah: () => { say(['4.2-07'], true); beep(880, 0.2, 0.05, 1320); buzz([40, 40, 80]); msg(t('m42.keluar'), true, 5) },
    tirai: () => { water(0.9); putih = 1; boom('water', [g.f.pos.x, g.f.pos.y, g.f.pos.z]); rig.shake = 1; hud.classList.remove('on') }, out: () => { host.scene.warm('4.2-tutup', true); out = 0.01 }, gagal: () => { radio.clear(); out = -2.6; beep(262, 1.8, 0.05, 131) },
  }

  function step(dt: number, inp: Input) {
    const { f } = g; if (mode === 'latar') { rig!.orbit(dt, f.pos.y - 6); rig!.pose(dt); u.uDamar.value = u.uLiar.value = 0; jet.trail.visible = false; view.step(g, dt); teman.forEach(k => { k.group.visible = k.trail.visible = false }); view.muda.forEach(m => (m.visible = false)); cermin.pose(null, dt); fx.step(dt); return }
    g.step(dt, inp); rig!.pose(dt); rig!.tick(dt); const k = 1 - Math.exp(-5 * dt), b = f.burn; u.uDamar.value += (b - u.uDamar.value) * k; u.uLiar.value += (b * 0.35 - u.uLiar.value) * k * 0.3; u.uTarik.value = 0; u.uSayapLuar.value += (smooth(0.2, 0.8, b) - u.uSayapLuar.value) * k; jet.trail.visible = !g.film
    layar.step(dt); view.step(g, dt); cermin.pose(g.cermin, dt); if (g.phase === 'datang') cermin.group.rotation.y = Math.atan2(-(camera.position.x - g.cermin!.pos.x), -(camera.position.z - g.cermin!.pos.z))
    teman.forEach((j, i) => { const k = g.kawan[i]; j.group.visible = !(g.phase === 'selesai'); j.group.position.copy(k.pos); j.group.rotation.set(k.pitch, k.yaw, k.bank); if (!k.beku) searah(j.group, dt); j.u.uBurn.value = k.beku ? 0 : 0.5; j.u.uGround.value.y = Math.max(0, heightAt(k.pos.x, k.pos.z)); j.trail.visible = !k.beku && !g.film && g.phase !== 'selesai'; j.trailStep(dt); if ((k.beku || k.balut > 0.45) && Math.random() < 0.35) fx.flare(k.pos) })
    putih = Math.max(0, putih - dt / 1.6); if (g.phase === 'selesai') water(0.9 * Math.max(0.15, 1 - g.t / 3)); else water(0.05 + 0.25 * smooth(1500, 200, g.sisa) * (g.phase === 'celah' ? 1 : 0))
    if (out < 0 && (out += dt) >= 0) { out = 0; hud.classList.remove('on'); host.fail(0, 'm42.gagal', g.checkpoint ? 'm42.ulang' : undefined) } else if (out > 0 && ((out += dt) > 5 || (out > 2.2 && !radio.busy))) { out = 0; host.win({ time: g.time, stars: [true, g.hilang === 0, g.kena === 0] }) }
  }
  /** kamera adegan: pos yang kosong, lingkaran kapal dari awan, skuadron kedua yang membeku, lalu Cermin dari bawah kiri dengan matahari di belakangnya */
  function film() {
    const T = g.t; let fov = 46, gelap = 0
    if (g.phase === 'jebakan') {
      const p = g.pos[2].m.pos; if (T < FILM.mata) { const a = 0.6 + T * 0.13, R = 96 - 9 * T; camera.position.set(p.x + Math.sin(a) * R, p.y + 16, p.z + Math.cos(a) * R); aim.set(p.x, p.y + 4, p.z); gelap = 1 - smooth(0, 0.5, T) }
      else if (T < FILM.lingkar) { const k = smooth(FILM.mata, FILM.lingkar, T); camera.position.set(6150, 250 + 190 * k, 6060 + 60 * k); aim.set(6150 - 700 * Math.sin(0.5 - k), 270 + 140 * k, 5700 - 700 * Math.cos(0.5 - k)); fov = 62; gelap = 1 - smooth(FILM.mata, FILM.mata + 0.35, T) }
      else { const t0 = TERJUN[4], k = smooth(FILM.lingkar, FILM.habis, T), l = g.kedua[5].pos; camera.position.set(t0.x + 120 - 90 * k, 392 + 30 * k, t0.z + 520 - 330 * k); aim.set(t0.x, 365, t0.z + 100).lerp(l, smooth(FILM.beku[4], FILM.beku[5], T)); fov = 52 - 12 * k; gelap = Math.max(1 - smooth(FILM.lingkar, FILM.lingkar + 0.35, T), smooth(FILM.habis - 0.5, FILM.habis, T)) }
    } else { const e = g.cermin!, h = Math.hypot(SUN.x, SUN.z), x = SUN.x / h, z = SUN.z / h, d = 62 - 14 * smooth(0, TIBA, T); camera.position.set(e.pos.x - x * d, g.f.pos.y + 44, e.pos.z - z * d); aim.set(e.pos.x - z * 15, g.f.pos.y + 50, e.pos.z + x * 15); fov = 44; gelap = Math.max(1 - smooth(0, 0.5, T), smooth(TIBA - 0.4, TIBA, T)) }
    camera.quaternion.setFromRotationMatrix(m4.lookAt(camera.position, aim, UP)); camera.fov = fov; rig!.lens(); return gelap
  }
  function draw() {
    const on = mode === 'main', cut = on && g.film, akhir = on && g.phase === 'selesai', live = on && g.terbang, lawan = g.phase === 'cermin' || g.phase === 'celah', { f } = g; let gelap = 0
    if (cut) gelap = film(); else if (on) rig!.chase(0.1 * f.burn)
    const ringing = layar.draw(live, g.phase === 'sergap'); if (on) rig!.reticle(live && !ringing); hitam.style.opacity = gelap.toFixed(2); terang.style.opacity = (putih * 0.95).toFixed(2); document.body.classList.toggle('ms-film', cut || akhir); skip.hidden = !cut
    panel.hidden = !live; if (live) {
      const anc = g.terancam, p = g.pos.filter(x => x.hancur || x.kosong).length; tulis(judul, t(g.phase === 'pos' ? 'm42.tugasPos' : g.phase === 'sergap' ? 'm42.tugasKawan' : g.phase === 'cermin' ? 'm42.tugasTahan' : 'm42.tugasKeluar'))
      bar.hidden = g.phase !== 'cermin'; if (!bar.hidden) { bar.style.setProperty('--k', `${Math.round((g.lawan / BERTAHAN) * 100)}%`); tulis(barIsi, `${Math.max(0, Math.ceil(BERTAHAN - g.lawan))}`) }
      tulis(isi, g.phase === 'pos' ? t('m42.posN', { n: p, of: 3 }) : g.phase === 'sergap' ? (anc.length ? t('m42.kejar', { a: anc.map(nama).join(', ') }) : t('m24.count', { n: Math.max(1, g.gel), m: g.tune.serang.length })) : g.phase === 'cermin' ? t(g.kena ? 'm42.kenaN' : 'm42.bersih', { n: g.kena }) : t('m42.lurus'))
    }
    label.forEach(({ a, c }, i) => { const k = g.kawan[i], ada = g.T.hidup(k).length > 0; a.classList.toggle('help', ada && !k.beku); c.style.setProperty('--k', `${Math.round(k.balut * 100)}%`); if (!live || g.phase !== 'sergap' || (!ada && !k.beku && k.pos.distanceTo(f.pos) > 900)) a.hidden = true; else if (ada && !k.beku) tandai(a, k.pos, 40); else rig!.pin(a, v.copy(k.pos).setY(k.pos.y + 14), false) })
    const p = g.phase === 'pos' ? g.target : null; tuju.hidden = !live || (!p && g.phase !== 'celah'); if (!tuju.hidden) { if (p) { tulis(tuju, `${t('m42.posNama')} ${Math.round(p.m.pos.distanceTo(f.pos) / 50) * 50} m`); tandai(tuju, p.m.pos, 74) } else { tulis(tuju, `${t('m42.celah')} ${Math.max(0, Math.round(g.sisa / 50) * 50)} m`); tandai(tuju, v.set(CELAH.x, 330, CELAH.z0 + 60), 0) } }
    view.awan(camera.position); rig!.draw(cold); if (on) { layar.tombol(live); if (live && !g.tempur) $('missile').className = 'wait' } const e = g.cermin, belakang = live && (g.T.buntut.length > 0 || (lawan && g.pola === 'buntut')); document.body.classList.toggle('ms-hunted', belakang)
    mirror(rig!.renderer, f, belakang, g.T.shot?.live ? 'aim' : '', [...g.T.buntut.map(e => ({ pos: e.pos, away: 0 })), ...(e && lawan ? [{ pos: e.pos, away: 0 }] : [])])
  }
  function begin(quick: boolean, from = 0) {
    mode = 'main'; rig!.paused = false; out = putih = 0; layar.bersih(); g.reset(savedLevel(), from); g.pasang(kait); input.top = false; input.used = false; jet.group.visible = true; rig!.snap(); rig!.clear(); teman.forEach(k => k.trailReset()); if (!quick) rig!.forget(); hud.classList.add('on'); startMusic(); buzz(20)
    if (!from) msg(t('m42.awal'), true, 4.5); else if (from === 2) { msg(t('m42.tahan'), false, 4); if (quick) say(['4.2-05']) }
  }
  const api: MissionStage = {
    idle() { mode = 'latar'; water(0); rig.paused = false; hud.classList.remove('on'); rig.clear(); layar.bersih(); g.reset(savedLevel()); g.pasang(kait); out = putih = 0; panel.hidden = tuju.hidden = skip.hidden = true; label.forEach(l => (l.a.hidden = true)); hitam.style.opacity = terang.style.opacity = '0'; document.body.classList.remove('ms-film', 'ms-hunted'); rig.snap(); rig.orbit(0, g.f.pos.y - 6) },
    start: (_, quick, from) => begin(quick, from || num('dari', 0)), retry: () => begin(true, g.checkpoint), pause(on) { rig.paused = on; if (on) water(0) },
  }
  const bot = (n: string | null) => makePilot(g, HABITS[n ?? 'biasa'] ?? HABITS.biasa, { roll: () => { if (g.f.roll()) g.T.rolled() }, fire: missile })
  // ?misi=4.2&langsung=1&dari=1 : penyergapan. 2 = Cermin. &sim=20 : bekukan gambar di detik ke-20 babak itu. &tunggu=jebakan|datang|cincin|depan|jajar|celah|selesai|balut lalu &lagi=1 detik
  if (q.has('sim') || q.has('tunggu')) {
    document.body.classList.add('ms-fly'); begin(false, num('dari', 0)); const pilot = bot(q.get('pilot') ?? 'rapi'), w = q.get('tunggu'), mulai = g.time, ok = () => (w ? (w === 'cincin' ? !!g.T.shot?.live && g.T.shot.tti < 1 : w === 'balut' ? g.kawan.some(k => k.balut > 0.15) : w === 'depan' || w === 'jajar' ? g.phase === 'cermin' && g.pola === w : g.phase === w) : g.time - mulai >= num('sim', 0)); let since = -1; host.fail = () => {}; host.win = () => {}
    for (let i = 0; i < 60 * 420; i++) { rig.time = uniforms.uTime.value += 1 / 60; step(1 / 60, pilot(1 / 60)); if (g.film && i % 6 === 0) film(); if (since < 0 && ok()) since = 0; if (since >= 0 && (since += 1 / 60) >= num('lagi', 0)) break }
    rig.draw(cold); draw(); document.body.dataset.ready = JSON.stringify({ phase: g.phase, t: +g.t.toFixed(1), waktu: Math.round(g.time), pola: g.pola, kawan: g.kawan.map(k => +k.balut.toFixed(2)), tris: rig.renderer.info.render.triangles, calls: rig.renderer.info.render.calls }); return { idle() {}, start() {}, retry() {}, pause() {} }
  }
  const auto = q.has('pilot') ? bot(q.get('pilot')) : null; api.idle()
  rig.run({ speed: num('cepat', 1), step: dt => step(dt, auto && mode === 'main' ? auto(dt) : input), frame: draw, playing: () => mode === 'main', quiet: () => mode === 'latar', burn: () => g.f.burn * 0.85,
    state: () => ({ misi: '4.2', mode, phase: g.phase, time: +g.time.toFixed(1), pos: g.pos.filter(p => p.hancur || p.kosong).length, gel: g.gel, lawan: +g.lawan.toFixed(1), pola: g.pola, kunci: +g.T.lock.toFixed(2), misil: g.T.ammo, kawan: g.kawan.map(k => +k.balut.toFixed(2)), kena: g.kena, elak: g.elak, checkpoint: g.checkpoint, x: Math.round(g.f.pos.x), y: Math.round(g.f.pos.y), z: Math.round(g.f.pos.z) }) })
  void SKUADRON; return api
}
