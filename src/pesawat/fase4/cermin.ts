// Kapal Cermin (4.2, 4.3): ace musuh. Ramping dan anggun, kulitnya mengilap seperti cermin toska, dan kubah madunya cukup bening untuk melihat sosok di dalamnya.
// Tidak ada merah, lencana, atau bagian buatan manusia di kapal ini. Kain merah kusam di leher pilotnya hanya terlihat di akhir 4.3, digambar di cutscene, bukan di model.
import * as THREE from 'three'
import { hot } from '../../glsl'
import { Builder, type V } from '../../shape'
import { licin, tabung, type Ruas } from '../../laguna/loft'
import { B, SARANG, licinkan, type Kait, type Rancangan } from '../fase3/alat'
import { menyatu, type Irisan } from '../fase3/menyatu'

/** sayap sabit yang tipis dan melengkung naik di ujungnya; x, tepi depan, tepi belakang, tinggi, setengah tebal */
const SAYAP: Irisan[] = [[0, -3.2, 5.6, 0, 0.5], [0.7, -2.9, 5.0, 0, 0.46], [1.4, -1.9, 4.0, 0.02, 0.36], [2.4, -0.7, 3.4, 0.08, 0.26], [3.8, 0.5, 3.5, 0.22, 0.19], [5.2, 1.7, 4.1, 0.46, 0.14], [6.6, 3.1, 5.0, 0.84, 0.1], [7.8, 4.7, 6.1, 1.36, 0.07], [8.7, 6.4, 7.2, 1.98, 0.04], [9.1, 7.6, 8.0, 2.4, 0.015]]
/** bidang ekor kecil, menunduk seperti ekor ikan pari */
const EKOR: Irisan[] = [[0.3, 4.6, 6.6, 0.0, 0.16], [1.1, 5.5, 7.1, -0.22, 0.11], [2.1, 6.9, 8.1, -0.62, 0.06], [2.8, 8.3, 8.9, -1.0, 0.02]]
const TANGAN = 2, KACA_R = [-6.4, -2.1]
/** sosok di kokpit: ramping, berhelm, tanpa ciri yang bisa dikenali. y = tinggi dudukan */
function sosok(b: Builder, tandai: (dari: number, n: number) => void) {
  const z = -3.9, y = 0.3; licinkan(b, licin([[0, y, z + 0.34, 0.2, 0.16], [0, y + 0.22, z + 0.3, 0.25, 0.18], [0, y + 0.44, z + 0.22, 0.31, 0.19], [0, y + 0.56, z + 0.18, 0.3, 0.15], [0, y + 0.62, z + 0.16, 0.1, 0.09]], 10), B.Gelap)
  // helm bulat telur, dengan visor madu yang memenuhi muka
  licinkan(b, new THREE.SphereGeometry(1, 14, 10).scale(0.2, 0.245, 0.235).translate(0, y + 0.86, z + 0.14), B.Toska); licinkan(b, new THREE.SphereGeometry(1, 12, 8).scale(0.168, 0.17, 0.2).translate(0, y + 0.85, z + 0.055), B.Lampu)
  // kaki lurus ke depan, tangan kiri di tuas, tangan kanan bisa terangkat ke kaca
  for (const s of [-1, 1]) { licinkan(b, tabung([[0.12 * s, y + 0.04, z + 0.3], [0.15 * s, y + 0.14, z - 0.3], [0.13 * s, y - 0.06, z - 0.95]], [0.11, 0.09, 0.05], 6), B.Gelap) }
  licinkan(b, tabung([[-0.3, y + 0.5, z + 0.2], [-0.38, y + 0.24, z + 0.02], [-0.2, y + 0.22, z - 0.34]], [0.08, 0.07, 0.055], 6), B.Gelap)
  const m = b.mat.length; licinkan(b, tabung([[0.3, y + 0.5, z + 0.2], [0.38, y + 0.24, z + 0.02], [0.2, y + 0.22, z - 0.34]], [0.08, 0.07, 0.055], 6), B.Gelap); licinkan(b, licin([[0.2, y + 0.22, z - 0.32, 0.04], [0.19, y + 0.23, z - 0.42, 0.075, 0.03], [0.18, y + 0.23, z - 0.54, 0.05, 0.02]], 6), B.Gelap); tandai(m, TANGAN)
}
/** bentuknya, dengan pengait untuk varian Fase 6 */
export function cermin(kait?: Kait) {
  const b = new Builder(), sendi: number[] = [], tandai = (dari: number, n: number) => { for (let i = dari; i < b.mat.length; i++) sendi[i] = n }
  // badan seperti tetes air yang ditarik panjang
  const badan: Ruas[] = [[0, -0.12, -11.4, 0.02], [0, -0.1, -10.2, 0.13, 0.12], [0, -0.06, -8.4, 0.3, 0.27], [0, -0.02, -6.4, 0.5, 0.42], [0, 0, -4.4, 0.68, 0.5], [0, 0.04, -2.2, 0.82, 0.62], [0, 0.1, 0, 0.84, 0.7], [0, 0.12, 2.4, 0.66, 0.6], [0, 0.1, 4.8, 0.4, 0.4], [0, 0.06, 7.2, 0.17, 0.18], [0, 0.04, 10.2, 0.02]]
  licinkan(b, licin(badan, 20), B.Badan); menyatu(b, SAYAP); for (const s of [-1, 1]) menyatu(b, EKOR, B.Badan, s as 1 | -1)
  // punggung yang mengalir dari belakang kubah
  licinkan(b, licin([[0, 0.56, -2.75, 0.46, 0.58], [0, 0.62, -1.7, 0.44, 0.48], [0, 0.58, 0.2, 0.34, 0.34], [0, 0.46, 2.6, 0.18, 0.2], [0, 0.34, 4.8, 0.03]], 14), B.Badan)
  // celah inti di kiri dan kanan punggung: amber hidup di bawah tiga bilah tipis
  for (const s of [-1, 1]) { licinkan(b, licin([[0.62 * s, 0.4, -0.6, 0.04], [0.72 * s, 0.44, 0.3, 0.24, 0.15], [0.7 * s, 0.42, 1.8, 0.26, 0.16], [0.52 * s, 0.34, 3.4, 0.16, 0.12], [0.4 * s, 0.28, 4.4, 0.03]], 12), B.Sarang); for (let i = 0; i < 4; i++) { const z = 0.1 + i * 0.85, q = 1 - i * 0.12; licinkan(b, tabung([[0.44 * s * q, 0.62, z - 0.2], [0.76 * s * q, 0.62, z + 0.12], [1.02 * s * q, 0.4, z + 0.5]], [0.05, 0.075, 0.03], 5), B.Toska) }
    // semburan: celah tipis di pangkal belakang sayap
    licinkan(b, licin([[1.0 * s, 0.05, 3.7, 0.3, 0.08], [1.05 * s, 0.05, 4.2, 0.34, 0.1], [1.0 * s, 0.05, 4.5, 0.26, 0.06]], 10), B.Sarang)
    // pita ekor yang panjang dan lentur
    licinkan(b, tabung([[0.5 * s, 0.02, 5.4], [0.75 * s, -0.02, 7.4], [0.7 * s, 0.02, 9.6], [0.95 * s, 0.1, 12.2]] as V[], [0.12, 0.09, 0.06, 0.012], 6), B.Toska) }
  sosok(b, tandai)
  // kubah madu: bidang bertitik tembus, tanpa rangka
  const kaca = b.mat.length; licinkan(b, licin([[0, 0.2, KACA_R[0], 0.05], [0, 0.34, -5.95, 0.32, 0.26], [0, 0.5, -5.2, 0.52, 0.62], [0, 0.6, -4.4, 0.6, 0.86], [0, 0.64, -3.6, 0.59, 0.88], [0, 0.64, -2.8, 0.5, 0.7], [0, 0.6, KACA_R[1], 0.4, 0.44]], 18), B.Kaca); tandai(kaca, 1)
  kait?.(b, tandai); const g = b.geometry(); g.setAttribute('aSendi', new THREE.Float32BufferAttribute(Float32Array.from({ length: b.mat.length }, (_, i) => sendi[i] ?? 0), 1)); return g
}
export const CERMIN: Rancangan = { geo: cermin, mesin: [[-1.02, 0.05, 4.5, 0.22], [1.02, 0.05, 4.5, 0.22]], ujung: [9.1, 2.4, 7.9],
  cat: { aksen: '#ffb93c', kedua: '#327d8f', fungsi: 'uniform float uNyala;',
    kanopi: `float q = max(0.0, dot(reflect(-V, N), normalize(vec3(-0.35, 0.8, -0.35)))); col = ramp(${hot('#8a4a14')}, ${hot('#d98b26')}, ${hot('#ffc04a')}, ${hot('#ffe9a6')}, t); if (q > 0.9) col = ${hot('#fffbe8')};`,
    awal: `if (m > 4.5 && m < 5.5) { float tepi = 1.0 - abs(dot(N, V)), q = dot(reflect(-V, N), normalize(vec3(-0.35, 0.8, -0.35))); bool kilap = q > 0.965 || q > 0.8 && q < 0.835 && op.z < -3.4; if (!kilap && bayer() > 0.36 + tepi * tepi * 1.0) discard; o = vec4(kilap ? ${hot('#fff8df')} : tepi > 0.66 ? ${hot('#c9781f')} : ${hot('#ffb63a')}, 1.0); return; }
      if (m > 11.5) { ${SARANG('op.xz', '0.2', '#8a3f10')} col *= 0.75 + 0.25 * uNyala; if (bayer() < 0.35 * uNyala) col = ${hot('#fff6d2')}; o = vec4(col, 1.0); return; }
      if (m > 10.5) { float q = dot(N, L) * 1.2 + 0.9 + N.y * 0.5 + pow(1.0 - max(0.0, dot(N, V)), 3.0) * 1.2; o = vec4(ramp(${hot('#143c4c')}, ${hot('#2a7180')}, ${hot('#6fbdb8')}, ${hot('#e2f8ec')}, q), 1.0); return; }`,
    badan: `vec3 R = reflect(-V, N); float h = R.y + (b.g - 0.5) * 0.1, g = bayer() * 0.12;
      // kulit cermin: pantulan langit dan tanah yang diwarnai toska, dengan satu garis cakrawala keemasan
      col = h > 0.78 + g ? ${hot('#f0fbf2')} : h > 0.42 + g ? ${hot('#b5ded5')} : h > 0.14 + g ? ${hot('#74b9b8')} : h > 0.03 + g * 0.5 ? ${hot('#ffd894')} : h > -0.3 + g ? ${hot('#2b6f80')} : h > -0.72 + g ? ${hot('#1d4f63')} : ${hot('#153a4e')};
      float tepi = 1.0 - max(0.0, dot(N, V)); if (tepi > 0.72) col = ${hot('#dff5ea')};
      // guratan halus mengikuti lengkung sayap
      if (ax > 1.2) { float u = (op.z - 0.06 * ax * ax - 0.35 * ax) * 1.15; if (abs(fract(u) - 0.5) < 0.022) col = mix(col, ${hot('#143c4c')}, 0.45); }` },
  gerak: { angka: () => ({ uLentur: { value: 0 }, uTangan: { value: 0 }, uNyala: { value: 0.4 } }), vertex: /* glsl */ `in float aSendi; uniform float uLentur, uTangan;
  vec3 ayun(vec3 v, float a){ float k = cos(a), s = sin(a); return vec3(v.x, v.y * k - v.z * s, v.y * s + v.z * k); }
  vec3 arah(vec3 v){ if (aSendi > 1.5) return ayun(v, uTangan * 1.2); float d = position.x * uLentur * 0.055; return aSendi > 0.5 || abs(position.x) < 1.2 ? v : normalize(vec3(v.x - v.y * d * 2.0, v.y + v.x * d * 2.0, v.z)); }
  vec3 letak(vec3 p){
    if (aSendi > 1.5) { vec3 e = vec3(0.3, 0.8, -3.7); return e + ayun(p - e, uTangan * 1.2); }
    if (aSendi > 0.5) {
      #ifdef TEPI
      return vec3(0.0);
      #endif
      return p; }
    float x = max(0.0, abs(p.x) - 1.2); p.y += x * x * uLentur * 0.04; p.x -= sign(p.x) * x * x * abs(uLentur) * 0.008; if (p.z > 7.0 && abs(p.x) < 1.5) p.y += (p.z - 7.0) * (p.z - 7.0) * 0.02 * uLentur; return p; }` } }
