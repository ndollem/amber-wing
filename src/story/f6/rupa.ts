// Bentuk pesawat dan benda Fase 6, di satu tempat. Desainnya dari docs/pesawat/fase-6.md dan fase-5.md. Yang bertanda PAKAI ULANG belum punya desain sendiri dan memakai pesawat yang sudah ada.
import * as THREE from 'three'
import type { Uniforms } from '../../glsl'
import { rakit, type Rancangan, type U } from '../../pesawat/fase3/alat'
import { gerakDamar, type AngkaDamar } from '../../pesawat/fase4/damar'
import { AMBER_WING, LEPAS } from '../../pesawat/fase5/amberwing'

export const AMBER_WING_RUPA: Rancangan = AMBER_WING, UKURAN = 1.3
type Angka = Record<string, { value: number }>
export const angkaDari = (o: THREE.Object3D) => (o.userData.gerak ?? {}) as Angka
/** pasang benda dari rancangannya */
export function benda(scene: THREE.Object3D, uniforms: Uniforms, r: Rancangan, besar = 1, urut = 2) { const g = rakit(uniforms as unknown as U, r); g.scale.setScalar(besar); g.rotation.order = 'YXZ'; g.traverse(o => { if (o instanceof THREE.Mesh && o.renderOrder < urut) o.renderOrder = urut }); scene.add(g); return { g, u: angkaDari(g) } }
/** kemampuan yang sudah ditanam tidak ada lagi di jetnya, dan mesin damarnya jinak: tidak pernah liar */
export function amberWing(group: THREE.Group, lepas: number) {
  const u = angkaDari(group); if (!u.uRadar) return null; LEPAS.forEach((k, i) => { u[k].value = i < lepas ? 0 : 1 }); const d = gerakDamar(u as unknown as AngkaDamar)
  return { u, langkah(burner: number, dt: number) { d.ikuti(burner > 0.3, dt); u.uLiar.value = 0; u.uTarik.value *= 0.2 }, /** lepaskan satu komponen, 0..1 = sisanya */ lepaskan(i: number, sisa: number) { u[LEPAS[i]].value = sisa } }
}
