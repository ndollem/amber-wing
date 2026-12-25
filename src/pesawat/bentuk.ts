// Bentuk tetap Pipit, Walet, dan pesawat angkut, disetujui pemilik game (docs/pesawat/README.md). Alap ada di jet.ts.
// Hidung menghadap -Z, 1 satuan = 1 meter. Pipit diukur dari manga/desain/pipit.png (775 pixel = 14,4 m).
import type * as THREE from 'three'
import { Builder, box, mix3, plate, ring, tube, type V } from '../shape'

/** 0-4 sama dengan jet.ts */
export enum M { Body, Accent, Amber, Metal, White, Glass, Violet, Frame, Dark, Tyre }
const UP: V = [0, 1, 0]

/** tiga roda Pipit */
function roda(b: Builder) {
  const wheel = (x: number, z: number, r: number, w: number) => { const q = (X: number, k: number) => Array.from({ length: 12 }, (_, i): V => { const a = (i / 12) * Math.PI * 2; return [X, -3.35 + r + Math.sin(a) * r * k, z + Math.cos(a) * r * k] }); b.loft([q(x + w, 0.86), q(x + w * 0.6, 1), q(x - w * 0.6, 1), q(x - w, 0.86)], M.Tyre); b.loft([q(x + w * 1.12, 0.45), q(x - w * 1.12, 0.45)], M.Frame) }
  wheel(0, -4.5, 0.58, 0.24); tube(b, 0, -4.35, -2.75, -1, 0.14, 0.17, M.Frame, 6)
  for (const s of [-1, 1]) { wheel(2.65 * s, 1.4, 0.72, 0.3); tube(b, 2.25 * s, 1.4, -2.6, -0.6, 0.15, 0.2, M.Frame, 6) }
}
export function rodaPipit() { const b = new Builder(); roda(b); return b.geometry() }

function gelembung(b: Builder) {
  b.loft([ring(0, 1.02, -4.25, 0.3, 0.12, 12), ring(0, 1.2, -3.6, 0.82, 0.78, 12), ring(0, 1.38, -2.6, 1.06, 1.24, 12), ring(0, 1.42, -1.6, 1.1, 1.34, 12), ring(0, 1.3, -0.95, 0.94, 0.98, 12)], M.Glass)
  b.loft([ring(0, 1.3, -0.8, 0.94, 1, 12), ring(0, 1.46, -0.1, 1.08, 1.36, 12), ring(0, 1.42, 0.7, 1, 1.2, 12), ring(0, 1.3, 1.4, 0.7, 0.8, 12)], M.Glass)
}
/** gelembung kaca Pipit, terpisah dari badannya karena tembus pandang */
export function kacaPipit() { const b = new Builder(); gelembung(b); return b.geometry() }
function kursi(b: Builder) {
  for (const z of [-1.75, 0.15]) {
    box(b, 0, 1.45, z, 0.86, 0.35, 0.62, M.Dark); box(b, 0, 1.5, z + 0.36, 0.84, 0.72, 0.2, M.Tyre); box(b, 0, 2.18, z + 0.34, 0.5, 0.26, 0.18, M.Tyre) // alas, sandaran, bantalan kepala
    box(b, 0, 1.4, z - 0.86, 0.9, 0.42, 0.22, M.Dark) // panel instrumen
  }
}

/** Pipit menurut gambar yang disetujui: gempal, dua gelembung kaca, hidung ungu, sayap rendah berujung bulat, satu sirip, tanpa sayap ekor datar */
export function pipit(gear: boolean, kaca = true) {
  const b = new Builder(), N = 14
  b.loft([ring(0, -0.32, -7, 0.1, 0.1, N), ring(0, -0.3, -6.8, 0.42, 0.42, N), ring(0, -0.25, -6.4, 0.74, 0.72, N), ring(0, -0.2, -5.95, 0.98, 0.95, N)], M.Violet)
  b.loft([ring(0, -0.2, -5.95, 0.98, 0.95, N), ring(0, -0.1, -4.6, 1.38, 1.28, N), ring(0, 0, -3, 1.62, 1.5, N), ring(0, 0.05, -0.8, 1.75, 1.62, N), ring(0, 0.1, 1.8, 1.7, 1.55, N), ring(0, 0.18, 4.4, 1.38, 1.32, N), ring(0, 0.22, 6.5, 1.08, 1.08, N)], M.Body)
  b.loft([ring(0, 0.22, 6.45, 1, 1, N), ring(0, 0.22, 7.4, 0.86, 0.86, N)], M.Metal)
  // dua gelembung, dipisah dan dibingkai busur logam
  if (kaca) gelembung(b); else kursi(b)
  b.loft([ring(0, 1.3, -0.98, 1.05, 1.1, 12), ring(0, 1.3, -0.76, 1.05, 1.1, 12)], M.Frame)
  b.loft([ring(0, 1.25, -3.46, 0.93, 0.94, 12), ring(0, 1.28, -3.28, 0.99, 1.02, 12)], M.Frame)
  b.loft([ring(0, 1.25, 1.2, 0.84, 0.98, 12), ring(0, 1.1, 2.6, 0.5, 0.7, 12), ring(0, 1.1, 4, 0.12, 0.3, 12)], M.Body)
  for (const s of [-1, 1]) {
    b.loft([ring(1.72 * s, 0.05, -2.05, 0.5, 0.86, 10, 0.8), ring(1.76 * s, 0.05, -1.75, 0.62, 0.96, 10, 0.8), ring(1.7 * s, 0.05, 0.2, 0.6, 0.9, 10, 0.8), ring(1.35 * s, 0.05, 2.8, 0.3, 0.6, 10)], M.Body)
    b.loft([ring(1.76 * s, 0.05, -2.09, 0.34, 0.66, 10, 0.8), ring(1.76 * s, 0.05, -2, 0.34, 0.66, 10, 0.8)], M.Dark)
    const r0: V = [1.2 * s, -0.5, -1.1], r1: V = [1.2 * s, -0.5, 3.1], t0: V = [6.7 * s, -0.62, 0.35], t1: V = [6.7 * s, -0.62, 2.55]
    plate(b, r0, r1, mix3(r0, t0, 0.58), mix3(r1, t1, 0.58), UP, 0.36, 0.27, M.Body); plate(b, mix3(r0, t0, 0.58), mix3(r1, t1, 0.58), mix3(r0, t0, 0.74), mix3(r1, t1, 0.74), UP, 0.27, 0.24, M.Violet)
    plate(b, mix3(r0, t0, 0.74), mix3(r1, t1, 0.74), t0, t1, UP, 0.24, 0.17, M.Body); plate(b, t0, t1, [7.15 * s, -0.64, 0.95], [7.15 * s, -0.64, 2.2], UP, 0.17, 0.08, M.Body)
  }
  const f0: V = [0, 1.2, 3.3], f1: V = [0, 1.1, 6.6], g0: V = [0, 4.35, 5.75], g1: V = [0, 4.35, 7.05]
  plate(b, f0, f1, g0, g1, [1, 0, 0], 0.24, 0.16, M.Body); plate(b, g0, g1, [0, 4.72, 6.2], [0, 4.72, 7.05], [1, 0, 0], 0.16, 0.08, M.Body); plate(b, [0, 1.1, 2], [0, 1.1, 4.2], [0, 1.75, 3.5], [0, 1.75, 4.2], [1, 0, 0], 0.2, 0.12, M.Body)
  if (gear) roda(b)
  return b.geometry()
}

/** Walet: pengintai ramping, hidung panjang, sayap menyapu ke belakang, satu mesin besar, dua pelampung yang bisa dilipat */
export function waletGeometry() {
  const b = new Builder()
  b.loft([ring(0, -0.1, -11.4, 0.04, 0.04), ring(0, -0.06, -9.6, 0.36, 0.32), ring(0, 0, -6.8, 0.72, 0.64), ring(0, 0.1, -3.4, 0.98, 0.86), ring(0, 0.1, 1, 1.12, 0.92), ring(0, 0, 5, 0.95, 0.9), ring(0, 0, 7, 0.84, 0.84)], M.Body)
  b.loft([ring(0, 0.6, -8, 0.08, 0.08), ring(0, 0.8, -7, 0.44, 0.44), ring(0, 0.96, -5.6, 0.52, 0.58), ring(0, 0.92, -4.2, 0.42, 0.44), ring(0, 0.8, -2.8, 0.1, 0.14)], M.Amber)
  b.loft([ring(0, 0, 6.9, 0.86, 0.86), ring(0, 0, 8.4, 0.62, 0.62)], M.Metal)
  for (const s of [-1, 1]) {
    plate(b, [0.9 * s, 0.1, -2.4], [0.9 * s, 0.1, 3.6], [4.4 * s, 0.1, 3], [4.4 * s, 0.1, 5.6], UP, 0.22, 0.1, M.Body); plate(b, [4.4 * s, 0.1, 3], [4.4 * s, 0.1, 5.6], [6.6 * s, 0.35, 5.6], [6.6 * s, 0.35, 6.7], UP, 0.1, 0.05, M.Accent)
    b.loft([ring(1.15 * s, -0.2, -2.2, 0.3, 0.5, 8, 0.6), ring(1.2 * s, -0.2, -0.6, 0.38, 0.56, 8, 0.6), ring(1 * s, -0.1, 3, 0.2, 0.36, 8)], M.Body)
    b.loft([ring(1.7 * s, -1.3, -4.6, 0.05, 0.05, 8), ring(1.7 * s, -1.35, -3.4, 0.34, 0.34, 8), ring(1.7 * s, -1.35, 2.4, 0.38, 0.36, 8), ring(1.7 * s, -1.2, 4.8, 0.08, 0.1, 8)], M.White); plate(b, [1.1 * s, -0.4, -1.6], [1.1 * s, -0.4, 0.8], [1.7 * s, -1.1, -1.4], [1.7 * s, -1.1, 0.6], [1, 0, 0], 0.08, 0.08, M.Metal)
    const f0: V = [0.6 * s, 0.6, 4.2], f1: V = [0.6 * s, 0.6, 7.4], g0: V = [1.9 * s, 3.5, 6.8], g1: V = [1.9 * s, 3.5, 8.3], n: V = [0.95 * s, -0.4, 0]
    plate(b, f0, f1, mix3(f0, g0, 0.7), mix3(f1, g1, 0.7), n, 0.17, 0.13, M.Body); plate(b, mix3(f0, g0, 0.7), mix3(f1, g1, 0.7), g0, g1, n, 0.17, 0.11, M.Accent)
  }
  return b.geometry()
}

/** poros baling-baling: jarak ke samping, tinggi, letak */
export const POROS = { x: [-12.4, -6.4, 6.4, 12.4], y: 3.6, z: -8 }
function baling(b: Builder, x: number, y: number, z: number) {
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4, c = Math.cos(a), d = Math.sin(a), at = (r: number, w: number, q: number): V => [x + c * r - d * w, y + d * r + c * w, z + q]; plate(b, at(0.4, -0.2, 0), at(0.4, 0.2, 0.1), at(2.8, -0.24, 0), at(2.8, 0.24, 0.1), [0, 0, 1], 0.05, 0.04, M.Dark) }
}
export function balingGeometry() { const b = new Builder(); baling(b, 0, 0, 0); return b.geometry() }

/** pesawat angkut: sama ukuran dan wataknya dengan yang di misi 2.2, tetapi badannya bulat utuh, ekornya naik untuk pintu muat, dan sayapnya meruncing */
export function angkut(blades: boolean) {
  const b = new Builder(), N = 14
  b.loft([ring(0, -0.7, -14.4, 0.3, 0.3, N), ring(0, -0.6, -14, 1.5, 1.4, N), ring(0, -0.35, -12.8, 2.8, 2.6, N), ring(0, 0, -10.8, 3.6, 3.5, N), ring(0, 0.1, -8, 3.85, 3.85, N), ring(0, 0.1, 5.6, 3.85, 3.85, N), ring(0, 0.8, 10, 3.2, 3.1, N), ring(0, 1.9, 15, 1.9, 1.9, N), ring(0, 2.7, 18.2, 0.5, 0.7, N)], M.Body)
  b.loft([ring(0, 0.1, 3, 3.95, 3.95, N), ring(0, 0.1, 4.5, 3.95, 3.95, N)], M.Accent)
  b.loft([ring(0, 1.5, -13.2, 1.5, 0.3, 10, 0.6), ring(0, 1.95, -12.1, 2.3, 0.95, 10, 0.6), ring(0, 2.3, -10.8, 2.6, 1.1, 10, 0.6)], M.Glass)
  box(b, 0, 3.3, -2.6, 5, 1.1, 7.4, M.Body)
  for (const s of [-1, 1]) {
    plate(b, [2 * s, 4.1, -4.8], [2 * s, 4.1, 0.6], [11 * s, 4.1, -4.6], [11 * s, 4.1, 0], UP, 0.5, 0.4, M.Body); plate(b, [11 * s, 4.1, -4.6], [11 * s, 4.1, 0], [18.8 * s, 4.25, -3.9], [18.8 * s, 4.25, -1.2], UP, 0.4, 0.2, M.Body); plate(b, [18.8 * s, 4.25, -3.9], [18.8 * s, 4.25, -1.2], [20 * s, 4.28, -3.6], [20 * s, 4.28, -1.5], UP, 0.2, 0.12, M.Accent)
    for (const x of [6.4, 12.4]) {
      b.loft([ring(x * s, 3.6, -8.6, 0.12, 0.12, 10), ring(x * s, 3.6, -7.9, 0.5, 0.5, 10)], M.White); b.loft([ring(x * s, 3.6, -7.9, 0.9, 0.95, 10), ring(x * s, 3.6, -5, 1, 1.05, 10), ring(x * s, 3.7, -1.2, 0.3, 0.35, 10)], M.Metal)
      if (blades) baling(b, x * s, POROS.y, POROS.z)
    }
    b.loft([ring(3.7 * s, -2.6, -3.4, 0.4, 0.5, 10), ring(3.9 * s, -2.7, -2, 1, 1.15, 10), ring(3.9 * s, -2.7, 2.6, 1, 1.15, 10), ring(3.7 * s, -2.6, 4.4, 0.3, 0.4, 10)], M.Body)
    plate(b, [0.6 * s, 3, 14.2], [0.6 * s, 3, 18], [7.4 * s, 3.3, 15.8], [7.4 * s, 3.3, 18], UP, 0.3, 0.14, M.Body)
    for (let i = 0; i < 7; i++) box(b, 3.8 * s, 0.6, -7.6 + i * 1.7, 0.16, 0.8, 0.8, M.Amber)
  }
  const f0: V = [0, 2.6, 11.4], f1: V = [0, 2.6, 18], g0: V = [0, 10.2, 15.8], g1: V = [0, 10.2, 18.6]
  plate(b, f0, f1, mix3(f0, g0, 0.78), mix3(f1, g1, 0.78), [1, 0, 0], 0.36, 0.24, M.Body); plate(b, mix3(f0, g0, 0.78), mix3(f1, g1, 0.78), g0, g1, [1, 0, 0], 0.24, 0.16, M.Accent)
  return b.geometry()
}

export type Skin = 'pipit' | 'abu' | 'hias' | 'angkut'
export interface Usulan { skin: Skin; geo: () => THREE.BufferGeometry; /** mulut nozzle x, y, z, radius */ engines: [number, number, number, number][]; /** mesin mati */ cold?: boolean; /** kokpitnya terlihat dari balik kaca */ bening?: boolean; /** ujung sayap kanan, pangkal jejak putih */ tip?: V }
export const USULAN = {
  /** kacanya terpisah (kacaPipit), supaya kedua kursi terlihat */
  pipit: { skin: 'pipit', geo: () => pipit(false, false), engines: [[0, 0.22, 7.4, 0.7]], bening: true, tip: [7.1, -0.64, 1.6] },
  pipitParkir: { skin: 'pipit', geo: () => pipit(true, false), engines: [[0, 0.22, 7.4, 0.7]], cold: true, bening: true },
  /** badan dan kaca menyatu, untuk blueprint dan ukuran */
  pipitUtuh: { skin: 'pipit', geo: () => pipit(false), engines: [] },
  walet: { skin: 'abu', geo: waletGeometry, engines: [[0, 0, 8.4, 0.62]], tip: [6.6, 0.35, 6.2] },
  /** contoh cat berhias, belum dipakai di misi */
  waletHias: { skin: 'hias', geo: waletGeometry, engines: [[0, 0, 8.4, 0.62]] },
  angkut: { skin: 'angkut', geo: () => angkut(true), engines: [] },
  /** untuk misi: baling-balingnya terpisah supaya bisa berputar */
  angkutBadan: { skin: 'angkut', geo: () => angkut(false), engines: [] },
} satisfies Record<string, Usulan>
/** Warna ujung ekor Alap: satu-satunya pembeda antarpilot, dipakai semua misi, label nama, Hanggar, dan lembar acuan. Ganti di sini saja */
export const EKOR = { bayu: '#f58220', raka: '#e0341f', gilang: '#f2c230', togar: '#3f93c9' }
/** warna sayap luar dan ujung sirip Walet */
export const WALET = { bayu: '#ffb03a', raka: '#e0341f' }
