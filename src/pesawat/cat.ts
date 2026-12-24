// Cat Pipit, Walet, dan pesawat angkut: palet game, bidang datar, tepi di-dither. Satu bahan untuk semua, dibedakan lewat potongan per jenis.
import * as THREE from 'three'
import { COMMON, FRAG, HOT_AMBER, c, hot, type Uniforms } from '../glsl'
import { HAZE } from '../world'
import type { Skin, Usulan } from './bentuk'

const r4 = (a: string[], t = 't') => `ramp(${a.map(c).join(', ')}, ${t})`
/** kotak tambalan di sisi badan: z0, z1, y0, y1 */
const patch = (z0: number, z1: number, y0: number, y1: number) => `(op.z > ${z0.toFixed(2)} && op.z < ${z1.toFixed(2)} && op.y > ${y0.toFixed(2)} && op.y < ${y1.toFixed(2)})`
const BODY: Record<Skin, string> = {
  pipit: `
    vec3 grey = ${r4(['#5d4358', '#7d6a74', '#a2938f', '#c9b8a6'])};
    col = ${r4(['#754858', '#b07d78', '#e0b78c', '#f5d5a0'], 't')};
    if (b.b + (b.r - 0.5) * 0.5 > 0.66) col = ${r4(['#6b4253', '#9c6c6b', '#cfa37f', '#eccb98'], 't')};
    bool side = abs(op.x) > 0.5; float seam = 9.0; // sambungan pelat
    for (int i = 0; i < 6; i++) seam = min(seam, abs(op.z - (float[6](-4.55, -2.9, 0.4, 2.5, 4.4, 5.9))[i]));
    if (seam < 0.05 && abs(op.x) < 1.9 && op.y > -1.6 && op.y < 1.75) col *= 0.72;
    if (side && abs(op.x) < 2.0 && (${patch(-4.5, -3.2, -1.05, -0.05)} || ${patch(-2.7, -1.5, -1.6, -0.85)} || ${patch(2.7, 4.1, 0.2, 1.3)})) col = grey;
    if (!side && (${patch(6.2, 6.9, 3.2, 3.8)} || ${patch(3.9, 5, 1.45, 1.9)})) col = grey;
    if (abs(op.x) > 0.95 && abs(op.x) < 2.0 && op.y < 1.1 && op.y > -0.9) { // karat menetes dari sambungan
      float s = floor(op.z * 9.0), h = fract(sin(s * 12.99) * 437.58), top = 0.4 + h * 0.7; if (h > 0.92 && op.y < top && op.y > top - 0.5 - h * 0.4) col = ${r4(['#5a2f35', '#8f4630', '#c4642f', '#dd8a45'])};
    }`,
  abu: `col = N.y < -0.25 ? ${r4(['#37364f', '#55536d', '#77758e', '#a5a1b5'], 't + 0.7')} : ${r4(['#45435f', '#74718c', '#aaa6bb', '#dbd6de'])};
    if (abs(op.x) < 1.7 && min(abs(op.z + 2.6), abs(op.z - 4.6)) < 0.05) col *= 0.75;`,
  // burung walet: punggung gelap bergerigi, dagu berwarna, bulu di tepi belakang sayap
  hias: `float ax = abs(op.x); col = N.y < -0.25 ? ${r4(['#4d4358', '#7f7480', '#c9bcb4', '#efe4d4'], 't + 0.7')} : ${r4(['#45435f', '#74718c', '#b4b0c2', '#e6e1e6'])};
    vec3 ink = ${r4(['#1d2145', '#2c3565', '#43528a', '#6d80b4'])}, tint = accent(t);
    if (ax < 1.35 && op.z > -8.2) { float saw = abs(fract(op.z * 0.55) - 0.5), edge = 0.2 + saw * 0.55; if (op.y > edge) col = ink; else if (op.y > edge - 0.13) col = tint; }
    if (ax < 1.0 && op.z < -6.9) { if (op.z < -9.7) col = ink; else if (op.z < -9.35 || op.y < -0.12 - (op.z + 8.2) * 0.12) col = tint; }
    if (ax > 1.35 && op.y < 0.5) { // sayap: bulu bergerigi di tepi belakang, dua garis sebelum ujung berwarna
      float back = 3.6 + (ax - 0.9) * 0.571 - op.z, f = fract(ax * 1.5); if (back < 0.7 + 0.75 * sqrt(max(0.0, 1.0 - pow(f * 2.0 - 1.0, 2.0)))) col = back < 0.35 ? tint : ink;
      if ((ax > 3.95 && ax < 4.2)) col = ink; else if (ax > 3.6 && ax < 3.74) col = tint;
    }
    if (op.y > 1.15 && ax > 0.6) { float d = fract((op.z - op.y * 0.9) * 0.55); if (d < 0.3) col = ink; else if (d < 0.4) col = tint; }`,
  angkut: `col = N.y < -0.4 ? ${r4(['#5b4f5e', '#8b7a77', '#c4b093', '#e2d2ac'], 't + 0.6')} : ${r4(['#4c5058', '#77785f', '#a9a682', '#d2cda4'])};
    float q = 9.0; for (int i = 0; i < 5; i++) q = min(q, abs(op.z - (float[5](-10.8, -6.0, -1.0, 6.0, 11.0))[i])); if (q < 0.08 && abs(op.x) < 3.9 && op.y < 4.0) col *= 0.78;`,
}
/** kaca Pipit: tembus pandang bernada ungu, dengan pantulan senja dan garis tepi di siluetnya */
export const kacaBening = (u: Uniforms) => new THREE.ShaderMaterial({
  glslVersion: THREE.GLSL3, uniforms: u, transparent: true, depthWrite: false,
  vertexShader: COMMON + /* glsl */ `in vec3 aSoft; out vec3 n, s, wp; void main(){ n = mat3(modelMatrix) * normal; s = mat3(modelMatrix) * aSoft; wp = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }`,
  fragmentShader: COMMON + FRAG + /* glsl */ `in vec3 n, s, wp; out vec4 o;
  void main(){
    vec3 N = normalize(n), V = normalize(uCam - wp); float rim = dot(normalize(s), V), g = dot(reflect(-V, N), normalize(vec3(-0.3, 0.8, -0.4)));
    if (rim < 0.2) o = vec4(${c('#15132a')}, 1.0);
    else if (g > 0.93) o = vec4(${c('#fff0c4')}, 0.8);
    else o = vec4(N.y > 0.35 ? ${c('#cdb6d2')} : ${c('#9a86ae')}, rim < 0.45 ? 0.55 : 0.3);
  }`,
})
/** wrap = damar yang merambat di badannya 0..1, sekaligus ikut kabut dunia (untuk pesawat besar yang dilihat dari jauh) */
export function cat(u: Uniforms & Record<string, THREE.IUniform>, p: Usulan, accent: string, wrap?: { value: number }) {
  const [nx, ny, nz, nr] = (p.engines[0] ?? [0, 0, 1e3, 1]).map(x => Math.abs(x).toFixed(3))
  const dye = (hex: string) => `{ vec3 k = ${c(hex)}; col = ramp(k * vec3(0.42, 0.36, 0.5), k * vec3(0.7, 0.62, 0.72), k, mix(k, vec3(1.0, 0.92, 0.75), 0.4), t + 0.2); }`
  return new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: wrap ? { ...u, uWrap: wrap } : u,
    vertexShader: COMMON + /* glsl */ `in float aMat; out vec3 op, n, wp; flat out float m;
    void main(){ op = position; m = aMat; n = normalize(mat3(modelMatrix) * normal); wp = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }`,
    fragmentShader: COMMON + FRAG + HOT_AMBER + /* glsl */ `${wrap ? 'uniform float uWrap; ' : ''}${p.skin === 'hias' ? `vec3 accent(float t){ vec3 col; ${dye(accent)} return col; }` : ''}
    in vec3 op, n, wp; flat in float m; out vec4 o;
    void main(){
      vec3 N = normalize(n), V = normalize(uCam - wp), col; float t = (dot(N, L) * 0.6 + 0.4 + 0.18 * N.y) * 3.0 - 0.1;
      vec4 b = textureLod(uBrush, vec2(op.x + op.y * 0.9, op.z * 0.62) / 34.0 + 0.13, 0.0);
      if (m < 0.5) { ${BODY[p.skin]} ${p.bening ? `if (abs(op.x) < 0.8 && op.y > 1.0 && op.z > -3.25 && op.z < 1.15) col = ${r4(['#1f1730', '#2d2140', '#43314f', '#5d4660'])};` : ''} }
      else if (m < 1.5) ${dye(accent)}
      else if (m < 2.5) col = ${p.skin === 'angkut' ? hot('#ffd98a') : r4(['#7a4a3a', '#c98a35', '#f3c54f', '#fff0b0'], 't + 0.3')};
      else if (m < 3.5) { col = ${p.skin === 'pipit' ? r4(['#3b2438', '#6a4048', '#96655a', '#c08e6c']) : r4(['#23223a', '#34334d', '#55536d', '#7a7790'])};
        ${p.skin === 'abu' || p.skin === 'hias' ? `if (op.z > ${nz} - 0.6) col = mix(col, ${c('#a8322c')}, 0.8);` : ''}
        if (op.z > ${nz} - 0.01) { float r = length(vec2(abs(op.x) - ${nx}, op.y - ${ny})) / ${nr}; ${p.cold ? `col = r < 0.9 ? ${c('#2d1b30')} : r < 1.05 ? ${c('#5a3a42')} : col;` : `col = r < 0.42 ? ${hot('#fffbe6')} : r < 0.68 ? ${hot('#ffc24a')} : r < 0.88 ? ${hot('#f0672a')} : ${hot('#7c2238')};`} } }
      else if (m < 4.5) { col = ${r4(['#6f6d88', '#a5a1b5', '#e6e0e4', '#ffffff'])}; ${p.skin === 'hias' ? `if (op.z < -3.3) col = accent(t); else if (op.z > -2.9 && op.z < -2.6 || op.z > 2.5) col = ${r4(['#1d2145', '#2c3565', '#43528a', '#6d80b4'])}; else if (op.z > 2.1) col = accent(t);` : ''} }
      else if (m < 5.5) { // kaca ungu dengan pantulan senja di sisi atas
        float g = dot(reflect(-V, N), normalize(vec3(-0.3, 0.8, -0.4))); col = ${r4(['#4c3a5e', '#75628c', '#a48fb0', '#d9c4cf'], '1.1 + N.y * 1.3')}; if (g > 0.86) col = ${c('#ffe6b0')}; }
      else if (m < 6.5) col = ${r4(['#4a3352', '#69506f', '#8d7190', '#b79bb0'])};
      else if (m < 7.5) col = ${r4(['#5f3b4b', '#946a66', '#cba380', '#f2d3a0'])};
      else if (m < 8.5) col = ${r4(['#1f1730', '#2d2140', '#43314f', '#5d4660'])};
      else col = ${r4(['#2b1c30', '#402b3d', '#5f434d', '#80605f'])};
      ${wrap ? /* glsl */ `if (uWrap > 0.0) { vec2 q = vec2(op.x + op.y * 0.7, op.z) * 1.75; float w = texture(uBrush, q / 46.0).g * 0.75 + 0.25 * texture(uBrush, op.zy / 9.7).b, e = uWrap * 1.15 - w; if (e > 0.0) col = e < 0.025 ? ${hot('#fff0b8')} : amber(t + 0.4); }
      col = haze(col, wp, ${HAZE}.0);` : ''}
      o = vec4(col, 1.0);
    }`,
  })
}
