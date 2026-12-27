// Walet mendarat di atas air, tanpa kaki: bantalan karet di perutnya menggembung sendiri dan menyatu dengan badan, seperti lambung kendaraan amfibi.
// Bentuk dan cat saat terbang tidak berubah sama sekali. Acuan nyata: Air Cushion Landing System dari Bell (1970-an), bantalan udara berlubang di perut pesawat, dan rok karet kapal bantalan udara.
import * as THREE from 'three'
import { COMMON, FRAG, c, type Uniforms } from '../glsl'
import { RES, soloOutline } from '../jet'
import { USULAN, WALET, M, waletGeometry } from '../pesawat/bentuk'
import { cat } from '../pesawat/cat'
import { Builder, plate, ring } from '../shape'
import { licin, type Ruas } from './loft'

export interface Sikap { /** bantalan 0 = terlipat rata, 1 = penuh */ kembang: number; /** pintu saluran udara */ pintu: number; /** derajat, hidung naik */ angguk: number; /** titik tengah jet di atas air, meter */ tinggi: number; /** km/jam */ laju: number; /** cipratan 0..1 */ ciprat: number }
export const TAHAP: { nama: string; ket: string; s: Sikap }[] = [
  { nama: 'Terbang', ket: 'Bentuknya persis Walet yang sudah kamu setujui. Bantalan karetnya terlipat rata di perut, di bawah panel tipis.', s: { kembang: 0, pintu: 0, angguk: 0, tinggi: 13, laju: 420, ciprat: 0 } },
  { nama: 'Mendekati air', ket: 'Di ketinggian sekitar 8 meter, pengukur ketinggian memicu bantalan. Udara dari mesin mengisinya mulai dari tengah ke hidung dan ekor. Kedua pelampung ikut terbungkus, dan pintu menutup saluran udara.', s: { kembang: 0.55, pintu: 0.6, angguk: 3, tinggi: 6.2, laju: 260, ciprat: 0 } },
  { nama: 'Menyentuh', ket: 'Udara keluar lewat ribuan lubang kecil di dasar bantalan. Walet meluncur di atas lapisan udara tipis, jadi tidak terbanting dan tidak tersangkut ombak.', s: { kembang: 1, pintu: 1, angguk: 5, tinggi: 2.25, laju: 200, ciprat: 1 } },
  { nama: 'Melambat', ket: 'Aliran udara ke lubang dikurangi. Dasar bantalan mulai menggesek air dan mengerem, hidung turun perlahan.', s: { kembang: 1, pintu: 1, angguk: 2, tinggi: 1.85, laju: 70, ciprat: 0.5 } },
  { nama: 'Terapung', ket: 'Lubangnya menutup dan bantalan menjadi lambung perahu. Badan jet duduk rendah dan stabil, sayapnya sekitar satu setengah meter di atas air.', s: { kembang: 1, pintu: 1, angguk: 0, tinggi: 1.65, laju: 0, ciprat: 0 } },
]
const halus = (k: number) => k * k * (3 - 2 * k)
/** sikap di antara dua tahap; t = 0..4 */
export function sikap(t: number): Sikap {
  const i = Math.min(TAHAP.length - 2, Math.max(0, Math.floor(t))), k = Math.min(1, Math.max(0, t - i)), a = TAHAP[i].s, b = TAHAP[i + 1].s, o = {} as Sikap
  for (const n of Object.keys(a) as (keyof Sikap)[]) o[n] = a[n] + (b[n] - a[n]) * (n === 'tinggi' || n === 'laju' ? k : halus(k))
  if (i === 0) o.kembang = 0.55 * halus(Math.max(0, (k - 0.45) / 0.55)) // baru terpicu saat sudah rendah
  if (i === 1) o.ciprat = k > 0.93 ? (k - 0.93) / 0.07 : 0
  return o
}

/** garis tengah tabung kanan: z, x, y, jari-jari. Kedua pelampung Walet (x 1,7) seluruhnya berada di dalamnya */
const GARIS: [number, number, number, number][] = [[-8.1, 0.2, -0.62, 0.05], [-7.8, 0.34, -0.72, 0.24], [-7, 0.62, -0.9, 0.42], [-5.8, 1.0, -1.1, 0.56], [-4.4, 1.32, -1.22, 0.65], [-2.6, 1.46, -1.27, 0.69], [0, 1.48, -1.27, 0.7], [2.6, 1.46, -1.25, 0.69], [4.4, 1.36, -1.16, 0.62], [5.8, 1.14, -0.98, 0.47], [6.7, 0.96, -0.82, 0.28], [7, 0.9, -0.76, 0.05]]
const SEKAT = 1.15
function bantalan() {
  const di = (z: number) => { let i = 0; while (i < GARIS.length - 2 && z > GARIS[i + 1][0]) i++; const a = GARIS[i], b = GARIS[i + 1], k = Math.min(1, Math.max(0, (z - a[0]) / (b[0] - a[0]))); return [1, 2, 3].map(n => a[n] + (b[n] - a[n]) * k) }
  const zs: number[] = []; for (let z = -8.1; z < 7; z += SEKAT / 4) zs.push(z); zs.push(7)
  const pos: number[] = [], nrm: number[] = [], isi = (g: THREE.BufferGeometry) => { const q = g.toNonIndexed(); pos.push(...(q.getAttribute('position').array as Float32Array)); nrm.push(...(q.getAttribute('normal').array as Float32Array)) }
  // tiap ruas sedikit menggelembung di antara dua sekat
  const gembung = (z: number) => { const q = ((z / SEKAT) % 1 + 1) % 1; return 1 - 0.1 * Math.max(0, 1 - Math.min(q, 1 - q) * 6) }
  for (const s of [-1, 1]) isi(licin(zs.map((z): Ruas => { const [x, y, r] = di(z), q = r * gembung(z); return [x * s, y, z, q, q] }), 12))
  // alas di antara kedua tabung: dasar yang rata seperti rakit
  isi(licin(zs.filter(z => z > -7.6 && z < 6.4).map((z): Ruas => { const [x, y, r] = di(z); return [0, y + 0.05, z, x, r * 0.72] }), 12))
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); return g
}
/** pintu yang menutup mulut saluran udara */
const pintu = (s: number) => { const b = new Builder(); b.loft([ring(1.15 * s, -0.2, -2.32, 0.24, 0.42, 8, 0.6), ring(1.15 * s, -0.2, -2.18, 0.33, 0.53, 8, 0.6)], M.Metal); return b.geometry() }
/** kisi isap di punggung saluran udara */
const kisi = (s: number) => { const b = new Builder(); for (let i = 0; i < 4; i++) { const z = -1.5 + i * 0.42; plate(b, [1.02 * s, 0.36, z], [1.02 * s, 0.36, z + 0.24], [1.42 * s, 0.3, z], [1.42 * s, 0.3, z + 0.24], [0, 1, 0], 0.03, 0.03, M.Dark); plate(b, [1 * s, 0.37, z + 0.24], [1 * s, 0.37, z + 0.3], [1.44 * s, 0.31, z + 0.24], [1.44 * s, 0.31, z + 0.3], [0, 1, 0], 0.13, 0.13, M.Body) } return b.geometry() }

/** mengembang dari tengah ke ujung; saat kempis semua titiknya bersembunyi di dalam badan */
const KEMBANG = /* glsl */ `uniform float uKembang; vec3 kembang(vec3 p, out float k){ k = clamp(uKembang * 1.7 - abs(p.z + 0.4) / 7.6 * 0.7, 0.0, 1.0); k = k * k * (3.0 - 2.0 * k); float goyang = sin(uTime * 23.0 + p.z * 1.7) * 0.035 * k * (1.0 - k) * 4.0; return mix(vec3(p.x * 0.4, -0.25 + (p.y + 1.2) * 0.12, p.z * 0.86), p, k + goyang); }`

/** Walet yang bisa mendarat. `atur` memasang semua bagian; letak badan jet digerakkan pemanggilnya */
export function waletAir(u: Uniforms & Record<string, THREE.IUniform>, warna: string = WALET.bayu) {
  const root = new THREE.Group(), kulit = cat(u, USULAN.walet, warna), tepi = soloOutline(u), geos: THREE.BufferGeometry[] = []
  const pasang = (g: THREE.BufferGeometry, a: THREE.Material = kulit, b: THREE.Material = tepi) => { geos.push(g); const o = new THREE.Group(); o.add(new THREE.Mesh(g, a), new THREE.Mesh(g, b)); for (const m of o.children) m.frustumCulled = false; root.add(o); return o }
  pasang(waletGeometry())
  const v = { ...u, uKembang: { value: 0 } }
  const karet = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: v,
    vertexShader: COMMON + KEMBANG + /* glsl */ `out vec3 op, n; void main(){ float k; op = position; n = mat3(modelMatrix) * normal; vec3 p = kembang(position, k); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
    fragmentShader: COMMON + FRAG + /* glsl */ `in vec3 op, n; out vec4 o; void main(){
      float t = (dot(normalize(n), L) * 0.6 + 0.4 + 0.2 * normalize(n).y) * 3.0 - 0.1, q = fract(op.z / ${SEKAT.toFixed(2)} + 0.001), ax = abs(op.x);
      // warna perut Walet, sabuk gelap di garis air, dan satu pita berwarna pilot
      vec3 k = ramp(${c('#5c5670')}, ${c('#8d879c')}, ${c('#c2bac6')}, ${c('#efe6dc')}, t + 0.25);
      if (op.y < -1.36) k = ramp(${c('#1d2145')}, ${c('#2c3565')}, ${c('#43528a')}, ${c('#6d80b4')}, t + 0.5); else if (op.y < -1.24) k = ramp(${c(warna)} * 0.5, ${c(warna)} * 0.75, ${c(warna)}, ${c(warna)}, t + 0.4);
      if (min(q, 1.0 - q) < 0.045 && op.z > -7.6) k *= 0.62; // sekat
      o = vec4(k, 1.0); }` })
  const garis = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...v, uRes: { value: RES } }, side: THREE.BackSide,
    vertexShader: COMMON + KEMBANG + /* glsl */ `uniform vec2 uRes; void main(){ float k; vec3 p = kembang(position, k); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); vec2 d = (projectionMatrix * vec4(mat3(modelViewMatrix) * normal, 0.0)).xy * uRes; gl_Position.xy += d / max(length(d), 1e-4) * 2.3 * clamp(330.0 / gl_Position.w, 0.0, 1.0) / uRes * gl_Position.w; }`,
    fragmentShader: COMMON + /* glsl */ `out vec4 o; void main(){ o = vec4(${c('#15132a')}, 1.0); }` })
  const perut = pasang(bantalan(), karet, garis), sisi = [-1, 1].map(s => ({ pintu: pasang(pintu(s)), kisi: pasang(kisi(s)) }))
  const atur = (p: Sikap) => { root.rotation.x = (p.angguk * Math.PI) / 180; v.uKembang.value = p.kembang; perut.visible = p.kembang > 0.01; for (const q of sisi) { q.pintu.visible = p.pintu > 0.05; q.pintu.position.y = (1 - p.pintu) * -0.5; q.kisi.visible = p.pintu > 0.5 } }
  atur(TAHAP[0].s)
  return { root, atur, /** jumlah segitiga, dengan garis tepinya */ segitiga: () => geos.reduce((n, g) => n + g.getAttribute('position').count / 3, 0) * 2 }
}
