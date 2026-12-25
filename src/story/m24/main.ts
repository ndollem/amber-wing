// Misi 2.4 Elang: menahan musuh sampai kapal terakhir pergi, lalu meninggalkan Raka. Aturannya di hold.ts, gambarnya di view.ts, adegan akhirnya di film.ts.
import * as THREE from 'three'
import { level as savedLevel } from '../../difficulty'
import { onScreen } from '../../enemies'
import type { Input } from '../../flight'
import { t } from '../../i18n'
import { denah } from '../m11/bangunan'
import { makeJet } from '../../jet'
import { EKOR } from '../../pesawat/bentuk'
import { makeRing } from '../../ring'
import { beep, boom, buzz, danger, flyby, hiss, hurtSound, hush, launch, startMusic } from '../../sound'
import { $ } from '../../stage'
import { heightAt } from '../../world'
import { academy, cleared } from '../m11/course'
import { inMirror, makeMirror } from '../mirror'
import type { MissionHost, MissionStage } from '../missions'
import { PipitEngine } from '../pipit'
import { makeRig } from '../rig'
import { markSeen } from '../save'
import { makeFilm } from './film'
import { FILM as CUT, Hold, MISSILES } from './hold'
import { HABITS, makePilot } from './pilot'
import { makeAcademy } from './view'

const FILM = '2.4-elang', SIDE: [number, number] = [178, 118], WAG = ['◀', '▶', '◀']

export function load(host: MissionHost): MissionStage | null {
  const { radio, signal } = host, q = new URLSearchParams(location.search), num = (k: string, d: number) => Number(q.get(k) ?? d)
  let mode: 'latar' | 'main' = 'latar', out = 0, beepT = 0, inside = false, failed = false, alarm = false, amberT = 0, lockT = 0, harmT = 0, nice = 0, silent = false, trailT = 0, noise = 0, brief = 0, partial = false
  const g = new Hold(savedLevel()), cold = new PipitEngine()
  const rig = makeRig(host, { shape: academy, bare: cleared, plan: denah(cleared), gelap: true, skin: 'alap', size: 1.75, theme: 'petang', flight: () => g.f, canRoll: () => mode === 'main' && (g.fighting || g.phase === 'C'), rolled: () => g.rolled(), missile, urgent: () => (g.shot?.live ? g.shot.tti < 2.6 : false) })
  if (!rig) return null
  const { scene, uniforms, jet, fx, input, msg, say } = rig, view = makeAcademy(scene, uniforms, fx, rig.wrap!), mirror = makeMirror(scene, uniforms, [scene.children[0], scene.children.find(o => o.renderOrder === 2)!]), DUSK = 0.62; uniforms.uClear.value = DUSK
  for (const s of [...view.small, ...view.large, ...view.wall, ...view.light]) inMirror(s)
  const raka = makeJet(scene, uniforms, 'senior', EKOR.raka); raka.group.scale.setScalar(1.95); raka.reticle.visible = false; inMirror(raka.group)
  const pool = Array.from({ length: 9 }, () => { const m = jet.buildMissile(); m.scale.setScalar(2.4); m.visible = false; scene.add(m); return { m, puff: 0 } })
  const rings: Record<string, ReturnType<typeof makeRing>> = {}, ringOf = () => (rings[g.level] ??= (() => { const r = makeRing(uniforms, g.tune); r.ring.frustumCulled = false; r.ring.renderOrder = 12; r.ring.visible = false; scene.add(r.ring); return r })())
  const glow = (a: number, b: number, c: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(a, b, c, THREE.LinearSRGBColorSpace), toneMapped: false }), orb = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), glow(1, 0.93, 0.7)), halo = new THREE.Mesh(orb.geometry, glow(0.95, 0.62, 0.17)); halo.material.side = THREE.BackSide; halo.scale.setScalar(1.7); orb.scale.setScalar(3.2); orb.add(halo); orb.visible = false; inMirror(orb); scene.add(orb)
  const silence = (on: boolean) => { if (on !== silent) hush((silent = on)) }
  document.body.classList.add('ms-hold'); signal.addEventListener('abort', () => { document.body.classList.remove('ms-hold', 'ms-hunted', 'ms-ring', 'ms-film', 'ms-look', 'ms-last'); $('rear').className = 'ngarai'; danger(false); silence(false); hiss(0); radio.patient = false }); radio.patient = true

  const p = new THREE.Vector3()
  // --- HUD
  const el = (cls: string, text = '') => { const n = document.createElement('span'); n.className = cls; n.textContent = text; return n }
  const amber = el('ms-amber'), black = el('ms-black'), panel = el('ms-task'), title = document.createElement('b'), meter = document.createElement('i'), level = document.createElement('span'), count = document.createElement('small'), bigs = Array.from({ length: 4 }, () => el('ms-big ms-arrow')), tag = el('ms-tag ms-arrow'), who = document.createElement('u'), press = document.createElement('b'), foes = Array.from({ length: 16 }, () => el('ms-foe')), lock = el('ms-lock'), goal = el('ms-mark ms-arrow'), call = el('ms-call'), wag = el('ms-wag'), skip = document.createElement('button')
  tag.style.setProperty('--who', EKOR.raka); who.textContent = 'Raka'; tag.append(who, press); meter.append(level); panel.append(title, meter, count); lock.append(document.createElement('b')); const pips = WAG.map(w => { const n = document.createElement('i'); n.textContent = w; wag.append(n); return n }); skip.type = 'button'; skip.className = 'ms-skip'; skip.hidden = true
  $('ms-world').replaceChildren(amber, black, ...foes, ...bigs, tag, lock, goal, call, panel, wag, skip)
  const jump = () => { if (g.phase === 'adegan' && !rig.paused) { radio.clear(); g.skip() } }; skip.addEventListener('click', jump, { signal }); addEventListener('keydown', e => { if (e.code === 'Enter' && !e.repeat) jump() }, { signal })
  const hud = $('ms-hud'), film = makeFilm(rig.camera), ammo = Array.from({ length: MISSILES }, () => document.createElement('i')); $('ammo').replaceChildren(...ammo); let hearts: HTMLElement[] = []

  function missile() { if (mode !== 'main' || rig!.paused) return; if (!g.fire() && g.fighting) beep(220, 0.1, 0.04) }
  /** sudut ke suatu tempat dilihat dari hidung jet: + = di kiri */
  const turnTo = (at: THREE.Vector3) => { const a = Math.atan2(-(at.x - g.f.pos.x), -(at.z - g.f.pos.z)) - g.f.yaw; return Math.atan2(Math.sin(a), Math.cos(a)) }
  /** penanda yang menempel di tepi layar mendapat panah ke arah bendanya */
  const mark = (n: HTMLElement, at: THREE.Vector3, up: number) => {
    rig.pin(n, p.copy(at).setY(at.y + up), true, SIDE); n.style.transform = n.style.transform.replace(/, ?(-?[\d.]+)px\)/, (_, y) => `,${Math.min(innerHeight - 56, Math.max(96, Number(y)))}px)`) // jangan sampai tertutup kotak radio atau keluar layar
    n.dataset.side = turnTo(at) > 0 ? 'kiri' : 'kanan' }
  const put = (n: HTMLElement, w: string) => { if (n.textContent !== w) n.textContent = w }
  g.busy = () => radio.busy
  g.on = {
    wave: (n, kind, from) => {
      beep(392, 0.25, 0.05, 523); buzz(30); if (kind !== 'kapal') { msg(t(kind === 'raka' ? 'm24.stalk' : 'm24.hunted'), false, 3); return }
      const e = turnTo(from), way = t(Math.abs(e) < 0.7 ? 'm24.front' : Math.abs(e) > 2.4 ? 'm24.behind' : e > 0 ? 'm24.fromLeft' : 'm24.fromRight'); msg(t('m24.wave', { n, way }), false, 3.2)
    },
    clear: n => { beep(660, 0.14, 0.05, 990); msg(t('m24.clear', { n }), true, 2.2) },
    built: k => { beep(131, 1.4, 0.04, 98); if (k === 'hanggar') say(['2.4-07']) },
    down: (e, by) => { view.shatter(e); fx.air(e.pos.x, e.pos.y, e.pos.z); boom('air', [e.pos.x, e.pos.y, e.pos.z]); if (by === 'aku') buzz(40) }, sting: e => { fx.flare(e.pos); boom('air', [e.pos.x, e.pos.y, e.pos.z]); if (!rig!.talking) msg(t('m24.again'), true, 0.9) },
    launch: () => { launch() }, fire: () => { beepT = 0; inside = false; beep(392, 0.4, 0.05, 523) }, dodge: () => { flyby(); beep(880, 0.16, 0.05, 1760); buzz(30); rig.shake = Math.max(rig.shake, 0.25) },
    hit: () => { hurtSound(); amberT = 1; rig.shake = 0.8; buzz([120, 50, 160]); if (g.hp > 0) msg(t('m22.hit'), false, 1.6) },
    stalk: first => { if (first) say(['2.4-09'], true) }, freed: () => { beep(784, 0.14, 0.05, 1175) },
    call: first => { beep(1175, 0.1, 0.05, 1568); buzz([30, 30, 30]); if (first) say(['2.4-10'], true) }, covered: () => { launch(); msg(t('m24.cover'), true, 1.6) },
    sail: n => { beep(196, 1.6, 0.05, 185); say([n ? '2.4-11' : '2.4-08']); brief = n ? 0 : 3; if (!n) host.part(1) },
    marshal: () => say(['2.4-12', '2.4-13', '2.4-14', '2.4-15', '2.4-16', '2.4-17']), last: () => { host.part(2); if (alarm) danger((alarm = false)); beep(196, 1.6, 0.05, 185); say(['2.4-18']) },
    empty: () => { silence(true); beep(740, 0.9, 0.035, 370); say(['2.4-19', '2.4-20', '2.4-21']) },
    go: () => { msg(t('m24.go'), true, 4) }, turn: () => { say(['2.4-22'], true); beep(180, 0.5, 0.03, 120) }, greet: () => { input.top = false }, step: n => { beep(520 + n * 130, 0.09, 0.04); buzz(18) }, reply: () => { nice = 1.8; beep(784, 0.14, 0.05, 1175); buzz([25, 40, 25]); say(['2.4-23']) },
    film: () => { raka.trailReset(); rig.clear(); silence(true) },
    fail: () => { failed = true; radio.clear(); out = -2.8; if (g.phase === 'terbungkus') beep(262, 1.8, 0.05, 131) },
    out: () => { markSeen(FILM); hiss(0); out = 0.01; hud.classList.remove('on') },
  }

  const v = new THREE.Vector3()
  function step(dt: number, inp: Input) {
    if (mode === 'latar') { rig!.orbit(dt, g.f.pos.y - 6); rig!.pose(dt); jet.trail.visible = raka.group.visible = raka.trail.visible = false; view.step(null, dt, rig!.time); fx.step(dt); return }
    g.step(dt, inp); const { f, raka: r } = g, film = g.phase === 'adegan' || g.phase === 'selesai'
    rig!.pose(dt); jet.trail.visible = !film; rig!.tick(dt); view.step(g, dt, rig!.time)
    raka.group.visible = !film || g.film < CUT.putar + 2.4; raka.group.position.copy(r.pos); raka.group.rotation.set(r.pitch, r.yaw, r.bank + r.nod + r.spin); raka.trailStep(dt); raka.trail.visible = film && g.film < CUT.cahaya; raka.u.uBurn.value = r.burn; raka.u.uGround.value.y = Math.max(0, heightAt(r.pos.x, r.pos.z))
    if (film && g.film < CUT.putar && (trailT -= dt) < 0) { trailT = 0.02; for (const s of [-1, 1]) fx.trail(v.set(s * 11, 0, 4).applyMatrix4(raka.group.matrixWorld)) } // garis putih yang ditulisnya di langit
    if (!film && r.press > 0.45 && Math.random() < 0.3) fx.damaged(r.pos, false)
    pool.forEach((o, i) => { const m = g.rockets[i]; o.m.visible = !!m; if (m) { o.m.position.copy(m.pos); o.m.lookAt(v.copy(m.pos).sub(m.dir)); if ((o.puff += dt) > 0.018) { o.puff = 0; fx.trail(m.pos) } } })
    const n = g.shot; orb.visible = !!n; if (n) { orb.position.copy(n.pos); if (Math.random() < 0.6) fx.flare(n.pos) }
    if (!!n?.live !== alarm) danger((alarm = !!n?.live))
    if (n?.live) { if ((beepT -= dt) < 0) { beepT = g.now ? 0.075 : Math.min(0.5, Math.max(0.11, n.tti * 0.2)); if (g.now) beep(1760, 0.055, 0.06); else beep(880, 0.05, 0.035) } if (g.now && !inside) { inside = true; buzz(70) } }
    if (g.lock >= 1 && lockT < 1) beep(1320, 0.05, 0.03); lockT = g.lock
    if (g.fighting && g.foes.some(e => e.harm && e.big)) { if ((harmT -= dt) < 0) { harmT = 3.2; beep(330, 0.3, 0.04, 247); if (!rig!.talking) msg(t('m24.harm'), false, 1.4) } } else harmT = Math.min(harmT, 0.4)
    uniforms.uClear.value = DUSK - 0.18 * (g.checkpoint === 0 ? 0 : g.checkpoint === 1 ? Math.min(1, g.time / 150) : 1)
    // sesudah cahaya: sunyi, satu kalimat, lalu hanya desis
    if (g.phase === 'adegan' && g.film > CUT.cahaya + 0.6) { say(['2.4-24']); noise += ((radio.busy ? 0.12 : 0.5) - noise) * Math.min(1, dt * 2); hiss(noise * (g.film > CUT.sunyi - 2 ? Math.max(0, (CUT.sunyi - g.film) / 2) : 1)) }
    if (brief > 0 && (brief -= dt) <= 0) msg(t(g.phase === 'A' ? 'm24.briefA' : 'm24.briefB'), true, 5) // petunjuk di awal babak
    amberT = Math.max(0, amberT - dt / 2.4); nice = Math.max(0, nice - dt)
    if (out < 0 && (out += dt) >= 0) { out = 0; radio.clear(); hud.classList.remove('on'); host.fail(0, g.phase === 'habis' ? (g.caught ? 'm24.caught' : 'm24.fail') : 'm21.wrapped', g.checkpoint ? 'm24.retry' : undefined) }
    else if (out > 0 && (out += dt) > 0.6) { out = 0; radio.clear(); host.win({ stars: [true, g.clean && !partial, g.replied] }) }
  }

  function draw() {
    const on = mode === 'main', live = on && (g.fighting || g.phase === 'C'), fight = on && g.fighting, { f } = g, { pin } = rig!, ringing = fight && !!g.shot?.live && g.shot.tti < 2.6, cut = on && (g.phase === 'adegan' || g.phase === 'selesai'), look = live && g.greet >= 0
    if (on) { if (cut) { film.frame(g, rig!.time); rig!.lens(); rig!.reticle(false) } else { rig!.chase(); rig!.reticle(live && !ringing) } }
    const cls = document.body.classList; cls.toggle('ms-film', cut); cls.toggle('ms-hunted', fight && g.tail > 0); cls.toggle('ms-ring', ringing); cls.toggle('ms-look', look); cls.toggle('ms-last', on && !g.fighting)
    skip.hidden = !cut || g.phase !== 'adegan'; if (!skip.hidden) { const w = t('story.skip'); if (skip.textContent !== w) skip.textContent = w }
    black.style.opacity = cut ? (g.phase === 'selesai' ? 1 : film.dark(g.film)).toFixed(3) : '0'
    if (hearts.length !== g.tune.hp) { hearts = Array.from({ length: g.tune.hp }, () => document.createElement('i')); $('hp').replaceChildren(...hearts) } hearts.forEach((h, i) => { h.className = i < g.hp ? 'on' : '' })
    const full = g.phase === 'terbungkus' ? Math.min(1, g.t * 0.55) : 0; amber.style.opacity = on && !cut ? Math.min(1, amberT * 0.8 + full).toFixed(3) : '0'; amber.style.setProperty('--in', `${Math.round(66 - full * 40)}%`)
    // satu tujuan, selalu tertulis di kiri atas, dengan satu meter
    const task = g.task, value = task === 'kapal' ? g.ships[0].wrap : task === 'raka' || task === 'aku' ? g.raka.press : -1; panel.hidden = !live || look; if (!panel.hidden) {
      put(title, t(g.phase === 'C' ? (g.leave ? 'm24.go' : 'm24.wait') : task === 'kapal' ? 'm24.taskShip' : task === 'raka' ? 'm24.taskRaka' : task === 'aku' ? 'm24.taskMe' : 'm24.wait')); meter.hidden = g.phase === 'C' || value < 0 || task === 'aku'; count.hidden = g.phase === 'C' || value < 0
      meter.style.setProperty('--k', `${Math.round(value * 100)}%`); meter.classList.toggle('hot', task === 'kapal' ? g.foes.some(e => e.harm) : g.stalkers.length > 0); put(level, t(task === 'kapal' ? 'm24.sealed' : 'm24.pressed', { n: Math.round(value * 100) })); put(count, t('m24.count', { n: Math.max(1, g.wave), m: g.waves }))
    }
    // Raka selalu ditunjukkan selama babak B, juga saat di luar layar
    const chased = fight && g.stalkers.length > 0; tag.classList.toggle('help', chased); press.style.setProperty('--k', `${Math.round(g.raka.press * 100)}%`); if (!live || look || g.phase === 'A' && g.raka.pos.distanceTo(f.pos) > 900) tag.hidden = true; else if (g.phase === 'A') { rig!.pin(tag, p.copy(g.raka.pos).setY(g.raka.pos.y + 14), false) } else mark(tag, g.raka.pos, 14)
    // yang mengancam tujuan sekarang bertulisan; pengejar Bayu cukup kotak kecil
    const threat = fight ? g.foes.filter(e => e.state === (g.phase === 'A' ? 'bungkus' : 'raka')) : []; bigs.forEach((n, i) => { const e = threat[i]; if (!e) { n.hidden = true; return } n.classList.toggle('hot', e.harm); put(n, e.big ? (e.harm ? t('m24.harm') : t('m24.big', { m: Math.max(0, Math.round((Math.hypot(e.pos.x - g.ships[0].pos.x, e.pos.z - g.ships[0].pos.z) - 250) / 50) * 50) })) : t('m24.chaser')); n.classList.toggle('under', !e.big); mark(n, e.pos, e.big ? 34 : 6) })
    // tulisan yang berimpit disusun ke atas (atau ke bawah untuk pengejar Raka)
    const boxes: DOMRect[] = []; for (const n of bigs) { if (n.hidden) continue; n.style.marginTop = ''; const way = n.classList.contains('under') ? 1 : -1; let b = n.getBoundingClientRect(), y = 0; while (boxes.some(o => b.left < o.right + 4 && b.right > o.left - 4 && b.top + y < o.bottom + 2 && b.bottom + y > o.top - 2) && Math.abs(y) < 120) y += way * 12; if (y) { n.style.marginTop = `${parseFloat(getComputedStyle(n).marginTop) + y}px`; b = n.getBoundingClientRect() } boxes.push(b) }
    const others = fight && !ringing ? g.foes.filter(e => (e.state === 'datang' || e.state === 'kejar') && e !== g.prey) : []; foes.forEach((n, i) => { const e = others[i]; if (!e) n.hidden = true; else pin(n, p.copy(e.pos).setY(e.pos.y + 10), true, SIDE) })
    const prey = fight ? g.prey : null; lock.hidden = !prey; if (prey) { pin(lock, p.copy(prey.pos), false); lock.classList.toggle('on', g.lock >= 1); lock.style.setProperty('--k', `${Math.round(g.lock * 100)}%`) }
    // kapal yang harus dilindungi selalu ditunjukkan; di babak C, kapal terakhir
    goal.hidden = !(live && (g.phase === 'A' || (g.phase === 'C' && g.leave && !look))); if (!goal.hidden) { put(goal, t(g.phase === 'C' ? 'm24.ship' : 'm24.dock')); const s = g.ships[g.phase === 'C' ? 2 : 0].pos; mark(goal, v.set(s.x, 0, s.z), 62) }
    call.hidden = !(fight && g.call.left > 0 && !ringing); if (!call.hidden) { const w = `◀ ${t('m24.left')}`; if (call.textContent !== w) call.textContent = w }
    const greeting = look && (nice > 0 || (!g.replied && g.greet > 0.8)); wag.hidden = !greeting; if (greeting) pips.forEach((n, i) => { n.className = nice > 0 || i < g.steps ? 'on' : i === g.steps ? 'next' : '' })
    ammo.forEach((a, i) => { a.className = i < g.ammo ? 'on' : '' }); $('missile').className = g.ammo ? (prey && g.lock >= 1 ? 'now' : '') : 'wait'
    const r = ringOf(); for (const k in rings) rings[k].ring.visible = false; if (ringing) { r.ring.visible = true; onScreen(rig!.camera, f.pos, p); r.uniforms.uAt.value.set(p.x, p.y); r.uniforms.uTti.value = Math.max(0, g.shot!.tti) }
    rig!.draw(cold)
    if (fight && failed && g.tune.cue && g.now && !f.rollWait) $('fire').className = 'now'; else if (live && f.rollWait > 0) $('fire').className = 'wait'
    if (look) mirror(rig!.renderer, f, true, '', [], g.raka.pos); else mirror(rig!.renderer, f, fight && g.tail > 0, g.shot?.live ? 'aim' : '', g.foes.filter(e => e.state === 'kejar').map(e => ({ pos: e.pos, away: 0 })))
  }

  function begin(quick: boolean, from = 0) {
    mode = 'main'; rig!.paused = false; out = amberT = nice = noise = harmT = 0; brief = from < 2 ? 1.2 : 0; if (!from) failed = false; g.reset(savedLevel(), from); input.top = false; input.used = false; hiss(0)
    rig!.snap(); rig!.clear(); raka.trailReset(); if (!quick) rig!.forget(); hud.classList.add('on'); silence(false); startMusic(); buzz(20); if (!from) say(['2.4-05', '2.4-06']); if (from === 2) say(['2.4-18'])
  }
  const api: MissionStage = {
    idle() { mode = 'latar'; rig.paused = false; hud.classList.remove('on'); rig.clear(); silence(false); hiss(0); g.reset(savedLevel()); out = 0; uniforms.uClear.value = DUSK; if (alarm) danger((alarm = false)); rig.snap(); rig.orbit(0, g.f.pos.y - 6) },
    start: (_, quick, from) => { partial = !!from; begin(quick, from || num('dari', 0)) }, retry: () => begin(true, g.checkpoint), pause(on) { rig.paused = on; if (on) hiss(0) },
  }
  const bot = (name: string | null) => makePilot(g, HABITS[name ?? 'biasa'] ?? HABITS.biasa, { roll: () => { if (g.f.roll()) g.rolled() }, fire: missile })
  // ?misi=2.4&langsung=1&dari=2 : mulai dari babak C.
  // ?misi=2.4&langsung=1&dari=1&sim=20 : bekukan gambar di detik ke-20 babak itu. &adegan=9 : detik ke-9 adegan akhir. &tunggu=raka|kiri|cincin|salam|balik : lanjut sampai keadaan itu, lalu &lagi detik
  if (q.has('sim')) {
    document.body.classList.add('ms-fly'); begin(false, num('dari', 0)); const pilot = bot(q.get('pilot') ?? 'rapi'), w = q.get('tunggu'), ok = () => (q.has('adegan') ? g.phase === 'adegan' && g.film >= num('adegan', 0) : (g.time >= num('sim', 0) || g.checkpoint > num('dari', 0)) && (!w || (w === 'raka' ? g.stalkers.length > 0 && g.raka.press > 0.12 : w === 'kapal' ? g.foes.some(e => e.harm) : w === 'datang' ? g.wave >= num('ke', 1) && g.foes.some(e => e.big && e.t > 5) : w === 'kiri' ? g.call.left > 0 : w === 'cincin' ? !!g.shot?.live && g.shot.tti < 1.1 : w === 'salam' ? g.greet > 1 : g.wall > 0.9))); let since = -1; host.fail = () => {}
    for (let i = 0; i < 60 * 420; i++) { rig.time = uniforms.uTime.value += 1 / 60; step(1 / 60, pilot(1 / 60)); if ((g.phase === 'habis' || g.phase === 'terbungkus') && g.t > 1) { g.reset(g.level, g.checkpoint); out = 0 } if (since < 0 && ok()) since = 0; if (since >= 0 && (since += 1 / 60) >= num('lagi', 0)) break }
    draw(); if (q.has('lihat')) { const [x, y, z, a, b, c] = q.get('lihat')!.split(',').map(Number); rig.camera.position.set(x, y, z); rig.camera.lookAt(a, b, c); rig.camera.fov = 50; rig.lens(); rig.draw(cold) }
    document.body.dataset.ready = JSON.stringify({ phase: g.phase, time: +g.time.toFixed(1), film: +g.film.toFixed(1), foes: g.foes.map(e => e.state[0]).join(''), wrap: g.ships.map(s => +s.wrap.toFixed(2)), hp: g.hp, greet: +g.greet.toFixed(1), tris: rig.renderer.info.render.triangles, calls: rig.renderer.info.render.calls })
    return { idle() {}, start() {}, retry() {}, pause() {} }
  }
  const auto = q.has('pilot') ? bot(q.get('pilot')) : null
  api.idle()
  rig.run({
    speed: num('cepat', 1), step: dt => step(dt, auto && mode === 'main' ? auto(dt) : input), frame: draw, playing: () => mode === 'main', quiet: () => mode === 'latar' || g.phase === 'selesai' || (g.phase === 'adegan' && g.film > CUT.putar), burn: () => g.f.burn,
    state: () => ({ misi: '2.4', mode, phase: g.phase, time: +g.time.toFixed(1), foes: g.foes.length, tail: g.tail, stalkers: g.stalkers.length, press: +g.raka.press.toFixed(2), call: +g.call.left.toFixed(1), lock: +g.lock.toFixed(2), ammo: g.ammo, hp: g.hp, wrap: +g.ships[0].wrap.toFixed(2), wave: g.wave, task: g.task, gone: g.ships.filter(s => s.gone).length, downed: g.downed, saved: g.saved, tti: +(g.shot?.live ? g.shot.tti : 9).toFixed(2), checkpoint: g.checkpoint, leave: g.leave, far: Math.round(g.far), greet: +g.greet.toFixed(1), steps: g.steps, replied: g.replied, film: +g.film.toFixed(1), yaw: +g.f.yaw.toFixed(2), y: Math.round(g.f.pos.y) }),
  })
  return api
}
