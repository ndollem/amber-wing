// Benda khas 6.5: benih terakhir yang jatuh, akar emas yang menjalar di laut dari pulau ke pulau, payung lima benang, dan satu titik cahaya yang turun dari puncak langit.
import * as THREE from 'three'
import { COMMON, FRAG, hot, type Uniforms } from '../../glsl'
import { BENIH } from '../../pesawat/fase6/laut'
import { PAYUNG } from '../../pesawat/fase6/orbit'
import { benda } from '../f6/rupa'

const LEBAR = 5200
export function makeAkhir(scene: THREE.Scene, uniforms: Uniforms) {
  const benih = benda(scene, uniforms, BENIH, 2.6), payung = benda(scene, uniforms, PAYUNG, 5, 1), uA = { ...uniforms, uAsal: { value: new THREE.Vector2() }, uJauh: { value: 0 } }
  // akar: garis berliku dari titik jatuhnya, ujungnya paling terang, lalu tinggal berpendar
  const akar = new THREE.Mesh(new THREE.PlaneGeometry(LEBAR, LEBAR).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: uA, transparent: true, depthWrite: false,
    vertexShader: COMMON + 'out vec3 wp; void main(){ wp = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }',
    fragmentShader: COMMON + FRAG + /* glsl */ `uniform vec2 uAsal; uniform float uJauh; in vec3 wp; out vec4 o;
      void main(){ vec2 p = wp.xz - uAsal; float d = length(p); if (d > uJauh || hAt(wp.xz) > 1.0) discard;
        vec4 q = texture(uBrush, wp.xz / 900.0), s = texture(uBrush, wp.zx / 260.0); float a = atan(p.y, p.x) + (q.g - 0.5) * 1.5 + (s.g - 0.5) * 0.35, n = floor(clamp(log2(max(d, 120.0) / 120.0), 0.0, 4.0)), cabang = 9.0 * exp2(n);
        float g = abs(fract(a / 6.28318 * cabang) - 0.5) * 6.28318 / cabang * d, lebar = 5.0 + 5.0 * q.b + d * 0.0022, ujung = smoothstep(260.0, 0.0, uJauh - d), jauh = distance(wp, uCam), pudar = (1.0 - smoothstep(900.0, 2600.0, jauh) * 0.85) * (1.0 - smoothstep(${(LEBAR * 0.3).toFixed(1)}, ${(LEBAR * 0.5).toFixed(1)}, d));
        float alir = step(fract(d / 190.0 - uTime * 0.7), 0.14), k = g < lebar ? 1.0 : 0.3 * (1.0 - smoothstep(lebar, lebar * 6.0, g)) + ujung * 0.3; if (bayer() > k * pudar) discard;
        o = vec4(g < lebar ? (ujung > 0.4 || alir > 0.5 ? ${hot('#fff6d0')} : ${hot('#ffc04a')}) : ${hot('#e8922c')}, 1.0); }` })); akar.position.y = 1.8; akar.renderOrder = 4; akar.visible = false; scene.add(akar)
  const bola = new THREE.IcosahedronGeometry(1, 3), inti = new THREE.Mesh(bola, new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(1, 0.97, 0.82, THREE.LinearSRGBColorSpace), toneMapped: false })), pijar = new THREE.Mesh(bola, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms, transparent: true, depthWrite: false,
    vertexShader: COMMON + 'out vec3 n, w; void main(){ n = normalize(mat3(modelMatrix) * normal); w = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }',
    fragmentShader: COMMON + FRAG + `in vec3 n, w; out vec4 o; void main(){ float k = pow(max(0.0, dot(normalize(n), normalize(uCam - w))), 2.4); if (bayer() > k * 0.9) discard; o = vec4(k > 0.6 ? ${hot('#fff0b8')} : ${hot('#ffc04a')}, 1.0); }` }))
  pijar.scale.setScalar(5); const cahaya = new THREE.Group(); cahaya.add(inti, pijar); inti.renderOrder = 7; pijar.renderOrder = 6; cahaya.visible = false; scene.add(cahaya)
  const sembunyi = () => { benih.g.visible = payung.g.visible = akar.visible = cahaya.visible = false }; sembunyi()
  return { benih: benih.g, payung, akar, cahaya, pijar, sembunyi, /** menjalar 0..1 dari titik ini */ jalar(x: number, z: number, k: number) { akar.visible = k > 0; akar.position.x = x; akar.position.z = z; uA.uAsal.value.set(x, z); uA.uJauh.value = k * LEBAR * 0.5 } }
}
