// Misi 3.3: feri pengungsi dan perahu nelayan. Lambungnya permukaan melengkung dari penampang; pagar dan jala digambar sebagai pola berlubang supaya ringan.
import * as THREE from 'three'
import { Builder, box, join, plate, ring, type V } from '../../shape'
import { acak, licin, tabung, type Ruas } from '../../laguna/loft'
import { ATAS, B, SAMPING, licinkan, nada, type Rancangan } from './alat'

/** satu penampang lambung: letak z di geladak, setengah lebar, tinggi bibir, dalam lunas, kegemukan (1 = V tajam, 7 = hampir persegi dengan sudut membulat), mundurnya lunas */
type Gading = [z: number, w: number, atas: number, lunas: number, gemuk: number, mundur: number]
const titikGading = ([z, w, a, d, p, m]: Gading, v: number, s: number): V => [s * w * (1 - v ** p), a - v * (a + d), z + m * v ** 0.8]
function lembar(b: Builder, baris: V[][], mat: number, luar: number) {
  const n = baris[0].length, pos = baris.flat(2), idx: number[] = []; for (let i = 0; i < baris.length - 1; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j, c = a + n; idx.push(a, a + 1, c, c, a + 1, c + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals()
  const P = g.getAttribute('position'), N = g.getAttribute('normal'); let k = 0; for (let i = 0; i < P.count; i++) k += P.getX(i) * N.getX(i); licinkan(b, g, mat, undefined, k * luar < 0)
}
function lambung(b: Builder, G: Gading[], /** tinggi geladak di z */ geladak: (z: number) => number, tebal: number) {
  const V8 = [0, 0.1, 0.25, 0.42, 0.6, 0.76, 0.88, 0.96, 1]; lembar(b, G.map(g => [...V8.map(v => titikGading(g, v, -1)), ...V8.slice(0, -1).reverse().map(v => titikGading(g, v, 1))]), B.Badan, 1)
  // buritan tertutup, geladak, dan sisi dalam pagar lambung
  const A = G[G.length - 1]; b.part([[...V8.map(v => titikGading(A, v, -1)), ...V8.slice(0, -1).reverse().map(v => titikGading(A, v, 1))]], B.Badan)
  const dek = G.map(g => { const y = geladak(g[0]), v = Math.max(0, (g[2] - y) / (g[2] + g[3])); return { v, x: Math.max(0.02, titikGading(g, v, 1)[0] - tebal), y, z: titikGading(g, v, 1)[2] } })
  for (let i = 0; i < dek.length - 1; i++) { const p = dek[i], q = dek[i + 1]; b.part([[[-p.x, p.y, p.z], [-q.x, q.y, q.z], [q.x, q.y, q.z], [p.x, p.y, p.z]]], B.Bingkai) }
  for (const s of [-1, 1]) lembar(b, G.map((g, i) => [0, 1].map((k): V => { const q = titikGading(g, dek[i].v * k, s); return [q[0] - s * tebal, q[1] + (k ? 0 : 0.02), q[2]] })), B.Putih, -1)
  { const g: Gading = [A[0] - tebal, ...A.slice(1)] as Gading, v = dek[dek.length - 1].v, [p, q] = [titikGading(g, 0, 1), titikGading(g, v, 1)]; b.part([[[-p[0], p[1], p[2]], [p[0], p[1], p[2]], [q[0], q[1], q[2]], [-q[0], q[1], q[2]]]], B.Putih); box(b, 0, p[1] - 0.06, p[2] + tebal * 0.5, p[0] * 2, 0.14, tebal * 1.6, B.Bingkai) }
  // bibir atas
  for (const s of [-1, 1]) for (let i = 0; i < G.length - 1; i++) { const p = titikGading(G[i], 0, s), q = titikGading(G[i + 1], 0, s), l = tebal * 1.3; join(b, [[p[0] + s * 0.06, p[1] + 0.08, p[2]], [p[0] - s * l, p[1] + 0.08, p[2]], [p[0] - s * l, p[1] - 0.06, p[2]], [p[0] + s * 0.06, p[1] - 0.06, p[2]]], [[q[0] + s * 0.06, q[1] + 0.08, q[2]], [q[0] - s * l, q[1] + 0.08, q[2]], [q[0] - s * l, q[1] - 0.06, q[2]], [q[0] + s * 0.06, q[1] - 0.06, q[2]]], B.Bingkai) }
}
/** bidang berlubang dua sisi (pagar atau jala): polanya di cat, bahan Kaca */
const tirai = (b: Builder, a: V, c: V, d: V, e: V) => b.part([[a, c, d, e], [e, d, c, a]], B.Kaca)
const pagar = (b: Builder, jalur: V[], h = 1.1) => { for (let i = 0; i < jalur.length - 1; i++) { const p = jalur[i], q = jalur[i + 1]; tirai(b, p, q, [q[0], q[1] + h, q[2]], [p[0], p[1] + h, p[2]]) } }
/** garis tepi tidak digambar untuk bidang berlubang */
const TANPA_TEPI = { angka: () => ({}), vertex: /* glsl */ `
  #ifdef TEPI
  in float aMat;
  #endif
  vec3 arah(vec3 v){ return v; }
  vec3 letak(vec3 p){
    #ifdef TEPI
    if (aMat > 4.5 && aMat < 5.5) return vec3(0.0);
    #endif
    return p; }` }
/** denah bangunan dari atas: depan melengkung, sudut belakang ditumpulkan */
const denah = (y: number, z0: number, z1: number, w: number, bulat: number): V[] => [...Array.from({ length: 9 }, (_, i): V => { const a = Math.PI * (i / 8); return [-Math.cos(a) * w, y, z0 + bulat * (1 - Math.sin(a) ** 0.8)] }), [w, y, z1 - 0.9], [w - 0.9, y, z1], [-w + 0.9, y, z1], [-w, y, z1 - 0.9]]
const tingkat = (b: Builder, y0: number, y1: number, z0: number, z1: number, w: number, bulat: number, miring: number, mat: number, lebih = 0) => join(b, denah(y0, z0, z1, w, bulat), denah(y1, z0 + miring, z1, w + lebih, bulat), mat)
export function tangga(b: Builder, x: number, w: number, y0: number, z0: number, y1: number, z1: number, n: number) {
  for (const s of [-1, 1]) plate(b, [x + s * w / 2, y0, z0], [x + s * w / 2, y0 + 0.3, z0], [x + s * w / 2, y1, z1], [x + s * w / 2, y1 + 0.3, z1], SAMPING, 0.05, 0.05, B.Logam)
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, y = y0 + (y1 - y0) * t + 0.1, z = z0 + (z1 - z0) * t; b.part([[[x - w / 2, y, z - 0.16], [x - w / 2, y, z + 0.16], [x + w / 2, y, z + 0.16], [x + w / 2, y, z - 0.16]]], B.Bingkai) }
}
/** orang kecil: badan berbahu dan kepala; 24 segitiga */
export function orangJauh(b: Builder, x: number, y: number, z: number, h: number, a: number, baju: number) {
  const k = Math.cos(a), s = Math.sin(a), t = (Y: number, w: number, d: number): V[] => [[-w, -d], [w, -d], [w, d], [-w, d]].map(([p, q]): V => [x + p * k - q * s, y + Y * h, z + p * s + q * k]); join(b, t(0, 0.13, 0.11), t(0.82, 0.29, 0.13), baju); join(b, t(0.86, 0.1, 0.11), t(1.06, 0.12, 0.13), B.Bingkai)
}
/** orang dekat: kaki, badan berbahu, dua lengan, kepala, rambut atau topi. angkat = lengan terangkat (kiri, kanan) 0 sampai 1 */
export function orang(b: Builder, x: number, y: number, z: number, h: number, a: number, baju: number, angkat: [number, number] = [0, 0], topi = B.Gelap) {
  const k = Math.cos(a), s = Math.sin(a), at = (p: number, Y: number, q: number): V => [x + (p * k - q * s) * h, y + Y * h, z + (p * s + q * k) * h], cin = (Y: number, w: number, d: number, n = 6, px = 0, pz = 0): V[] => Array.from({ length: n }, (_, i) => { const t = (i / n) * Math.PI * 2; return at(px + Math.cos(t) * w, Y, pz + Math.sin(t) * d) })
  for (const q of [-1, 1]) join(b, cin(0, 0.07, 0.09, 4, q * 0.1), cin(0.52, 0.1, 0.11, 4, q * 0.09), B.Gelap)
  join(b, cin(0.48, 0.18, 0.13), cin(0.92, 0.25, 0.14), baju); join(b, cin(0.92, 0.25, 0.14), cin(1.04, 0.09, 0.08), baju)
  join(b, cin(1.05, 0.08, 0.09), cin(1.15, 0.12, 0.13), B.Bingkai); join(b, cin(1.15, 0.125, 0.135), cin(1.3, 0.09, 0.1), topi)
  for (const [i, q] of [-1, 1].entries()) { const u = angkat[i], siku: V = [q * (0.32 + 0.08 * u), 0.72 + 0.3 * u, -0.05], tgn: V = [q * (0.28 + 0.06 * u), 0.5 + 0.85 * u, -0.14]; licinkan(b, tabung([at(q * 0.23, 0.95, 0), at(...siku), at(...tgn)], [0.065 * h, 0.055 * h, 0.05 * h], 4), baju) }
}
const cincin = (b: Builder, x: number, y: number, z: number, r: number, t: number, mat: number, hadapSamping: boolean, n = 10) => { const g = new THREE.TorusGeometry(r, t, 4, n); if (hadapSamping) g.rotateY(Math.PI / 2); licinkan(b, g.translate(x, y, z), mat) }

// --- feri 94 m
const GADING_FERI: Gading[] = [[-47.6, 0.015, 9.6, 3.2, 1, 7.5], [-46.2, 1.9, 9.4, 3.3, 1.05, 6.4], [-43.6, 4.1, 9.0, 3.4, 1.25, 4.6], [-39.5, 6.2, 8.4, 3.4, 1.8, 2.6], [-33, 7.8, 7.7, 3.4, 3, 1], [-24, 8.4, 7.2, 3.4, 5, 0], [10, 8.5, 7, 3.4, 7, 0], [34, 8.4, 7, 3.1, 6, 0], [42, 8.0, 7.05, 2.3, 4.5, -0.6], [46.4, 7.4, 7.15, 1.2, 3.4, -1.6]]
function sekoci(b: Builder, x: number, y: number, z: number) {
  const s = Math.sign(x); licinkan(b, licin([[x, y + 0.2, z - 3.3, 0.06], [x, y + 0.05, z - 2.7, 0.6, 0.5], [x, y, z - 1.2, 1.0, 0.85], [x, y, z + 1.2, 1.0, 0.85], [x, y + 0.05, z + 2.7, 0.6, 0.5], [x, y + 0.2, z + 3.3, 0.06]], 8), B.Aksen); b.loft([ring(x, y + 0.75, z - 1.7, 0.4, 0.1, 6), ring(x, y + 0.8, z - 1.3, 0.62, 0.42, 6), ring(x, y + 0.8, z + 1.1, 0.62, 0.42, 6), ring(x, y + 0.75, z + 1.5, 0.4, 0.1, 6)], B.Putih)
  // dudukan: dua lengan melengkung dari geladak, dan talinya
  for (const q of [-1.9, 1.9]) { licinkan(b, tabung([[x - s * 1.7, y - 1.1, z + q], [x - s * 1.55, y + 1.5, z + q], [x - s * 0.8, y + 2.15, z + q], [x, y + 2.05, z + q]], 0.13, 4), B.Logam); plate(b, [x, y + 0.6, z + q - 0.05], [x, y + 0.6, z + q + 0.05], [x, y + 2.05, z + q - 0.05], [x, y + 2.05, z + q + 0.05], SAMPING, 0.04, 0.04, B.Gelap) }
}
function feri() {
  const b = new Builder(); lambung(b, GADING_FERI, z => z < -30 ? 7.2 : 6.9, 0.22)
  // bangunan bertingkat: depan melengkung dan condong ke belakang; pelat geladak lebih lebar sebagai teras
  tingkat(b, 6.9, 10.5, -27.5, 34, 7.1, 5.5, 1.1, B.Badan); tingkat(b, 10.5, 10.82, -27.6, 36.5, 7.9, 5.5, 0, B.Putih)
  tingkat(b, 10.8, 13.6, -23.8, 18, 6.0, 4.6, 0.9, B.Badan); tingkat(b, 13.6, 13.9, -24, 21.5, 7.0, 4.6, 0, B.Putih)
  // anjungan: jendelanya miring ke depan, dengan sayap anjungan di kiri dan kanan
  tingkat(b, 13.9, 14.8, -21.4, -11.5, 4.9, 2.4, 0, B.Badan); tingkat(b, 14.8, 16.2, -21.4, -11.5, 4.9, 2.4, -0.7, B.Kedua, 0.25); tingkat(b, 16.2, 16.6, -22.6, -10.9, 5.6, 2.6, 0, B.Putih)
  for (const s of [-1, 1]) { join(b, [[4.6 * s, 13.9, -19.6], [8.3 * s, 13.9, -19.2], [8.3 * s, 13.9, -17], [4.6 * s, 13.9, -16.4]], [[4.6 * s, 14.95, -19.8], [8.45 * s, 14.95, -19.4], [8.45 * s, 14.95, -16.9], [4.6 * s, 14.95, -16.3]], B.Badan); box(b, 7.7 * s, 15, -18.2, 0.3, 0.75, 0.3, B.Logam) }
  // tiang radar berkaki dua, palang, radar, kubah, dan lampu
  for (const s of [-1, 1]) licinkan(b, tabung([[1.5 * s, 16.5, -14], [0.5 * s, 20.4, -15], [0.32 * s, 23, -15.2]], [0.2, 0.15, 0.1], 5), B.Logam); for (const y of [18, 19.6, 21.2]) box(b, 0, y, -14.3 - (y - 16.5) * 0.18, 2.1 - (y - 18) * 0.35, 0.14, 0.14, B.Logam); box(b, 0, 21.4, -15.6, 4.6, 0.36, 0.42, B.Putih); box(b, 0, 19.75, -16, 2.6, 0.3, 0.36, B.Putih); licinkan(b, new THREE.SphereGeometry(0.95, 10, 6).translate(-3, 17.4, -13), B.Putih); licinkan(b, new THREE.SphereGeometry(0.65, 8, 5).translate(3.2, 17.1, -13), B.Putih); box(b, 0, 23, -15.2, 0.4, 0.5, 0.4, B.Lampu); plate(b, [2.6, 16.6, -16], [2.6, 16.6, -15.8], [3, 21.4, -15.4], [3, 21.4, -15.3], SAMPING, 0.05, 0.03, B.Gelap)
  for (const s of [-1, 1]) {
    // cerobong lonjong condong, gelang putih, topi gelap, dan pipa di dalamnya
    const L = (y: number, k: number): V[] => Array.from({ length: 12 }, (_, i) => { const a = -(i / 12) * Math.PI * 2; return [s * 3.9 + Math.cos(a) * 1.35 * k, y, 11.5 + (y - 13.9) * 0.36 + Math.sin(a) * 2.5 * k] }); join(b, L(13.9, 1.08), L(16.6, 0.98), B.Aksen); join(b, L(16.6, 0.98), L(17.5, 0.95), B.Putih); join(b, L(17.5, 0.95), L(18.5, 0.92), B.Aksen); join(b, L(18.5, 1.02), L(19.2, 0.98), B.Gelap); for (const q of [-0.8, 0.5]) licinkan(b, tabung([[s * 3.9, 18.8, 13.3 + q], [s * 3.9, 19.9, 13.6 + q]], 0.32, 6), B.Logam)
    for (const z of [-13, -4.6, 3.8, 24.5]) sekoci(b, 8.55 * s, z > 20 ? 11.95 : 11.9, z)
    // pagar tiap geladak
    pagar(b, [[7.8 * s, 10.82, -21], [7.8 * s, 10.82, 35.5], [6.9 * s, 10.82, 36.4], [0, 10.82, 36.4]]); pagar(b, [[6.9 * s, 13.9, -18.5], [6.9 * s, 13.9, 20.6], [6 * s, 13.9, 21.4], [0, 13.9, 21.4]]); pagar(b, [[8.3 * s, 7.1, -24], [8.4 * s, 7.08, 10], [8.3 * s, 7.08, 34], [7.9 * s, 7.12, 42], [7.3 * s, 7.22, 46.2], [3.4 * s, 7.22, 46.2]])
    tangga(b, 5.6 * s, 1.3, 6.95, 39.4, 10.8, 35.6, 9); tangga(b, 4.6 * s, 1.2, 10.85, 25, 13.9, 21.6, 8)
    // jangkar di lubangnya, dan bolder di haluan
    cincin(b, 5.95 * s, 5.9, -38.6, 0.5, 0.16, B.Logam, true, 8); plate(b, [5.75 * s, 5.8, -38.7], [5.75 * s, 5.8, -38.4], [5.2 * s, 4.2, -38], [5.2 * s, 4.2, -37.7], SAMPING, 0.16, 0.16, B.Logam); plate(b, [5.22 * s, 4.5, -39], [5.22 * s, 4.1, -37.9], [5.3 * s, 4.7, -39.1], [5.2 * s, 4.1, -36.8], SAMPING, 0.12, 0.12, B.Logam)
    for (const z of [-36, 43.4]) for (const q of [0, 0.9]) licinkan(b, tabung([[(z < 0 ? 5 : 6.4) * s, 7, z + q], [(z < 0 ? 5 : 6.4) * s, 7.8, z + q]], 0.24, 6), B.Gelap)
    // corong udara di atap
    for (const z of [4, 7]) licinkan(b, tabung([[2.2 * s, 13.9, z], [2.2 * s, 15, z], [2.2 * s, 15.3, z - 0.6]], [0.3, 0.3, 0.45], 6), B.Putih)
  }
  // mesin jangkar di haluan, dan palka
  licinkan(b, tabung([[-1.7, 7.75, -37.4], [1.7, 7.75, -37.4]], 0.55, 8), B.Logam); box(b, 0, 7.2, -36.3, 2.2, 0.9, 1.2, B.Kedua); box(b, 0, 7.2, -32, 4.4, 0.55, 3.2, B.Putih)
  // pintu muat: bingkai, lubang gelap, landasan berengsel dengan rusuk, dan rantai
  b.part([[[-4.3, 0.9, 46.25], [4.3, 0.9, 46.25], [4.3, 5.7, 46.45], [-4.3, 5.7, 46.45]]], B.Gelap); for (const s of [-1, 1]) box(b, 4.5 * s, 0.8, 46.2, 0.45, 5.2, 0.6, B.Logam); box(b, 0, 5.7, 46.3, 9.4, 0.45, 0.6, B.Logam); licinkan(b, tabung([[-4.5, 0.95, 46.6], [4.5, 0.95, 46.6]], 0.3, 8), B.Bingkai)
  plate(b, [-4, 0.95, 46.6], [4, 0.95, 46.6], [-3.8, -0.1, 55], [3.8, -0.1, 55], ATAS, 0.22, 0.14, B.Logam); for (let i = 0; i < 6; i++) { const t = (i + 0.8) / 6.4; box(b, 0, 1.12 - 1.05 * t, 46.6 + 8.4 * t, 6.6, 0.1, 0.16, B.Putih) } for (const s of [-1, 1]) licinkan(b, tabung([[4.3 * s, 5.4, 46.6], [4.05 * s, 0.6, 51.6]], 0.08, 4), B.Gelap)
  // orang: rapat di buritan, di teras atas, dan antre di landasan
  const r = acak(11), baju = [B.Aksen, B.Kedua, B.Putih, B.Logam]; let n = 0; const di = (x: number, y: number, z: number) => orangJauh(b, x, y, z, 1.45 + r() * 0.35, r() * 6.28, baju[n++ % 4])
  for (let i = 0; i < 34; i++) di((r() - 0.5) * 9, 6.95, 38 + r() * 7.4); for (let i = 0; i < 18; i++) di((r() - 0.5) * 7.6, 10.85, 26.5 + r() * 9); for (let i = 0; i < 12; i++) di((r() - 0.5) * 4, 13.92, -7 + r() * 9); for (let i = 0; i < 7; i++) { const t = 0.1 + i * 0.12; di((r() - 0.5) * 4.4, 1.1 - 1.05 * t, 46.8 + 8.2 * t) }
  return b.geometry()
}
const PAGAR = `if (m > 4.5 && m < 5.5) { float u = (abs(on.x) > 0.5 ? op.z : op.x) / 1.4, y = fract(op.y - PIJAK); float jauh = max(fwidth(op.y), fwidth(u)); bool ada = jauh > 0.3 ? bayer() < 0.4 : min(abs(y - 0.94), min(abs(y - 0.6), abs(y - 0.28))) < max(0.05, jauh * 0.5) || abs(fract(u) - 0.5) < max(0.045, jauh * 0.5); if (!ada) discard; o = vec4(${nada('#efe8e2')}, 1.0); return; }`
const CAT_FERI = { aksen: '#ff9a3c', kedua: '#2f7f8f', putih: nada('#f3ece4', 't + 0.2'), awal: PAGAR.replace('PIJAK', '(op.y > 13.5 ? 13.9 : op.y > 10.5 ? 10.82 : 7.1)'),
  /** kaca anjungan: gelap, dengan tiang kecil dan kilap miring */ garis: `if (op.y > 14.5) { float u = (abs(on.x) > 0.6 ? op.z : op.x) / 1.15; col = ${nada('#2c4a63', 't + 0.3')}; if (fract(u + op.y * 0.35) > 0.72) col = ${nada('#5f93a6', 't + 0.4')}; if (abs(fract(u) - 0.5) > 0.44 || op.y < 14.92 || op.y > 16.08) col = ${nada('#f0e8de')}; }`,
  badan: `col = op.y < 7.0 ? ${nada('#f0e8de', 't + 0.2')} : ${nada('#e6dfe0', 't + 0.2')}; bool lambung = op.y < 6.9 || op.z < -29.0;
    if (lambung) { if (op.y < 0.6) col = ${nada('#8f2f3a')}; else if (op.y < 4.2) { col = ${nada('#2f7f8f')}; if (op.y > 3.5) col = ${nada('#ffb03a')}; if (b.g > 0.72 && fract(op.z * 0.13) < 0.4) col = mix(col, ${nada('#a8664a')}, 0.45); }
      // jendela bundar, sambungan pelat, dan garis haluan
      vec2 q = vec2(mod(op.z, 2.6) - 1.3, op.y - 5.55); float r = length(q); if (op.z > -33.0 && op.z < 42.0 && abs(on.x) > 0.6) { if (r < 0.34) col = vec3(1.0, 0.85, 0.54); else if (r < 0.5) col = ${nada('#3a3358')}; }
      if (abs(op.y - 2.1) < 0.045 || op.y < 3.5 && abs(fract(op.z / 7.0 + floor(op.y / 2.1) * 0.5) - 0.5) < 0.008) col *= 0.84;
      if (op.z < -34.0 && op.y > 6.7 && op.y < 7.0) col = ${nada('#2f7f8f')}; }
    else if (abs(on.y) < 0.5) { float d = op.y < 10.5 ? op.y - 7.6 : op.y < 13.6 ? op.y - 10.8 : -1.0; float u = (abs(on.x) > 0.5 ? op.z : op.x) / 1.8; vec2 q = abs(vec2((fract(u) - 0.5) * 1.8, d - 1.45)); float s = length(max(q - vec2(0.4, 0.36), 0.0)); bool pintu = d > -0.8 && d < 2.0 && abs(on.x) > 0.5 && abs(mod(op.z + 3.0, 21.6) - 10.8) < 0.62;
      if (pintu) { col = ${nada('#2f7f8f')}; if (abs(mod(op.z + 3.0, 21.6) - 10.8) > 0.48 || d > 1.86) col = ${nada('#c9c1c6')}; } else if (d > 0.4 && s < 0.18) col = fract(sin(floor(u) * 12.9) * 437.5) > 0.3 ? vec3(1.0, 0.85, 0.54) : ${nada('#3a3358')}; else if (d > 0.4 && s < 0.27) col = ${nada('#b7aeb8')}; }` }
export const FERI: Rancangan = { geo: feri, cat: CAT_FERI, mesin: [], gerak: TANPA_TEPI }

// --- perahu nelayan kayu 16 m, yang ikut mengangkut
const LENGKUNG = (z: number) => 2.75 + 0.0175 * (z - 2.5) ** 2 * (z < 2.5 ? 1 : 0.7)
const GADING_NELAYAN: Gading[] = ([[-8.8, 0.08, 1, 3.2], [-8.1, 0.75, 1.05, 2.5], [-6.7, 1.45, 1.2, 1.5], [-4.6, 2.05, 1.55, 0.7], [-1.6, 2.4, 2.1, 0], [2.4, 2.42, 2.4, 0], [5.6, 2.15, 2.1, 0], [7.9, 1.7, 1.7, -0.7]] as [number, number, number, number][]).map(([z, w, p, m]) => [z, w, LENGKUNG(z), 1.0 - Math.max(0, z - 4) * 0.08, p, m])
const sisi = (z: number) => { let i = 0; while (i < GADING_NELAYAN.length - 2 && GADING_NELAYAN[i + 1][0] < z) i++; const p = GADING_NELAYAN[i], q = GADING_NELAYAN[i + 1], t = (z - p[0]) / (q[0] - p[0]); return p[1] + (q[1] - p[1]) * t }
/** jauh = tanpa dapra, tali halus, dan lengan orang; untuk perahu yang berderet di kejauhan */
function nelayan(jauh = false) {
  const b = new Builder(), DEK = 2.05; lambung(b, GADING_NELAYAN, z => z < -6 ? 2.5 : DEK, 0.12)
  // linggi haluan yang menjulang, dan pelat gosok di sepanjang lambung
  licinkan(b, tabung([[0, 5.55, -9.15], ...[0, 0.15, 0.35, 0.55, 0.75, 0.92].map(v => titikGading(GADING_NELAYAN[0], v, 1)).map(([, y, z]): V => [0, y, z - 0.02])], 0.14, 6), B.Bingkai); for (const s of [-1, 1]) licinkan(b, tabung([-7.6, -5.4, -2.4, 1.4, 5, 7.7].map(z => [s * (sisi(z) * 0.99 + 0.04), LENGKUNG(z) - 0.72, z + 0.25] as V), 0.09, 4), B.Bingkai)
  // rumah kemudi: dinding condong, sudut tumpul, jendela berbingkai, pintu di sisi, atap melengkung
  const rumah = (y: number, w: number, z0: number, z1: number, c = 0.28): V[] => [[-w + c, y, z0], [w - c, y, z0], [w, y, z0 + c], [w, y, z1 - c], [w - c, y, z1], [-w + c, y, z1], [-w, y, z1 - c], [-w, y, z0 + c]]
  join(b, rumah(DEK, 1.28, 1.7, 5.2), rumah(4.7, 1.2, 1.95, 5.05), B.Putih); join(b, rumah(4.68, 1.62, 1.3, 5.5, 0.4), rumah(4.86, 1.62, 1.3, 5.5, 0.4), B.Aksen); join(b, rumah(4.86, 1.56, 1.4, 5.4, 0.4), rumah(5.1, 1.0, 1.9, 4.9, 0.4), B.Aksen)
  for (const x of [-0.72, 0, 0.72]) { box(b, x, 3.56, 1.86, 0.62, 0.88, 0.12, B.Bingkai); box(b, x, 3.64, 1.8, 0.48, 0.72, 0.12, B.Kedua) }
  for (const s of [-1, 1]) { box(b, 1.24 * s, 3.56, 2.6, 0.12, 0.84, 0.8, B.Bingkai); box(b, 1.29 * s, 3.64, 2.6, 0.1, 0.68, 0.64, B.Kedua); box(b, 1.25 * s, DEK + 0.06, 4.0, 0.12, 2.2, 0.9, B.Bingkai); box(b, 1.3 * s, 3.5, 4.0, 0.09, 0.5, 0.5, B.Kedua) } cincin(b, 0, 3.4, 5.28, 0.36, 0.1, B.Aksen, false)
  // cerobong kecil, lampu sorot, dan antena
  licinkan(b, tabung([[0.7, 4.9, 4.6], [0.7, 6.2, 4.7]], 0.16, 6), B.Gelap); licinkan(b, tabung([[-0.6, 5.0, 2], [-0.6, 5.3, 2]], 0.07, 4), B.Logam); b.loft([ring(-0.6, 5.42, 1.62, 0.2, 0.2, 8), ring(-0.6, 5.42, 1.7, 0.21, 0.21, 8)], B.Lampu); b.loft([ring(-0.6, 5.42, 1.7, 0.23, 0.23, 8), ring(-0.6, 5.42, 2.2, 0.1, 0.1, 8)], B.Logam); plate(b, [-0.9, 5, 4.7], [-0.9, 5, 4.76], [-1.1, 7.2, 4.9], [-1.1, 7.2, 4.94], SAMPING, 0.03, 0.02, B.Gelap)
  // tiang, bom muat, dan tali-temalinya
  const T: V = [0, 9.3, -1.3]; licinkan(b, tabung([[0, DEK, -1.6], [0, 6, -1.45], T], [0.15, 0.12, 0.07], 6), B.Bingkai); licinkan(b, tabung([[0, 3.4, -1.65], [0, 7.3, -5.6]], [0.1, 0.06], 5), B.Bingkai); const tali = (p: V, q: V, lentur = 0) => jauh || licinkan(b, tabung([p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - lentur, (p[2] + q[2]) / 2], q], 0.03, 3), B.Gelap); tali(T, [0, 7.3, -5.6]); tali([0, 7.3, -5.6], [0, 5.3, -8.7]); tali(T, [0, 5.1, 5.2], 0.5); for (const s of [-1, 1]) tali([0, 8.4, -1.35], [2.3 * s, 3.0, -0.4])
  if (!jauh) {
  // untaian lampu penangkap ikan dari tiang ke haluan
  for (let i = 1; i < 6; i++) { const t = i / 6; licinkan(b, new THREE.OctahedronGeometry(0.17, 1).translate(0, 9.3 - 4 * t - 0.16 - Math.sin(t * Math.PI) * 0.35, -1.3 - 7.4 * t), B.Lampu) } tali(T, [0, 5.3, -8.7], 0.35)
  // jala menggantung di bom muat, onggokan jala dengan pelampungnya, peti ikan, dan gulungan tali
  tirai(b, [-0.95, 2.6, -4.2], [0.95, 2.6, -4.2], [0.3, 6.9, -5.3], [-0.3, 6.9, -5.3]); licinkan(b, licin([[-0.9, 2.45, -4.3, 0.1], [-0.4, 2.55, -4.35, 0.5, 0.42], [0.4, 2.5, -4.3, 0.55, 0.4], [1, 2.4, -4.2, 0.1]], 7), B.Kedua); for (const [x, z] of [[-0.8, -4.75], [-0.2, -4.9], [0.45, -4.85], [0.95, -4.6]]) licinkan(b, new THREE.OctahedronGeometry(0.17, 1).translate(x, 2.55, z), B.Aksen)
  for (const [x, y, z] of [[-1.35, DEK, 0.7], [-1.35, DEK + 0.42, 0.75], [1.4, DEK, 0.9]]) { box(b, x, y, z, 0.8, 0.38, 1.0, B.Bingkai); box(b, x, y + 0.36, z, 0.64, 0.04, 0.84, B.Putih) } cincin(b, 0, 2.62, -6.6, 0.4, 0.12, B.Bingkai, false, 8)
  // ban bekas sebagai dapra, dan pelampung bola bertali
  for (const s of [-1, 1]) { for (const z of [-3, 0.6, 4.2]) { cincin(b, s * (sisi(z) + 0.12), LENGKUNG(z) - 1.15, z, 0.38, 0.14, B.Ban, true, 9); tali([s * (sisi(z) + 0.05), LENGKUNG(z), z], [s * (sisi(z) + 0.16), LENGKUNG(z) - 0.78, z]) } for (const z of [-5.4, 6.3]) { licinkan(b, new THREE.SphereGeometry(0.3, 8, 6).translate(s * (sisi(z) + 0.2), LENGKUNG(z) - 1.0, z), B.Lampu); tali([s * sisi(z), LENGKUNG(z), z], [s * (sisi(z) + 0.2), LENGKUNG(z) - 0.7, z]) } }
  }
  // penumpang dan awak
  const P: [number, number, number, number, number, [number, number]?, number?][] = [[-1.2, -2.7, 1.5, 0.5, B.Aksen, [0, 1]], [0.75, -2.5, 1.5, -0.4, B.Kedua], [1.35, -1.5, 1.42, -1.2, B.Putih, [0.35, 0]], [-0.75, -1.6, 0.95, 0.2, B.Aksen, [0, 0.6]], [-1.5, -0.7, 1.45, 1.3, B.Logam], [0.8, -0.5, 1.48, 2.6, B.Aksen], [1.2, -3.4, 0.9, -0.6, B.Putih], [0.1, 6.5, 1.55, 3.0, B.Kedua, [0.3, 0.2], B.Bingkai], [-1.0, 6.2, 1.4, 2.4, B.Putih]]
  for (const [x, z, h, a, m, u, t] of P) if (jauh) orangJauh(b, x, DEK, z, h * 1.18, a, m); else orang(b, x, DEK, z, h, a, m, u, t)
  return b.geometry()
}
/** kayu bercat hijau laut: papan mengikuti lengkung bibir, pita amber di bawahnya, perut merah */
const CAT_NELAYAN = { aksen: '#ff9a3c', kedua: '#2f7f8f', putih: nada('#f3ece4', 't + 0.2'), awal: `if (m > 4.5 && m < 5.5) { vec2 q = vec2(op.x + op.y * 0.6, op.x - op.y * 0.6) * 2.6; vec2 g = abs(fract(q) - 0.5); float l = max(fwidth(q.x), 0.0); if (l > 0.45 ? bayer() > 0.35 : max(g.x, g.y) < 0.5 - max(0.07, l * 0.5)) discard; o = vec4(${nada('#5f7d86')}, 1.0); return; }`,
  badan: `float bibir = 2.75 + 0.0175 * (op.z - 2.5) * (op.z - 2.5) * (op.z < 2.5 ? 1.0 : 0.7), d = bibir - op.y; col = ${nada('#2f7f8f')}; if (b.g > 0.68) col = ${nada('#3f8d95')}; if (d < 0.62) col = ${nada('#ffb03a', 't + 0.1')}; if (op.y < 0.6) col = ${nada('#8f2f3a')};
    float p = d / 0.42; if (abs(fract(p) - 0.5) > 0.44) col *= 0.76; else if (abs(fract(op.z * 0.21 + floor(p) * 0.37) - 0.5) < 0.01) col *= 0.76; if (b.b > 0.7 && op.y > 0.6 && d > 0.62) col = mix(col, ${nada('#a8664a')}, 0.45);
    if (op.z < -5.6 && op.z > -7.2 && d > 0.85 && d < 1.6 && abs(on.x) > 0.3) { vec2 e = vec2(op.z + 6.4, d - 1.22); float r = length(e); if (r < 0.34) col = r < 0.14 ? ${nada('#2b2f4d')} : ${nada('#f3ece4', 't + 0.3')}; }` }
export const NELAYAN: Rancangan = { geo: () => nelayan(), cat: CAT_NELAYAN, mesin: [], gerak: TANPA_TEPI }
export const NELAYAN_JAUH: Rancangan = { geo: () => nelayan(true), cat: CAT_NELAYAN, mesin: [], gerak: TANPA_TEPI }
