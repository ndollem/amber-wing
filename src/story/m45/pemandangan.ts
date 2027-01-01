// Benda khas 4.5: penjara dengan lampu sorotnya, bintang keemasan, debu di dasar sungai kering, tiga jet kawan yang mengejar, dan misil manusia.
import { searah } from '../searah'
import * as THREE from 'three'
import type { Fx } from '../../fx'
import { COMMON, hot, type Uniforms } from '../../glsl'
import { rakit, type U } from '../../pesawat/fase3/alat'
import { PENJARA } from '../../pesawat/fase4/gurun'
import { MISIL_DINGIN } from '../../pesawat/fase4/kapadokia'
import { heightAt, rng } from '../../world'
import { inMirror } from '../mirror'
import { kawan } from '../skuadron'
import { toon, type Part } from '../toon'
import { CELAH, DEBU, MULAI, PANTAI, at, half } from './gurun'
import type { Lari } from './lari'

function bintang(scene: THREE.Scene, uniforms: Uniforms) {
  const r = rng(451), P: number[] = [], S: number[] = []; for (let i = 0; i < 900; i++) { const a = r() * 6.283, y = 0.06 + 0.94 * r() ** 1.4, k = Math.sqrt(1 - Math.min(1, y * y)); P.push(Math.cos(a) * k * 90, y * 90, Math.sin(a) * k * 90); S.push(r() < 0.09 ? 3 : r() < 0.4 ? 2 : 1, r()) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(S, 2))
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms, depthTest: false, depthWrite: false, vertexShader: COMMON + 'in vec2 aS; flat out float k; void main(){ k = aS.y; gl_Position = projectionMatrix * viewMatrix * vec4(position + uCam, 1.0); gl_PointSize = aS.x; }', fragmentShader: COMMON + `flat in float k; out vec4 o; void main(){ if (k > 0.9 && sin(uTime * 5.0 + k * 900.0) > 0.7) discard; o = vec4(k < 0.3 ? ${hot('#ffe9b0')} : k < 0.7 ? ${hot('#f2c46a')} : ${hot('#fff6da')}, 1.0); }` })); m.frustumCulled = false; m.renderOrder = -9; scene.add(m); return m
}
export function makeGurun(scene: THREE.Scene, uniforms: Uniforms, fx: Fx) {
  const r = rng(45), v = new THREE.Vector3(); bintang(scene, uniforms)
  const penjara = rakit(uniforms as unknown as U, PENJARA), p0 = at(MULAI - 330, 30); penjara.scale.setScalar(1.3); penjara.position.set(p0.x, heightAt(p0.x, p0.z) + 2, p0.z); penjara.rotation.y = p0.yaw + 0.3; scene.add(penjara)
  // semak kering, batu lepas, dan pagar tua di dasar ngarai; api unggun kecil di pantai
  const P: Part[] = []; for (let k = 0; k < 230; k++) { const s = 300 + r() * (PANTAI - 200), lat = (r() < 0.5 ? -1 : 1) * (half(s) * (0.5 + 0.5 * r())), p = at(s, lat), y = heightAt(p.x, p.z), q = 2 + r() * 6; if (y > 40) continue; P.push(r() < 0.55 ? { g: new THREE.IcosahedronGeometry(q, 0).scale(1, 0.6, 1.2), color: ['#a8503c', '#8f4038', '#c06a48'][k % 3], at: [p.x, y + q * 0.2, p.z], turn: [0, r() * 6, 0] } : { g: new THREE.ConeGeometry(q * 0.6, q * 1.4, 5), color: ['#a98a4e', '#8d7a52'][k % 2], at: [p.x, y + q * 0.6, p.z], turn: [0.2 * r(), r() * 6, 0] }) }
  // lampu tua di kedua bibir tiap celah sempit: bekas jalan tambang
  for (const c of CELAH) for (const k of [-1, 1]) { const p = at(c.s - 20, c.lat + k * (c.half + 7)), y = heightAt(p.x, p.z); P.push({ g: new THREE.BoxGeometry(1, 9, 1), color: '#5a4038', at: [p.x, 40, p.z] }, { g: new THREE.IcosahedronGeometry(2.6, 1), color: '#ffb84a', glow: 2, at: [p.x, 45, p.z] }, { g: new THREE.IcosahedronGeometry(1.8, 1), color: '#ffb84a', glow: 2, at: [p.x, 22, p.z] }); void y }
  toon(scene, uniforms, P)
  const jet = { cole: kawan(scene, uniforms, 'cole'), mateo: kawan(scene, uniforms, 'mateo'), zainab: kawan(scene, uniforms, 'zainab') }; for (const k of Object.values(jet)) inMirror(k.group)
  // lampu terbang malam di jet pengejar: supaya tetap terbaca di kaca spion yang gelap
  const lampu = Object.values(jet).map(() => { const m = toon(scene, uniforms, [{ g: new THREE.IcosahedronGeometry(1.1, 1), color: '#fff3cc', glow: 2, at: [0, -1.5, -14] }, { g: new THREE.IcosahedronGeometry(0.8, 1), color: '#ff4a32', glow: 2, at: [-11, 0, 4] }, { g: new THREE.IcosahedronGeometry(0.8, 1), color: '#5dffa0', glow: 2, at: [11, 0, 4] }], 6); m.rotation.order = 'YXZ'; inMirror(m); return m })
  const misil = rakit(uniforms as unknown as U, MISIL_DINGIN); misil.scale.setScalar(1.9); misil.visible = false; inMirror(misil); scene.add(misil); let kabut = 0
  return {
    jet, penjara,
    reset() { for (const k of Object.values(jet)) k.trailReset(); misil.visible = false },
    step(g: Lari, dt: number, main: boolean) {
      penjara.visible = g.s < 1800; g.kejar.forEach((k, i) => { const j = jet[k.siapa], l = lampu[i], ada = main && k.pergi < 9; j.group.visible = l.visible = ada; j.trail.visible = false; if (!ada) return; for (const m of [j.group, l]) { m.position.copy(k.pos); m.rotation.set(Math.atan2(k.vel.y, 130) * 0.6, k.yaw, k.bank); searah(m, dt) } j.u.uBurn.value = k.pergi < 0 ? 0.7 : 0.3; j.u.uGround.value.y = Math.max(0, heightAt(k.pos.x, k.pos.z)); j.trailStep(dt) })
      const n = g.misil; misil.visible = main && !!n; if (n) { misil.position.copy(n.pos); misil.lookAt(v.copy(n.pos).sub(n.dir)); fx.trail(n.pos) }
      if ((kabut -= dt) < 0) { kabut = 0.05; for (const d of DEBU) if (d.s > g.s - 60 && d.s < g.s + 900) { const p = at(d.s + (r() - 0.5) * d.r * 1.8, d.lat + (r() - 0.5) * d.r * 1.5); fx.dust(p.x, 9 + r() * 5, p.z, 5, 5, 11) } }
      // terbang rendah di atas debu: kepulan besar di belakang Pipit
      const d = g.petak; if (main && d && Math.hypot(g.s - d.s, g.lat - d.lat) < d.r * 1.25 && g.f.pos.y < g.tune.rendah) for (let i = 0; i < 6; i++) { const s = Math.sin(g.f.yaw), c = Math.cos(g.f.yaw), a = 14 + r() * 50, b = (r() - 0.5) * 44; fx.dust(g.f.pos.x + s * a + c * b, 10 + r() * 22, g.f.pos.z + c * a - s * b, s * 14, c * 14, 24 + r() * 14) }
    },
  }
}
