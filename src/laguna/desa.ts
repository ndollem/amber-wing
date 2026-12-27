// Desa nelayan terbungkus damar, khusus untuk dilihat dari jauh di laguna 2.3. Dari dekat, rumah dan anaknya hanya tampil di cutscene.
// Dua kali gambar: bangunan, lalu damar beningnya. Letaknya sama dengan di game. Lantai di y = 0, air di y = -9.
import * as THREE from 'three'
import { COMMON, FRAG, HOT_AMBER, type Uniforms } from '../glsl'
import { HAZE } from '../world'
import { strand, toon, type Part } from '../story/toon'
import { acak } from './loft'

export const AIR = -9
/** x, z, putaran; sama dengan view.ts misi 2.3 */
export const RUMAH: [number, number, number][] = [[-58, -34, 0.1], [-20, -44, -0.1], [22, -40, 0.15], [62, -30, -0.2], [-66, 14, 1.5], [68, 16, 1.6], [-30, 48, 3.2], [20, 52, 3.05], [-96, -14, 1.4], [98, -4, 1.7]]
/** pusat x, z, panjang, lebar */
const TITIAN: [number, number, number, number][] = [[0, 4, 176, 9], [0, -18, 9, 35], [0, 27, 9, 38], [-62, -10, 8, 20], [64, -8, 8, 16]]
const DINDING = ['#b5814f', '#a5713f', '#c08f5a'], ATAP = ['#8a5a34', '#9c6a3e', '#a8604a'], TIANG = '#7a5136', KAIN = ['#d0503c', '#5a93ac', '#f0dcb4', '#e0a03a']

type T3 = [number, number, number]
function rakit() {
  const bagian: Part[] = [], m = new THREE.Matrix4(); const muka = (titik: T3[], color: string) => { const g = new THREE.BufferGeometry(), p: number[] = []; for (let i = 1; i < titik.length - 1; i++) p.push(...titik[0], ...titik[i], ...titik[i + 1]); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); g.applyMatrix4(m); bagian.push({ g, color }) }
  return { bagian, letak(x: number, y: number, z: number, a = 0) { m.makeRotationY(a).setPosition(x, y, z) }, muka,
    kotak(x: number, y: number, z: number, w: number, h: number, d: number, color: string) { bagian.push({ g: new THREE.BoxGeometry(w, h, d).toNonIndexed().translate(x, y, z).applyMatrix4(m), color }) },
    tiang(x: number, z: number, atas: number, miring = 0) { bagian.push({ g: new THREE.CylinderGeometry(0.6, 0.75, atas - AIR + 2, 4, 1, true).toNonIndexed().translate(0, (atas + AIR - 2) / 2, 0).rotateZ(miring).translate(x, 0, z).applyMatrix4(m), color: TIANG }) } }
}
function rumah(k: ReturnType<typeof rakit>, i: number) {
  const w = 19 + (i % 3) * 1.6, d = 14, h = 8.4 + (i % 2) * 1.2, L = w / 2 + 2.2, D = d / 2 + 3, p = h + 7.4, dx = i % 2 ? 4 : -3
  for (const x of [-w / 2 + 1, w / 2 - 1]) for (const z of [-d / 2, d / 2 + 2]) k.tiang(x, z, 0, (x > 0 ? 0.05 : -0.05))
  k.kotak(0, -0.1, 1, w + 3, 0.9, d + 5, '#a8784a'); k.kotak(0, h / 2, 0, w, h, d, DINDING[i % 3])
  // atap pelana: bubungan melengkung naik di ujung, tepinya lebih rendah dari dinding
  for (const s of [-1, 1]) for (const u of [-1, 1]) { const b0: T3 = [0, p, 0], b1: T3 = [u * (L + 1.2), p + 2.2, 0], e1: T3 = [u * L, h - 0.6, s * D], e0: T3 = [0, h - 1.1, s * D], c0: T3 = [0, h + 2.4, s * D * 0.52], c1: T3 = [u * (L + 0.4), h + 3.3, s * D * 0.52]; k.muka([b0, b1, c1, c0], ATAP[i % 3]); k.muka([c0, c1, e1, e0], ATAP[(i + 1) % 3]) }
  for (const s of [-1, 1]) k.muka([[s * (w / 2), h - 0.2, -d / 2], [s * (w / 2), h - 0.2, d / 2], [s * (w / 2), p - 0.4, 0]], DINDING[(i + 1) % 3])
  // pintu dan jendela cukup bidang warna: dari jauh hanya beberapa piksel
  const z = d / 2 + 0.08; k.muka([[dx - 1.8, 0.4, z], [dx + 1.8, 0.4, z], [dx + 1.8, 7, z], [dx - 1.8, 7, z]], '#4a2e30'); for (const s of [-1, 1]) for (const x of [-dx * 1.4]) k.muka([[x - 1.7, 3.4, s * z], [x + 1.7, 3.4, s * z], [x + 1.7, 6.4, s * z], [x - 1.7, 6.4, s * z]], s > 0 ? '#4a2e30' : '#5a3834')
}
/** damar bening tanpa kilau putih: dari jauh terbaca sebagai lapisan madu dengan tepi terang */
const madu = (u: Uniforms) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: u, transparent: true, depthWrite: false,
  vertexShader: COMMON + /* glsl */ `out vec3 n, wp, op; void main(){ op = position; n = mat3(modelMatrix) * normal; wp = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }`,
  fragmentShader: COMMON + FRAG + HOT_AMBER + /* glsl */ `in vec3 n, wp, op; out vec4 o; void main(){
    vec3 N = normalize(n), E = normalize(uCam - wp); float f = 1.0 - abs(dot(N, E)), bawah = smoothstep(-2.0, -8.0, op.y);
    o = vec4(haze(amber(0.95 + f * 1.1 + max(0.0, dot(N, L)) * 0.9 + 0.12 * sin(uTime * 1.1 + op.x * 0.05)), wp, ${HAZE}.0), f + bawah * 0.35 > 0.72 ? 0.95 : f + bawah * 0.35 > 0.45 ? 0.62 : 0.36); }` })
function selimut(w: number, h: number, d: number, benih: number, tetes: number) {
  const g = new THREE.SphereGeometry(1, 14, 8), P = g.getAttribute('position'), pow = (v: number, e: number) => Math.sign(v) * Math.abs(v) ** e
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = Math.atan2(z, x), q = 1 + 0.06 * Math.sin(a * 3 + benih), t = 0.5 + 0.5 * Math.sin(a * 5 + benih); P.setXYZ(i, pow(x, 0.62) * w * q, y > 0 ? y ** 0.8 * h : -h * 0.75 * Math.min(1, -y * 1.7) - tetes * t * Math.max(0, -y), pow(z, 0.62) * d * q * (y > 0 ? 1 - 0.4 * y : 1)) }
  g.computeVertexNormals(); return g.toNonIndexed()
}
export function desa(ke: THREE.Object3D, uniforms: Uniforms) {
  const root = new THREE.Group(), k = rakit(), r = acak(29), pos: number[] = [], nrm: number[] = [], damar = (g: THREE.BufferGeometry, x: number, y: number, z: number, a = 0) => { g.applyMatrix4(new THREE.Matrix4().makeRotationY(a).setPosition(x, y, z)); pos.push(...(g.getAttribute('position').array as Float32Array)); nrm.push(...(g.getAttribute('normal').array as Float32Array)) }; ke.add(root)
  RUMAH.forEach(([x, z, a], i) => { k.letak(x, 0, z, a); rumah(k, i); damar(selimut(14, 13, 12.4, i * 1.7, 7), x, 6, z, a) })
  k.letak(0, 0, 0); for (const [x, z, w, d] of TITIAN) { k.kotak(x, -0.1, z, w, 0.8, d, '#b98a58'); const n = Math.ceil(Math.max(w, d) / 20); for (let i = 0; i <= n; i++) { const t = (i / n - 0.5) * 0.96; k.tiang(x + (w > d ? t * w : 0), z + (w > d ? (i % 2 ? 3 : -3) : t * d), i % 3 ? 0.6 : 3.4, (r() - 0.5) * 0.08) } }
  // jemuran dan perahu: setitik warna yang memberi tanda ada kehidupan
  for (const [x, z, n] of [[-46, 1, 6], [48, 7, 5]]) for (let i = 0; i < n; i++) k.kotak(x + i * 3.4, 5.6 - (i % 2) * 0.4, z, 2.4, 3 + (i % 3) * 0.6, 0.2, KAIN[i % 4])
  for (const [x, z, a, w] of [[-33, 17, 0.25, '#d06a44'], [38, 24, -0.2, '#4a8aa0'], [-9, 62, 1.45, '#e8bc50'], [84, -16, 0.5, '#7fa070']] as [number, number, number, string][]) { k.letak(x, AIR + 0.6, z, a); for (const s of [-1, 1]) { k.muka([[0, -1, -9], [0, -1, 9], [s * 2.2, 1.2, 7], [s * 2.2, 1.2, -7]], w); for (const u of [-1, 1]) k.muka([[0, -1, u * 9], [s * 2.2, 1.2, u * 7], [0, 2.8, u * 12]], w); k.kotak(s * 6, 0, 0, 0.6, 0.6, 14, '#e0c98c') } for (const z2 of [-4, 4]) k.kotak(0, 1.2, z2, 12, 0.3, 0.4, TIANG) }
  const tali: Part[] = ([[[-46, 12, -32], [-32, 12, -40]], [[34, 13, -36], [50, 12, -31]], [[-18, 12, 47], [8, 12, 50]], [[54, 11, 18], [32, 11, 46]]] as [T3, T3][]).map(([a, b]) => ({ g: strand(a, b, 0.5, 2), glow: 1 }))
  const bangunan = toon(root, uniforms, [...k.bagian, ...tali], 2)
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); const kulit = new THREE.Mesh(g, madu(uniforms)); kulit.frustumCulled = false; kulit.renderOrder = 4; root.add(kulit)
  return { root, segitiga: () => [bangunan, kulit].reduce((n, m) => n + m.geometry.getAttribute('position').count / 3, 0) }
}
