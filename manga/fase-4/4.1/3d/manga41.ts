import * as THREE from 'three'
import { panggung, senja } from './pesawat/panggung'
import { rakit, bentukDari, type Rancangan } from './pesawat/fase3/alat'
import { ALAP_DAMAR } from './pesawat/fase4/alap'
import { RES } from './jet'
const { U } = panggung(), gl = new THREE.WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: true }); gl.setPixelRatio(1); gl.setClearColor(0, 0)
const saring = (g: THREE.BufferGeometry, buang: number[]) => { const s = g.getAttribute('aSendi'), o = new THREE.BufferGeometry(), idx: number[] = []; for (let i = 0; i < s.count; i += 3) if (!buang.includes(s.getX(i))) idx.push(i, i + 1, i + 2)
  for (const n of ['position', 'normal', 'aSoft', 'aMat', 'aSendi']) { const a = g.getAttribute(n), k = a.itemSize, d = new Float32Array(idx.length * k); idx.forEach((v, j) => { for (let c = 0; c < k; c++) d[j * k + c] = a.array[v * k + c] }); o.setAttribute(n, new THREE.BufferAttribute(d, k)) } return o }
const jadi = new Map<string, THREE.Group>()
const model = (buang: number[]) => { const k = buang.join(); let m = jadi.get(k); if (!m) { const g = saring(bentukDari(ALAP_DAMAR).g, buang), r: Rancangan = { ...ALAP_DAMAR, geo: () => g }; m = senja(() => rakit(U, r)); jadi.set(k, m) } return m }
interface P { w: number; h: number; /** pixel per meter di pusat */ ppm: number; yaw: number; pitch: number; roll?: number; /** jarak kamera, meter; 0 = ortografik */ jauh?: number; pusat: [number, number, number]; di: [number, number]; buang?: number[]; a?: Record<string, number>; titik?: Record<string, [number, number, number]> }
;(window as any).foto = (p: P) => {
  const m = model(p.buang ?? [7]), n = m.userData.gerak; for (const k in n) n[k].value = 0; n.uRoda.value = 1; for (const k in p.a ?? {}) n[k].value = p.a![k]
  const scene = new THREE.Scene(), putar = new THREE.Group(); putar.add(m); m.position.set(-p.pusat[0], -p.pusat[1], -p.pusat[2]); putar.rotation.y = p.yaw; scene.add(putar)
  gl.setSize(p.w, p.h, false); RES.set(p.w, p.h); const d = p.jauh || 200, [x, y] = p.di, kiri = -x / p.ppm, kanan = (p.w - x) / p.ppm, atas = y / p.ppm, bawah = -(p.h - y) / p.ppm
  const near = Math.max(0.5, d - 40), s = near / d, cam: THREE.Camera & any = p.jauh ? new THREE.PerspectiveCamera() : new THREE.OrthographicCamera(kiri, kanan, atas, bawah, 1, 400); if (p.jauh) { cam.projectionMatrix.makePerspective(kiri * s, kanan * s, atas * s, bawah * s, near, d + 60); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert() }
  cam.position.set(0, Math.sin(p.pitch) * d, -Math.cos(p.pitch) * d); cam.up.set(Math.sin(p.roll ?? 0), Math.cos(p.roll ?? 0), 0); if (Math.abs(p.pitch) > 1.5) cam.up.set(0, 0, 1); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); U.uCam.value.copy(cam.position); U.uTime.value = 0.3
  const jepret = () => { gl.render(scene, cam); return gl.domElement.toDataURL('image/png') }, warna = jepret(), lama: [THREE.Mesh, any][] = [], hasil: string[] = [warna]
  for (const mode of [0, 1]) { m.children.forEach((c: any, i: number) => { if (!mode) lama.push([c, c.material]); const asal = lama[i][1]; if (i > 1) { c.visible = false; return } c.material = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: asal.uniforms, side: asal.side, vertexShader: asal.vertexShader, fragmentShader: i ? 'precision highp float; out vec4 o; void main(){ o = vec4(1.0, 1.0, 1.0, 1.0); }' : `precision highp float; in vec3 op, on, n, wp; flat in float m; out vec4 o; void main(){ ${mode ? 'o = vec4((m + 1.0) * 12.0 / 255.0, (op.z + 12.0) / 24.0, (op.y + 4.0) / 9.0, 1.0);' : 'o = vec4(normalize(n) * 0.49 + 0.49, 1.0);'} }` }) }); hasil.push(jepret()) }
  lama.forEach(([c, t]) => { c.material = t; c.visible = true })
  const v = new THREE.Vector3(), titik: Record<string, number[]> = {}; putar.updateMatrixWorld(true); for (const k in p.titik ?? {}) { v.set(...p.titik![k]); m.localToWorld(v).project(cam); titik[k] = [(v.x + 1) / 2 * p.w, (1 - v.y) / 2 * p.h] }
  return { hasil, titik }
}
document.body.dataset.ready = '1'
