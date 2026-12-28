// Benda khas 3.2: aurora, bangkai kapal di ujung kabel, desa nelayan merah, lampu karang, tiga kapal pengejar, dan Meridian.
import * as THREE from 'three'
import type { Fx } from '../../fx'
import { COMMON, FRAG, hot, type Uniforms } from '../../glsl'
import { heightAt, rng, smooth } from '../../world'
import { soloOutline } from '../../jet'
import { bentukDari, catBaru, rakit, type Cat, type U } from '../../pesawat/fase3/alat'
import { MERIDIAN } from '../../pesawat/fase3/benda31'
import { BANGKAI_GANTUNG } from '../../pesawat/fase3/besar'
import { hullMat, seed } from '../m21/view'
import { box, toon, type Part } from '../toon'
import { DUDUK, X, type Darat } from './darat'
import { ANGIN, BATU, CABLE, ROCKS, SHIP, at, half, type Tow } from './fjord'

/** pantulan aurora di air fjord: tebingnya menutupi hampir seluruh langit, jadi cahayanya terutama terlihat di sini. Bergerak pelan, tidak berdenyut */
function pantulan(scene: THREE.Scene, uniforms: Uniforms) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(5200, 5200).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms, depthWrite: false, vertexShader: COMMON + 'out vec3 wp; void main(){ wp = position + vec3(uCam.x, 2.2, uCam.z); gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }',
    fragmentShader: COMMON + FRAG + `in vec3 wp; out vec4 o; void main(){ vec3 v = wp - uCam; float d = length(v); vec2 a = v.xz / d; vec4 r = texture(uBrush, wp.xz / vec2(150.0, 46.0) + uTime * vec2(0.006, 0.011));
      // tirainya memanjang ke arah pemandang, dipecah riak
      float s = a.x * 5.0 + a.y * 2.0 + (r.g - 0.5) * 0.9 + uTime * 0.025, t = texture(uBrush, vec2(s * 0.31, 0.37 + uTime * 0.0015)).g, k = smoothstep(0.47, 0.66, t) * smoothstep(60.0, 220.0, d) * (1.0 - smoothstep(1700.0, 2500.0, d)); if (bayer() > k * (0.12 + 0.42 * r.b)) discard;
      float w = fract(s * 0.23 + r.r * 0.12); o = vec4(w < 0.42 ? ${hot('#e9b45c')} : w < 0.55 ? ${hot('#ffe39a')} : ${hot('#4fa39c')}, 1.0); }` })); m.frustumCulled = false; m.renderOrder = 3; scene.add(m)
}
/** tirai aurora: emas di bawah, toska di atas, bergerak pelan. Ditempel ke kamera, jadi selalu jauh */
function aurora(scene: THREE.Scene, uniforms: Uniforms) {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [], M = 90
  for (let k = 0; k < 3; k++) for (let i = 0; i <= M; i++) { const a = (i / M) * 6.283, r = 900 + 130 * Math.sin(a * 3 + k * 2) + 70 * Math.sin(a * 7 + k), low = 190 + k * 110; for (const t of [0, 1]) { pos.push(Math.cos(a) * r, low + t * (230 + 60 * Math.sin(a * 5 + k)), Math.sin(a) * r); uv.push(a + k * 11, t) } if (i < M) { const b = (k * (M + 1) + i) * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2) } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx)
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms, side: THREE.DoubleSide, depthTest: false, depthWrite: false,
    vertexShader: COMMON + 'out vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * viewMatrix * vec4(position + uCam, 1.0); }',
    fragmentShader: COMMON + FRAG + /* glsl */ `in vec2 q; out vec4 o; void main(){ float n = texture(uBrush, vec2(q.x * 0.55 + uTime * 0.006, 0.3)).g, s = texture(uBrush, vec2(q.x * 3.1 - uTime * 0.012, 0.7)).r, a = smoothstep(0.42, 0.66, n) * smoothstep(0.0, 0.12, q.y) * pow(1.0 - q.y, 1.2) * (0.45 + 0.9 * s);
      if (bayer() > a * 0.95) discard; o = vec4(q.y < 0.16 ? ${hot('#ffe39a')} : q.y < 0.40 ? ${hot('#e9b45c')} : q.y < 0.70 ? ${hot('#5fb0a8')} : ${hot('#3c6f94')}, 1.0); }` }))
  m.frustumCulled = false; m.renderOrder = -9; scene.add(m)
}

/** kapal induk Meridian, memudar ke cakrawala dari jauh */
export function meridian(scene: THREE.Scene, uniforms: Uniforms) {
  const g = bentukDari(MERIDIAN).g, root = new THREE.Group(), badan = new THREE.Mesh(g, catBaru(uniforms, MERIDIAN.cat as Cat, true)), tepi = new THREE.Mesh(g, soloOutline(uniforms)); badan.renderOrder = tepi.renderOrder = 2; root.add(badan, tepi); scene.add(root); return root
}

export function makeFjord(scene: THREE.Scene, uniforms: Uniforms, fx: Fx) {
  aurora(scene, uniforms); pantulan(scene, uniforms); const r = rng(77), ship = meridian(scene, uniforms), sp = at(SHIP.s, 88); ship.position.set(sp.x, 0, sp.z); ship.rotation.y = sp.yaw + 0.55 // sedikit menyerong, supaya bentuknya terbaca dari jauh
  ship.updateMatrixWorld()
  // dudukan Camar: dua balok berbantalan dan empat lampu
  { const d: Part[] = []; for (const s of [-1, 1]) { d.push({ g: box(1.6, 2.2, 15), color: '#5b5a76', at: [X + s * 2.6, SHIP.deck + 1.1, DUDUK] }, { g: box(1.9, 0.6, 15.4), color: '#c98a35', at: [X + s * 2.5, SHIP.deck + 2.4, DUDUK] }); for (const z of [-9, 9]) d.push({ g: box(0.9, 0.9, 0.9), color: '#ffd77a', glow: 2, at: [X + s * 7, SHIP.deck + 0.5, DUDUK + z] }) } toon(ship, uniforms, d) }
  // rumah merah di tepi air, air terjun tipis, dan lampu merah di puncak karang
  const homes: Part[] = [], falls: Part[] = [], lamps: Part[] = []
  for (let k = 0; k < 26; k++) { const s = 380 + r() * 900, side = r() < 0.5 ? -1 : 1; let lat = 0; for (let d = half(s) - 40; d < half(s) + 90; d += 4) { const q = at(s, d * side); if (heightAt(q.x, q.z) > 3) { lat = d * side; break } } if (!lat) continue; const q = at(s, lat), y = Math.min(16, heightAt(q.x, q.z)), a = q.yaw + (r() - 0.5) * 0.5; homes.push({ g: box(9, 7, 11), color: r() < 0.75 ? '#b8443a' : '#e6d8c0', at: [q.x, y + 3.5, q.z], turn: [0, a, 0] }, { g: new THREE.CylinderGeometry(0.1, 7.2, 5, 4).rotateY(Math.PI / 4), color: '#3f3a55', at: [q.x, y + 9, q.z], turn: [0, a, 0] }, { g: box(2, 2, 11.3), color: '#ffd77a', glow: 2, at: [q.x, y + 4, q.z], turn: [0, a, 0] }) }
  for (let k = 0; k < 24; k++) { const s = 700 + k * 390 + r() * 120, side = k % 2 ? 1 : -1; if (s > SHIP.s - 2200) break; for (let y = 8; y < 210; y += 14) { let d = half(s) - 30; while (d < half(s) + 140) { const q = at(s, d * side); if (heightAt(q.x, q.z) > y) break; d += 5 } const q = at(s, (d - 4) * side); falls.push({ g: box(3.4 + r() * 1.6, 15, 2.6), color: '#dfe6f2', at: [q.x, y, q.z], turn: [0, q.yaw, 0] }) } }
  for (const c of ROCKS) { if (c.h > 100) continue; const q = at(c.s, c.lat), y = heightAt(q.x, q.z); lamps.push({ g: box(1.2, 9, 1.2), color: '#e6d8c0', at: [q.x, y + 4, q.z] }, { g: new THREE.IcosahedronGeometry(2.6, 1), color: '#ff5a32', glow: 2, at: [q.x, y + 10, q.z] }) }
  // lengkungan batu: balok-balok yang menyambung dua pilar di atas jalur, berlumut dan berlampu
  for (const b of BATU) if (b.jenis === 'lengkung') { for (let k = -5; k <= 5; k++) { const t = k / 5, q = at(b.s, b.lat + t * 62), y = 172 - 15 * t * t; lamps.push({ g: new THREE.IcosahedronGeometry(15.5 + 3 * Math.abs(t) + 1.6 * Math.sin(k * 2.7), 1).scale(1, 0.85, 1.25), color: k % 2 ? '#7d7398' : '#6d6488', at: [q.x, y, q.z], turn: [0, q.yaw + k, 0] }, { g: new THREE.IcosahedronGeometry(9, 1).scale(1.3, 0.35, 1.3), color: '#dcd8f2', at: [q.x, y + 13, q.z] }) } for (const s of [-1, 1]) { const q = at(b.s - 26, b.lat + s * 36); lamps.push({ g: new THREE.IcosahedronGeometry(2.6, 1), color: '#ff5a32', glow: 2, at: [q.x, 148, q.z] }) } }
  toon(scene, uniforms, [...homes, ...falls, ...lamps])

  // bangkai: taring toska yang patah, dibelit sabuk ke satu cincin. Titik nolnya di cincin; badannya TALI meter di bawahnya, tepat di beban yang dihitung fjord.ts
  const TALI = 10, wreck = rakit(uniforms as U, BANGKAI_GANTUNG); scene.add(wreck); for (const m of wreck.children) (m as THREE.Mesh).renderOrder = 2
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1, 5).translate(0, -0.5, 0), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms, vertexShader: COMMON + 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: COMMON + `out vec4 o; void main(){ o = vec4(${hot('#e9dcc4')}, 1.0); }` })); rope.frustumCulled = false; rope.renderOrder = 3; scene.add(rope)
  const geo = seed(), mat = hullMat(uniforms, false), foes = [0, 1, 2].map(() => { const m = new THREE.Mesh(geo, mat); m.scale.setScalar(13); m.renderOrder = 6; m.rotation.order = 'YXZ'; m.frustumCulled = false; m.visible = false; scene.add(m); return m })
  const swing = new THREE.Quaternion(), turn = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0)
  const down = new THREE.Vector3(0, -1, 0), v = new THREE.Vector3(), fall = new THREE.Vector3(), still = new THREE.Vector3(); let loose = 0, vy = 0, gust = 0
  return {
    foes, wreck, ship,
    step(e: Tow | null, dt: number, time: number, /** pangkal kabel di perut pesawat */ hook: THREE.Vector3, /** akhir di geladak */ d: Darat | null = null) {
      wreck.visible = rope.visible = !!e; for (const m of foes) m.visible = false; if (!e) return
      const cut = e.phase === 'putus'
      if (cut) { if (!loose) { vy = 0; fall.copy(e.load); still.copy(e.f.vel) } loose += dt; vy -= 34 * dt; fall.addScaledVector(still, dt).setY(Math.max(-18, fall.y + vy * dt)); if (fall.y > -17 && fall.y < 2 && vy < -10) { fx.water(fall.x, fall.z); vy = -8 } wreck.position.copy(fall).setY(fall.y + TALI); wreck.rotation.set(loose * 0.35, e.f.yaw, e.sway + loose * 0.5); rope.visible = false }
      else {
        // menggantung searah kabel: cincinnya di ujung kabel, badannya ikut miring
        loose = 0
        if (d) { // di geladak: letaknya diatur darat.ts. Kabel yang lepas digulung naik
          wreck.position.copy(ship.localToWorld(v.fromArray(d.cincin))); swing.setFromUnitVectors(down, d.kabel && d.gulung === 0 ? v.copy(wreck.position).sub(hook).normalize().lerp(down, 0.55).normalize() : down); wreck.quaternion.copy(swing).multiply(turn.setFromAxisAngle(up, ship.rotation.y))
          rope.visible = d.gulung < 0.98; const long = hook.distanceTo(wreck.position); if (d.kabel) v.copy(wreck.position).sub(hook).normalize(); else v.copy(down); rope.position.copy(hook); rope.scale.set(1, d.kabel ? long : Math.max(0.5, 26 * (1 - d.gulung)), 1); rope.quaternion.setFromUnitVectors(down, v)
        } else {
          v.copy(e.load).sub(hook); const long = v.length(); v.divideScalar(long); swing.setFromUnitVectors(down, v); wreck.position.copy(hook).addScaledVector(v, long - TALI); wreck.quaternion.copy(swing).multiply(turn.setFromAxisAngle(up, e.f.yaw + Math.sin(time * 0.35) * 0.2))
          rope.visible = true; v.copy(wreck.position).sub(hook); rope.position.copy(hook); rope.scale.set(1, v.length(), 1); rope.quaternion.setFromUnitVectors(down, v.normalize())
        }
      }
      // angin fjord: salju tertiup melintang di tempat yang akan dilewati, jadi terlihat sebelum terasa
      if ((gust += dt) > 1 / 26) { gust = 0; const a = ANGIN.find(q => e.s > q.from - 420 && e.s < q.to); if (a) for (let k = 0; k < 3; k++) { const s = Math.max(a.from, e.s + 30) + Math.random() * 260; if (s > a.to) continue; const p = at(s, (Math.random() - 0.5) * 190), y = 22 + Math.random() * 96, c = Math.cos(p.yaw) * a.dir * 95, z = -Math.sin(p.yaw) * a.dir * 95; fx.snow(p.x, y, p.z, c, z, 1.9) } }
      if (!cut && Math.sin(time * 2.1) > 0.97) fx.flare(e.load)
      if (e.phase === 'musuh' || (e.phase === 'pulang' && e.t < 4)) e.foes.forEach((q, i) => { const m = foes[i]; m.visible = q.gone === 0; m.position.copy(q.pos); m.rotation.set(0, q.yaw, Math.sin(time * 0.9 + i) * 0.12) })
    },
    long: CABLE,
  }
}
