// Misi 5.2, dua front: Tembok Besar di punggung gunung bersalju, dan Air Terjun Victoria dengan pesawat pengungsi Kapten Laras.
import * as THREE from 'three'
import { hot } from '../../glsl'
import { Builder, box, join, plate, type V } from '../../shape'
import { acak, licin, tabung } from '../../laguna/loft'
import { USULAN, angkut } from '../bentuk'
import { cat } from '../cat'
import { B, SAMPING, licinkan, nada, type Rancangan } from '../fase3/alat'
import { orangJauh } from '../fase3/kapal'
import { TEMBUS } from '../fase4/islandia'

const BATA = (skala: string, dasar = '#a08f86') => `vec2 u = vec2((abs(on.x) > abs(on.z) ? op.z : op.x) * ${skala}, op.y * ${skala} * 1.8); u.x += mod(floor(u.y), 2.0) * 0.5; vec2 f = abs(fract(u) - 0.5); float h = fract(sin(dot(floor(u), vec2(12.9, 78.2))) * 437.5); col = h < 0.4 ? ${nada(dasar)} : h < 0.75 ? ${nada('#b3a294')} : ${nada('#8c7e7c')}; if (on.y < 0.6 && max(f.x, f.y) > 0.45) col *= 0.76;`
const SALJU = `if (m > 10.5 && m < 11.5) { o = vec4(ramp(${hot('#8f8fb8')}, ${hot('#b9b6d2')}, ${hot('#e6dfe6')}, ${hot('#fff6ec')}, t + 0.3 + (b.g - 0.5) * 0.4), 1.0); return; }`
/** kobaran api: titik kerucut berayun; bahan Semburan */
const API = `if (m > 9.5 && m < 10.5) { float k = fract(op.y * 0.7 - uTime * 2.2 + b.g); o = vec4(k > 0.62 ? ${hot('#fff0b0')} : k > 0.25 ? ${hot('#ffb03a')} : ${hot('#f0641e')}, 1.0); return; }`
const api = (b: Builder, x: number, y: number, z: number, k: number) => { for (const [d, h, a] of [[0, 1, 0], [0.42, 0.66, 1], [0.42, 0.6, 3.2], [0.4, 0.7, 5]]) licinkan(b, licin([[x + Math.cos(a) * d * k, y, z + Math.sin(a) * d * k, 0.5 * k], [x + Math.cos(a) * d * k * 0.9, y + 0.7 * h * k, z + Math.sin(a) * d * k * 0.9, 0.46 * k], [x + Math.cos(a) * d * k * 0.4, y + 2.1 * h * k, z + Math.sin(a) * d * k * 0.4, 0.05]], 6), B.Semburan) }

// --- ruas tembok 24 m. uTanjak = beda tinggi ujung +Z dibanding ujung -Z, jadi satu bentuk bisa menaiki punggung gunung. Badannya turun 14 m supaya tidak pernah menggantung
export const RUAS_TEMBOK = 24
const L2 = RUAS_TEMBOK / 2
export const TEMBOK: Rancangan = { mesin: [], geo: () => { const b = new Builder(), q = (x0: number, y0: number, x1: number, y1: number, z: number): V[] => [[-x0, y0, z], [x0, y0, z], [x1, y1, z], [-x1, y1, z]]
  join(b, q(5.6, -14, 3.6, 8, -L2), q(5.6, -14, 3.6, 8, L2), B.Badan); join(b, q(3.9, 7.7, 3.9, 8.2, -L2), q(3.9, 7.7, 3.9, 8.2, L2), B.Putih); for (const s of [-1, 1]) { join(b, [[s * 3.25, 8.2, -L2], [s * 3.85, 8.2, -L2], [s * 3.85, 9.1, -L2], [s * 3.25, 9.1, -L2]], [[s * 3.25, 8.2, L2], [s * 3.85, 8.2, L2], [s * 3.85, 9.1, L2], [s * 3.25, 9.1, L2]], B.Badan); for (let i = 0; i < 8; i++) { const z = -L2 + 1.5 + i * 3; box(b, s * 3.55, 9.1, z, 0.6, 1.1, 1.7, B.Badan); box(b, s * 3.55, 10.2, z, 0.72, 0.22, 1.8, B.Toska) } }
  licinkan(b, licin([[-2.2, 8.2, -L2 + 1, 0.3, 0.1], [-2.4, 8.3, -2, 0.9, 0.34], [-2.3, 8.3, 6, 0.8, 0.3], [-2.3, 8.2, L2 - 1, 0.2, 0.1]], 7), B.Toska); return b.geometry() },
  cat: { aksen: '#d8402c', kedua: '#5a4a52', putih: nada('#b8a898'), awal: SALJU, badan: BATA('0.5') },
  gerak: { angka: () => ({ uTanjak: { value: 0 } }), vertex: `uniform float uTanjak; vec3 arah(vec3 v){ return v; } vec3 letak(vec3 p){ p.y += uTanjak * (p.z / ${RUAS_TEMBOK}.0); return p; }` } }

// --- menara jaga: dua lantai, atap melengkung bersalju, api unggun sinyal di puncaknya, dan regu Togar
export const MENARA_TEMBOK: Rancangan = { mesin: [], geo: () => { const b = new Builder(), K = (w: number, y: number): V[] => [[-w, y, -w], [w, y, -w], [w, y, w], [-w, y, w]]
  join(b, K(7.4, -14), K(5.8, 13), B.Badan); join(b, K(6.3, 13), K(6.3, 13.7), B.Putih); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const q = -4.8 + i * 3.2; for (const [x, z] of [[q, s * 6], [s * 6, q]]) { box(b, x, 13.7, z, x === q ? 1.8 : 0.6, 1.3, x === q ? 0.6 : 1.8, B.Badan); box(b, x, 15, z, x === q ? 1.9 : 0.72, 0.22, x === q ? 0.72 : 1.9, B.Toska) } }
  // jendela lengkung dan pintu tembus ke jalan di atas tembok
  for (const s of [-1, 1]) { for (const q of [-2.8, 0, 2.8]) { box(b, q, 9.6, s * 6.08, 1.1, 1.9, 0.3, q ? B.Lampu : B.Gelap); box(b, s * 6.06, 9.6, q, 0.3, 1.9, 1.1, B.Lampu) } box(b, 0, 7.9, s * 6.3, 2.2, 3.1, 0.4, B.Gelap) }
  // rumah jaga: tiang merah, atap lengkung
  for (const x of [-2.6, 2.6]) for (const z of [-2.6, 2.6]) licinkan(b, tabung([[x, 13.7, z], [x, 17.4, z]], 0.24, 6), B.Aksen); const atap = (y: number, w: number, d: number): V[] => [[-w, y + d, -w], [0, y, -w], [w, y + d, -w], [w, y, 0], [w, y + d, w], [0, y, w], [-w, y + d, w], [-w, y, 0]]; b.loft([atap(17.2, 4.4, 0.75), atap(17.75, 4.2, 0.7), atap(18.9, 2.3, 0.1), atap(19.9, 0.5, 0)].map(l => l.reverse()), B.Toska); licinkan(b, tabung([[-0.2, 20.1, 0], [0.2, 20.1, 0]], 0.45, 6), B.Aksen)
  // tungku sinyal di sudut
  licinkan(b, licin([[4.2, 13.7, 4.2, 0.5], [4.2, 14.7, 4.2, 0.4], [4.2, 15.3, 4.2, 0.95], [4.2, 15.6, 4.2, 1.0]], 9), B.Gelap); api(b, 4.2, 15.5, 4.2, 1.5); for (const [x, z, a] of [[-4.4, -3.6, 0.3], [3.4, -4.6, 2], [-3.8, 4.4, 4]]) orangJauh(b, x, 13.7, z, 1.75, a, B.Kedua); return b.geometry() },
  cat: { aksen: '#c23a2c', kedua: '#59765c', putih: nada('#b8a898'), awal: SALJU + API, badan: BATA('0.5') } }

// --- tebing Air Terjun Victoria: satu ruas 90 m selebar tebing, tinggi 108 m; airnya bergerak. Bisa disambung ke samping
export const TERJUN: Rancangan = { mesin: [], geo: () => { const b = new Builder(), r = acak(8), W = 45, T = 108, n = 14, X = (i: number) => -W + (i / n) * W * 2, maju = (x: number, y: number) => 3.2 * Math.sin(x * 0.0698 * 2) + 1.4 * Math.sin(x * 0.0698 * 5) + (T - y) * -0.07
  // batu basal bertingkat di belakang air
  const Y = [T, T - 6, T - 30, T - 62, T - 90, 0]; for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) { const p = (x: number, y: number): V => [x, y, maju(x, y) + 2.2 + (y < T - 1 && y > 0 ? 1.6 * Math.sin(x * 0.9 + y) * (Math.abs(x) < W - 1 ? 1 : 0) : 0)]; b.part([[p(X(i), Y[j]), p(X(i + 1), Y[j]), p(X(i + 1), Y[j + 1]), p(X(i), Y[j + 1])]], B.Bingkai) }
  // sungai di atas, bibir yang membelok, dan tirai air
  const g = new THREE.PlaneGeometry(1, 1, 24, 16), P = g.getAttribute('position') as THREE.BufferAttribute; for (let i = 0; i < P.count; i++) { const u = P.getX(i) + 0.5, t = 0.5 - P.getY(i), x = -W + u * W * 2; if (t < 0.25) { const k = t / 0.25; P.setXYZ(i, x, T + 0.6, 40 - k * (40 - maju(x, T))) } else { const k = (t - 0.25) / 0.75, y = T + 0.6 - (T + 0.6) * k; P.setXYZ(i, x, y, maju(x, y) - 2.4 * Math.sqrt(k)) } } g.computeVertexNormals(); licinkan(b, g, B.Semburan, undefined, g.getAttribute('normal').getZ(P.count - 5) > 0)
  // batu yang memecah tirai, dan pulau kecil di bibirnya dengan pohon merah
  for (const [x, w] of [[-30, 5], [6, 3.6], [33, 6]]) { licinkan(b, licin([[x, T - 38, maju(x, T - 38) - 1.5, w * 0.5], [x, T - 14, maju(x, T) - 1.6, w], [x, T + 1, maju(x, T) + 1, w * 1.15], [x, T + 4.4, maju(x, T) + 3, w * 0.7], [x, T + 5, maju(x, T) + 3.5, 0.3]], 8), B.Bingkai); for (let k = 0; k < 3; k++) { const X0 = x + (r() - 0.5) * w * 1.3, Z0 = maju(x, T) + 3 + r() * 3, h = 4 + r() * 3; licinkan(b, tabung([[X0, T + 3, Z0], [X0, T + 3 + h, Z0]], 0.3, 5), B.Gelap); licinkan(b, new THREE.IcosahedronGeometry(2 + r(), 1).scale(1.2, 0.85, 1.2).translate(X0, T + 4 + h, Z0), B.Aksen) } }
  // kabut di kakinya: bertitik tembus
  for (let i = 0; i < 9; i++) licinkan(b, new THREE.IcosahedronGeometry(9 + r() * 6, 1).scale(1.3, 0.8, 1).translate(-W + (i / 8) * W * 2, 4 + r() * 12, -14 - r() * 10), B.Kaca); return b.geometry() },
  cat: { aksen: '#c2452e', kedua: '#5a4a52', badan: `col = ${nada('#6a5a5e')};`,
    awal: `if (m > 4.5 && m < 5.5) { float tepi = abs(dot(N, V)); if (bayer() > 0.5 * tepi * tepi * (0.6 + 0.8 * b.g)) discard; o = vec4(b.b > 0.5 ? ${hot('#fff2dc')} : ${hot('#e2c7bd')}, 1.0); return; }
      if (m > 9.5 && m < 10.5) { bool datar = op.y > 107.0; float jatuh = 108.0 - op.y; vec4 q = datar ? textureLod(uBrush, vec2(op.x * 0.012, op.z * 0.012 + uTime * 0.05), 0.0) : textureLod(uBrush, vec2(op.x * 0.03 + 0.2, (sqrt(jatuh + 1.0) * 3.0 - uTime * 6.5) * 0.02), 0.0); float k = q.g + (datar ? 0.0 : 0.12 + jatuh * 0.0016) + 0.06 * sin(op.x * 1.7); if (datar) col = k > 0.6 ? ${hot('#f3d9b8')} : k > 0.42 ? ${hot('#7fa3a8')} : ${hot('#4d7f8c')}; else { if (k < 0.4 && jatuh > 5.0 && bayer() > 0.35) discard; col = k > 0.66 ? ${hot('#fff8ea')} : k > 0.5 ? ${hot('#dfe6e0')} : ${hot('#9cc0c0')}; } o = vec4(col, 1.0); return; }` },
  gerak: TEMBUS(() => ({})) }
/** pelangi di dalam kabut: busur jari-jari 60 m, tepinya keemasan. Selalu digambar tipis bertitik */
export const PELANGI: Rancangan = { mesin: [], geo: () => { const b = new Builder(), n = 28, p = (i: number, r: number): V => { const a = Math.PI * (i / n); return [Math.cos(a) * r, Math.sin(a) * r, 0] }; for (let i = 0; i < n; i++) b.part([[p(i, 54), p(i + 1, 54), p(i + 1, 64), p(i, 64)], [p(i, 64), p(i + 1, 64), p(i + 1, 54), p(i, 54)]], B.Kaca); return b.geometry() },
  cat: { aksen: '#ffb03a', kedua: '#5a4a52', badan: `col = vec3(1.0);`, awal: `{ float r = (length(op.xy) - 54.0) / 10.0; if (bayer() > 0.34 * smoothstep(0.0, 12.0, op.y) * smoothstep(0.0, 0.1, r) * smoothstep(1.0, 0.9, r)) discard; o = vec4(r < 0.2 ? ${hot('#b98ad0')} : r < 0.38 ? ${hot('#7fc3b8')} : r < 0.55 ? ${hot('#c6dc8a')} : r < 0.75 ? ${hot('#ffe08a')} : ${hot('#ff9d5c')}, 1.0); return; }` }, gerak: TEMBUS(() => ({})) }

// --- pesawat Kapten Laras. Bentuknya angkut yang sama; di 5.3 membawa misil sepanjang bus di bawah sayapnya
const WARNA_LARAS = '#e08a3c'
export const ANGKUT_LARAS: Rancangan = { geo: () => angkut(true), mesin: [], ujung: [20, 4.28, -2.5], cat: u => cat(u, USULAN.angkut, WARNA_LARAS) }
export const ANGKUT_MISIL: Rancangan = { ...ANGKUT_LARAS, geo: () => { const b = new Builder(), g = angkut(true), P = g.getAttribute('position').array, N = g.getAttribute('normal').array, O = g.getAttribute('aSoft').array, M = g.getAttribute('aMat').array; for (let i = 0; i < M.length; i++) { for (let k = 0; k < 3; k++) { b.pos.push(P[i * 3 + k]); b.nrm.push(N[i * 3 + k]); b.soft.push(O[i * 3 + k]) } b.mat.push(M[i]) }
  for (const s of [-1, 1]) for (const x of [9.4, 15.6]) { const X = x * s, y = 2.5; plate(b, [X, 4, -4], [X, 4, -1.6], [X, 2.9, -3.8], [X, 2.9, -1], SAMPING, 0.1, 0.1, B.Logam); licinkan(b, licin([[X, y, -8.6, 0.04], [X, y, -8, 0.3], [X, y, -6.8, 0.48], [X, y, 2.2, 0.48], [X, y, 3, 0.36]], 10), B.Putih); b.loft([[-6.2, 0.5], [-5.7, 0.5]].map(([z, r]): V[] => Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * 6.283; return [X + Math.cos(a) * r, y + Math.sin(a) * r, z] })), B.Aksen); for (let k = 0; k < 4; k++) { const a = k * 1.5708 + 0.7854, C = Math.cos(a), D = Math.sin(a); plate(b, [X + C * 0.4, y + D * 0.4, 0.8], [X + C * 0.4, y + D * 0.4, 2.6], [X + C * 1.2, y + D * 1.2, 2], [X + C * 1.2, y + D * 1.2, 2.8], [-D, C, 0], 0.05, 0.03, B.Aksen) } }
  return b.geometry() } }
