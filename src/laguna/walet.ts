// Walet mendarat di atas air. Bentuk dan catnya tidak berubah: yang ditambahkan hanya bagian yang bergerak.
// Urutannya meniru yang sudah pernah terbang: ski air (Convair Sea Dart), pintu saluran udara dan lubang isap atas (MiG-29), kantong apung bergas (helikopter laut), kemudi air (pesawat apung).
import * as THREE from 'three'
import { soloOutline } from '../jet'
import { USULAN, WALET, M, waletGeometry } from '../pesawat/bentuk'
import { cat } from '../pesawat/cat'
import { Builder, box, plate, ring, type V } from '../shape'
import type { Uniforms } from '../glsl'

/** kaki: silinder teleskopik di dalam pilon yang sudah ada, arahnya serong keluar */
export const KAKI = { arah: new THREE.Vector3(0.6, -0.76, 0).normalize(), panjang: 1.75 }
export const SKI = { turun: 0.95, panjang: 6 }
export interface Sikap { /** 0..1 */ kaki: number; ski: number; kantong: number; pintu: number; /** derajat, hidung naik */ angguk: number; /** titik tengah jet di atas air, meter */ tinggi: number; /** km/jam */ laju: number; /** cipratan 0..1 */ ciprat: number }
export const TAHAP: { nama: string; ket: string; s: Sikap }[] = [
  { nama: 'Terbang', ket: 'Semua terlipat. Kaki, ski, dan kantong tersimpan di dalam pilon dan pelampung, jadi bentuknya tetap Walet yang sudah disetujui.', s: { kaki: 0, ski: 0, kantong: 0, pintu: 0, angguk: 0, tinggi: 13, laju: 420, ciprat: 0 } },
  { nama: 'Pelampung turun', ket: 'Silinder hidrolik di dalam pilon memanjang serong keluar: jarak antar pelampung melebar dan badan jet jauh dari air. Pintu menutup saluran udara, dan mesin mengisap lewat kisi di atasnya.', s: { kaki: 1, ski: 0, kantong: 0, pintu: 1, angguk: 4, tinggi: 8, laju: 270, ciprat: 0 } },
  { nama: 'Sentuhan pertama', ket: 'Ski keluar dari dasar pelampung, daun sampingnya membuka, lalu menyentuh air lebih dulu, hidung naik 7 derajat. Peredam di kedua tiangnya menelan hentakan. Air mengangkat ski seperti pemain ski air.', s: { kaki: 1, ski: 1, kantong: 0, pintu: 1, angguk: 7, tinggi: 4.02, laju: 205, ciprat: 1 } },
  { nama: 'Melambat', ket: 'Di bawah 70 km/jam ski mulai tenggelam dan mengerem. Kantong di kedua sisi pelampung mengembang dengan gas, lalu badan turun ke pelampung.', s: { kaki: 1, ski: 0.75, kantong: 1, pintu: 1, angguk: 2, tinggi: 3, laju: 60, ciprat: 0.45 } },
  { nama: 'Terapung', ket: 'Ski terlipat lagi dan kemudi air di buritan pelampung turun. Badan dan saluran udara berada sekitar dua meter di atas air.', s: { kaki: 1, ski: 0, kantong: 1, pintu: 1, angguk: 0, tinggi: 2.72, laju: 0, ciprat: 0 } },
]
const halus = (k: number) => k * k * (3 - 2 * k)
/** sikap di antara dua tahap; t = 0..4 */
export function sikap(t: number): Sikap {
  const i = Math.min(TAHAP.length - 2, Math.max(0, Math.floor(t))), k = halus(Math.min(1, Math.max(0, t - i))), a = TAHAP[i].s, b = TAHAP[i + 1].s, o = {} as Sikap
  for (const n of Object.keys(a) as (keyof Sikap)[]) o[n] = a[n] + (b[n] - a[n]) * k
  if (i === 1) o.ciprat = k > 0.93 ? (k - 0.93) / 0.07 : 0 // baru memercik setelah menyentuh
  return o
}

// --- bagian-bagiannya, dalam satuan dan letak Walet (hidung -Z)
const pelampung = (s: number) => { const b = new Builder(); b.loft([ring(1.7 * s, -1.3, -4.6, 0.05, 0.05, 8), ring(1.7 * s, -1.35, -3.4, 0.34, 0.34, 8), ring(1.7 * s, -1.35, 2.4, 0.38, 0.36, 8), ring(1.7 * s, -1.2, 4.8, 0.08, 0.1, 8)], M.White); return b.geometry() }
/** tuas luar pendek yang ikut turun, dan dua silinder mengilap */
function silinder(s: number) {
  const b = new Builder(), L = KAKI.panjang, d = KAKI.arah
  for (const z of [-1.15, 0.35]) { const A: V[] = [], B: V[] = [], C: V[] = []
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, u = Math.cos(a), w = Math.sin(a), at = (l: number, r: number): V => [s * (1.68 - d.x * l) + s * -d.y * u * r, -1.1 - d.y * l + d.x * u * r, z + w * r]; A.push(at(0, 0.1)); B.push(at(L, 0.1)); C.push(at(0, 0.17)) }
    b.loft(s > 0 ? [A, B] : [A.reverse(), B.reverse()], M.White); const D = C.map((p): V => [p[0] - s * d.x * 0.3, p[1] - d.y * 0.3, p[2]]); b.loft(s > 0 ? [C, D] : [C.reverse(), D.reverse()], M.Metal) }
  return b.geometry()
}
/** batang tarik: menahan kaki supaya tidak terlipat ke belakang saat ski menggigit air. Pangkalnya di badan, ujungnya di pelampung */
const TARIK = { atas: [1.0, -0.45, 2.7] as V, bawah: [1.66, -1.12, 1.6] as V }
function ski(s: number) {
  const b = new Builder(), y = -1.66, x = 1.7 * s, w = 0.17, H = (z: number, u: number): V[] => [[x - w, y + u, z], [x + w, y + u, z], [x + w, y + u + 0.05, z], [x - w, y + u + 0.05, z]]
  b.loft([H(-3.5, 0.2), H(-3.05, 0.03), H(-2.4, 0), H(2.3, 0)], M.Metal); return b.geometry()
}
const tiang = (s: number) => { const b = new Builder(); for (const z of [-1.9, 1.3]) { box(b, 1.7 * s, -1.62, z, 0.12, SKI.turun, 0.26, M.White); box(b, 1.7 * s, -1.62 + SKI.turun * 0.62, z, 0.18, SKI.turun * 0.38, 0.32, M.Metal) } return b.geometry() }
/** kantong apung bersekat di kiri dan kanan pelampung, digambar mengembang penuh */
function kantong(s: number) {
  const b = new Builder()
  for (const k of [-1, 1]) { const x = (1.7 + 0.52 * k) * s, R: V[][] = []; for (let i = 0; i <= 16; i++) { const t = i / 16, ujung = Math.min(1, Math.min(t, 1 - t) * 6), r = 0.42 * Math.sqrt(ujung) * (i % 4 === 0 ? 0.88 : 1) + 0.02; R.push(ring(x, -1.36, -3.1 + t * 6.2, r, r, 10)) } b.loft(R, M.Violet) }
  return b.geometry()
}
/** pintu yang menutup mulut saluran udara */
const pintu = (s: number) => { const b = new Builder(); b.loft([ring(1.15 * s, -0.2, -2.32, 0.24, 0.42, 8, 0.6), ring(1.15 * s, -0.2, -2.18, 0.33, 0.53, 8, 0.6)], M.Metal); return b.geometry() }
/** kisi isap di punggung saluran udara */
const kisi = (s: number) => { const b = new Builder(); for (let i = 0; i < 4; i++) { const z = -1.5 + i * 0.42; plate(b, [1.02 * s, 0.36, z], [1.02 * s, 0.36, z + 0.24], [1.42 * s, 0.3, z], [1.42 * s, 0.3, z + 0.24], [0, 1, 0], 0.03, 0.03, M.Dark); plate(b, [1 * s, 0.37, z + 0.24], [1 * s, 0.37, z + 0.3], [1.44 * s, 0.31, z + 0.24], [1.44 * s, 0.31, z + 0.3], [0, 1, 0], 0.13, 0.13, M.Body) } return b.geometry() }
const kemudi = (s: number) => { const b = new Builder(); plate(b, [1.7 * s, -1.2, 3.9], [1.7 * s, -1.2, 4.5], [1.7 * s, -2.05, 4.25], [1.7 * s, -2.05, 4.7], [1, 0, 0], 0.06, 0.04, M.Metal); return b.geometry() }
const batang = () => { const b = new Builder(); b.loft([ring(0, 0, 0, 0.075, 0.075, 6), ring(0, 0, 1, 0.075, 0.075, 6)], M.Metal); return b.geometry() }

/** Walet yang bisa mendarat. `atur` memasang semua bagian; badan jet sendiri digerakkan pemanggilnya */
export function waletAir(u: Uniforms & Record<string, THREE.IUniform>, warna: string = WALET.bayu) {
  const root = new THREE.Group(), kulit = cat(u, USULAN.walet, warna), tepi = soloOutline(u), geos: THREE.BufferGeometry[] = []
  const pasang = (ke: THREE.Object3D, g: THREE.BufferGeometry) => { geos.push(g); const o = new THREE.Group(); o.add(new THREE.Mesh(g, kulit), new THREE.Mesh(g, tepi)); for (const m of o.children) m.frustumCulled = false; ke.add(o); return o }
  pasang(root, waletGeometry(false))
  const sisi = [-1, 1].map(s => {
    const kaki = new THREE.Group(); root.add(kaki); pasang(kaki, pelampung(s))
    return { s, kaki, batang: pasang(root, batang()), silinder: pasang(kaki, silinder(s)), ski: pasang(kaki, ski(s)), tiang: pasang(kaki, tiang(s)), kantong: pasang(kaki, kantong(s)), kemudi: pasang(kaki, kemudi(s)), pintu: pasang(root, pintu(s)), kisi: pasang(root, kisi(s)) }
  })
  const a = new THREE.Vector3(), b = new THREE.Vector3()
  const atur = (p: Sikap) => {
    root.rotation.x = (p.angguk * Math.PI) / 180
    for (const q of sisi) {
      const L = KAKI.panjang * p.kaki, lebar = 1 + 0.75 * p.ski; q.kaki.position.set(KAKI.arah.x * L * q.s, KAKI.arah.y * L, 0); q.silinder.visible = q.batang.visible = p.kaki > 0.02
      a.set(TARIK.atas[0] * q.s, TARIK.atas[1], TARIK.atas[2]); b.set(TARIK.bawah[0] * q.s, TARIK.bawah[1], TARIK.bawah[2]).add(q.kaki.position); q.batang.position.copy(a); q.batang.lookAt(q.batang.parent!.localToWorld(b.clone())); q.batang.scale.z = a.distanceTo(b)
      q.ski.position.set(1.7 * q.s * (1 - lebar), -SKI.turun * p.ski, 0); q.ski.scale.x = lebar; q.tiang.position.y = -SKI.turun * p.ski * 0.96 + 0.0; q.ski.visible = q.tiang.visible = p.ski > 0.02
      q.kantong.visible = p.kantong > 0.03; const k = 0.35 + 0.65 * p.kantong; q.kantong.position.set(1.7 * q.s * (1 - k), -1.36 * (1 - k), 0); q.kantong.scale.set(k, k, 0.9 + 0.1 * k)
      q.pintu.visible = p.pintu > 0.05; q.pintu.position.y = (1 - p.pintu) * -0.5; q.kisi.visible = p.pintu > 0.5
      q.kemudi.visible = p.kantong > 0.6 && p.laju < 30
    }
  }
  atur(TAHAP[0].s)
  return { root, atur, /** jumlah segitiga, dengan garis tepinya */ segitiga: () => geos.reduce((n, g) => n + g.getAttribute('position').count / 3, 0) * 2 }
}
