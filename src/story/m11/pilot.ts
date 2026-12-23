// Pilot uji untuk misi 1.1: menuju gerbang berikutnya seperti pemain, dengan jempol yang bisa terlambat dan goyah.
import { clamp, type Input } from '../../flight'
import { STRAIT, wrap } from './course'
import type { Race } from './race'

export interface Habit { /** detik keterlambatan jempol */ late: number; /** goyangan stick */ shake: number; strait: boolean; /** burner: 0 tidak pernah, 1 sampai hampir kepanasan, 2 asal tahan terus */ burn: 0 | 1 | 2 }
export const HABITS: Record<string, Habit> = {
  rapi: { late: 0.05, shake: 0, strait: true, burn: 1 }, biasa: { late: 0.15, shake: 0.12, strait: false, burn: 1 },
  pelan: { late: 0.2, shake: 0.15, strait: false, burn: 0 }, goyah: { late: 0.28, shake: 0.4, strait: true, burn: 1 }, ngawur: { late: 0.28, shake: 0.4, strait: true, burn: 2 },
}
export function makePilot(race: Race, h: Habit, seed = 1) {
  const queue: { t: number; x: number; y: number }[] = []
  let t = 0, burning = false, x = 0, y = 0
  return (dt: number): Input => {
    t += dt
    const { f, line: L } = race, g = L.gates[race.next], i = Math.min(L.n - 1, Math.round((race.s + 330) / 10))
    let tx = L.x[i], ty = L.y[i], tz = L.z[i]
    if (g && race.gateLeft < 900) { tx = g.x; ty = g.y; tz = g.z }
    if (race.next === 5 && h.strait && f.pos.z < STRAIT.to + 40) {
      ty = 80; tx = STRAIT.x; tz = f.pos.z < 3400 && f.pos.x > STRAIT.x + 140 ? 3300 : Math.max(3700, f.pos.z + 260)
    }
    const dist = Math.hypot(tx - f.pos.x, tz - f.pos.z), err = wrap(Math.atan2(-(tx - f.pos.x), -(tz - f.pos.z)) - f.yaw)
    queue.push({ t, x: clamp(-err * 2.4, -1, 1), y: clamp((-(ty - f.pos.y) / Math.max(120, dist)) * 2.2, -1, 1) })
    while (queue.length && queue[0].t <= t - h.late) { const q = queue.shift()!; x = q.x; y = q.y }
    burning = h.burn === 2 ? race.next >= 1 : h.burn === 1 && Math.abs(err) < 0.25 && !race.motor.cough && race.next >= 1 && (burning ? race.motor.heat < 0.82 : race.motor.heat < 0.15)
    const w = (a: number) => h.shake * Math.sin(t * a + seed * 1.7) * Math.sin(t * a * 0.37 + seed * 2.9)
    return { x: clamp(x + w(2.1), -1, 1), y: clamp(y + w(1.7), -1, 1), ax: 0, ay: 0, burner: burning, top: false, cockpit: false }
  }
}
