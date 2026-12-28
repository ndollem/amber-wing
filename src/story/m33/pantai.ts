// Dunia misi 3.3: laut badai, pelabuhan evakuasi, rel di tepi pantai, lembah desa di utara, dan puncak Fuji yang menembus awan. Tanpa DOM.
import { CELL, N, fbm, smooth, type Bare, type Shape } from '../../world'
import { makePath } from '../jalur'

/** rel kereta, dari stasiun pelabuhan ke timur sampai mulut terowongan */
const REL = makePath([[5500, 5960], [6100, 5950], [6800, 5890], [7600, 6020], [8400, 5650], [9200, 5720], [10000, 5150], [10900, 4850], [11700, 4600]])
export const { at: rel, long: PANJANG } = REL
export const TINGGI_REL = 27
/** pelabuhan, tempat jet mulai, lapisan awan, puncak Fuji, dan desa di lembah utara */
export const HARBOR = { x: 6000, z: 6170 }, MULAI = { x: 4700, z: 10900, yaw: -0.27 }, AWAN = 430, FUJI = { x: 4500, z: 3300 }, DESA = { x: 9550, z: 3750 }
/** tempat sandar feri: haluannya ke laut lepas (selatan) */
export const SANDAR: [x: number, z: number][] = [[5790, 6330], [5930, 6330], [6070, 6330], [6210, 6330], [6350, 6330]]
/** teluk yang diseberangi kereta di atas jembatan: dari s sampai s */
export const TELUK = [{ from: 1500, to: 2250 }, { from: 3300, to: 4150 }]
const railZ = (() => { const z = new Float32Array(1300); let k = 0; for (let i = 0; i < z.length; i++) { const x = i * 10; while (k < REL.path.length - 1 && REL.path[k].x < x) k++; z[i] = REL.path[k].z } return (x: number) => z[Math.min(z.length - 1, Math.max(0, Math.round(x / 10)))] })()
const sOf = (x: number) => { let a = 0, b = REL.path.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (REL.path[m].x < x) a = m; else b = m } return a * REL.step }
/** 0..1: di tengah teluk */
export const teluk = (s: number) => Math.max(0, ...TELUK.map(t => smooth(t.from, t.from + 170, s) * (1 - smooth(t.to - 170, t.to, s))))

/** tanpa pohon: pelabuhan, tepi rel, desa, dan Fuji yang gundul di atas */
export const gundul: Bare = (x, z) => Math.hypot(x - HARBOR.x, z - HARBOR.z) < 620 || (x > 5000 && Math.abs(railZ(x) - z) < 46) || Math.hypot(x - DESA.x, z - DESA.z) < 260 || Math.hypot(x - FUJI.x, z - FUJI.z) < 1500 || z < railZ(Math.max(x, 5500)) - 1050 || x < 4300 /* hutan di balik bukit tidak pernah terlihat */ || z > railZ(Math.max(x, 5500)) + 400
/** jarak ke garis pandang dari ujung rel ke desa: lembahnya terbuka ke laut */
const ruas = (x: number, z: number) => { const ax = 10250, az = 5050, dx = DESA.x - 160 - ax, dz = DESA.z - 420 - az, k = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - ax - dx * k, z - az - dz * k) }
export const pantai: Shape = H => {
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = i * CELL, z = j * CELL, u = i / N, v = j / N, n = fbm(u, v, 14, 4, 733), kasar = fbm(u, v, 60, 3, 734), s = x > 5520 ? sOf(x) : 0, e = railZ(x) + 75 + 40 * n * smooth(500, 1300, Math.abs(x - HARBOR.x)) - 420 * teluk(s) - z // meter ke darat
    const datar = 1 - smooth(420, 900, Math.hypot(x - HARBOR.x, z - HARBOR.z)), lembah = 1 - smooth(230, 760, ruas(x, z)), bukit = smooth(90, 1100, e) * (1 - datar) * (150 + 330 * Math.max(0, 0.55 + n) + 40 * kasar) * (1 - 0.9 * lembah) + 95 * lembah * smooth(500, 1500, e)
    let h = -40 + 54 * smooth(-50, 12, e) + bukit
    const d = Math.hypot(x - FUJI.x, z - FUJI.z); h = Math.max(h, -40 + 1850 * Math.pow(Math.max(0, 1 - d / 2500), 1.8) * (1 + 0.05 * kasar))
    H[j * N + i] = h
  }
  // pulau batu di laut selatan, di jalur masuk
  for (let k = 0; k < 26; k++) { const x = 3000 + ((k * 997) % 5600), z = 7300 + ((k * 613) % 4300), r = 40 + ((k * 31) % 46), top = 50 + ((k * 47) % 130), n = Math.ceil((r * 1.6) / CELL), ci = Math.round(x / CELL), cj = Math.round(z / CELL)
    for (let j = cj - n; j <= cj + n; j++) for (let i = ci - n; i <= ci + n; i++) if (i >= 0 && j >= 0 && i < N && j < N) { const d = Math.hypot(i * CELL - x, j * CELL - z) / r; if (d < 1.5) H[j * N + i] = Math.max(H[j * N + i], -40 + (top + 40) * (1 - smooth(0.4, 1.45, d))) } }
}
