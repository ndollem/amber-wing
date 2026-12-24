// Alat membentuk model dari bidang datar; dipakai pesawat (planes.ts) dan objek dunia (props.ts). Satuan: meter.
import * as THREE from 'three'

export type V = [number, number, number]

/** Kumpulan bidang; normal datar untuk shading, normal halus (rata-rata per titik) untuk outline. */
export class Builder {
  pos: number[] = []; nrm: number[] = []; soft: number[] = []; mat: number[] = []
  /** poligon-poligon satu bagian tertutup */
  part(faces: V[][], mat: number) {
    const acc = new Map<string, THREE.Vector3>(), tris: { v: V[]; n: THREE.Vector3 }[] = []
    const key = (v: V) => v.map(x => x.toFixed(3)).join()
    for (const f of faces) for (let i = 1; i < f.length - 1; i++) {
      const v = [f[0], f[i], f[i + 1]], [a, b, d] = v.map(p => new THREE.Vector3(...p))
      const n = b.sub(a).cross(d.sub(a)); if (n.lengthSq() < 1e-9) continue
      n.normalize(); tris.push({ v, n })
      for (const p of v) acc.set(key(p), (acc.get(key(p)) ?? new THREE.Vector3()).add(n))
    }
    for (const { v, n } of tris) for (const p of v) {
      const s = acc.get(key(p))!.clone().normalize()
      this.pos.push(...p); this.nrm.push(n.x, n.y, n.z); this.soft.push(s.x, s.y, s.z); this.mat.push(mat)
    }
  }
  /** cincin-cincin penampang yang disambung sepanjang badan (z naik = ke ekor) */
  loft(rings: V[][], mat: number) {
    const f: V[][] = [], n = rings[0].length
    for (let r = 0; r < rings.length - 1; r++) for (let i = 0; i < n; i++) { const j = (i + 1) % n; f.push([rings[r][i], rings[r][j], rings[r + 1][j], rings[r + 1][i]]) }
    f.push([...rings[0]].reverse(), rings[rings.length - 1])
    this.part(f, mat)
  }
  geometry() {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nrm, 3))
    g.setAttribute('aSoft', new THREE.Float32BufferAttribute(this.soft, 3)); g.setAttribute('aMat', new THREE.Float32BufferAttribute(this.mat, 1))
    return g
  }
}
/** penampang; pow < 1 = lebih kotak */
export function ring(x: number, y: number, z: number, w: number, h: number, n = 10, pow = 1): V[] {
  return Array.from({ length: n }, (_, i) => {
    const a = ((i + 0.5) / n) * Math.PI * 2, s = Math.sin(a), k = Math.cos(a)
    return [x + Math.sign(k) * Math.abs(k) ** pow * w, y + Math.sign(s) * Math.abs(s) ** pow * h, z] as V
  })
}
const vec = (p: V) => new THREE.Vector3(...p)
/** benda cembung; semua sisi otomatis dibalik supaya menghadap keluar */
export function solid(b: Builder, f: V[][], mat: number) {
  const mean = (l: V[]) => l.reduce((s, p) => s.add(vec(p)), new THREE.Vector3()).multiplyScalar(1 / l.length), ctr = mean(f.flat())
  for (const q of f) if (vec(q[1]).sub(vec(q[0])).cross(vec(q[2]).sub(vec(q[0]))).dot(mean(q).sub(ctr)) < 0) q.reverse()
  b.part(f, mat)
}
/** sambungkan dua poligon bertitik sama banyak menjadi satu benda */
export function join(b: Builder, A: V[], B: V[], mat: number) {
  solid(b, [...A.map((p, i) => { const j = (i + 1) % A.length; return [p, A[j], B[j], B[i]] }), [...A], [...B]], mat)
}
/** sayap/sirip: tepi depan & belakang di pangkal dan ujung, dengan arah tebal */
export function plate(b: Builder, r0: V, r1: V, t0: V, t1: V, up: V, th0: number, th1: number, mat: number) {
  const o = (p: V, s: number): V => [p[0] + up[0] * s, p[1] + up[1] * s, p[2] + up[2] * s], rm = mix3(r0, r1, 0.4), tm = mix3(t0, t1, 0.4)
  join(b, [r0, o(rm, th0), r1, o(rm, -th0)], [t0, o(tm, th1), t1, o(tm, -th1)], mat)
}
export const mix3 = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
/** kotak: pusat x,z; dasar y; lebar, tinggi, panjang */
export function box(b: Builder, x: number, y: number, z: number, w: number, h: number, d: number, mat: number) {
  const q = (Y: number): V[] => [[x - w / 2, Y, z - d / 2], [x + w / 2, Y, z - d / 2], [x + w / 2, Y, z + d / 2], [x - w / 2, Y, z + d / 2]]
  join(b, q(y), q(y + h), mat)
}
/** silinder/kerucut tegak */
export function tube(b: Builder, x: number, z: number, y0: number, y1: number, r0: number, r1: number, mat: number, n = 8) {
  const q = (y: number, r: number) => Array.from({ length: n }, (_, i): V => { const a = ((i + 0.5) / n) * Math.PI * 2; return [x + Math.cos(a) * r, y, z + Math.sin(a) * r] })
  join(b, q(y0, r0), q(y1, r1), mat)
}
/** benda berpenampang tetap sepanjang z; `shape` = titik x,y */
export function prism(b: Builder, shape: [number, number][], z0: number, z1: number, mat: number) {
  join(b, shape.map(([x, y]): V => [x, y, z0]), shape.map(([x, y]): V => [x, y, z1]), mat)
}
