// Pilot uji 2.2: menembak yang ada di depan, menjawab cincin, dan (kalau pintar) membawa mereka ke uap kawah.
import { clamp, type Input } from '../../flight'
import { wrap } from '../m11/course'
import type { Airlift } from './airlift'
import { CRATER } from './caldera'

export interface Habit { at: number; spread: number; shake: number; shoot: boolean; /** pancing = menjauh lalu ke kawah saat menyembur; jauh = hanya menjauh; dekat = menempel di rombongan; kabur = terbang sejauh mungkin */ plan: 'pancing' | 'jauh' | 'dekat' | 'kabur'; /** detik ragu sebelum menjauh */ doubt: number }
export const HABITS: Record<string, Habit> = {
  rapi: { at: 0.5, spread: 0, shake: 0, shoot: true, plan: 'pancing', doubt: 1 }, biasa: { at: 0.55, spread: 0.45, shake: 0.2, shoot: true, plan: 'pancing', doubt: 6 }, goyah: { at: 0.6, spread: 0.95, shake: 0.4, shoot: true, plan: 'pancing', doubt: 11 },
  jauh: { at: 0.5, spread: 0.4, shake: 0.15, shoot: true, plan: 'jauh', doubt: 5 }, dekat: { at: 0.5, spread: 0.3, shake: 0.1, shoot: true, plan: 'dekat', doubt: 0 }, kabur: { at: 0.5, spread: 0.3, shake: 0.1, shoot: false, plan: 'kabur', doubt: 0 }, diam: { at: -1, spread: 0, shake: 0, shoot: true, plan: 'pancing', doubt: 3 },
}
export function makePilot(a: Airlift, h: Habit, on: { roll: () => void; fire: () => void }, seed = 1) {
  let t = 0, r = seed * 7919, id: unknown = null, when = 0, ring = 0, busy = 0, wait = 0
  const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647
  return (dt: number): Input => {
    t += dt; const { f, shot } = a, c = a.convoy.clone()
    if (shot?.live && shot !== id) { id = shot; when = h.at + (rnd() - 0.5) * h.spread }
    if (shot?.live && h.at > 0 && shot.tti < when && !f.rollWait) on.roll()
    if (h.shoot && a.lock >= 1 && (wait -= dt) < 0) { on.fire(); wait = 1.1 }
    busy = a.tail ? busy + dt : 0; ring += dt
    let x: number, z: number, y = 300, burner = false
    if (h.plan === 'kabur') { x = 3600; z = 5200 + Math.sin(t * 0.2) * 900 }
    else if (h.plan === 'dekat' || !a.tail || busy < h.doubt) { x = c.x - 60 + Math.cos(ring * 0.3) * 260; z = c.z - 200 + Math.sin(ring * 0.3) * 320 }
    else if (h.plan === 'jauh' || a.tail < 2) { x = c.x - 1050 + Math.cos(ring * 0.35) * 330; z = clamp(c.z, 4200, 8200) + Math.sin(ring * 0.35) * 330 }
    else { // berputar di dekat kawah sampai uapnya menyembur, lalu lewat di atasnya
      const st = a.steam, go = st.k > 0.3 || st.soon, d = Math.hypot(f.pos.x - CRATER.x, f.pos.z - CRATER.z); y = 285
      if (go && d < 900) { x = CRATER.x; z = CRATER.z; if (d < 130) { x = f.pos.x - Math.sin(f.yaw) * 500; z = f.pos.z - Math.cos(f.yaw) * 500 } } else { const q = Math.atan2(f.pos.z - CRATER.z, f.pos.x - CRATER.x) + 0.7; x = CRATER.x + Math.cos(q) * 560; z = CRATER.z + Math.sin(q) * 560; burner = d > 1200 }
    }
    if (h.shoot && a.prey && a.lock < 1 && !shot && a.prey.pos.distanceTo(f.pos) > 120) { x = a.prey.pos.x; z = a.prey.pos.z; y = a.prey.pos.y }
    const e = wrap(Math.atan2(-(x - f.pos.x), -(z - f.pos.z)) - f.yaw), w = (k: number) => h.shake * Math.sin(t * k + seed) * Math.sin(t * k * 0.4 + seed * 2)
    return { x: clamp(-e * 2.2 + w(2), -1, 1), y: clamp((f.pos.y - y) / 90 + w(1.7), -1, 1), ax: 0, ay: 0, burner: burner && !shot, top: false, cockpit: false }
  }
}
