// Benda khas 4.2: lautan awan, air terjun, tiga pos pengintai, jet skuadron kedua yang membeku, dan Cermin. Bentuknya dari pesawat/fase4.
import { searah } from '../searah'
import * as THREE from 'three'
import type { Fx } from '../../fx'
import type { Uniforms } from '../../glsl'
import { rakit, type U } from '../../pesawat/fase3/alat'
import { JET_BEKU, JET_KEDUA, POS_TEPUI } from '../../pesawat/fase4/amazon'
import { CERMIN } from '../../pesawat/fase4/cermin'
import { heightAt, rng } from '../../world'
import { makeDeck, makePuffs, type Puff } from '../clouds'
import { inMirror } from '../mirror'
import { putarRoll, type Musuh } from '../tempur'
import { makeTerjun } from '../terjun'
import type { Sergap } from './sergap'
import { AWAN, CELAH, POS, TERJUN, TIRAI } from './tepui'

type Angka<K extends string> = Record<K, { value: number }>
/** Kapal Cermin, dipakai 4.2 dan 4.3 */
export function makeCermin(scene: THREE.Scene, uniforms: Uniforms, besar = 1.55) {
  const g = rakit(uniforms as unknown as U, CERMIN), u = g.userData.gerak as Angka<'uLentur' | 'uTangan' | 'uNyala'>; g.scale.setScalar(besar); g.rotation.order = 'YXZ'; g.visible = false; inMirror(g); scene.add(g)
  return { group: g, u, pose(e: Musuh | null, dt: number) { g.visible = !!e; if (!e) return; g.position.copy(e.pos); g.rotation.set(e.pitch, e.yaw, e.bank + putarRoll(e.spin)); searah(g, dt); const k = 1 - Math.exp(-4 * dt); u.uLentur.value += (Math.max(-1, Math.min(1, e.bank * 0.5 + (e.spin ? 0.8 : 0))) - u.uLentur.value) * k; u.uNyala.value += ((e.spin ? 1 : 0.4) - u.uNyala.value) * k } }
}
export function makeTepui(scene: THREE.Scene, uniforms: Uniforms, fx: Fx) {
  const r = rng(42), awan = makeDeck(scene, uniforms, AWAN - 10); makeTerjun(scene, uniforms, [...TERJUN, TIRAI], AWAN - 40)
  const kabut: Puff[] = []; for (const t of [...TERJUN, TIRAI]) for (let i = 0; i < Math.min(9, 3 + t.w / 22); i++) { const b = (r() - 0.5) * t.w * 1.3; kabut.push({ x: t.x + b * Math.cos(t.yaw) + (20 + 45 * r()) * Math.sin(t.yaw), y: AWAN - 25, z: t.z - b * Math.sin(t.yaw) + (20 + 45 * r()) * Math.cos(t.yaw), s: 26 + 26 * r(), rise: 12 + 12 * r(), span: 90 + 80 * r() }) } makePuffs(scene, uniforms, kabut.length, true)(kabut)
  const pos = POS.map((p, i) => { const g = rakit(uniforms as unknown as U, POS_TEPUI), u = g.userData.gerak as Angka<'uBuka'>; g.scale.setScalar(2.4); g.position.set(p.x, heightAt(p.x, p.z) - 1, p.z); g.rotation.y = i * 1.3; scene.add(g); return { g, u } })
  const muda = JET_KEDUA.map(d => { const g = rakit(uniforms as unknown as U, d); g.scale.setScalar(1.5); g.rotation.order = 'YXZ'; scene.add(g); return g }), beku = muda.map(() => { const g = rakit(uniforms as unknown as U, JET_BEKU); g.scale.setScalar(1.5); g.rotation.order = 'YXZ'; g.visible = false; scene.add(g); return g })
  const v = new THREE.Vector3(); let jejak = 0
  return {
    muda, celah: CELAH,
    awan,
    step(g: Sergap, dt: number) {
      pos.forEach((p, i) => { const s = g.pos[i]; p.u.uBuka.value = s.buka; p.g.visible = !(s.hancur && s.buka > 0.25) && s.m.pos.distanceTo(g.f.pos) < 3000 })
      g.kedua.forEach((k, i) => { const es = k.beku >= 0, m = es ? beku[i] : muda[i]; const dekat = k.pos.distanceTo(g.f.pos) < 2600; muda[i].visible = !es && dekat; beku[i].visible = es && dekat; m.position.copy(k.pos); m.rotation.set(0, k.yaw, k.bank); if (!es) searah(m, dt, true); if (es && k.beku < 0.6) fx.flare(v.copy(k.pos).add({ x: (r() - 0.5) * 20, y: (r() - 0.5) * 10, z: (r() - 0.5) * 20 } as THREE.Vector3)) })
      if (g.phase !== 'pos' && g.phase !== 'jebakan' && (jejak -= dt) < 0) jejak = 0.1
    },
  }
}
