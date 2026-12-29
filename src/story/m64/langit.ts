// Langit dan bumi 6.4: aurora di seluruh langit dan pantulannya di laut, kota-kota yang meredup lalu berpendar keemasan, pecahan armada, dan rangka payung.
import * as THREE from 'three'
import type { Fx } from '../../fx'
import { COMMON, FRAG, hot, type Uniforms } from '../../glsl'
import type { Cat, Rancangan } from '../../pesawat/fase3/alat'
import { LANDASAN_ES, PAYUNG, PECAHAN } from '../../pesawat/fase6/orbit'
import { heightAt, rng } from '../../world'
import { benda } from '../f6/rupa'
import { sebar, type Letak } from '../f6/tempel'
import { DARI, LEBAR, MULAI, type Longhorn } from './longhorn'

/** tirai cahaya menurut arah pandang; dipakai langit dan pantulannya */
const TIRAI = /* glsl */ `vec4 tirai(vec3 d){ vec2 p = d.xz / (d.y + 0.22); float isi = 0.0; vec3 w = vec3(0.0);
  for (int i = 0; i < 3; i++) { float k = float(i); vec2 q = mat2(0.8, 0.6, -0.6, 0.8) * p * (0.55 + k * 0.32) + vec2(k * 2.7, uTime * 0.012 * (1.0 + k * 0.5)); float a = textureLod(uBrush, q * vec2(0.05, 0.11) + k * 0.23, 0.0).g, b = textureLod(uBrush, vec2(q.x * 0.6 + a * 0.35, 0.3 + k * 0.17 + uTime * 0.003), 0.0).r;
    float garis = 1.0 - smoothstep(0.0, i == 0 ? 0.062 : 0.1, abs(a - 0.5 - 0.03 * sin(uTime * 0.2 + k * 2.0))), t = garis * (0.45 + 0.75 * b); vec3 c = i == 0 ? ${hot('#3fe08a')} : i == 1 ? ${hot('#ff6fb0')} : ${hot('#ffc24a')}; w += c * t; isi += t; }
  return vec4(w / max(isi, 0.001), clamp(isi, 0.0, 1.0)); }`
function aurora(scene: THREE.Scene, uniforms: Uniforms) {
  const kubah = new THREE.Mesh(new THREE.SphereGeometry(90, 40, 16, 0, Math.PI * 2, 0, 1.5), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms, side: THREE.BackSide, depthTest: false, depthWrite: false, transparent: true, vertexShader: COMMON + 'out vec3 d; void main(){ d = position; gl_Position = projectionMatrix * viewMatrix * vec4(position + uCam, 1.0); }',
    fragmentShader: COMMON + FRAG + TIRAI + /* glsl */ `in vec3 d; out vec4 o; void main(){ vec3 v = normalize(d); vec4 a = tirai(v); float k = a.a * smoothstep(0.02, 0.16, v.y); if (bayer() > k * 0.95) { vec2 s = floor(v.xz / (v.y + 0.35) * 210.0); if (v.y > 0.05 && fract(sin(dot(s, vec2(12.98, 78.23))) * 43758.5) > 0.9975) { o = vec4(1.0); return; } discard; } o = vec4(a.rgb * (0.55 + 0.5 * k), 1.0); }` })); kubah.frustumCulled = false; kubah.renderOrder = -8; scene.add(kubah)
  const air = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms, depthWrite: false, vertexShader: COMMON + 'out vec3 wp; void main(){ wp = position + vec3(uCam.x, 1.6, uCam.z); gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }',
    fragmentShader: COMMON + FRAG + TIRAI + /* glsl */ `in vec3 wp; out vec4 o; void main(){ if (hAt(wp.xz) > -1.0) discard; vec3 v = wp - uCam; float j = length(v); vec4 r = texture(uBrush, wp.xz / vec2(260.0, 90.0) + uTime * vec2(0.004, 0.008)); vec3 d = normalize(vec3(v.x, -v.y, v.z) / j + vec3(r.g - 0.5, 0.0, r.b - 0.5) * 0.22); vec4 a = tirai(d); if (bayer() > a.a * 0.62 * (1.0 - smoothstep(2600.0, 4400.0, j)) * (0.5 + r.r * 0.7)) discard; o = vec4(a.rgb * 0.6, 1.0); }` })); air.frustumCulled = false; air.renderOrder = 3; scene.add(air)
}
/** kota-kota di sepanjang jalur: lampu putih, padam, lalu amber yang lembut */
function kota(scene: THREE.Scene, uniforms: Uniforms) {
  const r = rng(640), P: number[] = [], K: number[] = [], S: number[] = [], KOTA = 26
  for (let k = 0; k < KOTA; k++) { const s = 900 + k * 900 + r() * 300, x0 = MULAI.x + (r() - 0.5) * 2600; for (let i = 0; i < 90; i++) { const a = r() * 6.28, d = Math.sqrt(-Math.log(1 - r() * 0.98)) * 150, x = x0 + Math.cos(a) * d, z = MULAI.z - s + Math.sin(a) * d, h = heightAt(x, z); if (h < 2) continue; P.push(x, h + 4, z); K.push(s); S.push(r()) } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(K, 1)); g.setAttribute('aR', new THREE.Float32BufferAttribute(S, 1)); const u = { ...uniforms, uS: { value: 0 } }
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: u, vertexShader: COMMON + 'in float aS, aR; uniform float uS; flat out vec3 k; void main(){ float t = (uS + 1500.0 - aS) / 700.0 - aR * 0.9; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); k = t < 0.0 ? vec3(0.92, 0.95, 1.0) : t < 0.55 ? vec3(0.05, 0.06, 0.12) : mix(vec3(0.75, 0.38, 0.1), vec3(1.0, 0.78, 0.35), clamp(t - 0.55, 0.0, 1.0) * (0.75 + 0.25 * sin(uTime * 1.5 + aR * 6.0))); gl_PointSize = t < 0.55 ? 2.0 : 3.0 + step(0.8, aR); }', fragmentShader: COMMON + 'flat in vec3 k; out vec4 o; void main(){ o = vec4(k, 1.0); }' })); m.frustumCulled = false; m.renderOrder = 3; scene.add(m); return u.uS
}
export function makeLangit(scene: THREE.Scene, uniforms: Uniforms, fx: Fx, e: Longhorn) {
  aurora(scene, uniforms); const uS = kota(scene, uniforms), landasan = benda(scene, uniforms, LANDASAN_ES, 1).g; landasan.position.set(MULAI.x, 262, MULAI.z + 120); landasan.visible = false
  // bangkai yang melayang: digabung per ruas 500 m, sisi bawahnya membara
  const bara = PECAHAN.map((p): Rancangan => ({ ...p, gerak: undefined, cat: { ...(p.cat as Cat), fungsi: 'const float uBara = 0.35;' } })), ruas: { s: number; g: THREE.Group }[] = []
  function susun() {
    for (const q of ruas) scene.remove(q.g); ruas.length = 0; const l: { s: number; jenis: number; o: Letak }[] = e.bangkai.map(b => ({ s: b.s, jenis: b.jenis, o: { x: MULAI.x + b.lat, y: b.y, z: MULAI.z - b.s, yaw: b.yaw, besar: b.r / 9.5 } }))
    for (let k = DARI[1]; k < DARI[2]; k += 500) for (let j = 0; j < 4; j++) { const q = l.filter(o => o.s >= k && o.s < k + 500 && o.jenis === j).map(o => o.o); if (q.length) ruas.push({ s: k, g: sebar(scene, uniforms, bara[j], q, true) }) }
  }
  /** dinding: pecahan rapat sebidang, dengan satu lubang */
  const dinding = Array.from({ length: 3 }, (_, k) => { const g = new THREE.Group(), r = rng(90 + k), l: Letak[] = []; for (let i = 0; i < 74; i++) { const c = i % 10, b = Math.floor(i / 10); l.push({ x: (c - 4.5) * 78 + (r() - 0.5) * 40, y: b * 72 + 60 + (r() - 0.5) * 30, z: (r() - 0.5) * 26, yaw: r() * 6.28, besar: 3.6 + r() * 1.4 }) } void g; return { l, isi: null as { m: THREE.Object3D; x: number; y: number }[] | null, root: new THREE.Group(), untuk: null as unknown } })
  for (const d of dinding) { d.root.visible = false; scene.add(d.root); d.isi = d.l.map((o, i) => { const { g } = benda(d.root, uniforms, bara[i % 4], o.besar); g.position.set(o.x, o.y, o.z); g.rotation.set(i * 1.3, o.yaw!, i * 0.7); return { m: g, x: o.x, y: o.y } }) }
  // pecahan yang jatuh, dan tiang tandanya
  const jatuh = Array.from({ length: 9 }, (_, i) => { const p = benda(scene, uniforms, PECAHAN[i % 4], 3.4, 3); p.g.visible = false; if (p.u.uBara) p.u.uBara.value = 1; return p.g }), uT = Array.from({ length: 9 }, () => ({ ...uniforms, uK: { value: 0 } })), tiang = uT.map(u => { const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 20, 1, true).translate(0, 0.5, 0), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: u, side: THREE.DoubleSide, transparent: true, depthWrite: false, vertexShader: COMMON + 'out vec3 p, n, w; void main(){ p = position; n = normal; w = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }', fragmentShader: COMMON + FRAG + `uniform float uK; in vec3 p, n, w; out vec4 o; void main(){ float tepi = 1.0 - abs(dot(normalize(n), normalize(vec3(uCam.x - w.x, 0.0, uCam.z - w.z)))), k = 0.10 + 0.34 * uK + 0.6 * smoothstep(0.72, 1.0, tepi); k *= 0.6 + 0.4 * step(fract(w.y / 60.0 + uTime * 2.4), 0.5); if (bayer() > k) discard; o = vec4(uK > 0.72 ? ${hot('#ffd766')} : ${hot('#ff4326')}, 1.0); }` })); m.frustumCulled = false; m.renderOrder = 7; m.visible = false; scene.add(m); return m })
  const payung = benda(scene, uniforms, PAYUNG, 5, 1); payung.g.visible = false; const inti = new THREE.Mesh(new THREE.IcosahedronGeometry(3.4, 2), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(1, 0.75, 0.25, THREE.LinearSRGBColorSpace), toneMapped: false })); inti.visible = false; scene.add(inti); let kunci = ''
  const titik = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })); const pijar = new THREE.Mesh(titik.geometry, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms, transparent: true, depthWrite: false, vertexShader: COMMON + 'out vec3 n, w; void main(){ n = normal; w = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }', fragmentShader: COMMON + FRAG + `in vec3 n, w; out vec4 o; void main(){ float k = pow(max(0.0, dot(normalize(n), normalize(uCam - w))), 3.0); if (bayer() > k * 0.7) discard; o = vec4(${hot('#ffe9a8')}, 1.0); }` })); pijar.scale.setScalar(5); titik.add(pijar); titik.visible = false; scene.add(titik); const v = new THREE.Vector3()
  return {
    payung, inti, titik,
    step(dt: number, T: number) {
      const k = e.siapa + e.level; if (k !== kunci) { kunci = k; susun() } uS.value = e.s; landasan.visible = false; void dt
      for (const q of ruas) q.g.visible = q.s + 500 > e.s - 200 && q.s < e.s + 2300
      dinding.forEach((d, i) => { const w = e.dinding.filter(q => q.s > e.s - 60 && q.s < e.s + 2100).sort((a, b) => a.s - b.s)[i]; d.root.visible = !!w; if (!w) return; d.root.position.set(MULAI.x, 0, MULAI.z - w.s); const buka = w.buka ? Math.min(1, w.t / 0.5) : 0; for (const p of d.isi!) { const dx = p.x - w.lat, dy = p.y - w.y, j = Math.hypot(dx, dy) || 1, perlu = w.r + 34, geser = j < perlu ? (perlu - j) * buka : 0; p.m.position.x = p.x + (dx / j) * geser; p.m.position.y = p.y + (dy / j) * geser; p.m.rotation.z += dt * 0.12 } })
      jatuh.forEach((m, i) => { const j = e.jatuhan[i], t = tiang[i]; m.visible = t.visible = !!j; if (!j) return; const sisa = Math.max(0, (j.s - e.s) / Math.max(90, e.f.speed)), x = MULAI.x + j.lat, z = MULAI.z - j.s, y = e.f.pos.y; m.position.set(x, y + (j.lewat ? -Math.min(1500, (e.s - j.s) * 6) : sisa * 330), z); m.rotation.set(T * 1.7 + j.id, T * 1.1, j.id); t.position.set(x, y - 700, z); t.scale.set(j.r, 2200, j.r); t.visible = !j.lewat; uT[i].uK.value = Math.min(1, 1 - sisa / j.tanda); if (m.position.y < y + 700) fx.burning(m.position) })
      if (e.phase === 'bangkai' && Math.random() < 0.25) { const b = e.bangkai[Math.floor(Math.random() * e.bangkai.length)]; if (b && Math.abs(b.s - e.s - 500) < 700) fx.damaged(v.set(MULAI.x + b.lat, b.y, MULAI.z - b.s), true) } void LEBAR
    },
  }
}
