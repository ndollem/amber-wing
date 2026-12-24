// Kamera adegan laguna. Tidak ada gerakan tiba-tiba: Raka dan Bayu sedang bersembunyi dan menahan napas.
import * as THREE from 'three'
import { at } from './karst'
import { FILM, HIDE, type Sneak } from './sneak'
import type { makeLabyrinth } from './view'

const ease = (a: number, b: number, t: number) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k) }
export function makeFilm(camera: THREE.PerspectiveCamera) {
  const from = new THREE.Vector3(), turn = new THREE.Quaternion(), pos = new THREE.Vector3(), aim = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), q = new THREE.Quaternion(), m = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0); let fov = 58
  const spot = (s: number, lat: number, y: number, v: THREE.Vector3) => { const p = at(s, lat); return v.set(p.x, y, p.z) }
  return {
    begin(jet: THREE.Vector3) { from.copy(camera.position).sub(jet); turn.copy(camera.quaternion); fov = camera.fov },
    frame(e: Sneak, view: ReturnType<typeof makeLabyrinth>) {
      const t = e.film, town = view.village; let f = 50; town.updateWorldMatrix(true, false); const local = (x: number, y: number, z: number, v: THREE.Vector3) => v.set(x, y, z).applyMatrix4(town.matrixWorld)
      if (t < FILM.rem) { spot(HIDE.s - 78, HIDE.lat - 30, 17, pos); spot(HIDE.s + 90, HIDE.lat - 6, 14, aim); f = 54 } // kedua Walet meluncur ke bawah ceruk
      else if (t < FILM.intip) { const k = ease(FILM.rem, FILM.intip, t); spot(HIDE.s - 30 + k * 14, HIDE.lat - 14 - k * 6, 12 + k * 2, pos); local(0, 8, 0, aim); f = 46 - 14 * k } // desa dilihat dari balik jet
      else if (t < FILM.dekat) { const k = ease(FILM.intip, FILM.dekat, t); local(1 + k * 5, 7.5, -21 + k * 3, pos); local(18, 5.6 - k * 0.6, -3, aim); f = 40 - 7 * k } // sosok itu dan anak yang sedang melompat
      else if (t < FILM.toleh) { const k = ease(FILM.dekat, FILM.toleh, t); view.hero.head.getWorldPosition(a); spot(HIDE.s, HIDE.lat, 8, b).sub(a).setY(0).normalize(); pos.copy(a).addScaledVector(b, 19 - k * 5).add(aim.set(-b.z * 5, 0.6, b.x * 5)); aim.copy(a).setY(a.y - 0.8); f = 32 - 6 * k } // ia menoleh, dan tidak punya wajah
      else { const k = ease(FILM.toleh, FILM.armada, t); spot(HIDE.s + 2 - k * 10, HIDE.lat - 62 - k * 10, 10, pos); spot(HIDE.s + 420, 10, 24 + k * 78, aim); f = 50 + 8 * k } // laut terangkat
      m.lookAt(pos, aim, UP); q.setFromRotationMatrix(m); const k = t < FILM.rem ? ease(0, 2.2, t) : 1
      camera.position.copy(from).add(e.f.pos).lerp(pos, k); camera.quaternion.slerpQuaternions(turn, q, k); camera.fov = fov + (f - fov) * k
    },
  }
}
