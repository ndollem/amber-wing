// Hidung pesawat selalu searah geraknya. Banyak kawan dan lawan digerakkan lewat garis, formasi, atau lingkaran patroli, lalu hidungnya dipasang dari garisnya; begitu posisinya ikut bergeser ke samping, pesawatnya tampak terseret miring.
// Dipanggil sesudah position dan rotation dipasang. Hanya gambarnya yang berubah, aturan misinya tidak. Diukur dengan tools/uji-hidung.cjs.
import * as THREE from 'three'
import { clamp, damp, lerp } from '../flight'
import { smooth } from '../world'
import { wrap } from './m11/course'

interface Ingat { pos: THREE.Vector3; vel: THREE.Vector3; yaw: number; putar: number; pitch: number; bank: number }
const ingat = new WeakMap<THREE.Object3D, Ingat>(), v = new THREE.Vector3()

/** arah dan dongak hidung diambil dari geraknya. penuh = rebahnya juga, sebanyak beloknya; tanpa itu rebahnya dari pemanggil */
export function searah(g: THREE.Object3D, dt: number, penuh = false) {
  const m = ingat.get(g); if (!m) { ingat.set(g, { pos: g.position.clone(), vel: new THREE.Vector3(), yaw: g.rotation.y, putar: 0, pitch: g.rotation.x, bank: g.rotation.z }); return }
  if (dt <= 0) { if (m.pos.distanceToSquared(g.position) > 1) { m.pos.copy(g.position); m.vel.set(0, 0, 0) } return pasang(g, m, penuh) }
  v.subVectors(g.position, m.pos).divideScalar(dt); m.pos.copy(g.position)
  if (v.lengthSq() > 500 * 500) { m.vel.set(0, 0, 0); m.putar = 0; return } // dipindahkan, bukan terbang
  if (m.vel.lengthSq() < 1) { m.vel.copy(v); m.yaw = Math.hypot(v.x, v.z) > 25 ? Math.atan2(-v.x, -v.z) : g.rotation.y; m.putar = 0; m.pitch = g.rotation.x; m.bank = g.rotation.z } else m.vel.lerp(v, damp(12, dt))
  const h = Math.hypot(m.vel.x, m.vel.z), lama = m.yaw; if (h > 12) m.yaw += wrap(Math.atan2(-m.vel.x, -m.vel.z) - m.yaw)
  m.putar = lerp(m.putar, clamp(wrap(m.yaw - lama) / dt, -2, 2), damp(5, dt)); m.pitch = lerp(m.pitch, clamp(Math.atan2(m.vel.y, Math.max(h, 1)), -0.7, 0.7), damp(7, dt)); m.bank = lerp(m.bank, clamp(m.putar * h * 0.018, -1.15, 1.15), damp(6, dt))
  pasang(g, m, penuh)
}
function pasang(g: THREE.Object3D, m: Ingat, penuh: boolean) {
  const k = smooth(25, 45, Math.hypot(m.vel.x, m.vel.z)); if (!k) return // nyaris diam: arah dari pemanggilnya
  g.rotation.y += wrap(m.yaw - g.rotation.y) * k; g.rotation.x = lerp(g.rotation.x, m.pitch, k); if (penuh) g.rotation.z = lerp(g.rotation.z, m.bank, k)
}
/** misil yang ikut maju bersama jet buruannya: ujungnya ke arah geraknya, bukan ke arah buruannya saja. Dipanggil sesudah lookAt(pos - dir) */
export function searahMisil(g: THREE.Object3D, dt: number) {
  const m = ingat.get(g); if (!m) { ingat.set(g, { pos: g.position.clone(), vel: new THREE.Vector3(), yaw: 0, putar: 0, pitch: 0, bank: 0 }); return }
  if (dt > 0) { v.subVectors(g.position, m.pos).divideScalar(dt); m.pos.copy(g.position); if (v.lengthSq() > 800 * 800) m.vel.set(0, 0, 0); else if (m.vel.lengthSq() < 1) m.vel.copy(v); else m.vel.lerp(v, damp(12, dt)) }
  if (m.vel.lengthSq() > 40 * 40) g.lookAt(v.copy(g.position).sub(m.vel))
}
