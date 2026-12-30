// Misi 4.2, Amazon: pos pengintai musuh di puncak tepui, jet skuadron kedua, dan jet yang membeku di dalam damar.
import * as THREE from 'three'
import { hot } from '../../glsl'
import { jetGeometry } from '../../jet'
import { Builder, type V } from '../../shape'
import { acak, licin, tabung, type Ruas } from '../../laguna/loft'
import { B, SARANG, TOSKA, licinkan, nada, type Rancangan } from '../fase3/alat'
import { denganSendi } from './islandia'
import { LOGO_GLSL, WARNA_LOGO } from './logo'

// --- pos pengintai: batang tumbuh dari akar yang mencengkeram batu, dengan satu mata di puncaknya. Ternyata kosong: saat kelopaknya membuka, matanya padam
export const POS_TEPUI: Rancangan = { mesin: [], geo: () => denganSendi((b, tandai) => {
  licinkan(b, licin([[0, 0, 0, 3.4, 3.4], [0, 2.4, 0, 2.3, 2.3], [0, 7, 0, 1.35, 1.35], [0.3, 13, 0.2, 1.05, 1.05], [0.2, 18.5, 0, 1.5, 1.5], [0, 21.4, 0, 2.7, 2.7], [0, 23, 0, 2.4, 2.4], [0, 23.6, 0, 0.6, 0.6]].map(([x, y, z, r, q]): Ruas => [x, y, z, r, q]), 16), B.Badan)
  // akar yang merambat turun di tepi batu
  for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.3, k = 9 + (i % 3) * 3.4, C = Math.cos(a), D = Math.sin(a); licinkan(b, tabung([[C * 1.2, 3.6, D * 1.2], [C * 3.8, 1.7, D * 3.8], [C * k * 0.72, 0.7, D * k * 0.72], [C * k, 0.1, D * k], [C * (k + 1.6), -2.4, D * (k + 1.6)]] as V[], [1.0, 0.85, 0.55, 0.38, 0.05], 8), B.Badan) }
  // mata amber, dan enam kelopak yang menutup di sekelilingnya
  licinkan(b, new THREE.SphereGeometry(2.5, 18, 12).translate(0, 25.4, 0), B.Sarang)
  for (let i = 0; i < 6; i++) { const m = b.mat.length, a = (i / 6) * Math.PI * 2, K = 9, L = Array.from({ length: K }, (_, k): V[] => { const t = k / (K - 1), y = 22.6 + t * 9.4, q = 0.9 + 2.9 * Math.sin(Math.PI * (0.12 + t * 0.82)) ** 0.8, w = 0.56 * (1 - t ** 2.4) + 0.02; const luar = [-1, -0.4, 0.4, 1].map((u): V => [Math.cos(a + u * w) * q, y, Math.sin(a + u * w) * q]), dalam = [1, 0.4, -0.4, -1].map((u): V => [Math.cos(a + u * w) * (q - 0.22), y, Math.sin(a + u * w) * (q - 0.22)]); return [...luar, ...dalam].reverse() }); b.loft(L, B.Badan); tandai(m, 1 + i) }
  // tiga cincin tipis yang melayang di batangnya
  for (const [y, r] of [[9, 3.2], [12.4, 2.8], [15.6, 2.5]]) { const m = b.mat.length; licinkan(b, new THREE.TorusGeometry(r, 0.16, 5, 22).rotateX(Math.PI / 2 + 0.16).translate(0.2, y, 0.1), B.Aksen); tandai(m, 7) } }),
  cat: { aksen: '#ffb93c', kedua: '#1f5a66', fungsi: 'uniform float uBuka;', badan: `${TOSKA} float g = abs(fract(op.y * 0.42 + 0.2 * sin(atan(op.z, op.x) * 3.0)) - 0.5); if (g > 0.482 && op.y > 1.0 && op.y < 22.0) col = ${hot('#1f3f5c')};`,
    awal: `if (m > 11.5) { ${SARANG('vec2(atan(op.z, op.x) * 2.5, op.y)', '0.55')} if (uBuka > 0.5 - bayer() * 0.3) col = ramp(${hot('#3a2a2e')}, ${hot('#5a4038')}, ${hot('#7d5a44')}, ${hot('#a57c58')}, t); o = vec4(col, 1.0); return; }` },
  gerak: { angka: () => ({ uBuka: { value: 0 } }), vertex: /* glsl */ `in float aSendi; uniform float uBuka;
  vec3 buka(vec3 v, float a){ float s = uBuka * 0.95, C = cos(a), D = sin(a), r = v.x * C + v.z * D, q = -v.x * D + v.z * C, k = cos(s), n = sin(s); float r2 = r * k + v.y * n, y = -r * n + v.y * k; return vec3(r2 * C - q * D, y, r2 * D + q * C); }
  vec3 arah(vec3 v){ return aSendi > 0.5 && aSendi < 6.5 ? buka(v, (aSendi - 1.0) * 1.0472) : v; }
  vec3 letak(vec3 p){ if (aSendi < 0.5) return p; if (aSendi > 6.5) return p + vec3(0.0, 0.35 * sin(uTime * 0.8 + p.y * 0.05), 0.0); float a = (aSendi - 1.0) * 1.0472; vec3 e = vec3(cos(a) * 1.9, 22.6, sin(a) * 1.9); return e + buka(p - e, a); }` } }

// --- jet skuadron kedua: rangka Alap yang sama (pakai ulang), cat latih abu muda, dengan warna sendiri untuk tiap pilot muda
export const WARNA_KEDUA = ['#3f9a6a', '#d9b23a', '#4a78c2', '#c2557e', '#7d5ab0', '#e08a3c']
export const catKedua = (w: string) => ({ aksen: w, kedua: '#5a6478', fungsi: LOGO_GLSL, kanopi: `float g = dot(reflect(-V, N), normalize(vec3(-0.3, 0.8, -0.4))); col = ${nada('#7a8fa8', 't + 0.3')}; if (g > 0.9) col = ${hot('#eef4f6')};`,
  badan: `col = b.b > 0.56 ? ${nada('#b4b9c4')} : ${nada('#cfd2d8', 't + 0.1')}; if (N.y < -0.3) col = ${nada('#e4e2e4', 't + 0.6')}; if (op.z < -7.4 && ax < 1.2) col = ${nada('#5a6478')}; if (ax > 3.6 && ax < 5.0 && abs(on.y) > 0.5) col = ${nada(w)}; else if (ax > 5.0 && ax < 5.16 && abs(on.y) > 0.5) col = ${nada('#5a6478')}; if (ax < 1.6 && op.z > -1.2 && op.z < -0.6) col = ${nada(w, 't + 0.2')};
    // logo Direktorat, kecil di sisi luar kedua sirip
    if (abs(on.x) > 0.6 && op.y > 0.9 && logoDir(vec2(op.z - LOGO_Z - (op.y - 2.2) * 0.42, op.y - 2.2) / 0.62) > 0.5) col = ${nada(WARNA_LOGO.gelap, 't + 0.2')};`.replace('LOGO_Z', '6.5') })
export const geoAlap = () => jetGeometry()
export const JET_KEDUA: Rancangan[] = WARNA_KEDUA.map(w => ({ geo: geoAlap, cat: catKedua(w), mesin: [[-1.1, 0, 8.2, 0.62], [1.1, 0, 8.2, 0.62]] as [number, number, number, number][], ujung: [6.55, 0.3, 3.6] as V }))

// --- jet di dalam damar: jet yang sama, warnanya menjadi amber, terbungkus lapisan bening yang menetes. Tergantung diam di udara
export const JET_BEKU: Rancangan = { mesin: [], geo: () => denganSendi((b, tandai) => {
  const g = jetGeometry(), P = g.getAttribute('position').array, N = g.getAttribute('normal').array, S = g.getAttribute('aSoft').array, M = g.getAttribute('aMat').array; for (let i = 0; i < M.length; i++) { for (let k = 0; k < 3; k++) { b.pos.push(P[i * 3 + k]); b.nrm.push(N[i * 3 + k]); b.soft.push(S[i * 3 + k]) } b.mat.push(M[i]) }
  const m = b.mat.length, bungkus = (l: Ruas[], n = 16) => licinkan(b, licin(l, n), B.Kaca)
  bungkus([[0, -0.1, -12.6, 0.1], [0, 0, -11, 0.9, 0.8], [0, 0.2, -7.5, 1.7, 1.6], [0, 0.4, -3, 2.3, 2.1], [0, 0.3, 2, 2.6, 2.0], [0, 0.5, 6.6, 2.5, 2.1], [0, 0.3, 9.4, 1.5, 1.2], [0, 0, 10.8, 0.1]]); for (const s of [-1, 1]) { bungkus([[1.2 * s, 0.1, 1.2, 1.6, 0.8], [3.6 * s, 0.2, 2.2, 1.7, 0.7], [5.6 * s, 0.25, 3.1, 1.5, 0.6], [7.2 * s, 0.3, 3.9, 0.9, 0.5], [7.9 * s, 0.3, 4.2, 0.08]], 10); bungkus([[1.7 * s, 0.6, 5.9, 1.4, 0.5], [2.2 * s, 2.3, 6.8, 1.2, 0.45], [2.6 * s, 3.8, 7.6, 0.8, 0.35], [2.75 * s, 4.5, 8, 0.06]], 9) }
  // tetesan yang berhenti di tengah jatuh
  const r = acak(4); for (const [x, z, l] of [[0, -5, 2.4], [-0.7, -1.5, 3.4], [0.9, 1.8, 2.2], [0, 5.5, 3.2], [-4.4, 2.8, 2.2], [4.9, 3.1, 2.8], [-6.6, 3.8, 1.5], [6.9, 3.8, 1.2]]) { const y = Math.abs(x) > 3 ? -0.2 : -1.5; bungkus([[x, y + 0.4, z, 0.5, 0.5], [x, y - l * 0.35, z, 0.22, 0.22], [x + r() * 0.1, y - l * 0.8, z, 0.17, 0.17], [x, y - l, z, 0.27, 0.27], [x, y - l - 0.3, z, 0.04]], 8) } tandai(m, 1) }),
  cat: { aksen: '#ffb93c', kedua: '#a8641c', putih: nada('#ffd58a'), kanopi: `float d = length((op - vec3(0.0, 1.2, -4.0)) * vec3(1.0, 1.0, 0.6)); col = ramp(${hot('#8a4a14')}, ${hot('#d98b26')}, ${hot('#ffc95e')}, ${hot('#fff0b8')}, t + 0.8 * smoothstep(1.6, 0.0, d) * (0.5 + 0.5 * sin(uTime * 1.3)));`, badan: `col = ramp(${hot('#6a3410')}, ${hot('#a8641c')}, ${hot('#d9912e')}, ${hot('#ffc861')}, t + (b.g - 0.5) * 0.4);`,
    awal: `if (m > 4.5 && m < 5.5) { float tepi = 1.0 - abs(dot(N, V)), q = dot(reflect(-V, N), normalize(vec3(-0.35, 0.8, -0.35))); bool kilap = q > 0.955; if (!kilap && bayer() > 0.3 + tepi * tepi * 1.1) discard; o = vec4(kilap ? ${hot('#fff8df')} : tepi > 0.7 ? ${hot('#b8641a')} : ${hot('#ffb63a')}, 1.0); return; }
      if (m > 2.5 && m < 11.0) { o = vec4(ramp(${hot('#4a240c')}, ${hot('#7d4414')}, ${hot('#b8741f')}, ${hot('#e8a640')}, t), 1.0); return; }` },
  gerak: { angka: () => ({}), vertex: /* glsl */ `in float aSendi; vec3 arah(vec3 v){ return v; }
  vec3 letak(vec3 p){
    #ifdef TEPI
    if (aSendi > 0.5) return vec3(0.0);
    #endif
    return p; }` } }
