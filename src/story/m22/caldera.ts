// Kaldera di misi 2.2: dinding melingkar, lautan pasir, gunung beralur di tengah, dan kawah yang mengepul. Tanpa DOM.
import { CELL, N, fbm, islands, smooth, type Shape } from '../../world'

/** pusat kaldera, jari-jari lantai pasir, dan tinggi lantainya */
export const RIM = { x: 6144, z: 6144, r: 3450, floor: 34 }
/** gunung beralur (tidak berasap), dan kawah yang mengepul */
export const CONE = { x: 6250, z: 6650, r: 520, h: 268 }, CRATER = { x: 5450, z: 5850, r: 560, lip: 250, h: 168, bowl: 70 }
/** kolom uap di atas kawah */
export const STEAM = { r: 175, low: 90, high: 430 }
/** jalur pesawat angkut: ke utara, melewati celah rendah di dinding selatan dan utara */
export const LANE = { x: 7450, from: 9560, to: 2560, y: 268 }
export const LONG = LANE.from - LANE.to

export const caldera: Shape = H => {
  islands(H)
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = i * CELL, z = j * CELL, k = j * N + i, u = i / N, v = j / N, dx = x - RIM.x, dz = z - RIM.z, a = Math.atan2(dz, dx), rough = fbm(u, v, 22, 4, 150), d = Math.hypot(dx, dz) + rough * 260
    if (d > RIM.r + 1900) continue
    // dinding: curam di dalam, landai di luar, dengan dua celah untuk pesawat angkut
    const gap = Math.max(1 - smooth(300, 760, Math.abs(x - LANE.x)), 0) * smooth(1200, 2400, Math.abs(dz)), crest = 372 + 120 * fbm(u, v, 9, 3, 170) - 190 * gap, ribs = 26 * Math.abs(Math.sin(a * 46 + rough * 9))
    const wall = smooth(RIM.r - 60, RIM.r + 330, d), out = smooth(RIM.r + 420, RIM.r + 1800, d)
    let h = RIM.floor + 5 * fbm(u, v, 60, 3, 160) + 9 * smooth(RIM.r - 900, RIM.r, d) + (crest - RIM.floor - ribs * (1 - smooth(0.7, 1, wall))) * wall
    h += (Math.max(H[k], 24) - h) * out
    const c = Math.hypot(x - CONE.x, z - CONE.z), ca = Math.atan2(z - CONE.z, x - CONE.x)
    if (c < CONE.r) { const q = 1 - c / CONE.r; h = Math.max(h, RIM.floor + CONE.h * Math.min(1, q * 1.28) ** 1.12 - 24 * Math.abs(Math.sin(ca * 11 + rough * 3)) * Math.sin(Math.PI * Math.min(1, q * 1.1)) - 26 * smooth(0.86, 1, q)) }
    const w = Math.hypot(x - CRATER.x, z - CRATER.z) + rough * 60
    if (w < CRATER.r) h = w > CRATER.lip ? Math.max(h, RIM.floor + (CRATER.h - RIM.floor) * (1 - smooth(CRATER.lip, CRATER.r, w)) + 10 * rough) : CRATER.bowl + (CRATER.h - CRATER.bowl) * smooth(70, CRATER.lip, w)
    H[k] = h
  }
}
/** lantai pasir dan kedua gunung gundul; pohon hanya di luar dinding */
export const barren = (x: number, z: number) => Math.hypot(x - RIM.x, z - RIM.z) < RIM.r + 260
