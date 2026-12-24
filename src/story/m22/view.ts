// Benda khas 2.2: pesawat angkut, uap kawah, kabut fajar, kapal pengejar, dan pecahannya.
import * as THREE from 'three'
import type { Fx } from '../../fx'
import type { Uniforms } from '../../glsl'
import { heightAt, rng } from '../../world'
import { makePuffs, type Puff } from '../clouds'
import { hullMat, seed } from '../m21/view'
import { box, toon, type Part } from '../toon'
import type { Airlift, Foe } from './airlift'
import { CONE, CRATER, LANE, RIM } from './caldera'

/** pesawat angkut gemuk: sayap di atas badan, empat baling-baling. Panjangnya dua kali jet, seperti aslinya */
export function hauler(scene: THREE.Scene, uniforms: Uniforms, band: string) {
  const root = new THREE.Group(), hull = '#b9b59c', dark = '#7b8068', belly = '#c9c0a8', tube = (a: number, b: number, l: number) => new THREE.CylinderGeometry(a, b, l, 14).rotateX(Math.PI / 2), p: Part[] = [
    { g: tube(6.8, 6.8, 30), color: hull, at: [0, 0, -2] }, { g: new THREE.SphereGeometry(6.8, 14, 9).scale(1, 0.96, 1.15), color: hull, at: [0, 0, -17] }, { g: tube(2.2, 6.7, 20), color: hull, at: [0, 2.3, 22.6], turn: [0.17, 0, 0] },
    { g: box(10.4, 3.4, 27), color: belly, at: [0, -5, -2] }, { g: tube(6.9, 6.9, 2.4), color: band, at: [0, 0, 6] }, { g: box(7.4, 2, 4), color: '#2f3f68', at: [0, 4, -21.4], turn: [0.5, 0, 0] },
    { g: box(70, 1.3, 8), color: dark, at: [0, 7.2, -4] }, { g: box(26, 1.7, 9), color: hull, at: [0, 7.1, -4] }, { g: box(26, 0.9, 5), color: dark, at: [0, 6, 30] }, { g: box(1.1, 13, 7), color: hull, at: [0, 11.6, 30], turn: [-0.24, 0, 0] }, { g: box(1.3, 3.4, 5), color: band, at: [0, 16.6, 31.6] },
    { g: box(3, 3, 9), color: hull, at: [-7, -5, 0] }, { g: box(3, 3, 9), color: hull, at: [7, -5, 0] },
  ]
  for (let i = 0; i < 7; i++) for (const s of [-1, 1]) p.push({ g: box(0.4, 1.5, 1.5), color: '#ffd98a', glow: 2, at: [s * 6.75, 1.1, -11 + i * 3.4] })
  for (const x of [-22, -11.5, 11.5, 22]) p.push({ g: tube(1.7, 1.5, 9), color: dark, at: [x, 6.2, -8] }, { g: new THREE.ConeGeometry(1.1, 2.4, 8).rotateX(-Math.PI / 2), color: '#c9c0a8', at: [x, 6.2, -13.6] })
  const body = toon(root, uniforms, p, 3), props = [-22, -11.5, 11.5, 22].map((x, i) => { const m = toon(root, uniforms, [0, 1].map(k => ({ g: box(9.4, 0.7, 0.3), color: '#37364f', turn: [0, 0, (k * Math.PI) / 2] as [number, number, number] })), 3); m.position.set(x, 6.2, -13); m.rotation.z = i; return m })
  root.rotation.order = 'YXZ'; scene.add(root); return { root, body, props }
}

export function makeCaldera(scene: THREE.Scene, uniforms: Uniforms, fx: Fx) {
  const planes = ['#cf4a3a', '#e9a93b', '#3f93c9'].map(k => hauler(scene, uniforms, k)), r = rng(21), power = { value: 0.3 }
  // kabut tipis di lantai pasir, lebih tebal di tempat pesawat angkut keluar
  const mist: Puff[] = []; for (let i = 0; i < 90; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * RIM.r, x = RIM.x + Math.cos(a) * d, z = RIM.z + Math.sin(a) * d; if (Math.hypot(x - CONE.x, z - CONE.z) > 620 && Math.hypot(x - CRATER.x, z - CRATER.z) > 640) mist.push({ x, y: RIM.floor - 38, z, s: 110 + r() * 90 }) }
  for (let i = 0; i < 46; i++) mist.push({ x: LANE.x + (r() - 0.5) * 900, y: 90 + r() * 170, z: LANE.from - 150 + r() * 620, s: 60 + r() * 60 }); makePuffs(scene, uniforms, 300, true)(mist)
  // uap kawah: selalu ada asap tipis, dan kolom besar saat menyembur
  const plume: Puff[] = []; for (let i = 0; i < 130; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 135; plume.push({ x: CRATER.x + Math.cos(a) * d, y: CRATER.bowl + r() * 20, z: CRATER.z + Math.sin(a) * d, s: 62 + r() * 44, rise: 62 + r() * 40, span: 400 }) } makePuffs(scene, uniforms, 130, true, power)(plume)
  const geo = seed(), mat = hullMat(uniforms, false), ships = Array.from({ length: 14 }, () => { const m = new THREE.Mesh(geo, mat); m.scale.setScalar(12); m.renderOrder = 6; m.rotation.order = 'YXZ'; m.visible = false; m.frustumCulled = false; scene.add(m); return m })
  let puff = 0, shed: { pos: THREE.Vector3; vel: THREE.Vector3; t: number }[] = []
  const shards = Array.from({ length: 20 }, (_, i) => { const m = toon(scene, uniforms, [{ g: new THREE.TetrahedronGeometry(2.4 + (i % 4)), color: i % 5 ? '#327d8f' : '#9fd0cb' }], 3); m.visible = false; return m })
  return {
    /** sudut kapal pengejar ke layar: dipakai kaca spion */
    ships,
    step(a: Airlift | null, dt: number, time: number) {
      planes.forEach((p, i) => { const h = a?.haulers[i]; p.root.visible = !!h && h.t < 90; if (!h) return; p.root.position.copy(h.pos); p.root.rotation.set(h.lost ? -0.02 : 0, h.yaw, h.roll); p.body.wrap.value = h.lost ? 1.2 : h.wrap; for (const q of p.props) { q.rotation.z += h.lost ? dt * 24 * Math.exp(-h.t * 1.6) : dt * 24; q.wrap.value = h.lost ? 1.2 : 0 } })
      const st = a ? a.steam : { k: 0, soon: false }; power.value += (0.28 + 0.72 * st.k + (st.soon && !st.k ? 0.12 : 0) - power.value) * Math.min(1, dt * 3)
      const list = a?.foes ?? []; ships.forEach((m, i) => { const e = list[i]; m.visible = !!e && !(e.state === 'jatuh' && e.t > 0.25); if (e) { m.position.copy(e.pos); m.rotation.set(0, e.yaw, e.bank) } })
      if ((puff -= dt) < 0) { puff = 0.05; for (const e of list) if (e.harm && Math.random() < 0.3) fx.flare(e.pos) }
      shed = shed.filter(s => s.t < 7); shards.forEach((m, i) => { const s = shed[i]; m.visible = !!s; if (!s) return; s.t += dt; s.vel.y -= 38 * dt; s.pos.addScaledVector(s.vel, dt); const g = heightAt(s.pos.x, s.pos.z) + 1; if (s.pos.y < g) { s.pos.y = g; s.vel.set(0, 0, 0) } else m.rotation.set(time * 3 + i, time * 2, i); m.position.copy(s.pos) })
    },
    /** pecah seperti beling: toska, dan satu cahaya amber yang meredup */
    shatter(e: Foe) { for (let i = 0; i < 9; i++) shed.push({ pos: e.pos.clone(), vel: e.vel.clone().multiplyScalar(0.5).add(new THREE.Vector3((Math.random() - 0.5) * 70, Math.random() * 40, (Math.random() - 0.5) * 70)), t: 0 }); if (shed.length > 20) shed.splice(0, shed.length - 20) },
  }
}
