// Gambar pengejar: jetnya, garis bidik dan peluru jejak, dan kamera belakang kecil di atas layar.
import * as THREE from 'three'
import { COMMON, c, type Uniforms } from '../glsl'
import { makeJet } from '../jet'
import { $ } from '../stage'
import type { Chaser } from './chaser'
import type { CanyonFlight } from './flight'
import { route } from './route'

const N = 46, REAR = 1
export function makeHunter(scene: THREE.Scene, uniforms: Uniforms) {
  const jet = makeJet(scene, uniforms, true); jet.u.uBurn.value = 0.6; jet.group.visible = jet.trail.visible = false
  jet.group.traverse(o => { if (o.renderOrder !== 3) o.layers.enable(REAR) }) // bayangan tidak ikut di kamera belakang
  // tiap ruas = dua pita bersilang, supaya terlihat dari arah mana pun
  const buf = new THREE.Float32BufferAttribute(new Float32Array(N * 24), 3).setUsage(THREE.DynamicDrawUsage), idx: number[] = [], g = new THREE.BufferGeometry()
  for (let i = 0; i < N * 2; i++) { const a = i * 4; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) }
  g.setAttribute('position', buf); g.setIndex(idx)
  const u = { ...uniforms, uHot: { value: 0 } }
  const lines = new THREE.Mesh(g, new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: u, side: THREE.DoubleSide,
    vertexShader: COMMON + 'void main(){ gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }',
    fragmentShader: COMMON + `uniform float uHot; out vec4 o; void main(){ o = vec4(uHot > 1.5 ? ${c('#fff3b0')} : uHot > 0.5 ? ${c('#ff5a30')} : ${c('#e0341f')}, 1.0); }`,
  }))
  lines.frustumCulled = false; lines.visible = false; lines.layers.enable(REAR); scene.add(lines)
  const seg = (i: number, s: number, len: number, w: number, side: number, y: number) => {
    const p = (d: number) => { const q = (route.wrap(d) / route.step), a = Math.floor(q) % route.count, b = (a + 1) % route.count, t = q - Math.floor(q), yaw = route.yaw[a]; return [route.x[a] + (route.x[b] - route.x[a]) * t + Math.cos(yaw) * side, route.z[a] + (route.z[b] - route.z[a]) * t - Math.sin(yaw) * side, Math.cos(yaw), -Math.sin(yaw)] }
    const a = p(s), b = p(s + len); let k = i * 8
    for (const e of [a, b]) for (const n of [-w, w]) buf.setXYZ(k++, e[0] + e[2] * n, y, e[1] + e[3] * n)
    for (const e of [a, b]) for (const n of [-w, w]) buf.setXYZ(k++, e[0], y + n, e[1])
  }
  const cam = new THREE.PerspectiveCamera(10, 2.4, 3, 900), aim = new THREE.Vector3(), dark = new THREE.Color('#2a2440'), old = new THREE.Color()
  cam.layers.set(REAR)
  let on = false
  return {
    reset() { jet.trailReset() },
    step(dt: number, h: Chaser | null, f: CanyonFlight) {
      if (h?.here && !on) jet.trailReset()
      on = !!h?.here; jet.group.visible = jet.trail.visible = on; lines.visible = on && h!.phase !== 'wait'
      if (!h || !on) return
      jet.group.position.set(h.x, h.y, h.z); jet.group.rotation.set(h.pitch, h.yaw, h.lean); jet.trailStep(dt)
      if (!lines.visible) return
      const s = f.at * route.step + (f.pos.x - route.x[f.at]) * -Math.sin(route.yaw[f.at]) + (f.pos.z - route.z[f.at]) * -Math.cos(route.yaw[f.at])
      if (h.phase === 'aim') {
        u.uHot.value = h.cue ? 1 : 0
        const show = h.cue || (h.t * 9) % 1 < 0.72, w = h.cue ? 0.75 : 0.42, long = h.cue ? 8.2 : 4.5
        const grid = Math.ceil((s - 100) / 8) * 8 // ruas diam di dunia, jadi terlihat dilewati
        for (let i = 0; i < N; i++) seg(i, grid + i * 8, show ? long : 0, w, h.u, h.lineY)
      } else {
        u.uHot.value = 2
        for (let i = 0; i < N; i++) { const d = -130 + ((h.t * 760 + i * 37) % 520), live = i < 28; seg(i, s + d, live ? 15 : 0, 0.62, h.u + Math.sin(i * 7.3) * 5, h.lineY + Math.cos(i * 4.1) * 3) }
      }
      buf.needsUpdate = true
    },
    /** gambar kamera belakang ke kotak #rear di atas gambar utama */
    mirror(renderer: THREE.WebGLRenderer, h: Chaser | null, f: CanyonFlight, show: boolean) {
      const box = $('rear')
      box.classList.toggle('on', show); box.classList.toggle('aim', show && h?.phase === 'aim'); box.classList.toggle('fire', show && (h?.phase === 'fire' || !!h?.cue))
      if (!show) return
      const r = box.getBoundingClientRect(), e = renderer.domElement, full = e.getBoundingClientRect(), k = e.width / full.width
      const x = Math.round((r.left + box.clientLeft - full.left) * k), w = Math.round(box.clientWidth * k), ht = Math.round(box.clientHeight * k), y = e.height - Math.round((r.top + box.clientTop - full.top) * k) - ht
      cam.position.copy(f.pos); cam.position.y += 5; cam.aspect = w / ht
      aim.set(Math.sin(f.yaw), 0, Math.cos(f.yaw)).multiplyScalar(110).add(f.pos)
      if (h?.here) aim.lerp(jet.group.position, 0.8)
      cam.lookAt(aim); cam.updateProjectionMatrix(); cam.updateMatrixWorld()
      renderer.getClearColor(old); const alpha = renderer.getClearAlpha()
      renderer.setScissorTest(true); renderer.setScissor(x, y, w, ht); renderer.setViewport(x, y, w, ht); renderer.setClearColor(dark, 1)
      renderer.render(scene, cam)
      renderer.setScissorTest(false); renderer.setViewport(0, 0, e.width, e.height); renderer.setClearColor(old, alpha)
    },
  }
}
