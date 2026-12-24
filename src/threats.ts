// Serangan musuh dan cara menghindarnya.
// - Barrel roll hanya berhasil kalau DIMULAI saat sisa waktu misil ada di dalam WINDOW. Lebih awal atau lebih lambat = tetap kena.
// - Flare selalu berhasil, tetapi terbatas.
// Penanda waktu: cincin mengecil di sekitar jet; begitu masuk pita hijau, itulah saatnya roll.
import * as THREE from 'three'
import { onScreen, type Enemies, type Enemy } from './enemies'
import { damp, type Flight } from './flight'
import type { Fx } from './fx'
import { COMMON, FRAG, c, type Uniforms } from './glsl'
import { RES } from './jet'
import { beep, buzz, danger, flareSound, flyby, hurtSound } from './sound'
import { heightAt } from './world'

/** sisa waktu (detik) sebelum kena, saat roll dianggap tepat */
export const WINDOW = { late: 0.18, early: 0.85 }
export const HP = 3, FLARES = 2
const SPEED = 230, LIFE = 9, AIM_TIME = 1.1, REGEN = 12, FLARE_RELOAD = 15, SAFE = 1.4
const MIN_RANGE = 520, MAX_RANGE = 1150

interface Foe { mesh: THREE.Group; on: boolean; t: number; dir: THREE.Vector3; /** null = kehilangan sasaran */ target: 'player' | Flare | null; tti: number; last: number; puff: number }
interface Flare { pos: THREE.Vector3; vel: THREE.Vector3; t: number }

export function makeThreats(scene: THREE.Scene, uniforms: Uniforms, fx: Fx, enemies: Enemies, flight: Flight, build: () => THREE.Group,
  ui: { say: (text: string, good: boolean) => void; shake: (s: number) => void }) {
  const mesh = build(); mesh.visible = false; mesh.scale.multiplyScalar(1.4); scene.add(mesh)
  // satu misil dalam satu waktu, supaya selalu terbaca
  const m: Foe = { mesh, on: false, t: 0, dir: new THREE.Vector3(), target: null, tti: 9, last: 0, puff: 0 }
  let flares: Flare[] = [], shooter: Enemy | null = null, aimT = 0, wait = 10, safe = 0, calm = 0, beepT = 0, smokeT = 0, inside = false, down = 0, alarm = false
  const v = new THREE.Vector3(), P = flight.pos

  // Penanda: ketupat merah pada misil (menempel di tepi kalau di luar layar)
  const mg = new THREE.BufferGeometry(), spot = new THREE.BufferAttribute(new Float32Array(3), 3); mg.setAttribute('position', spot)
  const mark = new THREE.Points(mg, new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms, depthTest: false, depthWrite: false, transparent: true,
    vertexShader: COMMON + /* glsl */ `void main(){ gl_PointSize = 15.0; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: COMMON + /* glsl */ `out vec4 o; void main(){ vec2 p = abs(floor(gl_PointCoord * 15.0) - 7.0); float d = p.x + p.y;
      if (d > 7.5 || (d < 5.5 && d > 2.5) || fract(uTime * 5.0) < 0.25) discard; o = vec4(${c('#ff3a22')}, 1.0); }`,
  }))
  // Cincin waktu: radius pixel = 26 + 64 * sisa detik; pita hijau = WINDOW
  const ringU = { uAt: { value: new THREE.Vector2() }, uTti: { value: 9 }, uRes: { value: RES } }
  const ring = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: { ...uniforms, ...ringU }, depthTest: false, depthWrite: false, transparent: true,
    vertexShader: COMMON + /* glsl */ `void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: COMMON + FRAG + /* glsl */ `
    uniform vec2 uAt, uRes; uniform float uTti; out vec4 o;
    float rad(float t){ return 26.0 + 64.0 * t; }
    void main(){
      float d = length(gl_FragCoord.xy - (uAt * 0.5 + 0.5) * uRes), a = rad(${WINDOW.late.toFixed(3)}), b = rad(${WINDOW.early.toFixed(3)}), r = rad(uTti);
      bool now = uTti <= ${WINDOW.early.toFixed(3)} && uTti >= ${WINDOW.late.toFixed(3)};
      vec3 zone = ${c('#5fe39a')};
      if (abs(d - r) < (now ? 2.6 : 1.6)) { o = vec4(now ? ${c('#f4fff0')} : uTti > 0.5 ? ${c('#ffb03a')} : ${c('#ff3a22')}, 1.0); return; }
      if (abs(d - b) < 0.8 || abs(d - a) < 0.8) { o = vec4(zone, 1.0); return; }
      if (d > a && d < b && bayer() < (now ? 0.45 : 0.14)) { o = vec4(zone, 1.0); return; }
      discard;
    }`,
  }))
  for (const x of [mark, ring]) { x.frustumCulled = false; x.renderOrder = 12; x.visible = false; scene.add(x) }

  const stats = { shots: 0, hurt: 0, dodged: 0, early: 0, late: 0, flared: 0, crashed: 0 }
  const chasing = () => m.on && m.target === 'player'
  function launch(e: Enemy) {
    m.on = m.mesh.visible = true; m.t = 0; m.puff = 0; m.tti = 9; m.target = 'player'; inside = false; stats.shots++
    m.mesh.position.copy(e.pos); m.mesh.position.y -= 4
    m.dir.copy(e.vel).normalize().lerp(v.subVectors(P, e.pos).normalize(), 0.6).normalize()
    m.last = P.distanceTo(e.pos); beepT = 0
    ui.say('Misil!', false); beep(520, 0.28, 0.05, 260)
  }
  const end = () => { m.on = m.mesh.visible = false; m.target = null }
  function hurt() {
    fx.air(P.x, P.y, P.z); ui.shake(1); buzz([120, 50, 160]); hurtSound()
    api.hp--; stats.hurt++; safe = SAFE; calm = 0
    if (api.hp <= 0) { down = 0.001; stats.crashed++; ui.say('Jatuh!', false) }
  }

  const api = {
    hp: HP, flares: FLARES, flareT: 0, stats,
    get tti() { return chasing() ? m.tti : 9 },
    /** saat yang tepat untuk roll */
    get now() { return chasing() && m.tti <= WINDOW.early && m.tti >= WINDOW.late },
    /** misil sudah dekat: tombol Roll harus bereaksi seketika, tanpa menunggu jari diangkat */
    get urgent() { return chasing() && m.tti < 2.6 },
    /** posisi misil yang sedang mengejar, untuk radar */
    get foe() { return chasing() ? m.mesh.position : null },
    /** pemain sedang jatuh (detik), 0 = terbang */
    get down() { return down },

    /** dipanggil saat barrel roll benar-benar dimulai */
    rolled() {
      if (!chasing() || m.tti > 3) return
      if (api.now) { m.target = null; m.t = LIFE - 1.1; stats.dodged++; ui.say('Lolos!', true); flyby(); beep(880, 0.16, 0.05, 1760); buzz(30) }
      else if (m.tti > WINDOW.early) { stats.early++; ui.say('Terlalu cepat!', false) }
      else { stats.late++; ui.say('Terlambat!', false) }
    },
    flare() {
      if (api.flares <= 0 || down) return
      api.flares--; flareSound()
      const fx_ = -Math.sin(flight.yaw), fz = -Math.cos(flight.yaw)
      for (let i = 0; i < 6; i++) {
        const s = (i - 2.5) * 13
        flares.push({ pos: P.clone(), vel: new THREE.Vector3(fx_ * flight.speed * 0.45 - fz * s, 14 - Math.abs(s) * 0.5, fz * flight.speed * 0.45 + fx_ * s), t: 0 })
      }
      if (chasing()) { m.target = flares[flares.length - 1 - ((Math.random() * 6) | 0)]; stats.flared++; ui.say('Misil terkecoh', true) }
    },

    step(dt: number) {
      if (chasing() !== alarm) danger((alarm = chasing()))
      if (api.flares < FLARES) { api.flareT += dt / FLARE_RELOAD; if (api.flareT >= 1) { api.flares++; api.flareT = 0 } }
      for (const f of flares) { f.t += dt; f.vel.y -= 34 * dt; f.pos.addScaledVector(f.vel, dt); fx.flare(f.pos) }
      flares = flares.filter(f => f.t < 2.2)
      safe = Math.max(0, safe - dt)
      if (api.hp < HP && !down && (calm += dt) > REGEN) { api.hp++; calm = 0 }
      if (api.hp < HP && !down && (smokeT -= dt) < 0) { smokeT = api.hp === 1 ? 0.045 : 0.12; fx.damaged(v.copy(P).addScaledVector(flight.vel, -0.09), api.hp === 1) }

      if (down) return api.fall(dt)

      // giliran menyerang: satu musuh membidik (penandanya berkedip merah), lalu menembak
      if (shooter) {
        aimT += dt
        if (!shooter.alive) { shooter.aiming = false; shooter = null; wait = 4 }
        else if (aimT > AIM_TIME) { shooter.aiming = false; launch(shooter); shooter = null; wait = 7 + Math.random() * 5 }
      } else if (!m.on && !safe && (wait -= dt) < 0) {
        const ready = enemies.list.filter(e => { const d = e.pos.distanceTo(P); return e.alive && e.age > 3 && d > MIN_RANGE && d < MAX_RANGE })
        if (ready.length) { shooter = ready[(Math.random() * ready.length) | 0]; shooter.aiming = true; aimT = 0 } else wait = 0.5
      }
      if (!m.on) return

      const p = m.mesh.position
      m.t += dt
      if (m.target === 'player') {
        const d = p.distanceTo(P), close = Math.max(30, (m.last - d) / dt); m.last = d
        // kecepatan mendekat dihaluskan supaya cincin tidak bergetar
        const raw = d / close; m.tti = m.t < 0.15 ? raw : m.tti - dt + (raw - m.tti + dt) * damp(9, dt)
        v.copy(P).addScaledVector(flight.vel, Math.min(0.5, d / SPEED)).sub(p).normalize()
        m.dir.lerp(v, damp(3 + m.t * 3, dt)).normalize()
        if (d < 9 + SPEED * dt) { end(); p.copy(P); if (!safe) hurt(); return }
        // peringatan: beep makin rapat, nada tinggi + getar saat waktunya roll
        if (api.now && !inside && !flight.rollWait) { inside = true; ui.say('ROLL!', true); buzz(70) }
        if ((beepT -= dt) < 0) {
          beepT = api.now ? 0.075 : Math.min(0.5, Math.max(0.11, m.tti * 0.2))
          if (api.now) beep(1760, 0.055, 0.06); else beep(880, 0.05, 0.035)
        }
      } else if (m.target) {
        m.dir.lerp(v.subVectors(m.target.pos, p).normalize(), damp(9, dt)).normalize()
        if (p.distanceTo(m.target.pos) < 12 || m.target.t > 2.1) { fx.air(p.x, p.y, p.z); end(); return }
      }
      p.addScaledVector(m.dir, SPEED * dt)
      m.mesh.lookAt(v.copy(p).sub(m.dir))
      if ((m.puff += SPEED * dt) > 5) { m.puff = 0; fx.foeTrail(p) }
      const h = heightAt(p.x, p.z)
      if (p.y < Math.max(0, h) + 1) { if (h < 0) fx.water(p.x, p.z); else fx.land(p.x, h, p.z); if (chasing()) ui.say('Misil menabrak medan', true); end() }
      else if (m.t > LIFE) { fx.air(p.x, p.y, p.z); end() }
    },

    /** penerbangan baru dengan kondisi penuh */
    restart() {
      if (m.on) end()
      if (shooter) { shooter.aiming = false; shooter = null }
      down = 0; api.hp = HP; api.flares = FLARES; api.flareT = 0; safe = 3; wait = 9; calm = 0; enemies.downs = 0; flight.recover()
    },
    /** pemain jatuh terbakar, meledak, lalu mulai lagi */
    fall(dt: number) {
      if (m.on) end()
      if (shooter) { shooter.aiming = false; shooter = null }
      const before = down; down += dt
      if (before < 3) {
        fx.burning(P)
        const h = heightAt(P.x, P.z)
        if (P.y <= Math.max(0, h) + 6 || down >= 3) {
          if (P.y > Math.max(0, h) + 20) fx.kill(P); else if (h < 0) fx.water(P.x, P.z); else fx.land(P.x, h, P.z)
          ui.shake(1); down = 3
        }
      } else if (down > 4.6) {
        api.restart(); ui.say('Terbang lagi', true)
      }
    },

    /** posisi penanda di layar; panggil setelah kamera ditempatkan */
    track(cam: THREE.PerspectiveCamera, center: THREE.Vector2 | null) {
      mark.visible = m.on && m.target === 'player'
      if (mark.visible) { onScreen(cam, m.mesh.position, v); spot.setXY(0, v.x, v.y); spot.needsUpdate = true }
      ring.visible = api.urgent
      if (ring.visible) { if (center) v.set(center.x, center.y, 0); else onScreen(cam, P, v); ringU.uAt.value.set(v.x, v.y); ringU.uTti.value = Math.max(0, m.tti) }
    },
    /** untuk uji: serang secepatnya */
    hurry() { wait = Math.min(wait, 0.2) },
  }
  return api
}
