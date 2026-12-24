// Kamera adegan terakhir Raka. Tidak ada ledakan: ia terbang masuk, menulis garis putih, lalu cahaya. Sesudah itu hanya Bayu yang tersisa di layar.
import * as THREE from 'three'
import { smooth } from '../../world'
import { FILM, STAND, type Hold } from './hold'

export function makeFilm(camera: THREE.PerspectiveCamera) {
  const pos = new THREE.Vector3(), aim = new THREE.Vector3(), q = new THREE.Quaternion(), m = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0)
  return {
    frame(g: Hold, time: number) {
      const t = g.film, r = g.raka.pos, f = g.f; let v = 46
      if (t < FILM.maju) { const k = smooth(0, FILM.maju, t); pos.set(r.x + 62 + 26 * k, r.y + 15 + 6 * k, r.z + 24 - 10 * k); aim.set(r.x - 190, r.y + 10 + 24 * k, r.z); v = 52 + 8 * k } // di belakang Raka, dinding toska di depannya
      else if (t < FILM.cahaya) { const k = smooth(FILM.maju, FILM.cahaya, t); pos.set(STAND.x + 330 - 70 * k, STAND.y - 26 + 20 * k, STAND.z + 215 - 45 * k); aim.set(STAND.x - 160, STAND.y + 62, STAND.z + 20).lerp(r, 0.35 + 0.4 * smooth(FILM.putar - 1, FILM.cahaya, t)); v = 58 - 14 * k } // dari jauh: garis putih, dan mereka berpaling satu per satu
      else { const k = smooth(FILM.cahaya, FILM.sunyi, t), s = Math.sin(f.yaw), c = Math.cos(f.yaw); pos.set(f.pos.x - s * (46 + 10 * k) + c * 17, f.pos.y + 7 + 2 * k, f.pos.z - c * (46 + 10 * k) - s * 17); aim.set(f.pos.x, f.pos.y + 4, f.pos.z).lerp(r, 0.012); pos.x += Math.sin(time * 1.3) * 0.3; v = 44 } // wajah jet Bayu, dan cahaya kecil di cakrawala
      m.lookAt(pos, aim, UP); q.setFromRotationMatrix(m); camera.position.copy(pos); camera.quaternion.copy(q); camera.fov = v
    },
    /** 0..1 gelapnya layar: potongan di awal, dan padam di akhir */
    dark: (t: number) => Math.max(1 - smooth(0, 0.7, t), smooth(FILM.sunyi - 3.2, FILM.sunyi - 0.4, t)),
  }
}
