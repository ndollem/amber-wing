// Dunia misi 3.6: Grand Canyon. Dinding batu bertingkat, sungai di dasarnya, celah Lubang Jarum, celah yang dibuka Mateo, cekungan di ujung, dan gurun tempat Lumbung jatuh. Tanpa DOM.
import { CELL, N, fbm, smooth, type Shape } from '../../world'
import { PENOPANG } from '../../pesawat/fase3/lain3'
import { makePath } from '../jalur'

const A = [1250, 11080], ARAH = Math.atan2(6750, 6900) /* dari utara ke timur */, titik: [number, number][] = []
for (let k = 0; k <= 34; k++) { const d = k * 300, g = 250 * Math.sin((d / 2900) * Math.PI * 2) * smooth(0, 700, d) * (1 - smooth(8200, 9000, d)); titik.push([A[0] + Math.sin(ARAH) * d + Math.cos(ARAH) * g, A[1] - Math.cos(ARAH) * d + Math.sin(ARAH) * g]) }
export const { path, step: STEP, at, locate } = makePath(titik)
/** celah yang hanya muat kalau miring: dua sirip batu dari dinding ke dinding. Lebarnya menurut tingkat */
export const JARUM = { s: 3300, long: 22 }, PINTU = { s: 8480, long: 22 }
/** mulai dikejar; naik ke Lumbung; di atas ketinggian ini jet terlihat atau ditembaki dari bibir ngarai */
export const KEJAR = 3780, BIBIR = 9180, BATAS = 140
/** pusat Lumbung melayang, dan arah hidung jet saat naik */
const b = at(BIBIR + 150)
export const LUMBUNG_DI = { x: b.x, y: 1500, z: b.z, yaw: b.yaw }
/** jatuhnya sesudah penopang ketiga patah: jarak dari tempat melayang sampai menyentuh gurun, lalu sampai berhenti terseret */
export const SENTUH = 1350, SERET = 2050
export const maju = (s: number, r = 0) => ({ x: b.x - Math.sin(b.yaw) * s + Math.cos(b.yaw) * r, z: b.z - Math.cos(b.yaw) * s - Math.sin(b.yaw) * r })
/** tempat bangkainya berhenti, di gurun sesudah ngarai */
export const GURUN = { ...maju(SENTUH + SERET), y: 330 }
/** letak bola lampu tiap penopang terhadap pusat: u = ke kanan layar saat naik */
/** Lumbung digambar lebih besar daripada rancangannya, supaya perutnya menutupi langit dari bawah */ export const SKALA = 1.45
export const TITIK = PENOPANG
/** titik ulang: awal, dikejar, di tengah kejaran, naik */
export const FROM = [650, KEJAR + 60, 6420, BIBIR + 10]

/** setengah lebar dasar ngarai di titik s */
export const half = (s: number) => 84 + 9 * Math.sin(s / 260) + 6 * Math.sin(s / 97) - 14 * smooth(KEJAR, KEJAR + 600, s)
/** sungai mengalir berkelok di dasar */
export const sungai = (s: number) => 24 * Math.sin(s / 150) + 13 * Math.sin(s / 61)
export const ngarai: Shape = H => {
  const D = new Float32Array(N * N).fill(1e9), S = new Float32Array(N * N), L = new Float32Array(N * N), rc = Math.ceil(640 / CELL)
  for (let p = 0; p < path.length; p++) { const q = path[p], ci = Math.round(q.x / CELL), cj = Math.round(q.z / CELL)
    for (let j = Math.max(0, cj - rc); j <= Math.min(N - 1, cj + rc); j++) for (let i = Math.max(0, ci - rc); i <= Math.min(N - 1, ci + rc); i++) { const dx = i * CELL - q.x, dz = j * CELL - q.z, d = Math.hypot(dx, dz), k = j * N + i; if (d < D[k]) { D[k] = d; S[k] = p * STEP; L[k] = Math.cos(q.yaw) * dx - Math.sin(q.yaw) * dz } } }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const k = j * N + i, u = i / N, v = j / N, x = i * CELL, z = j * CELL, rough = fbm(u, v, 64, 3, 610), besar = fbm(u, v, 14, 3, 611), a0 = -Math.sin(b.yaw) * (x - b.x) - Math.cos(b.yaw) * (z - b.z), dekatSeret = Math.hypot(a0 - Math.min(SENTUH + SERET + 300, Math.max(1100, a0)), Math.cos(b.yaw) * (x - b.x) - Math.sin(b.yaw) * (z - b.z)), datar = 1 - smooth(800, 1250, dekatSeret)
    // dataran tinggi: rata, dengan meja batu di sana-sini
    const meja = smooth(0.13, 0.19, fbm(u, v, 9, 3, 612)), top = 330 + 14 * besar + (95 * meja + 45 * smooth(0.27, 0.32, fbm(u, v, 9, 3, 612))) * (1 - datar) + 5 * rough
    let h = top
    if (D[k] < 1e8) {
      const dekat = Math.max(1 - smooth(30, 130, Math.abs(S[k] - JARUM.s)), 1 - smooth(30, 130, Math.abs(S[k] - PINTU.s))), e = D[k] - half(S[k]) + rough * 16 * (1 - dekat), f = e + (besar * 150 + rough * 30) * smooth(20, 90, e)
      const alir = Math.abs(L[k] - sungai(S[k]))
      h = 6 + 3 * rough - 13 * (1 - smooth(15, 34, alir)) + 104 * smooth(0, 24, e) + 9 * smooth(24, 74, e) + 92 * smooth(70, 94, f) + 8 * smooth(94, 170, f) + (top - 219) * smooth(165, 196, f)
    }
    // cekungan di ujung: dindingnya mundur, langitnya terbuka
    const c = Math.hypot(x - LUMBUNG_DI.x, z - LUMBUNG_DI.z) + besar * 180 + rough * 40, lantai = 8 + 4 * rough; if (c < 1000) h = Math.min(h, lantai + (h - lantai) * (0.36 * smooth(560, 600, c) + 0.3 * smooth(690, 730, c) + 0.34 * smooth(850, 890, c)))
    H[k] = h
  }
}
