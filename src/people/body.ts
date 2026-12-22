// Rangka bersama: satu kulit bersegi datar per tokoh, digerakkan 22 tulang. Sendi memakai campuran dua tulang supaya siku dan lutut melentur.
// Bentuk dibuat di pose berdiri, satuan U (tinggi / 6). -z = depan, +x = kanan tokoh.
import * as THREE from 'three'
import { M, type Look } from './cast'

type V = [number, number, number]
export const enum B { Hip, Chest, Neck, Head, ArmR, ForeR, HandR, FingR, Fing2R, ArmL, ForeL, HandL, FingL, Fing2L, ThighR, ShinR, FootR, ThighL, ShinL, FootL, Tail, Tail2 }
export const BONES = 22
/** [tulang A, tulang B, berat B] */
type Skin = [number, number, number]
interface Ring { y: number; x?: number; z?: number; rx: number; rz: number; pow?: number; skin: Skin; /** cincin tegak lurus z (untuk sepatu) */ up?: number }

class Skinner {
  pos: number[] = []; nrm: number[] = []; soft: number[] = []; mat: number[] = []; skin: number[] = []
  /** satu bagian tertutup. inner(titik) = titik di dalam bagian, untuk memastikan sisi menghadap keluar */
  part(faces: { v: V[]; s: Skin[]; m: M }[], center: (p: THREE.Vector3) => THREE.Vector3) {
    const acc = new Map<string, THREE.Vector3>(), key = (v: V) => v.map(x => x.toFixed(3)).join(), tris: { v: V[]; s: Skin[]; n: THREE.Vector3; m: M }[] = []
    for (const f of faces) for (let i = 1; i < f.v.length - 1; i++) {
      let v = [f.v[0], f.v[i], f.v[i + 1]], s = [f.s[0], f.s[i], f.s[i + 1]]
      const [a, b, c] = v.map(p => new THREE.Vector3(...p)), mid = a.clone().add(b).add(c).divideScalar(3), n = b.clone().sub(a).cross(c.clone().sub(a))
      if (n.lengthSq() < 1e-10) continue
      if (n.dot(mid.clone().sub(center(mid))) < 0) { v = [v[0], v[2], v[1]]; s = [s[0], s[2], s[1]]; n.negate() }
      n.normalize(); tris.push({ v, s, n, m: f.m })
      for (const p of v) acc.set(key(p), (acc.get(key(p)) ?? new THREE.Vector3()).add(n))
    }
    for (const t of tris) t.v.forEach((p, i) => { const s = acc.get(key(p))!.clone().normalize(); this.pos.push(...p); this.nrm.push(t.n.x, t.n.y, t.n.z); this.soft.push(s.x, s.y, s.z); this.mat.push(t.m); this.skin.push(...t.s[i]) })
  }
  /** tabung dari cincin-cincin; mats[i] = bahan di antara cincin i dan i+1 */
  tube(rings: Ring[], mats: M | M[], n = 8, turn = 0.5) {
    const P = rings.map(r => Array.from({ length: n }, (_, i): V => {
      const a = ((i + turn) / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), q = r.pow ?? 0.85, u = Math.sign(c) * Math.abs(c) ** q * r.rx, w = Math.sign(s) * Math.abs(s) ** q * r.rz
      return r.up != null ? [(r.x ?? 0) + u, r.y + w * r.up, r.z ?? 0] : [(r.x ?? 0) + u, r.y, (r.z ?? 0) + w]
    })), f: { v: V[]; s: Skin[]; m: M }[] = [], m = (i: number) => (Array.isArray(mats) ? mats[Math.min(i, mats.length - 1)] : mats)
    for (let r = 0; r < rings.length - 1; r++) for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = rings[r].skin, b = rings[r + 1].skin; f.push({ v: [P[r][i], P[r][j], P[r + 1][j], P[r + 1][i]], s: [a, a, b, b], m: m(r) }) }
    const last = rings.length - 1
    f.push({ v: P[0], s: P[0].map(() => rings[0].skin), m: m(0) }, { v: P[last], s: P[last].map(() => rings[last].skin), m: m(last) })
    const C = rings.map(r => new THREE.Vector3(r.x ?? 0, r.y, r.z ?? 0)), seg = new THREE.Vector3(), best = new THREE.Vector3()
    this.part(f, p => { // titik terdekat di garis tengah tabung
      let d = 1e9
      for (let i = 0; i < last; i++) { seg.subVectors(C[i + 1], C[i]); const t = Math.min(0.98, Math.max(0.02, p.clone().sub(C[i]).dot(seg) / (seg.lengthSq() || 1))); const q = C[i].clone().addScaledVector(seg, t), e = q.distanceToSquared(p); if (e < d) { d = e; best.copy(q) } }
      return best
    })
  }
  /** permukaan bola yang radiusnya diatur fungsi; az 0 = depan, el -1..1 */
  shell(c: V, n: number, rows: number, rad: (az: number, v: number) => V, m: M, skin: Skin) {
    const P = Array.from({ length: rows + 1 }, (_, r) => Array.from({ length: n }, (_, i): V => { const p = rad((i / n) * Math.PI * 2, r / rows); return [c[0] + p[0], c[1] + p[1], c[2] + p[2]] })), f: { v: V[]; s: Skin[]; m: M }[] = []
    for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) { const j = (i + 1) % n; f.push({ v: [P[r][i], P[r][j], P[r + 1][j], P[r + 1][i]], s: [skin, skin, skin, skin], m }) }
    const o = new THREE.Vector3(...c); this.part(f, () => o)
  }
  /** lempeng tipis dari garis luar 2D */
  slab(outline: V[], thick: V, m: M, skin: Skin) {
    const o = (k: number) => outline.map((p): V => [p[0] + thick[0] * k, p[1] + thick[1] * k, p[2] + thick[2] * k]), A = o(-0.5), C = o(0.5), f = [{ v: A, s: A.map(() => skin), m }, { v: C, s: C.map(() => skin), m }]
    A.forEach((_, i) => { const j = (i + 1) % A.length; f.push({ v: [A[i], A[j], C[j], C[i]], s: [skin, skin, skin, skin], m }) })
    const mid = outline.reduce((s, p) => s.add(new THREE.Vector3(...p)), new THREE.Vector3()).divideScalar(outline.length); this.part(f, () => mid)
  }
}

export interface Rig { /** letak sendi di pose berdiri */ at: THREE.Vector3[]; arm: [number, number]; leg: [number, number]; shoulder: number; /** titik tengah kepala atau helm */ face: V }

export function buildBody(l: Look) {
  const g = new Skinner(), w = l.shoulder, k = l.bulk, one = (b: number): Skin => [b, b, 0], SX = 0.8 * w, SY = 4.46, helm = l.head.kind === 'helm'
  const j: [B, V][] = [[B.Hip, [0, 3.0, 0]], [B.Chest, [0, 3.5, 0.03]], [B.Neck, [0, 4.72, 0.06]], [B.Head, [0, 4.98, 0.02]], [B.Tail, [-0.2, 4.72, 0.38]], [B.Tail2, [-0.24, 4.15, 0.46]]]
  for (const s of [1, -1]) {
    const o = s > 0 ? 0 : B.ArmL - B.ArmR, q = s > 0 ? 0 : B.ThighL - B.ThighR
    j.push([B.ArmR + o, [SX * s, SY, 0.02]], [B.ForeR + o, [SX * s, 3.44, 0.02]], [B.HandR + o, [SX * s, 2.5, 0.02]], [B.FingR + o, [SX * s, 2.16, -0.06]], [B.Fing2R + o, [SX * s, 2.17, 0.12]], [B.ThighR + q, [0.3 * s, 2.92, 0]], [B.ShinR + q, [0.3 * s, 1.58, 0]], [B.FootR + q, [0.3 * s, 0.35, 0.05]])
  }
  const at: THREE.Vector3[] = []; for (const [b, p] of j) at[b] = new THREE.Vector3(...p)

  // --- batang tubuh: dada lebar, pinggang ramping, ikat pinggang, kerah aksen
  const HC = (t: number): Skin => [B.Hip, B.Chest, t]
  g.tube([
    { y: 2.66, rx: 0.4 * k, rz: 0.34 * k, skin: one(B.Hip) }, { y: 2.9, rx: 0.61 * k, rz: 0.44 * k, skin: one(B.Hip) }, { y: 3.2, rx: 0.56 * k, rz: 0.41 * k, skin: HC(0.1) }, { y: 3.36, rx: 0.55 * k, rz: 0.41 * k, skin: HC(0.35) },
    { y: 3.72, rx: 0.63 * k * (0.5 + w / 2), rz: 0.46 * k, skin: HC(0.85) }, { y: 4.1, rx: 0.76 * w, rz: 0.52 * k, z: 0.0, skin: one(B.Chest) }, { y: 4.44, rx: 0.8 * w, rz: 0.47 * k, z: 0.03, skin: one(B.Chest) }, { y: 4.67, rx: 0.6 * w, rz: 0.36 * k, z: 0.06, skin: one(B.Chest) }, { y: 4.8, rx: 0.36, rz: 0.31, z: 0.06, skin: one(B.Chest) },
  ], [M.Suit, M.Suit, M.Trim, M.Suit], 12, 0.5)
  // tali bahu dan saku pinggul memberi pecahan bentuk di dada
  for (const s of [1, -1]) g.tube([{ x: 0.36 * w * s, y: 3.38, z: -0.4 * k, rx: 0.085, rz: 0.07, skin: HC(0.4) }, { x: 0.42 * w * s, y: 4.1, z: -0.47 * k, rx: 0.085, rz: 0.08, skin: one(B.Chest) }, { x: 0.45 * w * s, y: 4.52, z: -0.34 * k, rx: 0.085, rz: 0.1, skin: one(B.Chest) }, { x: 0.42 * w * s, y: 4.72, z: -0.02, rx: 0.085, rz: 0.12, skin: one(B.Chest) }], M.Trim, 6)
  g.tube([{ y: 3.2, z: -0.41 * k, rx: 0.13, rz: 0.06, skin: HC(0.1) }, { y: 3.36, z: -0.41 * k, rx: 0.13, rz: 0.06, skin: HC(0.35) }], M.Metal, 4)
  g.tube([{ y: 4.66, z: 0.05, rx: 0.42, rz: 0.36, skin: one(B.Chest) }, { y: 4.96, z: 0.06, rx: 0.36, rz: 0.33, skin: [B.Chest, B.Neck, 0.5] }], l.scarf ? M.Suit : M.Accent, 10)
  g.tube([{ y: 4.7, z: 0.06, rx: 0.22, rz: 0.23, skin: one(B.Neck) }, { y: 5.18, z: 0.05, rx: 0.21, rz: 0.22, skin: one(B.Head) }], helm ? M.Trim : M.Skin, 8)

  // --- lengan, sarung tangan, jari. Pita aksen hanya di lengan kiri
  for (const s of [1, -1]) {
    const o = s > 0 ? 0 : B.ArmL - B.ArmR, A = B.ArmR + o, F = B.ForeR + o, H = B.HandR + o, x = SX * s, z = 0.02, AF = (t: number): Skin => [A, F, t], q = 0.5 + k / 2
    g.tube([
      { x: x - 0.16 * s, y: 4.68, z, rx: 0.16, rz: 0.2, skin: [B.Chest, A, 0.5] }, { x: x - 0.03 * s, y: 4.52, z, rx: 0.235 * q, rz: 0.27 * q, skin: [B.Chest, A, 0.8] }, { x, y: 4.2, z, rx: 0.245 * q, rz: 0.27 * q, skin: one(A) }, { x, y: 4.0, z, rx: 0.245 * q, rz: 0.255 * q, skin: one(A) }, { x, y: 3.78, z, rx: 0.225 * q, rz: 0.24 * q, skin: AF(0.05) },
      { x, y: 3.44, z: z + 0.02, rx: 0.205 * q, rz: 0.23 * q, skin: AF(0.5) }, { x, y: 3.1, z, rx: 0.21 * q, rz: 0.22 * q, skin: AF(0.95) }, { x, y: 2.66, z, rx: 0.17, rz: 0.18, skin: one(F) },
    ], [M.Suit, M.Suit, s < 0 ? M.Accent : M.Suit, M.Suit], 8)
    g.tube([{ x, y: 2.86, z, rx: 0.215, rz: 0.23, skin: one(F) }, { x, y: 2.56, z, rx: 0.19, rz: 0.2, skin: [F, H, 0.3] }, { x, y: 2.44, z: z - 0.01, rx: 0.115, rz: 0.2, skin: one(H) }, { x, y: 2.16, z: z - 0.01, rx: 0.105, rz: 0.23, skin: one(H) }], M.Glove, 8)
    for (let i = 0; i < 4; i++) {
      const b = (i < 2 ? B.FingR : B.Fing2R) + o, zf = z - 0.18 + i * 0.115, len = [0.32, 0.36, 0.33, 0.26][i]
      g.tube([{ x, y: 2.24, z: zf, rx: 0.075, rz: 0.058, skin: [H, b, 0.5] }, { x: x - 0.01 * s, y: 2.16 - len * 0.5, z: zf, rx: 0.07, rz: 0.054, skin: one(b) }, { x: x - 0.03 * s, y: 2.16 - len, z: zf, rx: 0.045, rz: 0.04, skin: one(b) }], M.Glove, 5)
    }
    g.tube([{ x: x - 0.02 * s, y: 2.44, z: z - 0.17, rx: 0.075, rz: 0.075, skin: one(H) }, { x: x - 0.05 * s, y: 2.26, z: z - 0.31, rx: 0.07, rz: 0.065, skin: one(H) }, { x: x - 0.07 * s, y: 2.07, z: z - 0.34, rx: 0.045, rz: 0.045, skin: one(H) }], M.Glove, 5)

    // --- kaki dan sepatu bot besar
    const e = s > 0 ? 0 : B.ThighL - B.ThighR, T = B.ThighR + e, S = B.ShinR + e, Q = B.FootR + e, X = 0.3 * s, TS = (t: number): Skin => [T, S, t]
    g.tube([{ x: X * 0.9, y: 3.0, rx: 0.3 * k, rz: 0.38 * k, skin: [B.Hip, T, 0.35] }, { x: X, y: 2.72, rx: 0.32 * k, rz: 0.37 * k, skin: [B.Hip, T, 0.8] }, { x: X, y: 2.2, rx: 0.285 * k, rz: 0.32 * k, skin: one(T) }, { x: X, y: 1.8, z: -0.01, rx: 0.24 * k, rz: 0.27 * k, skin: TS(0.1) }, { x: X, y: 1.58, z: -0.02, rx: 0.23 * k, rz: 0.27 * k, skin: TS(0.5) }, { x: X, y: 1.36, z: 0.01, rx: 0.23 * k, rz: 0.25 * k, skin: TS(0.9) }, { x: X, y: 1.0, z: 0.03, rx: 0.24, rz: 0.26, skin: one(S) }], M.Suit, 8)
    g.tube([{ x: X, y: 1.14, z: 0.03, rx: 0.275, rz: 0.3, skin: one(S) }, { x: X, y: 1.02, z: 0.03, rx: 0.28, rz: 0.3, skin: one(S) }, { x: X, y: 0.62, z: 0.05, rx: 0.235, rz: 0.26, skin: one(S) }, { x: X, y: 0.34, z: 0.05, rx: 0.235, rz: 0.27, skin: [S, Q, 0.6] }, { x: X, y: 0.1, z: 0.05, rx: 0.235, rz: 0.28, skin: one(Q) }], M.Boot, 8)
    g.tube([{ x: X, y: 0.2, z: 0.36, up: 1, rx: 0.19, rz: 0.17, skin: one(Q) }, { x: X, y: 0.24, z: 0.1, up: 1, rx: 0.23, rz: 0.24, skin: one(Q) }, { x: X, y: 0.23, z: -0.22, up: 1, rx: 0.245, rz: 0.22, skin: one(Q) }, { x: X, y: 0.18, z: -0.52, up: 1, rx: 0.24, rz: 0.17, skin: one(Q) }, { x: X, y: 0.13, z: -0.68, up: 1, rx: 0.16, rz: 0.11, skin: one(Q) }], M.Boot, 8)
    g.tube([{ x: X, y: 0.0, z: 0.4, up: 1, rx: 0.2, rz: 0.055, pow: 0.5, skin: one(Q) }, { x: X, y: 0.0, z: -0.2, up: 1, rx: 0.26, rz: 0.055, pow: 0.5, skin: one(Q) }, { x: X, y: 0.0, z: -0.7, up: 1, rx: 0.19, rz: 0.05, pow: 0.5, skin: one(Q) }], M.Trim, 8)
  }

  // --- kepala
  const head = one(B.Head), hs = (r: number) => r
  let face: V = [0, 5.0, 0]
  if (l.head.kind === 'wajah') {
    const J = l.head.jaw, y0 = 4.98
    g.tube([
      { y: y0, z: -0.2, rx: 0.13 * J, rz: 0.13, skin: head }, { y: y0 + 0.07, z: -0.14, rx: 0.235 * J, rz: 0.25, skin: head }, { y: y0 + 0.24, z: -0.06, rx: 0.325 * J, rz: 0.36, skin: head }, { y: y0 + 0.44, z: -0.02, rx: 0.365, rz: 0.405, skin: head }, { y: y0 + 0.62, z: 0.0, rx: 0.37, rz: 0.415, skin: head }, { y: y0 + 0.82, z: 0.02, rx: 0.35, rz: 0.4, skin: head }, { y: y0 + 0.96, z: 0.04, rx: 0.24, rz: 0.29, skin: head }, { y: y0 + 1.0, z: 0.05, rx: 0.1, rz: 0.14, skin: head },
    ], M.Skin, 14, 0.5)
    // hidung: dua bidang miring yang tegas
    g.tube([{ y: y0 + 0.3, z: -0.44, rx: 0.075, rz: 0.055, skin: head }, { y: y0 + 0.345, z: -0.47, rx: 0.075, rz: 0.075, skin: head }, { y: y0 + 0.46, z: -0.42, rx: 0.045, rz: 0.055, skin: head }, { y: y0 + 0.56, z: -0.39, rx: 0.03, rz: 0.03, skin: head }], M.Skin, 4, 0)
    for (const s of [1, -1]) g.tube([{ x: 0.375 * s, y: y0 + 0.36, z: 0.04, rx: 0.035, rz: 0.05, skin: head }, { x: 0.4 * s, y: y0 + 0.48, z: 0.05, rx: 0.045, rz: 0.09, skin: head }, { x: 0.4 * s, y: y0 + 0.58, z: 0.05, rx: 0.035, rz: 0.07, skin: head }], M.Skin, 6)
    // rambut: garis depan tinggi, cambang, tengkuk; jambul condong ke satu sisi
    const Q = l.head.quiff
    g.shell([0, y0 + 0.5, 0.03], 18, 6, (az, v) => {
      const f = Math.cos(az), sd = Math.abs(Math.sin(az)), low = f > 0.55 ? 0.3 + 0.03 * Math.sin(az * 9) : f > -0.05 ? 0.3 - 0.32 * Math.min(1, (0.55 - f) / 0.35) : -0.09 + 0.07 * sd, y = low + (0.62 - low) * v ** 0.8, top = Math.sqrt(Math.max(0, 1 - (Math.max(0, y) / 0.62) ** 4))
      const px = -Math.sin(az), lift = Math.max(0, f * 0.8 + 0.2) * Q * (0.17 + 0.11 * px + 0.025 * Math.sin(az * 7)) * Math.min(1, v * 1.6), r = (0.405 + 0.018 * Math.sin(az * 5 + 1)) * top
      return [px * r + 0.05 * lift, y + lift * (0.5 + 0.5 * top), -f * (r * 1.1 + lift * 0.75 * top) + (f < 0 ? 0.02 : 0)]
    }, M.Hair, head)
  } else {
    const r = hs(l.head.size), c: V = [0, 5.52, 0.02]; face = c
    g.shell(c, 22, 14, (az, v) => { // bola kebesaran, sedikit menggembung ke belakang, bibir bawah terpotong rata
      const el = -0.86 + (Math.PI / 2 + 0.86) * v, q = Math.cos(el), f = Math.cos(az); return [-Math.sin(az) * q * r * 0.98, Math.sin(el) * r * 0.97, -f * q * r * (f < 0 ? 1.1 : 1.03)]
    }, M.Helmet, head)
    g.tube([{ y: c[1] - r * 0.76, rx: r * 0.66, rz: r * 0.7, z: c[2], skin: head }, { y: c[1] - r * 0.6, rx: r * 0.8, rz: r * 0.84, z: c[2], skin: head }], M.Trim, 14)
    // rumah visor tua di dahi: pelindung yang menonjol, dengan dua sekrup di sisinya
    const cover = (R: number) => Array.from({ length: 5 }, (_, i) => Array.from({ length: 9 }, (_, j): V => { const az = -0.92 + (j / 8) * 1.84, el = 0.3 + (i / 4) * (0.62 - 0.12 * Math.abs(az)), q = Math.cos(el); return [Math.sin(az) * q * r * R, c[1] + Math.sin(el) * r * R, c[2] - Math.cos(az) * q * r * R * 1.04] })), O = cover(1.1), N = cover(0.9), f: { v: V[]; s: Skin[]; m: M }[] = [], four: Skin[] = [head, head, head, head]
    for (let i = 0; i < 4; i++) for (let j = 0; j < 8; j++) f.push({ v: [O[i][j], O[i][j + 1], O[i + 1][j + 1], O[i + 1][j]], s: four, m: M.Helmet }, { v: [N[i][j], N[i][j + 1], N[i + 1][j + 1], N[i + 1][j]], s: four, m: M.Trim })
    for (let j = 0; j < 8; j++) for (const i of [0, 4]) f.push({ v: [O[i][j], O[i][j + 1], N[i][j + 1], N[i][j]], s: four, m: M.Trim })
    for (let i = 0; i < 4; i++) for (const j of [0, 8]) f.push({ v: [O[i][j], O[i + 1][j], N[i + 1][j], N[i][j]], s: four, m: M.Trim })
    g.part(f, p => { const d = p.clone().sub(new THREE.Vector3(...c)); return new THREE.Vector3(...c).addScaledVector(d, r / d.length()) })
    for (const s of [1, -1]) { // tutup telinga bulat, pusatnya warna aksen
      const disc = (x: number, R: number): V[] => Array.from({ length: 10 }, (_, i): V => { const a = (i / 10) * Math.PI * 2; return [x * s, c[1] - 0.12 + Math.sin(a) * R, c[2] + 0.1 + Math.cos(a) * R] })
      g.slab(disc(r * 0.97, 0.27), [0.16, 0, 0], M.Trim, head); g.slab(disc(r * 0.97 + 0.09, 0.17), [0.08, 0, 0], M.Accent, head)
    }
  }

  // --- benda khas
  const CH = one(B.Chest)
  if (l.scarf) {
    g.tube([{ y: 4.64, z: 0.04, rx: 0.5, rz: 0.44, skin: CH }, { y: 4.76, z: 0.02, rx: 0.55, rz: 0.5, skin: CH }, { y: 4.93, z: 0.02, rx: 0.47, rz: 0.44, skin: [B.Chest, B.Neck, 0.4] }, { y: 5.03, z: 0.04, rx: 0.34, rz: 0.34, skin: [B.Chest, B.Neck, 0.7] }], M.Accent, 10, 0.2)
    g.tube([{ x: 0.2, y: 4.62, z: -0.46, rx: 0.13, rz: 0.08, skin: CH }, { x: 0.18, y: 4.82, z: -0.47, rx: 0.15, rz: 0.11, skin: CH }, { x: 0.14, y: 4.92, z: -0.42, rx: 0.1, rz: 0.08, skin: CH }], M.Accent, 6) // simpul
    g.tube([{ x: 0.24, y: 4.72, z: -0.48, rx: 0.11, rz: 0.05, skin: CH }, { x: 0.3, y: 4.42, z: -0.53, rx: 0.16, rz: 0.05, skin: CH }, { x: 0.33, y: 4.12, z: -0.55, rx: 0.17, rz: 0.035, skin: CH }], M.Accent, 6)
    // ujung belakang yang berkibar
    g.tube([{ x: -0.2, y: 4.86, z: 0.4, rx: 0.17, rz: 0.06, skin: [B.Chest, B.Tail, 0.4] }, { x: -0.22, y: 4.5, z: 0.45, rx: 0.2, rz: 0.05, skin: one(B.Tail) }, { x: -0.24, y: 4.15, z: 0.46, rx: 0.22, rz: 0.045, skin: [B.Tail, B.Tail2, 0.5] }, { x: -0.26, y: 3.72, z: 0.46, rx: 0.24, rz: 0.03, skin: one(B.Tail2) }], M.Accent, 6)
  }
  if (l.badge) { // sayap elang terentang
    const y = 4.2, z = -0.555 * k, x = -0.44 * w
    for (const s of [1, -1]) g.slab([[x, y - 0.045, z], [x + 0.1 * s, y - 0.02, z], [x + 0.25 * s, y + 0.075, z + 0.045], [x + 0.13 * s, y + 0.055, z], [x, y + 0.045, z]], [0, 0, 0.05], M.Metal, CH)
    g.slab([[x - 0.045, y + 0.05, z - 0.02], [x + 0.045, y + 0.05, z - 0.02], [x, y - 0.1, z - 0.02]], [0, 0, 0.05], M.Metal, CH)
  }
  if (l.photo) { // saku dada kiri, foto lama mengintip
    const x = -0.36 * w, z = -0.52 * k
    g.slab([[x - 0.15, 4.1, z - 0.005], [x + 0.13, 4.1, z - 0.005], [x + 0.13, 4.42, z + 0.05], [x - 0.15, 4.45, z + 0.05]], [0, 0, 0.03], M.White, CH)
    g.slab([[x - 0.19, 3.86, z], [x + 0.19, 3.86, z], [x + 0.19, 4.24, z], [x - 0.19, 4.24, z]], [0, 0, 0.09], M.Suit, CH); g.slab([[x - 0.2, 4.13, z - 0.03], [x + 0.2, 4.13, z - 0.03], [x + 0.2, 4.25, z - 0.03], [x - 0.2, 4.25, z - 0.03]], [0, 0, 0.07], M.Trim, CH)
  }

  const geo = new THREE.BufferGeometry(), set = (n: string, a: number[], s: number) => geo.setAttribute(n, new THREE.Float32BufferAttribute(a, s))
  set('position', g.pos, 3); set('normal', g.nrm, 3); set('aSoft', g.soft, 3); set('aMat', g.mat, 1); set('aSkin', g.skin, 3)
  return { geo, rig: { at, arm: [SY - 3.44, 3.44 - 2.5], leg: [2.92 - 1.58, Math.hypot(1.58 - 0.35, 0.05)], shoulder: SX, face } as Rig }
}
