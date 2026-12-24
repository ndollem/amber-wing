// Labirin karst di misi 2.3: jalur air berkelok di antara pulau batu, persimpangan, celah sempit, dan laguna. Tanpa DOM.
// s = meter di sepanjang jalur, lat = meter ke kanan. Jalan pulang memakai jalur yang sama, terbalik.
import * as THREE from 'three'
import { CELL, N, fbm, rng, smooth, type Shape } from '../../world'

const POINTS: [x: number, z: number][] = [[1900, 9700], [2700, 9150], [3600, 8900], [4500, 9150], [5350, 8800], [5800, 7950], [5250, 7250], [4300, 7300], [3400, 7050], [3050, 6200], [3650, 5450], [4600, 5400], [5500, 5850], [6400, 5700], [6900, 4850], [6500, 4000], [6750, 3100], [7600, 2750], [8450, 2900]]
export const STEP = 10
export const path = (() => {
  const c = new THREE.CatmullRomCurve3(POINTS.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal'), n = Math.floor(c.getLength() / STEP), p = c.getSpacedPoints(n)
  return p.map((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(n, i + 1)]; return { x: q.x, z: q.z, yaw: Math.atan2(-(b.x - a.x), -(b.z - a.z)) } })
})()
export const LONG = (path.length - 1) * STEP
/** persimpangan: pulau panjang membelah jalur. side = sisi yang dipilih Raka (1 kanan, -1 kiri) */
export const FORKS = [{ s: 2550, side: 1 }, { s: 6050, side: -1 }, { s: 10700, side: 1 }].map(f => ({ ...f, long: 300, wide: 66 }))
/** celah yang hanya muat kalau miring */
export const CRACK = { s: 8250, half: 3, long: 70 }
export const LAGOON = { x: path[path.length - 1].x, z: path[path.length - 1].z, r: 640 }
/** batu tunggal di tengah jalur */
export const STACKS: { s: number; lat: number; r: number }[] = [{ s: 1250, lat: -20, r: 20 }, { s: 3700, lat: 4, r: 22 }, { s: 4350, lat: -30, r: 20 }, { s: 4700, lat: 28, r: 20 }, { s: 7150, lat: -6, r: 22 }, { s: 7500, lat: 32, r: 18 }, { s: 9300, lat: -28, r: 20 }, { s: 11900, lat: 24, r: 20 }, { s: 12250, lat: -26, r: 20 }]
/** jembatan batu alami: harus lewat di bawahnya */
export const ARCHES = [{ s: 1500, y: 40 }, { s: 3350, y: 36 }, { s: 7800, y: 40 }, { s: 9500, y: 36 }, { s: 12600, y: 38 }]

/** setengah lebar air di titik s */
export function half(s: number) {
  let h = 60 + 8 * Math.sin(s / 310)
  for (const f of FORKS) { h = Math.max(h, 60 + 58 * smooth(f.s - 900, f.s - 760, s) * (1 - smooth(f.s - 300, f.s - 200, s))); h += (182 - h) * smooth(f.s - f.long - 320, f.s - f.long - 80, s) * (1 - smooth(f.s + f.long + 80, f.s + f.long + 320, s)) }
  h += (CRACK.half - h) * smooth(CRACK.s - CRACK.long - 60, CRACK.s - CRACK.long + 10, s) * (1 - smooth(CRACK.s + CRACK.long - 10, CRACK.s + CRACK.long + 60, s))
  return h
}
export function at(s: number, lat = 0) {
  const u = Math.min(path.length - 1.001, Math.max(0, s / STEP)), i = Math.floor(u), k = u - i, a = path[i], b = path[i + 1], d = Math.atan2(Math.sin(b.yaw - a.yaw), Math.cos(b.yaw - a.yaw)), yaw = a.yaw + d * k, over = s < 0 ? s : s > LONG ? s - LONG : 0
  return { x: a.x + (b.x - a.x) * k + Math.cos(yaw) * lat - Math.sin(yaw) * over, z: a.z + (b.z - a.z) * k - Math.sin(yaw) * lat - Math.cos(yaw) * over, yaw }
}
/** letak di jalur, dicari di sekitar titik terakhir */
export function locate(x: number, z: number, near: number) {
  let best = 1e18, k = 0; const c = Math.round(near / STEP)
  for (let i = Math.max(0, c - 7); i <= Math.min(path.length - 1, c + 7); i++) { const d = (path[i].x - x) ** 2 + (path[i].z - z) ** 2; if (d < best) { best = d; k = i } }
  const p = path[k], dx = x - p.x, dz = z - p.z; const along = -Math.sin(p.yaw) * dx - Math.cos(p.yaw) * dz, edge = k === 0 || k === path.length - 1 ? 1e4 : 9
  return { s: k * STEP + Math.min(edge, Math.max(-edge, along)), lat: Math.cos(p.yaw) * dx - Math.sin(p.yaw) * dz, yaw: p.yaw }
}

export const karst: Shape = H => {
  // jarak tiap petak ke jalur, dihitung hanya di sekitar jalur
  const D = new Float32Array(N * N).fill(1e9), S = new Float32Array(N * N), L = new Float32Array(N * N), R = 340, rc = Math.ceil(R / CELL)
  for (let p = 0; p < path.length; p++) {
    const q = path[p], ci = Math.round(q.x / CELL), cj = Math.round(q.z / CELL)
    for (let j = cj - rc; j <= cj + rc; j++) for (let i = ci - rc; i <= ci + rc; i++) { if (i < 0 || j < 0 || i >= N || j >= N) continue; const dx = i * CELL - q.x, dz = j * CELL - q.z, d = Math.hypot(dx, dz), k = j * N + i; if (d < D[k]) { D[k] = d; S[k] = p * STEP; L[k] = Math.cos(q.yaw) * dx - Math.sin(q.yaw) * dz } }
  }
  // menara batu: satu di tiap petak, sebagian kosong
  const P = 158, M = Math.floor(N * CELL / P), r = rng(31), T = Array.from({ length: M * M }, () => [r(), r(), r(), r()])
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const k = j * N + i, x = i * CELL, z = j * CELL, u = i / N, v = j / N, rough = fbm(u, v, 70, 3, 210), big = fbm(u, v, 7, 3, 220), a = Math.floor(x / P), b = Math.floor(z / P); let h = -30 + 14 * big
    const lag = Math.hypot(x - LAGOON.x, z - LAGOON.z), region = 1 - smooth(4300, 5600, Math.hypot(x - 5300, z - 5900))
    for (let q = b - 1; q <= b + 1; q++) for (let p = a - 1; p <= a + 1; p++) {
      const t = T[(((q % M) + M) % M) * M + (((p % M) + M) % M)]; if (t[2] > 0.3 + 0.62 * region) continue
      const cx = (p + 0.2 + t[0] * 0.6) * P, cz = (q + 0.2 + t[1] * 0.6) * P, rad = 40 + 36 * t[3], c = Math.hypot(x - cx, z - cz) * (1 + rough * 0.7) / rad, top = 78 + 92 * t[2] * (0.6 + 0.7 * t[3])
      if (c < 1.25) h = Math.max(h, top * (1 - smooth(0.62, 1.16, c)) * (1 - 0.16 * c * c) - 24 * smooth(0.9, 1.25, c))
    }
    const d = Math.abs(L[k]) < R && D[k] < 1e8 ? D[k] : 1e9
    if (d < R) {
      const w = half(S[k]), near = 1 - smooth(CRACK.long + 10, CRACK.long + 110, Math.abs(S[k] - CRACK.s)), edge = (near && d < 60 ? Math.abs(L[k]) : d) + rough * 22 * (1 - near) // dinding celah lurus, supaya adil
      // dinding di kedua sisi supaya jalurnya jelas, lalu air di tengahnya
      h = Math.max(h, (92 + 60 * rough + 30 * big) * smooth(w + 2, w + 26, edge) * (1 - smooth(w + 74, w + 120, edge)))
      h = -26 + (h + 26) * smooth(w - 4, w + 20, edge)
      for (const f of FORKS) { const q = Math.hypot(L[k] / f.wide, (S[k] - f.s) / f.long) + rough * 0.16; if (q < 1.15) h = Math.max(h, (112 + 70 * rough) * (1 - smooth(0.72, 1.06, q)) - 20 * smooth(0.95, 1.15, q)) }
      for (const c of STACKS) { const q = Math.hypot(L[k] - c.lat, S[k] - c.s) / c.r; if (q < 1.5) h = Math.max(h, 96 * (1 - smooth(0.7, 1.25, q)) - 20 * smooth(1, 1.5, q)) }
    }
    if (lag < LAGOON.r + 240) { const e = lag + rough * 60, ring = 120 * smooth(LAGOON.r - 6, LAGOON.r + 30, e) * (1 - smooth(LAGOON.r + 120, LAGOON.r + 230, e)); if (d > half(S[k]) + 10) h = Math.max(lag < LAGOON.r ? -30 : h, ring - 20); if (lag < LAGOON.r) h = Math.min(h, -9 - 14 * smooth(LAGOON.r, LAGOON.r - 160, lag)) }
    H[k] = h
  }
}
