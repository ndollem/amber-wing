// Misi 3.3 (Alap Mk II, kereta evakuasi, kapal pengungsi) dan 3.6 (Lumbung).
import * as THREE from 'three'
import { EKOR } from '../bentuk'
import { jetGeometry } from '../../jet'
import { Builder, box, plate, ring, type V } from '../../shape'
import { ATAS, B, SAMPING, SARANG, TOSKA, licinkan, misil, nada, type Rancangan } from './alat'

// --- Alap Mk II: Alap asli utuh, ditambah perlengkapan badai. Tidak ada bagian lama yang diubah
function alap2() {
  const b = new Builder(), g = jetGeometry(); for (const [k, n] of [['pos', 'position'], ['nrm', 'normal'], ['soft', 'aSoft'], ['mat', 'aMat']] as const) b[k].push(...(g.getAttribute(n).array as Float32Array))
  // punggung berisi bahan bakar tambahan
  b.loft([ring(0, 1.0, -2.6, 0.3, 0.2, 10), ring(0, 1.08, -1.4, 0.5, 0.44, 10), ring(0, 1.02, 2.4, 0.46, 0.4, 10), ring(0, 0.7, 5.6, 0.16, 0.2, 10)], B.Badan)
  for (const s of [-1, 1]) {
    // sayap depan kecil dan bahu sayap yang memanjang: pegangan di angin kencang
    plate(b, [1.75 * s, 0.5, -3.4], [1.75 * s, 0.5, -2.1], [3.7 * s, 0.75, -2.5], [3.7 * s, 0.75, -1.7], ATAS, 0.1, 0.04, B.Aksen); plate(b, [1.0 * s, 0.42, -6.2], [1.6 * s, 0.42, -1.9], [1.25 * s, 0.42, -5.2], [2.35 * s, 0.4, -1.6], ATAS, 0.08, 0.04, B.Badan)
    b.loft([ring(1.62 * s, 0.98, -1.6, 0.05, 0.05, 8), ring(1.6 * s, 0.98, -0.6, 0.42, 0.34, 8), ring(1.45 * s, 0.95, 3.2, 0.42, 0.34, 8), ring(1.35 * s, 0.85, 4.6, 0.08, 0.1, 8)], B.Badan)
    // misil di ujung sayap, dan batang penangkal petir di tepi belakang
    misil(b, 6.66 * s, 0.3, 1.2, 3.1); for (const x of [3.4, 4.4, 5.4]) plate(b, [x * s, 0.33, 4.3], [(x + 0.05) * s, 0.33, 4.3], [x * s, 0.33, 5.25], [(x + 0.03) * s, 0.33, 5.25], ATAS, 0.03, 0.02, B.Gelap)
    b.loft([ring(1.1 * s, 0, 8.24, 0.42, 0.42, 10), ring(1.1 * s, 0, 8.36, 0.38, 0.38, 10)], B.Semburan)
  }
  return b.geometry()
}
/** loreng Alap yang sama persis, dengan pita amber di bahu sayap */
export const ALAP2: Rancangan = { geo: alap2, mesin: [[-1.1, 0, 8.2, 0.56], [1.1, 0, 8.2, 0.56]], ujung: [6.66, 0.3, 3.8], lampu: [-3.0, 0.02, 1.0, 2.3], cat: { aksen: EKOR.bayu, kedua: '#3b5a7a', kanopi: `col = ${nada('#f3c54f', 't + 0.3')};`,
  badan: `vec4 q = textureLod(uBrush, mat2(0.8, 0.6, -0.6, 0.8) * vec2(op.x + op.y * 0.9, op.z * 0.62) / 44.0 + 0.13, 0.0); bool pucat = q.b + (q.g - 0.5) * 0.3 > 0.5;
    col = pucat ? ramp(${warna('#4d4b66')}, ${warna('#8e8aa3')}, ${warna('#d6cfd8')}, ${warna('#f4eeee')}, t) : ramp(${warna('#37364f')}, ${warna('#55536d')}, ${warna('#6f6d88')}, ${warna('#8f8ca4')}, t); if (N.y < -0.25) col = ramp(${warna('#37364f')}, ${warna('#55536d')}, ${warna('#6f6d88')}, ${warna('#a5a1b5')}, t + 0.7);
    if (ax > 2.6 && ax < 6.6 && op.y > 0.2 && op.y < 0.6) { float u = ax + op.z * 0.5; if (abs(u - 5.6) < 0.2 || abs(u - 6.25) < 0.1) col = ${nada(EKOR.bayu, 't + 0.2')}; }` } }
function warna(h: string) { const n = parseInt(h.slice(1), 16); return `vec3(${[n >> 16, (n >> 8) & 255, n & 255].map(v => (v / 255).toFixed(3)).join(',')})` }

// --- kereta evakuasi: putih, hidung panjang, jendela penuh wajah. Rel di y = 0
const LEBAR = 1.7
const P = (z: number, w: number, bawah: number, atas: number): V[] => [[-w * 0.62, atas, z], [-w, bawah + (atas - bawah) * 0.68, z], [-w, bawah + 0.35, z], [-w * 0.8, bawah, z], [w * 0.8, bawah, z], [w, bawah + 0.35, z], [w, bawah + (atas - bawah) * 0.68, z], [w * 0.62, atas, z]]
const bogi = (b: Builder, z: number) => { box(b, 0, 0.3, z, 2.7, 0.5, 3.4, B.Gelap); for (const q of [-1.1, 1.1]) for (const s of [-1, 1]) b.loft([[0.42, 0], [0.42, 1]].map(([r, k]) => Array.from({ length: 8 }, (_, i): V => { const a = (i / 8) * Math.PI * 2; return [s * (1.42 - k * 0.2 * s), 0.42 + Math.sin(a) * r, z + q + Math.cos(a) * r] })), B.Logam) }
function lokomotif(b: Builder, z: number) {
  b.loft([P(z, 0.35, 0.75, 1.15), P(z + 1, 0.95, 0.6, 1.7), P(z + 3.2, 1.42, 0.55, 2.4), P(z + 6, 1.64, 0.55, 3.35), P(z + 8.4, LEBAR, 0.55, 3.75), P(z + 26, LEBAR, 0.55, 3.75)], B.Badan)
  b.loft([P(z + 4.6, 0.95, 2.2, 3.0), P(z + 5.8, 1.12, 2.4, 3.4), P(z + 7, 1.0, 2.8, 3.68)], B.Kedua); for (const s of [-1, 1]) b.loft([ring(0.62 * s, 1.25, z + 0.35, 0.05, 0.05, 6), ring(0.8 * s, 1.35, z + 0.9, 0.22, 0.14, 6), ring(0.98 * s, 1.5, z + 1.8, 0.05, 0.06, 6)], B.Lampu); bogi(b, z + 7); bogi(b, z + 22)
}
function gerbong(b: Builder, z: number) { b.loft([P(z, LEBAR, 0.55, 3.75), P(z + 24.4, LEBAR, 0.55, 3.75)], B.Badan); bogi(b, z + 4); bogi(b, z + 20.4); box(b, 0, 0.9, z - 0.4, 2.5, 2.5, 0.8, B.Gelap); box(b, 0, 3.7, z + 11, 1.5, 0.35, 6, B.Bingkai) }
const pantograf = (b: Builder, z: number) => { box(b, 0, 3.72, z, 1.6, 0.18, 2.2, B.Gelap); for (const s of [-1, 1]) { plate(b, [0.5 * s, 3.9, z - 0.8], [0.5 * s, 3.9, z - 0.7], [0.4 * s, 4.7, z + 0.7], [0.4 * s, 4.7, z + 0.8], SAMPING, 0.04, 0.04, B.Logam); plate(b, [0.4 * s, 4.7, z + 0.7], [0.4 * s, 4.7, z + 0.8], [0.3 * s, 5.4, z - 0.2], [0.3 * s, 5.4, z - 0.1], SAMPING, 0.04, 0.04, B.Logam) } box(b, 0, 5.4, z - 0.15, 1.9, 0.08, 0.3, B.Logam) }
const CAT_KERETA = { aksen: '#ff9a3c', kedua: '#3a3358', badan: `col = ${nada('#f4efe8', 't + 0.25')}; if (op.y < 1.05) col = ${nada('#b9b4c6')};
    if (op.y > 1.12 && op.y < 1.3) col = ${nada('#ffb03a', 't + 0.3')}; else if (op.y > 1.34 && op.y < 1.4) col = ${nada('#3c4a86')};
    if (abs(on.x) > 0.7 && op.y > 1.72 && op.y < 2.66 && op.z > -29.0) { float u = op.z / 1.9, i = floor(u), h = fract(sin(i * 12.9 + sign(op.x) * 3.0) * 437.5); vec2 q = vec2((fract(u) - 0.5) * 1.9, op.y - 2.19);
      if (abs(q.x) < 0.72 && abs(q.y) < 0.4) { col = vec3(1.0, 0.85, 0.54); for (int k = 0; k < 2; k++) { float x = q.x - (k == 0 ? -0.34 : 0.32) - (h - 0.5) * 0.14, y = q.y + 0.1 + 0.12 * fract(h * 7.0 + float(k) * 0.4); if (length(vec2(x, y - 0.12)) < 0.17) col = fract(h * 5.0 + float(k) * 0.37) > 0.5 ? vec3(0.66, 0.42, 0.33) : vec3(0.85, 0.62, 0.47); if (length(vec2(x, y - 0.2)) < 0.18 && y > 0.17) col = vec3(0.17, 0.14, 0.25); if (length(vec2(x, (y + 0.32) * 1.1)) < 0.27) col = fract(h * 3.0 + float(k) * 0.6) > 0.5 ? vec3(0.31, 0.45, 0.6) : vec3(0.7, 0.32, 0.28); } } else if (abs(q.x) < 0.82 && abs(q.y) < 0.5) col = ${nada('#8b88a0')}; }` }
/** satu gerbong tengah, untuk disambung sebanyak yang perlu; panjangnya 25,2 m dengan sambungan */
export const GERBONG: Rancangan = { geo: () => { const b = new Builder(); gerbong(b, -12.2); return b.geometry() }, cat: CAT_KERETA, mesin: [] }
export const KERETA: Rancangan = { geo: () => { const b = new Builder(); lokomotif(b, -38.6); gerbong(b, -11.8); gerbong(b, 13.4); pantograf(b, 2); return b.geometry() }, cat: CAT_KERETA, mesin: [] }

// --- kapal pengungsi terakhir di pelabuhan: feri 94 m, geladaknya penuh orang
function feri() {
  const b = new Builder(), H = (z: number, w: number, d: number): V[] => [[-w, 7, z], [-w * 0.9, 1, z], [-w * 0.62, -d, z], [w * 0.62, -d, z], [w * 0.9, 1, z], [w, 7, z]]
  b.loft([H(-47, 1.4, 0.6), H(-42, 5, 2.4), H(-32, 8, 3.4), H(36, 8.4, 3.4), H(46, 7.6, 2)], B.Badan); box(b, 0, 7, 2, 16.4, 0.5, 86, B.Bingkai); box(b, 0, 7, -36, 11, 1.2, 10, B.Badan)
  box(b, 0, 7.5, 4, 14.4, 3, 62, B.Badan); box(b, 0, 10.5, 2, 15.4, 0.35, 64, B.Putih); box(b, 0, 10.8, -2, 12.8, 2.8, 44, B.Badan); box(b, 0, 13.6, -2, 14, 0.35, 47, B.Putih); box(b, 0, 13.9, -17, 11.4, 2.7, 10, B.Badan); box(b, 0, 14.8, -22.1, 10.6, 1.3, 0.4, B.Kedua); box(b, 0, 16.6, -17, 13.4, 0.35, 11, B.Putih); box(b, 0, 16.9, -16, 0.5, 6, 0.5, B.Logam); box(b, 0, 20.6, -16, 4.4, 0.3, 0.4, B.Logam)
  for (const s of [-1, 1]) { b.loft([[13.9, 1], [18.6, 0.86]].map(([y, k]) => Array.from({ length: 8 }, (_, i): V => { const a = -(i / 8) * Math.PI * 2; return [s * 4.2 + Math.cos(a) * 1.5 * k, y, 13 + (y - 13.9) * 0.25 + Math.sin(a) * 2.4 * k] })), B.Aksen); box(b, s * 4.2, 18.4, 14.2, 2.4, 0.8, 3.6, B.Gelap); for (const z of [-10, -1, 8, 24]) b.loft([ring(8.1 * s, 11.6, z - 3.2, 0.15, 0.2, 6), ring(8.2 * s, 11.4, z - 2, 0.95, 0.9, 6), ring(8.2 * s, 11.4, z + 2, 0.95, 0.9, 6), ring(8.1 * s, 11.6, z + 3.2, 0.15, 0.2, 6)], B.Aksen) }
  // orang di geladak: kelompok kecil warna-warni
  let r = 7; const acak = () => (r = (r * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 80; i++) { const atas = i % 2, x = (acak() - 0.5) * 11, z = atas ? 4 + acak() * 16 : 36 + acak() * 7, y = atas ? 13.95 : 7.5; if (atas && Math.abs(Math.abs(x) - 4.2) < 2) continue; box(b, x, y, z, 0.55, 1.15, 0.4, [B.Aksen, B.Kedua, B.Putih, B.Bingkai][i % 4]); box(b, x, y + 1.15, z, 0.34, 0.36, 0.34, B.Gelap) }
  plate(b, [-5, 1.6, 46], [5, 1.6, 46], [-5, 0.2, 55], [5, 0.2, 55], ATAS, 0.3, 0.2, B.Logam)
  return b.geometry()
}
const CAT_FERI = { aksen: '#ff9a3c', kedua: '#2f7f8f', putih: nada('#f3ece4', 't + 0.2'), badan: `col = op.y < 7.0 ? ${nada('#f0e8de', 't + 0.2')} : ${nada('#e6dfe0', 't + 0.2')}; if (op.y < 0.6) col = ${nada('#8f2f3a')}; else if (op.y < 4.2) { col = ${nada('#2f7f8f')}; if (op.y > 3.5) col = ${nada('#ffb03a')}; if (b.g > 0.7) col = mix(col, ${nada('#a8664a')}, 0.5); }
    if (op.y > 7.6 && abs(on.y) < 0.5) { float d = op.y < 10.5 ? op.y - 7.6 : op.y < 13.6 ? op.y - 10.8 : op.y - 13.9; float u = (abs(on.x) > 0.5 ? op.z : op.x) / 1.8; if (d > 0.9 && d < 2.0 && abs(fract(u) - 0.5) < 0.32) col = fract(sin(floor(u) * 12.9 + op.y * 0.0) * 437.5) > 0.3 ? vec3(1.0, 0.85, 0.54) : ${nada('#3a3358')}; }` }
export const FERI: Rancangan = { geo: feri, cat: CAT_FERI, mesin: [] }
/** perahu nelayan yang ikut mengangkut */
export const NELAYAN: Rancangan = { cat: CAT_FERI, mesin: [], geo: () => {
  const b = new Builder(), H = (z: number, w: number, a: number, d: number): V[] => [[-w, a, z], [-w * 0.7, -d * 0.3, z], [0, -d, z], [w * 0.7, -d * 0.3, z], [w, a, z]]
  b.loft([H(-8.4, 0.25, 4.6, 0.1), H(-6, 1.4, 3.7, 0.7), H(-2, 2.2, 2.9, 1), H(4, 2.2, 2.7, 1), H(7.6, 1.7, 3.1, 0.6)], B.Badan); box(b, 0, 2.5, 0.4, 3.9, 0.25, 11, B.Bingkai); box(b, 0, 2.7, 3.2, 2.7, 2.5, 3, B.Putih); box(b, 0, 4, 1.62, 2.3, 0.8, 0.1, B.Kedua); box(b, 0, 5.2, 3.1, 3.2, 0.22, 3.7, B.Aksen); box(b, 0, 2.6, -1.4, 0.24, 7, 0.24, B.Bingkai); plate(b, [0, 4, -1.4], [0, 4.2, -1.4], [0, 7.6, -5.6], [0, 7.8, -5.6], SAMPING, 0.1, 0.07, B.Bingkai)
  for (const [x, z, y] of [[-1.7, -5.4, 4], [1.7, -5.4, 4], [-2.25, -1, 3], [2.25, -1, 3], [2.25, 3, 2.9], [-2.25, 3, 2.9]]) b.loft([ring(x, y - 0.7, z - 0.3, 0.12, 0.12, 6), ring(x, y - 0.7, z, 0.36, 0.36, 6), ring(x, y - 0.7, z + 0.3, 0.12, 0.12, 6)], B.Lampu)
  for (const [x, z, m] of [[-0.9, -3.4, 1], [0.6, -3.9, 6], [0.9, -2.6, 4], [-0.5, -2.3, 6], [0.2, -4.8, 1], [-1.1, 0.5, 4], [1.1, 0.4, 1]]) { box(b, x, 2.75, z, 0.5, 1.05, 0.36, m); box(b, x, 3.8, z, 0.32, 0.34, 0.32, B.Gelap) }
  return b.geometry() } }

// --- Lumbung: kapal induk mereka. Lengkung yang sama dengan "Kapal mereka", tetapi perutnya menggembung dan ditahan tiga penopang. Panjang 1,2 km
/** titik lemah ketiga penopang, tepat di bawah perut: x, y, z */
export const PENOPANG: V[] = [[0, -252, -250], [0, -285, 10], [0, -240, 270]]
function lumbung() {
  const b = new Builder(), g = new THREE.SphereGeometry(1, 48, 24), p = g.getAttribute('position') as THREE.BufferAttribute
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const k = (z + 1) / 2, lebar = 0.42 + 0.85 * Math.sin(Math.PI * Math.min(1, k * 1.05)) ** 1.3; y *= (y > 0 ? 0.24 : 0.17) * (1.1 - 0.4 * Math.abs(x)); x *= lebar; y += 0.17 * x * x - 0.05 * k; z = z * 1.18 + 0.2 * Math.abs(x) ** 1.5; p.setXYZ(i, x * 430, y * 430, z * 500) }
  g.computeVertexNormals(); licinkan(b, g, B.Badan)
  // perut: kantong amber tembus cahaya
  const s = new THREE.SphereGeometry(1, 36, 20), q = s.getAttribute('position') as THREE.BufferAttribute; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), m = 1 + 0.05 * Math.cos(z * 7.2); q.setXYZ(i, x * 235 * m, y * (y < 0 ? 215 : 90) * m - 32, z * 400 + 10) } s.computeVertexNormals(); licinkan(b, s, B.Kedua, c => c.y > -30)
  // penopang: tulang rusuk besar dari tepi kiri ke tepi kanan, melingkari perut
  for (const [, y, z] of PENOPANG) {
    const n = 14, pts = Array.from({ length: n + 1 }, (_, i) => { const a = -Math.PI * (i / n); return new THREE.Vector3(Math.cos(a) * 268, Math.sin(a) * (-y - 14) - 6, z + Math.sin(a) * 0) }), t = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 26, 15, 8), P2 = t.getAttribute('position'), N2 = t.getAttribute('normal'); for (let i = 0; i < P2.count; i++) { const k = 1 + 0.7 * Math.min(1, Math.abs(P2.getX(i)) / 268) ** 3; P2.setXYZ(i, P2.getX(i) + N2.getX(i) * 15 * (k - 1), P2.getY(i) + N2.getY(i) * 15 * (k - 1), P2.getZ(i) + N2.getZ(i) * 15 * (k - 1)) } licinkan(b, t, B.Badan)
    licinkan(b, new THREE.SphereGeometry(30, 16, 10).scale(1.25, 0.8, 1).translate(0, y + 10, z), B.Lampu); licinkan(b, new THREE.TorusGeometry(35, 8, 8, 18).rotateX(Math.PI / 2).translate(0, y + 12, z), B.Badan)
  }
  return b.geometry()
}
export const LUMBUNG: Rancangan = { geo: lumbung, mesin: [], cat: { aksen: '#ffb03a', kedua: '#eb9a32', garis: SARANG('vec2(op.x * 1.25, op.z)', '34.0'), badan: `${TOSKA} col = mix(col, col * (0.82 + 0.36 * b.g), 0.8); float alur = abs(fract(length(op.xz * vec2(1.0, 0.75)) / 205.0 + 0.1 * sin(atan(op.z, op.x) * 3.0)) - 0.5); if (alur > 0.488 && op.y > -60.0) col = ${nada('#1f3f5c')};` } }
