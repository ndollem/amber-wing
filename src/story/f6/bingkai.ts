// Rangka tampilan kelima misi Fase 6: Amber Wing yang makin dipreteli, misil damar, misil manusia dengan lampu dan nada, cincin di sekeliling matahari, HUD, menang dan kalah.
// Aturannya di berkas masing-masing misi; yang di sini hanya menggambar dan membunyikan.
import * as THREE from 'three'
import type { Level } from '../../difficulty'
import { level as savedLevel } from '../../difficulty'
import type { Flight, Input } from '../../flight'
import { COMMON, FRAG, hot, type Uniforms } from '../../glsl'
import { onLang, t, type Key } from '../../i18n'
import { bentukDari, catBaru, rakit, type Cat, type Rancangan } from '../../pesawat/fase3/alat'
import { MISIL_DINGIN } from '../../pesawat/fase4/kapadokia'
import { AMBER_WING, LEPAS } from '../../pesawat/fase5/amberwing'
import { beep, buzz, danger, flyby, hurtSound, hush, launch, startMusic, water, flareSound } from '../../sound'
import { $ } from '../../stage'
import { cincin, tombolKecil } from '../../tombol'
import { SUN } from '../../world'
import type { MissionHost, MissionStage, Outcome } from '../missions'
import type { Code } from '../naskah.gen'
import { PipitEngine } from '../pipit'
import { makeRig, type Rig, type RigSetup } from '../rig'
import type { Bahaya, Damar, Pengunci, Sasaran } from './tempur'
import './f6.css'

export const BESAR = 1.45
/** jet pemain tanpa api bawaan: lidah api damarnya sudah bagian dari bentuknya */
export const JET6 = { ...AMBER_WING, mesin: [] }
export interface Run6 { f: Flight; hp: number; maxHp: number; flying: boolean; time: number; phase: string; checkpoint: number; damar?: Damar; kunci?: Pengunci; bahaya?: Bahaya; reset(level: Level, dari?: number): void; step(dt: number, inp: Input): void; rolled?(): void; lepas?(): boolean }
export const el = (tag: string, cls = '', text = '') => { const n = document.createElement(tag); n.className = cls; n.textContent = text; return n }
export const tulis = (n: Element, w: string) => { if (n.textContent !== w) n.textContent = w }

/** cincin di sekeliling matahari. sisa 1 = baru muncul, 0 = setipis rambut. Hanya Bayu yang melihatnya */
export function cincinMatahari(scene: THREE.Scene, uniforms: Uniforms, sisa: number) {
  const u = { uSisa: { value: sisa } }, m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...uniforms, ...u }, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: COMMON + 'out vec2 q; void main(){ q = position.xy; vec3 r = normalize(cross(SUN, vec3(0.0, 1.0, 0.0))), k = cross(r, SUN); gl_Position = projectionMatrix * viewMatrix * vec4(uCam + (SUN + (r * q.x + k * q.y) * 0.46) * 9000.0, 1.0); }',
    fragmentShader: COMMON + FRAG + `uniform float uSisa; in vec2 q; out vec4 o; void main(){ float r = length(q) * 0.46, R = mix(0.112, 0.4, uSisa) + 0.0015 * sin(uTime * 0.9), w = fwidth(r); if (abs(r - R) < max(w * 1.1, 0.0016)) { o = vec4(${hot('#ffb03a')}, 1.0); return; } if (r < R && r > R - 0.02 && bayer() < 0.22) { o = vec4(${hot('#ffe9a8')}, 1.0); return; } discard; }` })); m.frustumCulled = false; m.renderOrder = -9; scene.add(m); void SUN; return u.uSisa
}
/** cahaya damar yang mekar lalu menutup di sekeliling sesuatu */
export function makeMekar(scene: THREE.Scene, uniforms: Uniforms, n = 4) {
  const list = Array.from({ length: n }, () => { const u = { uT: { value: 1 } }, m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 3), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...uniforms, ...u }, depthWrite: false, side: THREE.DoubleSide, vertexShader: COMMON + 'out vec3 n, wp; void main(){ n = mat3(modelMatrix) * normal; wp = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }', fragmentShader: COMMON + FRAG + `uniform float uT; in vec3 n, wp; out vec4 o; void main(){ float tepi = 1.0 - abs(dot(normalize(n), normalize(uCam - wp))); if (bayer() > (tepi * tepi * 1.1 + 0.18) * (1.0 - uT)) discard; o = vec4(tepi > 0.7 ? ${hot('#fff6d2')} : tepi > 0.4 ? ${hot('#ffd77a')} : ${hot('#ffb03a')}, 1.0); }` })); m.visible = false; m.renderOrder = 6; m.frustumCulled = false; scene.add(m); return { m, u, r: 40, ikut: null as THREE.Vector3 | null } }); let k = 0
  return { di(p: THREE.Vector3, r: number, ikut = false) { const x = list[k++ % n]; x.m.position.copy(p); x.r = r; x.u.uT.value = 0; x.m.visible = true; x.ikut = ikut ? p : null }, step(dt: number) { for (const x of list) if (x.m.visible) { x.u.uT.value += dt / 1.25; const q = x.u.uT.value; if (q >= 1) { x.m.visible = false; continue } if (x.ikut) x.m.position.copy(x.ikut); x.m.scale.setScalar(x.r * (0.25 + 0.75 * (1 - (1 - q) ** 3))) } } }
}
const cahaya = (hex: string) => new THREE.MeshBasicMaterial({ color: new THREE.Color().setStyle(hex, THREE.LinearSRGBColorSpace), toneMapped: false })

export interface Bingkai<R extends Run6> { rig: Rig; run: R; host: MissionHost; signal: AbortSignal; mode: 'latar' | 'main'; atas: HTMLElement; dunia: HTMLElement; mekar: ReturnType<typeof makeMekar>; q: URLSearchParams; num(k: string, d: number): number
  /** pesan besar */ pesan(k: Key, baik?: boolean, sec?: number, vars?: Record<string, string | number>): void; say(c: Code[], soon?: boolean): void
  menang(sec: number, o: () => Outcome): void; kalah(sec: number, sebab: Key, lagi?: Key): void; /** kilat matahari 0..1 */ kilat: number; gelap: number
  /** deretan titik di kiri atas: benih, kapal selam, kesempatan */ titik(kode: Key, warna?: string): (isi: number, dari: number, lihat?: boolean) => void
  pin(): HTMLElement; /** letakkan penanda: tetap di dalam bagian layar yang tidak tertutup radio dan tombol */ taruh(n: HTMLElement, p: THREE.Vector3): void; film: boolean; /** tombol lewati saat film */ lewati: (() => void) | null; diselamatkan(n: number): void; readonly berhenti: boolean }
export interface Isi<R extends Run6> { /** tanpa jantung, tombol, dan penghitung */ polos?: boolean; id: '6.1' | '6.2' | '6.3' | '6.4' | '6.5'; kelas?: string; /** komponen yang sudah dilepas */ lepas: number; sisa: number; rig: Omit<RigSetup, 'flight' | 'canRoll'>; flare?: boolean; tanpaMisil?: boolean; tanpaMatahari?: boolean
  rakit(b: Bingkai<R>): { step(dt: number, T: number): void; /** kamera sendiri: true = sudah diatur */ kamera?(): boolean; draw?(live: boolean): void; /** sesudah layar digambar, misalnya kaca spion */ sesudah?(live: boolean): void; mulai?(quick: boolean, dari: number): void; latar?(): void; /** gambar sendiri seluruh layar */ ganti?(): boolean; state?(): object }
  bot(name: string): (dt: number) => Input; lepas0?: string }

export function bingkai<R extends Run6>(host: MissionHost, run: R, o: Isi<R>): MissionStage | null {
  const { signal, radio } = host, q = new URLSearchParams(location.search), num = (k: string, d: number) => Number(q.get(k) ?? d), cold = new PipitEngine()
  let mode: 'latar' | 'main' = 'latar', out = 0, hasil: (() => Outcome) | null = null, gagal: [Key, Key?] | null = null, beepT = 0, alarm = false, dulu = 9, kunciT = 0
  const rig = makeRig(host, { skin: JET6, size: BESAR, theme: 'biru', ...o.rig, flight: () => run.f, canRoll: () => mode === 'main' && run.flying, rolled: () => run.rolled?.(), urgent: () => !!run.bahaya?.kini, missile: lepas, flare: () => { if (mode !== 'main' || !run.flying || rig!.paused || !run.bahaya) return; if (run.bahaya.pakaiFlare()) { flareSound(); for (let i = 0; i < 10; i++) rig!.fx.flare(run.f.pos) } else beep(220, 0.1, 0.04) } })
  if (!rig) return null
  const { scene, uniforms, jet, fx } = rig, G = jet.u as unknown as Record<string, { value: number }>
  const pasang = (n: number) => LEPAS.forEach((k, i) => { if (G[k]) G[k].value = i < n ? 0 : 1 }); pasang(o.lepas)
  const kelas = ['f6', ...(o.kelas ? [o.kelas] : []), ...(o.flare ? ['f6-flare'] : [])]; document.body.classList.add(...kelas); radio.patient = true
  signal.addEventListener('abort', () => { document.body.classList.remove(...kelas, 'ms-film', 'f6-ada-bar', 'f6-polos'); danger(false); water(0); hush(false); radio.patient = false; lewat.remove(); $('missile').className = ''; $('flare').className = '' })
  if (!o.tanpaMatahari) cincinMatahari(scene, uniforms, o.sisa)
  const mekar = makeMekar(scene, uniforms), g0 = new THREE.IcosahedronGeometry(1, 1), peluru = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(g0, cahaya('#fff3c4')), h = new THREE.Mesh(g0, cahaya('#ffb03a')); h.material.side = THREE.BackSide; h.scale.setScalar(1.8); m.add(h); m.scale.setScalar(2.4); m.visible = false; m.frustumCulled = false; scene.add(m); return m })
  const misil = Array.from({ length: 4 }, () => { const m = rakit(uniforms as never, MISIL_DINGIN); m.scale.setScalar(1.9); m.visible = false; scene.add(m); return m })

  // --- HUD
  const dunia = $('ms-world'), atas = el('div', 'f6-atas'), jumlah = el('b', ''), putih = el('i', 'f6-kilat'), hitam = el('i', 'f6-gelap'), lampu = el('div', 'f6-lampu'), titikLampu = Array.from({ length: 5 }, () => el('i', '')), kata = el('span', ''), hud = $('ms-hud'); lampu.append(...titikLampu, kata); atas.append(jumlah); jumlah.hidden = true; dunia.replaceChildren(putih, atas, lampu, hitam)
  const proyek = new THREE.Vector3(); let selamat = -1, hearts: HTMLElement[] = []; const isiMisil = cincin('missile', run.damar?.maks ?? 4), isiFlare = cincin('flare', 3)
  const lewat = document.createElement('button'); lewat.type = 'button'; lewat.className = 'ms-lewati'; lewat.hidden = true; tombolKecil(lewat, 'lewati', 'story.skip'); lewat.addEventListener('click', () => b.lewati?.(), { signal }); document.body.append(lewat)
  onLang(() => { if (selamat >= 0) tulis(jumlah, t('f6.selamat', { n: selamat })) }, signal)
  const b: Bingkai<R> = {
    rig, run, host, signal, atas, dunia, mekar, q, num, kilat: 0, gelap: 0, film: false, lewati: null, get mode() { return mode }, set mode(_) { /* diatur bingkai */ }, get berhenti() { return out !== 0 },
    pesan: (k, baik = true, sec = 2.4, vars) => rig.msg(t(k, vars), baik, sec), say: rig.say,
    menang(sec, f) { if (!out) { out = Math.max(0.01, sec); hasil = f; gagal = null } }, kalah(sec, sebab, lagi) { if (!out) { out = Math.max(0.01, sec); gagal = [sebab, lagi]; hasil = null; radio.clear() } },
    titik(kode, warna = '') { const n = el('span', ''), nama = el('u', ''), kotak = el('u', ''); nama.style.textDecoration = kotak.style.textDecoration = 'none'; kotak.style.marginLeft = '6px'; n.append(nama, kotak); atas.append(n); onLang(() => tulis(nama, t(kode)), signal); let l = -1, m = -1; return (isi, dari, lihat = true) => { n.hidden = !lihat; if (isi === l && dari === m) return; l = isi; m = dari; kotak.replaceChildren(...Array.from({ length: dari }, (_, i) => el('i', `${warna}${i < isi ? ' on' : ''}`))) } },
    pin() { const n = el('span', 'f6-pin'), u = el('u', ''), s = el('small', ''); n.append(u, s); n.hidden = true; dunia.append(n); return n },
    taruh(n, p) { const v = proyek.copy(p).applyMatrix4(rig.camera.matrixWorldInverse), belakang = v.z > -1; v.applyMatrix4(rig.camera.projectionMatrix); let x = belakang ? -v.x : v.x, y = belakang ? -v.y : v.y; const W = innerWidth, H = innerHeight, luar = belakang || Math.abs(x) > 1 || Math.abs(y) > 1, x0 = 178, x1 = W - 205, y0 = 112, y1 = H - 44; if (luar) { const m = Math.max(Math.abs(x), Math.abs(y), 1e-3); x /= m; y /= m } let X = ((x + 1) * W) / 2, Y = ((1 - y) * H) / 2; const tepi = luar || X < 30 || X > W - 30 || Y < 84; if (tepi) { X = Math.min(x1, Math.max(x0, X)); Y = Math.min(y1, Math.max(y0, Y)) } n.classList.toggle('edge', tepi); n.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px) translate(-50%,-50%)` },
    diselamatkan(n) { jumlah.hidden = false; if (n === selamat) return; const naik = n > selamat && selamat >= 0; selamat = n; tulis(jumlah, t('f6.selamat', { n })); if (naik) { jumlah.classList.remove('naik'); void jumlah.offsetWidth; jumlah.classList.add('naik') } },
  }
  function lepas() { if (mode !== 'main' || rig!.paused || !run.flying || out || o.tanpaMisil) return; if (run.lepas?.()) { launch(); buzz(18) } else beep(220, 0.1, 0.04) }
  if (run.bahaya) pasangBahaya()
  function pasangBahaya() { const w = run.bahaya!.on; w.lolos = () => { flyby(); beep(880, 0.16, 0.05, 1500); buzz(30); rig!.msg(t('say.dodged'), true, 1.1) }; w.kecoh = () => { beep(700, 0.2, 0.05, 1200); rig!.msg(t('say.decoyed'), true, 1.3) }; w.kena = () => { run.hp--; hurtSound(); fx.kill(run.f.pos); rig!.shake = 1; buzz([90, 40, 120]); rig!.msg(t('m36.kena'), false, 1.4) } }
  const isi = o.rakit(b), v = new THREE.Vector3()

  function step(dt: number, inp: Input) {
    const T = rig!.time, { f } = run
    if (mode === 'latar') { rig!.orbit(dt, f.pos.y - 4); rig!.pose(dt); jet.trail.visible = false; if (G.uDamar) G.uDamar.value = 0.15; isi.step(dt, T); fx.step(dt); return }
    if (!b.film) run.step(dt, inp); rig!.pose(dt); rig!.tick(dt); if (G.uDamar) G.uDamar.value += ((run.flying ? 0.22 + 0.78 * f.burn : 0) - G.uDamar.value) * Math.min(1, dt * 5); jet.trail.visible = f.burn > 0.3
    isi.step(dt, T); mekar.step(dt); b.kilat = Math.max(0, b.kilat - dt * 1.1)
    peluru.forEach((m, i) => { const p = run.damar?.list[i]; m.visible = !!p; if (p) { m.position.copy(p.pos); if (Math.random() < 0.7) fx.flare(p.pos) } })
    const B = run.bahaya; misil.forEach((m, i) => { const p = B?.list[i]; m.visible = !!p; if (p) { m.position.copy(p.pos); m.lookAt(v.copy(p.pos).sub(p.vel)) } })
    // tanpa cincin: hanya nada yang makin rapat, lalu nada panjang yang tinggi saat waktunya menghindar
    const d = B && run.flying ? B.dekat : null; if (!!d !== alarm) danger((alarm = !!d)); if (d && B) { if ((beepT -= dt) < 0) { beepT = B.kini ? 0.09 : Math.min(0.55, Math.max(0.12, d.tti * 0.16)); beep(B.kini ? 1660 : 740, B.kini ? 0.08 : 0.05, B.kini ? 0.06 : 0.04) } if (B.kini && dulu >= B.jendela) buzz(70); dulu = d.tti } else dulu = 9
    if (run.kunci) { if (run.kunci.k >= 1 && kunciT < 1) beep(1320, 0.06, 0.035); kunciT = run.kunci.k }
    if (out && (out -= dt) <= 0) { out = 0; hud.classList.remove('on'); if (hasil) { const h = hasil(); hasil = null; host.win(h) } else if (gagal) host.fail(0, gagal[0], gagal[1]) }
  }
  function draw() {
    const on = mode === 'main', live = on && run.flying && !b.film; if (on && isi.ganti?.()) { hudDraw(false); return }
    if (on && !isi.kamera?.()) { rig!.chase(run.phase === 'jatuh' ? 0.4 : 0); rig!.reticle(live) } else if (on) rig!.reticle(false)
    hudDraw(live); isi.draw?.(live); rig!.draw(cold); isi.sesudah?.(live)
  }
  function hudDraw(live: boolean) {
    const on = mode === 'main'; document.body.classList.toggle('ms-film', on && b.film); if (o.polos) atas.hidden = true; lewat.hidden = !(on && b.film && b.lewati); atas.hidden = !on || b.film
    if (hearts.length !== run.maxHp) { hearts = Array.from({ length: run.maxHp }, () => document.createElement('i')); $('hp').replaceChildren(...hearts) } hearts.forEach((h, i) => { h.className = i < run.hp ? 'on' : '' })
    putih.style.opacity = on ? Math.min(1, b.kilat).toFixed(2) : '0'; hitam.style.opacity = on ? b.gelap.toFixed(2) : '0'
    const D = run.damar; if (D) { isiMisil(D.isi, D.isi < D.maks ? D.muat / D.lama : 0); $('missile').className = !live || D.isi < 1 ? 'wait' : run.kunci?.siap ? 'now' : '' } const B = run.bahaya; if (B) { isiFlare(B.flare, 0); $('flare').className = B.flare && B.dekat && live ? '' : B.flare ? '' : 'wait' }
    const d = live ? B?.dekat : null; lampu.hidden = !d; if (d && B) { const n = B.kini ? 5 : Math.min(4, Math.max(1, Math.ceil(5 - d.tti / 0.9))); titikLampu.forEach((x, i) => { x.className = i < n ? 'on' : '' }); lampu.classList.toggle('now', B.kini); tulis(kata, t(B.kini ? 'say.roll' : 'say.missile')); if (B.kini) $('fire').className = 'now' }
  }
  function mulai(quick: boolean, dari = 0) { mode = 'main'; rig!.paused = false; out = 0; hasil = gagal = null; b.film = false; b.lewati = null; b.gelap = b.kilat = 0; run.reset(savedLevel(), dari); if (run.bahaya) pasangBahaya(); rig!.input.top = false; rig!.input.used = false; jet.group.visible = true; pasang(o.lepas); hush(false); rig!.snap(); rig!.clear(); if (!quick) rig!.forget(); hud.classList.add('on'); startMusic(); buzz(20); isi.mulai?.(quick, dari) }
  const api: MissionStage = {
    idle() { mode = 'latar'; rig.paused = false; b.film = false; hud.classList.remove('on'); rig.clear(); run.reset(savedLevel()); out = 0; b.gelap = 0; if (alarm) danger((alarm = false)); hush(false); water(0); jet.group.visible = true; pasang(o.lepas); isi.latar?.(); rig.snap(); rig.orbit(0, run.f.pos.y - 4) },
    start: (_, quick) => mulai(quick, num('dari', 0)), retry: () => mulai(true, run.checkpoint), pause(on) { rig.paused = on; if (on) water(0) },
  }
  const auto = q.has('pilot') ? o.bot(q.get('pilot')!) : null
  // ?misi=6.1&langsung=1&dari=2&pilot=jago&sampai=30 : maju 30 detik permainan, lalu beku. Kirim peristiwa uji-maju untuk melihat gerakannya
  if (q.has('sampai')) { document.body.classList.add('ms-fly'); mulai(false, num('dari', 0)); const p = o.bot(q.get('pilot') ?? 'jago'); host.fail = () => {}; host.win = () => {}; rig.chase(); rig.draw(cold); const maju = () => { rig.time = uniforms.uTime.value += 1 / 60; step(1 / 60, p(1 / 60)) }; const n = num('sampai', 10) * 60; let film = 0; for (let i = 0; i < n; i++) { maju(); if (b.film && q.has('film')) { if ((film += 1 / 60) > num('film', 3)) break } else if (b.film && b.lewati) b.lewati() } const lapor = () => { document.body.dataset.ready = JSON.stringify({ phase: run.phase, tris: rig.renderer.info.render.triangles, calls: rig.renderer.info.render.calls, ...isi.state?.() }) }; addEventListener('uji-maju', () => { for (let i = 0; i < 6; i++) maju(); draw(); lapor() }); draw(); draw(); lapor(); return { idle() {}, start() {}, retry() {}, pause() {} } }
  api.idle()
  rig.run({ speed: num('cepat', 1), step: dt => step(dt, auto && mode === 'main' ? auto(dt) : rig.input), frame: draw, playing: () => mode === 'main', quiet: () => mode === 'latar' || b.film, burn: () => run.f.burn, state: () => ({ misi: o.id, mode, phase: run.phase, time: +run.time.toFixed(1), hp: run.hp, x: Math.round(run.f.pos.x), y: Math.round(run.f.pos.y), z: Math.round(run.f.pos.z), yaw: +run.f.yaw.toFixed(2), checkpoint: run.checkpoint, isi: run.damar?.isi, ...isi.state?.() }) })
  return api
}
/** penanda sasaran: nomor detik, sisa lingkaran, terkunci atau belum */
export function isiPin(n: HTMLElement, detik: number, bagian: number, kunci: boolean, nama = '') { tulis(n.firstElementChild!, detik >= 0 ? String(Math.ceil(detik)) : ''); tulis(n.lastElementChild!, nama); n.style.setProperty('--k', Math.max(0, Math.min(1, bagian)).toFixed(3)); n.classList.toggle('kunci', kunci); n.classList.toggle('genting', bagian < 0.34) }
export type { Sasaran }
/** banyak salinan satu benda digabung menjadi satu bentuk: sekali gambar. Tanpa garis tepi kalau polos */
export function sebar(uniforms: Uniforms, r: Rancangan, di: { x: number; y: number; z: number; yaw: number; s: number }[], polos = true) {
  const g = bentukDari(r).g, P = g.getAttribute('position'), N = g.getAttribute('normal'), S = g.getAttribute('aSoft'), M = g.getAttribute('aMat'), n = P.count, a = new Float32Array(n * 3 * di.length), b = new Float32Array(n * 3 * di.length), c = new Float32Array(n * 3 * di.length), d = new Float32Array(n * di.length)
  di.forEach((q, k) => { const C = Math.cos(q.yaw), D = Math.sin(q.yaw), o = k * n * 3; for (let i = 0; i < n; i++) { const x = P.getX(i) * q.s, z = P.getZ(i) * q.s; a[o + i * 3] = q.x + x * C + z * D; a[o + i * 3 + 1] = q.y + P.getY(i) * q.s; a[o + i * 3 + 2] = q.z - x * D + z * C; const nx = N.getX(i), nz = N.getZ(i); b[o + i * 3] = nx * C + nz * D; b[o + i * 3 + 1] = N.getY(i); b[o + i * 3 + 2] = -nx * D + nz * C; const sx = S.getX(i), sz = S.getZ(i); c[o + i * 3] = sx * C + sz * D; c[o + i * 3 + 1] = S.getY(i); c[o + i * 3 + 2] = -sx * D + sz * C; d[k * n + i] = M.getX(i) } })
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(a, 3)); G.setAttribute('normal', new THREE.BufferAttribute(b, 3)); G.setAttribute('aSoft', new THREE.BufferAttribute(c, 3)); G.setAttribute('aMat', new THREE.BufferAttribute(d, 1))
  const w = rakit(uniforms as never, { ...r, geo: () => G, kaca: undefined, lampu: undefined, cat: typeof r.cat === 'function' ? r.cat : (u => catBaru(u, r.cat as Cat, true)) }); if (polos) w.remove(w.children[1]); return w
}
