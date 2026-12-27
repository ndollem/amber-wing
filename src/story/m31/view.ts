// Benda khas 3.1: dua belas truk obat di jalan tebing, timbunan longsor salju, bendera doa, dan pohon merah.
import * as THREE from 'three'
import type { Fx } from '../../fx'
import { COMMON, FRAG, c, type Uniforms } from '../../glsl'
import { HAZE, heightAt, rng } from '../../world'
import { box, toon, type Part } from '../toon'
import { BOWL, CRACK, GAP, ROAD, SLIDES, at, half, type Heap, type Pass } from './pass'

const TRUCKS = 12, FIRST = SLIDES[0].s - 250
/** letak truk ke-i: berjalan pelan, lalu berhenti. Tiga di antaranya tepat di bawah longsor pertama */
const truckAt = (i: number, clock: number) => FIRST + i * 62 - 300 * Math.exp(-clock / 45)
export const buried = (i: number) => { const s = FIRST + i * 62; return s > SLIDES[0].s + 10 && s < SLIDES[0].s + SLIDES[0].long - 5 }

export function makePass(scene: THREE.Scene, uniforms: Uniforms, fx: Fx) {
  const r = rng(41), road = (s: number) => half(s) + ROAD.from + ROAD.wide * 0.5
  const put = (m: THREE.Object3D, s: number, lat: number, y: number) => { const p = at(s, lat); m.position.set(p.x, y, p.z); m.rotation.y = p.yaw }
  // truk: kabin jingga, bak bertenda dengan palang obat
  const body: Part[] = [{ g: box(5, 4.4, 4.6), color: '#e08a3a', at: [0, 3.6, -6.4] }, { g: box(4.6, 1.8, 0.4), color: '#3a4a6a', at: [0, 4.4, -8.8] }, { g: box(5.6, 5.6, 11.5), color: '#e9dcc4', at: [0, 4.4, 2] }, { g: box(5.8, 0.8, 18), color: '#4a3f52', at: [0, 1.4, -1] }]
  for (const x of [-2.95, 2.95]) body.push({ g: box(0.2, 3.4, 1.1), color: '#c93f3a', at: [x, 4.6, 2] }, { g: box(0.2, 1.1, 3.4), color: '#c93f3a', at: [x, 4.6, 2] })
  body.push({ g: box(1.1, 0.2, 3.4), color: '#c93f3a', at: [0, 7.3, 2] }, { g: box(3.4, 0.2, 1.1), color: '#c93f3a', at: [0, 7.3, 2] })
  for (const z of [-6, 1, 5.5]) for (const x of [-2.4, 2.4]) body.push({ g: new THREE.CylinderGeometry(1.3, 1.3, 1, 8).rotateZ(Math.PI / 2), color: '#2b2743', at: [x, 1.3, z] })
  const first = toon(scene, uniforms, body), trucks = [first, ...Array.from({ length: TRUCKS - 1 }, () => { const m = new THREE.Mesh(first.geometry, first.material); m.frustumCulled = false; m.renderOrder = first.renderOrder; scene.add(m); return m })]
  for (const t of trucks) t.scale.setScalar(1.25)

  // bendera doa di antara dua dinding, dan pohon merah berselimut salju di kaki tebing
  const FLAG = ['#4a7fc0', '#f3ead8', '#d04a3a', '#4f9a62', '#f0c040'], hung: Part[] = []
  for (const [s, y] of [[1500, 112], [2650, 104], [GAP - 60, 120], [GAP + 2150, 112]]) { const w = half(s) + 34; for (let k = 0; k <= 34; k++) { const t = k / 34, lat = (t - 0.5) * 2 * w, p = at(s, lat), drop = 34 * 4 * t * (1 - t); hung.push({ g: box(3.6, 3.4, 0.2), color: FLAG[k % 5], at: [p.x, y - drop, p.z], turn: [0.25 * Math.sin(k * 1.7), p.yaw, 0] }) } }
  const trees: Part[] = []; for (let k = 0; k < 150; k++) { const s = 900 + r() * (CRACK.s - 1300), side = r() < 0.6 ? -1 : 1, lat = side * (half(s) - 4 - r() * 14), p = at(s, lat), y = heightAt(p.x, p.z); if (Math.hypot(p.x - BOWL.x, p.z - BOWL.z) < BOWL.r - 30 || y > 40) continue; const q = 3.4 + r() * 3.2; trees.push({ g: new THREE.IcosahedronGeometry(q, 1).scale(1, 0.85, 1), color: r() < 0.3 ? '#a8323c' : '#c93f3a', at: [p.x, y + q * 0.7, p.z] }, { g: new THREE.IcosahedronGeometry(q * 0.8, 1).scale(1, 0.4, 1), color: '#f4ecea', at: [p.x, y + q * 1.35, p.z] }) }
  toon(scene, uniforms, [...hung, ...trees])

  // timbunan salju: kisi yang tumbuh dari dinding, bentuknya sama dengan yang ditabrak
  const D = [-1, 3, 8, 13, 20, 30, 45, 62, 80, 104], snow = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms, side: THREE.DoubleSide,
    vertexShader: COMMON + 'out vec3 wp; void main(){ wp = position; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }',
    fragmentShader: COMMON + FRAG + /* glsl */ `in vec3 wp; out vec4 o; void main(){ vec3 n = normalize(cross(dFdx(wp), dFdy(wp))); if (dot(n, uCam - wp) < 0.0) n = -n; float b = texture(uBrush, vec2(wp.x + wp.z, wp.y * 1.3) / 120.0).r;
      o = vec4(haze(ramp(${c('#6b6796')}, ${c('#a9a4ca')}, ${c('#ebe1e6')}, ${c('#fff7e8')}, clamp(dot(n, L), 0.0, 1.0) * 2.6 + n.y * 0.5 + (b - 0.5) * 1.1 + 0.45), wp, ${HAZE}.0), 1.0); }` })
  const piles = new Map<number, { mesh: THREE.Mesh; draw(h: Heap): void }>()
  const pile = (i: number, h: Heap) => {
    let p = piles.get(i); if (p) return p
    const n = h.rows, buf = new THREE.Float32BufferAttribute(new Float32Array(n * D.length * 3), 3).setUsage(THREE.DynamicDrawUsage), idx: number[] = [], g = new THREE.BufferGeometry()
    for (let k = 0; k < n - 1; k++) for (let j = 0; j < D.length - 1; j++) { const a = k * D.length + j; idx.push(a, a + 1, a + D.length, a + 1, a + D.length + 1, a + D.length) } g.setAttribute('position', buf); g.setIndex(idx)
    const mesh = new THREE.Mesh(g, snow); mesh.frustumCulled = false; mesh.renderOrder = 2; scene.add(mesh)
    p = { mesh, draw(h) { for (let k = 0; k < n; k++) for (let j = 0; j < D.length; j++) { const along = Math.min(h.long, (k * h.long) / (n - 1)), q = h.front(along) + D[j], w = at(h.s + along, q * h.side), top = h.height(along, q), low = heightAt(w.x, w.z) - 4; buf.setXYZ(k * D.length + j, w.x, top < -100 ? low : Math.max(top + (j > 1 ? Math.sin(k * 2.7 + j * 5.1) * 2.2 : 0), low), w.z) } buf.needsUpdate = true } }; piles.set(i, p); return p
  }
  let acc = 0, clock = 0
  return {
    reset() { clock = 0 },
    step(e: Pass | null, dt: number) {
      clock += dt; const over = e?.heaps[0]
      trucks.forEach((t, i) => { const s = truckAt(i, clock); put(t, s, road(s), ROAD.y + 0.5); t.visible = !(over && over.t > over.warn + 1 && buried(i)) })
      if (!e) { for (const p of piles.values()) p.mesh.visible = false; return }
      const tick = (acc += dt) > 1 / 30; if (tick) acc %= 1 / 30
      e.heaps.forEach((h, i) => {
        const on = h.t >= h.warn, p = on ? pile(i, h) : piles.get(i); if (p) p.mesh.visible = on; if (on && (h.moving || !p!.mesh.userData.done)) { p!.draw(h); p!.mesh.userData.done = !h.moving }
        if (!on && p) p.mesh.userData.done = false; if (!tick || !h.moving) return
        // serbuk: dari puncak dinding dulu, lalu di depan bibir salju yang meluncur
        for (let k = 0; k < 7; k++) { const along = Math.random() * h.long, early = h.t < h.warn, q = early ? half(h.s + along) + 60 + Math.random() * 40 : h.front(along) + Math.random() * 30, a = at(h.s + along, q * h.side), b = at(h.s + along, 0); fx.snow(a.x, early ? heightAt(a.x, a.z) + 4 : 10 + Math.random() * 90, a.z, (b.x - a.x) * 0.45, (b.z - a.z) * 0.45, early ? 13 : 20) }
      })
      // serpih salju di sekitar jet
      if (tick) { const p = e.f.pos, a = Math.random() * 6.28, d = 20 + Math.random() * 90; fx.snow(p.x + Math.cos(a) * d + e.f.vel.x * 0.9, p.y + Math.random() * 50 - 15, p.z + Math.sin(a) * d + e.f.vel.z * 0.9, -14, 6, 1.1) }
    },
  }
}
