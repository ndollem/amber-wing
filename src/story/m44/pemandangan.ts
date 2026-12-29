// Benda khas 4.4: ratusan balon (yang dekat berbentuk lengkap, yang jauh satu gambar berulang), cerobong batu, pesawat Leyla, misil manusia, ledakan, dan selembar kertas yang terbakar.
import * as THREE from 'three'
import { COMMON, FRAG, c, hot, type Uniforms } from '../../glsl'
import type { Fx } from '../../fx'
import { rakit, type U } from '../../pesawat/fase3/alat'
import { BALON as BENTUK, MISIL_DINGIN, PESAWAT_LEYLA } from '../../pesawat/fase4/kapadokia'
import { HAZE, heightAt, rng } from '../../world'
import { makePuffs } from '../clouds'
import { toon, type Part } from '../toon'
import type { Kawal } from './kawal'
import { BALON, HALF, LONG, at } from './lembah'

/** tuf berlapis merah muda dan krem; dipanggil sesudah temanya dipasang. Dasar lembah dan dataran atasnya memakai warna yang sama, lebih rata */
export const TUF = () => `{ float ky = fract((wp.y + (b2.g - 0.5) * 22.0 + (b.r - 0.5) * 6.0) / 44.0), kt = lit * 2.0 + (st - 0.5) * 1.2 + (b.g - 0.5) * 1.3 + 0.5;
  rock = ky < 0.42 ? ramp(${c('#7a4a5e')}, ${c('#b97a72')}, ${c('#e6ac86')}, ${c('#fbdca8')}, kt) : ky < 0.6 ? ramp(${c('#8a5c74')}, ${c('#c9908c')}, ${c('#f0c4a4')}, ${c('#fff0cf')}, kt) : ramp(${c('#6f4560')}, ${c('#a86a72')}, ${c('#d6937c')}, ${c('#f4c494')}, kt); }`
const DEKAT = 12, WARNA = ['#c9463c', '#2f7f8f', '#e0843a', '#8a5aa0', '#4a8a5c', '#d9728a'], KEDUA = ['#f2c46a', '#f3e4cc', '#7a3a5c', '#f0b85a', '#f3e4cc', '#4a4a86']
export function makeKapadokia(scene: THREE.Scene, uniforms: Uniforms, fx: Fx) {
  const r = rng(44), v = new THREE.Vector3(), rgb = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255)
  // --- balon jauh: satu mesh berulang
  const g = new THREE.InstancedBufferGeometry(), dasar = new THREE.LatheGeometry([[0.9, 0], [1.05, 1.4], [0.5, 1.5], [1.2, 4.7], [3.9, 7.4], [7.2, 11.6], [8, 14.4], [6.6, 18.5], [3, 20.6], [0, 21]].map(([x, y]) => new THREE.Vector2(x, y)), 10); g.index = dasar.index; g.setAttribute('position', dasar.getAttribute('position')); g.setAttribute('normal', dasar.getAttribute('normal'))
  const A = new THREE.InstancedBufferAttribute(new Float32Array(BALON.length * 4), 4), B = new THREE.InstancedBufferAttribute(new Float32Array(BALON.flatMap(b => [...rgb(WARNA[b.corak]), 0])), 4), C = new THREE.InstancedBufferAttribute(new Float32Array(BALON.flatMap(b => rgb(KEDUA[b.corak]))), 3); g.setAttribute('aA', A); g.setAttribute('aB', B); g.setAttribute('aC', C); g.instanceCount = BALON.length
  const jauh = new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms, side: THREE.DoubleSide,
    vertexShader: COMMON + /* glsl */ `in vec4 aA, aB; in vec3 aC; out vec3 n, wp, op; flat out vec4 w; flat out vec3 w2; void main(){ op = position; w = aB; w2 = aC; n = normal; wp = position * aA.w + aA.xyz; gl_Position = aA.w < 0.01 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(wp, 1.0); }`,
    fragmentShader: COMMON + FRAG + /* glsl */ `in vec3 n, wp, op; flat in vec4 w; flat in vec3 w2; out vec4 o; void main(){ vec3 N = normalize(n); if (dot(N, uCam - wp) < 0.0) N = -N; float t = dot(N, L) * 1.6 + 1.4 + N.y * 0.4, a = floor(atan(op.z, op.x) * 1.5915 + 0.5); vec3 k = op.y < 1.6 ? vec3(0.42, 0.29, 0.24) : op.y < 4.4 ? vec3(0.3, 0.2, 0.25) : mod(a, 2.0) > 0.5 ? w.rgb : w2; if (op.y > 1.6 && op.y < 4.4 && bayer() > 0.35) discard;
      k = ramp(k * 0.45, k * 0.72, k, mix(k, vec3(1.0, 0.95, 0.85), 0.4), t); if (op.y > 4.4 && bayer() < w.a * smoothstep(19.0, 6.0, op.y) * 0.8) k = mix(k, ${hot('#ffd27a')}, 0.6); o = vec4(haze(k, wp, ${HAZE}.0), 1.0); }` })); jauh.frustumCulled = false; jauh.renderOrder = 2; scene.add(jauh)
  // --- balon dekat: bentuk lengkap dengan keranjang dan orang yang melambai
  const dekat = BENTUK.flatMap((b, c) => Array.from({ length: Math.ceil(DEKAT / 6) }, () => { const m = rakit(uniforms as unknown as U, b); m.visible = false; scene.add(m); return { m, c, i: -1, u: m.userData.gerak as { uNyala: { value: number } } } }))
  // --- cerobong batu: tiang kerucut bertopi gelap di kedua sisi, dengan jendela gua yang menyala
  const P: Part[] = []; for (let k = 0; k < 250; k++) { const s = r() * LONG, lat = (r() < 0.5 ? -1 : 1) * (126 + r() * (HALF - 60)), p = at(s, lat), y = heightAt(p.x, p.z) - 4, h = 26 + r() * r() * 74, w = 7 + h * 0.13, c = ['#e2b48c', '#d49a7c', '#eac8a0', '#c98a72'][k % 4]; P.push({ g: new THREE.CylinderGeometry(w * 0.34, w, h, 7), color: c, at: [p.x, y + h / 2, p.z], turn: [0.05 * (r() - 0.5), r() * 6, 0.05 * (r() - 0.5)] }, { g: new THREE.ConeGeometry(w * 0.78, h * 0.2, 7), color: '#7d5a5c', at: [p.x, y + h * 1.06, p.z] }); if (k % 5 === 0) for (let j = 0; j < 3; j++) { const a = r() * 6.28; P.push({ g: new THREE.BoxGeometry(2, 3, 2), color: '#ffd77a', glow: 2, at: [p.x + Math.cos(a) * w * 0.72, y + h * (0.3 + 0.14 * j), p.z + Math.sin(a) * w * 0.72] }) } } toon(scene, uniforms, P)
  const leyla = rakit(uniforms as unknown as U, PESAWAT_LEYLA), misil = rakit(uniforms as unknown as U, MISIL_DINGIN); leyla.scale.setScalar(1.35); leyla.rotation.order = 'YXZ'; misil.scale.setScalar(1.8); misil.visible = false; scene.add(leyla, misil)
  const kertas = toon(scene, uniforms, [{ g: new THREE.PlaneGeometry(1.5, 2), color: '#f7ecd8', at: [0, 0, 0] }, { g: new THREE.PlaneGeometry(1.5, 0.2), color: '#ff9a34', glow: 2, at: [0, -0.94, 0.02] }, { g: new THREE.PlaneGeometry(0.2, 2), color: '#ff7a2a', glow: 2, at: [0.7, 0, 0.02] }, { g: new THREE.PlaneGeometry(1, 0.1), color: '#5a4652', at: [-0.1, 0.5, 0.02] }, { g: new THREE.PlaneGeometry(0.9, 0.08), color: '#5a4652', at: [-0.14, 0.2, 0.02] }], 7); kertas.visible = false
  const asap = makePuffs(scene, uniforms, 34), asal = new THREE.Vector3(), arah = new THREE.Vector3(0, 0, -1); let api = 0
  return {
    leyla, misil, kertas,
    ledakkan(p: THREE.Vector3) { fx.kill(p); fx.air(p.x, p.y, p.z); fx.land(p.x, p.y - 8, p.z); asap(Array.from({ length: 34 }, (_, i) => ({ x: p.x + (r() - 0.5) * 34, y: p.y - 30 + i * 1.6, z: p.z + (r() - 0.5) * 34, s: 9 + r() * 15, ember: i < 12 ? 0.8 : 0, rise: 9 + r() * 8, span: 150 }))) },
    /** letakkan kertasnya di antara kamera dan tempat ledakan */
    depan(pos: THREE.Vector3, aim: THREE.Vector3) { asal.copy(pos); arah.subVectors(aim, pos).setY(0).normalize() },
    bersih() { asap([]); kertas.visible = misil.visible = false },
    step(k: Kawal, dt: number) {
      const l = k.leyla; leyla.visible = l.ada; leyla.position.copy(l.pos); leyla.rotation.set(l.pitch, l.yaw, l.bank); if (l.ada && l.hp < k.tune.hp * 0.5 && (api -= dt) < 0) { api = 0.12; fx.damaged(v.copy(l.pos), l.hp <= 1.5) }
      const urut: { i: number; d: number }[] = []; BALON.forEach((b, i) => { const d = Math.abs(b.s - k.s); if (b.s > k.s - 90 && d < 460) urut.push({ i, d }) }); urut.sort((a, b) => a.d - b.d); const pilih = new Set<number>(); for (const c of [0, 1, 2, 3, 4, 5]) { const mau = urut.filter(x => BALON[x.i].corak === c).slice(0, 2).map(x => x.i), slot = dekat.filter(x => x.c === c); slot.forEach(s => { if (!mau.includes(s.i)) s.i = -1 }); for (const i of mau) if (!slot.some(s => s.i === i)) { const s = slot.find(s => s.i < 0); if (s) s.i = i } for (const s of slot) if (s.i >= 0) pilih.add(s.i) }
      for (const s of dekat) { s.m.visible = s.i >= 0; if (s.i < 0) continue; const b = BALON[s.i]; k.balon(s.i, s.m.position); s.m.scale.setScalar(b.besar); const q = k.goyang[s.i]; s.m.rotation.set(0.22 * q * Math.sin(k.time * 4.2), b.ph, 0.26 * q * Math.sin(k.time * 3.6 + 1)); s.u.uNyala.value = k.nyala(b) }
      BALON.forEach((b, i) => { const jauhnya = Math.abs(b.s - k.s) > 4200 || pilih.has(i); k.balon(i, v); A.setXYZW(i, v.x, v.y, v.z, jauhnya ? 0 : b.besar); B.setW(i, k.nyala(b)) }); A.needsUpdate = B.needsUpdate = true
      misil.visible = k.phase === 'misil'; if (misil.visible) { misil.position.copy(k.misil.pos); misil.lookAt(v.copy(k.misil.pos).sub(k.misil.dir)); fx.trail(k.misil.pos) }
      kertas.visible = k.phase === 'ledak' && k.t > 2.2; if (kertas.visible) { const T = k.t - 2.2, x = 1.6 * Math.sin(T * 1.7); kertas.position.copy(asal).addScaledVector(arah, 13).add(v.set(-arah.z * x, 6.4 - 1.25 * T, arah.x * x)); kertas.rotation.set(T * 2.3, T * 1.6, Math.sin(T * 2)); if (Math.random() < 0.25) fx.burning(v.copy(kertas.position)) }
    },
  }
}
