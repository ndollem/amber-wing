// Kapal di laut badai: feri pengungsi dan perahu nelayan yang terayun ombak. Dari jauh perahunya memakai bentuk ringan tanpa garis tepi. Sekarang pemandangan di tempat uji berangin; misi 3.3 memakai yang sama.
import * as THREE from 'three'
import type { Uniforms } from '../../glsl'
import { soloOutline } from '../../jet'
import { bentukDari, catBaru, gerakkan, type Cat, type Rancangan } from '../../pesawat/fase3/alat'
import { FERI, NELAYAN, NELAYAN_JAUH } from '../../pesawat/fase3/kapal'

export interface Kapal { feri?: boolean; x: number; z: number; yaw: number }
/** jarak (m) tempat perahu berganti ke bentuk ringan, dan tempat garis tepi feri dilepas */
const DEKAT = 300, TEPI = 900, BESAR = 1.6
export function makeArmada(scene: THREE.Scene, uniforms: Uniforms, daftar: Kapal[]) {
  const bahan = (r: Rancangan) => { const m = catBaru(uniforms, r.cat as Cat, true); if (r.gerak) gerakkan(m, r.gerak); return m }, garis = (r: Rancangan) => { const m = soloOutline(uniforms); if (r.gerak) gerakkan(m, r.gerak, true); return m }
  const cat = { feri: bahan(FERI), perahu: bahan(NELAYAN) }, tepi = { feri: garis(FERI), perahu: garis(NELAYAN) }
  const kapal = daftar.map((k, i) => {
    const jenis = k.feri ? 'feri' : 'perahu', root = new THREE.Group(), mesh = (g: THREE.BufferGeometry, m: THREE.Material) => { const q = new THREE.Mesh(g, m); q.renderOrder = 2; root.add(q); return q }, g = bentukDari(k.feri ? FERI : NELAYAN).g
    const rinci = mesh(g, cat[jenis]), luar = mesh(g, tepi[jenis]), jauh = k.feri ? null : mesh(bentukDari(NELAYAN_JAUH).g, cat.perahu); root.rotation.order = 'YXZ'; root.scale.setScalar(k.feri ? 1 : BESAR); scene.add(root); return { k, i, root, rinci, luar, jauh }
  })
  return (time: number, cam: THREE.Vector3) => { for (const { k, i, root, rinci, luar, jauh } of kapal) {
    const f = k.feri ? 0.25 : 1; root.position.set(k.x, 1.1 * f * Math.sin(time * 0.9 + i * 2) - (k.feri ? 0 : 0.4), k.z); root.rotation.set(0.09 * f * Math.sin(time * 0.8 + i), k.yaw, 0.12 * f * Math.sin(time * 1.1 + i * 1.7))
    const d = Math.hypot(cam.x - k.x, cam.z - k.z), dekat = d < DEKAT; if (jauh) { rinci.visible = luar.visible = dekat; jauh.visible = !dekat } else luar.visible = d < TEPI } }
}
