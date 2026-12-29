// Air terjun: tirai air yang jatuh dari tepi tebing ke awan, dengan kabut di kakinya. Satu mesh untuk semuanya.
import * as THREE from 'three'
import { COMMON, FRAG, c, hot, type Uniforms } from '../glsl'
import { HAZE } from '../world'
export interface Terjun { x: number; z: number; /** menghadap ke mana: 0 = selatan (+z) */ yaw: number; w: number; y1: number; y0?: number }
export function makeTerjun(scene: THREE.Scene, uniforms: Uniforms, list: Terjun[], dasar = 90) {
  const pos: number[] = [], q: number[] = [], K = 6
  for (const [i, t] of list.entries()) { const C = Math.cos(t.yaw), S = Math.sin(t.yaw), y0 = t.y0 ?? dasar, P = (u: number, k: number) => { const a = k / K, maju = 5 + 26 * Math.sqrt(a) + 9 * (1 - (2 * u - 1) ** 2), x = (u - 0.5) * t.w * (1 + 0.16 * a); return [t.x + x * C + maju * S, t.y1 + (y0 - t.y1) * a + (k ? 0 : 4), t.z - x * S + maju * C] }
    for (let k = 0; k < K; k++) for (let j = 0; j < 4; j++) { const u = j / 4, U = (j + 1) / 4; for (const [a, b] of [[u, k], [u, k + 1], [U, k + 1], [u, k], [U, k + 1], [U, k]]) { pos.push(...P(a, b)); q.push((a - 0.5) * t.w, (b / K) * (t.y1 - y0), b / K, i * 7.3) } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aQ', new THREE.Float32BufferAttribute(q, 4))
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms, side: THREE.DoubleSide,
    vertexShader: COMMON + /* glsl */ `in vec4 aQ; out vec4 q; out vec3 wp; void main(){ q = aQ; wp = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,
    fragmentShader: COMMON + FRAG + /* glsl */ `in vec4 q; in vec3 wp; out vec4 o; void main(){
      float jatuh = q.y - uTime * 78.0, a = textureLod(uBrush, vec2(q.x / 46.0 + q.w, jatuh / 520.0), 0.0).g, b = textureLod(uBrush, vec2(q.x / 17.0 + q.w, jatuh / 260.0), 0.0).b, t = (a - 0.5) * 3.2 + (b - 0.5) * 2.2 + 1.9;
      float dekat = smoothstep(140.0, 30.0, length(wp - uCam)), pinggir = smoothstep(0.0, 1.0, a + b - 0.55 + (1.0 - q.z) * 0.5); if (bayer() > pinggir * (1.0 - 0.6 * q.z * q.z) * (1.0 - 0.75 * dekat) * 1.25) discard;
      vec3 col = ramp(${c('#8d86b4')}, ${c('#c3b6d2')}, ${c('#f3e2dc')}, ${c('#fffaf0')}, t); if (t > 2.9) col = ${hot('#fffdf4')}; o = vec4(haze(col, wp, ${HAZE}.0), 1.0); }` }))
  m.frustumCulled = false; m.renderOrder = 3; scene.add(m); return m
}
