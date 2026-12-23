// Benda khas 1.5: gerbang ujian, lava, kepulan kawah, kolom abu, lorong udara panas, batu pijar, lapisan awan, dan hujan.
import * as THREE from 'three'
import type { Uniforms } from '../../glsl'
import type { Fx } from '../../fx'
import { heightAt, rng } from '../../world'
import { makeDeck, makePuffs, makeRain, type Puff } from '../clouds'
import { airfield, makeGate } from '../m11/view'
import { makeProps, type Box } from '../props'
import { DECK, GATE_SIZE, PEAK, exam, type Exam } from './exam'

/** sungai lava: ruas-ruas menyala yang mengikuti lereng */
function lava(): Box[] {
  const r = rng(6), out: Box[] = []
  for (const a0 of [0.5, 2.3, 3.6, 5.1]) { let a = a0
    for (let d = 135; d < 720 + a0 * 40; d += 17) {
      a += (r() - 0.5) * 0.07; const x = PEAK.x + Math.cos(a) * d, z = PEAK.z + Math.sin(a) * d, w = 15 - d * 0.012
      out.push({ x, y: heightAt(x, z) + 1.5, z, w: 21, h: 7, d: w * (0.7 + r() * 0.5), yaw: -a, color: ['#ff7a2e', '#ffb03a', '#e8512f'][(r() * 3) | 0], lit: true })
    } }
  for (let k = 0; k < 26; k++) { const a = (k / 26) * 6.283, x = PEAK.x + Math.cos(a) * 96, z = PEAK.z + Math.sin(a) * 96; out.push({ x, y: heightAt(x, z) + 4, z, w: 24, h: 9, d: 14, yaw: -a + 1.57, color: k % 2 ? '#ffb03a' : '#ff7a2e', lit: true }) }
  return out
}

export function makeStorm(scene: THREE.Scene, uniforms: Uniforms, fx: Fx) {
  makeProps(scene, uniforms, [...airfield().map(b => (b.lit ? { ...b, w: 3.4, h: 3, d: 3.4 } : b)), ...lava()])
  const gates = exam.map((g, i) => makeGate(scene, uniforms, g, exam[i + 1], GATE_SIZE)), deck = makeDeck(scene, uniforms, DECK), rain = makeRain(scene, uniforms), fill = makePuffs(scene, uniforms, 620)
  const bombs = Array.from({ length: 8 }, () => { const m = makeProps(scene, uniforms, [{ x: 0, y: 0, z: 0, w: 2, h: 2, d: 2, yaw: 0.6, color: '#ffb03a', lit: true }, { x: 0.3, y: 0.3, z: -0.2, w: 1.7, h: 2.4, d: 1.5, yaw: 1.4, color: '#e8512f', lit: true }]); m.visible = false; return m })
  let built = -1, puff = 0
  function weather(e: Exam) {
    const r = rng(3), list: Puff[] = []
    for (let i = 0; i < 90; i++) { const a = r() * 6.283, d = r() * 95; list.push({ x: PEAK.x + Math.cos(a) * d, y: 500, z: PEAK.z + Math.sin(a) * d, s: 85 + r() * 75, ember: 0.5, rise: 34 + r() * 22, span: 640 }) } // kepulan kawah
    for (let i = 0; i < 80; i++) { const a = r() * 6.283, d = 1250 + r() * 420; list.push({ x: PEAK.x + Math.cos(a) * d, y: 24 + r() * 60, z: PEAK.z + Math.sin(a) * d, s: 55 + r() * 45 }) } // abu rendah di kaki gunung
    for (const c of e.columns) for (let i = 0; i < 24; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * c.r * 0.7; list.push({ x: c.x + Math.cos(a) * d, y: -10, z: c.z + Math.sin(a) * d, s: c.r * (0.36 + r() * 0.2), ember: 0.16, rise: 40 + r() * 20, span: 460 }) }
    if (e.columns.length) { const h = e.lift, ux = -Math.sin(h.yaw), uz = -Math.cos(h.yaw); for (let i = 0; i < 130; i++) { const l = r() * h.long, w = (r() < 0.5 ? -1 : 1) * h.half * (0.9 + r() * 0.35); list.push({ x: h.x + ux * l + Math.cos(h.yaw) * w, y: 0, z: h.z + uz * l - Math.sin(h.yaw) * w, s: 24 + r() * 24, ember: 0.85, rise: 95 + r() * 60, span: 520 }) } } // dinding lorong udara panas
    fill(list)
  }
  const none = new THREE.Vector3()
  return {
    step(e: Exam | null, dt: number, wind: THREE.Vector3) {
      if (e && e.built !== built) { built = e.built; weather(e) }
      gates.forEach((g, i) => { g.mesh.visible = !!e && i >= e.next && (e.phase === 'ujian' || e.phase === 'pilih' || e.phase === 'cari'); g.u.uState.value = e && i === e.next && e.phase !== 'cari' ? 1 : 0 })
      const wet = !e ? 0.9 : (1 - e.clear) * (e.phase === 'ujian' ? 0.25 : e.phase === 'pilih' ? 0.45 : e.way >= 4 ? 1 : 0.6); rain(wet, e ? wind : none)
      bombs.forEach((m, i) => { const k = e?.rocks[i]; m.visible = !!k; if (k) { m.position.copy(k.pos); m.scale.setScalar(k.r); m.rotation.set(k.t * 3, k.t * 2, 0) } })
      if (e && (puff -= dt) < 0) { puff = 0.045; for (const k of e.rocks) fx.burning(k.pos) }
    },
    deck,
  }
}
