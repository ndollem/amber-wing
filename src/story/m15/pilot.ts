// Pilot uji 1.5: mengikuti ujian, membelok sesudah sekian detik, lalu menjaga jarak dengan Rem dan burner.
import { clamp, type Input } from '../../flight'
import { DECK, PEAK, type Exam, exam } from './exam'
import { wrap } from '../m11/course'

export interface Habit { /** detik ragu sebelum membelok; 99 = tidak pernah */ doubt: number; /** jarak yang membuatnya bereaksi: rem di atas, burner di bawah */ brake: number; push: number; shake: number; see: number }
export const HABITS: Record<string, Habit> = { rapi: { doubt: 6, brake: 118, push: 78, shake: 0, see: 420 }, biasa: { doubt: 14, brake: 150, push: 62, shake: 0.15, see: 330 }, goyah: { doubt: 30, brake: 185, push: 45, shake: 0.35, see: 230 }, tinggal: { doubt: 10, brake: 1e9, push: 0, shake: 0.1, see: 330 }, taat: { doubt: 99, brake: 118, push: 78, shake: 0, see: 420 } }
export function makePilot(e: Exam, h: Habit, seed = 1) {
  let t = 0
  return (dt: number): Input => {
    t += dt; const { f } = e; let tx = 0, ty = 215, tz = 0, burner = false; e.hold = false
    if (e.phase === 'ujian' || (e.phase === 'pilih' && e.t < h.doubt)) { const g = exam[e.next], a = Math.atan2(f.pos.z - PEAK.z, f.pos.x - PEAK.x) - 0.2; tx = PEAK.x + Math.cos(a) * PEAK.ring; tz = PEAK.z + Math.sin(a) * PEAK.ring; if (g && (e.next === 0 || Math.hypot(g.x - f.pos.x, g.z - f.pos.z) < 420)) { tx = g.x; tz = g.z; ty = g.y } }
    else if (e.phase === 'pilih' || e.phase === 'cari') { if (e.phase === 'cari') burner = e.t > 9; const { pos, yaw } = e.raka; tx = pos.x - Math.sin(yaw) * 60; ty = pos.y; tz = pos.z - Math.cos(yaw) * 60 }
    else {
      const w = e.target; tx = w.x; tz = w.z; if (e.way === 0) { const a = Math.atan2(f.pos.z - PEAK.z, f.pos.x - PEAK.x) - 0.16; if (Math.hypot(w.x - f.pos.x, w.z - f.pos.z) > 700) { tx = PEAK.x + Math.cos(a) * 1880; tz = PEAK.z + Math.sin(a) * 1880 } } ty = [115, 110, DECK + 200, DECK + 200, DECK + 90, 230, 120][e.way] ?? 120
      if (e.way === 6) { tx = w.x - 380 < f.pos.x ? w.x + 500 : w.x - 380 }
      e.hold = e.gap > h.brake; burner = e.gap < h.push
    }
    let err = wrap(Math.atan2(-(tx - f.pos.x), -(tz - f.pos.z)) - f.yaw); const d = Math.hypot(tx - f.pos.x, tz - f.pos.z), ux = -Math.sin(f.yaw), uz = -Math.cos(f.yaw)
    if (e.phase === 'tuntun' && e.way < 2) { let near = h.see
      for (const c of e.columns) { const dx = c.x - f.pos.x, dz = c.z - f.pos.z, a = ux * dx + uz * dz, s = Math.cos(f.yaw) * dx - Math.sin(f.yaw) * dz; if (a > 0 && a < near && Math.abs(s) < c.r + 25) { near = a; err = s > 0 ? 0.45 : -0.45 } }
      for (const r of e.rocks) { const dx = r.pos.x - f.pos.x, dz = r.pos.z - f.pos.z, a = ux * dx + uz * dz, s = Math.cos(f.yaw) * dx - Math.sin(f.yaw) * dz; if (a > 0 && a < 220 && Math.abs(s) < 26) err += s > 0 ? 0.25 : -0.25 } }
    // turun atau naik dengan lembut
    const slope = clamp((ty - f.pos.y) / Math.max(300, e.phase === 'tuntun' ? d * 0.8 : d * 0.6), -0.13, 0.2), w = (a: number) => h.shake * Math.sin(t * a + seed) * Math.sin(t * a * 0.4 + seed * 2)
    return { x: clamp(-err * 2.3 + w(2), -1, 1), y: clamp(-slope * 2 + w(1.7) * 0.5, -1, 1), ax: 0, ay: 0, burner, top: false, cockpit: false }
  }
}
