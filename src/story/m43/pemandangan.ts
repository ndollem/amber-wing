// Padang garam 4.3: langit yang sama digambar sekali lagi terbalik, kedua jet punya kembaran di bawah permukaan, dan selapis garis garam yang nyaris tidak terlihat.
import * as THREE from 'three'
import { COMMON, FRAG, c, hot, type Uniforms } from '../../glsl'
import { rakit, type U } from '../../pesawat/fase3/alat'
import { ALAP_DAMAR } from '../../pesawat/fase4/alap'
import { CERMIN } from '../../pesawat/fase4/cermin'
import { HAZE, rng } from '../../world'
import type { Rig } from '../rig'
import { box, toon, type Part } from '../toon'
import { BESAR } from './ukuran'

export function makeGaram(rig: Rig) {
  const { scene, uniforms, jet, fx } = rig, r = rng(430), semua = scene.children, batas = semua.indexOf(jet.group)
  // laut dan medan biasa tidak dipakai: yang ada di bawah hanyalah langit
  for (let i = 5; i < batas; i++) semua[i].layers.disableAll()
  const balik = (m: THREE.ShaderMaterial, a: string, b: string) => { const n = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: m.uniforms, side: THREE.DoubleSide, depthTest: m.depthTest, depthWrite: m.depthWrite, vertexShader: m.vertexShader.replace(a, b), fragmentShader: m.fragmentShader }); return n }
  for (const [i, m] of (semua.slice(0, 5) as THREE.Mesh[]).entries()) { const s = m.material as THREE.ShaderMaterial, k = new THREE.Mesh(m.geometry, i ? balik(s, 'viewMatrix * vec4(wp, 1.0)', 'viewMatrix * vec4(wp * vec3(1.0, -1.0, 1.0), 1.0)') : balik(s, 'vec4(position + uCam, 1.0)', 'vec4(position * vec3(1.0, -1.0, 1.0) + uCam, 1.0)')); if (!i) (k.material as THREE.ShaderMaterial).fragmentShader = s.fragmentShader.replace('void main(){', 'void main(){ if (d.y < 0.0) discard;'); k.frustumCulled = false; k.renderOrder = m.renderOrder + (i ? 0 : 1); scene.add(k) }
  // cakrawala: gunung api jauh dan dua pulau kaktus, dengan kembarannya
  const bawah = new THREE.Group(); bawah.scale.y = -1; scene.add(bawah); const P: Part[] = []
  for (let k = 0; k < 46; k++) { const a = (k / 46) * 6.283 + r() * 0.1, R = 5300 + r() * 500, h = 90 + r() * r() * 420; P.push({ g: new THREE.ConeGeometry(h * (2 + r()), h, 7), color: ['#6d5a86', '#7d668e', '#5d5080'][k % 3], at: [6144 + Math.cos(a) * R, h / 2 - 4, 6144 + Math.sin(a) * R], turn: [0, r() * 6, 0] }); if (h > 260) P.push({ g: new THREE.ConeGeometry(h * 0.5, h * 0.24, 7), color: '#f3e8e6', at: [6144 + Math.cos(a) * R, h * 0.885 - 4, 6144 + Math.sin(a) * R] }) }
  for (const [x, z] of [[4700, 4900], [7900, 7300]]) { for (let k = 0; k < 9; k++) { const q = 26 + r() * 40; P.push({ g: new THREE.IcosahedronGeometry(q, 1).scale(1.3, 0.5, 1), color: ['#8a5f52', '#a06d52', '#70506a'][k % 3], at: [x + (r() - 0.5) * 170, q * 0.12, z + (r() - 0.5) * 90], turn: [0, r() * 6, 0] }) } for (let k = 0; k < 34; k++) { const h = 9 + r() * 12; P.push({ g: box(2.4, h, 2.4), color: r() < 0.5 ? '#5f7a5c' : '#7d8a5a', at: [x + (r() - 0.5) * 180, 14 + h / 2, z + (r() - 0.5) * 90] }) } }
  toon(scene, uniforms, P); toon(bawah, uniforms, P)
  // selaput air: garis garam bersegi banyak di dekat jet, dan riak tipis. Sisanya bening
  const air = new THREE.Mesh(new THREE.PlaneGeometry(5200, 5200).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms, depthWrite: false, vertexShader: COMMON + 'out vec3 wp; void main(){ wp = position + vec3(uCam.x, 0.0, uCam.z); gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }',
    fragmentShader: COMMON + FRAG + /* glsl */ `in vec3 wp; out vec4 o; vec2 acak(vec2 p){ return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5); }
    void main(){ float d = length(wp - uCam); vec2 p = wp.xz / 34.0, n = floor(p), f = fract(p); float a = 9.0, b = 9.0; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(i, j), q = g + 0.15 + 0.7 * acak(n + g) - f; float l = dot(q, q); if (l < a) { b = a; a = l; } else if (l < b) b = l; }
      float tepi = sqrt(b) - sqrt(a), dekat = 1.0 - smoothstep(120.0, 760.0, d); vec4 k = texture(uBrush, wp.xz / 300.0 + uTime * 0.004);
      if (tepi < 0.05 && bayer() < dekat * 0.8) { o = vec4(${c('#fff3e4')}, 1.0); return; }
      if (bayer() < 0.1 + 0.16 * smoothstep(0.5, 0.62, k.g) * dekat) { o = vec4(haze(k.b > 0.5 ? ${c('#f7d9c0')} : ${c('#b9a4cc')}, wp, ${HAZE}.0), 1.0); return; } discard; }` })); air.frustumCulled = false; air.renderOrder = 7; scene.add(air)
  // kembaran kedua jet
  const aku = rakit(uniforms as unknown as U, { ...ALAP_DAMAR, mesin: [] }), dia = rakit(uniforms as unknown as U, CERMIN); aku.scale.setScalar(BESAR); dia.scale.setScalar(1.55); for (const g of [aku, dia]) { g.rotation.order = 'YXZ'; bawah.add(g) }
  // kain merah kusam di leher pilotnya, separuh tertutup. Hanya ada selama kokpit berhadapan dengan kokpit
  const kain = toon(scene, uniforms, [{ g: new THREE.TorusGeometry(0.24, 0.105, 6, 12).rotateX(Math.PI / 2 - 0.25).scale(1.15, 1, 1), color: '#a8322e', at: [0, 0.99, -3.72] }, { g: box(0.2, 0.56, 0.06), color: '#8c2a2a', at: [0.16, 0.82, -3.92], turn: [0.2, 0, 0.3] }], 9); kain.visible = false; (kain.material as THREE.ShaderMaterial).depthTest = false
  const v = new THREE.Vector3(), salin = (a: THREE.Object3D, b: THREE.Object3D) => { b.visible = a.visible; b.position.copy(a.position); b.rotation.copy(a.rotation); const x = a.userData.gerak ?? null, y = b.userData.gerak; if (x && y) for (const k in y) y[k].value = x[k].value }; let puff = 0
  return {
    kain, hot,
    step(cermin: THREE.Group, dt: number, jejak: boolean) {
      salin(jet.group, aku); const u = jet.u as unknown as Record<string, { value: number }>; for (const k in aku.userData.gerak) if (u[k]) aku.userData.gerak[k].value = u[k].value; salin(cermin, dia); jet.u.uGround.value.y = -4000
      if (jejak && (puff -= dt) < 0) { puff = 0.045; for (const g of [jet.group, cermin]) for (const s of [-1, 1]) { v.set(s * 7.4, 0.4, 7).applyMatrix4(g.matrixWorld); fx.trail(v); v.y = -v.y; fx.trail(v); if (Math.abs(v.y) < 15) for (let k = 0; k < 3; k++) fx.snow(v.x, 1 + Math.random() * 5, v.z, 0, 4, 0.6) } }
    },
  }
}
