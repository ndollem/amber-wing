// Kampung dan bangunan akademi untuk 1.1, 1.2, dan 1.3. Masih contoh: hanya tampil dengan ?bangunan=1.
import { bangunan, rencana } from '../../bangunan'
import type { Aturan } from '../../bangunan/letak'
import type { Bare } from '../../world'
import { BEACH } from '../m12/range'
import { RUNWAY as R, STRAIT, raceGap } from './course'

const aturan: Aturan = {
  utama: { n: 9, di: (x, z) => { const d = raceGap(x, z); return d > 170 && d < 430 } },
  // jauh dari garis balap yang dilewati rendah, lapangan terbang, selat, dan lapangan tembak. Tanpa mercusuar: di akademi letaknya bagian dari cerita 1.4
  ok(x, z, kind) {
    if (kind === 'mercusuar') return false
    if (Math.abs(x - R.x) < R.half + 420 && Math.abs(z - R.z) < 330) return false
    if (Math.abs(x - STRAIT.x) < 620 && z > STRAIT.from - 500 && z < STRAIT.to + 500) return false
    if (x > BEACH.from - 300 && x < BEACH.to + 300 && z > BEACH.north - 250 && z < BEACH.shore + 500) return false
    return raceGap(x, z) > (kind === 'rumah' || kind === 'kapal' ? 85 : 170)
  },
  tetap: [...[0, 1, 2, 3].map(i => ({ kind: 'hanggar' as const, x: R.x - 470 + i * 88, y: R.y, z: R.z - 134, yaw: Math.PI, seed: i === 3 ? 0.71 : 0.55 })), { kind: 'menara', x: R.x - 90, y: R.y, z: R.z - 128, yaw: Math.PI, seed: 0.2 }],
}
export const denah = (bare: Bare) => (bangunan() ? rencana(aturan, bare) : undefined)
