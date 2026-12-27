// Misi 3.1: jet milik empat pilot Amber Wing. Lima bentuk berbeda "seperti barang sisa"; yang kelima adalah Walet ketinggian Bayu (walet3.ts).
import { Builder, mix3, plate, ring, type V } from '../../shape'
import { ATAS, B, SAMPING, kokpit, mesin, misil, nada, type Rancangan } from './alat'
import { TEPI, menyatu, mulut, noselDatar, type Irisan } from './menyatu'
import { PANEL, antena, bilah, insang, kelopak, mata, serong } from './teknologi'

/** kaca tetes: z awal, z akhir, y dasar, lebar, tinggi */
const tetes = (z0: number, z1: number, y: number, w: number, h: number, n = 12) => () => { const b = new Builder(), L = z1 - z0; b.loft([ring(0, y - 0.1, z0, 0.12, 0.08, n), ring(0, y, z0 + L * 0.18, w * 0.75, h * 0.6, n), ring(0, y, z0 + L * 0.42, w, h, n), ring(0, y, z0 + L * 0.7, w * 0.85, h * 0.85, n), ring(0, y - 0.05, z1, w * 0.25, h * 0.3, n)], B.Kaca); return b.geometry() }

// --- Zainab, "Harmattan": pencegat tua bersayap segitiga, mulut udara di hidung, satu sirip tinggi. Pasir, nila, emas
function zainab() {
  const b = new Builder(), N = 14
  b.loft([ring(0, 0, -8.8, 0.74, 0.74, N), ring(0, 0, -8.3, 0.84, 0.84, N), ring(0, 0.02, -6, 1.0, 1.0, N), ring(0, 0.05, -2, 1.1, 1.08, N), ring(0, 0.05, 3, 1.12, 1.08, N), ring(0, 0.02, 7.2, 0.98, 0.98, N)], B.Badan)
  b.loft([ring(0, 0, -8.86, 0.78, 0.78, N), ring(0, 0, -8.6, 0.82, 0.82, N)], B.Aksen); b.loft([ring(0, 0, -8.9, 0.6, 0.6, N), ring(0, 0, -8.8, 0.62, 0.62, N)], B.Gelap)
  b.loft([ring(0, 0, -10.5, 0.02, 0.02, 8), ring(0, 0, -9.9, 0.16, 0.16, 8), ring(0, 0, -9.1, 0.36, 0.36, 8), ring(0, 0, -8.8, 0.4, 0.4, 8)], B.Kedua)
  kokpit(b, -5, 0.95); b.loft([ring(0, 0.9, -3.45, 0.56, 0.72, 10), ring(0, 0.9, -2, 0.5, 0.66, 10), ring(0, 0.85, 2, 0.36, 0.5, 10), ring(0, 0.8, 5, 0.16, 0.34, 10)], B.Badan)
  // sentuhan modern: nosel berkelopak, bola bidik di depan kaca, saluran pendingin di punggung, antena bilah
  b.loft([ring(0, 0.02, 7.1, 0.99, 0.99, N), ring(0, 0.02, 7.55, 0.92, 0.92, N)], B.Logam); kelopak(b, 0, 0.02, 7.4, 0.8, 1.5, 12); mata(b, 0.0, 1.0, -7.05, 0.19); insang(b, 0, 1.58, -1.5, 0.5, 1.4, 5); antena(b, 0, 1.3, 1.6, 0.42); antena(b, 0, -1.0, -5.4, -0.34)
  for (const s of [-1, 1]) {
    const r0: V = [0.95 * s, -0.12, -1.9], r1: V = [0.95 * s, -0.12, 5.7], t0: V = [5.5 * s, -0.2, 4.6], t1: V = [5.5 * s, -0.2, 5.7]
    plate(b, r0, r1, mix3(r0, t0, 0.8), mix3(r1, t1, 0.8), ATAS, 0.24, 0.1, B.Badan); plate(b, mix3(r0, t0, 0.8), mix3(r1, t1, 0.8), t0, t1, ATAS, 0.1, 0.05, B.Aksen); bilah(b, [1.3 * s, -0.13, 5.6], [4.3 * s, -0.18, 5.6], 2, 0.5, B.Kedua)
    // taring di tepi depan sayap, dan rel ramping di ujungnya
    plate(b, mix3(r0, t0, 0.52), mix3(r1, t1, 0.4), [3.72 * s, -0.17, 1.7], [3.72 * s, -0.17, 3.2], ATAS, 0.13, 0.08, B.Badan); b.loft([ring(5.52 * s, -0.2, 3.6, 0.02, 0.02, 6), ring(5.52 * s, -0.2, 4.3, 0.09, 0.09, 6), ring(5.52 * s, -0.2, 6.2, 0.09, 0.09, 6), ring(5.52 * s, -0.2, 6.6, 0.03, 0.03, 6)], B.Kedua)
    plate(b, [0.8 * s, -0.05, 6], [0.8 * s, -0.05, 7.9], [3 * s, -0.15, 7.7], [3 * s, -0.15, 8.7], ATAS, 0.13, 0.05, B.Kedua)
    plate(b, [2.6 * s, -0.2, 1.6], [2.6 * s, -0.2, 3.6], [2.6 * s, -0.55, 1.8], [2.6 * s, -0.55, 3.4], SAMPING, 0.07, 0.07, B.Logam); misil(b, 2.6 * s, -0.72, 0.7, 3.3)
  }
  const f0: V = [0, 0.9, 2.2], f1: V = [0, 0.9, 7.6], g0: V = [0, 5, 6.7], g1: V = [0, 5, 8.6]
  plate(b, f0, f1, mix3(f0, g0, 0.85), mix3(f1, g1, 0.85), SAMPING, 0.2, 0.12, B.Badan); plate(b, mix3(f0, g0, 0.85), mix3(f1, g1, 0.85), g0, g1, SAMPING, 0.12, 0.08, B.Aksen)
  plate(b, [0, -0.95, 4.6], [0, -0.95, 7.2], [0, -1.75, 5.8], [0, -1.75, 7.2], SAMPING, 0.1, 0.05, B.Kedua)
  // tangki perut dengan gelang emas
  b.loft([ring(0, -1.55, -3.4, 0.04, 0.04, 8), ring(0, -1.55, -2.2, 0.36, 0.36, 8), ring(0, -1.55, 1.4, 0.38, 0.38, 8), ring(0, -1.5, 2.8, 0.05, 0.05, 8)], B.Kedua); b.loft([ring(0, -1.55, -1.2, 0.41, 0.41, 8), ring(0, -1.55, -0.8, 0.41, 0.41, 8)], B.Aksen); b.loft([ring(0, -1.55, -0.55, 0.41, 0.41, 8), ring(0, -1.55, -0.15, 0.41, 0.41, 8)], B.Aksen); plate(b, [0, -0.9, -1.4], [0, -0.9, 0.8], [0, -1.3, -1.2], [0, -1.3, 0.6], SAMPING, 0.09, 0.09, B.Logam)
  return b.geometry()
}
/** pasir terpoles angin; punggung nila; sirip bermotif simpul berlian */
const CAT_ZAINAB = `
  col = b.b + (b.g - 0.5) * 0.4 > 0.55 ? ${nada('#c99a63')} : ${nada('#e2bd86')}; if (N.y < -0.3) col = ${nada('#efd9b4', 't + 0.6')};
  if (ax < 1.25 && op.y > 0.62 + 0.16 * abs(fract(op.z * 0.5) - 0.5) * 2.0 && op.z > -7.6 && op.z < 6.6) col = ${nada('#39427c')};
  if (ax < 0.4 && op.y > 1.6) { vec2 q = vec2(op.z - 5.7 - (op.y - 2.7) * 0.5, op.y - 2.7); float d = abs(q.x) + abs(q.y); col = ${nada('#39427c')}; if (d < 1.0 && d > 0.78 || d < 0.52 && d > 0.3 || max(abs(q.x), abs(q.y)) < 0.68 && max(abs(q.x), abs(q.y)) > 0.54) col = ${nada('#ffd766', 't + 0.4')}; }
  if (ax > 1.3) { float z0 = -1.9 + (ax - 0.95) * 1.43; if (op.z - z0 < 0.38) col = ${nada('#8d5f45')}; if (op.z > 5.05 && op.y > -0.6) col = ${nada('#39427c')}; }
  ${PANEL([-7.4, -4.4, -1.6, 1.4, 4.6], 1.2, 0.74)} if (ax > 1.4 && op.y > -0.6 && op.z < 5.05 && (abs(op.z - 3.4) < 0.03 || abs(fract(ax * 0.7) - 0.5) < 0.02 && op.z > 3.4)) col *= 0.8;`

// --- Cole, "Longhorn": pesawat serang gempal, meriam di hidung, sayap lurus, dua mesin di punggung. Biru laut, krem
function cole() {
  const b = new Builder(), N = 12
  b.loft([ring(0, -0.25, -7.9, 0.5, 0.5, N, 0.8), ring(0, -0.15, -7.3, 0.86, 0.84, N, 0.8), ring(0, 0, -5.6, 1.12, 1.12, N, 0.75), ring(0, 0, -2, 1.2, 1.2, N, 0.75), ring(0, 0.05, 3, 1.05, 1.05, N, 0.75), ring(0, 0.3, 7.4, 0.5, 0.55, N, 0.8), ring(0, 0.35, 8, 0.2, 0.25, N, 0.8)], B.Badan)
  // laras berputar: enam pipa di dalam cincin
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, x = Math.cos(a) * 0.2, y = -0.55 + Math.sin(a) * 0.2; b.loft([ring(x, y, -9.7, 0.075, 0.075, 5), ring(x, y, -7.5, 0.075, 0.075, 5)], B.Logam) } for (const z of [-9.4, -8.3]) b.loft([ring(0, -0.55, z, 0.34, 0.34, 10), ring(0, -0.55, z + 0.18, 0.34, 0.34, 10)], B.Logam); b.loft([ring(0, -0.55, -7.95, 0.42, 0.42, 10), ring(0, -0.5, -7.2, 0.5, 0.5, 10)], B.Gelap)
  kokpit(b, -4.9, 1.1, 1.05); b.loft([ring(0, 0.95, -3.2, 0.66, 0.75, 10, 0.8), ring(0, 0.9, -1, 0.5, 0.55, 10, 0.8), ring(0, 0.85, 2, 0.2, 0.3, 10)], B.Badan)
  for (const s of [-1, 1]) {
    const r0: V = [1.05 * s, -0.6, -1.7], r1: V = [1.05 * s, -0.6, 1.9], t0: V = [8.2 * s, 0.05, -0.9], t1: V = [8.2 * s, 0.05, 1.5]
    plate(b, r0, r1, mix3(r0, t0, 0.8), mix3(r1, t1, 0.8), ATAS, 0.34, 0.2, B.Badan); plate(b, mix3(r0, t0, 0.8), mix3(r1, t1, 0.8), t0, t1, ATAS, 0.2, 0.15, B.Putih); plate(b, t0, t1, [8.75 * s, -0.4, -0.3], [8.75 * s, -0.4, 1.5], ATAS, 0.15, 0.06, B.Aksen)
    b.loft([ring(1.75 * s, 1.55, 1.2, 0.98, 0.98, N), ring(1.75 * s, 1.55, 1.7, 1.08, 1.08, N), ring(1.75 * s, 1.55, 3.6, 1.0, 1.0, N), ring(1.75 * s, 1.6, 5.2, 0.8, 0.8, N)], B.Badan); b.loft([ring(1.75 * s, 1.55, 1.14, 0.84, 0.84, N), ring(1.75 * s, 1.55, 1.3, 0.84, 0.84, N)], B.Gelap); b.loft([ring(1.75 * s, 1.55, 0.7, 0.03, 0.03, 8), ring(1.75 * s, 1.55, 1.2, 0.3, 0.3, 8)], B.Aksen); mesin(b, 1.75 * s, 1.6, 6.1, 0.66, 1.1); plate(b, [0.7 * s, 0.7, 2], [0.7 * s, 0.7, 4.6], [1.3 * s, 1.1, 2.2], [1.3 * s, 1.1, 4.4], [0, 1, 0], 0.16, 0.16, B.Badan)
    plate(b, [0.2 * s, 0.4, 5.7], [0.2 * s, 0.4, 7.9], [3.4 * s, 0.4, 6], [3.4 * s, 0.4, 7.9], ATAS, 0.17, 0.12, B.Badan)
    plate(b, [3.4 * s, -0.7, 6.3], [3.4 * s, -0.7, 7.8], [3.4 * s, 1.9, 6.1], [3.4 * s, 1.9, 7.9], SAMPING, 0.14, 0.12, B.Badan); plate(b, [3.4 * s, 1.9, 6.1], [3.4 * s, 1.9, 7.9], [3.4 * s, 2.9, 6.6], [3.4 * s, 2.9, 7.9], SAMPING, 0.12, 0.07, B.Putih)
    b.loft([ring(2.9 * s, -0.75, -2.2, 0.08, 0.08, 8), ring(2.9 * s, -0.75, -1.5, 0.36, 0.4, 8), ring(2.9 * s, -0.75, 1.4, 0.36, 0.4, 8), ring(2.9 * s, -0.7, 2.6, 0.08, 0.1, 8)], B.Badan)
    for (const x of [4.5, 6]) { plate(b, [x * s, -0.4, -0.6], [x * s, -0.4, 0.8], [x * s, -0.75, -0.5], [x * s, -0.75, 0.7], SAMPING, 0.06, 0.06, B.Logam); misil(b, x * s, -0.9, -1.7, 2.8) }
  }
  return b.geometry()
}
/** dua biru yang bertemu miring, tambalan logam, dan sepasang tanduk krem melengkung dari hidung */
const CAT_COLE = `
  col = op.z * 0.5 + op.y + ax * 0.35 + (b.b - 0.5) * 2.4 > 0.3 ? ${nada('#2f6f94')} : ${nada('#28517a')}; if (N.y < -0.35) col = ${nada('#8fb0bd', 't + 0.6')};
  if (ax < 1.25 && op.z < -2.2) { float u = op.z + 7.4, y = -0.28 + 0.13 * u + 0.035 * u * u; float w = 0.17 * (1.0 - u / 5.6); if (u > 0.2 && u < 5.4 && abs(op.y - y + 0.08) < w) col = ${nada('#f6e7d8', 't + 0.4')}; if (op.z < -7.0) col = ${nada('#f6e7d8', 't + 0.2')}; }
  if (ax > 0.7 && ax < 1.2 && op.z > 3.4 && op.z < 4.3 && op.y > -0.5 && op.y < 0.3) { col = ${nada('#9a94a3')}; vec2 q = abs(fract(vec2(op.z, op.y) * 2.4) - 0.5); if (max(q.x, q.y) > 0.44) col *= 0.75; }
  if (ax > 1.4 && ax < 2.9 && op.y > 0.5 && op.z > 4.4) col = mix(col, ${c0('#3a3040')}, 0.55);
  if (ax > 1.5 && op.y < 0.3 && op.z < 3.0 && abs(fract(ax * 0.62) - 0.5) < 0.02) col *= 0.75;`
function c0(h: string) { const n = parseInt(h.slice(1), 16); return `vec3(${[n >> 16, (n >> 8) & 255, n & 255].map(v => (v / 255).toFixed(3)).join(',')})` }

// --- Hana, "Shiro": badan putih mulus yang menyatu dengan sayap menyapu ke depan, dua mesin terpisah, dan ekor runcing di antaranya
const SAYAP_HANA: Irisan[] = [[0, -8.2, 5.6, 0.02, 0.66], [0.6, -7.4, 5.2, 0.02, 0.62], [1.2, -4.4, 6.5, 0.02, 0.5], [2.1, -2.2, 6.7, 0.02, 0.4], [2.7, -1.4, 4.7, 0.04, 0.3], [3.6, -1.5, 4.4, 0.08, 0.23], [4.6, -2.0, 2.5, 0.13, 0.17], [5.6, -2.7, 1.5, 0.18, 0.11], [6.8, -3.7, -1.3, 0.26, 0.04]]
function hana() {
  const b = new Builder(), N = 12; menyatu(b, SAYAP_HANA)
  b.loft([ring(0, -0.2, -12.6, 0.03, 0.03, N), ring(0, -0.16, -10.2, 0.33, 0.28, N), ring(0, -0.05, -7.4, 0.62, 0.56, N), ring(0, 0.05, -4.4, 0.72, 0.7, N), ring(0, 0.1, 0, 0.6, 0.66, N), ring(0, 0.1, 4.6, 0.42, 0.44, N), ring(0, 0.06, 7, 0.22, 0.2, N), ring(0, 0.04, 9.4, 0.03, 0.03, N)], B.Badan)
  kokpit(b, -6.3, 0.6, 0.92); b.loft([ring(0, 0.58, -4.9, 0.46, 0.5, 10), ring(0, 0.62, -2.4, 0.38, 0.36, 10), ring(0, 0.52, 2.6, 0.14, 0.18, 10)], B.Badan)
  for (const s of [-1, 1]) {
    // punggungan panjang di atas tiap mesin, berakhir di nosel datar
    b.loft([ring(1.35 * s, 0.16, -3.4, 0.12, 0.08, 10), ring(1.4 * s, 0.24, -1.4, 0.5, 0.36, 10, 0.85), ring(1.45 * s, 0.22, 2.4, 0.62, 0.46, 10, 0.8), ring(1.45 * s, 0.1, 5.9, 0.6, 0.38, 10, 0.6)], B.Badan); noselDatar(b, 1.45 * s, 0.08, 6.1, 0.56, 0.32, 1.35, 2)
    mulut(b, s, [[-4.4, 0.66, 1.62, -0.86, -0.16], [-2.4, 0.66, 1.86, -0.94, -0.1], [2, 0.7, 2.05, -0.78, 0], [5.6, 0.86, 2.0, -0.36, 0.1]], 0.8)
    // sayap kecil besar di samping kokpit
    plate(b, [0.62 * s, 0.2, -7.6], [0.7 * s, 0.2, -5.4], [2.9 * s, 0.46, -5.7], [3 * s, 0.46, -4.7], ATAS, 0.11, 0.04, B.Kedua); insang(b, 1.42 * s, 0.6, -0.8, 0.5, 1.5, 5)
    b.loft([ring(6.86 * s, 0.26, -4.7, 0.03, 0.03, 6), ring(6.86 * s, 0.26, -4.1, 0.13, 0.13, 6), ring(6.86 * s, 0.26, -1.5, 0.13, 0.13, 6), ring(6.86 * s, 0.26, -0.8, 0.03, 0.03, 6)], B.Putih)
    plate(b, [1.75 * s, -0.3, 3.8], [1.75 * s, -0.3, 6], [2.6 * s, -1.25, 5.2], [2.6 * s, -1.25, 6.3], [0.75, 0.66 * s, 0], 0.08, 0.04, B.Kedua)
  }
  const f0: V = [0, 0.4, 2.6], f1: V = [0, 0.2, 7.4], g0: V = [0, 3.8, 6.3], g1: V = [0, 3.8, 7.9]
  plate(b, f0, f1, mix3(f0, g0, 0.72), mix3(f1, g1, 0.72), SAMPING, 0.15, 0.1, B.Badan); plate(b, mix3(f0, g0, 0.72), mix3(f1, g1, 0.72), g0, g1, SAMPING, 0.1, 0.05, B.Kedua)
  return b.geometry()
}
/** putih gading berpanel halus, punggungan mesin abu gelap, dan ombak nila yang mengikuti gerigi tepi belakang */
const OMBAK = (u: string, v: string) => `{ vec2 q = vec2(${u}, ${v}); float baris = floor(q.y), x = fract(q.x + mod(baris, 2.0) * 0.5) - 0.5, r = length(vec2(x, fract(q.y))); if (q.y > 0.0 && q.y < 2.0) col = r < 0.2 || r > 0.36 ? ${nada('#3c4a86', 't - 0.3')} : ${nada('#f3ece2', 't + 0.3')}; }`
const CAT_HANA = `
  col = ${nada('#efe6da', 't + 0.15')}; if (N.y < -0.3) col = ${nada('#cfd4de', 't + 0.6')}; float k = belakang(ax) - op.z, d = op.z - depan(ax);
  if (ax > 2.2 && op.y < 0.6 && op.y > -0.3) { ${OMBAK('ax * 0.9', 'k * 1.25')} if (ax > 6.0) col = ${nada('#3c4a86')}; if (abs(d - 0.45) < 0.04 || abs(fract(ax * 0.55) - 0.5) < 0.016 && k > 1.6 && d > 0.45) col *= 0.8; }
  if (ax > 0.75 && ax < 2.15 && op.y > 0.0) { float u = abs(ax - 1.43); if (op.z > -2.6 && u < 0.3 + 0.07 * step(0.5, fract(op.z * 0.45))) col = ${nada('#5b5f78')}; else if (op.z > -2.6 && u < 0.42) col = ${nada('#3c4a86')}; }
  if (ax < 0.75 && op.y > -0.08 && op.y < 0.06 && op.z > -10.4 && op.z < -4.4) col = ${nada('#3c4a86')};
  if (ax < 0.45 && op.z < -10.3) col = ${nada('#3c4a86')};
  if (ax < 0.3 && op.y > 1.3) ${OMBAK('(op.z - op.y) * 0.95', '(3.0 - op.y) * 1.9')}
  if (ax < 2.1 && op.y < 1.2) for (int i = 0; i < 4; i++) { float g = abs(fract(ax * 1.2) - 0.5) * 0.35; if (abs(op.z - (float[4](-8.6, -4.0, -0.2, 3.2))[i] - g) < 0.035) col *= 0.78; }`

// --- Mateo, "Cóndor": bulat, sayap lebar di atas badan dengan ujung seperti jari bulu. Tambalan hangat, kerah putih
function mateo() {
  const b = new Builder(), N = 14
  b.loft([ring(0, -0.15, -6.9, 0.2, 0.2, N), ring(0, -0.1, -6.5, 0.72, 0.68, N), ring(0, 0, -5.2, 1.3, 1.22, N), ring(0, 0.05, -2.8, 1.62, 1.55, N), ring(0, 0.1, 0.4, 1.66, 1.6, N), ring(0, 0.3, 3.8, 1.15, 1.1, N), ring(0, 0.6, 7, 0.42, 0.45, N), ring(0, 0.65, 7.5, 0.12, 0.14, N)], B.Badan)
  // kerah bulu putih di belakang kokpit, seperti burung kondor
  b.loft([ring(0, 0.08, -2.35, 1.66, 1.6, N), ring(0, 0.1, -2.05, 1.8, 1.74, N), ring(0, 0.1, -1.55, 1.8, 1.74, N), ring(0, 0.1, -1.25, 1.68, 1.62, N)], B.Putih)
  kokpit(b, -4.2, 1.15, 1.15)
  b.loft([ring(0, -1.35, -1.6, 0.4, 0.2, 10, 0.7), ring(0, -1.45, -0.8, 0.95, 0.5, 10, 0.7), ring(0, -1.35, 2, 0.9, 0.5, 10, 0.7), ring(0, -0.9, 3.4, 0.4, 0.3, 10, 0.7)], B.Kedua)
  for (const s of [-1, 1]) {
    const r0: V = [0.7 * s, 1.35, -1.5], r1: V = [0.7 * s, 1.35, 2.1], t0: V = [7.4 * s, 1.75, -0.7], t1: V = [7.4 * s, 1.75, 1.9]
    plate(b, r0, r1, t0, t1, ATAS, 0.34, 0.16, B.Badan)
    for (let i = 0; i < 4; i++) { const z = -0.6 + i * 0.66, naik = [0.95, 0.72, 0.5, 0.28][i]; plate(b, [7.35 * s, 1.75, z], [7.35 * s, 1.75, z + 0.52], [(9.35 - i * 0.14) * s, 1.75 + naik, z + 0.25 + i * 0.22], [(9.35 - i * 0.14) * s, 1.75 + naik, z + 0.55 + i * 0.22], ATAS, 0.09, 0.04, i % 2 ? B.Putih : B.Gelap) }
    // mesin: mulut udara serong bersudut, nosel berkelopak
    b.loft([serong(ring(3.1 * s, 0.85, -2.9, 0.7, 0.66, 10, 0.75), 0.85, 0.45), serong(ring(3.1 * s, 0.85, -2.3, 0.78, 0.76, 10, 0.8), 0.85, 0.25), ring(3.1 * s, 0.85, 0.6, 0.72, 0.72, 10), ring(3.1 * s, 0.9, 1.6, 0.56, 0.56, 10)], B.Aksen); b.loft([serong(ring(3.1 * s, 0.85, -2.95, 0.58, 0.54, 10, 0.75), 0.85, 0.45), serong(ring(3.1 * s, 0.85, -2.7, 0.58, 0.54, 10, 0.75), 0.85, 0.45)], B.Gelap); kelopak(b, 3.1 * s, 0.9, 1.45, 0.5, 1.15, 8)
    // bilah kendali di tepi belakang, dan penggerak di pangkal bulu ujung sayap
    bilah(b, [1.9 * s, 1.42, 2.02], [6.9 * s, 1.72, 1.85], 3, 0.55, B.Kedua); b.loft([ring(7.4 * s, 1.75, -1.1, 0.04, 0.04, 6), ring(7.4 * s, 1.75, -0.7, 0.15, 0.17, 6), ring(7.4 * s, 1.75, 2, 0.15, 0.17, 6), ring(7.4 * s, 1.75, 2.5, 0.04, 0.04, 6)], B.Logam)
    const f0: V = [0.3 * s, 0.75, 4.9], f1: V = [0.3 * s, 0.75, 7.3], g0: V = [2.5 * s, 3, 6.7], g1: V = [2.5 * s, 3, 8.1], n: V = [0.7 * s, -0.7, 0]
    plate(b, f0, f1, mix3(f0, g0, 0.75), mix3(f1, g1, 0.75), n, 0.15, 0.1, B.Badan); plate(b, mix3(f0, g0, 0.75), mix3(f1, g1, 0.75), g0, g1, n, 0.1, 0.05, B.Aksen)
    plate(b, [5.1 * s, 1.4, -0.2], [5.1 * s, 1.4, 1.2], [5.1 * s, 1, -0.1], [5.1 * s, 1, 1.1], SAMPING, 0.06, 0.06, B.Logam); misil(b, 5.1 * s, 0.85, -1.1, 2.8)
  }
  mata(b, 0, -1.02, -5.6, 0.3); antena(b, 0, 1.72, 0.4, 0.5); antena(b, 0, 1.35, 2.7, 0.36); insang(b, 0, 1.72, -0.9, 0.7, 1.1, 4)
  return b.geometry()
}
/** panel tambalan dari pesawat lain, dan pita tenun bergerigi mengelilingi badan */
const CAT_MATEO = `
  vec2 petak = floor(vec2(op.z * 0.62 + 20.0, (ax > 1.75 ? ax * 0.55 : op.y * 0.8) + 10.0)); float h = fract(sin(dot(petak, vec2(12.9, 78.2))) * 437.5);
  col = h < 0.42 ? ${nada('#d9b48a')} : h < 0.66 ? ${nada('#b98a63')} : h < 0.84 ? ${nada('#8f7a86')} : ${nada('#c56a3f')}; vec2 tepi = abs(fract(vec2(op.z * 0.62 + 20.0, (ax > 1.75 ? ax * 0.55 : op.y * 0.8) + 10.0)) - 0.5); if (max(tepi.x, tepi.y) > 0.47) col *= 0.74;
  if (N.y < -0.4 && ax < 1.6) col = ${nada('#e9d3ac', 't + 0.6')};
  if (ax < 1.75 && op.z > 1.5 && op.z < 3.6) { float g = abs(fract(atan(op.y, op.x) * 2.55) - 0.5) * 2.0, q = (op.z - 1.5) / 2.1; col = ${nada('#7c2f42')}; if (q < 0.1 || q > 0.9) col = ${nada('#f6e7d8', 't + 0.3')}; else if (abs(q - 0.3 - g * 0.4) < 0.1) col = ${nada('#ff8a3c', 't + 0.3')}; else if (abs(q - 0.7 + g * 0.4) < 0.07) col = ${nada('#4fa3a0', 't + 0.3')}; }
  if (ax < 1.0 && op.z < -6.1) col = ${nada('#ff8a3c', 't + 0.2')};
  if (ax > 1.75 && op.z > 1.35 && op.y > 1.0) col = abs(fract(ax * 1.1) - 0.5) * 2.0 > (op.z - 1.35) * 1.5 ? ${nada('#7c2f42')} : ${nada('#ff8a3c', 't + 0.2')};
  ${PANEL([-4.6, 0.6, 4.6], 1.75, 0.76)}`

export const SKUADRON = {
  zainab: { geo: zainab, kaca: tetes(-6.7, -3.2, 0.98, 0.56, 0.78), cat: { badan: CAT_ZAINAB, aksen: '#ffd766', kedua: '#39427c' }, lampu: [-2.8, 0.02, 1.35], mesin: [[0, 0.02, 8.5, 0.7]], ujung: [5.5, -0.2, 5.2] },
  cole: { geo: cole, kaca: tetes(-6.5, -2.7, 1.05, 0.72, 0.92), cat: { badan: CAT_COLE, aksen: '#c0392f', kedua: '#f6e7d8', putih: nada('#f6e7d8', 't + 0.2') }, lampu: [-1.0, 0.52, 1.25, 1.3], mesin: [[-1.75, 1.6, 6.1, 0.66], [1.75, 1.6, 6.1, 0.66]], ujung: [8.75, -0.4, 0.8] },
  hana: { geo: hana, kaca: tetes(-8.1, -4.5, 0.58, 0.48, 0.66), cat: { badan: CAT_HANA, aksen: '#f6e7d8', kedua: '#3c4a86', fungsi: TEPI(SAYAP_HANA) }, lampu: [5.3, 1.32, 1.15, 0.5], mesin: [[-1.45, 0.08, 7.2, 0.42], [1.45, 0.08, 7.2, 0.42]], datar: true, ujung: [6.86, 0.26, -1.4] },
  mateo: { geo: mateo, kaca: tetes(-5.9, -2.1, 1.1, 0.86, 1.02), cat: { badan: CAT_MATEO, aksen: '#ff8a3c', kedua: '#7c2f42' }, lampu: [-3.75, 0, 1.5, 1.75], mesin: [[-3.1, 0.9, 2.3, 0.44], [3.1, 0.9, 2.3, 0.44]], ujung: [9.3, 2.6, 0] },
} satisfies Record<string, Rancangan>
