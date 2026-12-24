// Pilot uji 2.3: mengikuti jalan yang aman, menjawab salam, miring di celah, dan menjawab cincin waktu pulang.
import { clamp, type Input } from '../../flight'
import { wrap } from '../m11/course'
import { at } from './karst'
import type { Sneak } from './sneak'

export interface Habit { at: number; spread: number; shake: number; /** bagian jarak pandang */ far: number; salute: boolean; tilt: boolean; high?: boolean; burner?: boolean; /** detik antara melihat dan bertindak, seperti jempol di layar */ lag?: number; /** memakai Rem saat penghalang dekat */ brake?: boolean }
export const HABITS: Record<string, Habit> = {
  rapi: { at: 0.5, spread: 0, shake: 0, far: 1, salute: true, tilt: true }, biasa: { at: 0.55, spread: 0.45, shake: 0.2, far: 0.85, salute: true, tilt: true }, telat: { at: 0.55, spread: 0.5, shake: 0.25, far: 0.6, salute: false, tilt: true }, lambat: { at: 0.6, spread: 0.8, shake: 0.35, far: 0.45, salute: false, tilt: true },
  ngebut: { at: 0.5, spread: 0.3, shake: 0.12, far: 1, salute: true, tilt: true, burner: true }, tegak: { at: 0.5, spread: 0, shake: 0, far: 1, salute: false, tilt: false }, tinggi: { at: 0.5, spread: 0, shake: 0, far: 1, salute: false, tilt: true, high: true }, jempol: { at: 0.6, spread: 0.7, shake: 0.3, far: 0.6, salute: false, tilt: true, lag: 0.28 }, kikuk: { at: 0.6, spread: 0.9, shake: 0.45, far: 0.5, salute: false, tilt: true, lag: 0.42 }, jempolRem: { at: 0.6, spread: 0.7, shake: 0.3, far: 0.6, salute: false, tilt: true, lag: 0.28, brake: true }, kikukRem: { at: 0.6, spread: 0.9, shake: 0.45, far: 0.5, salute: false, tilt: true, lag: 0.42, brake: true }, diam: { at: -1, spread: 0, shake: 0, far: 1, salute: false, tilt: true },
}
export function makePilot(e: Sneak, h: Habit, roll: () => void, seed = 1) {
  let t = 0, r = seed * 7919, id: unknown = null, when = 0; const late: Input[] = []; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647
  return (dt: number): Input => {
    t += dt; const { f, shot } = e
    if (shot?.live && shot !== id) { id = shot; when = h.at + (rnd() - 0.5) * h.spread } if (shot?.live && h.at > 0 && shot.tti < when && !f.rollWait) roll()
    const a = e.safeAt(e.s, h.far), p = at(e.s + e.dir * 62, a.lat), err = wrap(Math.atan2(-(p.x - f.pos.x), -(p.z - f.pos.z)) - f.yaw), w = (k: number) => h.shake * Math.sin(t * k + seed) * Math.sin(t * k * 0.4 + seed * 2)
    e.hold = h.tilt && a.tilt; e.brake = !!h.brake && e.tight > 0; let x = clamp(-err * (h.lag ? 1.5 : 3.2) + w(2.1), -1, 1)
    if (h.salute && e.fork >= 0 && !e.replied[e.fork] && e.steps < 3) x = e.steps % 2 ? 1 : -1
    const out = { x, y: clamp((f.pos.y - (h.high ? 90 : a.y)) / (h.lag ? 38 : 22) + w(1.7), -1, 1), ax: 0, ay: 0, burner: !!h.burner && !shot && !a.tilt, top: false, cockpit: false }
    if (!h.lag) return out; late.push(out); return late.length > h.lag / dt ? late.shift()! : late[0]
  }
}
