// Pilot uji: menerbangkan satu tantangan seperti pemain. `Skill` meniru manusia (terlambat bereaksi dan tidak presisi).
import { clamp } from '../flight'
import { LEVELS, type Level } from '../difficulty'
import type { Stick } from './flight'
import { route } from './route'
import type { Run } from './run'
import { slabs } from './slots'
import { CHASE, SPEED, type Rules } from './tune'

export interface Skill { /** detik terlambat */ delay: number; /** goyangan jempol, satuan stick */ wobble: number; brake: boolean; bank: boolean; burner: boolean; /** menghindari bahaya */ dodge: boolean; /** memakai barrel roll; tanpa ini hanya pindah sisi */ roll: boolean }
export const SHARP: Skill = { delay: 0, wobble: 0, brake: true, bank: true, burner: false, dodge: true, roll: true }
export const HUMAN: Skill = { ...SHARP, delay: 0.2, wobble: 0.22 }

export function makePilot(run: Run, skill: Skill, seed = 1) {
  const past: Stick[] = [], f = run.f; let t = seed * 17.3, off = 0
  const out: Stick = { x: 0, y: 0, burner: false, brake: false, bank: false }
  return (dt: number): Stick => {
    t += dt
    const s = f.at * route.step
    // sisi yang dituju: menjauhi batu dan longsor, atau keluar dari garis tembak
    let want = 0, slot = 1e9
    for (const b of slabs) { const d = route.gap(s, b.s); if (d > -b.length / 2 - 14 && d < slot) slot = d }
    if (skill.dodge) {
      for (const h of run.hazards) { const d = route.gap(s, h.s + h.length); if (h.t > 0.35 && d > -30 && d < 700) want = h.safe }
      const c = run.chaser
      if (c && c.phase !== 'wait') {
        const ready = skill.roll && f.rollReady
        if (ready ? c.tti <= CHASE.cue : false) f.roll()
        if (!ready && !f.rolling && c.t > 0.1) want = c.u + (c.u > 0 ? -1 : 1) * (c.tune.beam + 9)
      }
    }
    if (slot < f.speed * 2) want = 0
    off += clamp(want - off, -60 * dt, 60 * dt)
    const look = route.idx(s + f.speed * 0.62 + 12), c = Math.cos(route.yaw[look]), n = Math.sin(route.yaw[look]), dx = route.x[look] + c * off - f.pos.x, dz = route.z[look] - n * off - f.pos.z
    const e = Math.atan2(-dx, -dz) - f.yaw, a = Math.atan2(Math.sin(e), Math.cos(e))
    let bend = 0, wide = 0
    for (let d = 0; d < f.speed * 1.3; d += 15) bend = Math.max(bend, Math.abs(route.bend[route.idx(s + d)]))
    for (let d = 0; d < 420; d += 20) wide = Math.max(wide, Math.abs(route.bend[route.idx(s + d)]))
    const noise = skill.wobble * (Math.sin(t * 2.1) + Math.sin(t * 3.7 + 1) * 0.7 + Math.sin(t * 0.9 + 4) * 0.6) / 1.4
    const now: Stick = {
      x: clamp(-a * 2.6 + noise, -1, 1), y: clamp((f.pos.y - 55) / 40 + noise * 0.6, -1, 1),
      brake: skill.brake && bend > 1 / 125 && f.speed > SPEED.brake + 3, burner: skill.burner && wide < 1 / 260 && slot > 420,
      bank: skill.bank && slot < f.speed * 0.95,
    }
    past.push(now)
    const late = Math.round(skill.delay / dt)
    Object.assign(out, past.length > late ? past[past.length - 1 - late] : now); if (past.length > late + 2) past.shift()
    return out
  }
}

/** terbangkan satu tantangan tanpa gambar; skill null = tanpa kendali */
export function trial(run: Run, level: Level, rules: Rules, skill: Skill | null, seed = 1, watch?: () => void, limit = 400) {
  run.setup(level, { ...rules, endless: false })
  const pilot = skill && makePilot(run, skill, seed), idle: Stick = { x: 0, y: 0, burner: false, brake: false, bank: false }, dt = 1 / 60, f = run.f
  const why: Record<string, number> = {}, where: number[] = []
  let first = 0, t = 0, least = Infinity
  f.onHurt = w => { why[w] = (why[w] ?? 0) + 1; first ||= t }; f.onCrash = w => { why['JATUH ' + w] = (why['JATUH ' + w] ?? 0) + 1; where.push(Math.round(f.at * route.step)); first ||= t }
  while (!run.over && t < limit) { run.step(dt, pilot ? pilot(dt) : idle); t += dt; least = Math.min(least, run.left); watch?.() }
  return { hasil: run.over || 'macet', waktu: +t.toFixed(1), ...f.stats, sebab: why, jatuhDi: where, pertama: +first.toFixed(1), ...(rules.clock ? { sisaTersedikit: +least.toFixed(1), sisaAkhir: +run.left.toFixed(1), gerbang: run.next } : {}), ...(run.chaser ? { ditembak: run.chaser.shots, kena: run.chaser.hits } : {}) }
}

/** celah wajib miring: berapa dari n percobaan yang lolos tanpa jatuh dan tanpa menggores */
export function slotTest(run: Run, skill: Skill, n = 20) {
  const res: Record<string, string> = {}
  for (const level of LEVELS) {
    run.setup(level, { endless: true })
    res[level] = slabs.map(b => b.s).map(s => {
      let ok = 0, clean = 0
      for (let k = 0; k < n; k++) {
        run.setup(level, { endless: true }, s - 420 - k * 7); const f = run.f, pilot = makePilot(run, skill, k + 1); f.onHurt = f.onCrash = () => {}
        for (let i = 0; i < 600 && !f.down && route.gap(f.at * route.step, s) > -40; i++) run.step(1 / 60, pilot(1 / 60))
        if (!f.stats.crashes) { ok++; if (!f.stats.scrapes) clean++ }
      }
      return `${Math.round((ok / n) * 100)}/${Math.round((clean / n) * 100)}`
    }).join(' ')
  }
  return res
}
