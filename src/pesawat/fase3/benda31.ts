// Misi 3.1: kapal induk Meridian, truk konvoi obat, dan peti obat.
import { Builder, box, join, plate, prism, ring, tube, type V } from '../../shape'
import { ATAS, B, SAMPING, nada, roda, type Rancangan } from './alat'

// --- peti obat: kotak berpendingin, bisa dijatuhkan dengan payung di punggungnya. 1,1 x 0,95 x 1,3 m
export function peti(b: Builder, x: number, y: number, z: number, payung = true) {
  box(b, x, y + 0.08, z, 1.06, 0.74, 1.26, B.Putih); box(b, x, y, z, 1.12, 0.1, 1.32, B.Bingkai); box(b, x, y + 0.8, z, 1.12, 0.1, 1.32, B.Bingkai)
  for (const s of [-1, 1]) for (const q of [-1, 1]) box(b, x + s * 0.53, y + 0.06, z + q * 0.63, 0.1, 0.8, 0.1, B.Bingkai)
  for (const s of [-1, 1]) { box(b, x + s * 0.545, y + 0.36, z, 0.03, 0.16, 0.46, B.Kedua); box(b, x + s * 0.545, y + 0.21, z, 0.03, 0.46, 0.16, B.Kedua); box(b, x, y + 0.36, z + s * 0.645, 0.4, 0.14, 0.03, B.Aksen); }
  if (payung) { b.loft([ring(x, y + 0.98, z - 0.42, 0.3, 0.1, 8, 0.7), ring(x, y + 1.0, z, 0.42, 0.2, 8, 0.7), ring(x, y + 0.98, z + 0.42, 0.3, 0.1, 8, 0.7)], B.Aksen); box(b, x, y + 0.9, z - 0.2, 0.92, 0.32, 0.07, B.Gelap); box(b, x, y + 0.9, z + 0.2, 0.92, 0.32, 0.07, B.Gelap) }
}
const CAT_PETI = { badan: `col = ${nada('#e8dcc6')};`, aksen: '#ffb03a', kedua: '#2f9a6a', putih: nada('#efe6d6', 't + 0.2') }
export const PETI: Rancangan = { geo: () => { const b = new Builder(); peti(b, 0, 0, 0); return b.geometry() }, cat: CAT_PETI, mesin: [] }
/** sedang turun: payung bergaris amber dan krem */
export const PETI_TURUN: Rancangan = { geo: () => {
  const b = new Builder(); peti(b, 0, 0, 0, false); const n = 12, P = (i: number, r: number, y: number): V => { const a = (i / n) * Math.PI * 2; return [Math.cos(a) * r, y, Math.sin(a) * r] }
  for (let i = 0; i < n; i++) { const m = i % 2 ? B.Aksen : B.Putih, lipat = (r: number, y: number, k: number) => P(k, r, y); const R: [number, number][] = [[2.2, 4.3], [1.95, 5.1], [1.25, 5.75], [0.12, 6.05]]; for (let j = 0; j < 3; j++) { const [r0, y0] = R[j], [r1, y1] = R[j + 1], a = lipat(r0, y0, i), c = lipat(r0, y0, i + 1), d = lipat(r1, y1, i + 1), e = lipat(r1, y1, i), dalam = (p: V): V => [p[0] * 0.95, p[1] - 0.08, p[2] * 0.95]; b.part([[a, e, d, c], [dalam(a), dalam(c), dalam(d), dalam(e)], [a, c, dalam(c), dalam(a)]], m) } if (i % 3 === 0) { const a = lipat(2.15, 4.3, i), s = Math.sign(a[0]) || 1, q = Math.sign(a[2]) || 1; plate(b, [s * 0.5, 0.9, q * 0.6], [s * 0.54, 0.9, q * 0.6], a, [a[0] + 0.04, a[1], a[2]], [0, 0, 1], 0.03, 0.03, B.Bingkai) } }
  return b.geometry() }, cat: CAT_PETI, mesin: [] }

// --- truk konvoi: enam roda, bak terpal, papan depan dilukis tangan. Panjang 8,6 m
function truk() {
  const b = new Builder()
  for (const s of [-1, 1]) { for (const z of [-2.9, 1.6, 3.1]) roda(b, 1.12 * s, 0.62, z, 0.62, 0.24, 10); box(b, 0.55 * s, 0.72, 0.2, 0.18, 0.26, 8.2, B.Logam); box(b, 1.1 * s, 1.24, -2.9, 0.62, 0.12, 1.7, B.Aksen) }
  // moncong dan kabin
  b.loft([ring(0, 1.42, -4.35, 0.78, 0.46, 8, 0.5), ring(0, 1.5, -4.1, 0.9, 0.58, 8, 0.5), ring(0, 1.58, -2.75, 1.06, 0.68, 8, 0.5)], B.Aksen); box(b, 0, 1.05, -4.42, 1.2, 0.72, 0.1, B.Logam); box(b, 0, 0.72, -4.55, 2.3, 0.26, 0.22, B.Logam)
  box(b, 0, 0.95, -1.95, 2.26, 1.25, 1.7, B.Aksen); prism(b, [[-1.1, 2.2], [1.1, 2.2], [0.98, 2.98], [-0.98, 2.98]], -2.62, -1.1, B.Kaca); box(b, 0, 2.94, -1.86, 2.16, 0.12, 1.7, B.Aksen); for (const s of [-1, 1]) for (const z of [-2.62, -1.16]) box(b, 1.02 * s, 2.15, z, 0.12, 0.85, 0.12, B.Aksen)
  // papan mahkota berlukis dan lampu amber
  prism(b, [[-1.16, 3.04], [1.16, 3.04], [1.3, 3.72], [0.6, 3.62], [0, 3.86], [-0.6, 3.62], [-1.3, 3.72]], -2.78, -2.62, B.Badan); for (const x of [-0.84, 0.84]) b.loft([ring(x, 1.2, -4.62, 0.2, 0.2, 8), ring(x, 1.2, -4.45, 0.2, 0.2, 8)], B.Lampu); b.loft([ring(0, 3.12, -1.3, 0.17, 0.15, 6), ring(0, 3.12, -1.05, 0.17, 0.15, 6)], B.Lampu)
  // bak berpapan, terpal melengkung dengan rusuk, salib hijau pertolongan pertama
  box(b, 0, 0.98, 1.72, 2.4, 0.16, 5.1, B.Bingkai); for (const s of [-1, 1]) box(b, 1.18 * s, 1.1, 1.72, 0.1, 0.62, 5.1, B.Badan); box(b, 0, 1.1, 4.24, 2.4, 0.62, 0.1, B.Badan)
  const L = (z: number, k: number): V[] => ([[-1.16, 1.7], [-1.14, 2.75], [-0.8, 3.2], [0, 3.38], [0.8, 3.2], [1.14, 2.75], [1.16, 1.7]] as [number, number][]).map(([x, y]): V => [x * k, 1.7 + (y - 1.7) * k, z]); b.loft([L(-0.78, 1), L(0.4, 0.965), L(0.5, 1.01), L(1.62, 0.965), L(1.72, 1.01), L(2.84, 0.965), L(2.94, 1.01), L(4.24, 1)].map(q => [...q].reverse()), B.Putih)
  for (const s of [-1, 1]) { box(b, 1.17 * s, 2.1, 1.12, 0.05, 0.28, 0.92, B.Kedua); box(b, 1.17 * s, 1.78, 1.12, 0.05, 0.92, 0.28, B.Kedua); box(b, 1.2 * s, 2.2, -2.72, 0.16, 0.5, 0.1, B.Logam) }
  return b.geometry()
}
export const TRUK: Rancangan = { geo: truk, mesin: [], cat: { aksen: '#3f7f8f', kedua: '#2f9a6a', putih: nada('#e6d6b6', 't + 0.15'),
  // papan dan mahkota: bunga dan segitiga cat tangan
  badan: `float z = abs(op.x) > 1.1 && op.z > -1.0 ? op.z : op.x, y = op.y > 3.0 ? (op.y - 3.0) / 0.8 : (op.y - 1.1) / 0.62; col = ${nada('#c0483a')}; vec2 q = vec2(fract(z * 1.15) - 0.5, y - 0.5); float r = length(q * vec2(1.0, 0.75)); if (y < 0.13 || y > 0.87) col = ${nada('#ffd766', 't + 0.3')}; else if (r < 0.1) col = ${nada('#ffd766', 't + 0.3')}; else if (r < 0.24 + 0.05 * cos(atan(q.y, q.x) * 5.0)) col = ${nada('#f6e7d8', 't + 0.3')}; else if (abs(q.x) > 0.42) col = ${nada('#2f7f8f')};` } }

// --- Meridian: kapal induk 312 m, disambung dari lambung kapal-kapal berbagai negara
const Y = 19
/** tali bendera dari menara ke buritan: ujung-ujungnya, dipakai juga untuk cutscene */
export const TALI: [V, V] = [[17, 58, 34], [6, 26, 142]]
function meridian() {
  const b = new Builder(), H = (z: number, w: number, d: number, w2 = w * 0.62): V[] => [[-w, Y - 3, z], [-w2 * 1.08, 4, z], [-w2, -d * 0.6, z], [-w2 * 0.5, -d, z], [w2 * 0.5, -d, z], [w2, -d * 0.6, z], [w2 * 1.08, 4, z], [w, Y - 3, z]].map(([x, y, q]): V => [x, y, q])
  b.loft([H(-156, 1.2, 1, 0.4), H(-146, 7, 7, 2.6), H(-120, 15, 9.5, 9), H(-80, 18.5, 10, 15), H(60, 19, 10, 16.5), H(120, 18, 9, 15), H(150, 15.5, 5, 11), H(156, 14.5, 2, 10)], B.Badan)
  // geladak dengan sayap miring di kiri
  const lempeng = (D: [number, number][]) => { const d = (y: number): V[] => D.map(([x, z]): V => [x, y, z]); join(b, d(Y - 3), d(Y), B.Kedua) }
  lempeng([[-9, -156], [9, -156], [17, -128], [20, -40], [20, 104], [19, 156], [-19, 156], [-20, 118], [-20, -60], [-17, -128]]); lempeng([[-18, -66], [-36, 6], [-36, 66], [-18, 126]]); lempeng([[18, -42], [24, -30], [24, 92], [18, 106]])
  // penopang geladak miring
  for (const z of [12, 32, 52]) plate(b, [-16, 5, z], [-16, 5, z + 6], [-34, Y - 3, z], [-34, Y - 3, z + 6], [0, 0.6, 1], 1.2, 1.2, B.Logam)
  // menara: dua blok dari kapal berbeda, anjungan berkaca, cerobong bergaris amber
  box(b, 18, Y, 26, 9, 9, 30, B.Badan); box(b, 18, Y + 9, 20, 10.5, 4.6, 16, B.Badan); box(b, 18, Y + 13.6, 18, 11.5, 2.6, 13, B.Kaca); box(b, 18, Y + 16.2, 18.5, 12.4, 1, 14.6, B.Putih); box(b, 18, Y + 17.2, 20, 7, 3.4, 8, B.Badan)
  box(b, 18, Y + 9, 35.5, 7, 9, 9, B.Badan); box(b, 18, Y + 18, 35.5, 7.4, 2.4, 9.4, B.Aksen); box(b, 18, Y + 20.4, 35.5, 7, 1.8, 9, B.Gelap)
  tube(b, 18, 21, Y + 20, Y + 40, 0.8, 0.35, B.Putih, 6); box(b, 18, Y + 29, 21, 11, 0.6, 0.8, B.Putih); box(b, 18, Y + 34, 21, 7, 0.5, 0.7, B.Putih); box(b, 18, Y + 24, 20.2, 8, 3.4, 0.8, B.Logam)
  // kubah radar dan lampu suar amber besar di puncak: lambang skuadron, terlihat dari jauh
  b.loft([ring(18, Y + 23, 27.6, 0.4, 0.4, 10), ring(18, Y + 23, 28.6, 2.2, 2.2, 10), ring(18, Y + 23, 30.4, 2.5, 2.5, 10), ring(18, Y + 23, 32, 1.6, 1.6, 10)], B.Putih); b.loft([ring(18, Y + 40.8, 19.8, 0.7, 0.8, 8), ring(18, Y + 40.8, 21, 1.15, 1.25, 8), ring(18, Y + 40.8, 22.2, 0.7, 0.8, 8)], B.Lampu)
  // derek, sekoci, dan jet yang diparkir (siluet kecil)
  box(b, 19, Y, 62, 3, 5, 5, B.Aksen); plate(b, [19, Y + 4.5, 60], [19, Y + 4.5, 62], [19, Y + 15, 82], [19, Y + 15, 83], SAMPING, 0.7, 0.4, B.Aksen); for (const z of [-60, -44, -28, 76, 96]) for (const s of [-1, 1]) if (s > 0 || z < 0) b.loft([ring(18.6 * s, 11, z, 0.5, 0.6, 6), ring(18.9 * s, 10.8, z + 2, 1.4, 1.3, 6), ring(18.9 * s, 10.8, z + 6, 1.4, 1.3, 6), ring(18.6 * s, 11, z + 8, 0.5, 0.6, 6)], B.Putih)
  for (const [x, z, m] of [[13, -112, B.Putih], [13.5, -92, B.Aksen], [14, -72, B.Badan], [14.5, 112, B.Putih], [13.5, 134, B.Badan]] as [number, number, B][]) { b.loft([ring(x, Y + 1.4, z - 7.5, 0.1, 0.1, 6), ring(x, Y + 1.5, z - 3, 1, 1, 6), ring(x, Y + 1.5, z + 5, 1, 1, 6)], m); plate(b, [x, Y + 1.5, z - 2], [x, Y + 1.5, z + 4], [x + 5.5, Y + 1.5, z + 2.5], [x + 5.5, Y + 1.5, z + 4.5], ATAS, 0.4, 0.2, m); plate(b, [x, Y + 1.5, z - 2], [x, Y + 1.5, z + 4], [x - 5.5, Y + 1.5, z + 2.5], [x - 5.5, Y + 1.5, z + 4.5], ATAS, 0.4, 0.2, m); plate(b, [x, Y + 2, z + 2], [x, Y + 2, z + 5], [x, Y + 5, z + 4.6], [x, Y + 5, z + 6], SAMPING, 0.3, 0.2, m) }
  // tali bendera: puluhan bendera bidang dua warna, tanpa meniru bendera negara mana pun
  const [p, q] = TALI, n = 34, at = (t: number): V => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - 9 * 4 * t * (1 - t) * 0.5, p[2] + (q[2] - p[2]) * t]
  for (let i = 0; i < n; i++) { const a = at(i / n), c = at((i + 0.72) / n), m = [B.Aksen, B.Putih, B.Bingkai, B.Lampu, B.Badan][(i * 3) % 5]; plate(b, a, c, [a[0], a[1] - 2.6, a[2] + 0.2], [c[0], c[1] - 2.4, c[2] + 0.2], SAMPING, 0.12, 0.12, m) }
  return b.geometry()
}
export const MERIDIAN: Rancangan = { geo: meridian, mesin: [], cat: { aksen: '#ff9a3c', kedua: '#59586e', putih: nada('#e9e2da', 't + 0.1'),
  // lambung: pelat abu dari empat angkatan laut, garis air merah tua, jendela kecil menyala
  badan: `float blok = floor(op.z / 27.0 + 0.4), h = fract(sin(blok * 41.3 + floor(op.y / 9.0) * 17.0) * 437.5); col = h < 0.3 ? ${nada('#8e8fa6')} : h < 0.55 ? ${nada('#7a8b9c')} : h < 0.8 ? ${nada('#a39a9c')} : ${nada('#6f7f86')};
    if (op.y < 0.6) col = ${nada('#7c2f42')}; else if (op.y < 2.0) col = ${nada('#e9dcc8')};
    if (abs(fract(op.z / 27.0 + 0.4) - 0.5) > 0.488) col *= 0.72; if (b.g > 0.66 && op.y > 0.6 && op.y < 14.0) col = mix(col, ${nada('#a8664a')}, 0.55);
    if (abs(on.x) > 0.5 && op.y > 8.0) { vec2 q = vec2(op.z / 4.2, op.y / 3.2), f = fract(q); if (f.x > 0.34 && f.x < 0.66 && f.y > 0.36 && f.y < 0.7) col = fract(sin(dot(floor(q), vec2(12.9, 78.2))) * 437.5) > 0.42 ? vec3(1.0, 0.82, 0.47) : ${nada('#2b2743')}; }
    if (op.y < 8.0 && op.y > 5.0 && op.z < -118.0 && op.z > -132.0) col = ${nada('#ffb03a')};`,
  // geladak: landasan miring, garis tengah putus-putus, tepi kuning, dan lingkaran pendaratan berlambang lampu
  garis: `if (N.y > 0.5) { float s = 0.1405, z = op.z * 0.9903 - (op.x + 12.0) * -s, x = (op.x + 12.0) * 0.9903 + (op.z - 40.0) * s; if (b.b > 0.62) col *= 0.9;
    if (z > -52.0 && z < 150.0) { if (abs(abs(x) - 10.5) < 0.5) col = ${nada('#f6e7d8', 't + 0.2')}; if (abs(x) < 0.45 && fract(z / 16.0) < 0.6) col = ${nada('#ffd766', 't + 0.2')}; if (z > 88.0 && z < 116.0 && abs(x) < 9.5 && fract(z / 7.0) < 0.07) col = ${nada('#171328')}; }
    else if (op.z < -56.0 && abs(op.x - 1.0) < 0.5 && fract(op.z / 12.0) < 0.62) col = ${nada('#f6e7d8', 't + 0.2')};
    float r = length(op.xz - vec2(2.0, -108.0)); if (abs(r - 9.0) < 0.6) col = ${nada('#ffb03a', 't + 0.2')}; if (op.x > 20.5 && op.z > -28.0 && op.z < 92.0 && op.x < 21.6 || op.z < -150.0 && fract((op.x + op.z) / 5.0) < 0.5) col = ${nada('#ffd766', 't + 0.2')}; }` } }
export const GELADAK = Y
