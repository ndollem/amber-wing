// Badan yang menyatu dengan sayap: permukaan licin dari penampang searah bentang, dengan tepi belakang bergerigi. Dipakai kedua Walet Fase 3 dan jet Hana.
import * as THREE from 'three'
import { type Builder, plate, ring, type V } from '../../shape'
import { ATAS, B, licinkan } from './alat'

/** satu penampang: jarak dari tengah, tepi depan, tepi belakang, tinggi, setengah tebal */
export type Irisan = [x: number, depan: number, belakang: number, y: number, tebal: number]
const PROFIL: [number, number, number][] = [[0, 0, 0], [0.06, 0.5, -0.34], [0.2, 0.86, -0.6], [0.42, 1, -0.7], [0.66, 0.78, -0.56], [0.86, 0.38, -0.3], [1, 0.03, -0.03]]
export function menyatu(b: Builder, st: Irisan[], mat: number = B.Badan, /** satu sisi saja, untuk sayap yang bisa dilipat */ sisi?: 1 | -1) {
  const n = PROFIL.length, semua = sisi ? (sisi > 0 ? st : [...st].reverse().map(([x, ...r]) => [-x, ...r] as Irisan)) : [...st.slice(1).reverse().map(([x, ...r]) => [-x, ...r] as Irisan), ...st], pos: number[] = [], idx: number[] = []
  for (const [x, d, k, y, t] of semua) for (const muka of [1, 2]) for (const p of PROFIL) pos.push(x, y + p[muka] * t, d + (k - d) * p[0])
  const at = (i: number, muka: number, j: number) => i * n * 2 + muka * n + j; for (let i = 0; i < semua.length - 1; i++) for (let j = 0; j < n - 1; j++) { const a = at(i, 0, j), c = at(i, 0, j + 1), d = at(i + 1, 0, j), e = at(i + 1, 0, j + 1); idx.push(a, c, d, d, c, e); const p = at(i, 1, j), q = at(i, 1, j + 1), r = at(i + 1, 1, j), s = at(i + 1, 1, j + 1); idx.push(p, r, q, r, s, q) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); licinkan(b, g, mat)
}
/** tutup ujung satu penampang; arah = sisi luar tutupnya (+1 ke kanan) */
export function tutup(b: Builder, [x, d, k, y, t]: Irisan, s: number, arah: number, mat: number) { const p = PROFIL.map((q): V => [x * s, y + q[1] * t, d + (k - d) * q[0]]), w = [...p, ...PROFIL.slice(1, -1).reverse().map((q): V => [x * s, y + q[2] * t, d + (k - d) * q[0]])]; b.part([arah > 0 ? w.reverse() : w], mat) }
/** fungsi GLSL depan(x) dan belakang(x) dari penampang yang sama, supaya cat mengikuti tepi sayap persis */
export const TEPI = (st: Irisan[]) => { const f = (nama: string, k: 1 | 2) => `float ${nama}(float x){ ${st.slice(0, -1).map((s, i) => `if (x < ${st[i + 1][0].toFixed(3)}) return mix(${s[k].toFixed(3)}, ${st[i + 1][k].toFixed(3)}, (x - ${s[0].toFixed(3)}) / ${(st[i + 1][0] - s[0]).toFixed(3)});`).join(' ')} return ${st[st.length - 1][k].toFixed(3)}; }`; return f('depan', 1) + f('belakang', 2) }
/** nosel datar: dua bibir bergerigi yang bisa menengadah, dinding samping, dan celah api */
export function noselDatar(b: Builder, x: number, y: number, z: number, w: number, h: number, L: number, gigi = 3) {
  const kotak = (Z: number, a: number, c: number): V[] => ring(x, y, Z, a, c, 8, 0.35); b.loft([kotak(z - 0.5, w * 1.02, h * 1.04), kotak(z, w * 1.08, h * 1.1)], B.Logam); b.loft([kotak(z - 0.02, w * 0.94, h * 0.8), kotak(z + L * 0.45, w * 0.9, h * 0.6)], B.Gelap); b.loft([kotak(z + L * 0.42, w * 0.78, h * 0.42), kotak(z + L * 0.5, w * 0.74, h * 0.36)], B.Semburan); b.loft([kotak(z + L * 0.5, w * 0.5, h * 0.16), kotak(z + L * 0.54, w * 0.46, h * 0.14)], B.Lampu)
  for (const s of [-1, 1]) { for (let i = 0; i < gigi * 2; i++) { const a = x - w + (i / (gigi * 2)) * w * 2, c = a + w / gigi, ujung = (k: number) => z + L * (k % 2 ? 1 : 0.68); plate(b, [a, y + s * h, z], [a, y + s * h * 0.74, ujung(i)], [c, y + s * h, z], [c, y + s * h * 0.74, ujung(i + 1)], ATAS, 0.06, 0.06, i % 2 ? B.Logam : B.Bingkai) } plate(b, [x + s * w, y - h * 0.8, z], [x + s * w, y - h * 0.6, z + L * 0.72], [x + s * w, y + h * 0.8, z], [x + s * w, y + h * 0.6, z + L * 0.72], [1, 0, 0], 0.05, 0.05, B.Logam) }
}
/** mulut udara bersudut di bawah badan; bibir bawahnya mundur. s = sisi, x0..x1 lebar, y0..y1 tinggi di setiap z */
export function mulut(b: Builder, s: number, ruas: [z: number, x0: number, x1: number, y0: number, y1: number][], geser = 0.8) {
  const M = ([z, x0, x1, y0, y1]: typeof ruas[0], g = 0): V[] => { const p: V[] = [[x0, y1, z], [x0, y0, z + g], [x1 - 0.14, y0, z + g], [x1, y0 + (y1 - y0) * 0.24, z + g * 0.7], [x1, y1, z]]; return s > 0 ? p : p.map(([x, y, q]): V => [-x, y, q]).reverse() }
  b.loft(ruas.map((r, i) => M(r, i ? 0 : geser)), B.Badan); const [z, x0, x1, y0, y1] = ruas[0], d: typeof ruas[0] = [z - 0.04, x0 + 0.08, x1 - 0.1, y0 + 0.08, y1 - 0.06]; b.loft([M(d, geser), M([z + 0.3, ...d.slice(1)] as typeof d, geser)], B.Gelap); b.loft([M([z - 0.09, x0 - 0.02, x1 + 0.02, y0 - 0.03, y0 + 0.08], geser), M([z + 0.5, x0 - 0.02, x1 + 0.04, y0 - 0.05, y0 + 0.08], geser * 0.6)], B.Aksen)
}
