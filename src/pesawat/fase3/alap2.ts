// Alap Mk II (misi 3.3), dengan sayap yang bergerak dan pelat alien yang bisa menyala.
import * as THREE from 'three'
import { hot } from '../../glsl'
import { EKOR } from '../bentuk'
import { Builder, mix3, plate, ring, type V } from '../../shape'
import { tabung } from '../../laguna/loft'
import { B, SAMPING, TOSKA, licinkan, misil, nada, roda, tempel, type Rancangan } from './alat'
import { TEPI, menyatu, mulut, type Irisan } from './menyatu'
import { antena, insang, kelopak, mata } from './teknologi'

// --- Alap Mk II: rancangan ketiga, mengikuti arah yang diminta pemilik game. Moncong tebal yang menyambung ke kokpit, bahu melebar bertahap,
// sayap bilah lurus yang menyapu ke belakang, dan siluet X yang tegas dari depan. Yang menandainya sebagai Alap: dua mesin, dua sirip miring berujung amber, kaca amber.
// Pelat toska adalah kulit bangkai 3.2 (STORY.md bagian 6): dipasang rata sehingga garis luar sayap tetap bersih. Biasanya padam; `nyala` membuatnya menyala toska.
// Sayap dan bidang belakang berengsel di pangkal. Gerakannya dihitung di shader dari satu angka, jadi tidak menambah gambar dan catnya tetap menempel.
const NAIK = Math.tan((25 * Math.PI) / 180), LIPAT = 3.5, tinggiSayap = (x: number) => 0.14 + Math.max(0, x - 2.4) * NAIK
/** engsel di pangkal: x, y; dan jauh putarannya dari pelan ke kencang (radian) */
const SENDI_SAYAP = [2.4, 0.14], SENDI_BELAKANG = [1.4, -0.3], TURUN = (21 * Math.PI) / 180, IKUT = (8 * Math.PI) / 180
/** bahu lalu sayap: tepi depan satu garis lurus dari x 2,4 sampai ujung */
const DENAH: Irisan[] = ([[0, -4.6, 6.6, 0.5], [0.95, -4.3, 6.6, 0.5], [1.45, -3.3, 6.4, 0.46], [1.95, -1.9, 5.7, 0.4], [2.4, -0.45, 4.7, 0.34], [LIPAT, 0.72, 5.35, 0.25], [5.4, 2.74, 6.47, 0.16], [7.2, 4.65, 7.53, 0.09], [7.85, 5.95, 7.9, 0.035]] as [number, number, number, number][]).map(([x, d, k, t]) => [x, d, k, tinggiSayap(x), t])
function alap2(parkir = false) {
  const b = new Builder(), N = 12, irisan = (z: number, w: number, atas: number, bawah: number, pow = 0.82) => ring(0, (atas + bawah) / 2, z, w, (atas - bawah) / 2, N, pow)
  // moncong tebal: sisi atas melengkung landai ke kaca, sisi bawah cembung lalu masuk ke dagu; badan paling tebal di tengah
  b.loft([irisan(-11.1, 0.04, -0.26, -0.34), irisan(-10.7, 0.2, -0.1, -0.52), irisan(-9.9, 0.42, 0.1, -0.74), irisan(-8.9, 0.64, 0.27, -0.92), irisan(-7.8, 0.84, 0.4, -1.02), irisan(-6.4, 1.0, 0.52, -1.04), irisan(-4.4, 1.12, 0.64, -0.98), irisan(-1.2, 1.36, 0.84, -1.06), irisan(2, 1.5, 0.88, -1.02), irisan(5, 1.42, 0.74, -0.82), irisan(7, 1.0, 0.46, -0.46)], B.Badan)
  /** sendi tiap titik: 0 diam, 1 sayap, 2 bidang belakang. Kulit di pangkal sayap ikut meregang, jadi tidak pernah ada celah */
  const sendi: number[] = [], tandai = (dari: number, n: number) => { for (let i = dari; i < b.mat.length; i++) if (n === 2 || Math.abs(b.pos[i * 3]) > SENDI_SAYAP[0] + 0.01) sendi[i] = n }
  let mulai = b.mat.length; menyatu(b, DENAH.filter(i => i[0] <= LIPAT)); tandai(mulai, 1)
  // gelembung kaca panjang dan rendah, puncaknya di tengah, menyatu ke punggung
  b.loft([ring(0, 0.3, -8.5, 0.12, 0.06, 12), ring(0, 0.42, -7.8, 0.4, 0.27, 12), ring(0, 0.52, -6.8, 0.57, 0.52, 12), ring(0, 0.6, -5.6, 0.63, 0.7, 12), ring(0, 0.68, -4.4, 0.6, 0.64, 12), ring(0, 0.76, -3.2, 0.52, 0.46, 12), ring(0, 0.8, -2.6, 0.48, 0.36, 12)], B.Lampu); b.loft([ring(0, 0.76, -2.75, 0.56, 0.46, 12), ring(0, 0.8, -1, 0.62, 0.42, 12), ring(0, 0.74, 2.4, 0.5, 0.36, 12), ring(0, 0.56, 6, 0.18, 0.16, 12)], B.Badan)
  insang(b, 0, 1.2, -0.6, 0.58, 1.6, 5); antena(b, 0, 1.06, 2.4, 0.42); mata(b, 0, -0.98, -8.3, 0.28)
  for (const s of [-1, 1]) {
    // tonjolan sensor bersudut di kiri dan kanan kokpit
    b.loft([ring(0.92 * s, 0.1, -7.5, 0.05, 0.08, 6), ring(1.04 * s, 0.12, -6.7, 0.26, 0.24, 6, 0.6), ring(1.16 * s, 0.14, -5.2, 0.28, 0.26, 6, 0.6), ring(1.18 * s, 0.14, -4.2, 0.08, 0.1, 6)], B.Badan); b.loft([ring(1.05 * s, 0.12, -6.98, 0.12, 0.09, 6, 0.6), ring(1.06 * s, 0.12, -6.8, 0.18, 0.13, 6, 0.6)], B.Gelap)
    // mulut udara besar bersudut di bawah perut
    mulut(b, s, [[-3.9, 0.14, 1.6, -1.86, -0.72], [-2, 0.12, 1.8, -1.94, -0.5], [2, 0.12, 1.86, -1.7, -0.3], [5.2, 0.16, 1.76, -1.14, 0], [7, 0.2, 1.6, -0.78, 0.4]], 1.0); kelopak(b, 0.94 * s, -0.14, 6.9, 0.74, 1.75, 10)
    // sayap kecil serong ke atas di belakang kokpit
    plate(b, [1.0 * s, 0.42, -4.7], [1.22 * s, 0.42, -2.9], [2.7 * s, 1.36, -3.2], [2.74 * s, 1.38, -2.2], [-0.5 * s, 0.85, 0], 0.12, 0.05, B.Badan); plate(b, [2.34 * s, 1.14, -3.57], [2.37 * s, 1.15, -2.37], [2.88 * s, 1.47, -3.02], [2.92 * s, 1.5, -2.1], [-0.5 * s, 0.85, 0], 0.085, 0.04, B.Aksen)
    // sayap luar, bisa dilipat di engsel supaya muat di lift Meridian
    mulai = b.mat.length; const q = new Builder(), y = tinggiSayap(LIPAT); menyatu(q, DENAH.filter(i => i[0] >= LIPAT), B.Badan, s as 1 | -1); { const x = 4.7 * s, Y = tinggiSayap(4.7); plate(q, [x, Y - 0.1, 3], [x, Y - 0.1, 4.6], [x, Y - 0.56, 2.9], [x, Y - 0.56, 4.5], SAMPING, 0.06, 0.06, B.Logam); misil(q, x, Y - 0.72, 2.1, 3) }
    licinkan(b, tabung([[LIPAT * s, y, 1.15], [LIPAT * s, y, 4.9]], 0.15, 6), B.Logam); tempel(b, q, new THREE.Matrix4().makeTranslation(LIPAT * s, y, 0).multiply(new THREE.Matrix4().makeRotationZ((parkir ? 1.16 : 0) * s)).multiply(new THREE.Matrix4().makeTranslation(-LIPAT * s, -y, 0))); tandai(mulai, 1)
    // bidang belakang lebar bersudut, lurus serong ke bawah 25 derajat: kaki huruf X
    mulai = b.mat.length; const t = (x: number): number => -0.3 - (x - 1.4) * NAIK, r0: V = [1.4 * s, -0.3, 3.7], r1: V = [1.4 * s, -0.3, 7.7], t0: V = [5.1 * s, t(5.1), 6.5], t1: V = [5.1 * s, t(5.1), 8.7], up: V = [0.42 * s, 0.91, 0]; plate(b, r0, r1, mix3(r0, t0, 0.86), mix3(r1, t1, 0.86), up, 0.2, 0.09, B.Badan); plate(b, mix3(r0, t0, 0.86), mix3(r1, t1, 0.86), t0, t1, up, 0.09, 0.04, B.Aksen); plate(b, t0, t1, [5.45 * s, t(5.45), 7.4], [5.45 * s, t(5.45), 8.85], up, 0.04, 0.03, B.Aksen); tandai(mulai, 2)
    // dua sirip miring berujung amber, tanda Alap
    const f0: V = [1.35 * s, 0.4, 2.7], f1: V = [1.35 * s, 0.4, 6.9], g0: V = [2.6 * s, 3.9, 6.2], g1: V = [2.6 * s, 3.9, 8.1], n: V = [0.94 * s, -0.33, 0]; plate(b, f0, f1, mix3(f0, g0, 0.76), mix3(f1, g1, 0.76), n, 0.18, 0.12, B.Badan); plate(b, mix3(f0, g0, 0.76), mix3(f1, g1, 0.76), g0, g1, n, 0.12, 0.07, B.Aksen)
    if (parkir) { roda(b, 1.45 * s, -2.75, 2.4, 0.5, 0.18); plate(b, [1.35 * s, -1.4, 2.3], [1.35 * s, -1.4, 2.5], [1.4 * s, -2.75, 2.3], [1.4 * s, -2.75, 2.5], SAMPING, 0.08, 0.08, B.Logam) }
  }
  if (parkir) { roda(b, 0, -2.8, -6, 0.42, 0.14); plate(b, [-0.06, -0.9, -6.1], [-0.06, -0.9, -5.9], [-0.06, -2.8, -6.1], [-0.06, -2.8, -5.9], SAMPING, 0.09, 0.09, B.Logam) }
  const g = b.geometry(); g.setAttribute('aSendi', new THREE.Float32BufferAttribute(Float32Array.from({ length: b.mat.length }, (_, i) => sendi[i] ?? 0), 1)); return g
}
const GELAP2 = (a: string, d: string, e: string, f: string, t = 't') => `ramp(${warna(a)}, ${warna(d)}, ${warna(e)}, ${warna(f)}, ${t})`
/** nyala toska: merambat dari pangkal (s = 0) ke ujung (s = 1), garis sambungannya paling terang, dan denyutnya berjalan ke ujung */
const NYALA = `uniform float uNyala;
  float hidup(float s){ return clamp((uNyala * 1.3 - s) / 0.3, 0.0, 1.0); }
  void nyalakan(inout vec3 col, float s, bool garis){ if (step(bayer(), hidup(s)) < 0.5) return; terang = 1.0; float g = 0.5 + 0.5 * sin(s * 16.0 - uTime * 5.0); col = garis ? ${hot('#ffffff')} : g > 0.45 + bayer() * 0.3 ? ${hot('#d2fff6')} : ${hot('#45f2de')}; }
  void pendar(inout vec3 col, float s, float jarak){ if (jarak < 0.8 && bayer() < hidup(s) * (0.95 - jarak * 1.2)) { col = ${hot('#1fa7a4')}; terang = 1.0; } }`
/** arang hangat dua nada berpola loreng Alap, pita amber lebar, hidung krem. Semua ambernya cat; hanya pelat toska yang bisa menyala */
const CAT_ALAP2 = { aksen: EKOR.bayu, kedua: '#ffb03a', fungsi: TEPI(DENAH) + NYALA, kanopi: `float g = dot(reflect(-V, N), normalize(vec3(-0.3, 0.8, -0.4))); col = ${nada('#e8a23a', 't + 0.2')}; if (g > 0.93) col = ${warna('#fff0c4')}; if (abs(op.z + 7.0) < 0.06 || abs(op.z + 4.3) < 0.05 || op.z < -8.2) col = ${warna('#2b2230')};`,
  badan: `vec4 q = textureLod(uBrush, mat2(0.8, 0.6, -0.6, 0.8) * vec2(op.x + op.y * 0.9, op.z * 0.62) / 44.0 + 0.13, 0.0); bool muda = q.b + (q.g - 0.5) * 0.3 > 0.52;
    col = muda ? ${GELAP2('#1f1a28', '#383039', '#51454b', '#7a625c')} : ${GELAP2('#15121d', '#26202b', '#39313a', '#57474a')}; if (N.y < -0.25) col = ${GELAP2('#241e2a', '#3b323b', '#584a4d', '#846a5e', 't + 0.7')};
    // moncong krem yang berhenti di garis miring tepat di depan kokpit
    { float u = op.z + op.y * 0.8; if (ax < 1.4 && u < -8.25) col = ${nada('#f0dfc0', 't + 0.25')}; else if (ax < 1.4 && u < -7.9) col = ${nada(EKOR.bayu, 't + 0.3')}; }
    // X = jarak di sepanjang sayap; saat terlipat dihitung dari tingginya, supaya catnya ikut terlipat
    bool lipat = ax > 3.1 && ax < 4.1 && abs(on.x) > 0.6 && op.y > 0.95; float X = lipat ? 3.5 + (op.y - 0.64) * 0.906 : ax;
    bool sayap = lipat || ax > 1.9 && op.z < 8.0 && op.y > -0.05 && !(op.z < -1.6 && ax < 3.0) && abs(on.y) > 0.6; float d = op.z - depan(X), k = belakang(X) - op.z;
    if (sayap) {
      // pita amber lebar searah terbang, dengan garis krem tipis di sisinya
      if (X > 5.35 && X < 6.75) col = ${nada('#f58220', 't + 0.2')}; else if (X > 6.75 && X < 6.95 || X > 5.08 && X < 5.18) col = ${nada('#ffc766', 't + 0.3')};
      if (abs(d - 0.42) < 0.035 || abs(X - 3.5) < 0.03) col = mix(col, ${warna('#b98a5e')}, 0.5);
      // kulit alien: sisik rata di sepanjang tepi belakang dan satu bidang di pangkal
      float q = (X - 2.35) / 1.36, i = floor(q), f = fract(q) - 0.5; float lebar = 1.05 - 0.14 * i + 0.22 * (0.25 - f * f) * 4.0; bool kulit = X > 2.35 && X < 7.75 && k < lebar; float a = 0.95 + 0.5 * abs(X - 2.9), z = a + 1.35, sisik = z - d; bool pangkal = X > 2.4 && X < 3.4 && d > a && d < z; if (pangkal) kulit = true;
      bool garis = k < lebar && (abs(f) > 0.475 || lebar - k < 0.06) || pangkal && (abs(sisik - 0.68) < 0.035 || sisik < 0.06 || d - a < 0.06 || abs(X - 2.9) > 0.45); float s = clamp((X - 2.35) / 5.4, 0.0, 1.0);
      if (kulit) { ${TOSKA} if (garis) col = ${warna('#1f3f5c')}; nyalakan(col, s, garis); } else if (X > 2.35 && X < 7.8) pendar(col, s, min(k - lebar, max(max(a - d, d - z), abs(X - 2.9) - 0.5))); }
    // sirip: pita yang sama, dan sepotong kulit alien di pangkal tepi belakangnya
    if (op.y > 1.0 && op.z > 3.0 && ax > 1.3 && ax < 2.7 && abs(on.x) > 0.6) { float u = op.y - (op.z - 5.0) * 0.22, kb = 6.9 + (op.y - 0.4) * 0.343 - op.z; if (u > 1.6 && u < 2.35) col = ${nada('#f58220', 't + 0.25')}; else if (u > 1.42 && u < 1.52) col = ${nada('#ffc766', 't + 0.3')}; else if (u < 1.42) { float tepi = 0.9 + 0.3 * sin(op.y * 2.6) - kb; if (tepi > 0.0) { ${TOSKA} nyalakan(col, (op.y - 0.6) * 0.45, tepi < 0.07); } else pendar(col, (op.y - 0.6) * 0.45, -tepi); } }
    if (op.y < -0.7 && ax > 2.0 && op.z > 4.0 && abs(ax - 3.6) < 0.22 && abs(on.y) > 0.5) col = ${nada('#ffc766', 't + 0.2')};
    // garis tipis di bahu, dan sambungan panel halus yang lebih terang dari badannya
    if (ax < 2.3 && abs(d - 0.5) < 0.05 && op.z > -4.2 && op.z < 0.6 && on.y > 0.4) col = ${nada('#f58220', 't + 0.3')};
    for (int i = 0; i < 5; i++) { float g = abs(fract(atan(op.y, op.x) * 1.9) - 0.5) * 0.4; if (ax < 2.3 && abs(op.z - (float[5](-6.0, -3.2, -0.2, 3.0, 5.4))[i] - g) < 0.035) col = mix(col, ${warna('#b98a5e')}, 0.5); }` }
const DASAR2 = { mesin: [[-0.94, -0.14, 8.4, 0.5], [0.94, -0.14, 8.4, 0.5]] as [number, number, number, number][], ujung: [7.85, tinggiSayap(7.85), 7] as V, lampu: [-3.2, 0.1, 1.05, 1.9] as [number, number, number, number], cat: CAT_ALAP2 }
/** 0 = pelan, sayap naik (bentuk rancangannya); 1 = kencang, sayap turun hampir rata */
const GERAK = { angka: () => ({ uSayap: { value: 0 }, uNyala: { value: 0 } }), vertex: /* glsl */ `in float aSendi; uniform float uSayap;
  float sudut(){ return sign(position.x) * uSayap * (aSendi < 0.5 ? 0.0 : aSendi < 1.5 ? ${(-TURUN).toFixed(4)} : ${IKUT.toFixed(4)}); }
  vec3 arah(vec3 v){ float a = sudut(), k = cos(a), s = sin(a); return vec3(v.x * k - v.y * s, v.x * s + v.y * k, v.z); }
  vec3 letak(vec3 p){ vec3 e = aSendi < 1.5 ? vec3(${SENDI_SAYAP.join(', ')}, 0.0) : vec3(${SENDI_BELAKANG.join(', ')}, 0.0); e.x *= sign(position.x); return e + arah(p - e); }`,
  // garis tepi di belakang sayap ikut menyala, supaya terbaca dari jauh
  tepi: { fungsi: TEPI(DENAH) + 'uniform float uNyala;', isi: `float X = abs(op.x); if (X > 2.6 && op.y > -0.05 && op.y < 3.0 && op.z > 2.0 && op.z < 8.05 && belakang(X) - op.z < 0.3 && uNyala * 1.3 - (X - 2.35) / 5.4 > 0.15) o.rgb = ${hot('#19c9bd')};` } }
export const ALAP2: Rancangan = { geo: () => alap2(), ...DASAR2, gerak: GERAK }
/** di geladak: sayap luar terlipat ke atas, roda turun. Sayapnya tidak digerakkan */
export const ALAP2_PARKIR: Rancangan = { geo: () => alap2(true), ...DASAR2, gerak: GERAK }
/** letak satu titik sayap kanan (ujung sayap, misil) sesudah digerakkan, untuk jejak dan peluncuran */
export function titikSayap([x, y, z]: V, sayap: number): V { const a = -TURUN * sayap, k = Math.cos(a), s = Math.sin(a), [ex, ey] = SENDI_SAYAP; return [ex + (x - ex) * k - (y - ey) * s, ey + (x - ex) * s + (y - ey) * k, z] }
export const MISIL2: V = [4.7, tinggiSayap(4.7) - 0.72, 2.1]
/** penggerak halus untuk hasil rakit(u, ALAP2). Panggil tiap bingkai dengan tujuan 0 sampai 1; nilainya mengejar tanpa menyentak */
export function gerakAlap2(root: THREE.Object3D) {
  const n = root.userData.gerak as { uSayap: { value: number }; uNyala: { value: number } }, laju = [0, 0]
  const kejar = (q: { value: number }, i: number, tujuan: number, w: number, dt: number) => { laju[i] += ((Math.min(1, Math.max(0, tujuan)) - q.value) * w * w - 2 * w * laju[i]) * dt; q.value = Math.min(1, Math.max(0, q.value + laju[i] * dt)) }
  return { angka: n, /** langsung, tanpa gerakan */ set(sayap: number, nyala: number) { n.uSayap.value = sayap; n.uNyala.value = nyala; laju.fill(0) }, ikuti(sayap: number, nyala: number, dt: number) { dt = Math.min(dt, 0.1); kejar(n.uSayap, 0, sayap, 3.2, dt); kejar(n.uNyala, 1, nyala, 4.5, dt) } }
}
function warna(h: string) { const n = parseInt(h.slice(1), 16); return `vec3(${[n >> 16, (n >> 8) & 255, n & 255].map(v => (v / 255).toFixed(3)).join(',')})` }
