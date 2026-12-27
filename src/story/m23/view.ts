// Benda khas 2.3: jembatan batu, sulur damar, kapal penjaga dan lampu sorotnya, batas radar, dan armada. Desa dan sosok kacanya di src/laguna.
import * as THREE from 'three'
import type { Fx } from '../../fx'
import { COMMON, FRAG, hot, type Uniforms } from '../../glsl'
import { desa } from '../../laguna/desa'
import { pose, sosok } from '../../laguna/sosok'
import { rng, smooth } from '../../world'
import { hullMat, seed } from '../m21/view'
import { box, strand, toon, type Part } from '../toon'
import { ARCHES, LONG, at, half } from './karst'
import { HIDE, type Sneak } from './sneak'

export const VILLAGE = at(LONG - 300, 30), DECK = 9
/** semua kapal armada menghadap ke barat daya, ke akademi */
const SW = Math.PI * 0.75
const ROCK = '#b7a6a0', SHADE = '#8d7f8a', LEAF = '#c93f3a'
const lump = (g: THREE.BufferGeometry, k: number, s: number) => { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = Math.sin(x * 0.21 + s) * Math.sin(z * 0.27 + s * 2) + Math.sin(y * 0.33 + x * 0.09 + s * 3); p.setXYZ(i, x, y + (y > 0 ? n * k : 0), z + n * k * 0.7) } g.computeVertexNormals(); return g }

export function makeLabyrinth(scene: THREE.Scene, uniforms: Uniforms, fx: Fx) {
  const r = rng(17), place = (m: THREE.Object3D, s: number, lat: number, y: number) => { const p = at(s, lat); m.position.set(p.x, y, p.z); m.rotation.y = p.yaw; return m }
  // jembatan batu: menancap di kedua dinding, tertutup pohon merah
  ARCHES.forEach((a, i) => {
    const w = half(a.s) * 2 + 90, p: Part[] = [{ g: lump(new THREE.BoxGeometry(w, 24, 30, 12, 3, 4), 2.6, i * 1.7), color: ROCK, at: [0, 13, 0] }, { g: lump(new THREE.BoxGeometry(w * 0.9, 5, 22, 10, 1, 2), 0.8, i), color: SHADE, at: [0, 2.6, 0] }]
    for (const s of [-1, 1]) p.push({ g: lump(new THREE.BoxGeometry(46, 46, 32, 4, 4, 3), 2, i + s), color: ROCK, at: [s * (w / 2 - 14), 2, 0], turn: [0, 0, s * 0.5] })
    for (let k = 0; k < 15; k++) p.push({ g: new THREE.IcosahedronGeometry(5 + r() * 5, 1).scale(1, 0.7, 1), color: r() < 0.3 ? '#a8323c' : LEAF, at: [(r() - 0.5) * w * 0.86, 27 + r() * 3, (r() - 0.5) * 20] })
    place(toon(scene, uniforms, p, 2), a.s, 0, a.y)
  })
  // ceruk tebing tempat bersembunyi
  { const stone = '#a08fa8', dim = '#7d6c92', p: Part[] = [{ g: lump(new THREE.BoxGeometry(118, 30, 84, 12, 4, 9), 3, 4), color: stone, at: [34, 47, 0] }, { g: lump(new THREE.BoxGeometry(46, 90, 96, 5, 8, 9), 3, 8), color: stone, at: [86, 12, 0] }]
    // langit-langitnya bergerigi, dan daun merah menjuntai di bibirnya
    for (let k = 0; k < 90; k++) p.push({ g: new THREE.ConeGeometry(5 + r() * 6, 7 + r() * 13, 6).rotateX(Math.PI).rotateY(r() * 3), color: r() < 0.5 ? dim : stone, at: [-22 + r() * 90, 31 - r() * 3, (r() - 0.5) * 82] })
    for (let k = 0; k < 22; k++) p.push({ g: new THREE.IcosahedronGeometry(4 + r() * 5, 1).scale(1, 0.7, 1), color: r() < 0.3 ? '#a8323c' : LEAF, at: [(r() - 0.2) * 106, 63 + r() * 4, (r() - 0.5) * 74] }, { g: new THREE.ConeGeometry(2.4 + r() * 2, 12 + r() * 12, 5).rotateX(Math.PI), color: r() < 0.4 ? '#a8323c' : LEAF, at: k % 2 ? [-25 + r() * 4, 50 - r() * 6, (r() - 0.5) * 84] : [-22 + r() * 90, 50 - r() * 6, -43 + r() * 3] })
    place(toon(scene, uniforms, p, 2), HIDE.s + 18, HIDE.lat, 0) }

  // batas radar: kisi tipis yang hanya terlihat saat jet mendekatinya
  const net = { ...uniforms, uJet: { value: new THREE.Vector3() }, uLimit: { value: 60 }, uShow: { value: 0 } }, sheet = new THREE.Mesh(new THREE.PlaneGeometry(520, 520).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: net, side: THREE.DoubleSide,
    vertexShader: COMMON + /* glsl */ `uniform vec3 uJet; uniform float uLimit; out vec3 wp; void main(){ wp = vec3(uJet.x + position.x, uLimit, uJet.z + position.z); gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }`,
    fragmentShader: COMMON + FRAG + /* glsl */ `uniform vec3 uJet; uniform float uShow; in vec3 wp; out vec4 o;
    void main(){ vec2 g = abs(fract(wp.xz / 26.0) - 0.5); float line = step(0.468, max(g.x, g.y)), near = 1.0 - smoothstep(40.0, 240.0, distance(wp, uJet)), sweep = smoothstep(0.86, 1.0, fract(distance(wp.xz, uJet.xz) / 150.0 - uTime * 0.7));
      if (bayer() > (line * 0.85 + sweep * 0.3) * near * uShow) discard; o = vec4(uJet.y > wp.y ? ${hot('#ff4326')} : ${hot('#ffb03a')}, 1.0); }`,
  })); sheet.frustumCulled = false; sheet.renderOrder = 7; scene.add(sheet)

  // kapal penjaga dan kerucut cahayanya
  const geo = seed(), mat = hullMat(uniforms, false), hull = (k: number) => { const m = new THREE.Mesh(geo, mat); m.scale.setScalar(k); m.renderOrder = 6; m.rotation.order = 'YXZ'; m.visible = false; scene.add(m); return m }
  const TOP = 172, cone = new THREE.CylinderGeometry(0.09, 1, 1, 28, 1, true).translate(0, 0.5, 0), disc = new THREE.CircleGeometry(1, 36).rotateX(-Math.PI / 2), light = (floor: boolean) => new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms, side: THREE.DoubleSide, depthWrite: floor,
    vertexShader: COMMON + /* glsl */ `out vec3 op; void main(){ op = position; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0); }`,
    fragmentShader: COMMON + FRAG + /* glsl */ `in vec3 op; out vec4 o; void main(){ ${floor ? 'float r = length(op.xz); if (r < 0.9 && bayer() > 0.34) discard; o = vec4(r > 0.9 ? ' + hot('#fff0b8') + ' : ' + hot('#ffd77a') + ', 1.0);' : 'if (bayer() > 0.3 - op.y * 0.16) discard; o = vec4(' + hot('#ffdf90') + ', 1.0);'} }`,
  }), coneMat = light(false), discMat = light(true)
  const lamps = Array.from({ length: 4 }, () => { const c = new THREE.Mesh(cone, coneMat), d = new THREE.Mesh(disc, discMat), h = hull(15); c.renderOrder = 7; d.renderOrder = 3; for (const m of [c, d]) { m.visible = false; m.frustumCulled = false; scene.add(m) } return { c, d, h } })

  // sulur damar: sekumpulan kecil yang dipakai bergantian, dua untai yang saling melilit
  const ropes = Array.from({ length: 4 }, (_, i) => { const m = toon(scene, uniforms, [{ g: strand([-105, 9, 0], [105, 9, 0], 2.6, 9), glow: 1 }, { g: strand([-105, 2, 5], [105, 14, -4], 1.7, 8), glow: 1 }, ...[-46, -17, 21, 52].map((x, k): Part => ({ g: new THREE.ConeGeometry(1.5, 9 + ((k + i) % 3) * 4, 6).rotateX(Math.PI), glow: 1, at: [x, -5 - k % 2, 0] }))], 3); m.visible = false; return m })

  // desa nelayan yang terbungkus damar, dan tiga sosok kaca. Hanya untuk dilihat dari jauh: rumah, anak, dan sosok dari dekat ada di cutscene 2.3-tengah
  const town = new THREE.Group(); town.position.set(VILLAGE.x, DECK, VILLAGE.z); town.rotation.y = VILLAGE.yaw; scene.add(town); desa(town, uniforms); const walkers = [0, 1, 2].map(() => sosok(town, uniforms, true))
  // armada: naik dari dalam air di belakang desa
  const fleet = Array.from({ length: 34 }, (_, i) => { const row = Math.floor(i / 9), k = (i % 9) - 4, big = i % 11 === 4 ? 2 : 1, m = hull(34 * big + r() * 8), a = at(LONG - 130 + row * 110 + r() * 40, k * 112 + (row % 2) * 55 + r() * 30); return { m, x: a.x, z: a.z, y: 74 + row * 44 + r() * 30 + (big > 1 ? 60 : 0), at: 0.02 + r() * 0.42 + row * 0.07, wet: false } })
  const hunters = [0, 1, 2].map(i => hull(i ? 11 : 13)); let foam = 0

  return {
    village: town,
    step(e: Sneak | null, dt: number, time: number) {
      const p = e?.f.pos, fly = e?.phase === 'terbang' || e?.phase === 'ketahuan'
      sheet.visible = !!fly; if (e && p) { net.uJet.value.copy(p); net.uLimit.value = e.radar; net.uShow.value += (smooth(e.radar - 20, e.radar - 5, p.y) - net.uShow.value) * Math.min(1, dt * 8); if (net.uShow.value < 0.03) sheet.visible = false }
      const near = e ? e.beams.filter(b => (b.dir === 0 || b.dir === e.dir) && Math.abs(b.s - e.s) < 1300).sort((a, b) => Math.abs(a.s - e.s) - Math.abs(b.s - e.s)) : []
      lamps.forEach((l, i) => { const b = near[i]; l.c.visible = l.d.visible = l.h.visible = !!b; if (!b) return; l.c.position.set(b.pos.x, 0, b.pos.z); l.c.scale.set(b.r * e!.tune.lampu, TOP, b.r * e!.tune.lampu); l.d.position.set(b.pos.x, 0.8, b.pos.z); l.d.scale.set(b.r * e!.tune.lampu, 1, b.r * e!.tune.lampu); l.h.position.set(b.pos.x, TOP + 4 + Math.sin(time + b.ph) * 2, b.pos.z); l.h.rotation.y = at(b.s).yaw + b.ph })
      const lines = e ? e.ropes.filter(q => (q.dir === 0 || q.dir === e.dir) && Math.abs(q.s - e.s) < 1300) : []
      ropes.forEach((m, i) => { const q = lines[i]; m.visible = !!q; if (q) place(m, q.s, 0, q.y) })
      const show = !!e && (e.phase === 'laguna' || e.s > LONG - 3200); town.visible = show
      if (show) { const [a, b, c] = walkers; a.root.position.set(-70 + ((time * 1.3) % 60), 0.25, 5); a.root.rotation.y = -Math.PI / 2; pose(a, time, { jalan: 1 }); b.root.position.set(1, 0.25, 44 - ((time * 1.1) % 34)); pose(b, time + 2, { jalan: 1 }); c.root.position.set(19.6, 0.25, 1.4); c.root.rotation.y = 0.16; pose(c, time, { bungkuk: 0.8 }) } // yang ketiga merapikan damar
      const up = e && (e.phase === 'laguna' || e.s > LONG - 3200) ? e.armada : 0; foam -= dt
      for (const s of fleet) { const k = smooth(s.at, s.at + 0.5, up); s.m.visible = k > 0; if (!s.m.visible) { s.wet = false; continue } s.m.position.set(s.x, -46 + (s.y + 46) * k + Math.sin(time * 0.7 + s.x) * 2, s.z); s.m.rotation.y = SW; if (!s.wet && k > 0.18) { s.wet = true; if (k < 0.7) fx.water(s.x, s.z) } }
      hunters.forEach((m, i) => { const h = e?.hunters[i]; m.visible = !!h && e!.dir < 0 && fly; if (m.visible) { m.position.copy(h!.pos); m.rotation.set(0, h!.yaw, h!.bank) } })
    },
    /** kapal pengejar: ditampilkan juga di kaca spion */
    ships: hunters,
  }
}
