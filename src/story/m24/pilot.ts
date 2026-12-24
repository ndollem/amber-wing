// Pilot uji 2.4: mengutamakan pembungkus dan pengejar Raka, menjawab cincin, mengikuti ajakan belok kiri, lalu pergi dan membalas salam.
import { clamp, type Input } from '../../flight'
import { wrap } from '../m11/course'
import { DOCK, type Hold } from './hold'

export interface Habit { at: number; spread: number; shake: number; /** jeda antartembakan (detik) */ slow: number; shoot: boolean; /** menolong Raka dan mengikuti ajakannya */ team: boolean; salute: boolean; /** berbalik ke Raka di babak C */ back?: boolean; /** detik antara melihat dan bertindak, seperti jempol di layar */ lag?: number }
export const HABITS: Record<string, Habit> = {
  rapi: { at: 0.5, spread: 0, shake: 0, slow: 0.8, shoot: true, team: true, salute: true }, biasa: { at: 0.55, spread: 0.45, shake: 0.22, slow: 2, shoot: true, team: true, salute: true }, goyah: { at: 0.6, spread: 0.9, shake: 0.42, slow: 3.4, shoot: true, team: true, salute: false },
  sendiri: { at: 0.55, spread: 0.45, shake: 0.22, slow: 2, shoot: true, team: false, salute: false }, balik: { at: 0.5, spread: 0.2, shake: 0.1, slow: 1.2, shoot: true, team: true, salute: false, back: true }, jempol: { at: 0.6, spread: 0.7, shake: 0.3, slow: 2.6, shoot: true, team: true, salute: false, lag: 0.28 }, kikuk: { at: 0.6, spread: 0.9, shake: 0.45, slow: 3.8, shoot: true, team: true, salute: false, lag: 0.42 }, damai: { at: 0.5, spread: 0.2, shake: 0.1, slow: 9, shoot: false, team: true, salute: false }, diam: { at: -1, spread: 0, shake: 0, slow: 1, shoot: true, team: true, salute: false },
}
export function makePilot(g: Hold, h: Habit, on: { roll: () => void; fire: () => void }, seed = 1) {
  let t = 0, r = seed * 7919, id: unknown = null, when = 0, wait = 1; const late: Input[] = []; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647
  return (dt: number): Input => {
    t += dt; const { f, shot } = g
    if (shot?.live && shot !== id) { id = shot; when = h.at + (rnd() - 0.5) * h.spread } if (shot?.live && h.at > 0 && shot.tti < when && !f.rollWait) on.roll()
    wait -= dt; if (h.shoot && g.lock >= 1 && wait < 0) { on.fire(); wait = h.slow }
    let x = DOCK.x + Math.cos(t * 0.3) * 520, z = DOCK.z + 150 + Math.sin(t * 0.3) * 520, y = 230, burner = false
    if (g.phase === 'C') { if (h.back && g.time < 60) { x = 8700; z = 6900 } else { x = 12800; z = 7600 } y = 260 }
    else {
      const list = g.foes.filter(e => e.state !== 'jatuh').map(e => ({ e, k: e.pos.distanceTo(f.pos) + (e.state === 'bungkus' ? -500 - (e.harm ? 700 : 0) : e.state === 'raka' ? (h.team ? -900 : 9e3) : 300) })).sort((a, b) => a.k - b.k)[0]?.e
      if (list && h.shoot) { const d = list.pos.distanceTo(f.pos), l = d / 230; if (d > 170) { x = list.pos.x + list.vel.x * l * 0.4; z = list.pos.z + list.vel.z * l * 0.4; y = Math.max(70, list.pos.y) } else { x = f.pos.x - Math.sin(f.yaw + 0.8) * 500; z = f.pos.z - Math.cos(f.yaw + 0.8) * 500 } burner = d > 1200 }
    }
    const e = wrap(Math.atan2(-(x - f.pos.x), -(z - f.pos.z)) - f.yaw), w = (k: number) => h.shake * Math.sin(t * k + seed) * Math.sin(t * k * 0.4 + seed * 2); let sx = clamp(-e * (h.lag ? 1.6 : 2.4) + w(2), -1, 1)
    if (h.team && g.call.left > 0 && g.call.left < 4.6) sx = -1; if (h.salute && g.greet > 1.2 && !g.replied) sx = g.steps % 2 ? 1 : -1
    const out = { x: sx, y: clamp((f.pos.y - y) / 80 + w(1.7), -1, 1), ax: 0, ay: 0, burner: burner && !shot, top: false, cockpit: false }
    if (!h.lag) return out; late.push(out); return late.length > h.lag / dt ? late.shift()! : late[0]
  }
}
