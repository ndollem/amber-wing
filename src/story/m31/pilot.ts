// Pilot uji 3.1: mengikuti jalan yang aman, menunggu, masuk celah saat dipanggil, menghindari longsor, dan miring di celah sempit.
import { clamp, type Input } from '../../flight'
import { wrap } from '../m11/course'
import { GAP, at, type Pass } from './pass'

export interface Habit { shake: number; /** detik antara melihat dan bertindak, seperti jempol di layar */ lag: number; tilt: boolean; /** masuk celah sebelum dipanggil */ early?: boolean; /** detik sesudah bunyi sampai bergerak; -1 = tidak pernah menyentuh layar saat menunggu */ go: number; brake?: boolean; /** terbang setinggi mungkin, lurus di tengah */ tinggi?: boolean }
export const HABITS: Record<string, Habit> = { rapi: { shake: 0, lag: 0, tilt: true, go: 0.5 }, biasa: { shake: 0.2, lag: 0.12, tilt: true, go: 2 }, jempol: { shake: 0.3, lag: 0.28, tilt: true, go: 3 }, kikuk: { shake: 0.45, lag: 0.42, tilt: true, go: 6 }, kikukRem: { shake: 0.45, lag: 0.42, tilt: true, go: 6, brake: true }, terburu: { shake: 0.2, lag: 0.15, tilt: true, early: true, go: 0 }, bengong: { shake: 0.2, lag: 0.2, tilt: true, go: -1 }, tinggi: { shake: 0.1, lag: 0.12, tilt: true, go: 1, tinggi: true }, tegak: { shake: 0.1, lag: 0.1, tilt: false, go: 2 } }
export function makePilot(e: Pass, h: Habit, seed = 1) {
  let t = 0, called = 0; const late: { i: Input; hold: boolean }[] = []
  return (dt: number): Input => {
    t += dt; const { f } = e, w = (k: number) => h.shake * Math.sin(t * k + seed) * Math.sin(t * k * 0.4 + seed * 2), out: Input = { x: 0, y: 0, ax: 0, ay: 0, burner: false, top: false, cockpit: false }
    called = e.phase === 'tunggu' && e.blip ? called + dt : 0; let hold = false
    if (e.phase === 'tunggu') { if ((h.early && e.wt > 3) || (h.go >= 0 && called > h.go)) { const m = at(GAP + 60); out.x = clamp(-wrap(Math.atan2(-(m.x - f.pos.x), -(m.z - f.pos.z)) - f.yaw) * 2, -1, 1) } else out.x = Math.abs(w(1.3)) > 0.1 ? w(1.3) : 0 }
    else { const a = h.tinggi ? { ...e.safeAt(e.s + 40), lat: 0, y: e.crack < 500 ? 56 : 400 } : e.safeAt(e.s + 40), p = at(e.s + 115, a.lat); out.x = clamp(-wrap(Math.atan2(-(p.x - f.pos.x), -(p.z - f.pos.z)) - f.yaw) * (h.lag > 0.2 ? 1.5 : 2.6) + w(2.1), -1, 1); out.y = clamp((f.pos.y - a.y) / 40 + w(1.7), -1, 1); hold = h.tilt && e.safeAt(e.s).tilt; e.brake = !!h.brake && e.tight > 0 }
    late.push({ i: out, hold }); const n = h.lag > 0 && late.length > h.lag / dt ? late.shift()! : h.lag ? late[0] : late.pop()!; e.hold = n.hold; return n.i
  }
}
