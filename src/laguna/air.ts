// Air laguna untuk halaman usulan, dan cipratan Walet. Cipratannya bisa dipakai di game; airnya tidak, karena game sudah punya laut sendiri.
import * as THREE from 'three'
import { COMMON, FRAG, c, type Uniforms } from '../glsl'

export function air(ke: THREE.Object3D, uniforms: Uniforms) {
  const u = { ...uniforms, uMaju: { value: 0 }, uLaju: { value: 0 }, uJejak: { value: new THREE.Vector4(1.6, -3, 0, 0.8) } }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: u,
    vertexShader: COMMON + 'out vec3 wp; void main(){ wp = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }',
    fragmentShader: COMMON + FRAG + /* glsl */ `uniform float uMaju, uLaju; uniform vec4 uJejak; in vec3 wp; out vec4 o;
    void main(){
      vec2 p = wp.xz - vec2(0.0, uMaju); float a = texture(uBrush, p * vec2(0.4, 1.0) / 90.0 + uTime * 0.004).g, b = texture(uBrush, p.yx * vec2(1.0, 0.35) / 34.0 - uTime * 0.007).r, d = length(wp - uCam);
      vec3 k = ramp(${c('#1f5476')}, ${c('#2b7391')}, ${c('#3f97a6')}, ${c('#8fd0c4')}, 0.5 + a * 1.4 + b * 0.9 + smoothstep(40.0, 260.0, d) * 0.5);
      if (b > 0.7 && a > 0.52) k = ${c('#f3e2c8')};
      // jejak buih di belakang kedua pelampung, melebar ke belakang
      if (uJejak.z > 0.0) { float z = wp.z - uJejak.y, x = abs(wp.x), l = uJejak.w + max(0.0, z) * 0.075, q = abs(x - uJejak.x), n = texture(uBrush, vec2(p.x / 9.0, p.y / 30.0)).b;
        if (z > 0.0 && q < l * (0.55 + n)) { float isi = uJejak.z * exp(-z / (6.0 + 70.0 * uLaju)); if (n + isi * 0.9 > 0.72) k = n > 0.5 ? ${c('#ffffff')} : ${c('#bfe6df')}; } }
      // riak melingkar saat terapung diam
      if (uLaju < 0.02 && uJejak.z >= 0.0) { float r = length(vec2(abs(wp.x) - uJejak.x, max(0.0, abs(wp.z + 0.3) - 3.2))); if (r > 0.75 && r < 6.0 && r < 4.2 && fract(r * 0.7 - uTime * 0.35) < 0.13) k = ${c('#a9dcd2')}; }
      o = vec4(haze(k, wp, 1500.0), 1.0);
    }` })); m.frustumCulled = false; m.renderOrder = 1; ke.add(m)
  return Object.assign(m, { u })
}

const BUTIR = 190
/** cipratan dari dua titik sentuh. Tanpa simpanan keadaan: letaknya dihitung dari waktu, jadi bisa digeser maju mundur */
export function ciprat(ke: THREE.Object3D, uniforms: Uniforms) {
  const g = new THREE.InstancedBufferGeometry(), dasar = new THREE.IcosahedronGeometry(1, 0), biji = new Float32Array(BUTIR * 4); g.setAttribute('position', dasar.getAttribute('position')); g.setAttribute('normal', dasar.getAttribute('normal'))
  for (let i = 0; i < BUTIR * 4; i++) biji[i] = (Math.sin(i * 127.1 + 3.7) * 43758.5453) % 1; for (let i = 0; i < biji.length; i++) biji[i] = Math.abs(biji[i]); g.setAttribute('aBiji', new THREE.InstancedBufferAttribute(biji, 4)); g.instanceCount = BUTIR
  const u = { ...uniforms, uKuat: { value: 0 }, uTitik: { value: new THREE.Vector4(2.75, 0, 0, 1) } }, m = new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: u,
    vertexShader: COMMON + /* glsl */ `in vec4 aBiji; uniform float uKuat; uniform vec4 uTitik; out vec3 n, wp, op; out float umur;
    void main(){ float s = aBiji.x < 0.5 ? -1.0 : 1.0, t = fract(uTime * (0.9 + aBiji.y * 0.5) + aBiji.z); umur = t; float keluar = (0.4 + aBiji.w * 1.7) * s * (aBiji.y > 0.35 ? 1.0 : -0.5);
      vec3 p = vec3(uTitik.x * s + keluar * t * 2.6, (2.6 + aBiji.w * 3.4) * t * 1.3 * (1.0 - t), uTitik.z + aBiji.z * 1.4 + t * (9.0 + 8.0 * aBiji.y)) * vec3(1.0, uKuat, 1.0); p.y += uTitik.y;
      float r = (0.12 + 0.75 * sin(t * 2.9)) * (0.35 + aBiji.y * 0.85) * smoothstep(0.0, 0.25, uKuat) * uTitik.w; op = position + aBiji.xyz * 7.0; n = mat3(modelMatrix) * normal; wp = (modelMatrix * vec4(p + position * r * vec3(1.0, 0.8, 1.7), 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }`,
    fragmentShader: COMMON + FRAG + /* glsl */ `in vec3 n, wp, op; in float umur; out vec4 o; void main(){ if (texture(uBrush, op.xy * 0.03 + op.z * 0.021).g < 0.34 + umur * 0.34) discard; o = vec4(ramp(${c('#7fb9c4')}, ${c('#b9e0dc')}, ${c('#f1f6ec')}, ${c('#ffffff')}, dot(normalize(n), L) * 1.6 + 1.7), 1.0); }` })); m.frustumCulled = false; m.renderOrder = 5; ke.add(m)
  return Object.assign(m, { u, segitiga: BUTIR * 20 })
}
