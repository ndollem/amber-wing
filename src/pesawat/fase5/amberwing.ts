// Amber Wing (5.3 sampai 6.4): hibrida penuh, putih dan ungu, dengan lima teknologi damar yang bisa dilepas satu per satu di Fase 6.
// Kelima bagiannya punya angka sendiri, 1 = terpasang, 0 = sudah dilepas dan tinggal dudukan gelap: uRadar, uKunci, uPerisai, uMesin, uJantung.
import * as THREE from 'three'
import { hot } from '../../glsl'
import { Builder, join, plate, ring, type V } from '../../shape'
import { licin, tabung, type Ruas } from '../../laguna/loft'
import { ATAS, B, SAMPING, licinkan, nada, roda, type Rancangan } from '../fase3/alat'
import { TEPI, menyatu, type Irisan } from '../fase3/menyatu'
import { PANEL, antena, bilah, insang } from '../fase3/teknologi'
import { GERAK_DAMAR, angkaDamar, catDamar, inti, lidah, type Inti } from '../fase4/damar'

/** sayap camar yang panjang dan menyapu: pangkal menyatu dengan badan, naik di siku, lalu ujungnya turun sedikit */
const SAYAP: Irisan[] = [[0, -5.6, 5.4, 0, 0.62], [0.9, -5.0, 5.4, 0.02, 0.58], [1.7, -3.2, 5.2, 0.06, 0.46], [2.6, -1.5, 5.7, 0.16, 0.34], [3.8, 0.2, 5.1, 0.34, 0.25], [5.2, 2.0, 5.9, 0.5, 0.18], [6.8, 4.2, 6.7, 0.52, 0.12], [8.2, 6.4, 7.8, 0.4, 0.06], [9.0, 8.0, 8.5, 0.26, 0.02]]
const DEPAN: Irisan[] = [[0.7, -7.9, -6.3, 0.12, 0.12], [1.6, -7.0, -5.9, 0.2, 0.08], [2.7, -5.8, -5.3, 0.32, 0.03]]
export const MESIN: Inti = { x: 0, y: 0.06, z: 5.0, L: 4.4, r: 1.28, n: 7, celah: 0.42 }
/** pusat tiap komponen, untuk adegan dicabut dan ditanam */
export const KOMPONEN = { radar: [0, -0.06, -8.9], kunci: [1.62, 0.1, -3.4], perisai: [0, 0.98, -1.2], mesin: [0, 0.06, 7], inti: [0, 0.86, 2.2] } satisfies Record<string, V>
const N = { radar: 1, kunci: 2, perisai: 3, inti: 4, pelampung: 5, mesin: 8, roda: 9 }
function amberWing() {
  const b = new Builder(), sendi: number[] = [], tandai = (dari: number, n: number) => { for (let i = dari; i < b.mat.length; i++) sendi[i] = n }, sisa = (dari: number, n: number) => { for (let i = dari; i < b.mat.length; i++) sendi[i] ??= n }
  // badan jarum yang mengalir sampai rumah mesin
  licinkan(b, licin([[0, -0.1, -13.2, 0.02], [0, -0.1, -12.2, 0.16, 0.14], [0, -0.08, -10.6, 0.38, 0.32], [0, -0.06, -9.2, 0.54, 0.45]], 18), B.Kedua)
  licinkan(b, licin([[0, -0.06, -8.55, 0.6, 0.5], [0, -0.02, -7.0, 0.76, 0.66], [0, 0.04, -4.8, 0.94, 0.86], [0, 0.08, -2.2, 1.06, 0.94], [0, 0.08, 0.8, 1.14, 0.98], [0, 0.06, 3.2, 1.28, 1.12], [0, MESIN.y, 4.9, 1.34, 1.3], [0, MESIN.y, 5.3, 1.16, 1.12]] as Ruas[], 20), B.Badan)
  menyatu(b, SAYAP); for (const s of [-1, 1] as const) menyatu(b, DEPAN, B.Kedua, s)
  // kanopi madu yang panjang, dan punggung yang mengalir di belakangnya
  licinkan(b, licin([[0, 0.38, -7.7, 0.06], [0, 0.52, -7.0, 0.34, 0.3], [0, 0.7, -5.9, 0.52, 0.52], [0, 0.78, -4.8, 0.56, 0.58], [0, 0.76, -3.6, 0.5, 0.5], [0, 0.7, -2.7, 0.4, 0.36]], 16), B.Lampu); licinkan(b, licin([[0, 0.62, -3.3, 0.5, 0.46], [0, 0.66, -1.8, 0.56, 0.44], [0, 0.6, 0.6, 0.7, 0.46], [0, 0.56, 3.2, 0.62, 0.56], [0, 0.5, 5.0, 0.3, 0.5]], 14), B.Badan)
  // dua sirip miring yang meruncing, ujungnya ungu
  for (const s of [-1, 1]) { const f = (t: number): [V, V] => [[(1.35 + 1.25 * t) * s, 0.5 + 2.95 * t, 3.4 + 3.3 * t - 0.35 * Math.sin(t * 3.14)], [(1.35 + 1.25 * t) * s, 0.5 + 2.95 * t, 7.2 + 1.9 * t]], T = [0, 0.4, 0.72, 1]; for (let i = 0; i < 3; i++) { const [a, c] = f(T[i]), [d, e] = f(T[i + 1]); plate(b, a, c, d, e, SAMPING, 0.17 - i * 0.045, 0.125 - i * 0.045, i === 2 ? B.Kedua : B.Putih) }
    // mulut udara di bawah pangkal sayap, tipis dan serong, dengan bibir ungu
    const M = (z: number, k: number, g: number): V[] => { const p: V[] = [[0.72, -0.08, z], [0.8, -0.78 * k - 0.05, z + g], [1.74, -0.6 * k - 0.02, z + g * 0.9], [2.06, 0.02, z + 0.2]]; return s > 0 ? p : p.map(([x, y, q]): V => [-x, y, q]).reverse() }
    b.loft([M(-2.5, 1, 0.7), M(-1.2, 1.08, 0.2), M(1.4, 0.9, 0), M(4.2, 0.3, 0)], B.Badan); const D = (z: number): V[] => M(z, 0.86, 0.7).map(([x, y, q]): V => [x * 0.985 - 0.02 * s, y - 0.02, q]); b.loft([D(-2.55), D(-2.3)], B.Gelap); plate(b, [0.78 * s, -0.84, -1.86], [0.78 * s, -0.86, -1.3], [1.78 * s, -0.64, -1.96], [1.78 * s, -0.66, -1.4], ATAS, 0.05, 0.05, B.Kedua)
    bilah(b, [2.75 * s, 0.17, 5.45], [3.7 * s, 0.32, 5.0], 1, 0.62, B.Kedua); bilah(b, [3.95 * s, 0.35, 4.98], [5.15 * s, 0.49, 5.68], 1, 0.62, B.Kedua); bilah(b, [5.35 * s, 0.5, 5.78], [6.75 * s, 0.51, 6.5], 2, 0.5, B.Putih); bilah(b, [6.95 * s, 0.5, 6.62], [8.1 * s, 0.4, 7.55], 1, 0.4, B.Kedua); insang(b, 1.02 * s, 0.98, 0.7, 0.34, 1.2, 4)
    // ruang misil di bawah perut, tertutup rata
    plate(b, [0.2 * s, -0.9, -2.0], [0.2 * s, -0.98, 2.6], [0.68 * s, -0.8, -2.0], [0.68 * s, -0.88, 2.6], ATAS, 0.05, 0.05, B.Kedua) }
  antena(b, 0, -0.9, -4.6, -0.42)
  // --- 1 radar: gelang amber di pangkal hidung, di antara dua cincin toska
  licinkan(b, licin([[0, -0.07, -9.35, 0.4, 0.33], [0, -0.06, -8.45, 0.46, 0.38]], 14), B.Gelap); let m = b.mat.length
  licinkan(b, licin([[0, -0.07, -9.28, 0.5, 0.42], [0, -0.06, -9.1, 0.6, 0.51], [0, -0.06, -8.7, 0.64, 0.55], [0, -0.06, -8.52, 0.57, 0.48]], 18), B.Sarang); for (const z of [-9.24, -8.58]) b.loft([ring(0, -0.06, z - 0.09, 0.6, 0.51, 18), ring(0, -0.06, z + 0.09, 0.63, 0.54, 18)], B.Toska); tandai(m, N.radar)
  // --- 2 kunci misil: dua mata sipit di pangkal sayap
  for (const s of [-1, 1]) { licinkan(b, licin([[1.36 * s, 0.1, -4.1, 0.1, 0.06], [1.6 * s, 0.1, -3.4, 0.26, 0.16], [1.86 * s, 0.1, -2.6, 0.1, 0.06]], 10), B.Gelap); m = b.mat.length; licinkan(b, licin([[1.3 * s, 0.12, -4.35, 0.03], [1.52 * s, 0.13, -3.75, 0.25, 0.17], [1.7 * s, 0.13, -3.1, 0.25, 0.17], [1.92 * s, 0.12, -2.45, 0.03]], 12), B.Sarang); for (const [y, k] of [[0.3, 1], [-0.06, 0.92]]) licinkan(b, tabung([[1.22 * s, y * 0.7, -4.6], [1.62 * s * k, y, -3.7], [1.88 * s * k, y, -2.9], [2.06 * s, y * 0.7, -2.1]], [0.03, 0.09, 0.09, 0.02], 6), B.Toska); tandai(m, N.kunci) }
  // --- 3 perisai: tiga kelopak bersusun di belakang kanopi, dengan celah amber di bawahnya
  licinkan(b, licin([[0, 0.98, -2.5, 0.2, 0.06], [0, 1.02, -1.2, 0.42, 0.1], [0, 1.0, 0.2, 0.2, 0.06]], 10), B.Gelap); m = b.mat.length
  licinkan(b, licin([[0, 1.0, -2.6, 0.12, 0.06], [0, 1.06, -1.2, 0.42, 0.13], [0, 1.0, 0.3, 0.12, 0.06]], 12), B.Sarang); for (let i = 0; i < 3; i++) { const z = -2.9 + i * 0.95, L = 1.5, w = 0.58 + i * 0.07, q = (t: number, naik: number): V[] => { const l = w * Math.sin(Math.min(1, 0.22 + t * 0.95) * 3.14) + 0.04; return [-1, -0.5, 0.5, 1].map((u): V => [u * l, 1.0 + 0.24 * (1 - u * u) + t * 0.15 + naik, z + t * L]) }; b.loft([0, 0.25, 0.55, 0.85, 1].map(t => [...q(t, 0.05), ...q(t, 0).reverse()].reverse()), B.Toska) } tandai(m, N.perisai)
  // --- 4 inti: jantung lonjong di punggung, dipeluk rusuk toska
  licinkan(b, licin([[0, 0.8, 0.9, 0.3, 0.1], [0, 0.86, 2.2, 0.52, 0.2], [0, 0.8, 3.6, 0.3, 0.1]], 12), B.Gelap); m = b.mat.length
  licinkan(b, licin([[0, 0.78, 0.72, 0.08], [0, 0.88, 1.2, 0.42, 0.28], [0, 0.94, 2.1, 0.6, 0.42], [0, 0.9, 3.1, 0.46, 0.34], [0, 0.8, 3.85, 0.08]], 16), B.Sarang); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const z = 0.95 + i * 0.75, k = [0.8, 1, 0.98, 0.76][i]; licinkan(b, tabung([[0.98 * s * k, 0.62, z - 0.35], [0.74 * s * k, 1.02, z], [0.4 * s * k, 1.32 * (0.9 + 0.1 * k), z + 0.3], [0.08 * s, 1.36 * (0.88 + 0.12 * k), z + 0.55]], [0.06, 0.12, 0.09, 0.02], 6), B.Toska) } tandai(m, N.inti)
  // --- 5 mesin damar di ekor
  b.loft([ring(0, MESIN.y, 5.2, 1.02, 1.0, 14), ring(0, MESIN.y, 6.6, 0.8, 0.78, 14)], B.Gelap); m = b.mat.length; inti(b, tandai, MESIN); sisa(m, N.mesin); lidah(b, tandai, [0, MESIN.y, MESIN.z + MESIN.L], 0.92)
  // pelampung yang menggembung dari perut, dan roda; keduanya masuk ke badan saat terbang
  for (const s of [-1, 1]) { m = b.mat.length; licinkan(b, licin([[1.5 * s, -0.9, -6.2, 0.06], [1.6 * s, -1.05, -5.0, 0.5, 0.42], [1.7 * s, -1.15, -1.5, 0.78, 0.62], [1.7 * s, -1.1, 2.6, 0.72, 0.56], [1.6 * s, -0.9, 5.4, 0.1]], 12), B.Aksen); tandai(m, N.pelampung); m = b.mat.length; join(b, [[1.5 * s - 0.09, -0.7, 1.6], [1.5 * s + 0.09, -0.7, 1.6], [1.5 * s + 0.09, -0.7, 1.85], [1.5 * s - 0.09, -0.7, 1.85]], [[1.8 * s - 0.09, -2.1, 1.7], [1.8 * s + 0.09, -2.1, 1.7], [1.8 * s + 0.09, -2.1, 1.9], [1.8 * s - 0.09, -2.1, 1.9]], B.Logam); roda(b, 1.98 * s, -2.1, 1.8, 0.48, 0.15); tandai(m, N.roda) }
  m = b.mat.length; join(b, [[-0.09, -0.6, -5.6], [0.09, -0.6, -5.6], [0.09, -0.6, -5.35], [-0.09, -0.6, -5.35]], [[-0.09, -2.1, -5.9], [0.09, -2.1, -5.9], [0.09, -2.1, -5.7], [-0.09, -2.1, -5.7]], B.Logam); for (const x of [-0.24, 0.24]) roda(b, x, -2.16, -5.8, 0.36, 0.1); tandai(m, N.roda)
  const g = b.geometry(); g.setAttribute('aSendi', new THREE.Float32BufferAttribute(Float32Array.from({ length: b.mat.length }, (_, i) => sendi[i] ?? 0), 1)); return g
}

/** lukisan Sekar di bawah lampu amber: topi terbalik, topi rajut, sayap elang; 9 x 7 titik masing-masing */
const LUKISAN = [['.........', '..xxxxx..', '.xxxxxxx.', '.xxxxxxx.', 'xxxxxxxx.', '.....xxxx', '.........'], ['....x....', '..xxxxx..', '.x.xxx.x.', '.xxxxxxx.', 'xxxxxxxxx', 'xx.....xx', 'x.......x'], ['xx.....xx', '.xxx.xxx.', '..xxxxx..', '...xxx...', '....x....', '....x....', '.........']]
const BIT = LUKISAN.map(l => l.map(r => [...r].reduce((n, k, i) => n | (k === 'x' ? 1 << i : 0), 0)))
const FUNGSI = `${TEPI(SAYAP)} uniform float uMesin, uJantung;
  const int LUKIS[21] = int[21](${BIT.flat().join(', ')});
  bool lukis(vec2 q){ int k = int(floor(q.x / 12.0)); if (k < 0 || k > 2) return false; ivec2 p = ivec2(floor(vec2(mod(q.x, 12.0), q.y))); return p.x < 9 && p.y >= 0 && p.y < 7 && ((LUKIS[k * 7 + p.y] >> p.x) & 1) == 1; }`
const CAT_AW = catDamar({ aksen: '#ffb03a', kedua: '#5b3f8c', putih: nada('#f2eef2', 't + 0.2'), fungsi: FUNGSI,
  kanopi: `float g = dot(reflect(-V, N), normalize(vec3(-0.3, 0.8, -0.4))); col = ${nada('#e8a23a', 't + 0.2')}; if (g > 0.93) col = ${hot('#fff4d0')};`,
  badan: `col = ${nada('#f2eef2', 't + 0.2')}; if (N.y < -0.35) col = ${nada('#cfc9da', 't + 0.6')}; float lebar = max(0.01, belakang(ax) - depan(ax)), f = (op.z - depan(ax)) / lebar, gigi = abs(fract(ax * 0.9) - 0.5);
    vec3 ungu = ${nada('#5b3f8c', 't + 0.15')}, muda = ${nada('#8d6bbf', 't + 0.15')};
    // ungu di tepi depan sayap, di punggung, dan di ujung; peralihannya garis ungu muda
    if (ax > 1.15) { float d = op.z - depan(ax); if (d < 0.62 + 0.05 * ax) col = ungu; else if (d < 0.78 + 0.05 * ax) col = muda; if (ax > 7.1 + 0.25 * (f - 0.5)) col = ungu; else if (ax > 6.9 + 0.25 * (f - 0.5)) col = muda;
      if (f > 0.2 && f < 0.97) { if (abs(ax - 2.6) < 0.03 || abs(ax - 5.05) < 0.028) col *= 0.82; if (abs(f - 0.82 - gigi * 0.03) < 0.03 / lebar * 1.2) col *= 0.82; } }
    if (ax < 1.2 && on.y > 0.35 && op.z > -3.2) { float tepi = 0.34 + 0.05 * (op.z + 3.2); if (ax < tepi) col = ungu; else if (ax < tepi + 0.08) col = muda; } if (ax < 1.0 && op.z < -7.4 + abs(op.y) * 0.9) col = ungu;
    // urat amber yang mengalir sepanjang sayap: dua batang utama dan cabangnya. Cahayanya berlari ke ujung, tidak berdenyut pelan
    if (ax > 1.5 && ax < 8.6 && abs(on.y) > 0.4) { float w = 0.035 * sin(ax * 2.1 + 1.0) + 0.02 * sin(ax * 5.3), lari = fract(ax * 0.11 - uTime * 0.55), hidup = 0.35 + 0.65 * max(uJantung, 0.0), tebal = (0.05 + 0.03 * step(lari, 0.22)) / lebar; float a = abs(f - 0.36 - w), z = abs(f - 0.62 + w * 1.4), c = abs(fract(ax * 0.62 + (f - 0.36) * 1.6) - 0.5) / 0.62; bool batang = a < tebal || ax > 2.4 && z < tebal * 0.8, cabang = f > 0.36 + w && f < 0.62 - w * 1.4 && c < 0.045 && ax < 7.0;
      if (batang || cabang) col = uJantung < 0.5 ? ${hot('#7a5a48')} : lari < 0.22 ? ${hot('#fff0b8')} : batang ? ${hot('#ffbe42')} : ${hot('#ee9428')}; else if (uJantung > 0.5 && (a < tebal * 2.2 || z < tebal * 2.0 && ax > 2.4) && bayer() < 0.4) col = ${hot('#c9782a')}; }
    // tiga gambar kecil di lambung, di bawah lencana lampu
    if (abs(on.x) > 0.35 && ax < 1.3 && op.y < 0.2) { vec2 q = vec2((op.x > 0.0 ? -1.0 : 1.0) * (op.z + 6.05) + 0.72, -0.1 - op.y) / 0.043; if (lukis(q)) col = int(floor(q.x / 12.0)) == 0 ? ${nada('#d8402c')} : int(floor(q.x / 12.0)) == 1 ? ${nada('#8a5a38')} : ${nada('#c9921e')}; }
    ${PANEL([-7.6, -2.6, 1.2, 4.2], 1.3, 0.84)}` }, { jarak: `length(max(abs(op - vec3(0.0, 0.06, 7.2)) - vec3(0.7, 0.7, 2.0), 0.0)) + (1.0 - uMesin) * 99.0`, jangkau: 6.5, sarang: 'vec2(atan(op.y - (op.z > 4.6 ? 0.06 : 0.5), op.x) * 1.15, op.z)', besar: '0.3', sisik: 0.4, jari: 0.6 })
export type AngkaAW = ReturnType<typeof angka>
const angka = (a: { uRoda?: number } = {}) => ({ ...angkaDamar(), uRadar: { value: 1 }, uKunci: { value: 1 }, uPerisai: { value: 1 }, uMesin: { value: 1 }, uJantung: { value: 1 }, uPelampung: { value: 0 }, uRoda: { value: a.uRoda ?? 0 } })
const v = (p: V) => `vec3(${p.map(x => x.toFixed(2)).join(', ')})`
const gerak = (a = {}): NonNullable<Rancangan['gerak']> => ({ angka: () => angka(a), vertex: `in float aSendi; ${GERAK_DAMAR} uniform float uRadar, uKunci, uPerisai, uMesin, uJantung, uPelampung, uRoda;
  vec3 susut(vec3 p, vec3 e, float k){ return e + (p - e) * k; }
  vec3 arah(vec3 v){ return v; }
  vec3 letak(vec3 p){ float s = sign(p.x); if (aSendi < 0.5) return p;
    if (aSendi < 1.5) return susut(p, ${v(KOMPONEN.radar)}, uRadar); if (aSendi < 2.5) return susut(p, vec3(s * 1.62, 0.1, -3.4), uKunci); if (aSendi < 3.5) return susut(p, ${v([0, 0.9, -1.2])}, uPerisai); if (aSendi < 4.5) return susut(p, ${v([0, 0.7, 2.2])}, uJantung);
    if (aSendi < 5.5) return susut(p, vec3(s * 1.2, -0.2, clamp(p.z, -3.0, 3.0)), uPelampung);
    if (aSendi > 8.5) return vec3(p.x, p.y + (1.0 - uRoda) * 1.7, p.z) * vec3(1.0, 1.0, 1.0) + (uRoda < 0.05 ? vec3(-p.x * 0.6, 0.0, 0.0) : vec3(0.0));
    vec3 e = ${v([MESIN.x, MESIN.y, MESIN.z])}; if (aSendi > 7.5) return susut(p, e + vec3(0.0, 0.0, 0.6), uMesin); if (aSendi < 6.5) return susut(mekar(p, e, ${MESIN.L.toFixed(2)}, ${MESIN.r}), e + vec3(0.0, 0.0, 0.6), uMesin);
    #ifndef TEPI
    p += lidah(normal, 1.0) * uMesin;
    #endif
    return p; }` })
export const AMBER_WING: Rancangan = { geo: amberWing, cat: CAT_AW, lampu: [-6.05, 0.22, 0.62, 1.2], mesin: [[0, MESIN.y, MESIN.z + MESIN.L, 0.92]], ujung: [9.0, 0.26, 8.3], gerak: gerak() }
export const AMBER_WING_PARKIR: Rancangan = { ...AMBER_WING, gerak: gerak({ uRoda: 1 }) }
/** urutan pelepasan di Fase 6 */
export const LEPAS = ['uRadar', 'uKunci', 'uPerisai', 'uMesin', 'uJantung'] as const
