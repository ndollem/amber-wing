// Kampung dan bangunan akademi. Petanya sama untuk 1.1 sampai 1.4 dan 2.4; 1.5 memakai peta lain dan hanya bangunan akademinya.
import { kampung, rencana } from '../../bangunan'
import type { Aturan } from '../../bangunan/letak'
import type { Bare } from '../../world'
import { BEACH } from '../m12/range'
import { BEACONS } from '../m14/night'
import { RUNWAY as R, STRAIT, raceGap, toPath } from './course'

const tetap: Aturan['tetap'] = [...[0, 1, 2, 3].map(i => ({ kind: 'hanggar' as const, x: R.x - 470 + i * 88, y: R.y, z: R.z - 134, yaw: Math.PI, seed: i === 3 ? 0.71 : 0.55 })), { kind: 'menara', x: R.x - 90, y: R.y, z: R.z - 128, yaw: Math.PI, seed: 0.2 }]
/** jalur terbang malam 1.4: landasan, lima mercusuar, lalu pulang */
const MALAM: [number, number][] = [[9900, 6900], ...BEACONS.slice(0, 5).map((b): [number, number] => [b.x, b.z]), [R.start, R.z]]
const pulau: Aturan = {
  utama: { n: 9, di: (x, z) => { const d = raceGap(x, z); return d > 170 && d < 430 } },
  // jauh dari jalur yang dilewati rendah (balapan, malam, lapangan tembak), lapangan terbang, dan selat. Tanpa mercusuar: letaknya bagian dari cerita 1.4
  ok(x, z, kind) {
    if (kind === 'mercusuar') return false
    if (Math.abs(x - R.x) < R.half + 420 && Math.abs(z - R.z) < 330) return false
    if (Math.abs(x - STRAIT.x) < 620 && z > STRAIT.from - 500 && z < STRAIT.to + 500) return false
    if (x > BEACH.from - 300 && x < BEACH.to + 300 && z > BEACH.north - 250 && z < BEACH.shore + 500) return false
    if (BEACONS.some(b => Math.hypot(b.x - x, b.z - z) < 260)) return false
    const low = kind === 'rumah' || kind === 'kapal'
    return raceGap(x, z) > (low ? 85 : 170) && toPath(x, z, MALAM) > (low ? 110 : 190)
  },
}
/** panggil sekali untuk tiap dunia yang dimuat */
export const denah = (bare: Bare) => rencana({ ...(kampung() ? pulau : { ok: () => false }), tetap }, bare)
/** hanya hanggar dan menara akademi */
export const lapangan = (bare: Bare) => rencana({ ok: () => false, tetap }, bare)
