// Kaca spion: gambar kecil ke belakang jet di kotak #rear. Yang tampak hanya lapisan REAR: jet lain, misil, langit, dan laut. Pulau tidak ikut, supaya murah.
import * as THREE from 'three'
import type { Flight } from '../flight'
import type { Uniforms } from '../glsl'
import { $ } from '../stage'

const REAR = 1
export const inMirror = (o: THREE.Object3D) => o.traverse(n => { if (n.renderOrder !== 3) n.layers.enable(REAR) }) // bayangan tidak ikut
/** backdrop: langit dan laut yang ikut tampak di kaca */
export function makeMirror(scene: THREE.Scene, uniforms: Uniforms, backdrop: THREE.Object3D[]) {
  for (const o of backdrop) o.layers.enable(REAR)
  const cam = new THREE.PerspectiveCamera(17, 2.4, 3, 9000), dusk = new THREE.Color('#c98a8c'), old = new THREE.Color(), aim = new THREE.Vector3(), keep = new THREE.Vector3()
  cam.layers.set(REAR)
  return (renderer: THREE.WebGLRenderer, f: Flight, show: boolean, alert: '' | 'aim' | 'fire', others: { pos: THREE.Vector3; away: number }[], /** pandang satu benda saja, dibesarkan sampai jelas */ focus?: THREE.Vector3) => {
    const box = $('rear'); box.classList.toggle('on', show); box.classList.toggle('aim', show && alert === 'aim'); box.classList.toggle('fire', show && alert === 'fire')
    if (!show) return
    const r = box.getBoundingClientRect(), el = renderer.domElement, full = el.getBoundingClientRect(), k = el.width / full.width
    const x = Math.round((r.left + box.clientLeft - full.left) * k), w = Math.round(box.clientWidth * k), h = Math.round(box.clientHeight * k), y = el.height - Math.round((r.top + box.clientTop - full.top) * k) - h
    cam.position.copy(f.pos); cam.position.y += 4; cam.aspect = w / h; 
    // kaca mengikuti rata-rata letak yang membuntuti, supaya mereka selalu tampak
    aim.set(Math.sin(f.yaw), 0, Math.cos(f.yaw)).multiplyScalar(250).add(f.pos); let n = 1
    for (const o of others) if (o.away < 0.5 && Math.sin(f.yaw) * (o.pos.x - f.pos.x) + Math.cos(f.yaw) * (o.pos.z - f.pos.z) > 80) { aim.addScaledVector(o.pos, 3); n += 3 }
    cam.lookAt(focus ?? aim.divideScalar(n)); cam.fov = focus ? Math.min(17, (Math.atan(23 / cam.position.distanceTo(focus)) * 360) / Math.PI) : 17; keep.copy(uniforms.uCam.value); uniforms.uCam.value.copy(cam.position); cam.updateProjectionMatrix(); cam.updateMatrixWorld()
    renderer.getClearColor(old); const alpha = renderer.getClearAlpha()
    renderer.setScissorTest(true); renderer.setScissor(x, y, w, h); renderer.setViewport(x, y, w, h); renderer.setClearColor(dusk, 1); renderer.render(scene, cam)
    uniforms.uCam.value.copy(keep); renderer.setScissorTest(false); renderer.setViewport(0, 0, el.width, el.height); renderer.setClearColor(old, alpha)
  }
}
