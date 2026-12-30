// Akhir 5.4 untuk pemain yang melewati kreditnya: di layar judul yang sudah biru, kamera menengadah pelan ke matahari, dan cincinnya mengecil di sana. Sekali saja, tanpa tulisan.
import * as THREE from 'three'
import type { Uniforms } from '../../glsl'
import { makeRing } from '../../ring'
import { beep, buzz, diamkan, lagu } from '../../sound'
import { SUN, smooth } from '../../world'
import { CINCIN } from '../fase5/tingkat'

const M = { mulai: 5, muncul: 8.4, ciut: 10.6, hitam: 13.4, habis: 16 }
/** panggil tiap bingkai sesudah kamera ditaruh; dt 0 = tidak berjalan (sedang terbang bebas) */
export function makeCincinJudul(scene: THREE.Scene, uniforms: Uniforms, camera: THREE.PerspectiveCamera, tamat: () => void, signal: AbortSignal) {
  const { ring, uniforms: u } = makeRing(uniforms, CINCIN.pilot), hitam = document.createElement('div'), v = new THREE.Vector3(), q = new THREE.Quaternion(), m = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0); ring.frustumCulled = false; ring.renderOrder = 14; ring.visible = false; scene.add(ring)
  hitam.style.cssText = 'position:fixed;inset:0;z-index:9;background:#000;opacity:0;pointer-events:none'; document.body.append(hitam); const judul = document.getElementById('title'); let t = 0, bip = 0, bunyi = false
  const beres = () => { ring.visible = false; if (judul) judul.style.opacity = '' }; signal.addEventListener('abort', () => { beres(); hitam.remove() })
  return (dt: number) => {
    if (t >= M.habis) return; if (!dt) { if (t < M.hitam) { t = Math.min(t, M.mulai - 2); beres() } return } const lalu = t; t += dt
    const k = smooth(M.mulai, M.muncul, t) * (1 - smooth(M.hitam, M.hitam + 0.1, t)); if (k > 0) { m.lookAt(v.set(0, 0, 0), SUN, UP); q.setFromRotationMatrix(m); camera.quaternion.slerp(q, k); camera.updateMatrixWorld(); if (judul) judul.style.opacity = String(1 - smooth(M.muncul - 0.6, M.muncul, t)) }
    ring.visible = t > M.muncul && t < M.hitam; if (ring.visible) { if (!bunyi) { bunyi = true; diamkan(); beep(392, 0.4, 0.05, 523); buzz([120, 60, 120]) } camera.updateMatrixWorld(); v.copy(SUN).multiplyScalar(9000).add(camera.position).project(camera); u.uAt.value.set(v.x, v.y); u.uTti.value = Math.max(0, 1.9 - 1.95 * smooth(M.ciut, M.hitam, t)); if (t > M.ciut && (bip -= dt) < 0) { bip = 0.42 - 0.1 * (t - M.ciut); beep(880, 0.05, 0.035) } }
    hitam.style.opacity = t > M.hitam ? String(1 - smooth(M.habis - 0.9, M.habis, t)) : '0'; if (lalu < M.hitam && t >= M.hitam) { tamat(); if (judul) judul.style.opacity = '' } if (t >= M.habis) { beres(); hitam.remove(); lagu() }
  }
}
