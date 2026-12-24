// Pilot uji 2.1: mengikuti jalan yang aman, menghindari titik cahaya, dan menjawab cincin.
import { clamp, type Input } from '../../flight'
import { wrap } from '../m11/course'
import { S, at } from './capital'
import type { Escape } from './escape'

export interface Habit { /** sejauh apa ia memandang ke depan (m), bawaan 95 */ ahead?: number; /** sisa waktu saat menekan Roll dan sebarannya; -1 = tidak pernah */ at: number; spread: number; /** melihat titik cahaya */ see: boolean; /** mengikuti Raka lewat celah; false = lurus di tengah jalan */ weave: boolean; shake: number; low?: boolean; /** bagian dari jarak pandang; pemain sungguhan bereaksi lebih lambat dari pilot uji */ far?: number; burner?: boolean }
export const HABITS: Record<string, Habit> = {
  rapi: { at: 0.5, spread: 0, see: true, weave: true, shake: 0 }, biasa: { at: 0.55, spread: 0.45, see: true, weave: true, shake: 0.22 }, goyah: { at: 0.6, spread: 0.95, see: false, weave: true, shake: 0.42 },
  telat: { at: 0.55, spread: 0.5, see: true, weave: true, shake: 0.25, far: 0.45 }, lambat: { at: 0.6, spread: 0.7, see: false, weave: true, shake: 0.35, far: 0.32 }, ngebut: { at: 0.5, spread: 0.3, see: true, weave: true, shake: 0.15, burner: true }, lurus: { at: 0.5, spread: 0, see: false, weave: false, shake: 0 }, rendah: { at: 0.5, spread: 0, see: true, weave: true, shake: 0, low: true }, diam: { at: -1, spread: 0, see: true, weave: true, shake: 0 },
}
export function makePilot(e: Escape, h: Habit, roll: () => void, seed = 1) {
  let t = 0, r = seed * 7919, id: unknown = null, when = 0
  const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647
  return (dt: number): Input => {
    t += dt; const { f, shot } = e
    if (shot?.live && shot !== id) { id = shot; when = h.at + (rnd() - 0.5) * h.spread }
    if (shot?.live && h.at > 0 && shot.tti < when && !f.rollWait) roll()
    const ahead = h.ahead ?? 95, a = h.weave ? e.safeAt(e.s + 40, 40, h.far) : { lat: 0, y: 110 + e.damar * 0.4 }; let lat = a.lat, y = h.low && e.s > S.fall ? 20 : a.y
    if (h.see) for (const m of e.motes) if (!m.gone && m.s > e.s + 10 && m.s < e.s + 230 && Math.abs(m.pos.y - f.pos.y) < 24 && Math.abs(m.lat - e.lat) < 26) lat += m.lat > e.lat ? -34 : 34
    const p = at(e.s + ahead, clamp(lat, -52, 52)), err = wrap(Math.atan2(-(p.x - f.pos.x), -(p.z - f.pos.z)) - f.yaw), w = (k: number) => h.shake * Math.sin(t * k + seed) * Math.sin(t * k * 0.4 + seed * 2)
    return { x: clamp(-err * 3 + w(2.1), -1, 1), y: clamp((f.pos.y - y) / 34 + w(1.7), -1, 1), ax: 0, ay: 0, burner: !!h.burner && !shot, top: false, cockpit: false }
  }
}
