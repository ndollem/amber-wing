// Benda khas misi 1.1: lapangan terbang akademi, delapan gerbang, tiang penanda selat, dan dua perahu nelayan di garis finis.
import * as THREE from 'three'
import { COMMON, FRAG, c, hot, type Uniforms } from '../../glsl'
import { HAZE, heightAt, rng } from '../../world'
import { bangunan } from '../../bangunan'
import { makeProps, type Box } from '../props'
import { GATE, RUNWAY as R, STRAIT, type Gate, type Line } from './course'

const CREAM = '#efe2c4', RED = '#d8452f', DARK = '#4c465e', TIN = '#9b93a6'

/** rapi = hanggar dan menaranya digambar terpisah (bangunan/gambar.ts) */
export function airfield(rapi = false): Box[] {
  const y = R.y, out: Box[] = [
    { x: R.x, y: y - 1.6, z: R.z, w: R.half * 2, h: 4, d: R.wide * 2, color: '#6a6478' },
    { x: R.x - 300, y: y - 1.8, z: R.z - 74, w: 460, h: 4, d: 62, color: '#776f80' }, { x: R.x - 480, y: y - 1.8, z: R.z - 36, w: 34, h: 4, d: 40, color: '#776f80' }, { x: R.x - 120, y: y - 1.8, z: R.z - 36, w: 34, h: 4, d: 40, color: '#776f80' },
  ]
  for (let x = -R.half + 70; x < R.half - 40; x += 42) out.push({ x: R.x + x, y: y + 0.45, z: R.z, w: 20, h: 0.3, d: 1.5, color: CREAM })
  for (const e of [-1, 1]) for (let k = -3; k <= 3; k++) out.push({ x: R.x + e * (R.half - 24), y: y + 0.45, z: R.z + k * 5.2, w: 24, h: 0.3, d: 2.4, color: CREAM })
  for (let x = -R.half; x <= R.half; x += 64) for (const s of [-1, 1]) out.push({ x: R.x + x, y: y + 1.2, z: R.z + s * (R.wide + 2), w: 1.3, h: 1.6, d: 1.3, color: '#ffd766', lit: true })
  if (!rapi) for (let i = 0; i < 4; i++) {
    const x = R.x - 470 + i * 88, z = R.z - 132
    out.push({ x, y: y + 9, z, w: 66, h: 19, d: 46, color: i === 3 ? '#a8795f' : '#b7aeb6' }, { x, y: y + 23, z, w: 72, h: 11, d: 50, taper: 0.34, color: i === 3 ? '#8a4b3f' : '#8d4a4d' }, { x, y: y + 7, z: z + 23.4, w: 46, h: 14, d: 1, color: '#37334c' })
  }
  // menara, tiang bendera, truk bensin
  const tx = R.x - 90, tz = R.z - 128
  if (!rapi) out.push({ x: tx, y: y + 20, z: tz, w: 15, h: 42, d: 15, color: CREAM }, { x: tx, y: y + 45, z: tz, w: 26, h: 10, d: 26, color: '#4f8a98' }, { x: tx, y: y + 52, z: tz, w: 29, h: 4, d: 29, color: RED }, { x: tx, y: y + 62, z: tz, w: 1.2, h: 18, d: 1.2, color: DARK })
  for (let i = 0; i < 3; i++) { const x = R.x - 30 + i * 20; out.push({ x, y: y + 13, z: R.z - 96, w: 0.9, h: 26, d: 0.9, color: TIN }, { x: x + 5.6, y: y + 23, z: R.z - 96, w: 10, h: 6, d: 0.6, color: i === 1 ? '#ffd766' : RED, wave: true }) }
  out.push({ x: R.x - 380, y: y + 3.4, z: R.z - 62, w: 13, h: 5, d: 5.4, color: '#c9a34a' }, { x: R.x - 370, y: y + 3, z: R.z - 62, w: 5, h: 4.4, d: 5, color: DARK })
  return out
}

function boats(L: Line): Box[] {
  const i = Math.round(L.finish / 10), yaw = L.yaw[i], rx = Math.cos(yaw), rz = -Math.sin(yaw), out: Box[] = []
  for (const s of [-1, 1]) {
    const x = L.x[i] + rx * 74 * s, z = L.z[i] + rz * 74 * s, at = (dx: number, dy: number, dz: number, w: number, h: number, d: number, color: string, more: Partial<Box> = {}): Box => ({ x: x + rx * dx - Math.sin(yaw) * -dz, y: dy, z: z + rz * dx + Math.cos(yaw) * dz, w, h, d, yaw, color, ...more })
    out.push(at(0, 2.4, 0, 12, 6, 34, s < 0 ? '#3f8fa3' : '#c9593f'), at(0, 5.8, 0, 13, 1.2, 36, CREAM), at(0, 10, 7, 8, 8, 10, CREAM), at(0, 14.6, 7, 10, 1.4, 12, RED), at(0, 21, -4, 1.1, 34, 1.1, DARK))
    for (let a = 0; a < 5; a++) for (let b = 0; b < 3; b++) out.push(at(-s * (2 + a * 3.4), 36 - b * 3.4, -4, 3.4, 3.4, 0.7, (a + b) % 2 ? '#2b2743' : '#fff2dc', { wave: a > 1 }))
    out.push(at(2, 8.4, -11, 1.8, 4.2, 1.8, '#c9a34a'), at(2, 11.4, -11, 3.6, 1, 3.6, '#e2b883'), at(3.4, 11.4, -11, 0.7, 4.4, 0.7, '#a97d6c')) // nelayan bercaping yang melambai
  }
  // tali pelampung di antara dua perahu
  for (let k = -9; k <= 9; k++) out.push({ x: L.x[i] + rx * k * 6.6, y: 0.9, z: L.z[i] + rz * k * 6.6, w: 2.6, h: 2.4, d: 2.6, color: k % 2 ? RED : '#fff2dc' })
  return out
}

function straitPoles(): Box[] {
  const out: Box[] = []
  for (const s of [-1, 1]) {
    const x = STRAIT.x + s * 47, z = STRAIT.from - 150
    for (let k = 0; k < 9; k++) out.push({ x, y: 4 + k * 9, z, w: 5, h: 9, d: 5, color: k % 2 ? '#fff2dc' : '#2f9aa8' })
    out.push({ x: x - s * 11, y: 78, z, w: 18, h: 11, d: 0.9, color: '#5fe3d0', wave: true }, { x, y: 88, z, w: 7, h: 6, d: 7, color: '#c9fff2', lit: true })
  }
  return out
}

/** perahu nelayan kecil yang tersebar di laut, supaya air punya ukuran */
function fishers(L: Line): Box[] {
  const r = rng(8), out: Box[] = []
  for (let k = 0; k < 60 && out.length < 90; k++) {
    const i = Math.floor(r() * L.n), x = L.x[i] + (r() - 0.5) * 900, z = L.z[i] + (r() - 0.5) * 900, yaw = r() * 6.28
    if (heightAt(x, z) > -12) continue
    out.push({ x, y: 1, z, w: 4.6, h: 3, d: 17, yaw, color: ['#c9593f', '#3f8fa3', '#d9a441'][k % 3] }, { x, y: 8, z, w: 0.7, h: 13, d: 0.7, yaw, color: DARK }, { x, y: 9, z, w: 9, h: 8, d: 0.6, yaw: yaw + 0.5, color: CREAM, taper: 0.2 })
  }
  return out
}

export function makeScenery(scene: THREE.Scene, uniforms: Uniforms, line: Line) {
  makeProps(scene, uniforms, [...airfield(bangunan()), ...boats(line), ...straitPoles(), ...fishers(line)])
  const gates = line.gates.map((g, i) => makeGate(scene, uniforms, g, line.gates[i + 1]))
  return {
    /** gerbang berikutnya menyala, sesudahnya redup, yang sudah lewat hilang */
    show(next: number) { gates.forEach((g, i) => { g.mesh.visible = i >= next && i < next + 3; g.u.uState.value = i === next ? 1 : 0 }) },
  }
}

/** rangka persegi bertiang, bukan cincin: cincin hanya milik misil Penjaga. Panah berjalan di palang = arah belokan berikutnya */
export function makeGate(scene: THREE.Scene, uniforms: Uniforms, g: Gate, after?: Gate, size: { half: number; high: number } = GATE) {
  const T = 6, w = size.half, top = g.y + size.high, low = g.y - size.high, base = Math.min(low, Math.max(0, heightAt(g.x, g.z)) - 20), pos: number[] = [], uv: number[] = []
  for (const [x0, x1, y0, y1, bar] of [[-w - T, -w, base, top + T * 2, 0], [w, w + T, base, top + T * 2, 0], [-w, w, top, top + T * 2, 1], [-w, w, low - T, low, 0]]) {
    const z = T / 2, V = [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], [x0, y0, -z], [x1, y0, -z], [x1, y1, -z], [x0, y1, -z]]
    for (const f of [[0, 1, 2, 3], [5, 4, 7, 6], [4, 0, 3, 7], [1, 5, 6, 2], [3, 2, 6, 7], [4, 5, 1, 0]]) for (const k of [0, 1, 2, 0, 2, 3]) { pos.push(...V[f[k]]); uv.push(V[f[k]][0], V[f[k]][1] - top, bar) }
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('aU', new THREE.Float32BufferAttribute(uv, 3))
  const turn = after ? Math.sin(Math.atan2(-(after.x - g.x), -(after.z - g.z)) - g.yaw) : 0
  const u = { ...uniforms, uState: { value: 0 }, uDir: { value: Math.abs(turn) < 0.12 ? 0 : -Math.sign(turn) } }
  const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: u,
    vertexShader: COMMON + /* glsl */ `in vec3 aU; out vec3 q, wp; void main(){ q = aU; wp = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }`,
    fragmentShader: COMMON + FRAG + /* glsl */ `
    uniform float uState, uDir; in vec3 q, wp; out vec4 o;
    void main(){
      bool next = uState > 0.5;
      vec3 dark = ${c('#2b2743')}, lit = next ? ${hot('#ffd766')} : ${c('#b98a4e')};
      vec3 col = fract((q.z > 0.5 ? q.x : q.y) / 24.0) < 0.5 ? lit : dark;
      if (q.z > 0.5) { col = lit; if (uDir != 0.0) col = fract((q.x * uDir + abs(q.y - ${T}.0)) / 16.0 - (next ? uTime * 1.6 : 0.0)) < 0.5 ? dark : lit; }
      o = vec4(next ? col : haze(col, wp, ${HAZE}.0), 1.0);
    }`,
  }))
  mesh.position.set(g.x, 0, g.z); mesh.rotation.y = g.yaw; scene.add(mesh)
  return { mesh, u }
}
