// Orang-orang kecil untuk gambar kredit 5.4: balok sederhana dalam satuan meter, dilihat dari jarak menengah. Rancangan tokoh sebenarnya ada di docs/CHARACTERS.md.
import * as THREE from 'three'
import type { Part, V3 } from '../toon'

export interface Orang { at: V3; /** arah hadap; 0 = ke -z */ yaw?: number; tinggi?: number; baju: string; celana?: string; kulit?: string; rambut?: string; /** panjang rambut di punggung (m) */ panjang?: number; topi?: string; /** rok atau jubah panjang */ jubah?: boolean; duduk?: boolean; berlutut?: boolean; /** lengan kiri dan kanan: ayun ke depan, dan buka ke samping (rad) */ kiri?: [number, number]; kanan?: [number, number]; tunduk?: number; /** kaca mata terbang di topinya */ kaca?: boolean; syal?: string }
export function orang(o: Orang): Part[] {
  const h = (o.tinggi ?? 1.7) / 1.7, akar = new THREE.Matrix4().compose(new THREE.Vector3(...o.at), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, o.yaw ?? 0, 0)), new THREE.Vector3(h, h, h)), out: Part[] = [], M = new THREE.Matrix4(), kulit = o.kulit ?? '#c98a62', celana = o.celana ?? '#3a3950', rambut = o.rambut ?? '#2a2030'
  const taruh = (g: THREE.BufferGeometry, color: string, at: V3, rot: V3 = [0, 0, 0], induk = akar) => { out.push({ g: g.applyMatrix4(M.compose(new THREE.Vector3(...at), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(1, 1, 1))).applyMatrix4(induk), color }) }
  const tabung = (a: number, b: number, l: number) => new THREE.CylinderGeometry(a, b, l, 7), P = o.duduk ? 0.46 : o.berlutut ? 0.5 : 0.84
  if (o.jubah && !o.duduk) taruh(tabung(0.17, 0.33, P + 0.04), o.celana ?? o.baju, [0, P / 2, 0])
  else for (const s of [-1, 1]) {
    if (o.duduk) { taruh(tabung(0.1, 0.09, 0.46), celana, [s * 0.11, P, -0.22], [Math.PI / 2, 0, 0]); taruh(tabung(0.08, 0.07, 0.46), celana, [s * 0.11, P - 0.23, -0.44]); taruh(new THREE.BoxGeometry(0.11, 0.09, 0.25), '#2b2033', [s * 0.11, P - 0.46, -0.5]) }
    else if (o.berlutut) { taruh(tabung(0.1, 0.09, 0.46), celana, [s * 0.11, 0.28, -0.05]); taruh(tabung(0.08, 0.07, 0.46), celana, [s * 0.11, 0.08, 0.2], [Math.PI / 2, 0, 0]) }
    else { taruh(tabung(0.1, 0.075, P), celana, [s * 0.1, P / 2, 0]); taruh(new THREE.BoxGeometry(0.12, 0.09, 0.27), '#2b2033', [s * 0.1, 0.045, -0.05]) }
  }
  const badan = akar.clone().multiply(new THREE.Matrix4().makeTranslation(0, P, 0)).multiply(new THREE.Matrix4().makeRotationX(-(o.tunduk ?? 0)))
  taruh(tabung(0.2, 0.155, 0.56), o.baju, [0, 0.28, 0], [0, 0, 0], badan); taruh(tabung(0.055, 0.06, 0.12), kulit, [0, 0.61, 0], [0, 0, 0], badan)
  const kepala = badan.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0.78, -0.01)).multiply(new THREE.Matrix4().makeRotationX(-(o.tunduk ?? 0) * 0.6))
  taruh(new THREE.IcosahedronGeometry(0.135, 2).scale(0.92, 1.12, 1), kulit, [0, 0, 0], [0, 0, 0], kepala); taruh(new THREE.SphereGeometry(0.155, 10, 6, 0, Math.PI * 2, 0, 1.75), o.topi ?? rambut, [0, 0.03, 0.025], [0.5, 0, 0], kepala)
  if (o.panjang) taruh(new THREE.BoxGeometry(0.22, o.panjang, 0.08), rambut, [0, -o.panjang / 2 + 0.05, 0.12], [0, 0, 0], kepala)
  if (o.kaca) taruh(new THREE.BoxGeometry(0.25, 0.08, 0.07), '#ffb03a', [0, 0.05, -0.12], [0, 0, 0], kepala); if (o.syal) taruh(new THREE.TorusGeometry(0.1, 0.045, 5, 9).rotateX(Math.PI / 2), o.syal, [0, 0.58, 0], [0, 0, 0], badan)
  for (const [s, k] of [[-1, o.kiri ?? [0.05, 0.12]], [1, o.kanan ?? [0.05, 0.12]]] as const) { const bahu = badan.clone().multiply(new THREE.Matrix4().makeTranslation(s * 0.23, 0.52, 0)).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(k[0], 0, s * k[1], 'ZXY'))); taruh(tabung(0.062, 0.05, 0.52), o.baju, [0, -0.25, 0], [0, 0, 0], bahu); taruh(new THREE.IcosahedronGeometry(0.06, 1), kulit, [0, -0.54, 0], [0, 0, 0], bahu) }
  return out
}
/** letak sebuah benda sederhana, dengan putaran sesudah digeser dari pusatnya sendiri */
export const benda3 = (g: THREE.BufferGeometry, color: string, at: V3, turn: V3 = [0, 0, 0], glow = 0): Part => ({ g, color, at, turn, glow })
