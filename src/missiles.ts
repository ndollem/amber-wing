// Misil: lepas dari bawah sayap bergantian, menyala, lalu mengejar titik di bawah reticle.
import * as THREE from 'three'
import type { Fx } from './fx'
import { heightAt } from './world'

export const AMMO = 4
const RELOAD = 1.5, GAP = 0.16, LIFE = 5, PUFF_EVERY = 5.5
interface Missile { mesh: THREE.Group; on: boolean; t: number; speed: number; dir: THREE.Vector3; target: THREE.Vector3; puff: number }

export function makeMissiles(scene: THREE.Scene, fx: Fx, build: () => THREE.Group, onHit: (p: THREE.Vector3) => void) {
  const pool: Missile[] = Array.from({ length: AMMO * 2 }, () => {
    const mesh = build(); mesh.visible = false; scene.add(mesh)
    return { mesh, on: false, t: 0, speed: 0, dir: new THREE.Vector3(), target: new THREE.Vector3(), puff: 0 }
  })
  const v = new THREE.Vector3(), look = new THREE.Vector3(), ground = (p: THREE.Vector3) => Math.max(0, heightAt(p.x, p.z))
  let side = 1, gap = 0
  const api = {
    ammo: AMMO, reload: 0, hits: 0, fired: 0,
    /** target = titik di permukaan; jet = transform saat ini */
    fire(jet: THREE.Object3D, speed: number, target: THREE.Vector3) {
      const m = pool.find(p => !p.on)
      if (!m || api.ammo <= 0 || gap > 0) return false
      api.ammo--; api.fired++; gap = GAP; side = -side
      m.on = m.mesh.visible = true; m.t = 0; m.puff = 0; m.speed = speed + 25
      m.mesh.position.copy(jet.localToWorld(v.set(4.2 * side, -0.9, 1)))
      m.dir.set(0, 0, -1).applyQuaternion(jet.quaternion); m.target.copy(target)
      return true
    },
    step(dt: number) {
      gap = Math.max(0, gap - dt)
      if (api.ammo < AMMO) { api.reload += dt / RELOAD; if (api.reload >= 1) { api.ammo++; api.reload = 0 } }
      for (const m of pool) {
        if (!m.on) continue
        m.t += dt; m.speed = Math.min(560, m.speed + (m.t > 0.12 ? 520 : 0) * dt)
        const p = m.mesh.position, dist = v.subVectors(m.target, p).length()
        // makin lama makin tajam beloknya, jadi pasti sampai
        m.dir.lerp(v.normalize(), 1 - Math.exp(-(0.6 + m.t * 6) * dt)).normalize()
        const steps = Math.ceil((m.speed * dt) / PUFF_EVERY)
        let hit = m.t > LIFE
        for (let i = 0; i < steps && !hit; i++) {
          p.addScaledVector(m.dir, (m.speed * dt) / steps)
          if (m.t < 0.15) p.y -= (9 * dt) / steps
          m.puff += (m.speed * dt) / steps
          if (m.puff > PUFF_EVERY && m.t > 0.08) { m.puff = 0; fx.trail(p) }
          hit = p.y <= ground(p) + 2 || dist < 3
        }
        m.mesh.lookAt(look.copy(p).sub(m.dir)) // hidung model menghadap -Z
        if (hit) {
          const h = heightAt(p.x, p.z)
          m.on = m.mesh.visible = false; api.hits++
          if (h < 0) fx.water(p.x, p.z); else fx.land(p.x, h, p.z)
          onHit(p)
        }
      }
    },
  }
  return api
}

/** Titik di permukaan sepanjang sinar; kalau tidak kena apa pun, permukaan di jarak `fallback`. */
export function aimPoint(from: THREE.Vector3, dir: THREE.Vector3, fallback: number, out: THREE.Vector3) {
  for (let d = 90; d < 1100; d += 12) {
    out.copy(from).addScaledVector(dir, d)
    const h = Math.max(0, heightAt(out.x, out.z))
    if (out.y <= h) { out.y = h; return out }
  }
  const flat = Math.hypot(dir.x, dir.z) || 1
  out.set(from.x + (dir.x / flat) * fallback, 0, from.z + (dir.z / flat) * fallback)
  out.y = Math.max(0, heightAt(out.x, out.z))
  return out
}
