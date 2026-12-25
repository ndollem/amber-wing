// Misi 1.4 Malam Tanpa Lampu: instrumen yang mati satu per satu, mercusuar, cahaya di bawah laut, dan landasan yang gelap. Aturannya di night.ts.
import * as THREE from 'three'
import { denah } from '../m11/bangunan'
import { level as savedLevel } from '../../difficulty'
import type { Input } from '../../flight'
import { t } from '../../i18n'
import { beep, boom, buzz, hurtSound, startMusic } from '../../sound'
import { $ } from '../../stage'
import { heightAt } from '../../world'
import { RUNWAY, academy, cleared } from '../m11/course'
import type { MissionHost, MissionStage } from '../missions'
import { PipitEngine } from '../pipit'
import { makeRig } from '../rig'
import { BEACONS, Night, makeRocks } from './night'
import { HABITS, makePilot } from './pilot'
import { lampY, makeScenery } from './view'

export function load(host: MissionHost): MissionStage | null {
  const { radio, signal } = host, q = new URLSearchParams(location.search), num = (k: string, d: number) => Number(q.get(k) ?? d)
  let mode: 'latar' | 'main' = 'latar', out = 0, quiet = 0, told = false, dead = 0, lit = -1, beepT = 0, inAsh = 0
  const rig = makeRig(host, { shape: academy, bare: cleared, plan: denah(cleared), gelap: true, skin: 'alap', size: 1.75, theme: 'malam', flight: () => night.f, canRoll: () => mode === 'main' && night.phase === 'terbang' })
  if (!rig) return null
  const { scene, uniforms, jet, fx, input, msg, say } = rig, rocks = makeRocks(), night = new Night(rocks, savedLevel()), view = makeScenery(scene, uniforms, rocks), cold = new PipitEngine(), hud = $('ms-hud')
  radio.patient = true // tiap baris di misi ini membawa cerita; tidak ada yang boleh basi
  document.body.classList.add('ms-night'); signal.addEventListener('abort', () => { document.body.classList.remove('ms-night'); radio.patient = false })

  // --- HUD: empat instrumen, catatan jumlah kedip, lampu bahan bakar, abu, dan pantulan kilat di tepi kaca
  const el = (cls: string, text = '') => { const n = document.createElement('span'); n.className = cls; n.textContent = text; return n }
  const radar = el('ms-radar'), dot = document.createElement('i'), dials = [el('ms-dial'), el('ms-dial'), el('ms-dial')], panel = el('ms-panel'), note = el('ms-note'), lamp = el('ms-lamp'), ash = el('ms-ash'), mark = el('ms-mark'), blinks = BEACONS.map(() => el('ms-blink'))
  radar.append(dot); panel.append(radar, ...dials); $('ms-world').replaceChildren(ash, ...blinks, mark, panel, note, lamp)

  night.on = {
    lift: () => { if (!told) msg(t('m14.first'), true, 3.5) },
    reach: i => {
      beep(700, 0.12, 0.03, 900); buzz(25)
      if (i === 0) { dead = 0; quiet = 0; say(['1.4-03', '1.4-04']) } else msg(t('m14.right', { n: BEACONS[i].n }), true, 1.6)
      if (i === 1) { if (!told) guide(); say(['1.4-07']) } if (i === 2) say(['1.4-09'])
    },
    wrong: () => { msg(t('m14.wrong'), false, 2); beep(300, 0.16, 0.04, 220); buzz([40, 40, 40]); say(['1.4-08'], true) },
    glow: part => { if (part === 'muncul') say(['1.4-10', '1.4-11']); else say(['1.4-12']) },
    coast: () => say(['1.4-13'], true),
    lights: () => { lit = 0; beep(180, 0.2, 0.05, 90); say(['1.4-14'], true); msg(t('m14.land'), true, 3) },
    land: () => { hud.classList.remove('on') },
    done: () => { host.scene.warm('1.4-tutup', true); out = 0.01; beep(880, 0.2, 0.05, 1760); buzz([40, 40, 80]) },
    scrape: (at, nx, nz) => { fx.scrape(at, new THREE.Vector3(nx, 0, nz), night.f.vel, 20); rig.shake = Math.max(rig.shake, 0.7); hurtSound(); buzz([60, 30, 40]) },
    crash: () => { const p = night.f.pos; out = -1.5; if (night.why === 'karang') { fx.kill(p); boom('land', [p.x, p.y, p.z]); rig.shake = 1; jet.group.visible = false } else beep(200, 0.6, 0.05, 60); buzz([120, 50, 200]) },
  }
  const guide = () => { told = true; say(['1.4-05', '1.4-06']) }

  const v = new THREE.Vector3(), aim = new THREE.Vector3()
  function step(dt: number, inp: Input) {
    const { f } = night
    if (mode === 'latar') { rig!.orbit(dt, RUNWAY.y); rig!.pose(dt); jet.trail.visible = false; fx.step(dt); view.step(rig!.time, 0, f.pos, true, -1); return }
    night.step(dt, inp); if (jet.group.visible || night.phase !== 'jatuh') rig!.pose(dt, night.phase === 'antre' ? 1 : 0); jet.trail.visible = false; rig!.tick(dt)
    if (lit >= 0) lit += dt
    view.step(rig!.time, night.next, f.pos, night.runway, lit)
    // instrumen padam satu per satu dari kiri ke kanan, dengan bunyi tek
    if (night.dark >= 0 && dead < 4 && night.dark > 0.5 + dead * 0.45) { dead++; beep(2400, 0.025, 0.05, 900); buzz(12) }
    if (night.next === 1 && !told && night.dark > 3) { quiet = radio.busy ? 0 : quiet + dt; if (quiet > 5) guide() }
    if (night.phase === 'terbang' && night.fuel < 12) { if ((beepT -= dt) < 0) { beepT = night.fuel < 5 ? 0.35 : 0.8; beep(440, 0.07, 0.04) } }
    if (night.ash > 0.5 && night.phase === 'terbang') { inAsh += dt; if (inAsh > 0.6 && !rig!.talking) msg(t('m14.ash'), false, 0.7) } else inAsh = 0
    if (night.calm < 0.5) rig!.shake = Math.max(rig!.shake, night.dark >= 0 && night.phase === 'terbang' ? 0.16 : 0) // mesin kasar; halus di atas cahaya, tanpa penjelasan
    if (out < 0 && (out += dt) >= 0) { out = 0; radio.clear(); hud.classList.remove('on'); host.fail(0, night.why === 'karang' ? 'm14.rock' : 'm14.fuel', night.next ? 'm14.again' : undefined) }
    else if (out > 0) { out += dt; if (out > 20 || (out > 1.6 && !radio.busy)) { out = 0; host.win({ time: night.time, stars: [true, night.wrong === 0, night.retries === 0] }) } }
  }

  function draw() {
    const on = mode === 'main' && night.phase === 'terbang', { f } = night, { pin } = rig!, live = on && night.dark < 0
    if (mode === 'main') { rig!.chase(0, night.glow.k * (on ? 1 : 0)); rig!.reticle(on && dead < 4) }
    aim.set(-Math.sin(f.yaw - f.turn * 0.25) * Math.cos(f.pitch), Math.sin(f.pitch) - 0.05, -Math.cos(f.yaw - f.turn * 0.25) * Math.cos(f.pitch)).normalize(); uniforms.uAim.value.copy(aim)
    uniforms.uLamp.value.set(f.pos.x, f.pos.y, f.pos.z, mode === 'latar' ? 0.5 : night.phase === 'jatuh' ? 0 : 1).addScaledVector(new THREE.Vector4(aim.x, aim.y, aim.z, 0), -26)
    const g = night.glow; uniforms.uGlow.value.set(g.x, 270, g.z, g.k)
    panel.hidden = !on || dead > 3 && night.dark > 6
    if (!panel.hidden) {
      const b = night.goal, dx = b.x - f.pos.x, dz = b.z - f.pos.z, a = Math.atan2(-dx, -dz) - f.yaw, r = Math.min(1, Math.hypot(dx, dz) / 3200)
      dot.style.transform = `translate(${(-Math.sin(a) * r * 24).toFixed(1)}px,${(-Math.cos(a) * r * 24).toFixed(1)}px)`
      const text = [`${t('m14.speed')} ${Math.round(f.speed * 3.6)}`, `${t('m14.alt')} ${Math.round(f.pos.y)}`, `${t('m14.fuel1')} ${Math.max(0, Math.round(night.fuel))}`]
      dials.forEach((d, i) => { if (d.textContent !== text[i]) d.textContent = text[i]; d.classList.toggle('off', dead > i + 1) }); radar.classList.toggle('off', dead > 0)
    }
    note.hidden = !on || night.dark < 0 || !told || !night.tune.note; if (!note.hidden) { const s = night.next < 5 ? t('m14.seek', { n: BEACONS[night.next].n }) : t('m14.home'); if (note.textContent !== s) note.textContent = s }
    lamp.hidden = !on || night.fuel > 12; if (!lamp.hidden) { lamp.textContent = t('m14.low'); lamp.classList.toggle('lit', rig!.time % 0.7 < 0.35) }
    ash.style.opacity = String(night.phase === 'jatuh' ? Math.min(1, night.t * 0.9) : night.ash * 0.94)
    mark.hidden = !live; if (live) { mark.textContent = `1  ${Math.round(night.gap / 10) * 10} m`; pin(mark, v.set(BEACONS[0].x, lampY(0) + 14, BEACONS[0].z), true) }
    // kilat di luar pandangan memantul di tepi kaca, jadi tidak ada mercusuar yang luput hanya karena ada di belakang
    BEACONS.forEach((b, i) => { const n = blinks[i], d = Math.hypot(b.x - f.pos.x, b.z - f.pos.z), a = view.glow[i]; if (!on || a < 0.05 || d > 3600 || (b.real && i < night.next)) { n.hidden = true; return } pin(n, v.set(b.x, lampY(i), b.z), true); if (!n.classList.contains('edge')) n.hidden = true; else n.style.opacity = String(a * (1.1 - d / 4200)) })
    rig!.draw(cold)
  }

  function begin(quick: boolean) {
    mode = 'main'; rig!.paused = false; out = quiet = dead = 0; lit = -1; told = quick; input.top = false; input.used = false; night.reset(savedLevel()); jet.group.visible = true
    rig!.snap(); rig!.clear(); if (!quick) rig!.forget(); hud.classList.add('on'); startMusic(); buzz(20)
  }
  const api: MissionStage = {
    idle() { mode = 'latar'; rig.paused = false; hud.classList.remove('on'); rig.clear(); night.reset(savedLevel()); jet.group.visible = true; out = 0; rig.snap(); rig.orbit(0, RUNWAY.y) },
    start: (_, quick) => begin(quick),
    retry() { mode = 'main'; rig.paused = false; out = 0; lit = -1; night.retry(); jet.group.visible = true; if (night.next) { dead = 4; if (!told) quiet = 5 } rig.snap(); rig.clear(); hud.classList.add('on') },
    pause(on) { rig.paused = on },
  }
  // ?misi=1.4&sim=detik&kilat=3 : bekukan gambar `sim` detik setelah mercusuar ke-3 (0 = dari awal); &nyala=1 tunggu sampai mercusuar berikutnya menyala
  if (q.has('sim')) {
    document.body.classList.add('ms-fly'); begin(false); const pilot = makePilot(night, HABITS[q.get('pilot') ?? 'rapi']), after = num('kilat', 0); let since = after ? -1 : 0
    for (let i = 0; i < 60 * 300; i++) { rig.time = uniforms.uTime.value += 1 / 60; step(1 / 60, pilot(1 / 60)); if (since < 0 && night.next >= after) since = 0; if (since >= 0 && (since += 1 / 60) >= num('sim', 0) && (!q.has('nyala') || night.next > 4 || view.glow[night.next] > 0.8)) break }
    draw(); document.body.dataset.ready = JSON.stringify({ phase: night.phase, next: night.next, time: +night.time.toFixed(1), y: Math.round(night.f.pos.y), glow: +night.glow.k.toFixed(2), calm: +night.calm.toFixed(2), tris: rig.renderer.info.render.triangles, calls: rig.renderer.info.render.calls })
    return { idle() {}, start() {}, retry() {}, pause() {} }
  }
  const auto = q.has('pilot') ? makePilot(night, HABITS[q.get('pilot')!] ?? HABITS.biasa) : null
  api.idle()
  rig.run({
    speed: num('cepat', 1), step: dt => step(dt, auto && mode === 'main' ? auto(dt) : input), frame: draw, playing: () => mode === 'main', quiet: () => mode === 'latar' || night.phase === 'jatuh' || night.phase === 'selesai', burn: () => night.f.burn - night.calm * 0.55,
    state: () => ({ misi: '1.4', mode, phase: night.phase, next: night.next, time: +night.time.toFixed(1), fuel: Math.round(night.fuel), wrong: night.wrong, retries: night.retries, dark: +night.dark.toFixed(1), dead, told, glow: +night.glow.k.toFixed(2), y: Math.round(night.f.pos.y), yaw: +night.f.yaw.toFixed(2) }),
  })
  return api
}
