// Jet musuh: berkeliling di depan pemain, menghindar saat dikejar, jatuh berasap saat kena, lalu muncul yang baru.
// Serangan mereka ada di threats.ts.
import * as THREE from 'three'
import { damp, lerp, terrainSlope } from './flight'
import type { Fx } from './fx'
import { COMMON, c, type Uniforms } from './glsl'
import { beep } from './sound'
import { makeJet } from './jet'
import { FOE } from './planes'
import { heightAt } from './world'

const COUNT = 3, SPEED = 104, RANGE = 1500, RESPAWN = 2.5
/** jarak pointer ke musuh di layar (satuan setengah tinggi layar) untuk mulai dan mempertahankan kunci */
const LOCK_IN = 0.3, LOCK_KEEP = 0.46, LOCK_TIME = 0.35

const enum State { Fly, Fall, Gone }
export class Enemy {
  pos = new THREE.Vector3(); vel = new THREE.Vector3()
  yaw = 0; pitch = 0; bank = 0; turn = 0; spin = 0
  state = State.Gone; timer = 0; age = 0; weave = 0; weaveT = 0; level = 300
  /** diisi misil yang sedang mengejar */
  threat = false
  /** sedang membidik pemain */
  aiming = false
  get alive() { return this.state === State.Fly }
  shootDown() { if (this.alive) { this.state = State.Fall; this.timer = 0 } }
}

/** batas bawah area pandang (NDC); di kokpit dinaikkan ke tepi atas panel */
export const VIEW_LOW = { y: -0.95 }

/** NDC sebuah titik ke `out`; kalau di luar layar, ditempel ke tepi searah titik itu dan hasilnya false */
export function onScreen(cam: THREE.PerspectiveCamera, p: THREE.Vector3, out: THREE.Vector3) {
  out.copy(p).applyMatrix4(cam.matrixWorldInverse); const behind = out.z > -5
  out.applyMatrix4(cam.projectionMatrix)
  if (!behind && Math.abs(out.x) < 0.97 && out.y < 0.95 && out.y > VIEW_LOW.y) return true
  const s = behind ? -1 : 1, m = Math.max(Math.abs(out.x), Math.abs(out.y), 1e-3)
  out.set((s * out.x / m) * 0.95, Math.max((s * out.y / m) * 0.9, VIEW_LOW.y + 0.05), 0)
  return false
}

export function makeEnemies(scene: THREE.Scene, uniforms: Uniforms, fx: Fx, onCrash: (p: THREE.Vector3) => void) {
  const list = Array.from({ length: COUNT }, (_, i) => {
    const e = new Enemy(), jet = makeJet(scene, uniforms, FOE)
    e.timer = RESPAWN - i * 0.8; jet.u.uBurn.value = 0.25; jet.group.scale.multiplyScalar(1.3) // sedikit lebih besar supaya terbaca di layar HP
    return { e, jet }
  })

  // Penanda: siku kecil = musuh, oranye berkedip = sedang mengunci, merah = terkunci, segitiga merah = sedang membidik kita, ketupat di tepi = di luar layar
  const kinds = new THREE.BufferAttribute(new Float32Array(COUNT), 1), spots = new THREE.BufferAttribute(new Float32Array(COUNT * 3), 3)
  const g = new THREE.BufferGeometry(); g.setAttribute('position', spots); g.setAttribute('aKind', kinds)
  const marks = new THREE.Points(g, new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms, depthTest: false, depthWrite: false, transparent: true,
    vertexShader: COMMON + /* glsl */ `in float aKind; flat out float k, size;
    void main(){ k = aKind; size = k > 4.5 ? 19.0 : k > 3.5 ? 9.0 : k > 2.5 ? 25.0 : k > 1.5 ? 21.0 : 15.0; gl_PointSize = size; gl_Position = k < 0.5 ? vec4(2.0, 2.0, 2.0, 1.0) : vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: COMMON + /* glsl */ `flat in float k, size; out vec4 o;
    void main(){
      float h = (size - 1.0) * 0.5; vec2 p = abs(floor(gl_PointCoord * size) - h);
      bool corner = max(p.x, p.y) > h - 0.5 && min(p.x, p.y) > h * 0.55, ketupat = abs(p.x + p.y - h) < 0.5;
      if (k > 4.5) { // segitiga peringatan
        vec2 t = floor(gl_PointCoord * size); float half_ = t.y * 0.5;
        if (abs(t.x - 9.0) > half_ || fract(uTime * 6.0) < 0.35 || (abs(t.x - 9.0) < 1.5 && t.y > 6.5 && t.y < 16.5 && abs(t.y - 13.0) > 0.6)) discard;
        o = vec4(${c('#ff3a22')}, 1.0); return;
      }
      if (k > 3.5 ? p.x + p.y > h : k > 2.5 ? !(corner || ketupat) : !corner) discard;
      if (k > 1.5 && k < 2.5 && fract(uTime * 7.0) < 0.4) discard;
      o = vec4(k > 3.5 ? ${c('#ff8a3c')} : k > 2.5 ? ${c('#ff4326')} : k > 1.5 ? ${c('#ffb03a')} : ${c('#fff6e6')}, 1.0);
    }`,
  }))
  marks.frustumCulled = false; marks.renderOrder = 11; scene.add(marks)

  function spawn(e: Enemy, p: THREE.Vector3, yaw: number) {
    // di depan pemain, terbang kira-kira searah, supaya langsung ada yang dikejar
    const a = yaw + (Math.random() - 0.5) * 1.1, d = 480 + Math.random() * 420
    e.pos.set(p.x - Math.sin(a) * d, 0, p.z - Math.cos(a) * d)
    e.level = 210 + Math.random() * 210; e.pos.y = Math.max(e.level, heightAt(e.pos.x, e.pos.z) + 130)
    e.yaw = yaw + (Math.random() - 0.5) * 1.6; e.pitch = e.bank = e.turn = e.spin = 0
    e.state = State.Fly; e.age = 0; e.aiming = false; e.weaveT = 0
  }

  const v = new THREE.Vector3()
  let locking: Enemy | null = null, lockT = 0
  const api = {
    list: list.map(x => x.e), downs: 0,
    /** musuh yang sudah terkunci penuh, atau null */
    get locked() { return locking && lockT >= LOCK_TIME ? locking : null },

    step(dt: number, player: THREE.Vector3, playerYaw: number) {
      for (const { e, jet } of list) {
        const grp = jet.group
        if (e.state === State.Gone) {
          grp.visible = jet.trail.visible = false
          if ((e.timer += dt) > RESPAWN) { spawn(e, player, playerYaw); jet.trailReset() }
          else continue
        }
        const fx_ = -Math.sin(e.yaw), fz = -Math.cos(e.yaw)
        e.age += dt
        if (e.state === State.Fly) {
          const dist = e.pos.distanceTo(player)
          if (dist > 2600) { e.state = State.Gone; e.timer = RESPAWN; continue } // tertinggal jauh: ganti yang baru di depan
          v.subVectors(e.pos, player); const chased = dist < 420 && (-Math.sin(playerYaw) * v.x - Math.cos(playerYaw) * v.z) > dist * 0.6
          const evade = e.threat || chased
          if ((e.weaveT -= dt) < 0) {
            e.weaveT = evade ? 1.1 + Math.random() : 2.5 + Math.random() * 3.5
            e.weave = evade ? (e.weave > 0 ? -1 : 1) * (0.75 + Math.random() * 0.25) : (Math.random() - 0.5) * 0.9
          }
          if (e.threat && e.spin === 0 && Math.random() < dt * 0.9) e.spin = 0.001
          if (e.spin > 0) { e.spin += dt / 0.9; if (e.spin >= 1) e.spin = 0 }
          e.turn = lerp(e.turn, e.weave, damp(evade ? 4 : 1.6, dt)); e.yaw -= e.turn * (evade ? 0.8 : 0.45) * dt
          e.bank = lerp(e.bank, -e.turn * 1.25, damp(5, dt))
          const want = Math.max((e.level - e.pos.y) / 260, Math.atan(terrainSlope(e.pos, fx_, fz)) * 1.15)
          e.pitch = lerp(e.pitch, Math.min(0.9, Math.max(-0.4, want)), damp(2.8, dt))
          const c_ = Math.cos(e.pitch) * SPEED
          e.vel.set(fx_ * c_, Math.sin(e.pitch) * SPEED, fz * c_)
          e.pos.addScaledVector(e.vel, dt); e.pos.y = Math.max(e.pos.y, Math.max(0, heightAt(e.pos.x, e.pos.z)) + 40)
        } else {
          // jatuh: berputar, menukik, berasap, lalu meledak di permukaan
          e.vel.y -= 85 * dt; e.pos.addScaledVector(e.vel, dt); e.bank += 5.5 * dt
          e.pitch = lerp(e.pitch, -1.1, damp(1.3, dt))
          if ((e.timer -= dt) <= 0) { e.timer = 0.035; fx.burning(e.pos) }
          const h = heightAt(e.pos.x, e.pos.z)
          if (e.pos.y <= Math.max(0, h) + 3) {
            if (h < 0) fx.water(e.pos.x, e.pos.z); else fx.land(e.pos.x, h, e.pos.z)
            e.state = State.Gone; e.timer = 0; onCrash(e.pos); continue
          }
        }
        e.threat = false
        const s = e.spin
        grp.position.copy(e.pos); grp.rotation.set(e.pitch, e.yaw, e.bank + s * s * (3 - 2 * s) * Math.PI * 2)
        grp.visible = true; jet.trail.visible = e.alive
        jet.u.uGround.value.y = Math.max(0, heightAt(e.pos.x, e.pos.z))
        jet.trailStep(dt)
      }
    },

    /** perbarui kunci dan penanda. rx, ry = pointer di layar (NDC); canLock = hanya di kamera belakang */
    track(dt: number, cam: THREE.PerspectiveCamera, rx: number, ry: number, canLock: boolean) {
      cam.updateMatrixWorld()
      let best: Enemy | null = null, bestD = LOCK_IN
      list.forEach(({ e }, i) => {
        let kind = 0
        if (e.alive) {
          const dist = v.copy(e.pos).sub(cam.position).length()
          const seen = onScreen(cam, e.pos, v)
          kind = e.aiming ? 5 : seen ? 1 : 4; spots.setXY(i, v.x, v.y)
          if (seen) {
            const d = Math.hypot((v.x - rx) * cam.aspect, v.y - ry)
            if (canLock && dist < RANGE) {
              if (e === locking && d < LOCK_KEEP) { best = e; bestD = -1 }
              else if (d < bestD) { best = e; bestD = d }
            }
          }
        }
        kinds.setX(i, kind)
      })
      if (best !== locking) { locking = best; lockT = 0 } else if (best) {
        const was = lockT; lockT += dt
        if (was < LOCK_TIME && lockT >= LOCK_TIME) { beep(1320, 0.05, 0.03); beep(1760, 0.09, 0.03) } // terkunci
      }
      list.forEach(({ e }, i) => { if (e === locking) kinds.setX(i, lockT >= LOCK_TIME ? 3 : 2) })
      kinds.needsUpdate = spots.needsUpdate = true
    },

    down(e: Enemy) { if (e.alive) { e.shootDown(); api.downs++; fx.kill(e.pos) } },
  }
  return api
}
export type Enemies = ReturnType<typeof makeEnemies>
