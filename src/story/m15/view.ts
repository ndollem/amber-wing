// Benda khas 1.5: gerbang ujian, lava, kepulan kawah, kolom abu, lorong udara panas, batu pijar, lapisan awan, dan hujan.
import * as THREE from 'three'
import type { Uniforms } from '../../glsl'
import type { Fx } from '../../fx'
import { heightAt, rng } from '../../world'
import { makeDeck, makePuffs, makeRain, type Puff } from '../clouds'
import { airfield, makeGate } from '../m11/view'
import { makeProps, type Box } from '../props'
import { BOLT, DECK, GATE_SIZE, PEAK, exam, type Exam, type Pillar } from './exam'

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

/** pagar tiang basal: batu bersegi sampai ke awan. Dua tiang di tepi celah berurat lava, jadi celahnya terbaca dari jauh di dalam abu */
function basalt(list: Pillar[]): Box[] {
  const r = rng(19)
  return list.flatMap(p => { const out: Box[] = [], top = DECK + 30
    for (let y = -8, k = 0; y < top; y += 62, k++) { const w = p.r * 1.75 * (1.12 - (y / top) * 0.3); out.push({ x: p.x + (r() - 0.5) * 5, y: y + 32, z: p.z + (r() - 0.5) * 5, w, h: 66, d: w * (0.8 + r() * 0.35), yaw: k * 0.5 + r(), taper: 0.93, color: k % 2 ? '#7d7599' : '#6d6488' }) }
    if (p.edge) for (let y = 6; y < top - 30; y += 24) for (let s = 0; s < 4; s++) { const a = s * 1.571 + y * 0.013; out.push({ x: p.x + Math.cos(a) * p.r * 0.93, y: y + 11, z: p.z + Math.sin(a) * p.r * 0.93, w: 5, h: 25, d: 5, yaw: -a, color: (y / 24 + s) % 3 ? '#ff7a2e' : '#ffc24a', lit: true }) }
    for (let k = 0; k < 8; k++) { const a = k * 0.785; out.push({ x: p.x + Math.cos(a) * p.r * 1.3, y: 0.8, z: p.z + Math.sin(a) * p.r * 1.3, w: 14, h: 1.2, d: 4, yaw: -a + 1.57, color: '#e4f3ec' }) }
    return out })
}
/** garis tanda tegak dan putus-putus, untuk tempat batu atau petir akan lewat */
const dashes = (tall: number, color: string, w: number, n = 9, up = 0): Box[] => Array.from({ length: n }, (_, i) => ({ x: 0, y: up + (i - (n - 1) / 2) * (tall / n), z: 0, w, h: (tall / n) * 0.5625, d: w, color, lit: true }))

/** tanda batu pijar: garisnya menyapu turun tiga kali dengan cepat, baru batunya terlihat turun dan garisnya menyala utuh. Hanya gambar: waktu dan tempat jatuhnya diatur exam.ts */
const DASH = 15, SWEEP = { times: 3, each: 0.45, tail: 6 }, SWEPT = SWEEP.times * SWEEP.each, VERTS = 36
function sweep(g: THREE.BufferGeometry, t: number) {
  if (t >= SWEPT) return g.setDrawRange(0, Infinity)
  const head = Math.floor(((t % SWEEP.each) / SWEEP.each) * (DASH + SWEEP.tail)), top = Math.min(DASH, DASH - head + SWEEP.tail - 1), low = Math.max(0, DASH - 1 - head) // ruas 0 paling bawah
  g.setDrawRange(low * VERTS, Math.max(0, top - low) * VERTS)
}

export function makeStorm(scene: THREE.Scene, uniforms: Uniforms, fx: Fx) {
  makeProps(scene, uniforms, [...airfield().map(b => (b.lit ? { ...b, w: 3.4, h: 3, d: 3.4 } : b)), ...lava()])
  const gates = exam.map((g, i) => makeGate(scene, uniforms, g, exam[i + 1], GATE_SIZE)), deck = makeDeck(scene, uniforms, DECK), rain = makeRain(scene, uniforms), fill = makePuffs(scene, uniforms, 620)
  const bombs = Array.from({ length: 8 }, () => { const m = makeProps(scene, uniforms, [{ x: 0, y: 0, z: 0, w: 2, h: 2, d: 2, yaw: 0.6, color: '#ffb03a', lit: true }, { x: 0.3, y: 0.3, z: -0.2, w: 1.7, h: 2.4, d: 1.5, yaw: 1.4, color: '#e8512f', lit: true }]); m.visible = false; return m })
  const marks = Array.from({ length: 6 }, () => makeProps(scene, uniforms, dashes(200, '#ffb03a', 1.9, DASH, 40))), wires = Array.from({ length: 4 }, () => makeProps(scene, uniforms, dashes(420, '#fff6d0', 1.6)))
  // sambaran: tiga ruas patah yang diputar acak
  const zig = rng(12), arcs = Array.from({ length: 4 }, () => { const l: Box[] = []; let x = 0, z = 0; for (let y = 455; y > 0; y -= 26) { const nx = (zig() - 0.5) * 34, nz = (zig() - 0.5) * 34; l.push({ x: (x + nx) / 2, y: y - 13, z: (z + nz) / 2, w: 7, h: 30, d: 7, color: '#fffbe6', lit: true }, { x: (x + nx) / 2, y: y - 13, z: (z + nz) / 2, w: Math.abs(nx - x) + 7, h: 6, d: Math.abs(nz - z) + 7, color: '#ffe9a8', lit: true }); x = nx; z = nz } return makeProps(scene, uniforms, l) })
  const pools = Array.from({ length: 8 }, () => makeProps(scene, uniforms, Array.from({ length: 6 }, (_, i) => ({ x: 0, y: 0.9 + i * 0.05, z: 0, w: 62, h: 0.8, d: 16, yaw: i * 0.524, color: i % 2 ? '#ff7a2e' : '#e8512f', lit: true }))))
  let built = -1, puff = 0, spit = 0, wall: THREE.Mesh | null = null
  const ashOf: { c: number; dx: number; dz: number; at: number }[] = []
  function weather(e: Exam) {
    ashOf.length = 0
    const r = rng(3), list: Puff[] = []
    for (let i = 0; i < 90; i++) { const a = r() * 6.283, d = r() * 95; list.push({ x: PEAK.x + Math.cos(a) * d, y: 500, z: PEAK.z + Math.sin(a) * d, s: 85 + r() * 75, ember: 0.5, rise: 34 + r() * 22, span: 640 }) } // kepulan kawah
    for (let i = 0; i < 80; i++) { const a = r() * 6.283, d = 1250 + r() * 420; list.push({ x: PEAK.x + Math.cos(a) * d, y: 24 + r() * 60, z: PEAK.z + Math.sin(a) * d, s: 55 + r() * 45 }) } // abu rendah di kaki gunung
    e.columns.forEach((c, n) => { for (let i = 0; i < 24; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * c.r * 0.7; ashOf.push({ c: n, dx: Math.cos(a) * d, dz: Math.sin(a) * d, at: list.length }); list.push({ x: c.x + Math.cos(a) * d, y: -10, z: c.z + Math.sin(a) * d, s: c.r * (0.36 + r() * 0.2), ember: 0.16, rise: 40 + r() * 20, span: 460 }) } })
    if (e.columns.length) { const h = e.lift, ux = -Math.sin(h.yaw), uz = -Math.cos(h.yaw); for (let i = 0; i < 130; i++) { const l = r() * h.long, w = (r() < 0.5 ? -1 : 1) * h.half * (0.9 + r() * 0.35); list.push({ x: h.x + ux * l + Math.cos(h.yaw) * w, y: 0, z: h.z + uz * l - Math.sin(h.yaw) * w, s: 24 + r() * 24, ember: 0.85, rise: 95 + r() * 60, span: 520 }) } } // dinding lorong udara panas
    fill(list)
  }
  const none = new THREE.Vector3()
  return {
    step(e: Exam | null, dt: number, wind: THREE.Vector3) {
      if (e && e.built !== built) { built = e.built; weather(e); if (wall) { scene.remove(wall); wall.geometry.dispose(); wall = null } if (e.pillars.length) wall = makeProps(scene, uniforms, basalt(e.pillars)) }
      const t = uniforms.uTime.value, blink = t % 0.24 < 0.15, under = !!e && e.f.pos.y < DECK + 60
      if (wall) wall.visible = under
      marks.forEach((m, i) => { const k = e?.rocks[i]; m.visible = !!k && !k.hit && k.eta > 0; if (k) { m.position.copy(k.at); sweep(m.geometry, k.t) } })
      wires.forEach((m, i) => { const b = e?.bolts[i]; m.visible = !!b && !b.done && blink; if (b) m.position.set(b.x, 235, b.z) }); arcs.forEach((m, i) => { const b = e?.bolts[i]; m.visible = !!b && b.done && b.t < BOLT.warn + 0.28; if (b) { m.position.set(b.x, 0, b.z); m.rotation.y = b.x } })
      pools.forEach((m, i) => { const g = e?.geysers[i], k = g ? e!.geyser(g) : 0; m.visible = under && !!g && k > 0; if (g) { m.position.set(g.x, 0, g.z); m.scale.set(k === 2 ? 1.35 : 0.9, 1, k === 2 ? 1.35 : 0.9) } })
      if (e && under && e.phase === 'tuntun' && (spit -= dt) < 0) { spit = 0.03; for (const g of e.geysers) { const k = e.geyser(g); if (k && Math.hypot(g.x - e.f.pos.x, g.z - e.f.pos.z) < 1500) fx.geyser(g.x, g.z, g.r, k - 1) } }
      if (e && under) fill.move(ashOf.map(o => [o.at, e.columns[o.c].x + o.dx, e.columns[o.c].z + o.dz]))
      gates.forEach((g, i) => { g.mesh.visible = !!e && i >= e.next && (e.phase === 'ujian' || e.phase === 'pilih' || e.phase === 'cari'); g.u.uState.value = e && i === e.next && e.phase !== 'cari' ? 1 : 0 })
      const wet = !e ? 0.9 : (1 - e.clear) * (e.phase === 'ujian' ? 0.25 : e.phase === 'pilih' ? 0.45 : e.way >= 4 ? 1 : 0.6); rain(wet, e ? wind : none)
      bombs.forEach((m, i) => { const k = e?.rocks[i]; m.visible = !!k && k.t >= SWEPT; if (k) { m.position.copy(k.pos); m.scale.setScalar(k.r); m.rotation.set(k.t * 3, k.t * 2, 0) } })
      if (e && (puff -= dt) < 0) { puff = 0.045; for (const k of e.rocks) if (k.t >= SWEPT) fx.burning(k.pos) }
    },
    deck,
  }
}
