// Jet yang parkir di gua 4.2, dari model yang sudah disetujui, dengan kamera yang sama persis dengan manga/3d/ruang.py (satuan meter)
import * as THREE from 'three'
import { panggung, senja } from './pesawat/panggung'
import { rakit, type Rancangan } from './pesawat/fase3/alat'
import { SKUADRON } from './pesawat/fase3/skuadron'
import { JET_KEDUA, POS_TEPUI } from './pesawat/fase4/amazon'
import { WALET_DAMAR } from './pesawat/fase4/walet'
import { CERMIN } from './pesawat/fase4/cermin'
import { ALAP_DAMAR } from './pesawat/fase4/alap'
import { BALON, MISIL_DINGIN, PESAWAT_LEYLA } from './pesawat/fase4/kapadokia'
import { PENJARA, PIPIT_TUA, PIPIT_TUA_PARKIR } from './pesawat/fase4/gurun'
import { FAJAR, KOTA_BATU, PEMBAWA, SENAPAN } from './pesawat/fase4/andes'
import { RAJAWALI_DAMAR, RAJAWALI_DAMAR_MUAT } from './pesawat/fase4/rajawali'
import { RES } from './jet'
import { PASAR } from './pesawat/fase6/kano'
import { hullMat, seed } from './story/m21/view'
const { U } = panggung(), gl = new THREE.WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: true }); gl.setPixelRatio(1); gl.setClearColor(0, 0)
const R: Record<string, Rancangan> = { zainab: SKUADRON.zainab, cole: SKUADRON.cole, mateo: SKUADRON.mateo, hana: SKUADRON.hana, walet: WALET_DAMAR, pos: POS_TEPUI, cermin: CERMIN, alap: ALAP_DAMAR, misil: MISIL_DINGIN, leyla: PESAWAT_LEYLA, penjara: PENJARA, pipit: PIPIT_TUA, pipitparkir: PIPIT_TUA_PARKIR, fajar: FAJAR, kota: KOTA_BATU, pembawa: PEMBAWA, senapan: SENAPAN, rajawali: RAJAWALI_DAMAR, rajawalimuat: RAJAWALI_DAMAR_MUAT, pasar: PASAR }; BALON.forEach((r, i) => { R['balon' + i] = r }); JET_KEDUA.forEach((r, i) => { R['k' + i] = r })
const sol = new THREE.MeshBasicMaterial({ color: '#1a1226' }), kaki = () => { const g = new THREE.Group(); for (const [x, z] of [[0, -5.6], [-1.6, 2.2], [1.6, 2.2]]) { const a = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.4, 0.16), sol), b = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.34, 12), sol); a.position.set(x, -1.9, z); b.rotation.z = Math.PI / 2; b.position.set(x, -2.74, z); g.add(a, b) } return g }
;(window as any).foto = (p: { W: number; H: number; mata: number[]; ke: number[]; sudut: number; jet: { n: string; x: number; y?: number; z: number; yaw: number; tanpaRoda?: boolean; pitch?: number; roll?: number; a?: Record<string, number> }[]; cermin?: boolean; jauh?: number }) => {
  gl.setSize(p.W, p.H, false); RES.set(p.W, p.H); const cam = new THREE.PerspectiveCamera(p.sudut, p.W / p.H, 1, p.jauh ?? 600); cam.position.set(p.mata[0], p.mata[1], p.mata[2]); cam.lookAt(p.ke[0], p.ke[1], p.ke[2]); cam.updateMatrixWorld(); U.uCam.value.copy(cam.position); U.uTime.value = 0.3
  const s = new THREE.Scene(); for (const j of p.jet) { const m = j.n === 'penjagakecil' ? new THREE.Mesh(seed(), hullMat(U, false)) : senja(() => rakit(U, R[j.n])), g = new THREE.Group(), n = m.userData.gerak; if (n) { for (const k in n) n[k].value = j.a?.[k] ?? 0; if (n.uRoda) n.uRoda.value = j.tanpaRoda ? 0 : 1; if (n.uLipat && !j.tanpaRoda) n.uLipat.value = 1 } g.add(m); if (!j.tanpaRoda) g.add(kaki()); g.position.set(j.x, p.cermin ? -(j.y ?? 3.2) : j.y ?? 3.2, j.z); g.rotation.set(j.pitch ?? 0, j.yaw, j.roll ?? 0, 'YXZ'); if (p.cermin) g.scale.y = -1; s.add(g) }
  gl.render(s, cam); return gl.domElement.toDataURL('image/png') }
document.body.dataset.ready = '1'
