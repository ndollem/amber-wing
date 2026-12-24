// Pilot uji 1.4: menuju mercusuar yang menurutnya benar, menghindari karang sebisanya, terbang di bawah abu.
import { clamp, type Input } from '../../flight'
import { RUNWAY, STRAIT, wrap } from '../m11/course'
import { BEACONS, type Night } from './night'

export interface Habit { /** detik menghitung kilat sebelum berbelok */ think: number; /** peluang tertipu mercusuar palsu */ fooled: number; /** sejauh mana karang terlihat (m) */ see: number; shake: number; low: boolean }
export const HABITS: Record<string, Habit> = { rapi: { think: 2, fooled: 0, see: 420, shake: 0, low: true }, biasa: { think: 5, fooled: 0.25, see: 300, shake: 0.15, low: true }, goyah: { think: 8, fooled: 0.5, see: 200, shake: 0.4, low: false }, buta: { think: 3, fooled: 0, see: 0, shake: 0.1, low: true } }
export function makePilot(g: Night, h: Habit, seed = 1) {
  let t = 0, leg = -1, wait = 0, lie = -1, r = seed * 7919
  const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647
  return (dt: number): Input => {
    t += dt; wait -= dt; const { f } = g, tries = g.next * 100 + g.retries
    if (tries !== leg) { leg = tries; wait = g.next ? h.think : 0; lie = rnd() < h.fooled ? (g.next === 2 ? 5 : g.next === 3 ? 6 : -1) : -1 }
    if (lie >= 0 && Math.hypot(BEACONS[lie].x - f.pos.x, BEACONS[lie].z - f.pos.z) < 420) lie = -1
    let { x: tx, z: tz } = lie >= 0 ? BEACONS[lie] : g.goal
    if (g.next === 4 && f.pos.z < STRAIT.to) { tx = STRAIT.x; tz = f.pos.z < 3700 && Math.abs(f.pos.x - STRAIT.x) > 120 ? 3760 : f.pos.z + 260 }
    if (g.next === 5) { tz = RUNWAY.z; tx = f.pos.x < RUNWAY.start - 420 ? RUNWAY.start - 330 : RUNWAY.start + 600; if (f.pos.x > RUNWAY.start + 500) tx = RUNWAY.start - 1200 }
    let e = wrap(Math.atan2(-(tx - f.pos.x), -(tz - f.pos.z)) - f.yaw); if (wait > 0) e = 0.25
    const ux = -Math.sin(f.yaw), uz = -Math.cos(f.yaw); let near = h.see
    for (const k of g.rocks) { const dx = k.x - f.pos.x, dz = k.z - f.pos.z, along = ux * dx + uz * dz, side = Math.cos(f.yaw) * dx - Math.sin(f.yaw) * dz; if (along > 0 && along < near && Math.abs(side) < k.r + 40 && f.pos.y < k.h + 15) { near = along; e = side > 0 ? 0.6 : -0.6 } }
    const w = (a: number) => h.shake * Math.sin(t * a + seed) * Math.sin(t * a * 0.4 + seed * 2), y = h.low ? (g.next === 5 ? 95 : 88) : 140
    return { x: clamp(-e * 2.2 + w(2), -1, 1), y: clamp((f.pos.y - y) / 60 + w(1.6), -1, 1), ax: 0, ay: 0, burner: false, top: false, cockpit: false }
  }
}
