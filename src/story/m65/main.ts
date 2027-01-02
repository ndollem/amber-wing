// Misi 6.5 Siap?: berpamitan, satu putaran terakhir dengan Pipit, lalu satu cincin. Tanpa musuh, tanpa HUD, tanpa gagal, tanpa bintang.
// Akhirnya ditentukan pemain: diam saja = "Siap", Roll di dalam pita hijau = "Penjaga". Aturannya di pipit.ts, adegan pamitan di pamit.ts, benda-bendanya di view.ts.
import * as THREE from 'three'
import type { Input } from '../../flight'
import { t } from '../../i18n'
import { LANGIT } from '../../langit'
import { makeRing } from '../../ring'
import { beep, buzz, hush, startMusic, water } from '../../sound'
import { $ } from '../../stage'
import { heightAt, smooth } from '../../world'
import { deret } from '../f6/ikon'
import { denah } from '../m11/bangunan'
import { academy, cleared, makeLine } from '../m11/course'
import { makeScenery } from '../m11/view'
import type { MissionHost, MissionStage } from '../missions'
import { PipitEngine } from '../pipit'
import { makeRig } from '../rig'
import { catatAkhir } from '../save'
import { toon } from '../toon'
import { CINCIN, Terakhir, makePilot, type Gaya } from './pipit'
import './kredit'
import './pamit'
import { makeAkhir } from './view'

/** lagu dari radio tua KM Teratai. Selalu putus di kata yang sama; nada terakhirnya baru terdengar di akhir "Siap" */
const LAGU: [nada: number, detik: number, lama: number][] = [[523, 0, 0.7], [587, 0.8, 0.7], [659, 1.6, 0.9], [784, 2.7, 1.3], [659, 4.3, 0.7], [587, 5.1, 0.9], [440, 6.3, 0.7], [523, 7.1, 0.7], [587, 7.9, 1.4], [659, 9.6, 0.7], [587, 10.4, 0.5]], PUTAR = 16
export function load(host: MissionHost): MissionStage | null {
  const { signal, radio } = host, q = new URLSearchParams(location.search), num = (k: string, d: number) => Number(q.get(k) ?? d), kunci = ['gerbang', 'mati', 'luncur', 'tti', 'usai'].find(k => q.has(k))
  let mode: 'latar' | 'main' = 'latar', nada = 0, laguT = 0, diam = false, selesai = 0, benihT = 0, tamat = false, mendung = 0, e!: Terakhir, wadah: AbortController | null = null
  const rig = makeRig(host, { shape: academy, bare: cleared, plan: denah(cleared), gelap: true, theme: 'fajar', langit: LANGIT.fajar, flight: () => e.f, canRoll: () => mode === 'main' && !['siap', 'penjaga'].includes(e.phase), rolled: () => e.rolled(), urgent: () => e.phase === 'cincin' })
  if (!rig) return null
  const { scene, uniforms, jet, fx, camera } = rig, line = makeLine(), gerbang = makeScenery(scene, uniforms, line), akhir = makeAkhir(scene, uniforms), cold = new PipitEngine(), nyala = [] as THREE.Object3D[], cls = document.body.classList, hud = $('ms-hud'); e = new Terakhir(line)
  const { ring, uniforms: uR } = makeRing(uniforms, CINCIN); ring.frustumCulled = false; ring.renderOrder = 12; ring.visible = false; scene.add(ring)
  cls.add('ms-f6', 'ms-siap'); radio.patient = true; signal.addEventListener('abort', () => { cls.remove('ms-f6', 'ms-siap'); sunyi(false); water(0); radio.patient = false; wadah?.abort() })
  const el = (tag: string, kelas = '') => { const n = document.createElement(tag); n.className = kelas; return n }, benih = el('div', 'f6-benih'), benihN = el('b'), tutup = el('div', 'f6-tutup'); benih.append(deret(5), benihN); $('ms-world').replaceChildren(tutup, benih)
  function sunyi(on: boolean) { if (on !== diam) hush((diam = on)) }
  jet.group.traverse(o => { if (o instanceof THREE.Mesh && o.geometry.type === 'LatheGeometry') nyala.push(o) }) // apinya padam begitu mesinnya mati
  // mulut mesin yang dingin: cakram gelap di atas cat noselnya yang menyala
  const dingin = toon(jet.group, uniforms, [{ g: new THREE.CircleGeometry(0.72, 18), color: '#2d1b30' }, { g: new THREE.RingGeometry(0.7, 0.8, 18), color: '#5a3a42' }]); if (nyala[0]) dingin.position.copy(nyala[0].position); dingin.position.z += 0.3; const mesin = (on: boolean) => { for (const n of nyala) n.visible = on; dingin.visible = !on }; mesin(true)
  if (rig.wrap) for (const w of Object.values(rig.wrap)) w.value = 1 // akademi masih tidur di dalam damar sejak 2.4
  const p = new THREE.Vector3(), kubah = new THREE.Vector3(), a = new THREE.Vector3(), jatuh = new THREE.Vector3(); let vy = 0, kena = 0

  function pasang() {
    e.on = {
      gerbang: n => { gerbang.show(n + 1); beep(660 + n * 40, 0.5, 0.025, 662 + n * 40); buzz(12); host.part(n >= 6 ? 2 : 1); if (n === 0) rig!.say(['6.5-09']); if (n === 2) rig!.say(['6.5-10']); if (n === 5) rig!.say(['6.5-11']) },
      mati: () => { radio.clear(); rig!.cough(); rig!.msg('', false, 0); for (let i = 0; i < 4; i++) beep(170 - i * 22, 0.14, 0.05, 80, undefined); sunyi(true); mesin(false); jatuh.copy(e.f.pos); jatuh.y -= 4; vy = -4; kena = 0; akhir.benih.visible = true },
      luncur: () => { beep(1318, 0.42, 0.06, 1330); setTimeout(() => { if (!signal.aborted) beep(1760, 0.75, 0.06, 1740) }, 520); rig!.snap() },
      cincin: () => { radio.clear(); sunyi(true); host.scene.warm('6.5-siap'); host.scene.warm('6.5-penjaga') },
      hampir: () => rig!.say(['6.5-12'], true), hijau: () => buzz(20),
      roll: tepat => { if (tepat) buzz([30, 40, 90]) },
      siap: () => { selesai = 0.001; host.scene.warm('6.5-siap', true) }, penjaga: () => { selesai = 0.001; host.scene.warm('6.5-penjaga', true) },
    }
  }
  /** cincinnya sudah menjawab: layar menjadi amber (atau cahayanya lewat), lalu cutscene akhirnya, kredit, dan layar hasil */
  async function penutup() {
    if (tamat || kunci) return; tamat = true; const mana = e.phase === 'penjaga' ? 'penjaga' : 'siap', own = (wadah = new AbortController()); hud.classList.remove('on')
    await host.scene.play(`6.5-${mana}`); if (own.signal.aborted || signal.aborted) return
    catatAkhir(mana); await host.scene.play('6.5-kredit'); if (own.signal.aborted || signal.aborted) return; sunyi(false); host.win({ stars: [true, false, false] })
  }
  function step(dt: number, inp: Input) {
    const T = rig!.time
    if (mode === 'latar') { rig!.orbit(dt, e.f.pos.y - 4); rig!.pose(dt); jet.trail.visible = false; uniforms.uClear.value = 0.04; fx.step(dt); return }
    if (selesai) { selesai += dt; if (selesai > (e.phase === 'siap' ? 3.4 : 3)) void penutup() } if (tamat) return
    e.step(dt, inp); rig!.pose(dt); jet.trail.visible = e.phase === 'terbang'; rig!.tick(dt)
    // langit: malam, garis jingga, putih yang menyakitkan, lalu warna madu begitu payungnya menutup
    const { phase } = e, k = phase === 'terbang' ? 0.03 + 0.17 * (e.next / 8) : phase === 'mati' ? 0.2 + 0.1 * smooth(0, 7.5, e.t) : phase === 'luncur' ? 0.3 + 0.2 * smooth(0, 9, e.t) : phase === 'cincin' ? 0.5 + 0.5 * smooth(CINCIN.dari, 0.6, e.tti) : 1; uniforms.uClear.value += (k - uniforms.uClear.value) * Math.min(1, dt * 0.8)
    if (phase === 'terbang' && (laguT += dt) > 3) { const x = (laguT - 3) % PUTAR, n = LAGU[nada]; if (n && x >= n[1] && x < n[1] + 1) { beep(n[0], n[2], 0.014, n[0] * 1.003); nada++ } else if (nada >= LAGU.length && x < 1) nada = 0 }
    if (phase === 'mati' || phase === 'luncur') benihT += dt; else if (phase === 'cincin') benihT += dt
    if (akhir.benih.visible && !kena) { vy -= 34 * dt; jatuh.y += vy * dt; jatuh.addScaledVector(e.f.vel, dt * 0.55); akhir.benih.position.copy(jatuh); akhir.benih.rotation.set(T * 2, T * 1.4, 0); fx.flare(jatuh); const h = Math.max(0, heightAt(jatuh.x, jatuh.z)); if (jatuh.y <= h + 1) { jatuh.y = h; kena = 0.001; for (let i = 0; i < 14; i++) fx.wake(jatuh.x + (Math.random() - 0.5) * 26, jatuh.z + (Math.random() - 0.5) * 26); beep(196, 1.4, 0.05, 392); buzz([40, 60, 120]) } }
    if (kena) { kena += dt; akhir.benih.visible = false; akhir.jalar(jatuh.x, jatuh.z, 1 - Math.exp(-kena * 0.42)) }
    const g = akhir.payung; if (phase !== 'terbang' && kena > 1.5) { g.g.visible = true; if (phase === 'luncur' && kubah.y < 0) kubah.set(e.f.pos.x - Math.sin(e.f.yaw) * 4200, 0, e.f.pos.z - Math.cos(e.f.yaw) * 4200); if (kubah.y < 0) g.g.position.set(e.f.pos.x, -500, e.f.pos.z); else g.g.position.copy(kubah).setY(-500); g.u.uJumlah.value = 5; g.u.uTumbuh.value = phase === 'mati' ? 0.35 * smooth(1.5, 6, kena) : phase === 'luncur' ? 0.35 + 0.65 * smooth(0.6, 5, e.t) : 1; g.u.uKain.value = phase === 'luncur' ? 0.25 * smooth(2, 10, e.t) : ['cincin', 'siap', 'penjaga'].includes(phase) ? 0.25 + 0.75 * smooth(CINCIN.dari, 0.4, e.tti) : 0 }
    // titik cahaya: turun dari puncak langit, tidak tergesa. Diam: sampai di Pipit. Roll: lewat, lalu berhenti dan menunggu di depan
    const c = akhir.cahaya; c.visible = ['cincin', 'siap', 'penjaga'].includes(phase); if (c.visible) { const maju = a.set(-Math.sin(e.f.yaw), 0, -Math.cos(e.f.yaw)), s = Math.max(0, e.tti / CINCIN.dari); if (phase === 'penjaga') { const w = smooth(0, 2.2, e.t); p.copy(e.f.pos).addScaledVector(maju, 30 + 150 * w); p.x += Math.cos(e.f.yaw) * 34 * Math.sin(w * Math.PI); p.y += 8 + 26 * w } else p.copy(e.f.pos).addScaledVector(maju, 8 + 1500 * s).setY(e.f.pos.y + 6 + 760 * s * s); c.position.copy(p); c.scale.setScalar(3 + 13 * s); akhir.pijar.scale.setScalar(5 + (phase === 'siap' ? 26 * smooth(0, 2.4, e.t) : 0)); if (Math.random() < 0.4) fx.flare(p) }
    mendung = phase === 'siap' ? smooth(0.7, 2.8, e.t) : phase === 'penjaga' ? smooth(2.2, 3, e.t) * 0.9 : 0
  }
  function draw() {
    const live = mode === 'main'; if (live) {
      // dari samping bawah: benihnya jatuh, dan akarnya mulai menjalar. Lalu kembali ke belakang Pipit
      if (e.phase === 'mati' && e.t > 0.9 && e.t < 7.4 && jatuh.lengthSq()) { const f = e.f, s = smooth(0.9, 7.4, e.t); a.set(Math.cos(f.yaw), 0, -Math.sin(f.yaw)); camera.position.copy(jatuh).addScaledVector(a, 120 + 160 * s); camera.position.x += Math.sin(f.yaw) * (150 + 120 * s); camera.position.z += Math.cos(f.yaw) * (150 + 120 * s); camera.position.y = Math.max(kena ? 0 : jatuh.y * 0.6, 0) + 70 + 190 * smooth(0, 4, kena); camera.lookAt(p.set(jatuh.x, kena ? 4 : jatuh.y, jatuh.z).lerp(f.pos, kena ? 0.12 * s : 0.25)); camera.fov = 50; rig!.lens() }
      else { rig!.chase(0, 0); if (e.phase === 'luncur' && e.t < 10) { const k = smooth(0.4, 2.6, e.t) * (1 - smooth(7.2, 9.8, e.t)); camera.position.y -= 9 * k; camera.rotateX(0.42 * k); camera.fov += 14 * k; rig!.lens() } }
      rig!.reticle(false); const c = ['cincin', 'siap'].includes(e.phase), r = e.phase === 'siap' ? -Math.min(0.42, e.t * 0.36) : e.tti; ring.visible = c && r > -0.41; if (c) { p.copy(e.f.pos).project(camera); uR.uAt.value.set(p.x, p.y); uR.uTti.value = r }
      tutup.style.opacity = mendung.toFixed(3); tutup.className = `f6-tutup${e.phase === 'penjaga' ? ' lewat' : ''}`; const b = kena > 0.8 && e.phase !== 'terbang' ? Math.min(smooth(0.8, 1.6, kena), 1 - smooth(6.5, 9, kena)) : 0; benih.style.opacity = b.toFixed(2); if (b) benihN.textContent = t('m6.benih', { n: 5 })
    } else { ring.visible = false; tutup.style.opacity = benih.style.opacity = '0' }
    rig!.draw(cold); if (!live) return; $('fire').className = e.phase === 'cincin' && e.f.rollWait > 0 ? 'wait' : ''
  }
  function mulai(quick: boolean, dari: number) {
    wadah?.abort(); mode = 'main'; rig!.paused = false; tamat = false; selesai = nada = laguT = benihT = mendung = kena = 0; jatuh.set(0, 0, 0); kubah.set(0, -1, 0); akhir.sembunyi(); mesin(dari < 8); sunyi(false); rig!.input.top = false; rig!.clear(); if (!quick) rig!.forget(); pasang(); e.reset(dari); gerbang.show(dari >= 8 ? 99 : e.next); if (dari >= 8) { kena = 4; jatuh.copy(e.f.pos).setY(0); jatuh.addScaledVector(e.f.vel, 4); sunyi(true) } uniforms.uClear.value = dari >= 8 ? 0.3 : 0.03 + 0.17 * (e.next / 8); jet.group.visible = true; rig!.snap(); hud.classList.add('on'); startMusic(); buzz(20)
  }
  const status = () => ({ misi: '6.5', mode, phase: e.phase, gerbang: e.next, t: +e.t.toFixed(1), tti: +e.tti.toFixed(2), time: +e.time.toFixed(1), clear: +uniforms.uClear.value.toFixed(2), y: Math.round(e.f.pos.y) }), roll = () => { if (e.f.roll()) e.rolled() }, gaya = (q.get('pilot') ?? 'diam') as Gaya
  const api: MissionStage = {
    idle() { wadah?.abort(); mode = 'latar'; rig!.paused = false; hud.classList.remove('on'); rig!.clear(); sunyi(false); selesai = 0; tamat = false; akhir.sembunyi(); mesin(true); e.reset(); gerbang.show(0); jet.group.visible = true; rig!.snap(); rig!.orbit(0, e.f.pos.y - 4) },
    /** babak: 0 = berpamitan, 1 = delapan gerbang, 2 = cincin */
    start(_, quick, from = 0) { const dari = q.has('dari') ? num('dari', 0) : from === 2 ? 8 : 0; mulai(quick, dari); if (quick || from || dari || kunci) return; const own = (wadah = new AbortController()); void host.scene.play('6.5-pamit').then(() => { if (!own.signal.aborted && !signal.aborted) mulai(false, 0) }) },
    retry: () => mulai(true, 0), pause(on) { rig!.paused = on; if (on) water(0) },
  }
  if (kunci) {
    cls.add('ms-fly'); mulai(false, num('dari', 0)); const pilot = makePilot(e, gaya, roll), v = num(kunci, 0), syarat = () => (kunci === 'gerbang' ? e.phase === 'terbang' && e.next >= v : kunci === 'tti' ? e.phase === 'cincin' && e.tti <= v : kunci === 'usai' ? selesai >= v : e.phase === kunci && e.t >= v); let sejak = -1
    for (let i = 0; i < 60 * 400; i++) { rig.time = uniforms.uTime.value += 1 / 60; step(1 / 60, pilot(1 / 60)); if (sejak < 0 && syarat()) sejak = 0; if (sejak >= 0 && (sejak += 1 / 60) >= num('lagi', 0)) break }
    draw(); document.body.dataset.ready = JSON.stringify({ ...status(), tris: rig.renderer.info.render.triangles, calls: rig.renderer.info.render.calls }); return { idle() {}, start() {}, retry() {}, pause() {} }
  }
  const auto = q.has('pilot') ? makePilot(e, gaya, roll) : null; api.idle()
  rig.run({ speed: num('cepat', 1), step: dt => step(dt, auto && mode === 'main' ? auto(dt) : rig!.input), frame: draw, playing: () => mode === 'main', quiet: () => mode === 'latar' || e.phase !== 'terbang', burn: () => 0.1, state: status })
  return api
}
