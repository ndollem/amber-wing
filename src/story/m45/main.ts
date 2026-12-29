// Misi 4.5 Tanpa Cincin: lari malam hari dengan Pipit tua, dikejar tiga kawan sendiri. Aturannya di lari.ts, dunianya di gurun.ts, gambarnya di pemandangan.ts.
import * as THREE from 'three'
import { level as savedLevel } from '../../difficulty'
import type { Input } from '../../flight'
import { t } from '../../i18n'
import { PIPIT_TUA } from '../../pesawat/fase4/gurun'
import { smooth } from '../../world'
import { beep, boom, buzz, danger, flyby, hurtSound, launch, setVoice, startMusic } from '../../sound'
import { $ } from '../../stage'
import { LAPIS } from '../m36/pemandangan'
import { inMirror, makeMirror } from '../mirror'
import type { MissionHost, MissionStage } from '../missions'
import { makeRig } from '../rig'
import { BESAR, HABITS, Lari, makePilot, type Siapa } from './lari'
import { PANTAI, S1, S2, S3, at, gurun } from './gurun'
import { makeGurun } from './pemandangan'

const WAG = ['◀', '▶', '◀'], SISI: [number, number] = [178, 118]
export function load(host: MissionHost): MissionStage | null {
  const { radio, signal } = host, q = new URLSearchParams(location.search), num = (k: string, d: number) => Number(q.get(k) ?? d)
  let mode: 'latar' | 'main' = 'latar', out = 0, beepT = 0, inside = false, nyala = 0, alarm = false, senang = 0, panjang = 0
  const g = new Lari(savedLevel())
  const rig = makeRig(host, { shape: gurun, bare: () => true, skin: PIPIT_TUA, size: BESAR, theme: 'petang', tight: true, pantul: 0.5, lapis: () => LAPIS('wp.y'), flight: () => g.f, canRoll: () => mode === 'main' && g.terbang, rolled: () => g.rolled(), urgent: () => !!g.misil?.live && g.misil.tti < 1.6 })
  if (!rig) return null
  const { scene, uniforms, jet, fx, input, msg, say, camera } = rig, view = makeGurun(scene, uniforms, fx), mirror = makeMirror(scene, uniforms, [scene.children[0]]); uniforms.uClear.value = 0.3; void inMirror; setVoice('pipit')
  document.body.classList.add('ms-lari'); radio.patient = true; signal.addEventListener('abort', () => { document.body.classList.remove('ms-lari', 'ms-film', 'ms-hunted'); danger(false); radio.patient = false; $('rear').className = 'ngarai'; setVoice('jet') })
  const el = (tag: string, cls = '') => { const n = document.createElement(tag); n.className = cls; return n }, tulis = (n: Element, w: string) => { if (n.textContent !== w) n.textContent = w }, v = new THREE.Vector3()
  const panel = el('div', 'ms-task'), judul = el('b'), isi = el('small'), bar = el('i'), barIsi = el('span'), lampu = el('span', 'ms-lamp'), tuju = el('span', 'ms-mark maju'), wag = el('span', 'ms-wag'), merah = el('span', 'ms-lamp2'); bar.append(barIsi); panel.append(judul, isi, bar); const pips = WAG.map(w => { const n = el('i'); n.textContent = w; wag.append(n); return n }); let hati: HTMLElement[] = []
  $('ms-world').replaceChildren(merah, tuju, lampu, wag, panel); const hud = $('ms-hud'), nama = (s: Siapa) => s[0].toUpperCase() + s.slice(1)
  g.busy = () => radio.busy; g.m.onCough = () => rig.cough()
  g.on = {
    dibidik: () => { beep(660, 0.5, 0.05); say(['4.5-07']) }, misil: pertama => { launch(); beepT = 0; inside = false; if (pertama) say(['4.5-08'], true) }, elak: () => { flyby(); beep(880, 0.16, 0.05, 1760); buzz(30); rig.shake = Math.max(rig.shake, 0.25); msg(t('m45.elak'), true, 1.1) },
    kena: () => { hurtSound(); boom('air', [g.f.pos.x, g.f.pos.y, g.f.pos.z]); fx.air(g.f.pos.x, g.f.pos.y + 6, g.f.pos.z + 8); rig.shake = 1; buzz([140, 50, 180]); msg(t('m45.kena'), false, 1.6) }, debu: n => { beep(784, 0.14, 0.05, 1175); buzz(30); msg(t('m45.debuOk', { n, of: g.tune.debu }), true, 1.8) }, debuLewat: () => msg(t('m45.debuLewat'), false, 1.6),
    celah: (n, gores) => { beep(784, 0.14, 0.05, 1175); buzz(30); if (gores) { boom('air', [g.kejar[1].pos.x, g.kejar[1].pos.y, g.kejar[1].pos.z]); fx.scrape(g.kejar[1].pos, v.set(0, 0, 0), g.kejar[1].vel, 24) } msg(t(gores ? 'm45.gores' : 'm45.celahOk', { n, of: g.tune.celah }), !gores, 2.4) }, celahLewat: () => msg(t('m45.celahLewat'), false, 1.8),
    nyerah: s => { beep(660, 0.2, 0.05, 990); say(s === 'cole' ? ['4.5-09'] : ['4.5-10', '4.5-11']); msg(t('m45.nyerah', { a: nama(s) }), true, 2.6) }, babak: b => { beep(523, 0.2, 0.05, 392); msg(t(`m45.${b}` as 'm45.debu'), true, 4.5) }, terlihat: () => { beep(330, 0.4, 0.05); msg(t('m45.tinggi'), false, 1.8) }, bentur: () => { hurtSound(); fx.scrape(g.f.pos, v.set(-Math.sign(g.lat) * Math.cos(g.road), 0, Math.sign(g.lat) * Math.sin(g.road)), g.f.vel, 12); rig.shake = Math.max(rig.shake, 0.6); buzz([60, 30, 40]) },
    salam: () => { msg('', false, 0); radio.clear() }, langkah: n => { beep(520 + n * 130, 0.09, 0.04); buzz(18) }, lepas: () => { danger((alarm = false)); senang = 1.6; say(['4.5-12']) }, out: () => { host.scene.warm('4.5-tutup', true); out = 0.01; hud.classList.remove('on') }, gagal: () => { radio.clear(); out = -2.4; beep(262, 1.8, 0.05, 131) },
  }
  function step(dt: number, inp: Input) {
    const { f } = g; if (mode === 'latar') { rig!.orbit(dt, f.pos.y - 6); rig!.pose(dt); jet.trail.visible = false; view.step(g, dt, false); fx.step(dt); return }
    g.step(dt, inp); rig!.pose(dt); rig!.tick(dt); jet.trail.visible = f.burn > 0.4; rig!.exhaust(dt, g.m, g.hits > 1); view.step(g, dt, true)
    const n = g.misil, on = !!n?.live; if (on !== alarm && g.phase !== 'salam') danger((alarm = on)); nyala = Math.max(0, nyala - dt)
    if (on) { if ((beepT -= dt) < 0) { beepT = g.now ? 0.075 : Math.min(0.55, Math.max(0.1, n!.tti * 0.22)); nyala = Math.min(0.12, beepT * 0.6); if (g.now) beep(1760, 0.055, 0.06); else beep(880, 0.05, 0.04) } if (g.now && !inside) { inside = true; buzz(70) } }
    if (g.phase === 'salam' && g.nada && (panjang -= dt) < 0) { panjang = 0.24; beep(1180, 0.27, 0.035); nyala = 0.3 } // nadanya menjadi satu garis lurus panjang
    senang = Math.max(0, senang - dt); uniforms.uClear.value = 0.3 + 0.22 * smooth(PANTAI - 2600, PANTAI + 700, g.s)
    if (out < 0 && (out += dt) >= 0) { out = 0; hud.classList.remove('on'); host.fail(0, `m45.x${g.alasan}` as 'm45.xkena', g.checkpoint ? 'm45.ulang' : undefined) } else if (out > 0 && (out += dt) > 0.7) { out = 0; host.win({ time: g.time, stars: [true, !g.gores, g.kena === 0] }) }
  }
  function draw() {
    const on = mode === 'main', live = on && g.terbang, salam = on && g.phase === 'salam', { f } = g, T = g.tune; if (on) { rig!.chase(0.08 * f.burn, 0.15); rig!.reticle(live) }
    if (hati.length !== T.hp) { hati = Array.from({ length: T.hp }, () => document.createElement('i')); $('hp').replaceChildren(...hati) } hati.forEach((h, i) => { h.className = i < T.hp - g.hits ? 'on' : '' })
    document.body.classList.toggle('ms-film', on && g.phase === 'selesai'); document.body.classList.toggle('ms-hunted', live || salam); merah.classList.toggle('on', live && g.terlihat > 0.4)
    panel.hidden = !(live || salam); if (!panel.hidden) { const p = g.phase; tulis(judul, t(p === 'keluar' ? 'm45.j0' : p === 'debu' ? 'm45.j1' : p === 'celah' ? 'm45.j2' : p === 'bensin' ? 'm45.j3' : 'm45.j4')); tulis(isi, p === 'debu' ? t('m45.i1', { n: Math.min(g.debu, T.debu), of: T.debu }) : p === 'celah' ? t('m45.i2', { n: Math.min(g.celah, T.celah), of: T.celah }) : t(p === 'keluar' ? 'm45.i0' : p === 'bensin' ? 'm45.i3' : g.nada ? 'm45.i4' : 'm45.i5')); bar.hidden = p !== 'bensin'; bar.style.setProperty('--k', `${Math.round(g.bensin * 100)}%`); bar.classList.toggle('hot', g.bensin < T.sisa); if (!bar.hidden) tulis(barIsi, `${Math.round(g.bensin * 100)}%`) }
    const n = g.misil?.live ? g.misil : null; lampu.hidden = !(live && n) && !(salam && g.nada); if (!lampu.hidden) { lampu.className = `ms-lamp${nyala > 0 ? ' lit' : ''}${g.now && T.cue ? ' now' : ''}`; tulis(lampu, t(salam ? 'm45.kunci' : g.now && T.cue ? 'm45.roll' : 'm45.misil')) }
    const d = g.phase === 'debu' && g.debu < T.debu ? g.petak : null, c = g.phase === 'celah' && g.celah < T.celah ? g.gerbang : null, ke = d ?? c; tuju.hidden = !live || !ke || ke.s - g.s > 1300; if (!tuju.hidden) { const a = at(ke!.s, ke!.lat); tulis(tuju, `${t(d ? 'm45.debuDi' : 'm45.celahDi')} ${Math.max(0, Math.round((ke!.s - g.s) / 10) * 10)} m`); rig!.pin(tuju, v.set(a.x, d ? 20 : 46, a.z), true, SISI) }
    wag.hidden = !(salam && g.t > 2.2 && (g.nada || senang > 0)); if (!wag.hidden) pips.forEach((n, i) => { n.className = g.dibalas || i < g.langkah ? 'on' : i === g.langkah ? 'next' : '' })
    rig!.draw(g.m); if (on) { if (live && T.cue && g.now && !f.rollWait) $('fire').className = 'now'; else if (live && f.rollWait > 0) $('fire').className = 'wait' }
    mirror(rig!.renderer, f, live || salam, n || (salam && g.nada) ? 'aim' : '', g.kejar.filter(k => k.pergi < 0).map(k => ({ pos: k.pos, away: k === g.utama ? 0 : 1 })))
  }
  function begin(quick: boolean, from = 0) {
    mode = 'main'; rig!.paused = false; out = senang = nyala = 0; g.reset(savedLevel(), from); view.reset(); input.top = false; input.used = false; jet.group.visible = true; rig!.snap(); rig!.clear(); if (!quick) rig!.forget(); hud.classList.add('on'); startMusic(); buzz(20)
    if (!from) { say(['4.5-06']); msg(t('m45.awal'), true, 4) } else msg(t(`m45.${g.phase}` as 'm45.debu'), true, 4.5)
  }
  const api: MissionStage = {
    idle() { mode = 'latar'; rig.paused = false; hud.classList.remove('on'); rig.clear(); if (alarm) danger((alarm = false)); g.reset(savedLevel()); out = 0; panel.hidden = tuju.hidden = lampu.hidden = wag.hidden = true; document.body.classList.remove('ms-film', 'ms-hunted'); merah.classList.remove('on'); rig.snap(); rig.orbit(0, g.f.pos.y - 6) },
    start: (_, quick, from) => begin(quick, from || num('dari', 0)), retry: () => begin(true, g.checkpoint), pause(on) { rig.paused = on },
  }
  const bot = (n: string | null) => makePilot(g, HABITS[n ?? 'biasa'] ?? HABITS.biasa, () => { if (g.f.roll()) g.rolled() })
  // ?misi=4.5&langsung=1&dari=1 : debu. 2 = celah, 3 = bahan bakar. &jarak=2500 : bekukan di sana. &misil=0.6 : sekian detik sebelum misil berikutnya tiba. &tunggu=salam|debu|celah&lagi=3
  if (['jarak', 'misil', 'tunggu'].some(k => q.has(k))) {
    document.body.classList.add('ms-fly'); begin(false, num('dari', 0)); const pilot = bot(q.get('pilot') ?? 'rapi'), ok = () => q.has('misil') ? !!g.misil?.live && g.misil.tti < num('misil', 0.6) : q.has('tunggu') ? g.phase === q.get('tunggu') && g.t >= num('lagi', 0) : g.s >= num('jarak', 0); host.win = () => {}; host.fail = () => {}
    for (let i = 0; i < 60 * 300 && !ok(); i++) { rig.time = uniforms.uTime.value += 1 / 60; step(1 / 60, pilot(1 / 60)); if (i % 4 === 0) rig.chase(0, 0.15) } rig.draw(g.m); draw(); document.body.dataset.ready = JSON.stringify({ phase: g.phase, s: Math.round(g.s), y: Math.round(g.f.pos.y), debu: g.debu, celah: g.celah, bensin: +g.bensin.toFixed(2), tris: rig.renderer.info.render.triangles, calls: rig.renderer.info.render.calls }); return { idle() {}, start() {}, retry() {}, pause() {} }
  }
  const auto = q.has('pilot') ? bot(q.get('pilot')) : null; api.idle()
  rig.run({ speed: num('cepat', 1), step: dt => step(dt, auto && mode === 'main' ? auto(dt) : input), frame: draw, playing: () => mode === 'main', quiet: () => mode === 'latar', burn: () => 0.2 + g.f.burn * 0.7,
    state: () => ({ misi: '4.5', mode, phase: g.phase, t: +g.t.toFixed(1), time: +g.time.toFixed(1), s: Math.round(g.s), lat: Math.round(g.lat), y: Math.round(g.f.pos.y), hits: g.hits, kena: g.kena, elak: g.elak, tti: +(g.misil?.live ? g.misil.tti : 9).toFixed(2), debu: g.debu, celah: g.celah, bensin: +g.bensin.toFixed(2), gores: g.gores, langkah: g.langkah, dibalas: g.dibalas, checkpoint: g.checkpoint }) })
  void [S1, S2, S3, camera]; return api
}
