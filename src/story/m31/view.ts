// Benda khas 3.1: dua belas truk obat di jalan tebing, timbunan longsor salju, bendera doa, pohon merah, badai puncak, es yang jatuh, dan jembatan salju.
import * as THREE from 'three'
import type { Fx } from '../../fx'
import { COMMON, FRAG, c, type Uniforms } from '../../glsl'
import { HAZE, heightAt, rng } from '../../world'
import { bentukDari, catBaru, type Cat } from '../../pesawat/fase3/alat'
import { TRUK } from '../../pesawat/fase3/benda31'
import { box, toon, type Part } from '../toon'
import { makePuffs, type Puff } from '../clouds'
import { BOWL, BRIDGE, CRACK, DROP, END, GAP, ICE, ROAD, SLIDES, STORM, at, half, type Heap, type Pass } from './pass'

/** sedikit lebih besar dari aslinya, supaya terbaca dari atas */
const BESAR = 1.9
const TRUCKS = 12, FIRST = SLIDES[0].s - 250
/** letak truk ke-i: berjalan pelan, lalu berhenti. Tiga di antaranya tepat di bawah longsor pertama */
const truckAt = (i: number, clock: number) => FIRST + i * 62 - 300 * Math.exp(-clock / 45)
export const buried = (i: number) => { const s = FIRST + i * 62; return s > SLIDES[0].s + 10 && s < SLIDES[0].s + SLIDES[0].long - 5 }

export function makePass(scene: THREE.Scene, uniforms: Uniforms, fx: Fx) {
  const r = rng(41), road = (s: number) => half(s) + ROAD.from + ROAD.wide * 0.5
  const put = (m: THREE.Object3D, s: number, lat: number, y: number) => { const p = at(s, lat); m.position.set(p.x, y, p.z); m.rotation.y = p.yaw }
  // dua belas truk obat dari satu bentuk, tanpa garis tepi karena selalu dilihat dari jauh
  const shape = bentukDari(TRUK).g, paint = catBaru(uniforms, TRUK.cat as Cat, true), trucks = Array.from({ length: TRUCKS }, () => { const m = new THREE.Mesh(shape, paint); m.renderOrder = 2; m.scale.setScalar(BESAR); scene.add(m); return m })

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
  // badai puncak: salju yang tertiup dari kedua bibir tebing, melintang di atas celah. Langitnya masih terlihat di sela-selanya
  const drift: Puff[] = []; for (let k = 0; k < 330; k++) { const s = 500 + r() * (END - 700), side = r() < 0.5 ? -1 : 1, tepi = r() < 0.62, lat = side * (tepi ? half(s) + 30 - r() * 46 : r() * half(s)), p = at(s, lat); if (Math.abs(s - CRACK.s) < 240) continue; drift.push({ x: p.x, y: STORM.y + 30 + r() * 46, z: p.z, s: (tepi ? 26 : 17) + r() * 17 }) }
  makePuffs(scene, uniforms, 330, true)(drift)
  // gigi es di bibir tebing, tempat bongkahannya lepas; dan bongkahan yang jatuh dengan bayangannya
  const ES = '#a9c9e6', gigi: Part[] = []; for (const q of ICE) if (Math.abs(q.s - BRIDGE.s) > 220) for (let k = -3; k <= 3; k++) { const p = at(q.s + k * 9, q.lat + (k % 2) * 7), h = 20 + ((k * 7) % 5) * 5; gigi.push({ g: new THREE.ConeGeometry(4.4, h, 5).rotateX(Math.PI), color: k % 2 ? '#e8f1fa' : ES, at: [p.x, DROP.from + 8 - h / 2, p.z] }) }
  // atap salju yang memegang gigi es itu, menjorok dari kedua dinding: gumpalan, bukan papan
  const SALJU = ['#d6d4fa', '#c2c2ee', '#ece4f4'], gumpal = (x: number, y: number, z: number, q: number, k: number): Part => ({ g: new THREE.IcosahedronGeometry(q, 1).scale(1.25, 0.62, 1.1), color: SALJU[k % 3], at: [x, y, z], turn: [0, k * 1.3, 0] })
  for (const [n, q] of ICE.entries()) if (Math.abs(q.s - BRIDGE.s) > 220) { const W = half(q.s) + 30; for (let k = -7; k <= 7; k++) for (const d of [-1, 1]) { const p = at(q.s + d * 13 + 5 * Math.sin(k * 2.3 + n), (k / 7) * W); gigi.push(gumpal(p.x, DROP.from + 13 + 3 * Math.sin(k * 1.9 + d), p.z, 13 + 2.5 * Math.sin(k * 3.1), k + 20 + d)) } }
  toon(scene, uniforms, gigi)
  // jembatan salju: lengkung tebal dengan rumbai es di bawahnya
  const jembatan = (() => { const W = half(BRIDGE.s) + 34, bagian: Part[] = [], p = at(BRIDGE.s, 0); for (let k = -8; k <= 8; k++) { const t = k / 8, y = BRIDGE.high - 13 - 9 * t * t; for (const d of [-1, 0, 1]) bagian.push(gumpal(t * W + 3 * d, y + 2 * Math.sin(k * 2.7 + d) + 3, d * 11, 10.5 + 4 * t * t + 1.5 * Math.sin(k * 1.7), k + 24 + d)); bagian.push({ g: new THREE.ConeGeometry(2.4, 9 + (k * k) % 7, 5).rotateX(Math.PI), color: ES, at: [t * W + 3, y - 14 - 6 * t * t, ((k * 13) % 9) - 4] }) } const m = toon(scene, uniforms, bagian); m.position.set(p.x, 0, p.z); m.rotation.y = p.yaw; return m })()
  void jembatan
  const batu = toon(scene, uniforms, [{ g: new THREE.IcosahedronGeometry(DROP.r, 1).scale(0.85, 1.35, 0.9), color: '#c4dcf0' }, { g: new THREE.IcosahedronGeometry(DROP.r * 0.6, 0).translate(5, 5, 2), color: '#f4f8fc' }, { g: new THREE.IcosahedronGeometry(DROP.r * 0.5, 0).translate(-5, -5, -2), color: ES }]); batu.visible = false; const bongkah = [batu, ...ICE.slice(1).map(() => { const m = new THREE.Mesh(batu.geometry, batu.material); m.frustumCulled = false; m.renderOrder = 2; scene.add(m); return m })]
  const teduh = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms, transparent: true, depthWrite: false, vertexShader: COMMON + 'out vec2 q; void main(){ q = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: COMMON + FRAG + `in vec2 q; out vec4 o; void main(){ float r = length(q); if (r > 1.0 || bayer() > 0.72) discard; o = vec4(${c('#3a3560')}, 1.0); }` }), bayang = ICE.map(() => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2), teduh); m.frustumCulled = false; m.renderOrder = 3; m.visible = false; scene.add(m); return m })
  let acc = 0, clock = 0; const pecah = new Set<number>()
  return {
    reset() { clock = 0; pecah.clear() },
    step(e: Pass | null, dt: number) {
      clock += dt; const over = e?.heaps[0]
      trucks.forEach((t, i) => { const s = truckAt(i, clock); put(t, s, road(s), ROAD.y + 0.5); t.visible = !(over && over.t > over.warn + 1 && buried(i)) })
      if (!e) { for (const p of piles.values()) p.mesh.visible = false; return }
      const tick = (acc += dt) > 1 / 30; if (tick) acc %= 1 / 30
      // es: serpih menetes dari retakannya dan bayangannya membesar di dasar celah, lalu bongkahannya jatuh dan pecah
      e.ices.forEach((b, i) => { const m = bongkah[i], q = at(b.s, b.lat), on = b.t >= 0 && b.t < DROP.lead + 1.2, y = b.y; if (b.t < 0) pecah.delete(i); m.visible = on && y > 8 && !b.hit; m.position.set(q.x, y, q.z); m.rotation.set(b.t * 1.1, i, b.t * 0.7); bayang[i].visible = on && y > 8; const g = Math.min(1, Math.max(0, b.t / DROP.lead)); bayang[i].position.set(q.x, Math.max(0, heightAt(q.x, q.z)) + 1.6, q.z); bayang[i].scale.setScalar(5 + 13 * g)
        if (on && tick && b.t < DROP.lead) fx.snow(q.x, y - 6 - Math.random() * 60, q.z, 0, 0, 5); if (on && (y <= 8 || b.hit) && !pecah.has(i)) { pecah.add(i); for (let k = 0; k < 16; k++) fx.snow(q.x, y + 4, q.z, (Math.random() - 0.5) * 60, (Math.random() - 0.5) * 60, 10) } })
      // di badai puncak: salju menyapu turun di sekeliling jet
      if (tick && e.storm > 0.1) for (let k = 0; k < 3; k++) { const p = e.f.pos; fx.snow(p.x + (Math.random() - 0.5) * 70 + e.f.vel.x * 0.7, p.y + 24 + Math.random() * 20, p.z + (Math.random() - 0.5) * 70 + e.f.vel.z * 0.7, 0, 0, 7) }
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
