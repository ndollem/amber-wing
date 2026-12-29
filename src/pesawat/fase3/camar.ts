// Camar (misi 3.2): perahu terbang dengan empat gondola mesin yang berengsel di sayap.
import * as THREE from 'three'
import { hot } from '../../glsl'
import { Builder, box, join, plate, ring, type V } from '../../shape'
import { tabung } from '../../laguna/loft'
import { ATAS, B, SAMPING, kokpit, licinkan, nada, tempel, type Kait, type Rancangan } from './alat'
import { PANEL, antena, insang, serong } from './teknologi'

/** penampang perahu: dasar V, sisi tegak, punggung membulat */
const perahu = (z: number, w: number, atas: number, siku: number, dasar: number): V[] => [[-w * 0.5, atas, z], [-w * 0.92, atas - (atas - siku) * 0.22, z], [-w, siku, z], [0, dasar, z], [w, siku, z], [w * 0.92, atas - (atas - siku) * 0.22, z], [w * 0.5, atas, z]]

// --- Camar: perahu terbang dengan empat baling-baling yang bisa menengadah. Menengadah = mengangkat beban lurus ke atas; mendatar = terbang jauh
/** engsel keempat mesin, untuk memutar baling-baling di game */
export const ENGSEL: V[] = [[-15.4, 3.75, -1.5], [-7.2, 4.35, -1.9], [7.2, 4.35, -1.9], [15.4, 3.75, -1.5]]
/** arah putar tiap mesin: yang bersebelahan berlawanan, supaya puntirannya saling meniadakan */
const ARAH = (i: number) => i % 2 ? 1 : -1
export const KILI: V = [0, -2.3, -0.9]
/** sayap di jarak x dari tengah: tepi depan, tepi belakang, setengah tebal */
function sayap(x: number, s: number): [V, V, number] { const L = (a: number, d: number, t: number) => a + (d - a) * t; if (x < 7.2) { const t = (x - 1.3) / 5.9, y = L(2.5, 4.45, t); return [[x * s, y, L(-4.6, -3.9, t)], [x * s, y, L(2.2, 1.5, t)], L(0.62, 0.46, t)] } const t = (x - 7.2) / 11.4, y = L(4.45, 3.45, t); return [[x * s, y, L(-3.9, -1.7, t)], [x * s, y, L(1.5, 0.9, t)], L(0.46, 0.12, t)] }
/** jari-jari baling-baling; jarak antarmesin 8,2 m, jadi bilahnya tidak pernah bertemu */
export const JARI = 3.8
/** setengah lebar celah sayap tempat gondola berayun, dan pangkal silinder pendorong serta kupingnya di gondola (y, z dari engsel) */
const CELAH = 0.98, PANGKAL = [0.75, 2.4], KUPING = [1.15, -0.3]
const bulat = (x: number, y: number, z: number, j: number, n = 10): V[] => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return [x, y + Math.sin(a) * j, z + Math.cos(a) * j] })
export function camar(/** varian Fase 5: menambah bagiannya sendiri */ kait?: Kait) {
  const b = new Builder(), sendi: number[] = []; const tandai = (dari: number, n: number) => { for (let i = dari; i < b.mat.length; i++) sendi[i] = n }
  b.loft([perahu(-15.2, 0.5, 0.75, -0.05, -0.35), perahu(-13.6, 1.25, 1.75, -0.4, -1.1), perahu(-10.5, 1.95, 2.35, -0.65, -1.9), perahu(-6, 2.25, 2.85, -0.75, -2.2), perahu(1.4, 2.25, 2.85, -0.65, -2.1), perahu(1.5, 2.2, 2.85, -0.35, -1.45), perahu(7, 1.7, 2.8, 0.35, -0.4), perahu(12, 0.95, 3, 1.35, 0.9), perahu(15.6, 0.4, 3.3, 2.2, 2)], B.Badan)
  // paruh kuning dengan titik merah, seperti camar
  b.loft([ring(0, -0.15, -17.6, 0.05, 0.05, 8), ring(0, 0.05, -16.8, 0.3, 0.3, 8), ring(0, 0.2, -15.2, 0.52, 0.52, 8)], B.Aksen); for (const s of [-1, 1]) b.loft([ring(0.3 * s, -0.1, -16.5, 0.05, 0.08, 6), ring(0.36 * s, -0.12, -16.2, 0.12, 0.13, 6), ring(0.4 * s, -0.1, -15.9, 0.05, 0.08, 6)], B.Kedua)
  kokpit(b, -11.6, 2.25, 1.1); b.loft([ring(0, 2.3, -9.1, 1.2, 0.95, 12), ring(0, 2.6, -6, 0.9, 0.6, 12), ring(0, 2.7, -2, 0.3, 0.3, 12)], B.Badan)
  for (const s of [-1, 1]) {
    // sayap camar: naik di pangkal, lalu melandai turun ke ujung hitam
    // di tiap mesin tepi depannya bercelah: gondola berayun di antara dua pipi engsel, dan bagian belakang sayap tetap utuh
    const ruas = (x0: number, x1: number, m: number) => { const [p, q, t] = sayap(x0, s), [u, v, w] = sayap(x1, s); plate(b, p, q, u, v, ATAS, t, w, m) }
    ruas(1.3, 7.2 - CELAH, B.Badan); ruas(7.2 + CELAH, 15.4 - CELAH, B.Badan); ruas(15.4 + CELAH, 18.6, B.Gelap)
    for (const [ex, ey, ez] of ENGSEL) if (ex * s > 0) {
      const X = Math.abs(ex), [, q0, t0] = sayap(X - CELAH, s), [, q1, t1] = sayap(X + CELAH, s), z = ez + 2.05, jem = (q: V, t: number): V[] => [[q[0], q[1] + t * 0.8, z], [q[0], q[1] + t * 0.62, z + 0.5], q, [q[0], q[1] - t * 0.62, z + 0.5], [q[0], q[1] - t * 0.8, z]]
      join(b, jem(q0, t0), jem(q1, t1), X > 10 ? B.Gelap : B.Badan)
      for (const d of [-1, 1]) { const x0 = ex + d * (CELAH - 0.1), x1 = ex + d * (CELAH + 0.12), pipi = (x: number): V[] => [[-2.15, 0], [-1.2, 0.5], [0, 0.72], [1.4, 0.6], [3.1, 0.1], [1.4, -0.34], [0, -0.6], [-1.2, -0.42]].map(([Z, Y]): V => [x, ey + Y, ez + Z]); join(b, pipi(x0), pipi(x1), B.Bingkai); join(b, bulat(ex + d * 0.6, ey, ez, 0.3), bulat(ex + d * (CELAH + 0.22), ey, ez, 0.3), B.Logam); join(b, bulat(ex + d * (CELAH + 0.12), ey, ez, 0.42, 6), bulat(ex + d * (CELAH + 0.2), ey, ez, 0.42, 6), B.Aksen) }
      // dudukan silinder pendorong di sayap belakang
      box(b, ex, ey + 0.2, ez + PANGKAL[1] + 0.05, 0.62, 0.78, 0.7, B.Logam)
    }
    // pelampung sayap
    plate(b, [11.4 * s, 3.8, -1.6], [11.4 * s, 3.8, 0.4], [11.4 * s, 0.1, -1.8], [11.4 * s, 0.1, 0.2], SAMPING, 0.14, 0.14, B.Logam); b.loft([ring(11.4 * s, -0.1, -4.4, 0.08, 0.08, 8), ring(11.4 * s, -0.3, -3.2, 0.5, 0.45, 8), ring(11.4 * s, -0.3, 0.6, 0.52, 0.46, 8), ring(11.4 * s, -0.05, 2.6, 0.1, 0.12, 8)], B.Aksen)
    plate(b, [0.3 * s, 3, 12.4], [0.3 * s, 3, 15.6], [5.4 * s, 3.5, 13.4], [5.4 * s, 3.5, 15.6], ATAS, 0.26, 0.16, B.Badan); plate(b, [5.4 * s, 2.5, 12.9], [5.4 * s, 2.5, 15.6], [5.6 * s, 6.3, 14.3], [5.6 * s, 6.3, 16.2], SAMPING, 0.18, 0.1, B.Badan)
    // tabung suar berderet di lambung belakang: tiga baris empat
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) box(b, (1.86 - i * 0.12) * s, 0.75 + j * 0.42, 4.2 + i * 0.85, 0.3, 0.28, 0.5, j === 1 ? B.Aksen : B.Gelap)
  }
  // kerekan di titik berat: rangka, drum, dan lubang perut tempat kabel turun
  box(b, 0, -2.42, -0.9, 1.7, 0.5, 3.2, B.Logam); b.loft([ring(0, -2.3, -1.7, 0.42, 0.42, 10), ring(0, -2.3, -0.1, 0.42, 0.42, 10)], B.Aksen)
  // kubah antena di punggung, antena bilah, dan kisi pendingin
  b.loft([ring(0, 2.75, -1.4, 0.15, 0.1, 12), ring(0, 2.95, -0.4, 0.85, 0.5, 12), ring(0, 2.95, 1.2, 0.85, 0.5, 12), ring(0, 2.8, 3.2, 0.15, 0.12, 12)], B.Putih); antena(b, 0, 2.8, 4.6, 0.7); antena(b, 0, 2.85, 7.4, 0.5); insang(b, 0, 2.86, 9, 0.8, 1.6, 5)
  // empat gondola, disimpan mendatar dengan baling-baling diam; letak() yang mengayun dan memutarnya
  for (const [i, p] of ENGSEL.entries()) {
    const di = (q: Builder, n: number) => { const m = b.mat.length; tempel(b, q, new THREE.Matrix4().makeTranslation(...p)); tandai(m, n) }, arah = ARAH(i)
    // gondola: badan mesin, mulut udara di dagu, knalpot, gelang, dan kuping silinder
    const g = new Builder(); g.loft([ring(0, 0, -2.15, 0.46, 0.46, 12, 0.85), ring(0, -0.08, -1.5, 0.72, 0.78, 12, 0.75), ring(0, -0.06, 0, 0.78, 0.8, 12, 0.75), ring(0, 0, 0.9, 0.6, 0.6, 12, 0.8), ring(0, 0.04, 1.45, 0.38, 0.38, 12)], B.Putih); g.loft([ring(0, -0.08, -1.42, 0.76, 0.82, 12, 0.75), ring(0, -0.08, -1.2, 0.775, 0.83, 12, 0.75)], B.Aksen); g.loft([ring(0, 0.04, 1.4, 0.32, 0.32, 10), ring(0, 0.05, 1.62, 0.28, 0.28, 10)], B.Gelap)
    g.loft([serong(ring(0, -0.78, -1.75, 0.4, 0.22, 8, 0.6), -0.78, -0.6), ring(0, -0.76, -0.9, 0.42, 0.26, 8, 0.6), ring(0, -0.7, 0.2, 0.2, 0.12, 8)], B.Putih); g.loft([serong(ring(0, -0.78, -1.79, 0.32, 0.15, 8, 0.6), -0.78, -0.6), serong(ring(0, -0.78, -1.6, 0.32, 0.15, 8, 0.6), -0.78, -0.6)], B.Gelap)
    for (const d of [-1, 1]) { join(g, bulat(d * 0.62, 0, 0, 0.46), bulat(d * 0.86, 0, 0, 0.46), B.Logam); plate(g, [d * 0.13, 0.6, -0.55], [d * 0.13, 0.6, 0.15], [d * 0.13, KUPING[0] + 0.14, KUPING[1] - 0.14], [d * 0.13, KUPING[0] + 0.14, KUPING[1] + 0.14], SAMPING, 0.05, 0.05, B.Logam) } di(g, 1)
    // silinder pendorong: tabung di sayap, batang mengilap ke gondola
    const v = new THREE.Vector3(0, KUPING[0] - PANGKAL[0], KUPING[1] - PANGKAL[1]).normalize(), titik = (P: number[], t: number): V => [0, P[0] + v.y * t, P[1] + v.z * t], t1 = new Builder(), t2 = new Builder(); licinkan(t1, tabung([titik(PANGKAL, 0), titik(PANGKAL, 1.2)], 0.17, 8), B.Bingkai); licinkan(t1, tabung([titik(PANGKAL, 1.08), titik(PANGKAL, 1.24)], 0.2, 8), B.Aksen); di(t1, 2); licinkan(t2, tabung([titik(KUPING, 0), titik(KUPING, -1.56)], 0.085, 6), B.Putih); join(t2, bulat(-0.2, KUPING[0], KUPING[1], 0.13, 6), bulat(0.2, KUPING[0], KUPING[1], 0.13, 6), B.Logam); di(t2, 3)
    // hub: leher poros, piringan pengatur sudut, naf, dan kerucut
    const h = new Builder(); h.loft([ring(0, 0, -2.55, 0.38, 0.38, 10), ring(0, 0, -2.12, 0.44, 0.44, 10)], B.Bingkai); h.loft([ring(0, 0, -3.0, 0.36, 0.36, 8), ring(0, 0, -2.55, 0.4, 0.4, 8)], B.Logam); h.loft([ring(0, 0, -3.7, 0.04, 0.04, 8), ring(0, 0, -3.35, 0.24, 0.24, 8), ring(0, 0, -2.97, 0.36, 0.36, 8)], B.Aksen); di(h, 4)
    // bilah: pangkal bulat di naf, puntiran yang melandai ke ujung, dan ujung menyapu
    const w = new Builder(); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.35 + i * 0.4, C = Math.cos(a), D = Math.sin(a), at = (j: number, l: number, z: number): V => [C * j - D * l, D * j + C * l, -2.77 + z * arah], n: V = [0, 0, 1]; plate(w, at(0.3, -0.1, 0), at(0.3, 0.1, 0), at(0.95, -0.12, -0.05), at(0.95, 0.12, 0.05), n, 0.11, 0.09, B.Logam); plate(w, at(0.85, -0.16, -0.12), at(0.85, 0.16, 0.12), at(2.1, -0.34, -0.12), at(2.1, 0.3, 0.12), n, 0.08, 0.06, B.Gelap); plate(w, at(2.1, -0.34, -0.12), at(2.1, 0.3, 0.12), at(3.25, -0.3 - 0.06 * arah, -0.06), at(3.25, 0.26 - 0.06 * arah, 0.06), n, 0.06, 0.045, B.Gelap); plate(w, at(3.25, -0.3 - 0.06 * arah, -0.06), at(3.25, 0.26 - 0.06 * arah, 0.06), at(JARI, -0.2 - 0.26 * arah, -0.03), at(JARI, 0.1 - 0.26 * arah, 0.03), n, 0.045, 0.03, B.Aksen) } di(w, 6)
    // cakram kabur saat berputar kencang, terlihat dari kedua sisi
    const o = new Builder(), tepi = (z: number) => Array.from({ length: 24 }, (_, k): V => [Math.cos(k / 12 * Math.PI) * JARI, Math.sin(k / 12 * Math.PI) * JARI, z]); o.part([tepi(-2.75), tepi(-2.77).reverse()], B.Kaca); di(o, 5)
  }
  kait?.(b, tandai); const G = b.geometry(); G.setAttribute('aSendi', new THREE.Float32BufferAttribute(Float32Array.from({ length: b.mat.length }, (_, i) => sendi[i] ?? 0), 1)); return G
}
export const kacaCamar = () => { const b = new Builder(); b.loft([ring(0, 1.75, -13.5, 0.3, 0.2, 12), ring(0, 2.05, -12.9, 1.05, 0.75, 12), ring(0, 2.3, -11.8, 1.38, 1.05, 12), ring(0, 2.35, -10.2, 1.4, 1.08, 12), ring(0, 2.3, -9.1, 1.22, 0.96, 12)], B.Kaca); return b.geometry() }
/** putih dan kelabu burung camar, garis air biru tua, jendela bundar menyala */
export const CAT_CAMAR = {
  // cakram baling-baling: tiap bilah meninggalkan sapuan kabur bertitik, dengan lingkar amber dari ujungnya
  fungsi: 'uniform float uPutar, uKabur;',
  awal: `if (m > 4.5 && m < 5.5) { bool dalam = ax < 11.3; vec2 q = op.xy - vec2(sign(op.x) * (dalam ? 7.2 : 15.4), dalam ? 4.35 : 3.75); float r = length(q), a = (atan(q.y, q.x) * -(sign(op.x) * (dalam ? 1.0 : -1.0)) + uPutar) / 1.5708, f = fract(a); if (r > ${JARI.toFixed(2)} || r < 0.4 || bayer() > uKabur * (0.62 - 0.5 * f)) discard; o = vec4(r > 3.3 ? ${hot('#ffb85a')} : ${hot('#3a3350')}, 1.0); return; }`,
  badan: `col = ${nada('#f3ece4', 't + 0.2')}; if (N.y > 0.45 && (ax > 2.3 || op.z > -4.0 && op.y > 2.4)) { col = ${nada('#9aa3b8')}; if (ax > 2.3 && ax < 14.0) { vec2 q = vec2(ax * 0.55, (op.z + 4.0) * 0.8); if (abs(length(vec2(fract(q.x + mod(floor(q.y), 2.0) * 0.5) - 0.5, fract(q.y))) - 0.42) < 0.05) col = ${nada('#77819c')}; } }
    if (ax < 2.4 && op.y < -0.55 && op.z < 8.0) col = ${nada('#3b5a7a')}; else if (ax < 2.4 && op.y < -0.3 && op.z < 8.0) col = ${nada('#ffb03a')};
    if (ax > 1.2 && ax < 2.4 && op.y > 0.2 && op.y < 1.5 && op.z > -5.4 && op.z < 3.2) { vec2 q = vec2(mod(op.z + 5.4, 1.75) - 0.87, op.y - 0.85); float r = length(q); if (r < 0.3) col = vec3(1.0, 0.85, 0.54); else if (r < 0.42) col = ${nada('#3b5a7a')}; }
    if (op.z > 12.0 && op.y > 5.2) col = ${nada('#2b2f4d')}; ${PANEL([-13.2, -8.8, -6.2, 3.6, 9.4], 2.4, 0.82)}`,
  aksen: '#ffb03a', kedua: '#d8402c' }
type Angka = Record<'uTegak' | 'uPutar' | 'uKabur', { value: number }>
const e = (n: number) => n.toFixed(4), A0 = Math.atan2(KUPING[1] - PANGKAL[1], KUPING[0] - PANGKAL[0])
/** uTegak 0 = mendatar, 1 = tegak. uPutar = sudut baling-baling (radian). uKabur 0 = bilah terlihat, 1 = cakram kabur */
export const GERAK = (tegak: number) => ({ angka: () => ({ uTegak: { value: tegak }, uPutar: { value: 0 }, uKabur: { value: 0 } }) as Angka, vertex: /* glsl */ `in float aSendi;
  uniform float uTegak, uPutar, uKabur;
  vec3 ayun(vec3 v, float a){ float k = cos(a), s = sin(a); return vec3(v.x, v.y * k - v.z * s, v.y * s + v.z * k); }
  bool dalamnya(){ return abs(position.x) < 11.3; }
  vec3 engsel(){ return dalamnya() ? vec3(sign(position.x) * 7.2, 4.35, -1.9) : vec3(sign(position.x) * 15.4, 3.75, -1.5); }
  vec3 spin(vec3 v){ float a = uPutar * sign(position.x) * (dalamnya() ? 1.0 : -1.0), k = cos(a), s = sin(a); return vec3(v.x * k - v.y * s, v.x * s + v.y * k, v.z); }
  vec3 kuping(){ return ayun(vec3(0.0, ${e(KUPING[0])}, ${e(KUPING[1])}), uTegak * 1.5708); }
  float dorong(){ vec3 q = kuping(); return atan(q.z - ${e(PANGKAL[1])}, q.y - ${e(PANGKAL[0])}) - ${A0 < 0 ? `(${e(A0)})` : e(A0)}; }
  vec3 arah(vec3 v){ if (aSendi < 0.5) return v; if (aSendi > 1.5 && aSendi < 3.5) return ayun(v, dorong()); if (aSendi > 3.5 && aSendi != 5.0) v = spin(v); return ayun(v, uTegak * 1.5708); }
  vec3 letak(vec3 p){ if (aSendi < 0.5) return p; vec3 e = engsel(), q = p - e;
    if (aSendi == 2.0) { vec3 a = vec3(0.0, ${e(PANGKAL[0])}, ${e(PANGKAL[1])}); return e + a + ayun(q - a, dorong()); }
    if (aSendi == 3.0) { vec3 a = vec3(0.0, ${e(KUPING[0])}, ${e(KUPING[1])}); return e + kuping() + ayun(q - a, dorong()); }
    if (aSendi == 6.0 && uKabur > 0.85) return e; // bilahnya sudah tidak terlihat satu per satu
    #ifdef TEPI
    if (aSendi == 5.0) return e;
    #endif
    if (aSendi == 5.0 && uKabur < 0.05) return e;
    if (aSendi > 3.5 && aSendi != 5.0) q = spin(q); return e + ayun(q, uTegak * 1.5708); }` })
export const CAMAR: Rancangan = { geo: camar, kaca: kacaCamar, cat: CAT_CAMAR, lampu: [-7.4, 0.75, 1.9, 2.5], mesin: [], ujung: [18.6, 3.45, 0], gerak: GERAK(0) }
export const CAMAR_ANGKAT: Rancangan = { ...CAMAR, gerak: GERAK(1) }
/** pusat cakram dan arah dorong mesin ke-i, untuk embusan angin di bawahnya */
export function cakram(i: number, tegak: number): { pusat: V; arah: V } { const [x, y, z] = ENGSEL[i], a = tegak * Math.PI / 2, s = Math.sin(a), k = Math.cos(a); return { pusat: [x, y + 2.76 * s, z - 2.76 * k], arah: [0, s, -k] } }
/** penggerak halus untuk hasil rakit(u, CAMAR). Tiap bingkai: tegak 0 sampai 1 (sekitar 4 detik dari ujung ke ujung), daya 0 sampai 1 = putaran baling-baling */
export function gerakCamar(root: THREE.Object3D) {
  const n = root.userData.gerak as Angka; let laju = 0, putaran = 0
  return { angka: n, set(tegak: number, daya = 0) { n.uTegak.value = tegak; putaran = daya; n.uKabur.value = daya; laju = 0 },
    ikuti(tegak: number, daya: number, dt: number) { dt = Math.min(dt, 0.1); laju += ((tegak - n.uTegak.value) * 2.6 - 3.2 * laju) * dt; n.uTegak.value = Math.min(1, Math.max(0, n.uTegak.value + laju * dt)); putaran += (daya - putaran) * Math.min(1, dt * 0.9); n.uPutar.value = (n.uPutar.value + putaran * 16 * dt) % (Math.PI * 2); n.uKabur.value = Math.min(1, Math.max(0, (putaran - 0.25) / 0.5)) } }
}
