// Jalur misi 1.1: bentuk tanah (landasan, selat, lembah), delapan gerbang, dan garis balap yang diikuti para senior.
// Semua letak dalam meter dunia. yaw 0 = ke -z (utara di peta), berputar ke kiri.
import * as THREE from 'three'
import { clamp } from '../../flight'
import { CELL, N, fbm, heightAt, islands, smooth, type Shape } from '../../world'

/** landasan akademi, lepas landas ke +x */
export const RUNWAY = { x: 8950, z: 6700, half: 640, wide: 21, y: 44, start: 8420 }
/** selat jalan pintas: lurus sepanjang z, sumbunya di x */
export const STRAIT = { x: 7850, from: 4180, to: 4920, half: 38, rim: 265 }

/** lembah lebar yang dilewati jalan biasa */
const VALLEY: [number, number][] = [[7420, 3420], [7120, 3900], [7010, 4400], [7090, 4900], [7350, 5350]]

export function toPath(x: number, z: number, path: [number, number][]) {
  let best = 1e9
  for (let i = 0; i + 1 < path.length; i++) {
    const [ax, az] = path[i], [bx, bz] = path[i + 1], ux = bx - ax, uz = bz - az, t = clamp(((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz), 0, 1)
    best = Math.min(best, Math.hypot(x - ax - ux * t, z - az - uz * t))
  }
  return best
}

export const academy: Shape = H => {
  islands(H)
  const mix = (a: number, b: number, t: number) => a + (b - a) * t
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = i * CELL, z = j * CELL, k = j * N + i
    let h = H[k]
    // lapangan rata di sekitar landasan
    const rx = Math.max(0, Math.abs(x - RUNWAY.x) - RUNWAY.half - 90), rz = Math.max(0, Math.abs(z - RUNWAY.z) - 130), pad = 1 - smooth(0, 330, Math.hypot(rx, rz))
    if (pad > 0) h = mix(h, RUNWAY.y - 1, Math.min(1, pad * 1.15))
    if (x > 6400 && x < 8700 && z > 3000 && z < 5700) {
      const v = toPath(x, z, VALLEY)
      if (v < 420) h = mix(Math.min(h, 26), h, smooth(120, 420, v))
      // punggung bukit, lalu selatnya dibelah sampai di bawah laut
      const rough = fbm(i / N, j / N, 40, 3, 120), dx = Math.abs(x - STRAIT.x), end = Math.max(STRAIT.from - z, z - STRAIT.to, 0) + 120 * Math.max(0, rough)
      if (dx < 520 && end < 420) {
        const wall = (1 - smooth(150, 430, dx + rough * 260)) * (1 - smooth(-10, 150, end))
        h = Math.max(h, mix(h, STRAIT.rim + 130 * rough, wall))
        h = mix(Math.min(h, -20), h, Math.max(smooth(STRAIT.half + 4, STRAIT.half + 52, dx - 12 - 40 * rough), smooth(240, 420, end)))
      }
    }
    H[k] = h
  }
}

/** lapangan terbang dan apron bebas pohon */
export const cleared = (x: number, z: number) => Math.abs(x - RUNWAY.x) < RUNWAY.half + 90 && z > RUNWAY.z - 175 && z < RUNWAY.z + 85

export interface Gate { x: number; z: number; /** tengah bukaan */ y: number; /** arah lewat */ yaw: number; /** jarak di garis balap */ s: number }
export const GATE = { half: 62, high: 46 }

/** titik garis balap; g = nomor gerbang (0..7), F = finis */
const POINTS: [x: number, z: number, y: number, tag?: number | 'F'][] = [
  [RUNWAY.start, RUNWAY.z, RUNWAY.y + 4], [9000, 6700, 50], [9500, 6715, 95], [10000, 6930, 130],
  [10560, 7180, 120, 0], [11020, 6830, 120], [11130, 6150, 130, 1], [10990, 5450, 105], [10830, 4800, 135, 2], [10380, 4150, 190],
  [9620, 3620, 120, 3], [8900, 3060, 140], [8330, 2800, 115, 4], [7760, 2880, 110], [7370, 3330, 95], [7120, 3900, 88], [7015, 4400, 85], [7090, 4900, 88],
  [7560, 5560, 86, 5], [7730, 6060, 95], [7570, 6640, 100, 6], [7650, 7230, 85], [8220, 7560, 80, 7], [8800, 7560, 62], [9350, 7530, 55, 'F'], [10000, 7480, 90], [10700, 7450, 150], [11600, 7450, 180],
]
/** jarak mendatar ke garis balap */
export const raceGap = (x: number, z: number) => toPath(x, z, POINTS.map(p => [p[0], p[1]]))

export const STEP = 10
export interface Line { n: number; x: Float32Array; y: Float32Array; z: Float32Array; yaw: Float32Array; /** kelengkungan bertanda: + = ke kiri */ bend: Float32Array; /** 0 lurus .. 1 tikungan */ corner: Float32Array; gates: Gate[]; finish: number }
export const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))

/** dipanggil sesudah buildWorld(academy), karena tinggi garis mengikuti tanah */
export function makeLine(): Line {
  const curve = new THREE.CatmullRomCurve3(POINTS.map(p => new THREE.Vector3(p[0], p[2], p[1])), false, 'centripetal')
  curve.arcLengthDivisions = 4000
  const len = curve.getLength(), n = Math.floor(len / STEP), F = () => new Float32Array(n), v = new THREE.Vector3(), s = (i: number) => Math.min(n - 1, Math.max(0, i))
  const L: Line = { n, x: F(), y: F(), z: F(), yaw: F(), bend: F(), corner: F(), gates: [], finish: 0 }
  for (let i = 0; i < n; i++) { curve.getPointAt((i * STEP) / len, v); L.x[i] = v.x; L.y[i] = v.y; L.z[i] = v.z }
  for (let i = 0; i < n; i++) { const a = s(i - 1), b = s(i + 1); L.yaw[i] = Math.atan2(-(L.x[b] - L.x[a]), -(L.z[b] - L.z[a])) }
  for (let i = 0; i < n; i++) L.bend[i] = wrap(L.yaw[s(i + 4)] - L.yaw[s(i - 4)]) / (8 * STEP)
  for (let i = 0; i < n; i++) { let m = 0; for (let k = -8; k <= 8; k++) m += Math.abs(L.bend[s(i + k)]) / 17; L.corner[i] = smooth(1 / 1500, 1 / 380, m) }
  // jangan pernah masuk tanah: ambil tanah tertinggi di sekitar, lalu haluskan (landasan dikecualikan)
  const up = L.y.slice()
  for (let i = 110; i < n; i++) for (let k = -14; k <= 14; k++) up[i] = Math.max(up[i], heightAt(L.x[s(i + k)], L.z[s(i + k)]) + 62 - Math.abs(k) * 1.5)
  for (let i = 110; i < n; i++) { let m = 0; for (let k = -9; k <= 9; k++) m += up[s(i + k)] / 19; L.y[i] = m }
  for (const [x, z, y, tag] of POINTS) {
    if (tag === undefined) continue
    let at = 0, best = 1e9
    for (let i = 0; i < n; i++) { const d = Math.hypot(L.x[i] - x, L.z[i] - z); if (d < best) { best = d; at = i } }
    if (tag === 'F') L.finish = at * STEP
    else L.gates.push({ x, z, y: Math.max(y, L.y[at]), yaw: L.yaw[at], s: at * STEP })
  }
  return L
}
