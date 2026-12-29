// Pembuka Fase 6: bangkai Cermin di hanggar bawah Meridian. Sayap kanannya patah, kubahnya membuka seperti kelopak, dan separuh syal merah terlihat di leher pilotnya.
import * as THREE from 'three'
import { hot } from '../../glsl'
import { Builder, box, plate, type V } from '../../shape'
import { licin, tabung } from '../../laguna/loft'
import { ATAS, B, licinkan, nada, type Rancangan } from '../fase3/alat'
import { CERMIN, cermin } from '../fase4/cermin'
import type { Cat } from '../fase3/alat'

const PATAH = 3.4 // x tempat sayap kanannya patah
/** uKubah 0 = tertutup, 1 = terbuka seperti kelopak. uNyala = sisa cahaya intinya */
export const CERMIN_PATAH: Rancangan = { ...CERMIN, geo: () => { const g = cermin((b, tandai) => {
  // buang sayap kanan di luar patahan, lalu tutup dengan tepi bergerigi yang memperlihatkan rongganya
  const pos: number[] = [], nrm: number[] = [], soft: number[] = [], mat: number[] = []; for (let i = 0; i < b.mat.length; i += 3) { const x = Math.min(b.pos[i * 3], b.pos[i * 3 + 3], b.pos[i * 3 + 6]); if (b.mat[i] === B.Badan && x > PATAH - 0.4) continue; for (let k = 0; k < 9; k++) { pos.push(b.pos[i * 3 + k]); nrm.push(b.nrm[i * 3 + k]); soft.push(b.soft[i * 3 + k]) } mat.push(b.mat[i], b.mat[i + 1], b.mat[i + 2]) } b.pos = pos; b.nrm = nrm; b.soft = soft; b.mat = mat
  for (let i = 0; i < 6; i++) { const z = -0.5 + i * 0.66, L = 0.5 + (i * 7 % 5) * 0.22; plate(b, [2.1, 0.08, z], [2.1, 0.08, z + 0.62], [2.4 + L, 0.12 + (i % 2) * 0.12, z + 0.2], [2.4 + L * 0.8, 0.12, z + 0.5], ATAS, 0.12, 0.03, B.Gelap) }
  for (const [z, l] of [[0.4, 1.5], [1.5, 1.1], [2.5, 1.7]]) licinkan(b, tabung([[2.2, 0.1, z], [2.5 + l * 0.4, 0.05, z + 0.1], [2.4 + l * 0.7, -0.3, z + 0.3]] as V[], [0.05, 0.04, 0.02], 5), B.Sarang)
  // separuh syal merah di leher
  const m = b.mat.length; licinkan(b, new THREE.TorusGeometry(0.15, 0.055, 6, 14).rotateX(Math.PI / 2).translate(0, 0.94, -3.74), B.Aksen); plate(b, [0.06, 0.96, -3.9], [0.2, 0.94, -3.86], [0.1, 0.62, -4.0], [0.22, 0.66, -3.98], [0, 0.2, 1], 0.02, 0.015, B.Aksen); tandai(m, 0) })
  // sendi ditulis ulang: setelah pembuangan segitiga, kaca dikenali dari bahannya; tangan tidak bergerak lagi
  const M = g.getAttribute('aMat'), n = g.getAttribute('aSendi') as THREE.BufferAttribute; for (let i = 0; i < M.count; i++) n.setX(i, M.getX(i) === B.Kaca ? 1 : 0); return g },
  cat: { ...(CERMIN.cat as Cat), aksen: '#b8372c', badan: (CERMIN.cat as Cat).badan + ` if (abs(b.r - 0.5) < 0.02 || b.g > 0.72) col = ${hot('#24404c')}; if (abs(fract(op.x * 1.3 + op.z * 0.8 + b.b) - 0.5) < 0.012) col = ${hot('#eaf6ee')};` },
  gerak: { angka: () => ({ uKubah: { value: 0 }, uNyala: { value: 0.15 } }), vertex: /* glsl */ `in float aSendi; uniform float uKubah; vec3 arah(vec3 v){ return v; }
  vec3 letak(vec3 p){ if (aSendi < 0.5) return p;
    #ifdef TEPI
    return vec3(0.0);
    #endif
    float a = uKubah * 1.35 * smoothstep(0.02, 0.3, abs(p.x) + 0.02), s = sign(p.x + 1e-4); vec2 q = p.xy - vec2(s * 0.55, 0.42); float k = cos(a * s), n = sin(-a * s); return vec3(s * 0.55 + q.x * k - q.y * n, 0.42 + q.x * n + q.y * k, p.z); }` } }

// --- sudut hanggar bawah: lantai basah, dinding berusuk, tangki dan peti, dan satu lampu gantung berantai sakelar. uTerang 0..1 = lampunya
export const HANGGAR_BAWAH: Rancangan = { mesin: [], geo: () => { const b = new Builder(); box(b, 0, -1.6, 0, 46, 0.5, 40, B.Badan); box(b, 0, -1.2, 18, 46, 16, 1, B.Kedua); box(b, -22, -1.2, 0, 1, 16, 40, B.Kedua); for (let i = 0; i < 8; i++) box(b, -20 + i * 5.6, -1.2, 17.2, 0.8, 16, 0.8, B.Logam); for (let i = 0; i < 6; i++) box(b, -21.2, -1.2, -16 + i * 6, 0.8, 16, 0.8, B.Logam)
  for (const [x, z, k] of [[-16, 12, 3], [-12.6, 13, 2.2], [-17, 8.4, 2], [15, 13, 3.2]]) { box(b, x, -1.1, z, k * 1.3, k, k, B.Putih); box(b, x, -1.1 + k * 0.44, z, k * 1.34, k * 0.12, k * 1.04, B.Gelap) } licinkan(b, tabung([[10, -1.1, 14], [10, 4, 14]], 1.7, 12), B.Logam)
  // dua penopang bangkai
  for (const [x, z] of [[-1.4, -5], [1.4, -5], [-1.6, 3], [1.6, 3]]) plate(b, [x * 1.5, -1.1, z - 0.4], [x * 1.5, -1.1, z + 0.4], [x * 0.3, -0.42, z - 0.3], [x * 0.3, -0.42, z + 0.3], [1, 0.4, 0], 0.12, 0.1, B.Bingkai)
  licinkan(b, tabung([[0, 15, -2], [0, 7.6, -2]], 0.06, 4), B.Gelap); licinkan(b, licin([[0, 7.8, -2, 0.2], [0, 7.6, -2, 0.5], [0, 6.9, -2, 1.5], [0, 6.85, -2, 1.5]], 14), B.Kedua); licinkan(b, new THREE.SphereGeometry(0.5, 12, 8).translate(0, 6.75, -2), B.Lampu); licinkan(b, tabung([[0.9, 6.9, -2], [0.9, 4.9, -2]], 0.03, 4), B.Logam); licinkan(b, new THREE.SphereGeometry(0.09, 6, 5).translate(0.9, 4.85, -2), B.Aksen); return b.geometry() },
  cat: { aksen: '#e0a23a', kedua: '#3a4258', putih: nada('#7d6f5a', 't - 0.3'), fungsi: 'uniform float uTerang;', kanopi: `col = uTerang > 0.5 ? ${hot('#fff0c4')} : ${hot('#4a4030')};`, badan: `col = ${nada('#5a6278')};`,
    awal: `{ vec3 q = op - vec3(0.0, 6.7, -2.0); float d = length(q.xz) / max(0.6, 7.4 - op.y), sinar = uTerang * smoothstep(1.25, 0.55, d + (bayer() - 0.5) * 0.16) * max(0.0, dot(N, normalize(-q))); if (m < 0.5) { bool basah = b.g > 0.52; col = ramp(${hot('#0d1020')}, ${hot('#232a40')}, ${hot('#7a6a56')}, ${hot('#e8c98a')}, sinar * 3.4 + 0.25 + (basah ? 0.35 : 0.0)); if (abs(fract(op.x / 5.6) - 0.5) > 0.49 || abs(fract(op.z / 5.6) - 0.5) > 0.49) col *= 0.7; o = vec4(col, 1.0); return; } if (m > 2.5 && m < 9.5) { vec3 k = m > 5.5 && m < 6.5 ? ${hot('#3a4258')} : m > 3.5 && m < 4.5 ? ${hot('#7d6f5a')} : ${hot('#4c5268')}; float g = 0.16 + sinar * 1.3; o = vec4(k * (g > 0.9 ? 1.15 : g > 0.5 ? 0.8 : g > 0.25 ? 0.5 : 0.24), 1.0); return; } }` }, gerak: { angka: () => ({ uTerang: { value: 1 } }), vertex: 'vec3 arah(vec3 v){ return v; } vec3 letak(vec3 p){ return p; }' } }
