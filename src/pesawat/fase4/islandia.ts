// Misi 4.1, Islandia: gerbang uji terbang, hanggar di atas es, sungai lava, dan semburan uap.
import * as THREE from 'three'
import { hot } from '../../glsl'
import { Builder, box, join, plate, ring, type V } from '../../shape'
import { acak, licin, tabung, type Ruas } from '../../laguna/loft'
import { ATAS, B, SAMPING, licinkan, nada, type Rancangan } from '../fase3/alat'
import { orangJauh } from '../fase3/kapal'

/** bidang berlubang (uap, sorot) tidak punya garis tepi; dasar = GLSL letak(p) untuk bagian lain */
export const TEMBUS = (angka: () => Record<string, THREE.IUniform>, deklarasi = '', letak = 'return p;', arah = 'return v;'): NonNullable<Rancangan['gerak']> => ({ angka, vertex: /* glsl */ `
  #ifdef TEPI
  in float aMat;
  #else
  #define JENIS aMat
  #endif
  ${deklarasi}
  vec3 arah(vec3 v){ ${arah} }
  vec3 letak(vec3 p){
    #ifdef TEPI
    if (aMat > 4.5 && aMat < 5.5) return vec3(0.0);
    #endif
    ${letak} }` })
/** geometri dengan nomor sendi per titik */
export function denganSendi(f: (b: Builder, tandai: (dari: number, n: number) => void) => void) { const b = new Builder(), sendi: number[] = []; f(b, (dari, n) => { for (let i = dari; i < b.mat.length; i++) sendi[i] = n }); const g = b.geometry(); g.setAttribute('aSendi', new THREE.Float32BufferAttribute(Float32Array.from({ length: b.mat.length }, (_, i) => sendi[i] ?? 0), 1)); return g }

// --- gerbang uji: lengkung rangka 52 m di atas dua kereta luncur, lampunya menghadap jet. Lubang terbangnya 40 x 38 m
export const GERBANG_UJI: Rancangan = { mesin: [], geo: () => {
  const b = new Builder(), L = (t: number, r: number, z: number): V => { const a = Math.PI * t; return [-Math.cos(a) * (22.5 + r), 4 + Math.sin(a) ** 0.85 * (38 + r), z] }, n = 18
  for (const [r, z] of [[0, 1.3], [0, -1.3], [3.4, 0]]) licinkan(b, tabung(Array.from({ length: n + 1 }, (_, i) => L(i / n, r, z)), 0.42, 6), B.Putih)
  for (let i = 0; i < n; i++) { const p = i / n, q = (i + 1) / n; for (const [a, c] of [[L(p, 0, 1.3), L(q, 3.4, 0)], [L(q, 3.4, 0), L(q, 0, -1.3)], [L(p, 0, -1.3), L(q, 0, 1.3)]]) licinkan(b, tabung([a, c], 0.17, 4), B.Logam) }
  // ruas lampu di sisi dalam, dan kotak alat ukur
  for (let i = 0; i < 24; i++) { const a = L((i + 0.18) / 24, -0.85, 0), c = L((i + 0.82) / 24, -0.85, 0); licinkan(b, tabung([a, c], 0.62, 6), B.Lampu) }
  for (const t of [0.2, 0.5, 0.8]) { const p = L(t, 4.4, 0); box(b, p[0], p[1] - 0.8, 0, 2.4, 1.8, 3, B.Aksen); b.loft([ring(p[0], p[1], -2.4, 0.6, 0.6, 8), ring(p[0], p[1], -1.4, 0.75, 0.75, 8)], B.Gelap) }
  for (const s of [-1, 1]) {
    const x = 24 * s; box(b, x, 1.6, 0, 6, 2.6, 11, B.Aksen); box(b, x, 4.2, 0, 5, 0.5, 9, B.Logam); box(b, x - s * 0.4, 4.7, 3.4, 2.4, 1.8, 2, B.Putih)
    for (const q of [-2.4, 2.4]) { plate(b, [x + q, 0.35, -8], [x + q, 0.75, -8], [x + q, 0.35, 7.4], [x + q, 0.75, 7.4], SAMPING, 0.5, 0.5, B.Gelap); licinkan(b, tabung([[x + q, 0.55, -7.6], [x + q, 1.0, -9], [x + q, 2.2, -9.8]], [0.42, 0.36, 0.2], 6), B.Gelap); for (const z of [-4, 0, 4]) licinkan(b, tabung([[x + q, 0.7, z], [x + q * 0.8, 1.8, z]], 0.22, 5), B.Logam) }
    for (const z of [-13, 13]) { licinkan(b, tabung([[x, 24, 0], [x + s * 7, 0.3, z]], 0.12, 4), B.Gelap); box(b, x + s * 7, 0, z, 1.6, 0.8, 1.6, B.Logam) }
  }
  return b.geometry() },
  cat: { aksen: '#e8702a', kedua: '#3f4d66', putih: nada('#ece8ea', 't + 0.2'), fungsi: 'uniform float uNyala;', kanopi: `float u = fract(uTime * 0.7 - op.y * 0.02); col = uNyala < 0.5 ? ${hot('#8a5a34')} : u < 0.2 ? ${hot('#fff3cc')} : ${hot('#ffc04a')};`, badan: `col = ${nada('#ece8ea')};` },
  gerak: { angka: () => ({ uNyala: { value: 1 } }), vertex: 'vec3 arah(vec3 v){ return v; } vec3 letak(vec3 p){ return p; }' } }

// --- hanggar di atas es: kubah panjang bergelombang di atas kaki hidrolik, setengah tertimbun salju, pintunya terbuka dan terang
export const HANGGAR_ES: Rancangan = { mesin: [], geo: () => {
  const b = new Builder(), W = 21, T = 17, Z0 = -26, Z1 = 26, busur = (k: number, n = 14): [number, number][] => Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * (i / n); return [-Math.cos(a) * W * k, 2 + Math.sin(a) ** 0.8 * T * k] })
  // kulit berusuk: sebelas gelombang
  const N = 11; for (let i = 0; i < N; i++) { const z = Z0 + ((Z1 - Z0) * i) / N, d = (Z1 - Z0) / N, L = (k: number, q: number): V[] => [...busur(k).map(([x, y]): V => [x, y, q]), ...busur(k - 0.045).reverse().map(([x, y]): V => [x, y, q])].reverse(); const R = [L(0.985, z), L(1.015, z + d * 0.25), L(1.015, z + d * 0.75), L(0.985, z + d)]; b.part(R.slice(1).flatMap((q, k) => q.map((_, j) => { const n = (j + 1) % q.length; return [R[k][j], R[k][n], q[n], q[j]] })), i % 4 === 1 ? B.Aksen : B.Badan) }
  // dinding belakang, lantai, dan sisi dalam yang hangat
  const belakang = busur(0.97).map(([x, y]): V => [x, y, Z1 - 0.6]); for (const [q, m] of [[[...belakang].reverse(), B.Kedua], [belakang.map(([x, y, z]): V => [x, y, z - 1.2]), B.Putih]] as [V[], number][]) b.part([q], m); box(b, 0, 1.2, 0, W * 2 + 1, 0.9, Z1 - Z0 + 3, B.Logam)
  // bingkai pintu dan dua daun yang tergeser ke samping
  licinkan(b, tabung(busur(1.0).map(([x, y]): V => [x, y, Z0 - 0.3]), 0.85, 8), B.Kedua); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) box(b, s * (W - 1 + i * 4.6), 2, Z0 - 1.4 - i * 0.8, 6.4, 11.5 - i * 0.8, 0.7, B.Bingkai)
  for (let i = 0; i < 5; i++) for (const x of [-8, 8]) box(b, x, 15.2 - Math.abs(x) * 0.12, Z0 + 6 + i * 10, 1.2, 0.35, 5, B.Lampu)
  // jalan masuk, lampu tepi, kaki, dan salju yang menumpuk di sisi angin
  plate(b, [-13, 2, Z0 - 2], [13, 2, Z0 - 2], [-15, 0.1, Z0 - 17], [15, 0.1, Z0 - 17], ATAS, 0.4, 0.2, B.Logam); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const z = Z0 - 4 - i * 4, y = 1.9 - i * 0.5; licinkan(b, tabung([[s * (14.2 + i * 0.4), y - 0.6, z], [s * (14.2 + i * 0.4), y + 0.9, z]], 0.16, 5), B.Gelap); licinkan(b, new THREE.OctahedronGeometry(0.45, 1).translate(s * (14.2 + i * 0.4), y + 1.2, z), B.Lampu) }
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) licinkan(b, tabung([[s * 17, -1.5, Z0 + 3 + i * 9.2], [s * 17, 1.4, Z0 + 3 + i * 9.2]], 0.7, 8), B.Gelap)
  licinkan(b, licin([[23, 0.5, -24, 0.5], [22.5, 1.6, -14, 4, 3.4], [22, 2.6, 2, 5.6, 5], [23, 2, 18, 5, 3.6], [25, 0.6, 30, 0.8]], 10), B.Toska); licinkan(b, licin([[-22, 0.2, 2, 0.5], [-22, 1, 12, 3, 2.2], [-21, 1.4, 24, 3.4, 2.6], [-16, 0.8, 33, 0.6]], 8), B.Toska); licinkan(b, licin([[-9, 18.4, -6, 0.6, 0.2], [-6, 19, 2, 4, 0.7], [-7, 18.8, 14, 4.4, 0.8], [-5, 18.7, 24, 0.6, 0.2]], 8), B.Toska)
  // gubuk mesin, cerobong uap panas bumi, pipa, piringan radar, dan tiang angin
  box(b, 31, 1.4, 6, 9, 6, 13, B.Badan); box(b, 31, 7.4, 6, 10, 0.6, 14, B.Kedua); for (const z of [2, 6, 10]) box(b, 26.4, 3.6, z, 0.3, 1.6, 2.2, B.Lampu); for (const z of [3, 9]) { licinkan(b, tabung([[32, 7.6, z], [32, 13, z]], 0.9, 8), B.Logam); licinkan(b, tabung([[32, 12.6, z], [32, 13.6, z]], 1.15, 8), B.Gelap) } licinkan(b, tabung([[26.6, 2.4, 0], [23.5, 2.4, 0], [21.5, 4, 0]], 0.7, 8), B.Aksen)
  licinkan(b, tabung([[-9, 18, 20], [-9, 22.4, 20]], 0.45, 6), B.Logam); licinkan(b, licin([[-9, 23.8, 17.4, 0.2], [-9, 23.6, 18, 2.4, 2.4], [-9, 23.2, 19, 2.6, 2.6], [-9, 22.8, 20, 0.6]], 12), B.Bingkai); licinkan(b, tabung([[13, 14, 24], [13, 27, 24]], [0.25, 0.12], 5), B.Logam); licinkan(b, licin([[13, 26, 24, 0.5], [14.6, 26, 24, 0.42], [16.6, 25.8, 24, 0.2]], 8), B.Aksen)
  const r = acak(5); for (const [x, z] of [[-6, -36], [-3, -34], [9, -31], [27, -4]]) orangJauh(b, x, z < -28 ? 1.0 - (-28 - z) * 0.09 : 0, z, 1.75, r() * 6, B.Aksen)
  return b.geometry() },
  cat: { aksen: '#e8702a', kedua: '#3f4d66', putih: nada('#ffce7e', 't + 0.7'), kanopi: `col = ${hot('#ffe2a0')};`,
    // Toska = salju di sini
    awal: `if (m > 10.5 && m < 11.5) { o = vec4(ramp(${hot('#8f8fb8')}, ${hot('#b9b6d2')}, ${hot('#e6dfe6')}, ${hot('#fff6ec')}, t + 0.3 + (b.g - 0.5) * 0.4), 1.0); return; }`,
    badan: `col = ${nada('#b9bfcb', 't + 0.1')}; if (ax < 22.0 && dot(on.xy, op.xy - vec2(0.0, 2.0)) < -0.5) { o = vec4(${nada('#f0b878', '1.2 + 0.6 * abs(on.y) + (b.g - 0.5) * 0.3')}, 1.0); return; } if (on.y > 0.72 && b.g > 0.42) col = ${nada('#efe8ea', 't + 0.4')}; if (ax > 26.0 && abs(on.y) < 0.3 && abs(fract(op.z * 0.5) - 0.5) < 0.06) col *= 0.82; ` } }

// --- sungai lava: satu ruas 60 x 120 m yang bisa disambung. Keraknya bergeser mengikuti uTime; tepinya batu dan salju
export const LAVA: Rancangan = { mesin: [], geo: () => {
  const b = new Builder(), r = acak(21), tepi = (z: number, s: number) => s * (17 + 3 * Math.sin(z * 0.0524) + 1.5 * Math.sin(z * 0.157)), n = 16
  const g = new THREE.PlaneGeometry(1, 1, 8, n * 2), P = g.getAttribute('position') as THREE.BufferAttribute; for (let i = 0; i < P.count; i++) { const u = P.getX(i) + 0.5, z = P.getY(i) * -120; P.setXYZ(i, tepi(z, -1) * (1 - u) + tepi(z, 1) * u, 0.4, z) } g.computeVertexNormals(); const N = g.getAttribute('normal'); licinkan(b, g, B.Semburan, undefined, N.getY(0) < 0)
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const z0 = -60 + i * 7.5, z1 = z0 + 7.5, q = (z: number, [d, y]: readonly [number, number]): V => [tepi(z, s) + s * d, y + (d > 1 ? 0.6 * Math.sin(z * 0.2618 + d) : 0), z]; const J = [[-0.6, -0.4], [0.8, 1.8], [4.5, 3], [13, 3.4]] as const; for (let k = 0; k < 3; k++) { const f = [q(z0, J[k]), q(z1, J[k]), q(z1, J[k + 1]), q(z0, J[k + 1])]; b.part([s > 0 ? f : f.reverse()], k === 2 ? B.Toska : B.Gelap) } }
  // bongkah basal di tepi dan kerak yang hanyut
  for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, z = -56 + r() * 112, d = 1 + r() * 7, k = 0.8 + r() * 2.2; licinkan(b, new THREE.IcosahedronGeometry(k, 0).scale(1, 0.8, 1.2).rotateY(r() * 6).translate(tepi(z, s) + s * d, 2 + k * 0.2, z), r() < 0.3 ? B.Toska : B.Gelap) }
  for (let i = 0; i < 9; i++) { const z = -50 + i * 12.5, x = (r() - 0.5) * 22, k = 1.6 + r() * 2.4, S = (y: number, q: number): V[] => Array.from({ length: 6 }, (_, j) => { const a = -(j / 6) * 6.283 + i; return [x + Math.cos(a) * k * q, y, z + Math.sin(a) * k * 1.4 * q] }); join(b, S(0.2, 1.05), S(0.85, 0.85), B.Gelap) }
  return b.geometry() },
  cat: { aksen: '#e8702a', kedua: '#3f4d66', badan: `col = ${nada('#4a4152')};`,
    awal: `if (m > 9.5 && m < 10.5) { vec2 p = vec2(op.x * 0.16, op.z * 0.1 - uTime * 0.16); vec4 q = textureLod(uBrush, p * 0.14, 0.0), r2 = textureLod(uBrush, p * 0.05 + 0.3 + uTime * 0.002, 0.0); float a = fract(p.y + (q.r - 0.5) * 1.4), kerak = abs(q.g - 0.5) * 3.2 + abs(r2.b - 0.5) * 1.6 + 0.35 * smoothstep(9.0, 17.0, abs(op.x)) - 0.12 * sin(a * 6.283); col = kerak > 0.62 + bayer() * 0.12 ? ${hot('#54202a')} : kerak > 0.46 + bayer() * 0.1 ? ${hot('#b8321c')} : kerak > 0.26 + bayer() * 0.12 ? ${hot('#f0641e')} : kerak > 0.12 + bayer() * 0.08 ? ${hot('#ffa22c')} : ${hot('#ffe48a')}; o = vec4(col, 1.0); return; }
      if (m > 10.5 && m < 11.5) { o = vec4(ramp(${hot('#8f8fb8')}, ${hot('#b9b6d2')}, ${hot('#e6dfe6')}, ${hot('#fff6ec')}, t + 0.3 + (b.g - 0.5) * 0.4), 1.0); return; }
      if (m > 7.5 && m < 8.5) { col = ${nada('#4a4152', 't + (b.g - 0.5) * 0.6')}; if (op.y < 1.5 && bayer() < 0.75 - op.y * 0.45) col = ${hot('#c9481c')}; o = vec4(col, 1.0); return; }` } }

// --- semburan uap: tiang 46 m yang menggembung. uKuat 0 = diam, 1 = penuh. Tembus bertitik, jadi jet di baliknya masih terlihat
export const UAP: Rancangan = { mesin: [], geo: () => denganSendi((b, tandai) => {
  const r = acak(9); for (let i = 0; i < 9; i++) { const a = i * 0.7, k = 1.2 + r() * 1.2; licinkan(b, new THREE.IcosahedronGeometry(k, 0).scale(1, 0.6, 1).translate(Math.cos(a) * 3.6, 0.3, Math.sin(a) * 3.6), B.Gelap) }
  const m = b.mat.length; licinkan(b, tabung(Array.from({ length: 13 }, (_, i): V => [0, i * 3.8, 0]), Array.from({ length: 13 }, (_, i) => 1.6 + 5.2 * (i / 12) ** 0.7), 14), B.Kaca); tandai(m, 1) }),
  cat: { aksen: '#e8702a', kedua: '#3f4d66', badan: `col = ${nada('#4a4152')};`, fungsi: 'uniform float uKuat;', awal: `if (m > 4.5 && m < 5.5) { float h = op.y / 46.0, a = atan(op.z, op.x); vec4 q = textureLod(uBrush, vec2(a * 0.09, op.y * 0.008 - uTime * 0.09), 0.0); float tepi = abs(dot(N, V)), isi = (1.05 - h) * (0.55 + 0.9 * q.g) * smoothstep(0.05, 0.6, tepi); if (h > uKuat * 1.05 || bayer() > isi * 1.15) discard; o = vec4(q.b > 0.52 ? ${hot('#fff4e2')} : ${hot('#d9c4c9')}, 1.0); return; }` },
  gerak: TEMBUS(() => ({ uKuat: { value: 1 } }), 'in float aSendi; uniform float uKuat;', `if (aSendi < 0.5) return p; float h = p.y / 46.0, a = atan(p.z, p.x); float k = 1.0 + 0.22 * sin(a * 3.0 + p.y * 0.35 - uTime * 3.0) + 0.14 * sin(a * 5.0 - p.y * 0.6 - uTime * 4.3); return vec3(p.x * k + h * h * 9.0 + 1.2 * h * sin(uTime * 0.9 + h * 4.0), p.y, p.z * k + 1.4 * h * cos(uTime * 0.7 + h * 3.0));`) }
