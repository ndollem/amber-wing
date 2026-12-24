// Pilot uji 1.3: roll mengikuti nada, flare kalau misilnya dua, dan mengejar Raka saat ia di depan.
import { clamp, type Input } from '../../flight'
import { wrap } from '../m11/course'
import type { Duel } from './duel'

export interface Habit { /** sisa waktu misil saat menekan Roll (detik), dan sebarannya */ at: number; spread: number; flare: boolean; chase: boolean; shake: number }
export const HABITS: Record<string, Habit> = { rapi: { at: 0.5, spread: 0, flare: true, chase: true, shake: 0 }, biasa: { at: 0.55, spread: 0.4, flare: true, chase: true, shake: 0.2 }, goyah: { at: 0.6, spread: 0.85, flare: true, chase: true, shake: 0.45 }, tanpaflare: { at: 0.55, spread: 0.3, flare: false, chase: true, shake: 0.2 }, diam: { at: -1, spread: 0, flare: false, chase: false, shake: 0 } }
export function makePilot(d: Duel, h: Habit, on: { roll: () => void; flare: () => void }, seed = 1) {
  let t = 0, id = -1, at = 0, r = seed * 7919, lured = 0
  const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647
  return (dt: number): Input => {
    t += dt; lured -= dt
    const { f } = d, n = d.near, live = d.shots.filter(s => s.live).length
    if (n && n.id !== id) { id = n.id; at = h.at + (rnd() - 0.5) * h.spread * 1.4 }
    if (h.flare && live > 1 && n!.tti < 1.6 && lured < 0 && d.flares) { on.flare(); lured = 2 }
    else if (n && h.at > 0 && n.tti < at && !f.rollWait) on.roll()
    let x = Math.sin(t * 0.5 + seed) * 0.5, y = clamp((f.pos.y - 230) / 200, -0.5, 0.5)
    if (h.chase && d.ahead) { const p = d.raka.pos, dx = p.x - f.pos.x, dz = p.z - f.pos.z, e = wrap(Math.atan2(-dx, -dz) - f.yaw); x = -e * 2; y = -(Math.atan2(p.y - f.pos.y, Math.hypot(dx, dz)) - f.pitch * 0.3) * 1.9 }
    const w = (a: number) => h.shake * Math.sin(t * a + seed) * Math.sin(t * a * 0.4 + seed * 2)
    return { x: clamp(x + w(2.2), -1, 1), y: clamp(y + w(1.8), -1, 1), ax: 0, ay: 0, burner: false, top: false, cockpit: false }
  }
}
