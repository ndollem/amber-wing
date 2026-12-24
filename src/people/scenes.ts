// Dua gambar uji adegan (?mode=tokoh&adegan=1.1 atau 1.5): membuktikan tokoh, pose, dan kamera menyatu dengan dunia game.
// Bukan sistem cutscene; itu tugas T4. Panggungnya (aspal, hujan) sengaja sederhana.
import * as THREE from 'three'
import { COMMON, FRAG, c, makeUniforms, type Uniforms } from '../glsl'
import { makeJet, RES } from '../jet'
import { makeSea } from '../sea'
import { makeSky } from '../sky'
import { makeTerrain } from '../terrain'
import { HAZE, buildWorld, rng } from '../world'
import { makeActor } from './actor'
import { POSES } from './poses'

/** panggung di atas laut dangkal: tidak ada pohon yang menembus aspal */
const SPOT = { x: 2050, z: 9700, y: 9 }
const sunYaw = Math.atan2(0.42, 0.78) // arah pandang ke matahari: -sin, -cos

function tarmac(uniforms: Uniforms, wet: number) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(420, 420).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: { ...uniforms, uWet: { value: wet }, uO: { value: new THREE.Vector3(SPOT.x, SPOT.y, SPOT.z) } },
    vertexShader: COMMON + 'out vec3 wp; void main(){ wp = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }',
    fragmentShader: COMMON + FRAG + /* glsl */ `
    uniform float uWet; uniform vec3 uO; in vec3 wp; out vec4 o;
    void main(){
      vec2 p = wp.xz - uO.xz; float d = length(wp - uCam);
      vec4 a = texture(uBrush, p / 38.0), b = texture(uBrush, p / 7.0);
      float t = 1.35 + (a.g - 0.5) * 1.6 + (b.r - 0.5) * (d < 30.0 ? 1.3 : 0.4) + (b.a - 0.5) * (d < 5.0 ? 0.9 : 0.0);
      vec3 V = normalize(wp - uCam), R = reflect(V, vec3(0.0, 1.0, 0.0)); float g = pow(1.0 - abs(V.y), 5.0);
      t += g * 1.4 * smoothstep(0.2, 0.95, dot(normalize(V.xz), normalize(SUN.xz)));
      vec3 col = ramp(${c('#2f2d47')}, ${c('#4b4562')}, ${c('#736a85')}, ${c('#c39a94')}, t);
      vec2 j = abs(fract(p / 7.5) - 0.5) * 7.5; if (min(3.75 - j.x, 3.75 - j.y) < 0.035 + d * 0.0012 && d < 90.0) col = ${c('#2b2943')};
      float pud = a.b + (a.g - 0.5) * 0.6;
      if (uWet > 0.5) { // aspal basah: genangan memantulkan langit dan tokoh (lubang dither memperlihatkan cermin di bawahnya)
        vec2 rp = p * 1.4; vec2 ce = floor(rp) + 0.5; float h = fract(sin(dot(ce, vec2(12.99, 78.23))) * 43758.5), ring = abs(length(rp - ce - (h - 0.5) * 0.5) - fract(h * 7.0 + 0.3) * 0.42);
        bool drop = ring < 0.022 + d * 0.003 && h > 0.35 && d < 14.0;
        col = ramp(${c('#1f1d35')}, ${c('#34304c')}, ${c('#544c69')}, ${c('#a07f86')}, t - 0.35);
        if (pud > 0.47) { if (!drop && d < 14.0 && bayer() > 0.4) discard; col = mix(skyBase(R), ${c('#3a3452')}, 0.6); }
        if (drop) col = ${c('#d9b7a4')};
      }
      o = vec4(haze(col, wp, ${HAZE}.0), 1.0);
    }`,
  }))
  m.position.set(SPOT.x, SPOT.y, SPOT.z); return m
}
const flat = (hex: string) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `precision highp float; out vec4 o; void main(){ o = vec4(${c(hex)}, 1.0); }` })
/** satu bidang selayar penuh; isi = kode yang mengisi `o` dari `q` (0..1) dan `px` (pixel) */
function veil(uniforms: Uniforms, main: string, order: number, multiply = false) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms, transparent: true, depthTest: false, depthWrite: false, ...(multiply ? { blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.ZeroFactor } : {}),
    vertexShader: 'out vec2 q; void main(){ q = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: COMMON + FRAG + `in vec2 q; out vec4 o; void main(){ vec2 px = gl_FragCoord.xy; ${main} }`,
  }))
  m.frustumCulled = false; m.renderOrder = order; return m
}

export function startScene(id: string) {
  const W = 640, H = 360, renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }), el = renderer.domElement, num = (k: string, d: number) => Number(new URLSearchParams(location.search).get(k) ?? d)
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.setPixelRatio(1); renderer.setSize(W, H, false); RES.set(W, H)
  el.style.cssText = 'position:fixed;left:0;top:0;width:1280px;height:720px'; document.body.append(el)
  const world = buildWorld(), uniforms = makeUniforms(world), scene = new THREE.Scene(), rain = id === '1.5'
  uniforms.uTime.value = 7
  makeSky(scene, uniforms); makeSea(scene, uniforms); const terrain = makeTerrain(scene, world, uniforms)
  scene.add(tarmac(uniforms, rain ? 1 : 0))
  const cam = new THREE.PerspectiveCamera(rain ? 25 : 50, W / H, 0.06, 16000), yaw = sunYaw + num('putar', rain ? 0.55 : -0.5)
  /** panggung: x = kanan, d = menjauh dari kamera, searah pandangan ke matahari */
  const at = (x: number, d: number, y = 0) => new THREE.Vector3(SPOT.x + Math.cos(yaw) * x - Math.sin(yaw) * d, SPOT.y + y, SPOT.z - Math.sin(yaw) * x - Math.cos(yaw) * d)
  const actor = (n: Parameters<typeof makeActor>[1], x: number, d: number, face: number) => { const a = makeActor(uniforms, n, RES); a.group.position.copy(at(x, d)); a.group.rotation.y = yaw + face; a.u.uFloor.value = SPOT.y; scene.add(a.group); return a }
  const park = (x: number, d: number, face: number, burn = 0) => { // jet terparkir di atas roda sederhana
    const j = makeJet(scene, uniforms, false), s = j.group.scale.x; j.group.position.copy(at(x, d, 3.3)); j.group.rotation.set(0, yaw + face, 0); j.u.uBurn.value = burn; j.u.uGround.value.set(0, SPOT.y, 0); j.trail.visible = j.reticle.visible = false
    for (const c of j.group.children) if (c.renderOrder === 3) c.visible = false
    for (const [lx, lz] of [[0, -5.2], [1.6, 2.2], [-1.6, 2.2]]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.5, 0.14), flat('#8e8aa3')), wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.24, 10).rotateZ(Math.PI / 2), flat('#1d1b31')); leg.position.set(lx, -1.0, lz); wheel.position.set(lx, -3.3 / s + 0.28, lz); j.group.add(leg, wheel) }
    return j
  }
  const LP = Math.PI // menghadap kamera

  if (!rain) {
    // 1.1: kamera menempel di aspal. Sepatu senior seperti pilar, Raka di kiri menjulang, Bayu kecil di sela-selanya
    const raka = actor('raka', -0.62, 1.98, LP - 0.2); raka.pose({ ...POSES.belakang, head: [0.1, 0.12, 0] }, 0); raka.mood('senyum'); raka.u.uGaze.value.set(-0.2, -0.7); raka.wind(0.9)
    const a = actor('figuran', 1.1, 1.14, LP + 0.1), b = actor('figuran', 1.22, 4.5, LP + 0.3); a.pose('santai', 0); b.pose('tegap', 0)
    const bayu = actor('bayu', 0.62, 8.2, LP + 0.05); bayu.pose('saku', 0); for (const p of [raka, a, b, bayu]) p.u.uKey.value = 0.55
    for (let i = 0; i < 4; i++) park(-26 + i * 24, 46 + i * 9, LP + 0.55)
    cam.position.copy(at(0.05, 0, 0.16)); cam.lookAt(at(0.06, 3, 1.3))
    // daun merah beterbangan
    const R = rng(4), pos: number[] = [], col: number[] = []
    for (let i = 0; i < 70; i++) { const d = 2.4 + R() * 16, p = at((R() - 0.5) * d * 1.7, d, 0.05 + R() * d * 0.75), s = 0.035 + R() * 0.03, u = new THREE.Vector3().randomDirection().multiplyScalar(s), v = new THREE.Vector3().randomDirection().multiplyScalar(s); for (const q of [u.clone().add(v), u.clone().sub(v), u.clone().add(v).negate(), u.clone().add(v), u.clone().add(v).negate(), v.clone().sub(u)]) { pos.push(p.x + q.x, p.y + q.y, p.z + q.z); col.push(i % 3) } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(col, 1))
    scene.add(new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, vertexShader: 'in float aK; flat out float k; void main(){ k = aK; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `precision highp float; flat in float k; out vec4 o; void main(){ o = vec4(k < 0.5 ? ${c('#e0341f')} : k < 1.5 ? ${c('#93303f')} : ${c('#ee8c38')}, 1.0); }` })))
  } else {
    // 1.5: hujan. Keduanya berlutut, kamera sejajar mata
    const raka = actor('raka', -0.34, 3.05, -Math.PI / 2 - 0.85), bayu = actor('bayu', 0.36, 3.1, Math.PI / 2 + 0.5)
    raka.pose('ambruk', 0); raka.mood('sedih'); raka.wind(0); bayu.pose('rangkul', 0)
    for (const a of [raka, bayu]) { // cermin di genangan
      a.u.uKey.value = 0.4; a.shadow.visible = false
      if (num('kosong', 0)) { a.group.visible = false; continue } // hanya latar, untuk gambar konsep
      const m = a.group.clone(); m.scale.y *= -1; m.position.y = SPOT.y - 0.002; m.children.forEach(k => { k.frustumCulled = false }); scene.add(m)
    }
    park(-21, 52, LP - 0.9); park(24, 60, LP + 1.0)
    const deep = new THREE.Mesh(new THREE.PlaneGeometry(260, 260).rotateX(-Math.PI / 2), flat('#7a5a6c')); deep.position.copy(at(0, 5, -3)); scene.add(deep) // warna dasar genangan
    cam.position.copy(at(0.02, 0, 0.93)); cam.lookAt(at(0.02, 3, 0.84))
    // badai: awan gelap di atas, sisa cahaya amber di cakrawala. Tokoh digambar sesudahnya supaya tetap terbaca
    scene.add(veil(uniforms, `float n = textureLod(uBrush, vec2(q.x * 0.9, q.y * 0.5) + 0.13, 0.0).g; float k = smoothstep(0.42, 0.78, q.y + (n - 0.5) * 0.5); k = floor(k * 5.0 + bayer() - 0.5) / 5.0; o = vec4(mix(${c('#d9a08c')}, ${c('#4a4068')}, clamp(k, 0.0, 1.0)), 1.0);`, 6, true))
    scene.traverse(o => { if (o instanceof THREE.Mesh && [raka, bayu].some(a => o.parent === a.group)) { o.renderOrder = 7; (o.material as THREE.Material).transparent = true } })
    // lampu landasan dan hujan miring
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 5), flat(i % 3 ? '#ffe39a' : '#ff6a3c')); l.position.copy(at(s * 9, 16 + i * 9, 0.25)); l.renderOrder = 6.5; (l.material as THREE.Material).transparent = true; scene.add(l) }
    scene.add(veil(uniforms, `float s = 0.0; for (int i = 0; i < 3; i++) { float f = float(i), w = 23.0 + f * 17.0; vec2 p = vec2(px.x + px.y * 0.28, px.y); float c = floor(p.x / w), h = fract(sin(c * 91.7 + f * 13.1) * 4375.85), L = 26.0 + 30.0 * h; float y = fract((p.y + h * 700.0) / (120.0 + 60.0 * h)) * (120.0 + 60.0 * h); if (floor(mod(p.x, w)) == floor(h * w) && y < L) s = 1.0; } if (s < 0.5 || bayer() < 0.35) discard; o = vec4(${c('#cdbccb')}, 1.0);`, 20))
  }
  cam.updateProjectionMatrix(); cam.updateMatrixWorld(); uniforms.uCam.value.copy(cam.position); terrain(cam.position)
  renderer.render(scene, cam)
  document.body.dataset.ready = JSON.stringify({ adegan: id, segitiga: renderer.info.render.triangles, calls: renderer.info.render.calls })
}
