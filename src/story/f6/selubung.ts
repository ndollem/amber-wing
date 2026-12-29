// Selubung damar yang membungkus jet: lapisan bening dari pola titik, dengan cahaya yang berdenyut pelan di dalamnya. Denyut itu milik orang yang tidur di dalam.
import * as THREE from 'three'
import { COMMON, FRAG, HOT_AMBER, hot, type Uniforms } from '../../glsl'

export function makeSelubung(scene: THREE.Scene, uniforms: Uniforms, max: number) {
  const geo = new THREE.IcosahedronGeometry(1, 3), P = geo.getAttribute('position') as THREE.BufferAttribute
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = 1 + 0.09 * Math.sin(x * 5 + z * 3) + 0.07 * Math.sin(y * 7 + x * 2); P.setXYZ(i, x * k, (y < 0 ? y * 0.8 : y) * k, z * k) } geo.computeVertexNormals()
  const pool = Array.from({ length: max }, () => {
    const u = { ...uniforms, uTumbuh: { value: 0 }, uPh: { value: Math.random() * 6 } }, m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: u, side: THREE.DoubleSide, transparent: true, depthWrite: false,
      vertexShader: COMMON + 'uniform float uTumbuh; out vec3 n, wp, op; void main(){ op = position; n = mat3(modelMatrix) * normal; wp = (modelMatrix * vec4(position * uTumbuh, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }',
      fragmentShader: COMMON + FRAG + HOT_AMBER + /* glsl */ `uniform float uPh; in vec3 n, wp, op; out vec4 o; void main(){ vec3 N = normalize(n), V = normalize(uCam - wp); float r = 1.0 - abs(dot(N, V)), d = pow(max(0.0, sin(uTime * 1.5 + uPh)), 6.0);
        float w = texture(uBrush, op.xy * 0.21 + op.z * 0.13).g; float t = 0.6 + r * 1.9 + dot(N, L) * 0.7 + (w - 0.5) * 1.4 + d * 0.9; if (bayer() > 0.24 + r * 0.75 + d * 0.16) discard; vec3 col = amber(t); if (r > 0.86) col = ${hot('#fff0b8')}; o = vec4(col, 1.0); }` }))
    m.frustumCulled = false; m.renderOrder = 6; m.visible = false; scene.add(m); return { m, u }
  })
  return {
    /** i = nomor selubung, tumbuh 0..1, ukuran x, y, z dalam meter */
    taruh(i: number, pos: THREE.Vector3 | null, yaw = 0, tumbuh = 1, ukuran: [number, number, number] = [19, 11, 19]) { const s = pool[i]; if (!s) return; s.m.visible = !!pos; if (!pos) return; s.m.position.copy(pos); s.m.rotation.y = yaw; s.m.scale.set(...ukuran); const k = Math.min(1, tumbuh); s.u.uTumbuh.value = k + 0.25 * Math.sin(k * Math.PI) },
    max,
  }
}
