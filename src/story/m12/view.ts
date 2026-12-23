// Benda khas 1.2: sasaran yang bisa roboh, gudang tua beratap bolong, tribun kecil, bangkai truk, dan burung camar.
import * as THREE from 'three'
import type { Uniforms } from '../../glsl'
import { heightAt, rng } from '../../world'
import { airfield } from '../m11/view'
import { makeProps, type Box } from '../props'
import { BEACH, SHED, type Target } from './range'

const RED = '#d8452f', WHITE = '#fff2dc', DARK = '#4c465e', RUST = '#a2573a', WOOD = '#8d6a58'

function tower(): Box[] {
  const out: Box[] = []
  for (const x of [-4, 4]) for (const z of [-4, 4]) for (let k = 0; k < 4; k++) out.push({ x, y: 2.6 + k * 5.2, z, w: 1.5, h: 5.2, d: 1.5, color: k % 2 ? WHITE : RED })
  out.push({ x: 0, y: 21, z: 0, w: 13, h: 1.6, d: 13, color: WOOD }, { x: 0, y: 25, z: 0, w: 10, h: 6.5, d: 10, color: WHITE }, { x: 0, y: 31, z: 0, w: 14, h: 5.5, d: 14, taper: 0.1, color: RED }, { x: 0, y: 25, z: 5.2, w: 5, h: 3, d: 0.5, color: DARK })
  return out
}
function truck(): Box[] {
  return [{ x: -2, y: 5, z: 0, w: 19, h: 6.5, d: 9, color: RUST }, { x: 11, y: 5.5, z: 0, w: 7, h: 8, d: 8.6, color: '#6f7f8c' }, { x: 11.6, y: 7.5, z: 0, w: 6.4, h: 2.4, d: 9, color: '#37334c' }, { x: -8, y: 1.7, z: 4, w: 4, h: 3.6, d: 1.6, color: '#2b2743' }, { x: 9, y: 1.7, z: 4, w: 4, h: 3.6, d: 1.6, color: '#2b2743' }, { x: -8, y: 1.7, z: -4, w: 4, h: 3.6, d: 1.6, color: '#2b2743' }, { x: -2, y: 8.8, z: 0, w: 13, h: 1, d: 6, color: RED }, { x: -2, y: 8.9, z: 0, w: 5, h: 1.2, d: 6.4, color: WHITE }]
}
/** lingkaran sasaran di pasir, terlihat dari kamera atas */
function ringOf(o: Target): Box[] {
  return Array.from({ length: 20 }, (_, k) => { const a = (k / 20) * Math.PI * 2, x = o.x + Math.cos(a) * 21, z = o.z + Math.sin(a) * 21; return { x, y: heightAt(x, z) + 0.6, z, w: 5, h: 0.8, d: 2, yaw: -a + Math.PI / 2, color: k % 2 ? WHITE : RED } })
}
function shed(): Box[] {
  const out: Box[] = [{ x: 0, y: 6, z: 0, w: 32, h: 12, d: 21, color: '#8f7c78' }, { x: 0, y: 5, z: 10.8, w: 11, h: 10, d: 0.6, color: '#37334c' }, { x: 0, y: 12.6, z: 0, w: 14, h: 1, d: 13, color: '#201c33' }]
  // atap seng dengan lubang di tengah
  for (const [x, z, w, d] of [[-11.5, 0, 11, 23], [11.5, 0, 11, 23], [0, -9, 12, 5], [0, 9, 12, 5]]) out.push({ x, y: 13.6, z, w, h: 2.2, d, color: x < 0 ? '#b0644a' : '#9b5646' })
  for (let k = 0; k < 6; k++) out.push({ x: 21 + (k % 2) * 4, y: 2.4 + (k > 3 ? 4 : 0), z: -7 + Math.floor((k % 4) / 2) * 5, w: 3.4, h: 4.4, d: 3.4, color: k % 3 ? '#c9593f' : '#c9a34a' })
  return out
}
function shore(): Box[] {
  const out: Box[] = [], r = rng(12), z = BEACH.north + 22
  // tribun: Mayor Wulan dengan papan catatan, Gilang dan Togar menonton
  const tx = 9640, y = heightAt(tx, z)
  for (let k = 0; k < 3; k++) out.push({ x: tx, y: y + 2 + k * 2.4, z: z - k * 4, w: 44, h: 4 + k * 4.8, d: 4, color: k % 2 ? '#b7aeb6' : '#9b93a6' })
  out.push({ x: tx, y: y + 21, z: z - 5, w: 48, h: 1.2, d: 17, color: RED }); for (const s of [-1, 1]) for (const d of [-12, 3]) out.push({ x: tx + s * 22, y: y + 10, z: z + d, w: 1, h: 21, d: 1, color: DARK })
  for (const [dx, h, c] of [[-9, 6, '#ffd04a'], [-4, 7.6, '#5fb4d8'], [14, 6.6, '#d9a7e8']] as const) out.push({ x: tx + dx, y: y + 10 + h / 2, z: z - 6, w: 2.6, h, d: 2, color: c }, { x: tx + dx, y: y + 11 + h, z: z - 6, w: 2, h: 2, d: 2, color: '#a97d6c' })
  // rongsokan dan patok di sepanjang pantai
  for (let k = 0; k < 26; k++) {
    const x = BEACH.from + 200 + r() * (BEACH.to - BEACH.from - 400), zz = BEACH.north + 20 + r() * (BEACH.shore - BEACH.north - 50)
    if (Math.hypot(x - SHED.x, zz - SHED.z) < 130 || Math.abs(x - tx) < 60) continue
    const h = heightAt(x, zz); out.push(k % 3 ? { x, y: h + 2, z: zz, w: 5 + r() * 5, h: 4, d: 4, yaw: r() * 6, color: k % 2 ? '#7a6d78' : WOOD } : { x, y: h + 4, z: zz, w: 1.4, h: 9, d: 1.4, color: WHITE })
  }
  return out
}

export function makeRange(scene: THREE.Scene, uniforms: Uniforms, targets: Target[]) {
  makeProps(scene, uniforms, [...airfield(), ...shore(), ...targets.flatMap(ringOf)])
  const at = (m: THREE.Mesh, x: number, z: number) => { m.position.set(x, heightAt(x, z), z); m.rotation.order = 'YXZ'; return m }
  const models = targets.map((o, i) => at(makeProps(scene, uniforms, o.kind === 'menara' ? tower() : truck()), o.x, o.z)), store = at(makeProps(scene, uniforms, shed()), SHED.x, SHED.z)
  const scorch = [...targets, SHED].map((o, i) => { const m = at(makeProps(scene, uniforms, Array.from({ length: 7 }, (_, k) => ({ x: Math.sin(k * 2.4) * (i === 5 ? 17 : 8), y: 0.7, z: Math.cos(k * 2.4) * (i === 5 ? 14 : 8), w: 7 + (k % 3) * 3, h: 1.6, d: 6, yaw: k, color: k % 2 ? '#4a3f55' : '#382f45' }))), o.x, o.z); m.visible = false; return m })

  // camar: hinggap di sekitar gudang, lalu berhamburan saat meledak
  const COUNT = 16, r = rng(4), birds = Array.from({ length: COUNT }, () => ({ x: SHED.x - 60 + r() * 120, z: SHED.z + 20 + r() * 70, a: r() * 6.28, v: 24 + r() * 26, up: 9 + r() * 13, k: r() * 9 })), pos = new THREE.BufferAttribute(new Float32Array(COUNT * 18), 3), g = new THREE.BufferGeometry()
  g.setAttribute('position', pos); const flock = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xfff6e8, side: THREE.DoubleSide, toneMapped: false })); flock.frustumCulled = false; scene.add(flock)
  return {
    /** panggil tiap langkah; fled = detik sejak gudang meledak, -1 = belum */
    step(list: Target[], shedUp: boolean, fled: number, time: number) {
      list.forEach((o, i) => { const m = models[i], k = Math.min(1, o.t / 0.7); m.visible = o.up || o.t < 0.9; m.rotation.z = o.up ? 0 : k * k * (o.kind === 'menara' ? 1.45 : 0.35); scorch[i].visible = !o.up && o.t > 0.5 })
      store.visible = shedUp; scorch[5].visible = !shedUp
      flock.visible = fled < 14
      birds.forEach((b, i) => {
        const s = fled < 0 ? 0 : fled, x = b.x + Math.cos(b.a) * b.v * s, z = b.z + Math.sin(b.a) * b.v * s, y = Math.max(0, heightAt(b.x, b.z)) + 2 + b.up * s, w = fled < 0 ? 0.6 : Math.sin(time * 13 + b.k) * 2.4, c = Math.cos(b.a) * 1.3, n = Math.sin(b.a) * 1.3, sx = -Math.sin(b.a) * 4, sz = Math.cos(b.a) * 4
        pos.array.set([x + c, y, z + n, x - c, y, z - n, x + sx, y + w, z + sz, x + c, y, z + n, x - c, y, z - n, x - sx, y + w, z - sz], i * 18)
      }); pos.needsUpdate = true
    },
  }
}
