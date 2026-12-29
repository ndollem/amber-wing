// Rajawali Damar (4.6): pengebom yang kini mengangkut penduduk. Dua mesin dalamnya diganti inti damar yang bisa menunduk, jadi ia turun tegak di teras batu yang pendek.
import { box, join, plate, ring, type V } from '../../shape'
import { licin, tabung } from '../../laguna/loft'
import { ATAS, B, licinkan, nada, roda, type Kait, type Rancangan } from '../fase3/alat'
import { CAT_RAJAWALI, RAJAWALI, rajawali } from '../fase3/besar'
import { orang } from '../fase3/kapal'
import { GERAK_DAMAR, KELOPAK, angkaDamar, catDamar, inti, lidah, type Inti } from './damar'
import type { Builder } from '../../shape'

/** poros mesin damar (x, y, z), sudut menunduk penuh, tinggi tanah saat roda turun */
export const POROS_DAMAR: V = [8.4, -1.0, -6.0], TANAH = -4.6
const TUNDUK = (84 * Math.PI) / 180, MESIN = 8, SEMBUR = 9, RODA = 10, LANDAS = 11, TURUN_DEPAN = 2.6, TURUN_UTAMA = 2.1
/** engsel landasan: y, z; dan bukaannya */
const ENGSEL_L = [-2.24, 6.6], BUKA_L = (31 * Math.PI) / 180
const INTI = (s: number): Inti => ({ x: POROS_DAMAR[0] * s, y: POROS_DAMAR[1], z: -7.1, L: 4.1, r: 1.52, n: 7, celah: 0.46 })
const bulat = (x: number, y: number, z: number, j: number, n = 12): V[] => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return [x, y + Math.sin(a) * j, z + Math.cos(a) * j] })
/** alpaka: badan berbulu, leher tegak, dan hiasan leher merah */
function alpaka(b: Builder, x: number, y: number, z: number, a: number) {
  const k = Math.cos(a), s = Math.sin(a), at = (p: number, q: number, r: number): V => [x + p * k - r * s, y + q, z + p * s + r * k]
  licinkan(b, licin([[...at(0, 0.95, -0.55), 0.12], [...at(0, 0.98, -0.35), 0.3, 0.32], [...at(0, 0.95, 0.2), 0.32, 0.34], [...at(0, 0.98, 0.52), 0.1]], 8), B.Putih); licinkan(b, tabung([at(0, 1.05, -0.42), at(0, 1.45, -0.58), at(0, 1.72, -0.6)], [0.18, 0.13, 0.12], 7), B.Putih); licinkan(b, licin([[...at(0, 1.78, -0.42), 0.1], [...at(0, 1.8, -0.6), 0.16], [...at(0, 1.74, -0.9), 0.07]], 7), B.Putih); licinkan(b, tabung([at(0, 1.3, -0.52), at(0, 1.38, -0.56)], [0.17, 0.165], 7), B.Aksen)
  for (const p of [-0.16, 0.16]) { for (const r of [-0.35, 0.35]) licinkan(b, tabung([at(p, 0.8, r), at(p, 0, r)], [0.1, 0.06], 5), B.Bingkai); licinkan(b, tabung([at(p * 0.6, 1.85, -0.5), at(p * 0.8, 2.05, -0.48)], [0.05, 0.02], 4), B.Putih) }
}
const kait = (muat: boolean): Kait => (b, tandai) => {
  for (const s of [-1, 1]) {
    const [px, py, pz] = [POROS_DAMAR[0] * s, POROS_DAMAR[1], POROS_DAMAR[2]], I = INTI(s)
    // mesin: rumah merah tua seperti mesin lamanya, lalu inti, kelopak, dan apinya; semuanya berayun di porosnya
    const m = b.mat.length, tunda: [number, number, number][] = []; inti(b, (dari, n) => tunda.push([dari, n, b.mat.length]), I); licinkan(b, licin([[px, py + 0.1, -9.1, 0.08], [px, py + 0.1, -8.6, 0.6, 0.56], [px, py + 0.05, -7.9, 1.14, 1.08], [px, py, -7.1, 1.5, 1.46], [px, py, -6.6, 1.5, 1.48], [px, py, -6.3, 1.32, 1.3]], 16), B.Kedua); licinkan(b, licin([[px, py + 0.02, -7.72, 1.1, 1.08], [px, py + 0.02, -7.7, 1.28, 1.24], [px, py + 0.02, -7.4, 1.42, 1.38], [px, py + 0.02, -7.38, 1.2, 1.16]], 16), B.Aksen)
    join(b, bulat(px - 1.95, py, pz, 0.42), bulat(px + 1.95, py, pz, 0.42), B.Logam); tandai(m, MESIN); for (const [d, n, k] of tunda) tandai(d, n, k); lidah(b, tandai, [px, py, I.z + I.L], 1.05)
    // garpu: dua pelat toska pipih tumbuh dari tepi depan sayap dan memegang poros, dengan gelang amber
    for (const q of [-1, 1]) { const x = px + q * 2.0, sisi = (X: number, k: number): V[] => ([[0.6, 1.5], [-2.2, 1.95], [-4.4, 1.75], [-5.9, 0.75], [-6.75, -0.55], [-6.55, -1.5], [-5.9, -1.72], [-5.3, -1.35], [-4.9, -0.2], [-3.9, 0.75], [-2.2, 1.05], [0.6, 1.3]] as [number, number][]).map(([z, y]): V => [X, py + (y - py) * k + 0, pz + (z - pz) * k]); join(b, sisi(x - 0.16, 1), sisi(x + 0.16, 1), B.Toska); join(b, bulat(x - 0.26, py, pz, 0.6), bulat(x + 0.26, py, pz, 0.6), B.Aksen); join(b, bulat(x + q * 0.24, py, pz, 0.34, 8), bulat(x + q * 0.36, py, pz, 0.34, 8), B.Logam) }
    // semburan kecil di bawah ekor, penyeimbang saat turun tegak
    licinkan(b, licin([[1.25 * s, -0.5, 13.2, 0.06], [1.3 * s, -0.62, 14, 0.42, 0.34], [1.25 * s, -0.55, 15, 0.4, 0.32], [1.15 * s, -0.35, 15.8, 0.05]], 10), B.Toska); b.loft([ring(1.29 * s, -0.8, 14.2, 0.22, 0.2, 8), ring(1.27 * s, -0.76, 14.8, 0.22, 0.2, 8)], B.Sarang); lidah(b, (d, _n) => tandai(d, SEMBUR), [1.28 * s, -0.95, 14.5], 0.34)
    // rumah roda utama, dan dua pasang roda besar
    b.loft([ring(2.35 * s, -1.6, -3.6, 0.12, 0.1, 10), ring(2.5 * s, -1.72, -2.2, 0.72, 0.8, 10, 0.75), ring(2.5 * s, -1.74, 3.4, 0.74, 0.84, 10, 0.75), ring(2.35 * s, -1.5, 5.6, 0.12, 0.12, 10)], B.Badan)
    const r = b.mat.length; for (const z of [-0.9, 1.9]) for (const q of [-0.26, 0.26]) roda(b, 2.5 * s + q, -1.75, z, 0.75, 0.2); box(b, 2.5 * s, -1.85, 0.5, 0.18, 0.22, 3.0, B.Logam); box(b, 2.5 * s, -1.7, 0.5, 0.3, 2.0, 0.34, B.Logam); tandai(r, RODA)
  }
  const d = b.mat.length; for (const q of [-0.24, 0.24]) roda(b, q, -1.4, -9.4, 0.6, 0.17); box(b, 0, -1.35, -9.4, 0.24, 1.9, 0.26, B.Logam); tandai(d, RODA)
  // bekas ruang bom ditutup rata, menjadi lantai kabin
  b.loft([ring(0, -1.9, -6.2, 0.9, 0.28, 10, 0.6), ring(0, -1.98, -5, 1.4, 0.42, 10, 0.6), ring(0, -1.98, 5.4, 1.4, 0.42, 10, 0.6), ring(0, -1.95, 6.5, 1.35, 0.32, 10, 0.6)], B.Logam)
  // lubang muat yang terang, dan landasan berengsel di bawah ekor
  const [ey, ez] = ENGSEL_L, naik = (z: number) => ey + (z - ez) * 0.172, K: V[] = [[-1.45, naik(6.7) + 0.06, 6.7], [1.45, naik(6.7) + 0.06, 6.7], [1.3, naik(12.9) + 0.06, 12.9], [-1.3, naik(12.9) + 0.06, 12.9]]; b.part([K, [...K].reverse()], B.Gelap)
  for (const x of [-1.0, 1.0]) for (let i = 0; i < 4; i++) box(b, x, naik(7.6 + i * 1.4) - 0.02, 7.6 + i * 1.4, 0.16, 0.08, 0.7, B.Lampu)
  const l = b.mat.length; join(b, [[-1.5, naik(6.6) - 0.04, 6.6], [1.5, naik(6.6) - 0.04, 6.6], [1.5, naik(6.6) - 0.2, 6.6], [-1.5, naik(6.6) - 0.2, 6.6]], [[-1.36, naik(13.1) - 0.04, 13.1], [1.36, naik(13.1) - 0.04, 13.1], [1.36, naik(13.1) - 0.12, 13.1], [-1.36, naik(13.1) - 0.12, 13.1]], B.Badan)
  for (let i = 0; i < 9; i++) box(b, 0, naik(7.2 + i * 0.66) - 0.05, 7.2 + i * 0.66, 2.3, 0.07, 0.12, B.Bingkai); for (const x of [-1.3, 1.3]) plate(b, [x, naik(6.8) - 0.03, 6.8], [x, naik(6.8) + 0.02, 6.8], [x * 0.93, naik(13) - 0.03, 13], [x * 0.93, naik(13) + 0.02, 13], [1, 0, 0], 0.07, 0.07, B.Aksen); tandai(l, LANDAS)
  if (!muat) return
  // penduduk lembah: antre, naik, dan membawa apa yang sempat dibawa
  const miring = (z: number) => TANAH + Math.max(0, 12.6 - z) * 0.4, P: [number, number, number, number, number, [number, number]?, number?][] = [[-0.5, 8.6, 1.5, 0.05, B.Kedua, [0, 0], B.Bingkai], [0.55, 10, 1.1, -0.1, B.Aksen, [0.7, 0]], [-0.1, 11.2, 1.6, 0.1, B.Putih, [0, 0.2], B.Aksen], [0.7, 13.4, 1.55, 0.2, B.Aksen, [0, 0], B.Bingkai], [-0.7, 14, 1.0, 0, B.Kedua], [-1.2, 14.4, 1.58, 0.15, B.Putih], [0.3, 15.4, 1.5, -0.2, B.Kedua, [0.2, 0.2], B.Aksen], [1.4, 16.4, 1.6, 0.1, B.Aksen], [-0.4, 17.2, 1.05, 0.1, B.Aksen, [0, 1]], [-1.4, 17.8, 1.55, 0, B.Kedua, [0, 0], B.Bingkai], [2.7, 11.6, 1.68, 2.6, B.Logam, [1, 0]]]
  for (const [x, z, h, a, baju, u, t] of P) orang(b, x, miring(z), z, h, a, baju, u, t); alpaka(b, 0.6, TANAH, 18.4, 0.15); alpaka(b, -2.4, TANAH, 15.6, -0.3)
  for (const [x, z, n] of [[2.6, 14.6, 0.42], [3.1, 15.3, 0.36], [-3.2, 13.2, 0.42]]) licinkan(b, licin([[x, TANAH, z, n * 0.8], [x, TANAH + n * 0.5, z, n], [x, TANAH + n * 1.4, z, n * 0.75], [x, TANAH + n * 1.8, z, n * 0.2], [x, TANAH + n * 2.05, z, n * 0.3]], 8), B.Bingkai)
}
const f4 = (n: number) => n.toFixed(4), A = POROS_DAMAR, J = `length(max(abs(vec3(ax, op.yz) - vec3(${A[0]}.0, ${A[1]}.0, -5.2)) - vec3(0.9, 1.2, 1.4), 0.0))`.replace('8.4.0', '8.4').replace('-1.0', '-1.0')
const angka = (a: { uTegak?: number; uRoda?: number; uPintu?: number } = {}) => ({ uTegak: { value: a.uTegak ?? 0 }, uRoda: { value: a.uRoda ?? 0 }, uPintu: { value: a.uPintu ?? 0 }, ...angkaDamar() })
export type AngkaRajawali = ReturnType<typeof angka>
const gerak = (a = {}): Rancangan['gerak'] => ({ angka: () => angka(a), vertex: `in float aSendi; uniform float uTegak, uRoda, uPintu;` + GERAK_DAMAR + `
  vec3 ayun(vec3 v, float a){ float k = cos(a), s = sin(a); return vec3(v.x, v.y * k - v.z * s, v.y * s + v.z * k); }
  vec3 arah(vec3 v){ if (aSendi > ${LANDAS - 0.5}) return ayun(v, uPintu * ${f4(BUKA_L)}); return aSendi > ${KELOPAK - 0.5} && aSendi < ${MESIN + 0.5} ? ayun(v, uTegak * ${f4(TUNDUK)}) : v; }
  vec3 letak(vec3 p){ if (aSendi < 0.5) return p; float q = sign(position.x);
    if (aSendi > ${LANDAS - 0.5}) { vec3 e = vec3(0.0, ${f4(ENGSEL_L[0])}, ${f4(ENGSEL_L[1])}); return e + ayun(p - e, uPintu * ${f4(BUKA_L)}); }
    if (aSendi > ${RODA - 0.5}) { p.y -= uRoda * (p.z < -5.0 ? ${f4(TURUN_DEPAN)} : ${f4(TURUN_UTAMA)}); return p; }
    if (aSendi > ${SEMBUR - 0.5}) {
      #ifndef TEPI
      p += ayun(lidah(normal, 1.0), 1.5708) * smoothstep(0.35, 1.0, uTegak);
      #endif
      return p; }
    vec3 e = vec3(q * ${A[0]}, ${f4(A[1])}, ${f4(A[2])});
    if (aSendi < ${KELOPAK + 0.5}) p = mekar(p, vec3(e.xy, ${f4(INTI(1).z)}), ${f4(INTI(1).L)}, ${INTI(1).r});
    #ifndef TEPI
    else if (aSendi < ${KELOPAK + 1.5}) p += lidah(normal, 1.0);
    #endif
    return e + ayun(p - e, uTegak * ${f4(TUNDUK)}); }` })
const CAT = catDamar({ ...CAT_RAJAWALI, badan: CAT_RAJAWALI.badan + `
    // jendela kabin yang menyala, dan pintu awak
    if (ax < 2.7 && abs(on.x) > 0.55 && op.z > -4.6 && op.z < 8.2) { vec2 q = vec2(mod(op.z + 4.6, 1.42) - 0.71, op.y + 0.12); float r = length(q * vec2(1.0, 0.85)); if (r < 0.32) col = ${nada('#ffd98a', '2.4')}; else if (r < 0.46) col = ${nada('#5f3346')}; }
    if (ax < 2.7 && abs(on.x) > 0.5 && op.z > -9.0 && op.z < -8.1 && op.y > -1.1 && op.y < 0.9 && (op.z < -8.93 || op.z > -8.17 || op.y > 0.83 || op.y < -1.03)) col = ${nada('#5f3346')};` }, { jarak: J, jangkau: 15, sisik: 1.3, sarang: `vec2(atan(op.y - ${f4(A[1])}, ax - ${A[0]}) * 1.5, op.z)`, besar: '0.5' })
export const RAJAWALI_DAMAR: Rancangan = { ...RAJAWALI, geo: () => rajawali(false, kait(false)), cat: CAT, gerak: gerak(), mesin: [[-15.6, -0.7, 3.3, 0.7], [-8.4, -1, -3, 1.05], [8.4, -1, -3, 1.05], [15.6, -0.7, 3.3, 0.7]] }
/** di teras batu: roda turun, landasan terbuka, penduduk naik */
export const RAJAWALI_DAMAR_MUAT: Rancangan = { ...RAJAWALI_DAMAR, geo: () => rajawali(false, kait(true)), gerak: gerak({ uRoda: 1, uPintu: 1 }) }
