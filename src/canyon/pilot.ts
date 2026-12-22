// Pilot uji: mengikuti jalur seperti pemain. `skill` meniru manusia (terlambat bereaksi dan tidak presisi).
import { clamp } from '../flight'
import { SPEED } from './tune'
import type { CanyonFlight, Stick } from './flight'
import { route } from './route'

export interface Skill { /** detik terlambat */ delay: number; /** goyangan jempol, satuan stick */ wobble: number; brake: boolean; roll: boolean; burner: boolean }
export const SHARP: Skill = { delay: 0, wobble: 0, brake: true, roll: true, burner: false }
export const HUMAN: Skill = { delay: 0.2, wobble: 0.22, brake: true, roll: true, burner: false }

export function makePilot(f: CanyonFlight, skill: Skill, seed = 1) {
  const past: Stick[] = []; let t = seed * 17.3
  const out: Stick = { x: 0, y: 0, burner: false, brake: false }
  return (dt: number): Stick => {
    t += dt
    const s = f.at * route.step, look = route.idx(s + f.speed * 0.62 + 12), dx = route.x[look] - f.pos.x, dz = route.z[look] - f.pos.z
    const e = Math.atan2(-dx, -dz) - f.yaw, a = Math.atan2(Math.sin(e), Math.cos(e))
    let bend = 0
    for (let d = 0; d < f.speed * 1.3; d += 15) bend = Math.max(bend, Math.abs(route.bend[route.idx(s + d)]))
    const noise = skill.wobble * (Math.sin(t * 2.1) + Math.sin(t * 3.7 + 1) * 0.7 + Math.sin(t * 0.9 + 4) * 0.6) / 1.4
    const now: Stick = {
      x: clamp(-a * 2.6 + noise, -1, 1), y: clamp((f.pos.y - 55) / 40 + noise * 0.6, -1, 1),
      brake: skill.brake && bend > 1 / 125 && f.speed > SPEED.brake + 3, burner: skill.burner && bend < 1 / 450,
    }
    if (skill.roll) { const d = route.slotS - s; if (d > 0 && d < f.speed * 0.62) f.roll() }
    past.push(now)
    const late = Math.round(skill.delay / dt)
    Object.assign(out, past.length > late ? past[past.length - 1 - late] : now); if (past.length > late + 2) past.shift()
    return out
  }
}

/** terbangkan jet satu putaran tanpa gambar; pilot null = tanpa kendali */
export function lap(f: CanyonFlight, skill: Skill | null, seed = 1, watch?: () => void) {
  const pilot = skill && makePilot(f, skill, seed), idle: Stick = { x: 0, y: 0, burner: false, brake: false }, dt = 1 / 60
  f.stats = { scrapes: 0, crashes: 0 }; f.place(0)
  let done = 0, last = 0, t = 0, check = 0, first = 0; const where: number[] = []
  while (done < route.len && t < 300) {
    const sc = f.stats.scrapes, cr = f.stats.crashes
    f.step(dt, pilot ? pilot(dt) : idle); t += dt
    const s = f.at * route.step, d = ((s - last + route.len * 1.5) % route.len) - route.len / 2; done += d; last = s
    if (f.stats.scrapes + f.stats.crashes > sc + cr) { where.push(Math.round(s) * (f.stats.crashes > cr ? -1 : 1)); first ||= t }
    if (f.down > 1.3) { if (!pilot) break; check = route.gates.reduce((m, g) => (g.s <= s ? g.s : m), 0); done -= s - check; last = check; f.place(check) }
    watch?.()
  }
  return { time: +t.toFixed(1), done: done >= route.len, scrapes: f.stats.scrapes, crashes: f.stats.crashes, first: +first.toFixed(1), /** jarak kejadian; negatif = jatuh */ where }
}
