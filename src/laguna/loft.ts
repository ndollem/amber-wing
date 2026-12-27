// Bentuk licin untuk laguna: penampang lonjong yang disambung mengikuti garis tengah, dengan normal halus.
import * as THREE from 'three'

export type P3 = [number, number, number]
/** satu penampang: pusat, jari-jari ke samping, jari-jari ke depan */
export type Ruas = [x: number, y: number, z: number, rx: number, rz?: number]
const N = 10
/** badan licin melalui semua penampang; kedua ujungnya ditutup membulat */
export function licin(ruas: Ruas[], n = N) {
  const c = ruas.map(r => new THREE.Vector3(r[0], r[1], r[2])), pos: number[] = [], idx: number[] = [], sisi = new THREE.Vector3(), maju = new THREE.Vector3(), arah = new THREE.Vector3()
  ruas.forEach((r, i) => {
    arah.subVectors(c[Math.min(c.length - 1, i + 1)], c[Math.max(0, i - 1)]).normalize(); sisi.set(1, 0, 0).addScaledVector(arah, -arah.x); if (sisi.lengthSq() < 0.05) sisi.set(0, 1, 0).addScaledVector(arah, -arah.y); sisi.normalize(); maju.crossVectors(sisi, arah)
    for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2, u = Math.cos(a) * r[3], v = Math.sin(a) * (r[4] ?? r[3]); pos.push(c[i].x + sisi.x * u + maju.x * v, c[i].y + sisi.y * u + maju.y * v, c[i].z + sisi.z * u + maju.z * v) }
  })
  for (let i = 0; i < ruas.length - 1; i++) for (let k = 0; k < n; k++) { const j = (k + 1) % n, a = i * n + k, b = i * n + j; idx.push(a, a + n, b, b, a + n, b + n) }
  const tutup = (i: number, balik: boolean) => { const p = pos.length / 3; pos.push(c[i].x, c[i].y, c[i].z); for (let k = 0; k < n; k++) { const a = i * n + k, b = i * n + ((k + 1) % n); balik ? idx.push(p, a, b) : idx.push(p, b, a) } }
  tutup(0, true); tutup(ruas.length - 1, false)
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals()
  // pastikan menghadap keluar
  const q = g.getAttribute('position'), nn = g.getAttribute('normal'); let luar = 0; for (let i = 0; i < ruas.length; i++) for (let k = 0; k < n; k++) { const j = i * n + k; luar += (q.getX(j) - c[i].x) * nn.getX(j) + (q.getY(j) - c[i].y) * nn.getY(j) + (q.getZ(j) - c[i].z) * nn.getZ(j) }
  if (luar < 0) { const f = g.index!.array; for (let i = 0; i < f.length; i += 3) { const t = f[i]; f[i] = f[i + 1]; f[i + 1] = t } g.computeVertexNormals() }
  return g
}
/** tabung sepanjang titik-titik */
export const tabung = (titik: P3[], r: number | number[], n = 8) => licin(titik.map((p, i): Ruas => [...p, Array.isArray(r) ? r[i] : r]), n)
/** acak yang selalu sama */
export const acak = (benih: number) => () => { benih = (benih * 16807) % 2147483647; return benih / 2147483647 }
