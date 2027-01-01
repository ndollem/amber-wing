// Misi 3.6 Lumbung: menyusup di dasar Grand Canyon, dikejar sambil tebingnya runtuh, lalu naik tegak lurus dan mematahkan tiga penopang. Aturannya di lumbung.ts, dunianya di ngarai.ts, gambarnya di pemandangan.ts.
import { searah } from '../searah'
import * as THREE from 'three'
import { level as savedLevel } from '../../difficulty'
import { onScreen } from '../../enemies'
import type { Input } from '../../flight'
import { onLang, t } from '../../i18n'
import { COMMON, hot } from '../../glsl'
import { RES } from '../../jet'
import { WALET_SERBU } from '../../pesawat/fase3/walet3'
import { makeRing } from '../../ring'
import { beep, boom, buzz, danger, flyby, hurtSound, launch, startMusic, water } from '../../sound'
import { $ } from '../../stage'
import { cincin, tombolKecil } from '../../tombol'
import { heightAt, smooth } from '../../world'
import type { MissionHost, MissionStage } from '../missions'
import { inMirror, makeMirror } from '../mirror'
import { PipitEngine } from '../pipit'
import { makeRig } from '../rig'
import { kawan, type Kawan } from '../skuadron'
import { box, toon } from '../toon'
import { BESAR, HABITS, NYAWA, Serbu, makePilot } from './lumbung'
import { GURUN, JARUM, KEJAR, LUMBUNG_DI, PINTU, TITIK, at, half, maju, ngarai } from './ngarai'
import { HENTI, LEPAS, SENTUH_T, jalan, seret } from './jatuh'
import { LAPIS, makeNgarai } from './pemandangan'

/** ketiga penopang dari kiri ke kanan layar */ const URUT = [0, 1, 2].sort((a, b) => TITIK[a][2] - TITIK[b][2])
const TEAM: Kawan[] = ['mateo', 'cole', 'hana', 'zainab'], SIDE: [number, number] = [190, 150], HABIS = 9
export function load(host: MissionHost): MissionStage | null {
  const { radio, signal } = host, q = new URLSearchParams(location.search), num = (k: string, d: number) => Number(q.get(k) ?? d)
  let mode: 'latar' | 'main' = 'latar', ledakT = 0, out = 0, amberT = 0, gelapT = 0, beepT = 0, inside = false, alarm = false, bank = false, brake = false, kunciT = 0, mundur = 0, gemuruh = 0, jatuhT = false, pernah = false
  const run = new Serbu(savedLevel()), cold = new PipitEngine(), diNgarai = () => mode === 'main' && run.ngarai
  const rig = makeRig(host, { shape: ngarai, bare: () => true, skin: WALET_SERBU, size: BESAR, theme: 'petang', tight: true, pantul: 0.5, lapis: () => LAPIS('wp.y'), flight: () => run.f, canRoll: () => mode === 'main' && run.flying && run.phase !== 'turun' && run.tilt < 0.3, rolled: () => run.rolled(), urgent: () => !!run.shot?.live && run.shot.tti < 2.6, missile: lepas })
  if (!rig) return null
  const { scene, uniforms, jet, fx, input, msg, say, camera } = rig, view = makeNgarai(scene, uniforms, fx, rig.world), team = TEAM.map(k => ({ siapa: k, j: kawan(scene, uniforms, k), lat: 0, y: 66 }))
  uniforms.uClear.value = 1; const mirror = makeMirror(scene, uniforms, [scene.children[0]]); for (const m of view.ekor) inMirror(m); scene.traverse(o => { if (o.renderOrder === 1) inMirror(o) })
  const rings: Record<string, ReturnType<typeof makeRing>> = {}, ringOf = () => (rings[run.level] ??= (() => { const r = makeRing(uniforms, run.tune); r.ring.frustumCulled = false; r.ring.renderOrder = 12; r.ring.visible = false; scene.add(r.ring); return r })())
  // banyak cahaya sekaligus: garis cincin yang menyusul di luar cincin utama. Satu roll menjawab semuanya
  const uR = { uAt: { value: new THREE.Vector2() }, uTti: { value: 9 }, uN: { value: 0 }, uRes: { value: RES } }, riak = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...uniforms, ...uR }, depthTest: false, depthWrite: false, transparent: true, vertexShader: COMMON + 'void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: COMMON + `uniform vec2 uAt, uRes; uniform float uTti, uN; out vec4 o; void main(){ float d = length(gl_FragCoord.xy - (uAt * 0.5 + 0.5) * uRes), k = (d - 26.0 - 64.0 * uTti) / 11.0, i = floor(k + 0.5); if (i < 1.0 || i > uN || abs(k - i) * 11.0 > 0.8) discard; o = vec4(mod(i, 2.0) < 0.5 ? ${hot('#ffb03a')} : ${hot('#ffe9a8')}, 1.0); }` })); riak.frustumCulled = false; riak.renderOrder = 11; riak.visible = false; scene.add(riak)
  const glow = (a: number, b: number, c: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(a, b, c, THREE.LinearSRGBColorSpace), toneMapped: false }), orb = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), glow(1, 0.93, 0.7)), halo = new THREE.Mesh(orb.geometry, glow(0.95, 0.62, 0.17)); halo.material.side = THREE.BackSide; halo.scale.setScalar(1.7); orb.scale.setScalar(3.2); orb.add(halo); orb.visible = false; inMirror(orb); scene.add(orb); const susul = Array.from({ length: 11 }, () => { const o = orb.clone(); o.visible = false; scene.add(o); return o })
  const roket = Array.from({ length: 6 }, () => { const m = toon(scene, uniforms, [{ g: new THREE.ConeGeometry(1.1, 7, 6).rotateX(-Math.PI / 2), color: '#f3e8da' }], 3); m.visible = false; return m })
  // Mateo di dalam kokpitnya, melambai, sesudah mendarat darurat di tepi sungai
  const DARAT = { s: PINTU.s + 330, lat: -44 }, mateo = toon(scene, uniforms, [{ g: box(1.1, 1.5, 0.9), color: '#c9543a', at: [0, 0, 0] }, { g: new THREE.IcosahedronGeometry(0.75, 1), color: '#c98a5c', at: [0, 1.35, 0] }]), lengan = toon(scene, uniforms, [{ g: box(0.42, 2.3, 0.42), color: '#c9543a', at: [0, 1.1, 0] }, { g: new THREE.IcosahedronGeometry(0.42, 0), color: '#c98a5c', at: [0, 2.35, 0] }]); mateo.visible = lengan.visible = false
  document.body.classList.add('ms-sneak', 'ms-pass', 'ms-lumbung'); radio.patient = true
  signal.addEventListener('abort', () => { document.body.classList.remove('ms-sneak', 'ms-pass', 'ms-lumbung', 'ms-naik', 'ms-hunted', 'ms-ring', 'ms-film'); $('bank').className = $('brake').className = $('rear').className = 'ngarai'; danger(false); water(0); radio.patient = false })
  const tilt = $('bank'), slow = $('brake'), hold = (n: HTMLElement, key: string, set: (on: boolean) => void) => { n.addEventListener('pointerdown', e => { n.setPointerCapture((e as PointerEvent).pointerId); set(true) }, { signal }); for (const k of ['pointerup', 'pointercancel']) n.addEventListener(k, () => set(false), { signal }); addEventListener('keydown', e => { if (e.code === key) set(true) }, { signal }); addEventListener('keyup', e => { if (e.code === key) set(false) }, { signal }); addEventListener('blur', () => set(false), { signal }) }
  hold(tilt, 'KeyA', on => { bank = on }); hold(slow, 'KeyS', on => { if (on && !brake) beep(240, 0.12, 0.025, 170); brake = on })

  // --- HUD
  const el = (tag: string, cls: string) => { const n = document.createElement(tag); n.className = cls; return n }, tulis = (n: Element, w: string) => { if (n.textContent !== w) n.textContent = w }
  const amber = el('span', 'ms-amber'), nyawa = el('span', 'ms-obat'), eye = el('span', 'ms-eye'), fill = el('i', ''), label = el('b', ''), tag = el('span', 'ms-tag'), lock = el('span', 'ms-lock'), tiang = [0, 1, 2].map(() => el('span', 'ms-topang')), papan = el('div', 'ms-tiga'), pJudul = el('b', ''), pIkon = [0, 1, 2].map(() => el('i', '')), awas = Array.from({ length: 6 }, () => el('span', 'ms-foe')), hitam = el('span', 'ms-black'); papan.append(pJudul, ...pIkon); lock.append(el('b', '')); eye.append(fill, label); $('ms-world').replaceChildren(amber, nyawa, eye, tag, ...awas, ...tiang, lock, papan, hitam); tag.style.setProperty('--who', '#ff8a3c')
  const lewati = document.createElement('button'); lewati.type = 'button'; lewati.className = 'ms-lewati'; lewati.hidden = true; tombolKecil(lewati, 'lewati', 'story.skip'); lewati.addEventListener('click', () => { if (run.phase === 'runtuh') { if (!out) host.scene.warm('3.6-tutup', true); out = HABIS } }, { signal }); document.body.append(lewati); signal.addEventListener('abort', () => lewati.remove())
  const hud = $('ms-hud'), isi = cincin('missile', 1); let hearts: HTMLElement[] = []; const p = new THREE.Vector3(), v = new THREE.Vector3(), back = new THREE.Vector3(), eul = new THREE.Euler(0, 0, 0, 'YXZ'), cq = new THREE.Quaternion(), dq = new THREE.Quaternion()
  onLang(() => tulis(label, t('m23.seen')), signal); tulis(label, t('m23.seen'))

  function lepas() { if (mode !== 'main' || rig!.paused || run.phase !== 'naik') return; if (!run.lepas()) beep(220, 0.1, 0.04) }
  const ledakDi = (s: number, lat: number, y: number) => { const a = at(s, lat); fx.kill(p.set(a.x, y, a.z)); boom('kill', [a.x, y, a.z]) }
  run.on = {
    bump: () => { hurtSound(); fx.scrape(run.f.pos, v.set(-Math.sign(run.lat) * Math.cos(run.road), 0, Math.sign(run.lat) * Math.sin(run.road)), run.f.vel, 14); rig.shake = Math.max(rig.shake, 0.7); buzz([60, 30, 40]) },
    crash: n => { hurtSound(); fx.kill(run.f.pos); boom('kill', [run.f.pos.x, run.f.pos.y, run.f.pos.z]); rig.shake = 1; buzz([120, 50, 200]); msg('', false, 0); if (n >= NYAWA) { radio.clear(); out = -2.4 } },
    lanjut: () => { gelapT = 1; rig.snap(); jet.group.visible = true; msg(t('m36.lagi', { n: NYAWA - run.jatuh }), false, 2.6); cq.setFromEuler(eul.set(0, run.f.yaw, 0)) },
    spot: () => { beep(988, 0.09, 0.05); if (!rig.talking) msg(t(run.tinggi ? 'm23.high' : 'm23.lamp'), false, 1.6) }, ketahuan: () => { beep(262, 1.8, 0.05, 131); radio.clear(); msg('', false, 0); out = -2.6 },
    jarum: () => { msg(t('m31.crack'), true, 3.4); beep(880, 0.12, 0.05) }, lewat: ok => { flyby(); beep(ok ? 880 : 520, 0.2, 0.05, ok ? 1760 : 700); buzz(30) },
    kejar: () => { say(['3.6-07'], true); beep(392, 0.3, 0.05, 523); beep(523, 0.3, 0.05, 392) },
    tembak: n => { beepT = 0; inside = false; beep(392, 0.4, 0.05, 523); if (n > 3) beep(311, 0.6, 0.05, 622) }, dodge: () => { flyby(); beep(880, 0.16, 0.05, 1760); buzz(30) }, kena: () => { amberT = 1; hurtSound(); fx.kill(run.f.pos); rig.shake = 0.8; buzz([90, 40, 90]); msg(t('m36.kena'), false, 1.4) },
    bahaya: (j, sisi, awal) => { const a = at(run.s + 330, 0); gemuruh = 1; boom('land', [a.x, 120, a.z]); buzz([80, 40, 160]); rig.shake = Math.max(rig.shake, 0.5); msg(t(j === 'pilar' ? 'm36.pilar' : j === 'longsor' ? (sisi > 0 ? 'm36.longsorL' : 'm36.longsorR') : sisi > 0 ? 'm36.batuR' : 'm36.batuL'), false, 3); if (awal) { say(['3.6-08'], true); mundur = 0.01 } },
    hantam: (j, s, lat) => { const a = at(s, lat); boom('land', [a.x, 20, a.z]); for (let k = 0; k < (j === 'pilar' ? 26 : 12); k++) { const w = at(s, j === 'pilar' ? (k / 26 - 0.5) * 140 : lat + (Math.random() - 0.5) * 30); fx.dust(w.x, 12 + Math.random() * 40, w.z, (Math.random() - 0.5) * 60, (Math.random() - 0.5) * 60, 13) } rig.shake = Math.max(rig.shake, 0.6); buzz(50) },
    atas: () => { if (!rig.talking) msg(t('m36.atas'), false, 2.2); beep(170, 0.7, 0.05, 90); buzz([50, 30, 50]) },
    tutup: () => { gemuruh = 1; const a = at(PINTU.s); boom('land', [a.x, 60, a.z]); rig.shake = Math.max(rig.shake, 0.6); msg(t('m36.tutup'), false, 2.4) }, mateo: () => { say(['3.6-09'], true); launch(); setTimeout(() => { if (!signal.aborted) launch() }, 260) },
    ledak: () => { for (const [l, y] of [[0, 60], [-9, 110], [9, 30], [4, 150]]) ledakDi(PINTU.s, l, y); rig.shake = 1; buzz([100, 40, 180]); msg(t('m36.miring'), true, 3) },
    naik: () => { cq.copy(camera.quaternion); if (run.serang === 1) { say(['3.6-10'], true); msg(t('m36.naik'), true, 3.4) } }, turun: () => { msg(t('m36.putar'), false, 2.4) }, lepas: () => { launch(); buzz(20) },
    retak: i => { run.titik(i, p); fx.kill(p); boom('air', [p.x, p.y, p.z]) }, tahap: n => setTimeout(() => { if (!signal.aborted && run.phase !== 'runtuh') { msg(t(n === 1 ? 'm36.pelat' : 'm36.lari'), false, 3.6); beep(n === 1 ? 300 : 420, 0.3, 0.05, n === 1 ? 160 : 760) } }, 1500), patah: (i, n) => { view.patahkan(i, n); run.titik(i, p); fx.kill(p); boom('kill', [p.x, p.y, p.z]); rig.shake = Math.max(rig.shake, 0.8); gemuruh = Math.max(gemuruh, 0.7); buzz([60, 30, 90]); for (let k = 0; k < 4; k++) { const q = k; setTimeout(() => { if (signal.aborted) return; p.set(run.f.pos.x + (Math.random() - 0.5) * 500, LUMBUNG_DI.y - 300, run.f.pos.z + (Math.random() - 0.5) * 500); fx.kill(p) }, 200 + q * 260) } if (n < 3) msg(t('m36.patah', { n }), true, 1.6); if (n === 2) say(['3.6-11'], true) },
    runtuh: () => { beep(130, 2.6, 0.05, 55); gemuruh = 1; jatuhT = false; ledakT = 0.6; hud.classList.remove('on'); pernah = false }, out: () => { if (!out) { host.scene.warm('3.6-tutup', true); out = 0.01 } },
  }

  /** empat jet kawan: beriring di depan; Zainab dan Hana mundur menahan pengejar; Mateo tinggal di tepi sungai; Cole ikut naik */
  function terbang(dt: number) {
    const T = rig!.time, { f } = run; if (mundur > 0) mundur += dt * (run.phase === 'kejar' ? 95 : 0); if (run.phase === 'susup') mundur = 0
    team.forEach(({ siapa, j }, i) => {
      const k = team[i], g = j.group, mundurkan = siapa === 'hana' || siapa === 'zainab'; j.trail.visible = false; j.u.uBurn.value = run.phase === 'susup' ? 0.3 : 0.75
      if (!run.ngarai) { g.visible = siapa === 'cole' && (run.phase === 'naik' || run.phase === 'turun') && mode === 'main'; if (g.visible) { g.position.copy(f.pos).add(v.set(-Math.cos(f.yaw) * 86, 30 + 5 * Math.sin(T * 0.8), Math.sin(f.yaw) * 86)); g.rotation.copy(eul.set(f.pitch, f.yaw, 0)); searah(g, dt, true); j.trailStep(dt) } return }
      const s = run.lead + (3 - i) * 52 - (mundurkan ? mundur : 0), on = mundurkan ? (mundur === 0 ? run.checkpoint < 2 : mundur < 420) : siapa === 'mateo' ? !run.buka : true; g.visible = on && s > run.s - 400; if (!g.visible) return
      const a = run.aman(s), sempit = [JARUM, PINTU].some(c => Math.abs(c.s - s) < 75), w = 1 - Math.exp(-2.4 * dt); k.lat += ((sempit ? 0 : THREE.MathUtils.clamp(a.lat, -half(s) + 24, half(s) - 24) * 0.8 + (i % 2 ? 15 : -15)) - k.lat) * w; k.y += ((a.y > 70 ? 104 : 62) + i * 5 - k.y) * w
      const c = at(s, k.lat), d = at(s + 60), belok = Math.atan2(Math.sin(d.yaw - c.yaw), Math.cos(d.yaw - c.yaw)); g.position.set(c.x, k.y + Math.sin(T * 0.9 + i * 1.7) * 2, c.z); const miring = sempit ? 1.4 : THREE.MathUtils.clamp(belok * 3.2, -0.8, 0.8); g.rotation.copy(eul.set(0, c.yaw, g.rotation.z + (miring - g.rotation.z) * (1 - Math.exp(-6 * dt)))); searah(g, dt); j.trailStep(dt); j.u.uGround.value.y = Math.max(0, heightAt(c.x, c.z)); if (siapa === 'mateo' && run.tutup >= 0 && Math.random() < 0.5) fx.damaged(g.position, false)
    })
    // Mateo sudah mendarat
    const m = team[0].j.group, tiba = run.phase === 'kejar' && run.buka; mateo.visible = lengan.visible = tiba; if (tiba) { const a = at(DARAT.s, DARAT.lat), y = Math.max(0, heightAt(a.x, a.z)) + 3; m.visible = true; m.position.set(a.x, y, a.z); m.rotation.copy(eul.set(0.03, a.yaw + 0.5, 0.12)); team[0].j.u.uBurn.value = 0; m.updateMatrixWorld(); for (const o of [mateo, lengan]) { o.position.copy(m.localToWorld(v.set(o === lengan ? 0.9 : 0, 2.1, -3.4))); o.scale.setScalar(1.7) } mateo.rotation.y = a.yaw + 0.5; lengan.rotation.set(0, a.yaw + 0.5, -0.4 + 0.55 * Math.sin(T * 5)); if (Math.random() < 0.3) fx.damaged(p.copy(m.position).setY(y + 4), true) }
  }
  function step(dt: number, inp: Input) {
    const T = rig!.time, { f } = run
    if (mode === 'latar') { rig!.orbit(dt, f.pos.y - 6); rig!.pose(dt); jet.trail.visible = false; view.step(run, dt, T); terbang(dt); fx.step(dt); return }
    if (!auto && !q.has('sim')) { run.hold = bank; run.brake = brake }
    run.step(dt, inp); const shown = run.phase !== 'jatuh' || run.t < 1.1; rig!.pose(dt); jet.group.visible = shown; if (run.tilt > 0.01) jet.group.rotation.z += run.tilt * 1.4; jet.trail.visible = f.burn > 0.3 || run.phase === 'naik'; rig!.tick(dt); view.step(run, dt, T); terbang(dt)
    if (!run.ngarai) cq.slerp(dq.setFromEuler(eul.set(run.f.pitch, run.f.yaw, run.f.bank * 0.35)), 1 - Math.exp(-4.2 * dt))
    if (run.phase === 'susup') { if (run.s > 2420) say(['3.6-05', '3.6-06']); if (run.lihat > 0 && (run.sorot || run.tinggi) && (beepT -= dt) < 0) { beepT = 0.5 - 0.36 * run.lihat; beep(988, 0.06, 0.045) } }
    if (run.phase === 'runtuh') film(dt); uniforms.uClear.value += ((run.phase === 'runtuh' && run.t > HENTI - 0.5 ? 0.12 : 1) - uniforms.uClear.value) * Math.min(1, dt * (run.phase === 'runtuh' ? 0.42 : 9)) // senja turun saat lentera-lenteranya naik
    if (run.bahaya && run.phase === 'kejar') gemuruh = Math.max(gemuruh, 0.5); gemuruh = Math.max(0, gemuruh - dt * 0.4); water(0.05 + gemuruh * 0.45 + (run.ngarai ? 0.03 : 0))
    roket.forEach((m, i) => { const r = run.misil[i]; m.visible = !!r; if (!r) return; m.position.copy(r.pos); m.lookAt(v.copy(r.pos).sub(r.vel)); if (Math.random() < 0.35) fx.flare(r.pos) })
    if (run.kunci >= 1 && kunciT < 1) beep(1320, 0.06, 0.035); kunciT = run.kunci
    // cahaya mereka
    const n = run.shot; orb.visible = !!n; if (n) { orb.position.copy(n.pos); if (Math.random() < 0.6) fx.flare(n.pos) } const jarak = n?.live ? n.pos.distanceTo(f.pos) : 0; susul.forEach((o, i) => { const d = n?.live ? n.lain[i] : null; o.visible = !!d; if (d) o.position.copy(f.pos).addScaledVector(d, jarak * (1.05 + i * 0.03)) }); if (!!n?.live !== alarm) danger((alarm = !!n?.live))
    if (n?.live) { if ((beepT -= dt) < 0) { beepT = run.now ? 0.075 : Math.min(0.5, Math.max(0.11, n.tti * 0.2)); if (run.now) beep(1760, 0.055, 0.06); else beep(880, 0.05, 0.035) } if (run.now && !inside) { inside = true; buzz(70) } }
    amberT = Math.max(0, amberT - dt / 1.6); gelapT = Math.max(0, gelapT - dt / 0.8)
    if (out < 0 && (out += dt) >= 0) { out = 0; radio.clear(); hud.classList.remove('on'); if (run.phase === 'ketahuan') host.fail(0, 'm36.ketahuan'); else host.fail(0, 'm36.tiga', run.checkpoint ? (`m36.a${run.checkpoint}` as 'm36.a1') : undefined) }
    else if (out > 0 && ((out += dt) > HABIS || (out > 1.5 && !radio.busy))) { out = 0; host.win({ time: run.time, stars: [true, run.bersih, run.satu] }) }
  }
  /** Lumbung miring dan jatuh ke gurun, lalu lentera-lenteranya naik. Dilihat dari sisi, dengan jet Bayu di depan */
  const mata = new THREE.Vector3(), pandang = new THREE.Vector3()
  /** kamera jatuhnya: dari samping saat miring, lalu berlari di sisi kapal sepanjang seretan, dan mundur saat semuanya diam */
  function kamera(k: number) {
    const s = jalan(k), diam = smooth(HENTI - 1.5, HENTI + 5, k), a = k < 5 ? { a: 760, r: 1650, y: 640 } : { a: 1050 + s * 0.74 - 1050 * diam - 330 * smooth(SENTUH_T, SENTUH_T + 5, k), r: 1330 + 560 * diam, y: GURUN.y + 165 + 230 * smooth(SENTUH_T + 0.5, SENTUH_T + 4, k) + 70 * diam }; const c = maju(a.a, a.r), y = k < SENTUH_T ? 1452 - 770 * Math.max(0, (k - LEPAS) / (SENTUH_T - LEPAS)) ** 2 : GURUN.y + 300 - 190 * smooth(SENTUH_T, SENTUH_T + 4, k), q = maju(s - 340 * diam + 120 * seret(k), -60)
    mata.set(c.x, a.y, c.z); pandang.set(q.x, (k < 5 ? y - 230 : k < SENTUH_T ? y - 130 : y - 90) + 210 * diam, q.z)
  }
  function film(_dt: number) {
    const k = run.t, { f } = run; if (k > 6.2) say(['3.6-12'], true); gemuruh = Math.max(gemuruh, k < SENTUH_T ? 0.2 + 0.5 * (k / SENTUH_T) : k < HENTI ? 0.55 + 0.45 * seret(k) : 0.7 * Math.exp(-(k - HENTI) / 1.6)); rig!.shake = Math.max(rig!.shake, 0.75 * seret(k)); kamera(k)
    if (k > SENTUH_T && !jatuhT) { jatuhT = true; for (let d = 0; d < 3; d++) boom('kill', [mata.x + d * 40, mata.y, mata.z]); rig!.shake = 1; buzz([260, 60, 400]); beep(64, 2.4, 0.09, 32) }
    if (k > ledakT && k < HENTI) { ledakT = k + 0.7 + Math.random() * 0.5; if (k > SENTUH_T || k < LEPAS + 1.5) boom(k > SENTUH_T ? 'land' : 'kill', [mata.x + (Math.random() - 0.5) * 500, mata.y, mata.z + 300]) }
    // dua jet kecil di antara kamera dan kapalnya, supaya besarnya terasa
    const jauh = pandang.clone().sub(mata).setY(0).normalize(), sisi = new THREE.Vector3(-jauh.z, 0, jauh.x); f.pos.copy(mata).addScaledVector(jauh, 150).addScaledVector(sisi, 34 + 7 * Math.sin(k * 0.5)); f.pos.y = mata.y - 25 + 2 * Math.sin(k * 0.8); f.yaw = LUMBUNG_DI.yaw; f.pitch = 0.02; f.bank = 0.08 * Math.sin(k * 0.6); jet.group.position.copy(f.pos); jet.group.rotation.set(f.pitch, f.yaw, f.bank); jet.group.visible = true; jet.trail.visible = false
    const cole = team[1].j; cole.group.visible = true; cole.trail.visible = false; cole.group.position.copy(mata).addScaledVector(jauh, 320).addScaledVector(sisi, 96 + 10 * Math.sin(k * 0.4)); cole.group.position.y = mata.y - 8 + 3 * Math.sin(k * 0.7 + 1); cole.group.rotation.copy(eul.set(0.03, f.yaw, 0.12 * Math.sin(k * 0.5 + 2)))
  }
  function draw() {
    const on = mode === 'main', live = on && run.flying, { f } = run, { pin } = rig!, ringing = live && !!run.shot?.live && run.shot.tti < 2.6, cut = on && run.phase === 'runtuh', naik = on && (run.phase === 'naik' || run.phase === 'turun' || (run.phase === 'jatuh' && run.checkpoint === 3))
    if (cut) { const g = rig!.shake * rig!.shake * 6; kamera(run.t); camera.position.copy(mata); camera.position.x += Math.sin(rig!.time * 61) * g; camera.position.y += Math.sin(rig!.time * 73) * g; camera.lookAt(pandang); camera.fov = 50; rig!.lens(); rig!.reticle(false) }
    else if (naik) { const s = rig!.shake * rig!.shake * 3; camera.fov = 62; camera.quaternion.copy(cq); camera.position.copy(f.pos).add(v.set(0, 10, 50).applyQuaternion(cq)); camera.position.y = Math.max(camera.position.y, heightAt(camera.position.x, camera.position.z) + 6); camera.position.x += Math.sin(rig!.time * 61) * s; camera.position.z += Math.sin(rig!.time * 73) * s; rig!.lens(); rig!.reticle(false); jet.reticle.visible = live && run.phase === 'naik' && !ringing; jet.reticle.position.copy(f.pos).addScaledVector(run.aim, 640) }
    else if (on) { rig!.chase(run.bahaya ? 0.2 : 0); rig!.reticle(live && !ringing) }
    const cls = document.body.classList; cls.toggle('ms-ring', ringing); cls.toggle('ms-film', cut); cls.toggle('ms-naik', naik); cls.toggle('ms-hunted', live && run.phase === 'kejar'); lewati.hidden = !cut
    if (hearts.length !== run.tune.hp) { hearts = Array.from({ length: run.tune.hp }, () => document.createElement('i')); $('hp').replaceChildren(...hearts) } hearts.forEach((h, i) => { h.className = i < run.hp ? 'on' : '' })
    nyawa.hidden = !live; tulis(nyawa, t('m36.jet', { n: run.jatuh, of: NYAWA })); eye.hidden = !live || run.phase !== 'susup'; fill.style.width = `${Math.round(run.lihat * 100)}%`; eye.classList.toggle('hot', run.sorot || run.tinggi); amber.style.opacity = on ? (amberT * 0.7).toFixed(3) : '0'; hitam.style.opacity = run.phase === 'jatuh' && run.jatuh < NYAWA ? smooth(1.3, 1.9, run.t).toFixed(2) : gelapT.toFixed(2)
    tag.hidden = !(live && run.phase === 'susup'); if (!tag.hidden) { tulis(tag, t('m31.follow')); pin(tag, p.copy(team[3].j.group.position).setY(team[3].j.group.position.y + 14), true, SIDE) }
    tiang.forEach((n, i) => { const patah = run.patahKe.includes(i); n.hidden = !live || run.phase !== 'naik'; if (n.hidden) return; run.titik(i, p); pin(n, p, !patah, [40, 150]); n.classList.toggle('retak', run.patah[i] > 0 && !patah); n.classList.toggle('patah', patah); n.classList.toggle('tutup', !patah && !run.terbuka(i)) }); papan.hidden = !live || !naik; if (!papan.hidden) { tulis(pJudul, t('m36.papan', { n: run.patahKe.length })); URUT.forEach((i, k) => { pIkon[k].className = run.patahKe.includes(i) ? 'patah' : !run.terbuka(i) ? 'tutup' : run.patah[i] > 0 ? 'retak' : '' }) }
    awas.forEach((n, k) => { const b = run.puing.filter(b => !b.kena && b.y > f.pos.y && Math.hypot(b.u - run.u, b.w - run.w) < b.r + 45)[k]; n.hidden = !live || !b; if (!b) return; const yw = LUMBUNG_DI.yaw; p.set(LUMBUNG_DI.x + Math.cos(yw) * b.u - Math.sin(yw) * b.w, b.y, LUMBUNG_DI.z - Math.sin(yw) * b.u - Math.cos(yw) * b.w); pin(n, p, false) }); const prey = live && run.phase === 'naik' && run.incar >= 0; lock.hidden = !prey; if (prey) { run.titik(run.incar, p); pin(lock, p, false); lock.classList.toggle('on', run.kunci >= 1); lock.style.setProperty('--k', `${Math.round(run.kunci * 100)}%`) }
    const r = ringOf(); for (const k in rings) rings[k].ring.visible = false; riak.visible = false; if (ringing) { onScreen(camera, f.pos, back); r.ring.visible = true; r.uniforms.uAt.value.set(back.x, back.y); r.uniforms.uTti.value = Math.max(0, run.shot!.tti); const b = run.shot!.jumlah - 1; riak.visible = b > 0; uR.uAt.value.set(back.x, back.y); uR.uTti.value = r.uniforms.uTti.value; uR.uN.value = b }
    slow.className = `ngarai${run.brake ? ' on' : ''}`; const c = run.celah; tilt.className = `ngarai${run.hold ? ' on' : live && c && c.d < 380 && c.d > -40 ? ' now' : ''}`; isi(run.reload > 0 ? 0 : 1, run.reload > 0 ? run.reload : 0); $('missile').className = !live || run.phase !== 'naik' || run.reload > 0 ? 'wait' : run.kunci >= 1 ? 'now' : ''
    if (gelapT > 0.9 && on) void 0; rig!.draw(cold); if (on) mirror(rig!.renderer, f, live && run.phase === 'kejar', run.shot?.live ? 'aim' : '', view.ekor.filter(m => m.visible).map(m => ({ pos: m.position, away: 0 })))
    if (live && run.tune.cue && run.now && (pernah || run.hits > 0 || run.dodged === 0)) $('fire').className = 'now'
  }
  function begin(quick: boolean, from = 0) {
    mode = 'main'; rig!.paused = false; out = amberT = gelapT = gemuruh = 0; bank = brake = false; mundur = from >= 2 ? 999 : 0; run.reset(savedLevel(), from); input.top = false; input.used = false; jet.group.visible = true; pernah = quick
    rig!.snap(); rig!.clear(); if (!quick) rig!.forget(); hud.classList.add('on'); startMusic(); buzz(20); cq.setFromEuler(eul.set(0, run.f.yaw, 0)); msg(t(from === 3 ? 'm36.naik' : from ? 'm36.kejar' : 'm36.awal'), true, 4)
  }
  const api: MissionStage = {
    idle() { mode = 'latar'; water(0); rig.paused = false; hud.classList.remove('on'); lewati.hidden = true; rig.clear(); run.reset(savedLevel()); out = 0; uniforms.uClear.value = 1; orb.visible = false; for (const o of susul) o.visible = false; jet.group.visible = true; if (alarm) danger((alarm = false)); rig.snap(); rig.orbit(0, run.f.pos.y - 6) },
    start: (_, quick) => begin(quick, num('dari', 0)), retry: () => begin(true, run.phase === 'ketahuan' ? 0 : run.checkpoint), pause(on) { rig.paused = on; if (on) { water(0); bank = brake = false } },
  }
  const bot = (name: string | null) => makePilot(run, HABITS[name ?? 'biasa'] ?? HABITS.biasa, { roll: () => { if (run.f.roll()) run.rolled() }, lepas })
  let auto: ReturnType<typeof bot> | null = null
  // ?misi=3.6&langsung=1&dari=1 : mulai dari titik ulang (1 dikejar, 2 di tengah kejaran, 3 naik). &jarak=3280 : bekukan gambar di sana. &tembak=0.6 : saat cincin (&ke=3 : cincin ketiga). &patah=1 : sesudah penopang ke-n patah. &akhir=9 : detik sesudah Lumbung mulai jatuh. &lagi=0.5 : sekian detik sesudahnya
  if (['jarak', 'tembak', 'patah', 'akhir', 'naik'].some(k => q.has(k))) {
    document.body.classList.add('ms-fly'); begin(false, num('dari', 0)); const pilot = bot(q.get('pilot') ?? 'rapi'); host.fail = () => {}; host.win = () => {}; rig.chase(); rig.draw(cold) /* peta tanah harus terkirim utuh sekali sebelum sebagian diubah */; const maju = () => { rig.time = uniforms.uTime.value += 1 / 60; step(1 / 60, pilot(1 / 60)) }; let sejak = -1, lama: object | null = null, ke = 0
    for (let i = 0; i < 60 * 400; i++) { maju(); if (i % 4 === 0) { if (run.ngarai) rig.chase() } if (run.shot !== lama) { lama = run.shot; if (lama) ke++ } const kena = q.has('jarak') ? run.s >= num('jarak', 0) : q.has('tembak') ? !!run.shot?.live && run.shot.tti < num('tembak', 1) && ke >= num('ke', 1) : q.has('patah') ? run.patahKe.length >= num('patah', 1) : q.has('naik') ? run.phase === 'naik' && run.t >= num('naik', 2) : run.phase === 'runtuh' && run.t >= num('akhir', 3); if (sejak < 0 && kena) sejak = 0; if (sejak >= 0 && (sejak += 1 / 60) >= num('lagi', 0)) break }
    addEventListener('uji-maju', () => { for (let i = 0; i < 3; i++) maju(); draw() }); draw(); if (q.has('lihat')) { const [x, y, z, a, b, c] = q.get('lihat')!.split(',').map(Number); camera.position.set(x, y, z); camera.lookAt(a, b, c); camera.fov = 50; rig.lens(); rig.draw(cold) }
    document.body.dataset.ready = JSON.stringify({ phase: run.phase, s: Math.round(run.s), lat: Math.round(run.lat), y: Math.round(run.f.pos.y), hp: run.hp, patah: run.patahKe.length, x: Math.round(run.f.pos.x), z: Math.round(run.f.pos.z), tris: rig.renderer.info.render.triangles, calls: rig.renderer.info.render.calls }); return { idle() {}, start() {}, retry() {}, pause() {} }
  }
  auto = q.has('pilot') ? bot(q.get('pilot')) : null; api.idle(); void KEJAR
  rig.run({
    speed: num('cepat', 1), step: dt => step(dt, auto && mode === 'main' ? auto(dt) : input), frame: draw, playing: () => mode === 'main', quiet: () => mode === 'latar' || run.phase === 'runtuh', burn: () => (run.ngarai ? run.f.burn - 0.3 * run.slow : 0.8),
    state: () => ({ misi: '3.6', mode, phase: run.phase, time: +run.time.toFixed(1), s: Math.round(run.s), lat: Math.round(run.lat), y: Math.round(run.f.pos.y), hp: run.hp, jatuh: run.jatuh, hits: run.hits, dodged: run.dodged, lihat: +run.lihat.toFixed(2), tilt: +run.tilt.toFixed(2), slow: +run.slow.toFixed(2), u: Math.round(run.u), kunci: +run.kunci.toFixed(2), incar: run.incar, patah: run.patahKe.length, serang: run.serang, bersih: run.bersih, checkpoint: run.checkpoint, tti: +(run.shot?.live ? run.shot.tti : 9).toFixed(2), yaw: +run.f.yaw.toFixed(2) }),
  })
  return api
}
