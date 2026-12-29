// Banyak salinan satu rancangan digabung menjadi satu bentuk, supaya sekali gambar. Hanya untuk benda diam tanpa bagian bergerak.
import * as THREE from 'three'
import type { Uniforms } from '../../glsl'
import { soloOutline } from '../../jet'
import { bentukDari, catBaru, type Cat, type Rancangan, type U } from '../../pesawat/fase3/alat'

export interface Letak { x: number; y: number; z: number; yaw?: number; besar?: number }
export function sebar(scene: THREE.Scene, uniforms: Uniforms, r: Rancangan, letak: Letak[], tepi = true) {
  const g = bentukDari(r).g, n = g.getAttribute('position').count, src = { position: g.getAttribute('position').array, normal: g.getAttribute('normal').array, aSoft: g.getAttribute('aSoft').array }, mat = g.getAttribute('aMat').array, out = { position: new Float32Array(n * 3 * letak.length), normal: new Float32Array(n * 3 * letak.length), aSoft: new Float32Array(n * 3 * letak.length) }, m = new Float32Array(n * letak.length)
  letak.forEach((l, k) => { const c = Math.cos(l.yaw ?? 0), s = Math.sin(l.yaw ?? 0), b = l.besar ?? 1; for (let i = 0; i < n; i++) { const o = i * 3, q = (k * n + i) * 3; m[k * n + i] = mat[i]; for (const a of ['position', 'normal', 'aSoft'] as const) { const x = src[a][o], y = src[a][o + 1], z = src[a][o + 2], p = a === 'position', K = p ? b : 1; out[a][q] = (x * c + z * s) * K + (p ? l.x : 0); out[a][q + 1] = y * K + (p ? l.y : 0); out[a][q + 2] = (-x * s + z * c) * K + (p ? l.z : 0) } } })
  const h = new THREE.BufferGeometry(); for (const a of ['position', 'normal', 'aSoft'] as const) h.setAttribute(a, new THREE.BufferAttribute(out[a], 3)); h.setAttribute('aMat', new THREE.BufferAttribute(m, 1)); h.computeBoundingSphere()
  const u = uniforms as unknown as U, kulit = typeof r.cat === 'function' ? r.cat(u) : catBaru(u, r.cat as Cat, true), root = new THREE.Group(); root.add(new THREE.Mesh(h, kulit)); if (tepi) root.add(new THREE.Mesh(h, soloOutline(uniforms))); for (const q of root.children) q.renderOrder = 2; scene.add(root); return root
}
