// Misil, dua mode. Udara (chase): mengejar musuh yang terkunci, atau lurus searah reticle. Darat (kamera atas): jatuh tepat di titik pointer.
import * as THREE from 'three'
import type { Enemies, Enemy } from './enemies'
import type { Fx } from './fx'
import { launch } from './sound'
import { heightAt } from './world'

export const AMMO = 4
const RELOAD = 1.5, GAP = 0.16, LIFE = 6, PUFF_EVERY = 5.5
/** radius ledak di dekat musuh */
const FUSE = 15
interface Missile { prey: Enemy | null; mesh: THREE.Group; mark: THREE.Object3D; ground: boolean; /** ketinggian saat ditembakkan */ top: number; on: boolean; t: number; speed: number; dir: THREE.Vector3; target: THREE.Vector3; puff: number }

export function makeMissiles(scene: THREE.Scene, fx: Fx, enemies: Enemies, build: () => THREE.Group, buildMark: () => THREE.Object3D, onHit: (p: THREE.Vector3) => void, /** false = jatah misi, tidak terisi lagi */ refill = true) {
  const pool: Missile[] = Array.from({ length: AMMO * 2 }, () => {
    const mesh = build(); mesh.visible = false
    const mark = buildMark(); mark.visible = false; scene.add(mesh, mark)
    return { prey: null, mesh, mark, ground: false, top: 0, on: false, t: 0, speed: 0, dir: new THREE.Vector3(), target: new THREE.Vector3(), puff: 0 }
  })
  const v = new THREE.Vector3(), look = new THREE.Vector3(), ground = (p: THREE.Vector3) => Math.max(0, heightAt(p.x, p.z))
  let side = 1, gap = 0
  const api = {
    ammo: AMMO, reload: 0, hits: 0, fired: 0, /** meleset terjauh dari titik bidik (mode darat), dan jumlah yang meleset > 12 */ miss: 0, over12: 0,
    fire(jet: THREE.Object3D, speed: number, target: THREE.Vector3, ground: boolean, prey: Enemy | null) {
      const m = pool.find(p => !p.on)
      if (!m || api.ammo <= 0 || gap > 0) return false
      launch(); api.ammo--; api.fired++; gap = GAP; side = -side
      m.on = m.mesh.visible = true; m.t = 0; m.puff = 0; m.speed = speed + 25
      m.mesh.position.copy(jet.localToWorld(v.set(4.2 * side, -0.9, 1)))
      m.dir.set(0, 0, -1).applyQuaternion(jet.quaternion); m.target.copy(target)
      m.prey = prey; m.ground = ground; m.top = m.mesh.position.y; m.mark.visible = ground; m.mark.position.copy(target)
      return true
    },
    /** buang semua misil yang masih terbang dan isi ulang */
    reset(n: number) { api.ammo = n; api.fired = api.hits = api.reload = gap = 0; for (const m of pool) m.on = m.mesh.visible = m.mark.visible = false },
    step(dt: number) {
      gap = Math.max(0, gap - dt)
      if (refill && api.ammo < AMMO) { api.reload += dt / RELOAD; if (api.reload >= 1) { api.ammo++; api.reload = 0 } }
      for (const m of pool) {
        if (!m.on) continue
        m.t += dt; m.speed = Math.min(m.ground ? 430 : 640, m.speed + (m.t > 0.12 ? 520 : 0) * dt)
        const p = m.mesh.position, turn = m.ground ? 1.5 + m.t * 16 : 3 + m.t * 8
        if (m.prey) {
          // bidik sedikit di depan musuh; kalau ia sudah jatuh, misil terus lurus
          if (m.prey.alive) { m.prey.threat = true; m.target.copy(m.prey.pos).addScaledVector(m.prey.vel, Math.min(0.6, p.distanceTo(m.prey.pos) / m.speed)) }
          else { m.prey = null; m.target.copy(p).addScaledVector(m.dir, 700) }
        }
        v.subVectors(m.target, p)
        // top attack: tahan ketinggian, baru menukik di dekat target supaya tidak menabrak bukit di antaranya
        if (m.ground) v.y += Math.min(Math.max(0, Math.hypot(v.x, v.z) - 25) * 1.4, Math.max(0, m.top - m.target.y))
        // makin lama makin tajam beloknya, jadi pasti sampai
        m.dir.lerp(v.normalize(), 1 - Math.exp(-turn * dt)).normalize()
        const steps = Math.ceil((m.speed * dt) / PUFF_EVERY)
        let hit = m.t > LIFE, near = false, struck: Enemy | undefined
        for (let i = 0; i < steps && !hit; i++) {
          p.addScaledVector(m.dir, (m.speed * dt) / steps)
          if (m.t < 0.15) p.y -= (9 * dt) / steps
          m.puff += (m.speed * dt) / steps
          if (m.puff > PUFF_EVERY && m.t > 0.08) { m.puff = 0; fx.trail(p) }
          near = !m.prey && p.distanceTo(m.target) < 5
          if (!m.ground) struck = enemies.list.find(e => e.alive && e.pos.distanceTo(p) < FUSE)
          hit = near || !!struck || p.y <= ground(p) + 1
        }
        m.mesh.lookAt(look.copy(p).sub(m.dir)) // hidung model menghadap -Z
        if (hit) {
          const h = heightAt(p.x, p.z)
          m.on = m.mesh.visible = m.mark.visible = false; api.hits++
          if (m.ground) { const e = p.distanceTo(m.target); api.miss = Math.max(api.miss, e); if (e > 12) api.over12++ }
          if (struck) enemies.down(struck)
          else if (p.y > Math.max(0, h) + 12) fx.air(p.x, p.y, p.z)
          else if (h < 0) fx.water(p.x, p.z); else fx.land(p.x, h, p.z)
          onHit(p)
        }
      }
    },
  }
  return api
}

/** Titik pertama di permukaan sepanjang sinar; kalau tidak ada, ujung sinar. */
export function castGround(from: THREE.Vector3, dir: THREE.Vector3, max: number, out: THREE.Vector3) {
  for (let d = 60; d < max; d += 5) {
    out.copy(from).addScaledVector(dir, d)
    const h = Math.max(0, heightAt(out.x, out.z))
    if (out.y <= h) { out.y = h; return out }
  }
  return out
}
