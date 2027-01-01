// Juru potret layar pembuka, hanya dimuat oleh server pengembang: tools/pembuka.cjs. Memotret dunia layar judul pada detik nol, dipisah per jarak, dan Pipit di lintasan pembuka.
import * as THREE from 'three'
import type { Uniforms } from '../glsl'
import { RES, makeJet } from '../jet'

/** ukuran gambar pembuka: tinggi kisi pixel game, dan lebar yang cukup untuk layar 3,2:1 (HP dengan bilah browser) */
const W = 1152, H = 360
/** batas lapisan, dalam satuan dunia dari kamera. Dekat dan jauh bertumpang supaya tidak ada celah saat bergeser */
const LAPIS: Record<string, [number, number]> = { langit: [4, 150], jauh: [620, 20000], dekat: [4, 1500], utuh: [4, 20000] }
/** lintasan Pipit di depan kamera: kanan, atas, maju. Masuk dari kiri bawah, lewat di bawah logo, lalu belok menjauh ke langit kanan */
const JALUR = [[-170, -43, 86], [-115, -37, 89], [-56, -30, 96], [0, -24, 110], [62, -17, 142], [138, -6, 205], [243, 26, 310], [438, 104, 520]]
const BINGKAI = 32
/** waktu 0..1 -> jarak tempuh 0..1: pelan saat dekat, lalu pembakarnya mendorong menjauh */
const tempuh = (t: number) => 0.52 * t + 0.48 * t ** 2.6

export function rekam(renderer: THREE.WebGLRenderer, scene: THREE.Scene, uniforms: Uniforms, camera: THREE.PerspectiveCamera, dunia: number) {
  renderer.setSize(W, H, false); RES.set(W, H); camera.aspect = W / H; renderer.setClearColor(0xff00ff)
  const semula = scene.children.slice(), tanah = semula.slice(1, dunia), langit = semula[0]
  const foto = (near: number, far: number) => { camera.near = near; camera.far = far; camera.updateProjectionMatrix(); renderer.render(scene, camera); return renderer.domElement.toDataURL('image/png') }
  const tampil = (daftar: THREE.Object3D[]) => { for (const o of scene.children) o.visible = daftar.includes(o) }
  const lapis = (nama: string) => { tampil([...(nama === 'langit' || nama === 'utuh' ? [langit] : []), ...(nama === 'langit' ? [] : tanah)]); return foto(...LAPIS[nama]) }

  const jet = makeJet(scene, uniforms, 'pipit'); jet.trail.visible = jet.reticle.visible = false
  for (const m of jet.group.children) if (m.renderOrder === 3) m.visible = false // bayangannya jatuh ke tanah, bukan ke langit
  const jalur = new THREE.CatmullRomCurve3(JALUR.map(([x, y, z]) => new THREE.Vector3(x, y, -z)), false, 'centripetal').getSpacedPoints(400)
  const di = (k: number) => { const i = Math.min(399, Math.max(0, k * 400)) | 0, f = k * 400 - i; return jalur[i].clone().lerp(jalur[i + 1], f) }
  camera.updateMatrixWorld()
  const pipit = (i: number) => {
    const k = tempuh(i / (BINGKAI - 1)), p = di(k), d = di(Math.min(1, k + 0.02)).sub(di(Math.max(0, k - 0.02))).normalize()
    // hidung tepat di garis singgung lintasan. Sayapnya miring sedikit ke arah kita dulu, lalu berguling ke kiri untuk belok menjauh
    const t = i / (BINGKAI - 1), halus = THREE.MathUtils.smoothstep, miring = -0.3 + 1.3 * halus(t, 0.3, 0.56) - 0.55 * halus(t, 0.62, 1), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.asin(d.y), Math.atan2(-d.x, -d.z), miring, 'YXZ'))
    jet.group.quaternion.copy(camera.quaternion).multiply(q); jet.group.position.copy(p).applyQuaternion(camera.quaternion).add(camera.position); jet.u.uBurn.value = 0.45; uniforms.uTime.value = i * 0.037
    // dipotret utuh walau sebagian masih di luar layar: jendelanya digeser sampai Pipit di tengah
    const ke = (v: THREE.Vector3) => { const n = v.clone().project(camera); return [(n.x * 0.5 + 0.5) * W, (0.5 - n.y * 0.5) * H] }
    const pusat = ke(jet.group.position), ekor = ke(new THREE.Vector3(0, 0, 9).applyQuaternion(jet.group.quaternion).multiplyScalar(1.75).add(jet.group.position))
    camera.setViewOffset(W, H, Math.round(pusat[0]) - W / 2, Math.round(pusat[1]) - H / 2, W, H)
    tampil([jet.group]); renderer.setClearColor(0xffffff); const terang = foto(4, 20000); renderer.setClearColor(0); const gelap = foto(4, 20000)
    camera.clearViewOffset(); camera.updateProjectionMatrix()
    return { terang, gelap, ekor, pusat, jauh: p.length() }
  }
  Object.assign(window, { rekam: { lapis, pipit, BINGKAI } }); document.body.dataset.rekam = '1'
}
