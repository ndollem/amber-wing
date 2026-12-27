// Bagian-bagian hi-tech yang dipakai bersama: semuanya punya guna, bukan hiasan lampu.
import { type Builder, box, mix3, plate, ring, type V } from '../../shape'
import { ATAS, B } from './alat'

/** nosel berkelopak yang bisa mengarahkan semburan: kelopak luar bercelah, leher gelap, dan api di dalamnya */
export function kelopak(b: Builder, x: number, y: number, z: number, r: number, L = 1.5, n = 10) {
  b.loft([ring(x, y, z, r * 1.08, r * 1.08, n), ring(x, y, z + 0.32, r * 1.14, r * 1.14, n)], B.Logam); b.loft([ring(x, y, z + 0.3, r * 0.92, r * 0.92, n), ring(x, y, z + L * 0.66, r * 0.8, r * 0.8, n)], B.Gelap)
  b.loft([ring(x, y, z + L * 0.62, r * 0.66, r * 0.66, n), ring(x, y, z + L * 0.7, r * 0.6, r * 0.6, n)], B.Semburan); b.loft([ring(x, y, z + L * 0.7, r * 0.32, r * 0.32, 8), ring(x, y, z + L * 0.74, r * 0.28, r * 0.28, 8)], B.Lampu)
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, w = (Math.PI / n) * 0.8, p = (t: number, k: number, q: number): V => [x + Math.cos(t) * r * k, y + Math.sin(t) * r * k, q], up: V = [Math.cos(a), Math.sin(a), 0]; plate(b, p(a - w, 1.12, z + 0.3), p(a + w, 1.12, z + 0.3), p(a - w * 0.7, 0.9, z + L * (i % 2 ? 0.94 : 1)), p(a + w * 0.7, 0.9, z + L * (i % 2 ? 0.94 : 1)), up, 0.06, 0.04, i % 2 ? B.Logam : B.Bingkai) }
}
/** bola sensor bersegi di bawah dagu: rumah gelap, jendela amber menghadap depan */
export function mata(b: Builder, x: number, y: number, z: number, r: number) {
  b.loft([ring(x, y, z - r, r * 0.45, r * 0.45, 6), ring(x, y, z - r * 0.45, r * 0.95, r * 0.9, 6), ring(x, y, z + r * 0.5, r * 0.95, r * 0.9, 6), ring(x, y, z + r * 1.6, r * 0.3, r * 0.3, 6)], B.Gelap); b.loft([ring(x, y, z - r * 1.06, r * 0.34, r * 0.34, 6), ring(x, y, z - r * 0.98, r * 0.4, r * 0.4, 6)], B.Lampu)
}
/** permukaan kendali terpisah di tepi belakang sayap: a dan c ujung-ujung tepi belakang, dibagi n bilah bercelah, masing-masing dengan rumah penggeraknya */
export function bilah(b: Builder, a: V, c: V, n: number, lebar: number, mat: number, turun = 0.06) {
  for (let i = 0; i < n; i++) { const p = mix3(a, c, (i + 0.06) / n), q = mix3(a, c, (i + 0.94) / n), k = lebar * (1 - i * 0.12); plate(b, [p[0], p[1], p[2] + 0.07], [p[0], p[1] - turun, p[2] + k], [q[0], q[1], q[2] + 0.07], [q[0], q[1] - turun, q[2] + k], ATAS, 0.07, 0.06, mat); const m = mix3(p, q, 0.5); b.loft([ring(m[0], m[1] - 0.12, m[2] - 0.7, 0.03, 0.03, 5), ring(m[0], m[1] - 0.13, m[2] - 0.2, 0.09, 0.11, 5), ring(m[0], m[1] - 0.1, m[2] + k * 0.8, 0.03, 0.03, 5)], B.Logam) }
}
/** kisi saluran udara: deretan bilah miring di atas lubang gelap */
export function insang(b: Builder, x: number, y: number, z: number, w: number, L: number, n: number) { box(b, x, y - 0.05, z + L / 2, w, 0.07, L, B.Gelap); for (let i = 0; i < n; i++) { const q = z + ((i + 0.5) / n) * L; plate(b, [x - w / 2, y + 0.02, q - 0.05], [x - w / 2, y + 0.12, q + 0.09], [x + w / 2, y + 0.02, q - 0.05], [x + w / 2, y + 0.12, q + 0.09], ATAS, 0.02, 0.02, B.Logam) } }
/** bilah antena */
export const antena = (b: Builder, x: number, y: number, z: number, h: number, mat = B.Gelap) => plate(b, [x, y, z], [x, y, z + Math.abs(h) * 1.1], [x, y + h, z + Math.abs(h) * 0.8], [x, y + h, z + Math.abs(h) * 1.3], [1, 0, 0], 0.045, 0.025, mat)
/** bibir mulut udara yang serong: sisi atasnya lebih maju */
export const serong = (r: V[], y: number, k: number): V[] => r.map(([x, q, z]) => [x, q, z - (q - y) * k])
/** GLSL: sambungan panel bergerigi halus yang melingkari badan di beberapa z, untuk ax di bawah batas */
export const PANEL = (z: number[], batas: number, gelap = 0.8) => `for (int i = 0; i < ${z.length}; i++) { float g = abs(fract(atan(op.y, op.x) * 1.6) - 0.5) * 0.36; if (ax < ${batas.toFixed(2)} && abs(op.z - (float[${z.length}](${z.map(v => v.toFixed(2)).join(', ')}))[i] - g) < 0.035) col *= ${gelap}; }`
