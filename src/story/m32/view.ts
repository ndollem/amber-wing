// Benda khas 3.2: aurora, bangkai kapal di ujung kabel, desa nelayan merah, lampu karang, tiga kapal pengejar, dan Meridian (sementara).
import * as THREE from 'three'
import type { Fx } from '../../fx'
import { COMMON, FRAG, hot, type Uniforms } from '../../glsl'
import { heightAt, rng } from '../../world'
import { hullMat, seed } from '../m21/view'
import { box, toon, type Part } from '../toon'
import { CABLE, ROCKS, SHIP, at, half, type Tow } from './fjord'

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

/** SEMENTARA: kapal induk Meridian dari balok, menunggu desainnya disetujui. Tukar isi fungsi ini saja */
export function meridian(scene: THREE.Scene, uniforms: Uniforms) {
  const p: Part[] = [{ g: box(62, 16, 330), color: '#6f7390', at: [0, 12, 0] }, { g: box(70, 3, 340), color: '#4c4f6c', at: [0, 21.5, 0] }, { g: box(1.4, 0.4, 300), color: '#f3ead8', at: [0, 23.2, 0] }, { g: box(15, 26, 54), color: '#8a8da8', at: [26, 36, 20] }, { g: box(9, 12, 26), color: '#a5a8bd', at: [26, 55, 18] }, { g: box(1.2, 26, 1.2), color: '#4c4f6c', at: [26, 72, 18] }]
  for (let k = -7; k <= 7; k++) for (const x of [-33, 33]) p.push({ g: box(1.6, 1.6, 1.6), color: '#ffd77a', glow: 2, at: [x, 24, k * 22] }); for (let k = 0; k < 9; k++) p.push({ g: box(0.4, 2, 2), color: '#ffe9a8', glow: 2, at: [18.2, 40 + (k % 3) * 6, 4 + Math.floor(k / 3) * 14] })
  return toon(scene, uniforms, p)
}

export function makeFjord(scene: THREE.Scene, uniforms: Uniforms, fx: Fx) {
  aurora(scene, uniforms); const r = rng(77), ship = meridian(scene, uniforms), sp = at(SHIP.s, 88); ship.position.set(sp.x, 0, sp.z); ship.rotation.y = sp.yaw + 0.55 // sedikit menyerong, supaya bentuknya terbaca dari jauh
  ship.updateMatrixWorld(); const pad = ship.localToWorld(new THREE.Vector3(-6, SHIP.deck + 3, -78))
  // rumah merah di tepi air, air terjun tipis, dan lampu merah di puncak karang
  const homes: Part[] = [], falls: Part[] = [], lamps: Part[] = []
  for (let k = 0; k < 26; k++) { const s = 380 + r() * 900, side = r() < 0.5 ? -1 : 1; let lat = 0; for (let d = half(s) - 40; d < half(s) + 90; d += 4) { const q = at(s, d * side); if (heightAt(q.x, q.z) > 3) { lat = d * side; break } } if (!lat) continue; const q = at(s, lat), y = Math.min(16, heightAt(q.x, q.z)), a = q.yaw + (r() - 0.5) * 0.5; homes.push({ g: box(9, 7, 11), color: r() < 0.75 ? '#b8443a' : '#e6d8c0', at: [q.x, y + 3.5, q.z], turn: [0, a, 0] }, { g: new THREE.CylinderGeometry(0.1, 7.2, 5, 4).rotateY(Math.PI / 4), color: '#3f3a55', at: [q.x, y + 9, q.z], turn: [0, a, 0] }, { g: box(2, 2, 11.3), color: '#ffd77a', glow: 2, at: [q.x, y + 4, q.z], turn: [0, a, 0] }) }
  for (let k = 0; k < 24; k++) { const s = 700 + k * 390 + r() * 120, side = k % 2 ? 1 : -1; if (s > SHIP.s - 2200) break; for (let y = 8; y < 210; y += 14) { let d = half(s) - 30; while (d < half(s) + 140) { const q = at(s, d * side); if (heightAt(q.x, q.z) > y) break; d += 5 } const q = at(s, (d - 4) * side); falls.push({ g: box(3.4 + r() * 1.6, 15, 2.6), color: '#dfe6f2', at: [q.x, y, q.z], turn: [0, q.yaw, 0] }) } }
  for (const c of ROCKS) { const q = at(c.s, c.lat), y = heightAt(q.x, q.z); lamps.push({ g: box(1.2, 9, 1.2), color: '#e6d8c0', at: [q.x, y + 4, q.z] }, { g: new THREE.IcosahedronGeometry(2.6, 1), color: '#ff5a32', glow: 2, at: [q.x, y + 10, q.z] }) }
  toon(scene, uniforms, [...homes, ...falls, ...lamps])

  // bangkai: lengkungan toska yang patah, inti ambernya masih berdenyut. Dijerat jala
  const wreck = new THREE.Group(); scene.add(wreck); const arc = new THREE.TorusGeometry(12, 4.6, 7, 16, 3.5), P = arc.getAttribute('position'); for (let i = 0; i < P.count; i++) { const a = Math.atan2(P.getY(i), P.getX(i)), k = 0.45 + 0.55 * Math.sin(Math.max(0, Math.min(3.14, (a < -0.4 ? a + 6.283 : a) * 0.9))); P.setZ(i, P.getZ(i) * (0.5 + k)) } arc.computeVertexNormals()
  const body = toon(wreck, uniforms, [{ g: arc, color: '#2f7a8c', turn: [0, 0, -0.2] }, { g: new THREE.TorusGeometry(12.6, 1.1, 5, 16, 3.1), color: '#9fd0cb', turn: [0, 0, -0.1] }, { g: new THREE.IcosahedronGeometry(3.6, 1), color: '#ffc45a', glow: 2, at: [0, 8, 0] }, { g: new THREE.IcosahedronGeometry(1.8, 1), color: '#fff0b8', glow: 2, at: [0, 8, 2.6] }, ...[-9, -3, 3, 9].map((x): Part => ({ g: new THREE.TorusGeometry(9 - Math.abs(x) * 0.25, 0.3, 4, 12), color: '#d9c9a8', at: [x, 5, 0], turn: [0, Math.PI / 2, 0] }))]); body.scale.setScalar(1.05)
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1, 5).translate(0, -0.5, 0), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms, vertexShader: COMMON + 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: COMMON + `out vec4 o; void main(){ o = vec4(${hot('#e9dcc4')}, 1.0); }` })); rope.frustumCulled = false; rope.renderOrder = 3; scene.add(rope)
  const geo = seed(), mat = hullMat(uniforms, false), foes = [0, 1, 2].map(() => { const m = new THREE.Mesh(geo, mat); m.scale.setScalar(13); m.renderOrder = 6; m.rotation.order = 'YXZ'; m.frustumCulled = false; m.visible = false; scene.add(m); return m })
  const down = new THREE.Vector3(0, -1, 0), v = new THREE.Vector3(), fall = new THREE.Vector3(), still = new THREE.Vector3(); let loose = 0, vy = 0
  return {
    foes, wreck, pad,
    step(e: Tow | null, dt: number, time: number) {
      wreck.visible = rope.visible = !!e; for (const m of foes) m.visible = false; if (!e) return
      const cut = e.phase === 'putus', home = e.phase === 'selesai'
      if (cut) { if (!loose) { vy = 0; fall.copy(e.load); still.copy(e.f.vel) } loose += dt; vy -= 34 * dt; fall.addScaledVector(still, dt).setY(Math.max(-18, fall.y + vy * dt)); if (fall.y > -17 && fall.y < 2 && vy < -10) { fx.water(fall.x, fall.z); vy = -8 } wreck.position.copy(fall); rope.visible = false }
      else if (home && e.t > 1.2) { wreck.position.lerp(pad, Math.min(1, dt * 1.9)); rope.visible = e.t < 1.7 } // diturunkan di geladak
      else { loose = 0; wreck.position.copy(e.load) }
      wreck.rotation.set(e.fore * 0.8, e.f.yaw + 0.5 + Math.sin(time * 0.35) * 0.25, e.sway * 0.9 + (cut ? loose : 0)); if (rope.visible) { v.copy(e.f.pos).setY(e.f.pos.y - 3).sub(wreck.position); const long = v.length(); rope.position.copy(wreck.position).add(v); rope.scale.set(1, long - 8, 1); rope.quaternion.setFromUnitVectors(down, v.negate().normalize()) }
      if (!cut && Math.sin(time * 2.1) > 0.97) fx.flare(wreck.position)
      if (e.phase === 'musuh' || (e.phase === 'pulang' && e.t < 4)) e.foes.forEach((q, i) => { const m = foes[i]; m.visible = q.gone === 0; m.position.copy(q.pos); m.rotation.set(0, q.yaw, Math.sin(time * 0.9 + i) * 0.12) })
    },
    long: CABLE,
  }
}
