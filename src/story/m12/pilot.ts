// Pilot uji 1.2: tetap di kamera atas, menggeser pointer ke sasaran, dan menembak saat bidikannya cukup dekat.
import * as THREE from 'three'
import { clamp, type Input } from '../../flight'
import { wrap } from '../m11/course'
import { HIGH, LOWS, SHED, type Range } from './range'

export interface Habit { /** goyangan pointer (m) */ shake: number; /** jarak bidik yang dianggap cukup (m) */ near: number; /** tahu soal gudang: selalu, setelah diberi tahu, atau tidak pernah */ shed: 'tahu' | 'dengar' | 'tidak'; /** menembak menembus kabut dan tidak mendahului sasaran bergerak */ blind?: boolean }
export const HABITS: Record<string, Habit> = { rapi: { shake: 0, near: 9, shed: 'tahu' }, biasa: { shake: 9, near: 10, shed: 'dengar' }, goyah: { shake: 22, near: 18, shed: 'dengar' }, polos: { shake: 5, near: 8, shed: 'tidak' }, gegabah: { shake: 9, near: 10, shed: 'dengar', blind: true } }
const K = Math.tan((56 * Math.PI) / 360), WIDE = 1.75
export function makePilot(r: Range, h: Habit, fire: () => void, seed = 1) {
  let t = 0, wait = 0, ax = 0.5, ay = 0
  const goal = new THREE.Vector3()
  return (dt: number): Input => {
    t += dt; wait -= dt
    if (r.phase === 'masuk') { // lintasan rendah: seperti pemain biasa, dari kamera belakang
      const g = LOWS[r.next], e = wrap(Math.atan2(-(g.x - r.f.pos.x), -(g.z - r.f.pos.z)) - r.f.yaw), w = h.shake * 0.02 * Math.sin(t * 2.1 + seed)
      return { x: clamp(-e * 2.4 + w, -1, 1), y: clamp((r.f.pos.y - g.y) / 60 + w, -1, 1), ax: 0, ay: 0, burner: false, top: false, cockpit: false }
    }
    const { f } = r, solo = r.targets.filter(o => o.up && (h.shed === 'tidak' || !r.shed || Math.hypot(o.x - SHED.x, o.z - SHED.z) > SHED.blast)), list = [...solo, ...(r.shed && (h.shed === 'tahu' || (h.shed === 'dengar' && r.hinted)) && r.left ? [SHED] : [])]
    if (!list.length) list.push(...r.targets.filter(o => o.up))
    const o = list.sort((a, b) => Math.hypot(a.x - f.pos.x - 60, a.z - f.pos.z) - Math.hypot(b.x - f.pos.x - 60, b.z - f.pos.z))[0]
    if (!o) return { x: 0, y: 0, ax: 0.5, ay: 0, burner: false, top: true, cockpit: false }
    const lead = 'lx' in o && !h.blind ? { x: o.lx, z: o.lz } : { x: o.x, z: o.z }, fog = !h.blind && r.foggy(o.x, o.z)
    goal.set(lead.x + h.shake * Math.sin(t * 2.3 + seed), 0, lead.z + h.shake * Math.sin(t * 1.7 + seed * 2.1))
    const u = (goal.x - f.pos.x) / HIGH / K * (HIGH / (HIGH + f.pos.y - 3)), w = (goal.z - f.pos.z) / K / (HIGH + f.pos.y - 3), k = 1 - Math.exp(-7 * dt)
    // jempol butuh waktu untuk menggeser pointer
    ax += (clamp(u, -WIDE, WIDE) - ax) * k; ay += (clamp(w, -0.8, 0.8) - ay) * k
    if (r.phase === 'terbang' && wait <= 0 && !fog && Math.hypot(r.aim.x - lead.x, r.aim.z - lead.z) < h.near) { fire(); wait = 2.4 }
    return { x: 0, y: 0, ax, ay, burner: false, top: true, cockpit: false }
  }
}
