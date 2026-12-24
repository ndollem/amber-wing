// Benda khas 1.4: mercusuar dengan nyala dan pendar di abu, karang di laut, lampu landasan, dan orang bersyal di kotak tuas.
import * as THREE from 'three'
import { COMMON, FRAG, hot, type Uniforms } from '../../glsl'
import { heightAt, rng } from '../../world'
import { RUNWAY } from '../m11/course'
import { airfield } from '../m11/view'
import { makeProps, type Box } from '../props'
import { BEACONS, flash, type Rock } from './night'

const TALL = 62
export const lampY = (i: number) => Math.max(0, heightAt(BEACONS[i].x, BEACONS[i].z)) + TALL

function towers(): Box[] {
  return BEACONS.flatMap(b => {
    const y = Math.max(0, heightAt(b.x, b.z)), out: Box[] = [{ x: b.x, y: y + 2, z: b.z, w: 44, h: 9, d: 40, taper: 0.7, color: '#88809a' }]
    for (let k = 0; k < 5; k++) out.push({ x: b.x, y: y + 11 + k * 9, z: b.z, w: 14 - k * 1.3, h: 9, d: 14 - k * 1.3, taper: 0.92, color: k % 2 ? '#fff2dc' : '#d8452f' })
    out.push({ x: b.x, y: y + 53, z: b.z, w: 13, h: 1.6, d: 13, color: '#4c465e' }, { x: b.x, y: y + 66, z: b.z, w: 11, h: 7, d: 11, taper: 0.1, color: '#d8452f' })
    return out
  })
}
/** karang: tiang batu bersegi, dengan gelang buih di permukaan supaya terbaca dari atas */
function rocks(list: Rock[]): Box[] {
  const r = rng(5)
  return list.flatMap(k => { const out: Box[] = []; let y = -6, w = k.r * 2.1
    for (let i = 0; i < 4; i++) { const h = (k.h + 6) / 4; out.push({ x: k.x + (r() - 0.5) * 4, y: y + h / 2, z: k.z + (r() - 0.5) * 4, w, h: h + 2, d: w * (0.8 + r() * 0.3), yaw: r() * 1.5, taper: 0.86, color: i % 2 ? '#a79fb8' : '#88809a' }); y += h; w *= 0.84 }
    for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; out.push({ x: k.x + Math.cos(a) * k.r * 1.35, y: 0.7, z: k.z + Math.sin(a) * k.r * 1.35, w: 9, h: 1, d: 3, yaw: -a + 1.57, color: '#e4f3ec' }) }
    return out })
}

export function makeScenery(scene: THREE.Scene, uniforms: Uniforms, list: Rock[]) {
  const field = airfield()
  makeProps(scene, uniforms, [...field.filter(b => !b.lit), ...towers(), ...rocks(list), { x: RUNWAY.start - 60, y: RUNWAY.y + 4, z: RUNWAY.z + 44, w: 4, h: 7, d: 3, color: '#c9a34a' }])
  const strip = makeProps(scene, uniforms, field.filter(b => b.lit).flatMap(b => [{ ...b, w: 2.4, h: 2.2, d: 2.4 }]))
  // orang bersyal yang berjalan menjauh dari kotak tuas, tangan di saku, tidak menoleh
  const man = makeProps(scene, uniforms, [{ x: 0, y: 2.6, z: 0, w: 1.3, h: 5, d: 1.1, color: '#6f7f8c' }, { x: 0, y: 6.4, z: 0, w: 2, h: 3.4, d: 1.4, color: '#4c5a7a' }, { x: 0, y: 9, z: 0, w: 1.4, h: 1.6, d: 1.4, color: '#c98a6c' }, { x: 0, y: 8.1, z: 0, w: 2, h: 0.9, d: 1.8, color: '#ff4a2e', lit: true }, { x: -1.3, y: 7.4, z: 0.4, w: 1.9, h: 0.7, d: 0.6, color: '#ff4a2e', lit: true, wave: true }])
  man.visible = false

  // nyala lampu: titik terang di menara, dan pendar lebar di lapisan abu di atasnya yang tetap tampak dari balik bukit
  const n = BEACONS.length, pos = new Float32Array(n * 6), kind = new Float32Array(n * 2), on = new THREE.BufferAttribute(new Float32Array(n * 2), 1).setUsage(THREE.DynamicDrawUsage), g = new THREE.BufferGeometry()
  BEACONS.forEach((b, i) => { pos.set([b.x, lampY(i), b.z, b.x, lampY(i) + 95, b.z], i * 6); kind[i * 2 + 1] = 1 })
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aKind', new THREE.BufferAttribute(kind, 1)); g.setAttribute('aOn', on)
  const lamps = new THREE.Points(g, new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms, depthTest: false, depthWrite: false, transparent: true,
    vertexShader: COMMON + /* glsl */ `
    in float aKind, aOn; flat out float k, a, size;
    void main(){
      vec4 v = viewMatrix * vec4(position, 1.0); float d = length(v.xyz); gl_Position = projectionMatrix * v; k = aKind; a = aOn;
      size = floor(k > 0.5 ? clamp(90000.0 / d, 26.0, 170.0) : clamp(34000.0 / d, 7.0, 62.0)) * 2.0 + 1.0; gl_PointSize = size; if (a < 0.02) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    }`,
    fragmentShader: COMMON + FRAG + /* glsl */ `
    flat in float k, a, size; out vec4 o;
    void main(){
      vec2 p = (floor(gl_PointCoord * size) - (size - 1.0) * 0.5) / (size * 0.5); float r = length(p);
      if (k > 0.5) { p.y *= 1.9; r = length(p); if (bayer() > (1.0 - r) * a * 0.55) discard; o = vec4(${hot('#b98a55')}, 1.0); return; }
      float star = max(1.0 - r * 2.6, 0.32 - min(abs(p.x), abs(p.y)) * 9.0 - r * 0.32);
      if (star * a < 0.02 && bayer() > (1.0 - r) * a * 0.8) discard;
      o = vec4(star * a > 0.3 ? ${hot('#fffbe0')} : star * a > 0.02 ? ${hot('#ffd766')} : ${hot('#d9953f')}, 1.0);
    }`,
  }))
  lamps.frustumCulled = false; lamps.renderOrder = 9; scene.add(lamps);
  const near = new THREE.Vector3()
  return {
    /** terang tiap mercusuar sekarang */
    glow: new Float32Array(n),
    step(t: number, next: number, cam: THREE.Vector3, runway: boolean, lit: number) {
      BEACONS.forEach((b, i) => { const a = flash(b, t) * (b.real && i < next ? 0.35 : 1); this.glow[i] = a; on.setX(i * 2, a); on.setX(i * 2 + 1, a) }); on.needsUpdate = true
      strip.visible = runway; man.visible = lit >= 0 && lit < 12; if (man.visible) { const s = lit * 5; man.position.set(RUNWAY.start - 52 + s * 0.5, RUNWAY.y - 0.5 + Math.abs(Math.sin(lit * 6)) * 0.3, RUNWAY.z + 46 + s); man.rotation.y = Math.PI * 0.85 }
      // kilat terdekat ikut menerangi laut dan tanah di sekitarnya
      let k = 0; BEACONS.forEach((b, i) => { const d = Math.hypot(b.x - cam.x, b.z - cam.z), w = this.glow[i] * Math.max(0, 1 - d / 1300) * 0.6; if (w > k) { k = w; near.set(b.x, lampY(i) - 20, b.z) } })
      if (k > uniforms.uFlash.value.w) uniforms.uFlash.value.set(near.x, near.y, near.z, k)
    },
  }
}
