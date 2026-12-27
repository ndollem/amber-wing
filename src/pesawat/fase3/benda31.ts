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

// --- truk konvoi: enam roda, moncong bulat, bak terpal, papan mahkota dilukis tangan. Panjang 9 m
/** spatbor: lengkung di atas roda, x sisi dalam ke luar */
function spatbor(b: Builder, x0: number, x1: number, y: number, z: number, r: number, dari: number, ke: number, mat: number) {
  const n = 7, q = (i: number, k: number): [number, number] => { const a = (dari + (ke - dari) * (i / n)) * Math.PI; return [y + Math.sin(a) * r * k, z - Math.cos(a) * r * k] }
  for (let i = 0; i < n; i++) { const [y0, z0] = q(i, 1), [y1, z1] = q(i + 1, 1), [u0, w0] = q(i, 0.9), [u1, w1] = q(i + 1, 0.9); join(b, [[x0, y0, z0], [x0, y1, z1], [x0, u1, w1], [x0, u0, w0]], [[x1, y0, z0], [x1, y1, z1], [x1, u1, w1], [x1, u0, w0]], mat) }
}
function truk() {
  const b = new Builder(), kap = (z: number, w: number, y0: number, y1: number, bahu = 0.72): V[] => [[-w * 0.32, y1, z], [-w * bahu, y1 - (y1 - y0) * 0.1, z], [-w, y0 + (y1 - y0) * 0.52, z], [-w * 0.96, y0, z], [w * 0.96, y0, z], [w, y0 + (y1 - y0) * 0.52, z], [w * bahu, y1 - (y1 - y0) * 0.1, z], [w * 0.32, y1, z]]
  for (const s of [-1, 1]) {
    for (const z of [-2.95, 1.6, 3.1]) roda(b, 1.12 * s, 0.62, z, 0.62, 0.24, 12); box(b, 0.55 * s, 0.72, 0.2, 0.18, 0.26, 8.4, B.Logam)
    // spatbor depan membulat menyambung ke pijakan
    spatbor(b, 0.78 * s, 1.42 * s, 0.66, -2.95, 0.9, 0.02, 0.86, B.Aksen); box(b, 1.13 * s, 0.6, -1.3, 0.5, 0.1, 1.5, B.Logam); box(b, 1.13 * s, 0.98, -1.12, 0.42, 0.07, 0.9, B.Logam); box(b, 0.98 * s, 0.68, 0, 0.5, 0.52, 0.9, B.Logam); box(b, 1.13 * s, 0.35, 3.98, 0.46, 0.62, 0.05, B.Gelap)
    // lampu besar di dudukan sendiri, lampu sein, dan lampu kabut di bumper
    b.loft([ring(0.93 * s, 1.5, -4.18, 0.27, 0.27, 10), ring(0.93 * s, 1.5, -4.0, 0.3, 0.3, 10), ring(0.93 * s, 1.5, -3.7, 0.14, 0.14, 10)], B.Bingkai); b.loft([ring(0.93 * s, 1.5, -4.24, 0.2, 0.2, 10), ring(0.93 * s, 1.5, -4.16, 0.23, 0.23, 10)], B.Lampu); box(b, 1.24 * s, 1.52, -3.35, 0.16, 0.13, 0.24, B.Semburan); b.loft([ring(0.72 * s, 0.98, -4.78, 0.12, 0.12, 8), ring(0.72 * s, 0.98, -4.66, 0.13, 0.13, 8)], B.Lampu)
    // spion bertangkai, gagang pintu, dan cerobong knalpot
    for (const y of [2.35, 2.85]) box(b, 1.24 * s, y, -2.5, 0.34, 0.04, 0.04, B.Logam); box(b, 1.42 * s, 2.24, -2.52, 0.2, 0.68, 0.08, B.Gelap); box(b, 1.42 * s, 2.3, -2.47, 0.15, 0.55, 0.03, B.Kaca); box(b, 1.12 * s, 1.9, -1.32, 0.05, 0.05, 0.24, B.Bingkai)
  }
  b.loft([[1.1, 0.08], [1.6, 0.11], [3.5, 0.1], [3.72, 0.13]].map(([y, r]) => Array.from({ length: 8 }, (_, i): V => { const a = -(i / 8) * Math.PI * 2; return [1.24 + Math.cos(a) * r, y, -0.92 + Math.sin(a) * r] })), B.Logam); box(b, 1.24, 1.7, -0.92, 0.3, 1.1, 0.3, B.Bingkai)
  // moncong: kap membulat dengan lunas tengah dan insang samping
  b.loft([kap(-4.32, 0.5, 1.12, 1.96), kap(-4.2, 0.62, 1.08, 2.08), kap(-3.6, 0.72, 1.05, 2.18), kap(-2.7, 0.9, 1.02, 2.28)], B.Aksen); plate(b, [-0.05, 2.0, -4.3], [0.05, 2.0, -4.3], [-0.05, 2.3, -2.7], [0.05, 2.3, -2.7], [0, 1, 0], 0.05, 0.05, B.Bingkai); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) box(b, (0.78 + i * 0.035) * s, 1.45, -3.45 + i * 0.2, 0.06, 0.42, 0.07, B.Gelap)
  // gril: bingkai krem, bilah tegak, dan lambang lampu di atasnya
  box(b, 0, 1.06, -4.4, 1.04, 0.92, 0.1, B.Putih); box(b, 0, 1.14, -4.44, 0.86, 0.74, 0.06, B.Gelap); for (let i = 0; i < 7; i++) box(b, -0.36 + i * 0.12, 1.14, -4.49, 0.05, 0.74, 0.05, B.Bingkai); b.loft([ring(0, 2.12, -4.42, 0.1, 0.12, 8), ring(0, 2.12, -4.28, 0.12, 0.14, 8)], B.Lampu)
  // bumper berlekuk, derek, dan kait
  b.loft([[-1.34, -4.36], [-1.1, -4.66], [1.1, -4.66], [1.34, -4.36]].map(([x, z]): V[] => [[x, 0.72, z], [x, 1.02, z], [x, 1.02, z + 0.2], [x, 0.72, z + 0.2]]), B.Logam); b.loft([[-0.42, 0], [0.42, 0]].map(([x]) => Array.from({ length: 8 }, (_, i): V => { const a = (i / 8) * Math.PI * 2; return [x, 0.86 + Math.cos(a) * 0.14, -4.78 + Math.sin(a) * 0.14] })), B.Bingkai)
  // kabin: pinggang menyempit, kaca depan dua daun yang menyudut, jendela pintu, atap membulat
  b.loft([kap(-2.72, 1.04, 0.98, 2.22, 0.96), kap(-2.5, 1.12, 0.95, 2.22, 0.98), kap(-0.98, 1.12, 0.95, 2.22, 0.98)], B.Aksen)
  for (const s of [-1, 1]) { plate(b, [0.05 * s, 2.24, -2.78], [0.05 * s, 2.98, -2.5], [0.98 * s, 2.24, -2.6], [0.92 * s, 2.98, -2.36], [0, 0.35, -1], 0.04, 0.04, B.Kaca); plate(b, [1.05 * s, 2.24, -2.34], [0.99 * s, 2.96, -2.2], [1.05 * s, 2.24, -1.32], [0.99 * s, 2.96, -1.38], [1, 0, 0], 0.03, 0.03, B.Kaca); for (const [x0, z0, x1, z1] of [[1.0, -2.6, 0.94, -2.34], [1.06, -1.22, 1.0, -1.26]]) plate(b, [x0 * s, 2.2, z0], [x0 * s, 2.2, z0 + 0.14], [x1 * s, 3.02, z1], [x1 * s, 3.02, z1 + 0.14], [1, 0, 0], 0.07, 0.07, B.Aksen); plate(b, [0.2 * s, 2.27, -2.86], [0.2 * s, 2.3, -2.86], [0.72 * s, 2.66, -2.62], [0.72 * s, 2.69, -2.62], [0, 0, 1], 0.025, 0.02, B.Gelap) }
  plate(b, [-0.05, 2.22, -2.82], [0.05, 2.22, -2.82], [-0.05, 3, -2.52], [0.05, 3, -2.52], [0, 0.3, 1], 0.05, 0.05, B.Aksen); box(b, 0, 2.2, -1.06, 2.16, 0.82, 0.12, B.Aksen); box(b, 0, 2.3, -0.98, 1.3, 0.5, 0.05, B.Kaca)
  b.loft([kap(-2.98, 0.94, 2.98, 3.06), kap(-2.5, 1.1, 2.96, 3.2), kap(-1.6, 1.12, 2.96, 3.24), kap(-0.94, 1.06, 2.96, 3.14)], B.Aksen)
  // sopir di balik kaca, rak atap dengan terpal gulung dan tiga lampu sorot
  box(b, 0.5, 2.0, -1.75, 0.5, 0.55, 0.3, B.Kedua); b.loft([ring(0.5, 2.68, -1.9, 0.13, 0.15, 7), ring(0.5, 2.7, -1.75, 0.17, 0.19, 7), ring(0.5, 2.68, -1.58, 0.12, 0.13, 7)], B.Bingkai)
  for (const x of [-0.95, 0.95]) box(b, x, 3.24, -1.5, 0.06, 0.2, 1.1, B.Logam); b.loft([[-0.9, 0.17], [0.9, 0.17]].map(([x, r]) => Array.from({ length: 8 }, (_, i): V => { const a = (i / 8) * Math.PI * 2; return [x, 3.44 + Math.cos(a) * r, -1.4 + Math.sin(a) * r] })), B.Putih)
  // papan mahkota melengkung, dengan rumbai di tepi bawahnya
  { const n = 8, q = (i: number): [number, number, number] => { const u = (i / n) * 2 - 1; return [u * 1.24, 3.86 - 0.24 * u * u + (Math.abs(u) > 0.95 ? 0.1 : 0), -2.86 + 0.34 * u * u] }; for (let i = 0; i < n; i++) { const [x0, y0, z0] = q(i), [x1, y1, z1] = q(i + 1), d = 0.12; join(b, [[x0, 3.14, z0], [x0, y0, z0 - 0.08], [x0, y0, z0 - 0.08 + d], [x0, 3.14, z0 + d]], [[x1, 3.14, z1], [x1, y1, z1 - 0.08], [x1, y1, z1 - 0.08 + d], [x1, 3.14, z1 + d]], B.Badan); const m = [(x0 + x1) / 2, (z0 + z1) / 2]; box(b, m[0], 2.98, m[1] - 0.04, 0.13, 0.18, 0.05, i % 2 ? B.Lampu : B.Kedua) } }
  for (const x of [-0.55, 0, 0.55]) b.loft([ring(x, 4.0 - 0.1 * Math.abs(x), -2.72, 0.12, 0.12, 8), ring(x, 4.0 - 0.1 * Math.abs(x), -2.56, 0.14, 0.14, 8)], B.Lampu)
  // bak berpapan, terpal melengkung dengan rusuk, salib hijau pertolongan pertama
  box(b, 0, 0.98, 1.72, 2.4, 0.16, 5.1, B.Bingkai); for (const s of [-1, 1]) box(b, 1.18 * s, 1.1, 1.72, 0.1, 0.62, 5.1, B.Badan); box(b, 0, 1.1, 4.24, 2.4, 0.62, 0.1, B.Badan)
  const L = (z: number, k: number): V[] => ([[-1.16, 1.7], [-1.14, 2.75], [-0.8, 3.2], [0, 3.38], [0.8, 3.2], [1.14, 2.75], [1.16, 1.7]] as [number, number][]).map(([x, y]): V => [x * k, 1.7 + (y - 1.7) * k, z]); b.loft([L(-0.78, 1), L(0.4, 0.965), L(0.5, 1.01), L(1.62, 0.965), L(1.72, 1.01), L(2.84, 0.965), L(2.94, 1.01), L(4.24, 1)].map(q => [...q].reverse()), B.Putih)
  for (const s of [-1, 1]) { box(b, 1.17 * s, 2.1, 1.12, 0.05, 0.28, 0.92, B.Kedua); box(b, 1.17 * s, 1.78, 1.12, 0.05, 0.92, 0.28, B.Kedua);  }
  return b.geometry()
}
export const TRUK: Rancangan = { geo: truk, mesin: [], cat: { aksen: '#3f7f8f', kedua: '#2f9a6a', putih: nada('#e6d6b6', 't + 0.15'),
  // papan dan mahkota: bunga dan segitiga cat tangan
  badan: `float z = abs(op.x) > 1.1 && op.z > -1.0 ? op.z : op.x, y = op.y > 3.0 ? (op.y - 3.14) / 0.68 : (op.y - 1.1) / 0.62; col = ${nada('#c0483a')}; vec2 q = vec2(fract(z * 1.15) - 0.5, y - 0.5); float r = length(q * vec2(1.0, 0.75)); if (y < 0.13 || y > 0.87) col = ${nada('#ffd766', 't + 0.3')}; else if (r < 0.1) col = ${nada('#ffd766', 't + 0.3')}; else if (r < 0.24 + 0.05 * cos(atan(q.y, q.x) * 5.0)) col = ${nada('#f6e7d8', 't + 0.3')}; else if (abs(q.x) > 0.42) col = ${nada('#2f7f8f')};` } }

// --- Meridian: kapal induk 312 m. Dua peluncur berdampingan di haluan yang bercabang, geladak pendaratan miring, menara bersudut dengan radar tanam
const Y = 19
/** tali bendera dari menara ke buritan: ujung-ujungnya, dipakai juga untuk cutscene */
export const TALI: [V, V] = [[19, 58, 40], [8, 26, 146]]
/** dua jalur peluncur: x, z awal, z ujung haluan. Jet berdiri di z awal, lalu ditarik sepanjang rel magnet */
export const PELUNCUR: [number, number, number][] = [[-9.5, -62, -164], [9.5, -62, -164]]
function meridian() {
  // lambung bersudut: miring ke dalam di atas garis air, seperti kapal siluman
  const b = new Builder(), H = (z: number, w: number, d: number, w2: number): V[] => [[-w, Y - 3, z], [-w2 * 1.22, 5, z], [-w2, -d * 0.45, z], [-w2 * 0.45, -d, z], [w2 * 0.45, -d, z], [w2, -d * 0.45, z], [w2 * 1.22, 5, z], [w, Y - 3, z]]
  b.loft([H(-150, 1.5, 3, 0.5), H(-138, 8, 8, 4), H(-112, 14.5, 9.5, 10), H(-76, 17, 10, 14.5), H(60, 17.5, 10, 15.5), H(120, 17, 9, 14.5), H(150, 15.5, 5, 11), H(156, 14.5, 2, 10)], B.Badan)
  const lempeng = (D: [number, number][], y = Y, t = 3, m = B.Kedua) => { const d = (q: number): V[] => D.map(([x, z]): V => [x, q, z]); join(b, d(y - t), d(y), m) }
  lempeng([[-19, -104], [19, -104], [20, -40], [20, 104], [18, 156], [-18, 156], [-20, 118], [-20, -60]]); lempeng([[-18, -66], [-37, 0], [-37, 62], [-18, 128]]); lempeng([[18, -42], [25, -26], [25, 96], [18, 112]])
  for (const s of [-1, 1]) {
    // cabang haluan: landasan peluncur yang sedikit menanjak, disangga badan ramping di bawahnya
    const L = (z: number, y: number, w0: number, w1: number): V[] => [[w0 * s, y, z], [w1 * s, y, z], [w1 * s, y - 3, z], [w0 * s, y - 3, z]]; join(b, L(-103, Y, 2.6, 19), L(-140, Y + 0.9, 3.2, 17.4), B.Kedua); join(b, L(-140, Y + 0.9, 3.2, 17.4), L(-168, Y + 3.2, 6, 13.4), B.Kedua)
    join(b, [[4 * s, Y - 2.4, -104], [17 * s, Y - 2.4, -104], [12 * s, 8, -104], [7 * s, 8, -104]], [[7 * s, Y - 0.4, -160], [12.4 * s, Y - 0.4, -160], [10.4 * s, Y - 2, -156], [9 * s, Y - 2, -156]], B.Badan)
    // rel magnet: alur gelap diapit dua garis lampu, kereta peluncur, dan perisai semburan yang terangkat
    const x = 9.5 * s; for (const [z0, z1, y0, y1] of [[-60, -103, Y, Y], [-103, -140, Y, Y + 0.9], [-140, -167.4, Y + 0.9, Y + 3.15]]) { plate(b, [x - 0.8, y0 + 0.1, z0], [x + 0.8, y0 + 0.1, z0], [x - 0.8, y1 + 0.1, z1], [x + 0.8, y1 + 0.1, z1], ATAS, 0.12, 0.12, B.Gelap); for (const q of [-1.5, 1.5]) plate(b, [x + q - 0.25, y0 + 0.12, z0], [x + q + 0.25, y0 + 0.12, z0], [x + q - 0.25, y1 + 0.12, z1], [x + q + 0.25, y1 + 0.12, z1], ATAS, 0.12, 0.12, B.Lampu) }
    plate(b, [x - 6, Y, -50], [x + 6, Y, -50], [x - 6, Y + 5.6, -44], [x + 6, Y + 5.6, -44], [0, 0.7, 1], 0.35, 0.35, B.Logam); for (const q of [-4, 0, 4]) plate(b, [x + q - 0.3, Y, -42], [x + q + 0.3, Y, -42], [x + q - 0.3, Y + 4.6, -44.6], [x + q + 0.3, Y + 4.6, -44.6], [0, 0, 1], 0.3, 0.3, B.Bingkai)
  }
  for (const z of [6, 28, 50]) plate(b, [-16, 5, z], [-16, 5, z + 6], [-35, Y - 3, z], [-35, Y - 3, z + 6], [0, 0.6, 1], 1.2, 1.2, B.Logam)
  // menara: satu badan bersudut yang meruncing, sabuk kaca, dan panel radar datar di keempat sisinya
  const M = (y: number, x0: number, x1: number, z0: number, z1: number, k = 3): V[] => [[x0 + k, y, z0], [x1 - k * 0.6, y, z0], [x1, y, z0 + k], [x1, y, z1 - k], [x1 - k * 0.6, y, z1], [x0 + k, y, z1], [x0, y, z1 - k], [x0, y, z0 + k]], tingkat = (p: V[], q: V[], m: number) => join(b, p, q, m)
  tingkat(M(Y, 12, 25, 8, 52), M(Y + 10, 13.5, 24.6, 12, 49), B.Badan); tingkat(M(Y + 10, 12.6, 25.2, 11, 34), M(Y + 13, 13, 24.8, 11.6, 33.4), B.Kaca); tingkat(M(Y + 13, 12.6, 25.2, 11, 35), M(Y + 14, 12.8, 25, 11.4, 34.6), B.Putih); tingkat(M(Y + 14, 14, 24.4, 13, 33), M(Y + 23, 16, 22.4, 17, 29, 2), B.Badan)
  for (const [p, q, u, n] of [[[13.6, Y + 15.4, 20.5], [13.6, Y + 15.4, 25.5], [15.4, Y + 21, 21], [1, -0.3, 0]], [[24.5, Y + 15.4, 20.5], [24.5, Y + 15.4, 25.5], [22.8, Y + 21, 21], [1, 0.3, 0]]] as V[][]) plate(b, p, q, u, [u[0], u[1], 25], n, 0.35, 0.3, B.Gelap); plate(b, [16.8, Y + 15.4, 12.9], [21.6, Y + 15.4, 12.9], [17.4, Y + 21, 15.6], [21, Y + 21, 15.6], [0, -0.4, 1], 0.35, 0.3, B.Gelap)
  tingkat(M(Y + 10, 14, 24, 37, 48, 2), M(Y + 19, 15.5, 22.6, 39.5, 47, 1.6), B.Badan); tingkat(M(Y + 19, 15.3, 22.8, 39.2, 47.2, 1.6), M(Y + 21, 15.6, 22.5, 39.6, 46.8, 1.6), B.Aksen); tingkat(M(Y + 21, 16, 22, 40, 46.4, 1.4), M(Y + 22, 16.2, 21.8, 40.4, 46, 1.4), B.Gelap)
  // tiang tertutup, dua kubah radar, lampu suar amber skuadron
  tube(b, 19.2, 23, Y + 23, Y + 39, 1.7, 0.7, B.Badan, 6); box(b, 19.2, Y + 30, 23, 9, 0.7, 1.4, B.Putih); box(b, 19.2, Y + 34.4, 23, 5.6, 0.6, 1.2, B.Putih); b.loft([ring(19.2, Y + 41, 21.6, 0.8, 0.9, 8), ring(19.2, Y + 41, 23, 1.5, 1.6, 8), ring(19.2, Y + 41, 24.4, 0.8, 0.9, 8)], B.Lampu)
  for (const [x, y, z, r] of [[18.6, Y + 16.4, 36.4, 2.5], [-16, Y + 1.2, 146, 1.9], [16, Y + 1.2, 148, 1.9]]) b.loft([ring(x, y, z - r, r * 0.3, r * 0.3, 8), ring(x, y, z - r * 0.6, r * 0.82, r * 0.82, 8), ring(x, y, z + r * 0.6, r * 0.82, r * 0.82, 8), ring(x, y, z + r, r * 0.3, r * 0.3, 8)], B.Putih)
  // lift pesawat di kedua sisi, derek, sekoci, dan jet yang menunggu giliran
  box(b, 27.4, Y - 2.4, 74, 7, 1.4, 17, B.Bingkai); box(b, -38.6, Y - 4.4, 78 - 34, 5, 1.4, 17, B.Bingkai); box(b, 20.5, Y, 66, 3, 5, 5, B.Aksen); plate(b, [20.5, Y + 4.5, 64], [20.5, Y + 4.5, 66], [20.5, Y + 14, 86], [20.5, Y + 14, 87], SAMPING, 0.7, 0.4, B.Aksen)
  for (const z of [-74, -58, 92, 110]) for (const s of [-1, 1]) if (s > 0 || z < 0) b.loft([ring(17.4 * s, 11, z, 0.5, 0.6, 6), ring(17.7 * s, 10.8, z + 2, 1.4, 1.3, 6), ring(17.7 * s, 10.8, z + 6, 1.4, 1.3, 6), ring(17.4 * s, 11, z + 8, 0.5, 0.6, 6)], B.Putih)
  for (const [x, z, m] of [[-9.5, -66, B.Putih], [9.5, -66, B.Aksen], [15, -22, B.Badan], [15.5, 122, B.Putih], [15, 138, B.Aksen], [27.4, 75, B.Badan]] as [number, number, B][]) { const y = Y + (x > 26 ? -0.8 : 0) + 1.5; b.loft([ring(x, y - 0.1, z - 7.5, 0.1, 0.1, 6), ring(x, y, z - 3, 1, 1, 6), ring(x, y, z + 5, 1, 1, 6)], m); for (const s of [-1, 1]) plate(b, [x, y, z - 2], [x, y, z + 4], [x + 5.5 * s, y, z + 2.5], [x + 5.5 * s, y, z + 4.5], ATAS, 0.4, 0.2, m); plate(b, [x, y + 0.5, z + 2], [x, y + 0.5, z + 5], [x, y + 3.5, z + 4.6], [x, y + 3.5, z + 6], SAMPING, 0.3, 0.2, m) }
  // tali bendera: puluhan bendera bidang dua warna, tanpa meniru bendera negara mana pun
  const [p, q] = TALI, n = 34, at = (t: number): V => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - 9 * 4 * t * (1 - t) * 0.5, p[2] + (q[2] - p[2]) * t]
  for (let i = 0; i < n; i++) { const a = at(i / n), c = at((i + 0.72) / n), m = [B.Aksen, B.Putih, B.Bingkai, B.Lampu, B.Badan][(i * 3) % 5]; plate(b, a, c, [a[0], a[1] - 2.6, a[2] + 0.2], [c[0], c[1] - 2.4, c[2] + 0.2], SAMPING, 0.12, 0.12, m) }
  return b.geometry()
}
export const MERIDIAN: Rancangan = { geo: meridian, mesin: [], cat: { aksen: '#ff9a3c', kedua: '#59586e', putih: nada('#e9e2da', 't + 0.1'),
  // lambung: pelat abu dari empat angkatan laut, garis air merah tua, jendela kecil menyala
  badan: `if (op.y > 18.0) { col = ${nada('#a9a6bb')}; if (abs(fract(op.y / 5.0) - 0.5) > 0.47 || abs(fract(op.z / 9.0) - 0.5) > 0.485) col *= 0.8; if (op.y > 22.0 && op.y < 27.5 && abs(on.x) > 0.5) { vec2 q = vec2(op.z / 3.0, op.y / 2.8), f = fract(q); if (abs(f.x - 0.5) < 0.26 && abs(f.y - 0.5) < 0.2) col = fract(sin(dot(floor(q), vec2(12.9, 78.2))) * 437.5) > 0.35 ? vec3(1.0, 0.82, 0.47) : ${nada('#2b2743')}; } } else {
    float blok = floor(op.z / 27.0 + 0.4), h = fract(sin(blok * 41.3 + floor(op.y / 9.0) * 17.0) * 437.5); col = h < 0.3 ? ${nada('#8e8fa6')} : h < 0.55 ? ${nada('#7a8b9c')} : h < 0.8 ? ${nada('#a39a9c')} : ${nada('#6f7f86')};
    if (op.y < 0.6) col = ${nada('#7c2f42')}; else if (op.y < 2.0) col = ${nada('#e9dcc8')};
    if (abs(fract(op.z / 27.0 + 0.4) - 0.5) > 0.488) col *= 0.72; if (b.g > 0.66 && op.y > 0.6 && op.y < 14.0) col = mix(col, ${nada('#a8664a')}, 0.55);
    if (abs(on.x) > 0.5 && op.y > 8.0) { vec2 q = vec2(op.z / 4.2, op.y / 3.2), f = fract(q); if (f.x > 0.34 && f.x < 0.66 && f.y > 0.36 && f.y < 0.7) col = fract(sin(dot(floor(q), vec2(12.9, 78.2))) * 437.5) > 0.42 ? vec3(1.0, 0.82, 0.47) : ${nada('#2b2743')}; }
    if (op.y < 9.0 && op.y > 7.4 && op.z < -60.0 && op.z > -126.0) col = ${nada('#ffb03a')}; }`,
  // geladak: landasan miring untuk mendarat, dua petak tunggu peluncur, tepi kuning
  garis: `if (on.y > 0.5) { float s = 0.1405, z = op.z * 0.9903 - (op.x + 13.0) * -s, x = (op.x + 13.0) * 0.9903 + (op.z - 40.0) * s; if (b.b > 0.64) col *= 0.92; if (abs(fract(op.z / 26.0) - 0.5) > 0.494) col *= 0.82;
    if (op.z > -38.0) { if (z > -30.0 && z < 150.0) { if (abs(abs(x) - 10.5) < 0.5) col = ${nada('#f6e7d8', 't + 0.2')}; if (abs(x) < 0.45 && fract(z / 16.0) < 0.6) col = ${nada('#ffd766', 't + 0.2')}; if (z > 84.0 && z < 116.0 && abs(x) < 9.5 && fract(z / 8.0) < 0.07) col = ${nada('#171328')}; } }
    else { float u = abs(abs(op.x) - 9.5); if (op.z > -80.0 && op.z < -54.0 && u > 5.6 && u < 6.3 || abs(op.z + 80.0) < 0.5 && u < 6.3) col = ${nada('#ffd766', 't + 0.2')}; if (op.z < -152.0 && u > 2.2 && u < 3.6 && fract((op.z + u) / 5.0) < 0.5) col = ${nada('#ffd766', 't + 0.2')}; if (op.z < -84.0 && abs(u - 3.4) < 0.22) col = ${nada('#f6e7d8', 't + 0.2')}; }
    if (op.x > 21.0 && op.x < 22.0 && op.z > -24.0 && op.z < 94.0) col = ${nada('#ffd766', 't + 0.2')}; }` } }
export const GELADAK = Y
