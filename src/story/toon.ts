// Benda buatan tangan: satu mesh dari banyak bagian, diarsir seperti jet, dengan damar yang bisa merambat di atasnya.
import * as THREE from 'three'
import { COMMON, FRAG, HOT_AMBER, hot, isEvening, isNight, isStorm, type Uniforms } from '../glsl'
import { HAZE } from '../world'

export type V3 = [number, number, number]
export interface Part { g: THREE.BufferGeometry; color?: string; /** 1 = damar, 0 = benda biasa, 2 = menyala sendiri */ glow?: number; at?: V3; turn?: V3; /** saat muncul 0..1 di sepanjang benda ini */ grow?: boolean }
export const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d)
/** satu mesh dari banyak bagian, diarsir seperti jet: bidang datar dengan tepi di-dither */
export function toon(scene: THREE.Object3D, uniforms: Uniforms, parts: Part[], order = 2) {
  const pos: number[] = [], nrm: number[] = [], col: number[] = [], info: number[] = []
  for (const p of parts) {
    const g = (p.g.index ? p.g.toNonIndexed() : p.g).clone(); if (p.turn) { g.rotateX(p.turn[0]); g.rotateY(p.turn[1]); g.rotateZ(p.turn[2]) } if (p.at) g.translate(...p.at)
    const P = g.getAttribute('position'), n = g.getAttribute('normal'), uv = g.getAttribute('uv'), k = [1, 3, 5].map(i => parseInt((p.color ?? '#ffffff').slice(i, i + 2), 16) / 255)
    for (let i = 0; i < P.count; i++) { pos.push(P.getX(i), P.getY(i), P.getZ(i)); nrm.push(n.getX(i), n.getY(i), n.getZ(i)); col.push(...k); info.push(p.glow ?? 0, p.grow && uv ? uv.getX(i) : 0) }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setAttribute('aCol', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('aInfo', new THREE.Float32BufferAttribute(info, 2))
  const u = { ...uniforms, uGrow: { value: 1 }, uWrap: { value: 0 } }, m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: u, side: THREE.DoubleSide,
    vertexShader: COMMON + /* glsl */ `in vec3 aCol; in vec2 aInfo; out vec3 n, wp, op; flat out vec3 col; flat out float glow; out float gt; void main(){ op = position; col = aCol; glow = aInfo.x; gt = aInfo.y; n = mat3(modelMatrix) * normal; wp = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }`,
    fragmentShader: COMMON + FRAG + HOT_AMBER + /* glsl */ `uniform float uGrow, uWrap; in vec3 n, wp, op; flat in vec3 col; flat in float glow; in float gt; out vec4 o;
    void main(){
      if (gt > uGrow) discard; vec3 N = normalize(n); if (dot(N, uCam - wp) < 0.0) N = -N; float t = dot(N, L) * 1.7 + 1.25 + N.y * 0.45 + (texture(uBrush, (op.xy + op.z) / 40.0).r - 0.5) * 0.6; vec3 k;
      if (glow > 1.5) k = col; else if (glow > 0.5) k = N.y < -0.35 ? ${hot('#7a3a12')} : amber(t + 0.35 + 0.3 * sin(uTime * 1.4 + (op.x + op.y) * 0.12)); else { k = ramp(col * 0.45, col * 0.72, col, mix(col, vec3(1.0, 0.95, 0.85), 0.4), t); ${isEvening() ? 'k = dim(k);' : isStorm() ? 'k = gloom(k);' : isNight() ? 'k = dusk(k);' : ''} }
      // damar yang merambat di badannya
      if (uWrap > 0.0) { float w = texture(uBrush, vec2(op.x + op.y * 0.7, op.z) / 46.0).g * 0.75 + 0.25 * texture(uBrush, op.zy / 17.0).b, e = uWrap * 1.15 - w; if (e > 0.0) k = e < 0.025 ? ${hot('#fff0b8')} : amber(t + 0.4); }
      o = vec4(haze(k, wp, ${HAZE}.0), 1.0);
    }`,
  })); m.frustumCulled = false; m.renderOrder = order; scene.add(m)
  return Object.assign(m, { grow: u.uGrow, wrap: u.uWrap })
}
/** untaian damar: pangkal dan ujungnya melebar seperti getah yang menempel */
export const strand = (a: V3, b: V3, r: number, sag = 6): THREE.BufferGeometry => {
  const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), mid = (t: number) => p.clone().lerp(q, t).add(new THREE.Vector3(Math.sin(t * 9 + a[1]) * r * 0.5, -sag * 4 * t * (1 - t), 0))
  const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0, 0.2, 0.4, 0.6, 0.8, 1].map(mid)), 18, r, 6), P = g.getAttribute('position'), n = g.getAttribute('normal'), uv = g.getAttribute('uv')
  // pangkal dan ujungnya melebar, seperti getah yang menempel
  for (let i = 0; i < P.count; i++) { const t = uv.getX(i), w = 1 + 1.6 * (Math.max(0, 1 - t * 6) ** 2 + Math.max(0, 1 - (1 - t) * 6) ** 2); P.setXYZ(i, P.getX(i) + n.getX(i) * r * (w - 1), P.getY(i) + n.getY(i) * r * (w - 1), P.getZ(i) + n.getZ(i) * r * (w - 1)) }
  return g
}
