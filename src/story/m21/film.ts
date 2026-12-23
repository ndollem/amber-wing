// Kamera adegan Gilang. Potongannya mengikuti SCENE di escape.ts. Kamera bergoyang selama mengikuti manusia, dan diam begitu damar datang.
import * as THREE from 'three'
import { BALCONY, at } from './capital'
import { CAUGHT, HANG, SCENE, type Escape } from './escape'

const spot = (s: number, lat: number, y: number, v: THREE.Vector3) => { const p = at(s, lat); return v.set(p.x, y, p.z) }
const ease = (a: number, b: number, t: number) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k) }
export function makeFilm(camera: THREE.PerspectiveCamera) {
  const from = new THREE.Vector3(), turn = new THREE.Quaternion(), pos = new THREE.Vector3(), aim = new THREE.Vector3(), a = new THREE.Vector3(), q = new THREE.Quaternion(), m = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0); let fov = 58
  return {
    /** ingat kamera terbang, supaya potongan pertama mengalir dari sana */
    begin(jet: THREE.Vector3) { from.copy(camera.position).sub(jet); // terhadap jet pemain, yang terus maju
       turn.copy(camera.quaternion); fov = camera.fov },
    frame(e: Escape, time: number) {
      const t = e.film, g = e.mates[2].pos, shake = t < SCENE.berdua ? 1 : 0, sx = Math.sin(time * 1.9) * 0.35 * shake, sy = Math.sin(time * 2.6 + 1) * 0.28 * shake; let f = 50
      if (t < SCENE.samping) { // dari belakang pemain, mendekat ke Gilang yang menjauh
        const s = at(e.s - 46, e.lat + 13); pos.set(s.x, e.f.pos.y + 17, s.z); aim.copy(g).lerp(e.f.pos, 0.3); f = 52 - 20 * ease(0.5, SCENE.samping, t)
      } else if (t < SCENE.balkon) { // dari belakang bahu ibunya, jet datang dari ujung jalan
        const k = ease(SCENE.samping, SCENE.balkon, t); spot(8905.5 - k * 1.2, -104.6, BALCONY + 8.8, pos); aim.copy(g).lerp(spot(8860, -88, BALCONY + 9, a), 0.55); f = 46
      } else if (t < SCENE.berdua) { // dari samping balkon: ibu di depan, Gilang lewat, pemain di belakangnya
        const k = ease(SCENE.balkon, SCENE.berdua, t); spot(8914 - k * 1.5, -93.5 + k * 1.5, BALCONY + 8.4, pos); spot(8896, -100, BALCONY + 6.2, aim).lerp(g, 0.3); f = 54 - 4 * k
      } else if (t < SCENE.naik) { // dari jalan raya: damar naik dan menutup keduanya bersamaan
        const k = ease(SCENE.berdua, SCENE.naik, t); spot(8868 + k * 5, -34 - k * 9, BALCONY + 17 - k * 5, pos); spot(8891, -98, BALCONY + 5, aim); f = 44 - 5 * k
      } else { // jauh dan diam: jet kecil yang tergantung, yang lain sudah harus pergi
        const k = ease(SCENE.naik, SCENE.sunyi, t); spot(9022 + k * 8, -78, BALCONY + 40, pos); spot(8888, HANG.lat - 2, BALCONY + 5, aim); f = 42
      }
      pos.x += sx; pos.y += sy; m.lookAt(pos, aim, UP); q.setFromRotationMatrix(m)
      const k = t < SCENE.samping ? ease(0, 1.7, t) : 1; camera.position.copy(from).add(e.f.pos).lerp(pos, k); camera.quaternion.slerpQuaternions(turn, q, k); camera.fov = fov + (f - fov) * k
    },
    /** 0..1 terang lampu balkon, dan damar yang menyala */
    glow: (t: number) => 0.42 - 0.24 * ease(SCENE.berdua - 0.1, SCENE.berdua, t),
  }
}
