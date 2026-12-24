// Benda khas 2.4: bangunan akademi yang terbungkus, dermaga dan tiga feri, damar yang merambat dari pantai, abu, api, kapal mereka, dan cahaya terakhir.
import * as THREE from 'three'
import type { Fx } from '../../fx'
import { COMMON, FRAG, c, hot, type Uniforms } from '../../glsl'
import { heightAt, rng, smooth } from '../../world'
import { RUNWAY as R } from '../m11/course'
import { airfield } from '../m11/view'
import { hullMat, seed } from '../m21/view'
import { makeProps, type Box } from '../props'
import { box, toon, type Part } from '../toon'
import { BERTH, FILM, LOST, STAND, type Foe, type Hold } from './hold'

const isHangar = (b: Box) => b.x < R.x - 150 && b.z < R.z - 100, isTower = (b: Box) => Math.abs(b.x - (R.x - 90)) < 16 && b.z < R.z - 100
/** balok lapangan terbang menjadi bagian yang bisa terbungkus */
const solid = (b: Box): Part => { const g = box(b.w, b.h, b.d), p = g.getAttribute('position'), t = b.taper ?? 1; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setX(i, p.getX(i) * t); g.computeVertexNormals(); return { g, color: b.color, at: [b.x, b.y, b.z] } }

/** abu yang turun pelan di sekitar kamera, sebagian masih membara */
function makeAsh(scene: THREE.Scene, uniforms: Uniforms) {
  const N = 1100, r = rng(41), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: N * 3 }, () => r()), 3))
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms,
    vertexShader: COMMON + /* glsl */ `flat out float ember; void main(){ const vec3 S = vec3(330.0, 190.0, 330.0); vec3 p = position * S + vec3(9.0, -17.0, 5.0) * uTime * (0.7 + 0.6 * fract(position.x * 31.0)); p.x += sin(uTime * 0.8 + position.z * 40.0) * 5.0;
      p = uCam + mod(p - uCam, S) - S * 0.5; ember = step(0.88, fract(position.y * 57.3)); vec4 v = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * v; gl_PointSize = clamp(230.0 / -v.z, 1.0, 5.0); }`,
    fragmentShader: COMMON + /* glsl */ `flat in float ember; out vec4 o; void main(){ o = vec4(ember > 0.5 ? ${hot('#ff9a3a')} : ${c('#d8c9cf')}, 1.0); }`,
  })); m.frustumCulled = false; m.renderOrder = 6; scene.add(m); return m
}

/** feri penyeberangan, haluannya ke -z. Panjang 92, kira-kira tiga kali jet */
function ferry(scene: THREE.Scene, uniforms: Uniforms, band: string, n: number) {
  const s = new THREE.Shape(); s.moveTo(-10, 40); s.lineTo(10, 40); s.lineTo(11, -26); s.lineTo(6, -42); s.lineTo(0, -52); s.lineTo(-6, -42); s.lineTo(-11, -26); s.closePath()
  const hull = (h: number, k: number) => new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }).rotateX(Math.PI / 2).scale(k, 1, k), r = rng(60 + n), p: Part[] = [
    { g: hull(9, 1), color: '#4c5f7a', at: [0, 7, 0] }, { g: hull(1.4, 1.03), color: band, at: [0, 8.2, 0] }, { g: box(18, 8, 48), color: '#d9cfc6', at: [0, 12, 8] }, { g: box(19.4, 0.8, 50), color: '#8d7f8a', at: [0, 16.4, 8] }, { g: box(15, 6, 26), color: '#d9cfc6', at: [0, 19.8, 2] }, { g: box(16.4, 0.8, 28), color: '#8d7f8a', at: [0, 23.2, 2] }, { g: box(12, 5.4, 9), color: '#e6dcd2', at: [0, 26, -7] }, { g: box(12.4, 2.2, 0.6), color: '#2b2743', at: [0, 26.6, -11.6] },
    { g: new THREE.CylinderGeometry(3, 3.6, 12, 10), color: band, at: [0, 29, 12] }, { g: new THREE.CylinderGeometry(3.1, 3.1, 2.4, 10), color: '#2b2743', at: [0, 35.6, 12] }, { g: box(0.7, 15, 0.7), color: '#6a6478', at: [0, 35, -5] }]
  for (let i = 0; i < 9; i++) for (const k of [-1, 1]) p.push({ g: box(0.4, 2.6, 2.8), color: r() < 0.3 ? '#ffc95e' : '#37334c', glow: r() < 0.3 ? 2 : 0, at: [k * 9.1, 12.4, -11 + i * 4.8] })
  for (let i = 0; i < 4; i++) for (const k of [-1, 1]) p.push({ g: box(3, 2, 7), color: '#d8752f', at: [k * 9.4, 18.6, -8 + i * 10] })
  // anak-anak di geladak: seragam nila, sebagian masih berpiama
  for (let i = 0; i < 46; i++) { const x = (r() - 0.5) * 15, z = i < 24 ? -38 + r() * 20 : 34 + r() * 5, h = 3 + r() * 1.4; p.push({ g: box(1.3, h, 1.3), color: ['#6a5a90', '#6a5a90', '#d9a0a8', '#8fc4c0'][(r() * 4) | 0], at: [x, 8.4 + h / 2, z] }, { g: new THREE.SphereGeometry(0.8, 6, 5), color: '#a9705a', at: [x, 9 + h, z] }) }
  return toon(scene, uniforms, p, 2)
}

export function makeAcademy(scene: THREE.Scene, uniforms: Uniforms, fx: Fx) {
  const field = airfield(), r = rng(24); makeProps(scene, uniforms, field.filter(b => !isHangar(b) && !isTower(b)).map(b => (b.lit ? { ...b, lit: false, color: '#4c465e' } : b)))
  // aula: gedung panjang bertiang tempat papan nilai berdiri
  const ax = R.x + 210, az = R.z - 134, hall: Part[] = [{ g: box(130, 24, 40), color: '#c9b49c', at: [ax, R.y + 11, az] }, solid({ x: ax, y: R.y + 30, z: az, w: 140, h: 15, d: 48, taper: 0.55, color: '#8d4a4d' }), { g: box(132, 2.4, 52), color: '#8f8494', at: [ax, R.y + 0.6, az + 4] }, { g: box(16, 15, 1), color: '#4a3548', at: [ax, R.y + 8, az + 20.4] }]
  for (let i = 0; i < 9; i++) hall.push({ g: new THREE.CylinderGeometry(1.7, 2, 22, 8), color: '#efe2c4', at: [ax - 60 + i * 15, R.y + 11, az + 25] })
  const built = { menara: toon(scene, uniforms, field.filter(isTower).map(solid), 2), aula: toon(scene, uniforms, hall, 2), hanggar: toon(scene, uniforms, field.filter(isHangar).map(solid), 2) }
  // dermaga
  const pier: Part[] = [{ g: box(330, 3, 16), color: '#a37a58', at: [8560, 8, 7150] }]; for (const [x, z] of BERTH) { const at = x + 21; pier.push({ g: box(13, 3, 130), color: '#a37a58', at: [at, 8, z - 22] }); for (let i = 0; i < 6; i++) for (const k of [-5, 5]) pier.push({ g: new THREE.CylinderGeometry(1, 1.1, 40, 6), color: '#6d4c40', at: [at + k, -10, z - 80 + i * 23] }) }
  for (let i = 0; i < 40; i++) { const x = 8430 + r() * 270, h = 3 + r() * 1.4; pier.push({ g: box(1.3, h, 1.3), color: ['#6a5a90', '#d9a0a8', '#8fc4c0'][(r() * 3) | 0], at: [x, 9.6 + h / 2, 7145 + r() * 10] }, { g: new THREE.SphereGeometry(0.8, 6, 5), color: '#a9705a', at: [x, 10.2 + h, 7150] }) }
  pier.push({ g: box(24, 26, 120), color: '#7b6f80', at: [8562, -4, 7088], turn: [0.24, 0, 0] }); toon(scene, uniforms, pier, 2)
  const ships = ['#cf4a3a', '#e9a93b', '#3f93c9'].map((k, i) => { const m = ferry(scene, uniforms, k, i); m.rotation.order = 'YXZ'; return m })
  // damar merambat dari pantai barat ke arah landasan: gundukan yang muncul berurutan
  const spots: { x: number; z: number; d: number }[] = []; for (let i = 0; i < 1500 && spots.length < 190; i++) { const x = 8080 + r() * 1500, z = 6330 + r() * 740, y = heightAt(x, z); if (y < 3 || (Math.abs(x - R.x) < 650 && Math.abs(z - R.z) < 26)) continue; spots.push({ x, z, d: (x - 8080) / 1500 + 0.25 * r() }) } spots.sort((a, b) => a.d - b.d)
  const blobs: Part[] = spots.map((s, i) => { const k = 14 + r() * 22, g = new THREE.IcosahedronGeometry(1, 1).scale(k, 3.5 + r() * 6, k * (0.6 + r() * 0.5)).rotateY(r() * 3), uv = g.getAttribute('uv'); for (let j = 0; j < uv.count; j++) uv.setXY(j, 0.06 + 0.94 * (i / spots.length), 0); return { g, glow: 1, grow: true, at: [s.x, heightAt(s.x, s.z) + 1, s.z] } }), crawl = toon(scene, uniforms, blobs, 2)
  makeAsh(scene, uniforms); const fires = [[R.x - 380, R.z - 62, 1], [R.x + 60, R.z - 104, 0.7], [8745, 7120, 0.8], [R.x + 470, R.z + 60, 0.6]] as const
  const geo = seed(), mat = hullMat(uniforms, false), hull = (k: number) => { const m = new THREE.Mesh(geo, mat); m.scale.setScalar(k); m.renderOrder = 6; m.rotation.order = 'YXZ'; m.visible = false; m.frustumCulled = false; scene.add(m); return m }, small = Array.from({ length: 14 }, () => hull(12)), large = Array.from({ length: 12 }, () => hull(27))
  // dinding terakhir: setengah lingkaran yang rapi, menghadap Raka
  const wall = Array.from({ length: 38 }, (_, i) => { const row = i % 3, a = ((Math.floor(i / 3) + (row % 2) * 0.5) / 12.5 - 0.5) * 2.9, R0 = 640 + row * 110; return { m: hull(20 + (i % 7 === 3 ? 22 : 0) + r() * 5), x: STAND.x - Math.cos(a) * R0, y: STAND.y + [-105, 78, 142][row] + r() * 14, z: STAND.z - Math.sin(a) * R0, wait: r() * 0.35, yaw: 0, late: r() } }), guard = Array.from({ length: 7 }, () => hull(21))
  const glow = (a: number, b: number, k: number, back = false) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 4), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms, side: back ? THREE.BackSide : THREE.FrontSide,
    vertexShader: COMMON + 'out vec3 n, wp; void main(){ n = normalize(mat3(modelMatrix) * normal); wp = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }',
    fragmentShader: COMMON + FRAG + /* glsl */ `in vec3 n, wp; out vec4 o; void main(){ float r = abs(dot(normalize(n), normalize(uCam - wp))); if (bayer() > smoothstep(${a.toFixed(2)}, ${b.toFixed(2)}, r)) discard; o = vec4(r > 0.8 ? ${hot('#fff6d0')} : r > 0.5 ? ${hot('#ffd77a')} : ${hot('#f0a02c')}, 1.0); }` })); m.scale.setScalar(k); m.visible = false; m.frustumCulled = false; m.renderOrder = 8; scene.add(m); return m }
  const core = glow(-0.4, 0.2, 1), aura = glow(0.1, 1.3, 1)
  const DASH = 26, lg = new THREE.BufferGeometry(), lp = new THREE.BufferAttribute(new Float32Array(5 * DASH * 6), 3), lh = new THREE.BufferAttribute(new Float32Array(5 * DASH * 2), 1); lg.setAttribute('position', lp); lg.setAttribute('aHot', lh)
  const lines = new THREE.LineSegments(lg, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms, vertexShader: COMMON + 'in float aHot; flat out float h; void main(){ h = aHot; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }', fragmentShader: COMMON + `flat in float h; out vec4 o; void main(){ o = vec4(h > 0.5 ? ${hot('#ff4326')} : ${hot('#ffb03a')}, 1.0); }` })); lines.frustumCulled = false; lines.renderOrder = 7; scene.add(lines)
  const shards = Array.from({ length: 24 }, (_, i) => { const m = toon(scene, uniforms, [{ g: new THREE.TetrahedronGeometry(2.4 + (i % 4)), color: i % 5 ? '#327d8f' : '#9fd0cb' }], 3); m.visible = false; return m }); let shed: { pos: THREE.Vector3; vel: THREE.Vector3; t: number }[] = [], smoke = 0
  return {
    small, large, wall: wall.map(w => w.m), light: [core, aura],
    step(g: Hold | null, dt: number, time: number) {
      for (const k of Object.keys(LOST) as (keyof typeof LOST)[]) { const w = built[k].wrap, to = !g ? 0 : g.checkpoint > 0 || g.phase === 'C' || g.wave > LOST[k] ? 1.2 : g.phase === 'A' && g.wave === LOST[k] ? 1.2 : 0; w.value = to ? w.value + Math.min(to - w.value, dt * 0.11) : 0; if (g && g.checkpoint > 0) w.value = 1.2 }
      crawl.grow.value = !g ? 0.08 : g.checkpoint === 0 ? 0.06 + 0.5 * Math.min(1, g.time / 100) : g.checkpoint === 1 ? 0.56 + 0.4 * Math.min(1, g.time / 150) : 1
      // garis putus-putus dari tiap pembungkus ke kapal yang ditujunya; merah kalau sudah membungkus
      let n = 0; const ship = g?.ships[0].pos; if (g && ship && g.phase === 'A') for (const e of g.foes) if (e.state === 'bungkus' && n < 5) { const hot = e.harm ? 1 : 0; for (let k = 0; k < DASH; k++) { const a = (k + (time * 0.9) % 1) / DASH, b = Math.min(1, a + 0.55 / DASH); for (const t of [a, b]) { lp.setXYZ(n * DASH * 2 + k * 2 + (t === a ? 0 : 1), e.pos.x + (ship.x - e.pos.x) * t, e.pos.y - 8 + (22 - e.pos.y + 8) * t, e.pos.z + (ship.z - e.pos.z) * t); lh.setX(n * DASH * 2 + k * 2 + (t === a ? 0 : 1), hot) } } n++ }
      lines.visible = n > 0; lines.geometry.setDrawRange(0, n * DASH * 2); lp.needsUpdate = lh.needsUpdate = true
      ships.forEach((m, i) => { const s = g?.ships[i]; if (!s) { m.position.set(BERTH[i][0], 0, BERTH[i][1]); m.rotation.y = Math.PI; m.wrap.value = 0; return } m.position.set(s.pos.x, Math.sin(time * 0.8 + i) * 0.5 - (s.lost ? 2 : 0), s.pos.z); m.rotation.set(0, s.yaw, s.lost ? 0.05 : Math.sin(time * 0.6 + i) * 0.012); m.wrap.value = s.lost ? 1.2 : s.wrap * 0.95; if (dt && s.t > 2 && s.t < 90 && Math.random() < 0.35) fx.wake(s.pos.x + Math.sin(s.yaw) * 44 + (Math.random() - 0.5) * 14, s.pos.z + Math.cos(s.yaw) * 44) })
      if ((smoke -= dt) < 0) { smoke = 0.09; for (const [x, z, k] of fires) if (Math.random() < k) fx.burning(new THREE.Vector3(x + (Math.random() - 0.5) * 12, heightAt(x, z) + 6, z)); if (g) for (const e of g.foes) if (e.harm && Math.random() < 0.6) fx.flare(e.pos) }
      const put = (list: Foe[], pool: THREE.Mesh[]) => pool.forEach((m, i) => { const e = list[i]; m.visible = !!e && !(e.state === 'jatuh' && e.t > (e.big ? 0.4 : 0.25)); if (e) { m.position.copy(e.pos); if (e.sting) m.position.x += Math.sin(time * 70) * 3 * e.sting; m.rotation.set(0, e.yaw, e.bank) } }); put(g ? g.foes.filter(e => !e.big) : [], small); put(g ? g.foes.filter(e => e.big) : [], large)
      const last = g && (g.phase === 'C' || g.phase === 'adegan' || g.phase === 'selesai'), T = g?.film ?? 0, film = g?.phase === 'adegan' || g?.phase === 'selesai'
      wall.forEach((w, i) => { w.m.visible = !!last; if (!last || !g) return; const k = film ? 1 : smooth(w.wait * 8 + 4, w.wait * 8 + 15, g.time), pull = film ? smooth(FILM.maju + 1.5 + w.late * 6, FILM.maju + 4 + w.late * 6, T) : 0, x = w.x + (STAND.x - w.x) * 0.16 * pull, y = w.y + (1 - k) * 520 + Math.sin(time * 0.6 + i) * 4, z = w.z + (STAND.z - w.z) * 0.16 * pull; w.m.position.set(x, y, z)
        const face = pull > 0.02 ? g.raka.pos : STAND, want = Math.atan2(-(face.x - x), -(face.z - z)), flat = Math.PI / -2 + (i % 2 ? 0.1 : -0.1), a = pull > 0.02 ? want : film || g.phase === 'C' ? flat : want; w.yaw += Math.atan2(Math.sin(a - w.yaw), Math.cos(a - w.yaw)) * Math.min(1, dt * 1.6); w.m.rotation.y = w.yaw })
      // yang menutup jalan kalau pemain berbalik
      guard.forEach((m, i) => { m.visible = !!g && g.phase === 'C' && g.wall > 0.02; if (!m.visible || !g) return; const a = Math.atan2(g.f.pos.x - STAND.x, g.f.pos.z - STAND.z), d = Math.hypot(g.f.pos.x - STAND.x, g.f.pos.z - STAND.z) - 230, q = (i - 3) * 78; m.position.set(STAND.x + Math.sin(a) * d + Math.cos(a) * q, g.f.pos.y + 6 + (i % 2) * 34 + (1 - g.wall) * 260, STAND.z + Math.cos(a) * d - Math.sin(a) * q); m.rotation.y = a + Math.PI })
      const on = film && T > FILM.putar - 1.2, k = smooth(FILM.putar - 1.2, FILM.cahaya - 1, T); core.visible = aura.visible = !!on; if (on && g) { core.position.copy(g.raka.pos); aura.position.copy(core.position); core.scale.setScalar(2 + 34 * k + Math.sin(time * 1.6) * 0.8); aura.scale.setScalar(6 + 150 * k) }
      shed = shed.filter(s => s.t < 6); shards.forEach((m, i) => { const s = shed[i]; m.visible = !!s; if (!s) return; s.t += dt; s.vel.y -= 38 * dt; s.pos.addScaledVector(s.vel, dt); if (s.pos.y < Math.max(0, heightAt(s.pos.x, s.pos.z))) s.t = 9; m.position.copy(s.pos); m.rotation.set(time * 3 + i, time * 2, i) })
    },
    shatter(e: Foe) { for (let i = 0; i < (e.big ? 14 : 8); i++) shed.push({ pos: e.pos.clone(), vel: e.vel.clone().multiplyScalar(0.5).add(new THREE.Vector3((Math.random() - 0.5) * 80, Math.random() * 45, (Math.random() - 0.5) * 80)), t: 0 }); if (shed.length > 24) shed.splice(0, shed.length - 24) },
  }
}
