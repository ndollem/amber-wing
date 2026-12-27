// Pilot uji 3.2: mengikuti fjord dengan belokan halus, menjauhkan beban dari karang, dan mengayun tepat waktu.
import { clamp, type Input } from '../../flight'
import { wrap } from '../m11/course'
import { at, type Tow } from './fjord'

export interface Habit { shake: number; lag: number; /** kerasnya belokan */ hard: number; /** sisa detik saat menekan Ayun, dan sebarannya; -1 = tidak pernah */ at: number; spread: number; /** tidak menghindari karang */ buta?: boolean }
export const HABITS: Record<string, Habit> = { rapi: { shake: 0, lag: 0, hard: 2, at: 0.5, spread: 0 }, biasa: { shake: 0.2, lag: 0.12, hard: 2, at: 0.55, spread: 0.4 }, jempol: { shake: 0.3, lag: 0.28, hard: 1.6, at: 0.6, spread: 0.6 }, kikuk: { shake: 0.45, lag: 0.42, hard: 1.8, at: 0.6, spread: 0.9 }, kasar: { shake: 0.2, lag: 0.15, hard: 8, at: 0.55, spread: 0.4 }, lupa: { shake: 0.2, lag: 0.2, hard: 2, at: -1, spread: 0 }, lurus: { shake: 0.1, lag: 0.1, hard: 2, at: 0.5, spread: 0.2, buta: true } }
export function makePilot(e: Tow, h: Habit, swing: () => void, seed = 1) {
  let t = 0, r = seed * 7919, id: unknown = null, when = 0; const late: Input[] = [], rnd = () => (r = (r * 16807) % 2147483647) / 2147483647
  return (dt: number): Input => {
    t += dt; const { f, shot } = e; if (shot?.live && shot !== id) { id = shot; when = h.at + (rnd() - 0.5) * h.spread } if (shot?.live && h.at > 0 && shot.tti < when) swing()
    const p = at(e.s + 170, h.buta ? 0 : e.safeAt(e.s + 60)), w = (k: number) => h.shake * Math.sin(t * k + seed) * Math.sin(t * k * 0.4 + seed * 2), out = { x: clamp(-wrap(Math.atan2(-(p.x - f.pos.x), -(p.z - f.pos.z)) - f.yaw) * h.hard + w(1.6), -1, 1), y: w(1.3) * 0.6, ax: 0, ay: 0, burner: false, top: false, cockpit: false }
    late.push(out); return h.lag && late.length > h.lag / dt ? late.shift()! : h.lag ? late[0] : late.pop()!
  }
}
