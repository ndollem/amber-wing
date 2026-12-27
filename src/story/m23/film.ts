// Kamera adegan laguna. Tidak ada gerakan tiba-tiba: Raka dan Bayu sedang bersembunyi dan menahan napas.
import * as THREE from 'three'
import { at } from './karst'
import { FILM, HIDE, type Sneak } from './sneak'
import type { makeLabyrinth } from './view'

const ease = (a: number, b: number, t: number) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k) }
export function makeFilm(camera: THREE.PerspectiveCamera) {
  const from = new THREE.Vector3(), turn = new THREE.Quaternion(), pos = new THREE.Vector3(), aim = new THREE.Vector3(), q = new THREE.Quaternion(), m = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0); let fov = 58
  const spot = (s: number, lat: number, y: number, v: THREE.Vector3) => { const p = at(s, lat); return v.set(p.x, y, p.z) }
  return {
    begin(jet: THREE.Vector3) { from.copy(camera.position).sub(jet); turn.copy(camera.quaternion); fov = camera.fov },
    frame(e: Sneak, view: ReturnType<typeof makeLabyrinth>) {
      const t = e.film, town = view.village; let f = 50; town.updateWorldMatrix(true, false); const local = (x: number, y: number, z: number, v: THREE.Vector3) => v.set(x, y, z).applyMatrix4(town.matrixWorld)
      if (t < FILM.rem) { // dekat dari samping, ikut maju bersama jet sampai ia terapung
        const y = e.f.pos.y, w = at(e.s, 0).yaw, fx = -Math.sin(w), fz = -Math.cos(w), k = ease(3.4, FILM.rem, t); pos.set(e.f.pos.x + fz * 38 + fx * (9 - 3 * k), 5.5, e.f.pos.z - fx * 38 + fz * (9 - 3 * k)); aim.set(e.f.pos.x + fx * 1.5, y * 0.92 + 1.6, e.f.pos.z + fz * 1.5); f = 31 - k }
      else if (t < FILM.toleh) { const k = ease(FILM.rem, FILM.toleh, t); spot(HIDE.s - 62 + k * 14, HIDE.lat - 25 + k * 3, 13 + k * 2, pos); local(0, 8, 0, aim); f = 46 - 14 * k } // desa dari jauh, dari balik jet
      else if (t > FILM.armada) { // lepas landas, dari samping lagi
        const w = e.f.yaw, fx = -Math.sin(w), fz = -Math.cos(w), k = ease(FILM.armada, FILM.naik, t); pos.set(e.f.pos.x - fz * 40 + fx * (14 - 8 * k), 6, e.f.pos.z + fx * 40 + fz * (14 - 8 * k)); aim.set(e.f.pos.x + fx * 3, e.f.pos.y * 0.9 + 2, e.f.pos.z + fz * 3); f = 34 + 4 * k }
      else { const k = ease(FILM.toleh, FILM.armada, t); spot(HIDE.s + 2 - k * 10, HIDE.lat - 62 - k * 10, 10, pos); spot(HIDE.s + 420, 10, 24 + k * 78, aim); f = 50 + 8 * k } // laut terangkat
      const k = t < FILM.rem ? ease(0, 1.7, t) : 1
      camera.position.copy(from).add(e.f.pos).lerp(pos, k); m.lookAt(camera.position, aim, UP); q.setFromRotationMatrix(m); camera.quaternion.slerpQuaternions(turn, q, t < FILM.rem ? ease(0, 0.7, t) : 1); // jet tetap di tengah selama kamera berpindah ke sampingnya
       camera.fov = fov + (f - fov) * k
    },
  }
}
