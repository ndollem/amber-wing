// Jet yang parkir di gua 4.2, dari model yang sudah disetujui, dengan kamera yang sama persis dengan manga/3d/ruang.py (satuan meter)
import * as THREE from 'three'
import { panggung, senja } from './pesawat/panggung'
import { rakit, type Rancangan } from './pesawat/fase3/alat'
import { SKUADRON } from './pesawat/fase3/skuadron'
import { JET_KEDUA } from './pesawat/fase4/amazon'
import { WALET_DAMAR } from './pesawat/fase4/walet'
import { RES } from './jet'
const { U } = panggung(), gl = new THREE.WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: true }); gl.setPixelRatio(1); gl.setClearColor(0, 0)
const R: Record<string, Rancangan> = { zainab: SKUADRON.zainab, cole: SKUADRON.cole, mateo: SKUADRON.mateo, hana: SKUADRON.hana, walet: WALET_DAMAR }; JET_KEDUA.forEach((r, i) => { R['k' + i] = r })
const sol = new THREE.MeshBasicMaterial({ color: '#1a1226' }), kaki = () => { const g = new THREE.Group(); for (const [x, z] of [[0, -5.6], [-1.6, 2.2], [1.6, 2.2]]) { const a = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.4, 0.16), sol), b = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.34, 12), sol); a.position.set(x, -1.9, z); b.rotation.z = Math.PI / 2; b.position.set(x, -2.74, z); g.add(a, b) } return g }
;(window as any).foto = (p: { W: number; H: number; mata: number[]; ke: number[]; sudut: number; jet: { n: string; x: number; z: number; yaw: number }[]; cermin?: boolean }) => {
  gl.setSize(p.W, p.H, false); RES.set(p.W, p.H); const cam = new THREE.PerspectiveCamera(p.sudut, p.W / p.H, 1, 600); cam.position.set(p.mata[0], p.mata[1], p.mata[2]); cam.lookAt(p.ke[0], p.ke[1], p.ke[2]); cam.updateMatrixWorld(); U.uCam.value.copy(cam.position); U.uTime.value = 0.3
  const s = new THREE.Scene(); for (const j of p.jet) { const m = senja(() => rakit(U, R[j.n])), g = new THREE.Group(), n = m.userData.gerak; if (n) { for (const k in n) n[k].value = 0; if (n.uRoda) n.uRoda.value = 1; if (n.uLipat) n.uLipat.value = 1 } g.add(m, kaki()); g.position.set(j.x, p.cermin ? -3.2 : 3.2, j.z); g.rotation.y = j.yaw; if (p.cermin) g.scale.y = -1; s.add(g) }
  gl.render(s, cam); return gl.domElement.toDataURL('image/png') }
document.body.dataset.ready = '1'
