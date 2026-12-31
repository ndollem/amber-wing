// Perender adegan Fase 5 dan 6: benda dari daftar desain (id#tampilan), bentang alam sederhana, dan kamera bebas. Latarnya tembus supaya langit menjadi lapisan sendiri.
// Kalau sebuah desain diganti, cukup ambil salinan branch desain yang baru lalu render ulang: nama bendanya tidak berubah.
import * as THREE from 'three'
import { panggung, senja } from './pesawat/panggung'
import { B, licinkan, nada, rakit, type Rancangan } from './pesawat/fase3/alat'
import { SKUADRON } from './pesawat/fase3/skuadron'
import { MERIDIAN } from './pesawat/fase3/benda31'
import { FASE4 } from './pesawat/fase4/daftar'
import { FASE5 } from './pesawat/fase5/daftar'
import { FASE6 } from './pesawat/fase6/daftar'
import { TEMBOK_JAUH } from './pesawat/fase5/front'
import { PENJAGA_JAUH } from './pesawat/fase5/kapalutama'
import { ES } from './pesawat/fase5/antartika'
import { acak, licin, tabung } from './laguna/loft'
import { Builder, type V } from './shape'
import { hot } from './glsl'
import { RES } from './jet'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { hullMat, seed } from './story/m21/view'
import { sosok, pose } from './laguna/sosok'
void sosok; void pose
const { U } = panggung(), gl = new THREE.WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: true }); gl.setPixelRatio(1); gl.setClearColor(0, 0)
const halus = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const bising = (x: number, z: number) => Math.sin(x * 0.011 + 1.3) * Math.cos(z * 0.013) * 0.5 + Math.sin(x * 0.027 - z * 0.019) * 0.28 + Math.sin(x * 0.061 + z * 0.047 + 2) * 0.14 + Math.sin(x * 0.13 - z * 0.11) * 0.08
/** lembaran tanah dari fungsi tinggi */
function tanah(L: number, n: number, y: (x: number, z: number) => number, buang?: (x: number, z: number) => boolean) { const g = new THREE.PlaneGeometry(L, L, n, n).rotateX(-Math.PI / 2), P = g.getAttribute('position') as THREE.BufferAttribute; for (let i = 0; i < P.count; i++) P.setY(i, y(P.getX(i), P.getZ(i))); g.computeVertexNormals(); const b = new Builder(); licinkan(b, g, B.Badan, buang && (c => buang(c.x, c.z))); return b.geometry() }
const kabut = (dekat: number, jauh: number) => `{ float d = length(wp - uCam), k = smoothstep(${dekat}.0, ${jauh}.0, d); if (k > bayer() * 0.999 + 0.0005 && k > 0.02) discard; }`
const alam = (geo: () => THREE.BufferGeometry, badan: string, awal = '', aksen = '#ffb93c', kedua = '#a8402e'): Rancangan => ({ mesin: [], geo, cat: { aksen, kedua, badan, awal } })
// ---- retakan es: dataran salju, celah selebar kota, dinding es berlapis, cahaya tua di dasarnya
const tepi = (z: number, s: number) => s * (74 + 20 * Math.sin(z * 0.013 + s) + 9 * Math.sin(z * 0.041 + 2 * s) + 4 * Math.sin(z * 0.13))
const RETAKAN = alam(() => { const b = new Builder(), N = 150, Z = 2400, D = 26, z = (i: number) => 220 - (i / N) * Z
  for (const s of [-1, 1]) for (let i = 0; i < N; i++) { const p = (i: number, k: number): V => { const t = k / D, y = -300 * t, m = 18 * Math.sin(k * 1.9 + i * 0.35) * t + 7 * Math.sin(k * 0.8 + i * 0.9); return [tepi(z(i), s) - s * (t * 34 + (k ? m * 0.5 : 0)), y, z(i)] }
    for (let k = 0; k < D; k++) { const q: V[] = [p(i, k), p(i + 1, k), p(i + 1, k + 1), p(i, k + 1)]; b.part([s > 0 ? q : [...q].reverse()], B.Aksen) }
    const e = (i: number, k: number): V => { const x = Math.abs(tepi(z(i), s)) + k ** 2.2 * 7; return [s * x, k ? 1.4 * bising(x * 3, z(i) * 3) * Math.min(1, k / 3) : 0, z(i)] }; for (let k = 0; k < 14; k++) { const q: V[] = [e(i, k), e(i + 1, k), e(i + 1, k + 1), e(i, k + 1)]; b.part([s > 0 ? [...q].reverse() : q], B.Badan) } }
  b.part([[[-120, -296, 220], [120, -296, 220], [120, -296, -2180], [-120, -296, -2180]] as V[]], B.Lampu); return b.geometry() },
  `float riak = sin(op.x * 0.09 + op.z * 0.21 + b.r * 7.0) * 0.5 + b.g; col = ramp(${hot('#b08ea6')}, ${hot('#dcb4a8')}, ${hot('#f6dcb8')}, ${hot('#fff6e0')}, t * 0.75 + riak * 0.42 - 0.1);`,
  `{ float d = length(wp - uCam); if (m < 0.5) { if (d > 700.0 + bayer() * 900.0) discard; } else if (m > 0.5 && m < 1.5) { float dalam_ = clamp(-op.y / 300.0, 0.0, 1.0), lapis = sin(op.y * 0.32 + sin(op.z * 0.02) * 2.0 + b.r * 3.0) * 0.25; col = ${ES('t * 0.7 + lapis + 0.75 - dalam_ * 1.5')}; if (op.y > -5.0 - 4.0 * b.g) col = ${hot('#fff0d4')}; if (dalam_ > 0.55) { float g = (dalam_ - 0.55) * 1.6 + lapis * 0.5; if (g > bayer() * 0.9 + 0.12) col = g > 0.55 ? ${hot('#c9781f')} : ${hot('#7a4a3a')}; } o = vec4(col, 1.0); return; } else { vec4 q = textureLod(uBrush, op.xz / 170.0, 0.0); float r = 1.0 - abs(op.x) / 60.0 + (q.g - 0.5) * 0.9; col = r > 0.75 ? ${hot('#ffd77a')} : r > 0.45 ? ${hot('#e0912f')} : r > 0.15 ? ${hot('#8a4a28')} : ${hot('#2a2438')}; o = vec4(col, 1.0); return; } }`)
const SALJU = alam(() => tanah(2400, 150, (x, z) => 3 * bising(x, z) + 0.6 * Math.sin(x * 0.2 + z * 0.09)), `float riak = sin(op.x * 0.09 + op.z * 0.21 + b.r * 7.0) * 0.5 + b.g; col = ramp(${hot('#b08ea6')}, ${hot('#dcb4a8')}, ${hot('#f6dcb8')}, ${hot('#fff6e0')}, t * 0.75 + riak * 0.42 - 0.1);`, `{ if (length(wp - uCam) > 700.0 + bayer() * 500.0) discard; }`)
// ---- pegunungan: punggung yang tajam, salju di atas
export const punggung = (x: number, z: number) => { const r = 1 - Math.abs(Math.sin(x * 0.0052 + Math.sin(z * 0.004) * 0.9)), q = 1 - Math.abs(Math.sin(z * 0.0061 + x * 0.0021 + 1)); return 210 * r ** 1.7 + 120 * q ** 1.8 * r + 22 * bising(x * 1.7, z * 1.7) }
const gunung = (y: (x: number, z: number) => number, warna: string[], salju: number, L = 3600, n = 190) => alam(() => tanah(L, n, y), `float s = op.y + (b.g - 0.5) * 60.0 + (N.y - 0.7) * 150.0; col = s > ${salju}.0 ? ramp(${hot(warna[4])}, ${hot(warna[5])}, ${hot(warna[6])}, ${hot(warna[7])}, t + (b.r - 0.5) * 0.7) : ramp(${hot(warna[0])}, ${hot(warna[1])}, ${hot(warna[2])}, ${hot(warna[3])}, t + (b.r - 0.5) * 0.9);`, `{ float d = length(wp - uCam); if (d > 1300.0 + bayer() * 700.0) discard; }`)
const CINA = gunung(punggung, ['#3a2438', '#6a3e4a', '#a05c52', '#cc8a68', '#8a7290', '#c0a0a8', '#ecd0bc', '#fff4e0'], 60)
/** jalur tembok, dan bukit yang punggungnya mengikuti jalur itu. Rumus yang sama ada di adegan5.py */
export const jalur = (z: number) => 150 * Math.sin(z * 0.0042) + 60 * Math.sin(z * 0.0117 + 1)
export const bukit = (x: number, z: number) => { const d = Math.abs(x - jalur(z)), p = 150 + 55 * Math.sin(z * 0.0071 + 0.6) + 26 * Math.sin(z * 0.017); return p - 13 - d * 0.72 + d * d * 0.00042 + Math.min(1, d / 60) * (26 * bising(x * 1.9, z * 1.9) + 70 * halus(260, 700, d) * (1 + bising(x, z))) }
const CINA2 = gunung(bukit, ['#3a2438', '#6a3e4a', '#a05c52', '#cc8a68', '#8a7290', '#c0a0a8', '#ecd0bc', '#fff4e0'], 20, 3000, 230)
const SAVANA = alam(() => tanah(3000, 120, (x, z) => 5 * bising(x, z)), `float g = b.g + (b.r - 0.5) * 0.8; col = ramp(${hot('#5e2c34')}, ${hot('#96483a')}, ${hot('#cc7c48')}, ${hot('#f0b468')}, t * 0.6 + g * 1.4 - 0.4);`, `{ if (length(wp - uCam) > 1000.0 + bayer() * 700.0) discard; }`)
const DASARLAUT = alam(() => tanah(700, 90, (x, z) => 2.5 * bising(x * 2, z * 2)), `float g = b.g * 0.5 + b.r * 0.5, riak = sin(op.x * 1.1 + op.z * 0.5 + b.b * 6.0); col = ramp(${hot('#0c2a40')}, ${hot('#17506a')}, ${hot('#2f8290')}, ${hot('#7fc4b4')}, t * 0.6 + (g - 0.5) * 1.1 + (riak > 0.86 ? 0.5 : 0.0) - length(wp - uCam) * 0.006);`, `{ if (length(wp - uCam) > 130.0 + bayer() * 120.0) discard; }`)
const ALPEN = gunung((x, z) => punggung(x, z) * 1.5 - 30, ['#2c3448', '#4c566e', '#7a8496', '#a8aeb8', '#6f8fb8', '#a9c4e0', '#e4eef8', '#ffffff'], 70)
// ---- laut: muka air datar dengan garis kilau; warnanya empat macam
const laut = (w: string[], jauh = 1500) => alam(() => { const b = new Builder(); licinkan(b, new THREE.PlaneGeometry(6000, 6000, 40, 40).rotateX(-Math.PI / 2), B.Badan); return b.geometry() }, `float d = length(wp - uCam), k = clamp(d / 900.0, 0.0, 1.0); vec4 q = textureLod(uBrush, op.xz / vec2(260.0, 90.0) + vec2(uTime * 0.004, uTime * 0.01), 0.0), w = textureLod(uBrush, op.xz / vec2(70.0, 26.0) - vec2(uTime * 0.012, 0.0), 0.0); float g = q.g * 0.55 + w.r * 0.45 + (bayer() - 0.5) * 0.06; col = ramp(${hot(w[0])}, ${hot(w[1])}, ${hot(w[2])}, ${hot(w[3])}, (g - 0.32) * 5.2 + k * 0.9 - 0.3); vec3 R = reflect(-V, vec3(0.0, 1.0, 0.0)); float sil = pow(max(0.0, dot(normalize(vec3(R.x, 0.0, R.z)), normalize(vec3(L.x, 0.0, L.z)))), 160.0); if (sil * (0.2 + 1.1 * g) > 0.42 + 0.5 * fract(sin(floor(op.z * 0.4 + d * 0.02) * 12.9) * 437.5)) col = ${hot(w[4])};`, `{ if (length(wp - uCam) > ${jauh}.0 + bayer() * 900.0) discard; }`)
const LAUT: Record<string, Rancangan> = { lautamber: laut(['#4c2c58', '#7a4460', '#b8685e', '#eaa06a', '#ffe9b0']), lautbiru: laut(['#1c4f86', '#2a74ae', '#4a9ccc', '#8fd0e6', '#ffffff']), lautmalam: laut(['#0c1030', '#16204a', '#243664', '#3e5a88', '#9fd8c8']), lautabu: laut(['#4a4152', '#6c5c66', '#9a8276', '#c8a888', '#f2dcae']) }
// ---- geladak lebar dengan garis
const GELADAK = alam(() => { const b = new Builder(); licinkan(b, new THREE.PlaneGeometry(90, 900, 6, 60).rotateX(-Math.PI / 2), B.Badan); return b.geometry() }, `float g = b.g + b.r * 0.4; col = ramp(${hot('#3a2c44')}, ${hot('#5a4258')}, ${hot('#7c5c66')}, ${hot('#a67e78')}, 1.1 + (g - 0.7) * 1.2 + smoothstep(60.0, 400.0, -op.z) * 0.8); if (abs(op.x) < 0.35 && fract(op.z / 14.0) < 0.6 || abs(abs(op.x) - 26.0) < 0.3) col = ${hot('#f2cf92')}; if (fract(op.z / 9.0) < 0.012 || fract(op.x / 9.0) < 0.012) col = ${hot('#4a3650')};`)
// ---- sungai di atas air terjun
const ABU = alam(() => tanah(3000, 150, (x, z) => 5 * bising(x, z)), `float g = b.g + (b.r - 0.5) * 0.6; col = ramp(${hot('#3c3a42')}, ${hot('#5e5b62')}, ${hot('#8c888c')}, ${hot('#b8b4b4')}, t * 0.6 + g * 1.3 - 0.2);`, `{ if (length(wp - uCam) > 800.0 + bayer() * 700.0) discard; }`)
const R: Record<string, Rancangan> = { ...SKUADRON as Record<string, Rancangan>, meridian: MERIDIAN, retakan: RETAKAN, salju: SALJU, cina: CINA, bukit: CINA2, savana: SAVANA, dasarlaut: DASARLAUT, alpen: ALPEN, geladak: GELADAK, abu: ABU, tembokjauh: TEMBOK_JAUH, penjagajauh: PENJAGA_JAUH, ...LAUT }
for (const isi of [...FASE4, ...FASE5, ...FASE6]) isi.tampilan.forEach((t, k) => { R[`${isi.id}#${k}`] = t.r; if (!k) R[isi.id] = t.r })
// ---- dua desain Fase 5 yang bentuknya dirapikan khusus untuk cutscene (branch desain tidak diubah)
/** air terjun tanpa batu yang menggantung di depan tirai: pulau berpohon merah tetap duduk di bibir tebing, kakinya di belakang air */
const TERJUN_CUTSCENE = (duduk = false) => { const b = new Builder(), r = acak(8), W = 45, T = 108, n = 14, X = (i: number) => -W + (i / n) * W * 2, maju = (x: number, y: number) => 3.2 * Math.sin(x * 0.0698 * 2) + 1.4 * Math.sin(x * 0.0698 * 5) + (T - y) * -0.07
  // batu basal bertingkat di belakang air
  const Y = [T, T - 6, T - 30, T - 62, T - 90, 0]; for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) { const p = (x: number, y: number): V => [x, y, maju(x, y) + 2.2 + (y < T - 1 && y > 0 ? 1.6 * Math.sin(x * 0.9 + y) * (Math.abs(x) < W - 1 ? 1 : 0) : 0)]; b.part([[p(X(i), Y[j]), p(X(i + 1), Y[j]), p(X(i + 1), Y[j + 1]), p(X(i), Y[j + 1])]], B.Bingkai) }
  // sungai di atas, bibir yang membelok, dan tirai air
  const g = new THREE.PlaneGeometry(1, 1, 24, 16), P = g.getAttribute('position') as THREE.BufferAttribute; for (let i = 0; i < P.count; i++) { const u = P.getX(i) + 0.5, t = 0.5 - P.getY(i), x = -W + u * W * 2; if (t < 0.25) { const k = t / 0.25; P.setXYZ(i, x, T + 0.6, 40 - k * (40 - maju(x, T))) } else { const k = (t - 0.25) / 0.75, y = T + 0.6 - (T + 0.6) * k; P.setXYZ(i, x, y, maju(x, y) - 2.4 * Math.sqrt(k)) } } g.computeVertexNormals(); licinkan(b, g, B.Semburan, undefined, g.getAttribute('normal').getZ(P.count - 5) > 0)
  // batu yang memecah tirai, dan pulau kecil di bibirnya dengan pohon merah
  for (const [x, w] of [[-30, 5], [6, 3.6], [33, 6]]) { const Z1 = maju(x, T) + w * 1.2 + 1; licinkan(b, licin([...(duduk ? [[x, T - 1, Z1, w * 1.1], [x, T + 1.4, Z1, w * 1.2]] as [number, number, number, number][] : [[x, T - 11, maju(x, T) + 7, w * 1.5], [x, T - 3, maju(x, T) + 3.4, w * 1.35], [x, T + 1, maju(x, T) + 1.6, w * 1.2]] as [number, number, number, number][]), [x, T + 4.4, duduk ? Z1 : maju(x, T) + 3, w * 0.7], [x, T + 5, duduk ? Z1 : maju(x, T) + 3.5, 0.3]], 8), B.Bingkai); for (let k = 0; k < 3; k++) { const X0 = x + (r() - 0.5) * w * 1.3, Z0 = (duduk ? Z1 - 2 : maju(x, T) + 3) + r() * 3, h = 4 + r() * 3; licinkan(b, tabung([[X0, T + 3, Z0], [X0, T + 3 + h, Z0]], 0.3, 5), B.Gelap); licinkan(b, new THREE.IcosahedronGeometry(2 + r(), 1).scale(1.2, 0.85, 1.2).translate(X0, T + 4 + h, Z0), B.Aksen) } }
  // kabut di kakinya: bertitik tembus
  for (let i = 0; i < 9; i++) licinkan(b, new THREE.IcosahedronGeometry(9 + r() * 6, 1).scale(1.3, 0.8, 1).translate(-W + (i / 8) * W * 2, 4 + r() * 12, -14 - r() * 10), B.Kaca); return b.geometry() }
/** tanah berlumut dan akar di dalam damar, supaya batang pohonnya berdiri di sesuatu */
const TANAH_HUTAN = (benih: number) => { const b = new Builder(), r = acak(benih), N = 22, x = (i: number) => -17 + (i / N) * 34, y = (i: number, k: number) => 3.7 - Math.abs(x(i)) * 0.045 + 0.55 * Math.sin(i * 0.9 + k) + 0.35 * Math.sin(i * 2.1 + k * 2)
  for (let i = 0; i < N; i++) { for (let k = 0; k < 4; k++) { const p = (I: number, K: number): V => [x(I), y(I, K) - (K ? 0 : 0.8), -0.6 + K * 1.75]; b.part([[p(i, k), p(i, k + 1), p(i + 1, k + 1), p(i + 1, k)]], B.Badan) } b.part([[[x(i), y(i, 0) - 0.8, -0.6], [x(i + 1), y(i + 1, 0) - 0.8, -0.6], [x(i + 1), -1, -0.6], [x(i), -1, -0.6]]], B.Bingkai) }
  for (let i = 0; i < 9; i++) { const X = -14 + i * 3.4 + r(), h = 3 + r() * 0.6; licinkan(b, tabung([[X, h + 0.4, 0.2], [X + 0.5, h - 1, -0.7], [X + 0.2 + r(), h - 2.4, -0.8]], [0.34, 0.24, 0.08], 6), B.Bingkai) } return b.geometry() }
const gabung = (a: THREE.BufferGeometry, c: THREE.BufferGeometry) => { const q = mergeGeometries([a, c]); if (!q) throw new Error('geometri tidak bisa digabung'); return q }
R['terjun'] = R['terjun#0'] = { ...R['terjun'], geo: () => TERJUN_CUTSCENE() }; R['terjun-duduk'] = { ...R['terjun'], geo: () => TERJUN_CUTSCENE(true) }
for (const [i, k] of [31, 57, 88].entries()) { const h = R[`hutan-es#${i}`], geo = h.geo; R[`hutan-es#${i}`] = { ...h, geo: () => gabung(geo(), TANAH_HUTAN(k)) } } R['hutan-es'] = R['hutan-es#0']
/** benih: akar yang belum tumbuh dibuang di cat, bukan ditarik ke satu titik, jadi tidak ada segitiga nyasar */
for (const n of ['benih', 'benih#0', 'benih#1', 'benih#2']) { const h = R[n]; if (h?.gerak) R[n] = { ...h, gerak: { ...h.gerak, vertex: h.gerak.vertex.replace('if (aSendi > 0.5 && length(p.xz) > uAkar * 74.0) return vec3(0.0, 1.0, 0.0); return p;', 'return p;') } } }
/** kapal Teratai tanpa bongkahan karang bersudut di lambungnya */
for (const n of ['teratai', 'teratai#0', 'teratai#1', 'teratai#2']) { const h = R[n]; if (!h) continue; const geo = h.geo; R[n] = { ...h, geo: () => { const g = geo(), m = g.getAttribute('aMat'), a = g.index ? Array.from(g.index.array) : Array.from({ length: m.count }, (_, i) => i), q: number[] = []; for (let i = 0; i < a.length; i += 3) if (Math.round(m.getX(a[i])) !== B.Toska) q.push(a[i], a[i + 1], a[i + 2]); g.setIndex(q); return g.toNonIndexed() } } }
type Benda = { n: string; x?: number; y?: number; z?: number; yaw?: number; pitch?: number; roll?: number; s?: number | number[]; a?: Record<string, number>; ulang?: number[][]; /** dirakit sendiri, supaya angkanya boleh berbeda dari salinan lain */ unik?: boolean }
type Foto = { W: number; H: number; mata: number[]; ke: number[]; sudut: number; putar?: number; jauh?: number; dekat?: number; waktu?: number; isi: Benda[] }
/** bentang alam tidak memakai garis tepi: di kejauhan garis itu menumpuk menjadi hitam */
const ALAM = new Set(['retakan', 'salju', 'cina', 'alpen', 'geladak', 'abu', 'bukit', 'dasarlaut', 'savana', ...Object.keys(LAUT)])
const rapikan = (n: string, m: THREE.Object3D) => { if (ALAM.has(n)) m.children.splice(1, 1); if (n === 'kapal-utama#1') ((m.children[0] as THREE.Mesh).material as THREE.Material).side = THREE.DoubleSide; return m }
const SIMPAN = new Map<string, THREE.Object3D>()
/** satu bentuk dirakit sekali; salinan berulang memakai geometri dan cat yang sama */
function ambil(n: string) { if (n === 'penjagakecil') return new THREE.Mesh(seed(), hullMat(U, false)); let m = SIMPAN.get(n); if (!m) { if (!R[n]) throw new Error('tidak ada benda: ' + n); m = rapikan(n, senja(() => rakit(U, R[n]))); SIMPAN.set(n, m) } return m }
;(window as any).daftar = () => Object.keys(R)
;(window as any).tinggi = (n: string, x: number, z: number) => n === 'cina' ? punggung(x, z) : punggung(x, z) * 1.5 - 30
;(window as any).foto = (p: Foto) => {
  gl.setSize(p.W, p.H, false); RES.set(p.W, p.H); const cam = new THREE.PerspectiveCamera(p.sudut, p.W / p.H, p.dekat ?? 1, p.jauh ?? 4000); cam.position.set(p.mata[0], p.mata[1], p.mata[2]); cam.lookAt(p.ke[0], p.ke[1], p.ke[2]); cam.rotateZ((p.putar ?? 0) * Math.PI / 180); cam.updateMatrixWorld(); U.uCam.value.copy(cam.position); U.uTime.value = p.waktu ?? 0.3
  const s = new THREE.Scene(), pakai = new Set<string>()
  for (const j of p.isi) for (const u of j.ulang ?? [[0, 0, 0, 0, 1]]) {
    const asli = j.unik ? senja(() => rakit(U, R[j.n])) : ambil(j.n), m = !j.unik && pakai.has(j.n) ? asli.clone() : asli; pakai.add(j.n); const n = asli.userData.gerak; if (n) { const w = asli.userData.awal ??= Object.fromEntries(Object.entries(n as Record<string, { value: unknown }>).map(([k, v]) => [k, v.value])); for (const k in n) n[k].value = j.a?.[k] ?? w[k] }
    const g = new THREE.Group(); g.add(m); g.position.set((j.x ?? 0) + u[0], (j.y ?? 0) + u[1], (j.z ?? 0) + u[2]); g.rotation.set(j.pitch ?? 0, (j.yaw ?? 0) + (u[3] ?? 0), j.roll ?? 0, 'YXZ'); const q = u[4] ?? 1; Array.isArray(j.s) ? g.scale.set(j.s[0] * q, j.s[1] * q, j.s[2] * q) : g.scale.setScalar((j.s ?? 1) * q); s.add(g) }
  gl.render(s, cam); const u = gl.domElement.toDataURL('image/png'); for (const g of [...s.children]) { while (g.children.length) g.remove(g.children[0]); s.remove(g) } return u }
document.body.dataset.ready = '1'
