// Benda khas 6.1: pelampung kapal selam Sekar, cahaya amber KM Teratai di dasar laut, dan gambar dari kamera Sekar.
import * as THREE from 'three'
import type { Fx } from '../../fx'
import { COMMON, FRAG, hot, type Uniforms } from '../../glsl'
import { SELAM } from '../../pesawat/fase6/laut'
import { benda } from '../f6/rupa'
import { box, toon } from '../toon'
import { SEKAR } from './teratai'

export function makeLaut(scene: THREE.Scene, uniforms: Uniforms, fx: Fx) {
  const { g: kapal, u: k } = benda(scene, uniforms, SELAM, 4.4); kapal.position.set(SEKAR.x, 1.5, SEKAR.z)
  // pelampung bertali: tanda di permukaan selama Sekar menyelam
  const pelampung = toon(scene, uniforms, [{ g: new THREE.CylinderGeometry(9, 11, 7, 12), color: '#e8662a' }, { g: new THREE.CylinderGeometry(9.2, 9.2, 2, 12), color: '#fff4e2', at: [0, 1, 0] }, { g: box(1.6, 30, 1.6), color: '#5d5b74', at: [0, 18, 0] }, { g: box(12, 8, 0.8), color: '#f2c230', at: [6, 29, 0] }, { g: new THREE.IcosahedronGeometry(2.4, 1), color: '#ffd766', glow: 2, at: [0, 35, 0] }]); pelampung.position.set(SEKAR.x, 0, SEKAR.z); pelampung.visible = false
  // cahaya dari bawah laut: amber, berdenyut pelan
  const u = { ...uniforms, uAda: { value: 0 } }, cahaya = new THREE.Mesh(new THREE.PlaneGeometry(620, 620).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: u, depthWrite: false, transparent: true, vertexShader: COMMON + 'out vec3 wp; void main(){ wp = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }',
    fragmentShader: COMMON + FRAG + /* glsl */ `uniform float uAda; in vec3 wp; out vec4 o; void main(){ vec2 e = wp.xz - vec2(${SEKAR.x}.0, ${SEKAR.z}.0); e.x *= 1.9; vec4 a = texture(uBrush, wp.xz / 260.0 + uTime * 0.004); float r = length(e) / 270.0 + (a.g - 0.5) * 0.7 + (a.b - 0.5) * 0.4, g = uAda * (1.0 - smoothstep(0.0, 1.0, r)) * (0.8 + 0.2 * sin(uTime * 1.5)); if (bayer() > g * 1.25) discard; o = vec4(ramp(${hot('#c06a1c')}, ${hot('#eb9a32')}, ${hot('#ffc95e')}, ${hot('#fff0b8')}, g * 3.0 + (a.r - 0.5)), 1.0); }` })); cahaya.position.set(SEKAR.x, 1.2, SEKAR.z); cahaya.renderOrder = 3; scene.add(cahaya)
  let buih = 0
  return {
    /** selam 0..1: Sekar sudah di bawah; ada 0..1: cahaya kapal terlihat */
    step(dt: number, time: number, selam: number, ada: number) {
      kapal.visible = selam < 1; if (k.uPutar) k.uPutar.value = time * 9; kapal.position.y = 1.5 + 0.5 * Math.sin(time * 0.9) - selam * 34; kapal.rotation.set(-0.35 * Math.min(1, selam * 3), 0.5, 0.03 * Math.sin(time * 0.7)); pelampung.visible = selam > 0.35; pelampung.position.y = -8 * (1 - Math.min(1, (selam - 0.35) * 3)) + 0.7 * Math.sin(time * 1.1); pelampung.rotation.set(0.05 * Math.sin(time * 0.8), 0, 0.06 * Math.sin(time * 0.6)); u.uAda.value += (ada - u.uAda.value) * Math.min(1, dt * 0.6)
      if ((buih -= dt) < 0 && selam > 0) { buih = selam < 1 ? 0.08 : 0.5; fx.wake(SEKAR.x + (Math.random() - 0.5) * 24, SEKAR.z + (Math.random() - 0.5) * 24) }
    },
  }
}

