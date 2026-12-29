// Langit misi 6.5: malam terakhir, matahari putih yang terlalu besar, dan langit yang berubah dari biru yang menyakitkan menjadi warna madu.
import * as THREE from 'three'
import { COMMON, FRAG, hot, type Uniforms } from '../../glsl'

export function makeFajar(scene: THREE.Object3D, uniforms: Uniforms) {
  const u = { /** 0..1: silau putih kebiruan yang menyebar dari ufuk */ uSilau: { value: 0 }, /** 0..1: segaris jingga di timur */ uGaris: { value: 0 }, /** tinggi matahari */ uNaik: { value: -0.2 }, /** cincin: 1 lebar, 0 setipis rambut */ uSisa: { value: 0.1 } }
  const m = new THREE.Mesh(new THREE.IcosahedronGeometry(100, 4), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...uniforms, ...u }, side: THREE.BackSide, depthTest: false, depthWrite: false, vertexShader: COMMON + 'out vec3 d; void main(){ d = position; gl_Position = projectionMatrix * viewMatrix * vec4(position + uCam, 1.0); }',
    fragmentShader: COMMON + FRAG + /* glsl */ `uniform float uSilau, uGaris, uNaik, uSisa; in vec3 d; out vec4 o;
    void main(){ vec3 v = normalize(d), S = normalize(vec3(SUN.x, 0.11 + uNaik * 0.24, SUN.z)), r = normalize(cross(S, vec3(0.0, 1.0, 0.0))), k = cross(r, S); vec2 q = vec2(dot(v, r), dot(v, k)); float L = length(q); bool muka = dot(v, S) > 0.0; float R = 0.15, W = R * mix(1.05, 1.9, uSisa);
      if (muka && L < R) { o = vec4(textureLod(uBrush, q * 1.6 + uTime * 0.004, 0.0).g > 0.62 ? ${hot('#fff6d8')} : ${hot('#ffffff')}, 1.0); return; }
      if (muka && abs(L - W) < max(fwidth(L) * 1.0, 0.0016) && uNaik > -0.19) { o = vec4(${hot('#ffb03a')}, 1.0); return; }
      if (muka && L < R * 1.7 && bayer() < 0.9 - (L / R - 1.0) * 1.25) { o = vec4(${hot('#fff8e6')}, 1.0); return; }
      float dekat = dot(normalize(v.xz + 1e-5), normalize(SUN.xz)) * 0.5 + 0.5, tepi = v.y * (2.1 - 1.2 * dekat);
      float s = uSilau * 1.25 - tepi * 0.7; if (s > 0.0 && bayer() < s * 1.4) { o = vec4(tepi < 0.12 ? ${hot('#f4fbff')} : tepi < 0.3 ? ${hot('#c3e2f6')} : tepi < 0.55 ? ${hot('#86bfe8')} : ${hot('#4f90d2')}, 1.0); return; }
      if (uGaris > 0.0 && v.y < 0.13 && dekat > 0.72 && bayer() < uGaris * (1.0 - v.y / 0.13) * smoothstep(0.72, 0.95, dekat)) { o = vec4(v.y < 0.03 ? ${hot('#ffb45a')} : v.y < 0.07 ? ${hot('#e8784a')} : ${hot('#a8506a')}, 1.0); return; }
      if (uGaris > 0.0 && uSilau < 0.3) { vec3 c = floor(v * 170.0); float h = fract(sin(dot(c, vec3(12.9, 78.2, 37.7))) * 43758.5); if (h > 0.9975 && v.y > 0.1) { o = vec4(${hot('#e6ecff')}, 1.0); return; } } discard; }` })); m.frustumCulled = false; m.renderOrder = -9; scene.add(m); return u
}
