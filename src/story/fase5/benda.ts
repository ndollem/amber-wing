// Memasang rancangan (src/pesawat) sebagai benda di dunia misi: badan, garis tepi, dan angka geraknya. Dengan kabut, supaya yang jauh memudar ke cakrawala.
import * as THREE from 'three'
import type { Uniforms } from '../../glsl'
import { soloOutline } from '../../jet'
import { bentukDari, catBaru, gerakkan, type Cat, type Rancangan, type U } from '../../pesawat/fase3/alat'

export type Angka = Record<string, { value: number }>
export interface Benda extends THREE.Group { angka: Angka }
/** tepi = garis luar 1 piksel; matikan untuk benda yang banyak atau jauh */
export function benda(scene: THREE.Object3D, uniforms: Uniforms, r: Rancangan, { kabut = true, tepi = true, urut = 2 } = {}): Benda {
  const { g } = bentukDari(r), angka = (r.gerak?.angka() ?? {}) as unknown as Angka, u = { ...uniforms, ...angka } as unknown as U, kulit = typeof r.cat === 'function' ? r.cat(u) : catBaru(u, r.cat as Cat, kabut), o = new THREE.Group() as Benda, garis = tepi ? soloOutline(u) : null
  if (r.gerak) { gerakkan(kulit as THREE.ShaderMaterial, r.gerak); if (garis) gerakkan(garis, r.gerak, true) }
  for (const m of [kulit, garis]) if (m) { const q = new THREE.Mesh(g, m); q.frustumCulled = false; q.renderOrder = urut; o.add(q) }
  o.rotation.order = 'YXZ'; o.angka = angka; scene.add(o); return o
}
/** salinan yang memakai bentuk, bahan, dan angka yang sama */
export function salin(scene: THREE.Object3D, asal: Benda): Benda { const o = asal.clone() as Benda; o.angka = asal.angka; scene.add(o); return o }
