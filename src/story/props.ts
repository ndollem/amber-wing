// Bangunan dan benda kecil dari balok: satu mesh untuk semuanya, diarsir dengan palet dan kabut yang sama dengan medan.
import * as THREE from 'three'
import { COMMON, FRAG, isEvening, isNight, isStorm, type Uniforms } from '../glsl'
import { HAZE } from '../world'

/** pusat balok, ukuran, putaran (searah yaw jet), warna */
export interface Box { x: number; y: number; z: number; w: number; h: number; d: number; yaw?: number; color: string; /** atap pelana: sisi atas menyempit ke 0..1 */ taper?: number; /** berkibar */ wave?: boolean; /** menyala, tidak ikut arsir */ lit?: boolean }

export function makeProps(scene: THREE.Scene, uniforms: Uniforms, list: Box[]) {
  const pos: number[] = [], nrm: number[] = [], col: number[] = [], fx: number[] = []
  const e1 = new THREE.Vector3(), e2 = new THREE.Vector3()
  for (const b of list) {
    const t = b.taper ?? 1, c = Math.cos(b.yaw ?? 0), s = Math.sin(b.yaw ?? 0), rgb = [1, 3, 5].map(i => parseInt(b.color.slice(i, i + 2), 16) / 255)
    const V = [[-1, -1, 1], [1, -1, 1], [t, 1, 1], [-t, 1, 1], [-1, -1, -1], [1, -1, -1], [t, 1, -1], [-t, 1, -1]].map(([x, y, z]) => { const px = (x * b.w) / 2, pz = (z * b.d) / 2; return new THREE.Vector3(b.x + px * c + pz * s, b.y + (y * b.h) / 2, b.z - px * s + pz * c) })
    for (const f of [[0, 1, 2, 3], [5, 4, 7, 6], [4, 0, 3, 7], [1, 5, 6, 2], [3, 2, 6, 7], [4, 5, 1, 0]]) {
      const n = e1.subVectors(V[f[2]], V[f[0]]).cross(e2.subVectors(V[f[3]], V[f[1]])).normalize()
      for (const k of [0, 1, 2, 0, 2, 3]) { V[f[k]].toArray(pos, pos.length); nrm.push(n.x, n.y, n.z); col.push(...rgb); fx.push(b.wave && [1, 2, 5, 6].includes(f[k]) ? 1 : 0, b.lit ? 1 : 0) }
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setAttribute('aCol', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('aFx', new THREE.Float32BufferAttribute(fx, 2))
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8,
    vertexShader: COMMON + /* glsl */ `
    in vec3 aCol; in vec2 aFx; out vec3 n, wp; flat out vec3 col; flat out float glow;
    void main(){ col = aCol; glow = aFx.y; n = mat3(modelMatrix) * normal; wp = (modelMatrix * vec4(position, 1.0)).xyz; wp.y += aFx.x * sin(uTime * 7.0 + wp.x) * 1.2; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }`,
    fragmentShader: COMMON + FRAG + /* glsl */ `
    in vec3 n, wp; flat in vec3 col; flat in float glow; out vec4 o;
    void main(){
      if (glow > 0.5) { o = vec4(col, 1.0); return; }
      float t = clamp(dot(n, L), 0.0, 1.0) * 2.1 + 0.5 + 0.35 * n.y + (texture(uBrush, (wp.xz + wp.y) / 90.0).b - 0.5) * 0.8;
      vec3 k = ramp(col * vec3(0.45, 0.42, 0.58), col * vec3(0.72, 0.68, 0.78), col, mix(col, vec3(1.0, 0.94, 0.8), 0.35), t);
      ${isNight() ? 'k = dusk(k);' : isStorm() ? 'k = gloom(k);' : isEvening() ? 'k = dim(k);' : ''}
      o = vec4(haze(k, wp, ${HAZE}.0), 1.0);
    }`,
  }))
  m.frustumCulled = false; m.renderOrder = 2; scene.add(m)
  return m
}
