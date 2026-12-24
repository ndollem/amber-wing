// Jalur ngarai: kurva tertutup dari titik-titik di tune.ts, dan ukirannya di peta tinggi.
import { CELL, N, fbm, smooth, type Shape } from '../world'
import { GATE_GAP, POINTS, SHAPE, SLOT, SLOTS } from './tune'

const STEP = 5
const wrapAngle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))

function build() {
  const n = POINTS.length, fine: number[][] = []
  // Catmull-Rom tertutup; u = urutan titik, dari 0
  for (let i = 0; i < n; i++) for (let k = 0; k < 60; k++) {
    const t = k / 60, p = [-1, 0, 1, 2].map(d => POINTS[(i + d + n) % n])
    const cr = (j: number) => 0.5 * (2 * p[1][j] + (p[2][j] - p[0][j]) * t + (2 * p[0][j] - 5 * p[1][j] + 4 * p[2][j] - p[3][j]) * t * t + (3 * p[1][j] - p[0][j] - 3 * p[2][j] + p[3][j]) * t ** 3)
    fine.push([cr(0), cr(1), p[1][2] + (p[2][2] - p[1][2]) * t, i + t])
  }
  const m = fine.length, at = [0]
  for (let i = 0; i < m; i++) at.push(at[i] + Math.hypot(fine[(i + 1) % m][0] - fine[i][0], fine[(i + 1) % m][1] - fine[i][1]))
  const len = at[m], count = Math.round(len / STEP), step = len / count
  const x = new Float32Array(count), z = new Float32Array(count), half = new Float32Array(count), yaw = new Float32Array(count), bend = new Float32Array(count), tight = new Float32Array(count)
  for (let i = 0, j = 0; i < count; i++) {
    const s = i * step; while (at[j + 1] <= s) j++
    const t = (s - at[j]) / (at[j + 1] - at[j]), a = fine[j], b = fine[(j + 1) % m]
    x[i] = a[0] + (b[0] - a[0]) * t; z[i] = a[1] + (b[1] - a[1]) * t; half[i] = a[2] + (b[2] - a[2]) * t
  }
  for (let i = 0; i < count; i++) {
    const a = (i + count - 1) % count, b = (i + 1) % count
    yaw[i] = Math.atan2(-(x[b] - x[a]), -(z[b] - z[a])) // arah terbang: -sin(yaw), -cos(yaw)
    const d = Math.min(...SLOTS.map(q => Math.abs(i * step - q.s))), k = 1 - smooth(SLOT.flat, SLOT.flat + SLOT.taper, d)
    tight[i] = k; half[i] += (SLOT.half - half[i]) * k
  }
  // kelengkungan rata-rata 40 m; positif = belok kanan
  for (let i = 0; i < count; i++) bend[i] = -wrapAngle(yaw[(i + 4) % count] - yaw[(i + count - 4) % count]) / (8 * step)
  const wrap = (s: number) => ((s % len) + len) % len, idx = (s: number) => Math.round(wrap(s) / step) % count
  // gerbang 0 = garis mulai. Tiap celah punya gerbang sendiri (slot = nomornya), dan gerbang lain tidak boleh berdempetan dengannya.
  // Celah beruntun (jaraknya dekat dari celah sebelumnya) memakai gerbang celah pertama
  const gates: { s: number; slot: number }[] = [], own = SLOTS.map((q, k) => ({ s: q.s - SLOT.gate, slot: k })).filter((_, k) => !k || SLOTS[k].s - SLOTS[k - 1].s > 400), g = Math.round(len / GATE_GAP)
  for (let i = 0; i < g; i++) { const s = (i / g) * len; if (own.every(q => Math.abs(s - q.s) > GATE_GAP * 0.45) && SLOTS.every(q => Math.abs(s - q.s) > 180)) gates.push({ s, slot: -1 }) }
  gates.push(...own); gates.sort((a, b) => a.s - b.s)
  return {
    len, step, count, x, z, half, yaw, bend, tight, gates, wrap, idx,
    /** letak menyamping dari garis tengah pada titik jalur i; positif = kanan */
    side: (i: number, px: number, pz: number) => (px - x[i]) * Math.cos(yaw[i]) - (pz - z[i]) * Math.sin(yaw[i]),
    /** jarak a -> b searah terbang, -len/2..len/2 */
    gap: (a: number, b: number) => ((b - a + len * 1.5) % len) - len / 2,
    /** titik jalur terdekat di sekitar tebakan sebelumnya; hint < 0 = cari di semua */
    locate(px: number, pz: number, hint: number) {
      let best = 1e12, r = 0
      const from = hint < 0 ? 0 : hint - 30, to = hint < 0 ? count : hint + 31
      for (let q = from; q < to; q++) { const i = (q + count) % count, d = (x[i] - px) ** 2 + (z[i] - pz) ** 2; if (d < best) { best = d; r = i } }
      return r
    },
  }
}
export const route = build()
export type Route = typeof route

/** ukir ngarai ke dataran tinggi. Fungsi tinggi saja: tidak ada gua atau dinding menggantung */
export const carve: Shape = H => {
  const { count, x, z, half, tight } = route, R = 200, n2 = N * N
  const D = new Float32Array(n2).fill(1e9), near = new Int32Array(n2).fill(-1), r = Math.ceil(R / CELL)
  for (let q = 0; q < count; q++) {
    const ci = Math.round(x[q] / CELL), cj = Math.round(z[q] / CELL)
    for (let j = cj - r; j <= cj + r; j++) for (let i = ci - r; i <= ci + r; i++) {
      // jarak dikurangi setengah lebar: pertemuan bagian lebar dan sempit tetap mulus
      const k = ((j + N) % N) * N + ((i + N) % N), d = Math.hypot(i * CELL - x[q], j * CELL - z[q]) - half[q]
      if (d < D[k]) { D[k] = d; near[k] = q }
    }
  }
  const S = SHAPE
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const k = j * N + i, u = i / N, v = j / N
    const plateau = S.rim + 45 + 120 * fbm(u, v, 9, 4, 20) + 60 * Math.max(0, fbm(u, v, 5, 3, 30))
    const q = near[k]
    if (q < 0) { H[k] = Math.max(S.rim, plateau); continue }
    const t = tight[q], open = 1 - t
    // dinding tidak rata, lebih kasar di bagian lebar; di celah hampir lurus supaya adil
    const e = D[k] + (fbm(u, v, 48, 3, 45) * 0.32 + 0.02) * half[q] * open * 0.9
    if (e < 0) {
      const c = 1 + e / half[q] // 0 = tengah, 1 = kaki tebing
      H[k] = S.river + (S.floor - S.river) * smooth(0.3, 0.92, c) + fbm(u, v, 90, 2, 50) * 5 * c
      continue
    }
    const run = S.cliffRun - 6 * t, a = Math.min(1, e / run), ledge = S.ledge * open
    let h = S.floor + (S.cliff - S.floor) * (0.75 * a + 0.25 * smooth(0, 1, a)) + 14 * open * fbm(u, v, 60, 2, 52)
    h += smooth(run, run + ledge + 1, e) * 10
    const b = smooth(run + ledge, run + ledge + S.topRun, e)
    h += (S.rim - S.cliff - 10) * b
    H[k] = h + (Math.max(S.rim, plateau) - S.rim) * smooth(run + ledge + S.topRun, R - 40, e)
  }
}
