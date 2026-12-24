// Benda khas 2.2: pesawat angkut, uap kawah, kabut fajar, kapal pengejar, dan pecahannya.
import * as THREE from 'three'
import type { Fx } from '../../fx'
import type { Uniforms } from '../../glsl'
import { heightAt, rng } from '../../world'
import { makePuffs, type Puff } from '../clouds'
import { hullMat, seed } from '../m21/view'
import { soloOutline } from '../../jet'
import { POROS, USULAN, balingGeometry } from '../../pesawat/bentuk'
import { cat } from '../../pesawat/cat'
import { toon } from '../toon'
import type { Airlift, Foe } from './airlift'
import { CONE, CRATER, LANE, RIM } from './caldera'

/** pesawat angkut gemuk: bentuk dan catnya di pesawat/bentuk.ts dan cat.ts, baling-baling terpisah supaya berputar */
export function hauler(scene: THREE.Scene, uniforms: Uniforms, band: string) {
  const root = new THREE.Group(), wrap = { value: 0 }, mat = cat(uniforms, USULAN.angkutBadan, band, wrap), line = soloOutline(uniforms), K = 1.75, add = (to: THREE.Object3D, g: THREE.BufferGeometry) => { for (const m of [new THREE.Mesh(g, mat), new THREE.Mesh(g, line)]) { m.frustumCulled = false; m.renderOrder = 3; to.add(m) } }
  hull ??= USULAN.angkutBadan.geo(); blade ??= balingGeometry(); add(root, hull); root.scale.setScalar(K)
  const props = POROS.x.map((x, i) => { const g = new THREE.Group(); add(g, blade!); g.position.set(x, POROS.y, POROS.z); g.rotation.z = i; root.add(g); return g })
  root.rotation.order = 'YXZ'; scene.add(root); return { root, body: { wrap }, props }
}
let hull: THREE.BufferGeometry | undefined, blade: THREE.BufferGeometry | undefined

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
      planes.forEach((p, i) => { const h = a?.haulers[i]; p.root.visible = !!h && h.t < 90; if (!h) return; p.root.position.copy(h.pos); p.root.rotation.set(h.lost ? -0.02 : 0, h.yaw, h.roll); p.body.wrap.value = h.lost ? 1.2 : h.wrap; for (const q of p.props) { q.rotation.z += h.lost ? dt * 24 * Math.exp(-h.t * 1.6) : dt * 24 } })
      const st = a ? a.steam : { k: 0, soon: false }; power.value += (0.28 + 0.72 * st.k + (st.soon && !st.k ? 0.12 : 0) - power.value) * Math.min(1, dt * 3)
      const list = a?.foes ?? []; ships.forEach((m, i) => { const e = list[i]; m.visible = !!e && !(e.state === 'jatuh' && e.t > 0.25); if (e) { m.position.copy(e.pos); m.rotation.set(0, e.yaw, e.bank) } })
      if ((puff -= dt) < 0) { puff = 0.05; for (const e of list) if (e.harm && Math.random() < 0.3) fx.flare(e.pos) }
      shed = shed.filter(s => s.t < 7); shards.forEach((m, i) => { const s = shed[i]; m.visible = !!s; if (!s) return; s.t += dt; s.vel.y -= 38 * dt; s.pos.addScaledVector(s.vel, dt); const g = heightAt(s.pos.x, s.pos.z) + 1; if (s.pos.y < g) { s.pos.y = g; s.vel.set(0, 0, 0) } else m.rotation.set(time * 3 + i, time * 2, i); m.position.copy(s.pos) })
    },
    /** pecah seperti beling: toska, dan satu cahaya amber yang meredup */
    shatter(e: Foe) { for (let i = 0; i < 9; i++) shed.push({ pos: e.pos.clone(), vel: e.vel.clone().multiplyScalar(0.5).add(new THREE.Vector3((Math.random() - 0.5) * 70, Math.random() * 40, (Math.random() - 0.5) * 70)), t: 0 }); if (shed.length > 20) shed.splice(0, shed.length - 20) },
  }
}
