// Dasar laut untuk cuplikan 6.1 dan adegannya: gelap, lampu kapal selam menyapu, dan KM Teratai yang jendelanya bercahaya. Dunia terpisah, digambar oleh renderer yang sama.
import * as THREE from 'three'
import { COMMON, FRAG, currentTheme, hot, setTheme, type Uniforms } from '../../glsl'
import { rakit } from '../../pesawat/fase3/alat'
import { BENIH, IBU, SELAM, TERATAI } from '../../pesawat/fase6/laut'
import { smooth } from '../../world'

type N = Record<string, { value: number }>
export function makeDasar(uniforms: Uniforms, /** putih langit tema biru yang sedang dipakai */ putih = 0) {
  const lama = currentTheme(); setTheme('malam'); const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(46, 16 / 9, 0.3, 600)
  const U = { ...uniforms, uCam: { value: new THREE.Vector3() }, uLampu: { value: new THREE.Vector4(0, 6, 20, 1) }, uArah: { value: new THREE.Vector3(0, 0, -1) } }
  const kubah = new THREE.Mesh(new THREE.IcosahedronGeometry(300, 3), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: U, side: THREE.BackSide, depthWrite: false, vertexShader: COMMON + 'out vec3 d; void main(){ d = position; gl_Position = projectionMatrix * viewMatrix * vec4(position + uCam, 1.0); }', fragmentShader: COMMON + FRAG + `in vec3 d; out vec4 o; void main(){ float h = normalize(d).y; float t = 0.9 + h * 2.4; o = vec4(ramp(${hot('#04101c')}, ${hot('#071a2b')}, ${hot('#0d2c42')}, ${hot('#164560')}, t), 1.0); }` })); kubah.renderOrder = -5
  // pasir: gelap, terang hanya di bawah lampu dan di dekat jendela yang bercahaya
  const g = new THREE.PlaneGeometry(420, 420, 60, 60).rotateX(-Math.PI / 2), P = g.getAttribute('position'); for (let i = 0; i < P.count; i++) P.setY(i, -4.4 + 0.9 * Math.sin(P.getX(i) * 0.09) * Math.cos(P.getZ(i) * 0.07) + 0.5 * Math.sin(P.getX(i) * 0.23 + P.getZ(i) * 0.19)); g.computeVertexNormals()
  const pasir = new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: U, vertexShader: COMMON + 'out vec3 n, wp; void main(){ n = normal; wp = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }', fragmentShader: COMMON + FRAG + `uniform vec4 uLampu; uniform vec3 uArah; in vec3 n, wp; out vec4 o; void main(){ vec3 k = wp - uLampu.xyz; float L = length(k), sorot = smoothstep(0.86, 0.985, dot(k / L, uArah)) * smoothstep(46.0, 6.0, L) * uLampu.w, dek = length(max(abs(wp.xz) - vec2(5.0, 28.0), 0.0)), emas = smoothstep(17.0, 1.0, dek); vec4 b = textureLod(uBrush, wp.xz / 60.0, 0.0); float t = 0.35 + (b.g - 0.5) * 0.9 + 0.18 * sin(wp.x * 1.4 + b.r * 6.0) + sorot * 2.6 + emas * 1.1; vec3 c = emas > sorot ? ramp(${hot('#081523')}, ${hot('#1c2a35')}, ${hot('#7a5426')}, ${hot('#c98a3a')}, t) : ramp(${hot('#081523')}, ${hot('#14293a')}, ${hot('#5f6a5c')}, ${hot('#d8cfa0')}, t); float a = bands(smoothstep(40.0, 170.0, length(wp - uCam)), 8.0); o = vec4(mix(c, ${hot('#071a2b')}, a), 1.0); }` }))
  const kapal = rakit(U as never, TERATAI), selam = rakit(U as never, SELAM), ibu = rakit(U as never, IBU), benih = rakit(U as never, BENIH); kapal.rotation.z = 0.13; kapal.position.y = -1.2; benih.visible = false; selam.rotation.order = 'YXZ'
  const sudut = new THREE.Vector3(3.2, 4.02, 18.4); ibu.position.copy(sudut); ibu.rotation.y = -0.6; ibu.scale.setScalar(1.25); kapal.add(ibu)
  // butiran yang melayang turun
  const r = Float32Array.from({ length: 260 * 3 }, () => Math.random() * 80 - 40), bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(r, 3)); const debu = new THREE.Points(bg, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: U, depthWrite: false, vertexShader: COMMON + 'void main(){ vec3 p = position; p.y -= uTime * 0.7; p.x += sin(uTime * 0.3 + position.z) * 1.2; p = uCam + mod(p - uCam + 40.0, 80.0) - 40.0; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); gl_PointSize = gl_Position.w < 14.0 ? 2.0 : 1.0; }', fragmentShader: `out vec4 o; void main(){ o = vec4(${hot('#5f8a9a')}, 1.0); }` })); debu.frustumCulled = false
  scene.add(kubah, pasir, kapal, selam, benih, debu); setTheme(lama, putih)
  const S = selam.userData.gerak as N, A = benih.userData.gerak as N, p = new THREE.Vector3(), h = new THREE.Vector3(), lerp = THREE.MathUtils.lerp
  const taruh = (x: number, y: number, z: number, yaw: number, T: number) => { selam.position.set(x, y + 0.25 * Math.sin(T * 0.9), z); selam.rotation.set(0.03 * Math.sin(T * 0.7), yaw, 0.04 * Math.sin(T * 0.8)) }
  return {
    scene, cam,
    /** adegan: temu = haluan muncul dari gelap; manifes = lengan robot di jendela; ibu = sudut geladak; tanam = benih menyentuh dasar. t dalam detik */
    atur(film: 'temu' | 'manifes' | 'ibu' | 'tanam', t: number, T: number) {
      const k = (a: number, b: number) => smooth(a, b, t); benih.visible = film === 'tanam'; S.uLampu.value = 1; S.uPutar.value = T * 5; S.uLengan.value = film === 'manifes' ? k(0.5, 2.5) : 0; ibu.visible = film !== 'temu'
      if (film === 'temu') { taruh(lerp(24, 13.5, k(0, 7)), lerp(4.5, 3.2, k(0, 7)), lerp(-52, -29, k(0, 7)), lerp(2.7, 1.95, k(1, 7)), T); cam.position.set(lerp(30, 19, k(0, 8)), lerp(7, 5.2, k(0, 8)), lerp(-58, -37, k(0, 8))); h.set(lerp(16, 2, k(0, 5)), 3.2, lerp(-40, -20, k(0, 6))) }
      else if (film === 'manifes') { taruh(9.6, 6.2, 0.5, Math.PI / 2 + 0.06, T); cam.position.set(lerp(15, 12.8, k(0, 14)), lerp(9, 7.6, k(0, 14)), lerp(-9, -5.4, k(0, 14))); h.set(6.6, 6, 0.8) }
      else if (film === 'ibu') { taruh(11, 7.2, 27, 2.25 - 0.4, T); kapal.updateMatrixWorld(true); ibu.localToWorld(p.set(0, 0.75, -0.15)); const j = lerp(6.4, 2.5, k(0, 8)), a = lerp(0.2, -0.45, k(0, 9)); cam.position.set(p.x + Math.sin(a) * j * 0.6 + 0.4, p.y + lerp(1.7, 0.55, k(0, 8)), p.z - Math.cos(a) * j); h.copy(p) }
      else { taruh(19, 5, -14, 2.2, T); const y = lerp(16, -4.1, Math.min(1, t / 3.6) ** 0.8); benih.position.set(14, y, 4); A.uAkar.value = smooth(3.7, 8, t); cam.position.set(lerp(33, 46, k(3, 8)), lerp(6, 21, k(3, 8)), lerp(-14, -30, k(3, 8))); h.set(lerp(14, 6, k(3, 7)), lerp(Math.max(-2, y), 0, k(3, 6)), 2) }
      cam.lookAt(h); const a = selam.rotation.y; U.uLampu.value.set(selam.position.x, selam.position.y + 1, selam.position.z, 1); U.uArah.value.set(-Math.sin(a), -0.26, -Math.cos(a)).normalize(); U.uCam.value.copy(cam.position)
    },
    gambar(renderer: THREE.WebGLRenderer, aspek: number) { if (cam.aspect !== aspek) cam.aspect = aspek; cam.updateProjectionMatrix(); renderer.render(scene, cam) },
  }
}
export type Dasar = ReturnType<typeof makeDasar>
