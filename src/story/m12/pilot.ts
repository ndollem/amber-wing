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

/**
 * Jempol di layar sentuh, seperti pemain sungguhan: menggeser pointer sedikit demi sedikit dengan geseran relatif, melihat dulu, melepas jari, lalu menekan Misil dengan jempol kanan.
 * laju = setengah tinggi layar per detik, kasar = salah berhenti (satuan sama), jeda = detik melihat sebelum bertindak, tekan = detik dari memutuskan sampai menekan.
 */
export interface Thumb { laju: number; kasar: number; jeda: number; tekan: number }
export const THUMBS: Record<string, Thumb> = { jempol: { laju: 1.6, kasar: 0.05, jeda: 0.35, tekan: 0.45 }, lambat: { laju: 0.9, kasar: 0.07, jeda: 0.6, tekan: 0.8 }, kikuk: { laju: 0.7, kasar: 0.1, jeda: 0.8, tekan: 1.1 } }
export function makeThumb(r: Range, h: Thumb, fire: () => void, seed = 1) {
  const inp: Input = { x: 0, y: 0, ax: 0.5, ay: 0, burner: false, top: false, cockpit: false }, enter = makePilot(r, HABITS.biasa, fire, seed); let think = 0.6, press = -1, drag = false, k = seed * 97, ex = 0, ey = 0
  const acak = () => { k = (k * 16807) % 2147483647; return (k / 2147483647) * 2 - 1 }, stat = { lepas: 0 }
  const run = (dt: number): Input => {
    const { f } = r
    if (r.phase === 'masuk') { const v = enter(dt); inp.x = v.x; inp.y = v.y; inp.top = false; return inp }
    if (r.phase !== 'terbang') { inp.x = inp.y = 0; return inp }
    inp.x = inp.y = 0; if (!inp.top) { inp.top = true; inp.ax = -Math.sin(f.yaw) * 0.5; inp.ay = -Math.cos(f.yaw) * 0.5; think = 0.8 }
    // jempol kanan: sudah memutuskan menembak
    if (press >= 0) { if ((press -= dt) < 0) { if (r.locked) fire(); else stat.lepas++; think = r.locked ? 1.6 : h.jeda } return inp }
    if ((think -= dt) > 0) return inp
    const H = f.pos.y + HIGH - 3, at = (o: { x: number; z: number }) => [(o.x - f.pos.x) / H / K, (o.z - f.pos.z) / H / K] as const, seen = (o: { x: number; z: number }) => { const [x, y] = at(o); return Math.abs(x) < 1.6 && Math.abs(y) < 0.85 }
    // sasaran di sebelah gudang disisakan untuk ledakannya, seperti saran Sekar
    const lain = r.targets.filter(o => o.up && Math.hypot(o.x - SHED.x, o.z - SHED.z) > SHED.blast), list = [...(r.shed && (lain.length || r.hinted) ? lain : r.targets.filter(o => o.up)).map(o => ({ x: o.x, z: o.z, lx: o.lx, lz: o.lz, fog: r.foggy(o.x, o.z) })), ...(r.shed && r.hinted ? [{ x: SHED.x, z: SHED.z, lx: SHED.x, lz: SHED.z, fog: r.foggy(SHED.x, SHED.z) }] : [])], d = (o: { x: number; z: number }) => Math.hypot(o.x - f.pos.x, o.z - f.pos.z)
    const o = list.sort((a, b) => (seen(a) ? 0 : 5000) + (a.fog ? 900 : 0) + d(a) - (seen(b) ? 0 : 5000) - (b.fog ? 900 : 0) - d(b))[0]; if (!o) return inp
    if (r.locked && !drag) { press = h.tekan; return inp }
    const [tx, ty] = at({ x: o.lx, z: o.lz }), gx = clamp(tx, -1.5, 1.3), gy = clamp(ty, -0.75, 0.75); if (!drag) { drag = true; ex = acak() * h.kasar; ey = acak() * h.kasar }
    const dx = gx + ex - inp.ax, dy = gy + ey - inp.ay, e = Math.hypot(dx, dy), s = Math.min(1, (h.laju * dt) / Math.max(e, 1e-6)); inp.ax += dx * s; inp.ay += dy * s
    if (e < 0.02) { drag = false; think = o.fog || !seen(o) ? 1 : h.jeda }
    return inp
  }
  return Object.assign(run, { stat })
}
