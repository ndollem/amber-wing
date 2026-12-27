// Misi 3.3 (kereta evakuasi) dan 3.6 (Lumbung). Alap Mk II ada di alap2.ts, kapal di kapal.ts.
import * as THREE from 'three'
import { Builder, box, plate, ring, type V } from '../../shape'
import { B, SAMPING, SARANG, TOSKA, licinkan, nada, type Rancangan } from './alat'

// --- kereta evakuasi: putih, hidung panjang, jendela penuh wajah. Rel di y = 0
const LEBAR = 1.7
const P = (z: number, w: number, bawah: number, atas: number): V[] => [[-w * 0.62, atas, z], [-w, bawah + (atas - bawah) * 0.68, z], [-w, bawah + 0.35, z], [-w * 0.8, bawah, z], [w * 0.8, bawah, z], [w, bawah + 0.35, z], [w, bawah + (atas - bawah) * 0.68, z], [w * 0.62, atas, z]]
const bogi = (b: Builder, z: number) => { box(b, 0, 0.3, z, 2.7, 0.5, 3.4, B.Gelap); for (const q of [-1.1, 1.1]) for (const s of [-1, 1]) b.loft([[0.42, 0], [0.42, 1]].map(([r, k]) => Array.from({ length: 8 }, (_, i): V => { const a = (i / 8) * Math.PI * 2; return [s * (1.42 - k * 0.2 * s), 0.42 + Math.sin(a) * r, z + q + Math.cos(a) * r] })), B.Logam) }
function lokomotif(b: Builder, z: number) {
  b.loft([P(z, 0.35, 0.75, 1.15), P(z + 1, 0.95, 0.6, 1.7), P(z + 3.2, 1.42, 0.55, 2.4), P(z + 6, 1.64, 0.55, 3.35), P(z + 8.4, LEBAR, 0.55, 3.75), P(z + 26, LEBAR, 0.55, 3.75)], B.Badan)
  b.loft([P(z + 4.6, 0.95, 2.2, 3.0), P(z + 5.8, 1.12, 2.4, 3.4), P(z + 7, 1.0, 2.8, 3.68)], B.Kedua); for (const s of [-1, 1]) b.loft([ring(0.62 * s, 1.25, z + 0.35, 0.05, 0.05, 6), ring(0.8 * s, 1.35, z + 0.9, 0.22, 0.14, 6), ring(0.98 * s, 1.5, z + 1.8, 0.05, 0.06, 6)], B.Lampu); bogi(b, z + 7); bogi(b, z + 22)
}
function gerbong(b: Builder, z: number) { b.loft([P(z, LEBAR, 0.55, 3.75), P(z + 24.4, LEBAR, 0.55, 3.75)], B.Badan); bogi(b, z + 4); bogi(b, z + 20.4); box(b, 0, 0.9, z - 0.4, 2.5, 2.5, 0.8, B.Gelap); box(b, 0, 3.7, z + 11, 1.5, 0.35, 6, B.Bingkai) }
const pantograf = (b: Builder, z: number) => { box(b, 0, 3.72, z, 1.6, 0.18, 2.2, B.Gelap); for (const s of [-1, 1]) { plate(b, [0.5 * s, 3.9, z - 0.8], [0.5 * s, 3.9, z - 0.7], [0.4 * s, 4.7, z + 0.7], [0.4 * s, 4.7, z + 0.8], SAMPING, 0.04, 0.04, B.Logam); plate(b, [0.4 * s, 4.7, z + 0.7], [0.4 * s, 4.7, z + 0.8], [0.3 * s, 5.4, z - 0.2], [0.3 * s, 5.4, z - 0.1], SAMPING, 0.04, 0.04, B.Logam) } box(b, 0, 5.4, z - 0.15, 1.9, 0.08, 0.3, B.Logam) }
const CAT_KERETA = { aksen: '#ff9a3c', kedua: '#3a3358', badan: `col = ${nada('#f4efe8', 't + 0.25')}; if (op.y < 1.05) col = ${nada('#b9b4c6')};
    if (op.y > 1.12 && op.y < 1.3) col = ${nada('#ffb03a', 't + 0.3')}; else if (op.y > 1.34 && op.y < 1.4) col = ${nada('#3c4a86')};
    if (abs(on.x) > 0.7 && op.y > 1.72 && op.y < 2.66 && op.z > -29.0) { float u = op.z / 1.9, i = floor(u), h = fract(sin(i * 12.9 + sign(op.x) * 3.0) * 437.5); vec2 q = vec2((fract(u) - 0.5) * 1.9, op.y - 2.19);
      if (abs(q.x) < 0.72 && abs(q.y) < 0.4) { col = vec3(1.0, 0.85, 0.54); for (int k = 0; k < 2; k++) { float x = q.x - (k == 0 ? -0.34 : 0.32) - (h - 0.5) * 0.14, y = q.y + 0.1 + 0.12 * fract(h * 7.0 + float(k) * 0.4); if (length(vec2(x, y - 0.12)) < 0.17) col = fract(h * 5.0 + float(k) * 0.37) > 0.5 ? vec3(0.66, 0.42, 0.33) : vec3(0.85, 0.62, 0.47); if (length(vec2(x, y - 0.2)) < 0.18 && y > 0.17) col = vec3(0.17, 0.14, 0.25); if (length(vec2(x, (y + 0.32) * 1.1)) < 0.27) col = fract(h * 3.0 + float(k) * 0.6) > 0.5 ? vec3(0.31, 0.45, 0.6) : vec3(0.7, 0.32, 0.28); } } else if (abs(q.x) < 0.82 && abs(q.y) < 0.5) col = ${nada('#8b88a0')}; }` }
/** satu gerbong tengah, untuk disambung sebanyak yang perlu; panjangnya 25,2 m dengan sambungan */
export const GERBONG: Rancangan = { geo: () => { const b = new Builder(); gerbong(b, -12.2); return b.geometry() }, cat: CAT_KERETA, mesin: [] }
export const KERETA: Rancangan = { geo: () => { const b = new Builder(); lokomotif(b, -38.6); gerbong(b, -11.8); gerbong(b, 13.4); pantograf(b, 2); return b.geometry() }, cat: CAT_KERETA, mesin: [] }

// --- Lumbung: kapal induk mereka. Lengkung yang sama dengan "Kapal mereka", tetapi perutnya menggembung dan ditahan tiga penopang. Panjang 1,2 km
/** titik lemah ketiga penopang, tepat di bawah perut: x, y, z */
export const PENOPANG: V[] = [[0, -252, -250], [0, -285, 10], [0, -240, 270]]
function lumbung() {
  const b = new Builder(), g = new THREE.SphereGeometry(1, 48, 24), p = g.getAttribute('position') as THREE.BufferAttribute
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const k = (z + 1) / 2, lebar = 0.42 + 0.85 * Math.sin(Math.PI * Math.min(1, k * 1.05)) ** 1.3; y *= (y > 0 ? 0.24 : 0.17) * (1.1 - 0.4 * Math.abs(x)); x *= lebar; y += 0.17 * x * x - 0.05 * k; z = z * 1.18 + 0.2 * Math.abs(x) ** 1.5; p.setXYZ(i, x * 430, y * 430, z * 500) }
  g.computeVertexNormals(); licinkan(b, g, B.Badan)
  // perut: kantong amber tembus cahaya
  const s = new THREE.SphereGeometry(1, 36, 20), q = s.getAttribute('position') as THREE.BufferAttribute; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), m = 1 + 0.05 * Math.cos(z * 7.2); q.setXYZ(i, x * 235 * m, y * (y < 0 ? 215 : 90) * m - 32, z * 400 + 10) } s.computeVertexNormals(); licinkan(b, s, B.Kedua, c => c.y > -30)
  // penopang: tulang rusuk besar dari tepi kiri ke tepi kanan, melingkari perut
  for (const [, y, z] of PENOPANG) {
    const n = 14, pts = Array.from({ length: n + 1 }, (_, i) => { const a = -Math.PI * (i / n); return new THREE.Vector3(Math.cos(a) * 268, Math.sin(a) * (-y - 14) - 6, z + Math.sin(a) * 0) }), t = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 26, 15, 8), P2 = t.getAttribute('position'), N2 = t.getAttribute('normal'); for (let i = 0; i < P2.count; i++) { const k = 1 + 0.7 * Math.min(1, Math.abs(P2.getX(i)) / 268) ** 3; P2.setXYZ(i, P2.getX(i) + N2.getX(i) * 15 * (k - 1), P2.getY(i) + N2.getY(i) * 15 * (k - 1), P2.getZ(i) + N2.getZ(i) * 15 * (k - 1)) } licinkan(b, t, B.Badan)
    licinkan(b, new THREE.SphereGeometry(30, 16, 10).scale(1.25, 0.8, 1).translate(0, y + 10, z), B.Lampu); licinkan(b, new THREE.TorusGeometry(35, 8, 8, 18).rotateX(Math.PI / 2).translate(0, y + 12, z), B.Badan)
  }
  return b.geometry()
}
export const LUMBUNG: Rancangan = { geo: lumbung, mesin: [], cat: { aksen: '#ffb03a', kedua: '#eb9a32', garis: SARANG('vec2(op.x * 1.25, op.z)', '34.0'), badan: `${TOSKA} col = mix(col, col * (0.82 + 0.36 * b.g), 0.8); float alur = abs(fract(length(op.xz * vec2(1.0, 0.75)) / 205.0 + 0.1 * sin(atan(op.z, op.x) * 3.0)) - 0.5); if (alur > 0.488 && op.y > -60.0) col = ${nada('#1f3f5c')};` } }
