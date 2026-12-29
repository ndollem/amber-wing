// Jatuhnya Lumbung (akhir 3.6): miring sangat pelan, ujungnya menyentuh gurun lebih dulu, terseret dua kilometer sambil membelah tanah, lalu berhenti dan sunyi.
// Perutnya retak tetapi tidak terbakar: ledakan hanya di tepi badan, penopang, dan sayapnya.
import * as THREE from 'three'
import type { Fx } from '../../fx'
import { COMMON, FRAG, c, hot, type Uniforms } from '../../glsl'
import { HAZE, heightAt, rng, smooth, tanahDi, ubahTanah } from '../../world'
import { box, toon, type Part } from '../toon'
import { GURUN, LUMBUNG_DI, SENTUH, SERET, SKALA, maju } from './ngarai'

/** detik: mulai lepas, menyentuh gurun, berhenti */
export const LEPAS = 3, SENTUH_T = 9, HENTI = 17
const P = 2.05, JALAN = (t: number) => (t < LEPAS ? 0 : t < SENTUH_T ? SENTUH * ((t - LEPAS) / (SENTUH_T - LEPAS)) ** 2.4 : SENTUH + SERET * (1 - (1 - Math.min(1, (t - SENTUH_T) / (HENTI - SENTUH_T))) ** P))
/** laju seretan 1..0 */ export const seret = (t: number) => (t < SENTUH_T || t > HENTI ? 0 : (1 - (t - SENTUH_T) / (HENTI - SENTUH_T)) ** (P - 1))
/** jarak pusat kapal di sepanjang arah jatuhnya */ export const jalan = JALAN
export function poseJatuh(t: number, o: THREE.Object3D) {
  const s = JALAN(t), p = maju(s), k = Math.min(1, Math.max(0, (t - LEPAS) / (SENTUH_T - LEPAS))), q = Math.min(1, Math.max(0, (t - SENTUH_T) / (HENTI - SENTUH_T))), guncang = seret(t)
  o.position.set(p.x, t < SENTUH_T ? LUMBUNG_DI.y - 48 - (LUMBUNG_DI.y - 48 - GURUN.y - 345) * k * k : GURUN.y + 345 - 215 * smooth(0, 0.75, q) + 9 * guncang * Math.sin(t * 7.3) * smooth(0, 0.1, q), p.z)
  o.rotation.set(0.102 + 0.10 * smooth(0, LEPAS + 3, t) - 0.15 * smooth(0, 0.6, q) + 0.012 * guncang * Math.sin(t * 9), LUMBUNG_DI.yaw + Math.PI / 2 + 0.34 * smooth(0.05, 1, q), -0.09 - 0.30 * smooth(0, SENTUH_T, t) + 0.31 * smooth(0, 0.55, q) + 0.015 * guncang * Math.sin(t * 6.1), 'YXZ'); o.scale.setScalar(SKALA); o.updateMatrixWorld(true); return o
}
/** paritnya: setengah lebar, dalam */
const W = 350, DALAM = 58, DEPAN = 330, AWAL = SENTUH + 40, AKHIR = SENTUH + SERET + DEPAN
/** saat ujung depan kapal melewati titik a */
const kapan = (a: number) => { let l = LEPAS, r = HENTI + 0.01; if (JALAN(r) + DEPAN < a) return HENTI; for (let i = 0; i < 24; i++) { const m = (l + r) / 2; if (JALAN(m) + DEPAN < a) l = m; else r = m } return r }

export function makeJatuh(scene: THREE.Scene, uniforms: Uniforms, fx: Fx, world: { height: THREE.DataTexture; info: THREE.DataTexture }, batu: THREE.Material) {
  const r = rng(91), yw = LUMBUNG_DI.yaw, fxx = -Math.sin(yw), fzz = -Math.cos(yw), rx = Math.cos(yw), rz = -Math.sin(yw), v = new THREE.Vector3()
  // --- parit: tanahnya benar-benar turun di belakang ujung kapal, dengan tanggul tanah di kedua sisinya
  const asli = new Map<number, number>(); let sampai = 0
  const gali = (dari: number, ke: number) => { if (ke <= dari) return; const A = maju(dari - 20, -W - 170), B = maju(ke + 20, W + 170), C = maju(dari - 20, W + 170), D = maju(ke + 20, -W - 170), X = [A.x, B.x, C.x, D.x], Z = [A.z, B.z, C.z, D.z]
    ubahTanah(world, Math.min(...X), Math.min(...Z), Math.max(...X), Math.max(...Z), (x, z, k) => { const dx = x - LUMBUNG_DI.x, dz = z - LUMBUNG_DI.z, a = fxx * dx + fzz * dz, l = Math.abs(rx * dx + rz * dz), h0 = asli.get(k) ?? tanahDi(k); if (a < AWAL - 60 || a > ke || l > W + 160) return tanahDi(k); if (!asli.has(k)) asli.set(k, h0)
      const m = smooth(AWAL - 60, AWAL + 260, a), w = W * (0.62 + 0.38 * m) + 26 * Math.sin(a / 83) + 14 * Math.sin(a / 31), lubang = 1 - smooth(w * 0.55, w, l), tanggul = smooth(w - 24, w + 26, l) * (1 - smooth(w + 40, w + 150, l)); return h0 - (DALAM + 7 * Math.sin(l / 21 + a / 240) + 5 * Math.sin(a / 47)) * lubang * m + (36 + 12 * Math.sin(a / 39 + l)) * tanggul * m }) }
  const pulih = () => { if (!asli.size) return; const A = maju(AWAL - 80, -W - 190), B = maju(AKHIR + 40, W + 190), C = maju(AWAL - 80, W + 190), D = maju(AKHIR + 40, -W - 190), X = [A.x, B.x, C.x, D.x], Z = [A.z, B.z, C.z, D.z]; ubahTanah(world, Math.min(...X), Math.min(...Z), Math.max(...X), Math.max(...Z), (_x, _z, k) => asli.get(k) ?? tanahDi(k)); asli.clear(); sampai = 0 }

  // --- menara batu yang dirobohkan
  const gumpal = (q: number, k: number) => { const g = new THREE.IcosahedronGeometry(q, 2), p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), m = 1 + 0.12 * Math.sin(x * 0.13 + k) * Math.sin(z * 0.15 + k * 2) + 0.08 * Math.sin(y * 0.2 + k); p.setXYZ(i, x * m, y * m * 0.95, z * m) } return g }
  const menara = [[1720, 210, 1], [1960, -260, 0.8], [2190, 90, 1.25], [2420, -120, 0.9], [2600, 330, 1.1], [2860, -300, 1.2], [3050, 60, 0.75], [2050, 620, 1.1], [2700, -640, 1]].map(([a, l, q], i) => { const g = new THREE.Group(), p = maju(a, l); for (let k = 0; k < 6; k++) { const m = new THREE.Mesh(gumpal((k === 5 ? 46 : 36 - k * 1.5) * q, i * 3 + k), batu); m.position.y = (18 + k * 44) * q; m.renderOrder = 2; m.frustumCulled = false; g.add(m) } g.position.set(p.x, heightAt(p.x, p.z) - 6, p.z); g.rotation.order = 'YXZ'; g.rotation.y = yw + (l < 0 ? 0.5 : -0.5); scene.add(g); return { g, t: Math.abs(l) > 500 ? 1e9 : kapan(a - 40), y: g.position.y } })

  // --- debu dan ledakan: gumpalan besar yang lahir di tempat dan waktu yang sudah dihitung
  const N = 176, A = new Float32Array(N * 4), B = new Float32Array(N * 4), C = new Float32Array(N * 3); const isi = (i: number, a: number, l: number, y: number, besar: number, lahir: number, umur: number, api: number, laju: [number, number, number]) => { const p = maju(a, l); A.set([p.x, y, p.z, besar], i * 4); B.set([lahir, umur, api, r()], i * 4); C.set([fxx * laju[0] + rx * laju[2], laju[1], fzz * laju[0] + rz * laju[2]], i * 3) }
  for (let i = 0; i < N; i++) {
    if (i < 28) { const s = r() < 0.5 ? -1 : 1; isi(i, SENTUH + 250 + r() * 420, s * r() * 620, GURUN.y + 10, 120 + r() * 170, SENTUH_T + r() * 0.5, 4 + r() * 3, 0, [90 + r() * 160, 50 + r() * 90, s * (30 + r() * 110)]) } // hantaman pertama
    else if (i < 146) { const u = (i - 28) / 118, a = AWAL + u * (AKHIR - AWAL), s = i % 2 ? 1 : -1, depan = i % 5 === 0; isi(i, a, depan ? (r() - 0.5) * 600 : s * (W * 0.75 + r() * 170), GURUN.y + 5, 105 + r() * 165, kapan(a) + r() * 0.35, 4.5 + r() * 3.5, 0, [(depan ? 150 : 60) * seret(kapan(a)) * (0.5 + r()), 45 + r() * 95, s * (30 + r() * 80)]) } // dinding debu di sepanjang parit
    else { const u = (i - 146) / 29, t = u < 0.25 ? 1.2 + u * 26 : SENTUH_T + 0.2 + (u - 0.25) * 8.4, s = i % 2 ? 1 : -1, di = JALAN(t) + (r() - 0.3) * 500; isi(i, di, s * (520 + r() * 240), t < SENTUH_T ? LUMBUNG_DI.y - 90 - 700 * Math.max(0, (t - LEPAS) / 6) ** 2 : GURUN.y + 170 + r() * 90, 46 + r() * 74, t, 1.7 + r() * 1.3, 1, [120 * seret(t), 40 + r() * 40, s * 50]) } // ledakan di tepi badan dan pangkal penopang
  }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('aA', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('aB', new THREE.InstancedBufferAttribute(B, 4)); g.setAttribute('aC', new THREE.InstancedBufferAttribute(C, 3)); g.instanceCount = N
  const u = { ...uniforms, uT: { value: 0 } }, debu = new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: u, depthWrite: false, vertexShader: COMMON + /* glsl */ `uniform float uT; in vec4 aA, aB; in vec3 aC; out vec2 q; out vec3 wp; flat out float k, api, seed; void main(){ float t = uT - aB.x; k = t / aB.y; api = aB.z; seed = aB.w; float s = t < 0.0 || k > 1.0 ? 0.0 : aA.w * (api > 0.5 ? 0.35 + 1.1 * sqrt(k) : 0.45 + 1.25 * (1.0 - exp(-t * 0.9))); vec3 p = aA.xyz + aC * (1.0 - exp(-t * 0.8)) / 0.8; p.xz += vec2(3.0, 1.5) * t; wp = p; vec4 w = viewMatrix * vec4(p, 1.0); q = position.xy * 1.42; w.xy += position.xy * s * 1.36; gl_Position = s < 0.1 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * w; }`,
    fragmentShader: COMMON + FRAG + /* glsl */ `in vec2 q; in vec3 wp; flat in float k, api, seed; out vec4 o; void main(){ vec2 lump = textureLod(uBrush, q * 0.06 + seed * 5.1, 0.0).bg - 0.5; float r = length(q) + lump.x * 0.7; if (r > 1.0 || bayer() < max(smoothstep(0.5, 1.0, r), smoothstep(api > 0.5 ? 0.35 : 0.55, 1.0, k))) discard;
      float t = 1.2 + q.y * 1.2 + lump.y * 2.6; vec3 col = ramp(${c('#6a4458')}, ${c('#a86a60')}, ${c('#dba27c')}, ${c('#f7d6a6')}, t); if (api > 0.5) col = mix(ramp(${hot('#a8342a')}, ${hot('#ee6a2c')}, ${hot('#ffc24a')}, ${hot('#fff6d0')}, 3.0 - r * 2.4 - k * 3.4 + lump.y * 2.0), ramp(${c('#3a3046')}, ${c('#5b4b60')}, ${c('#85707c')}, ${c('#b59a96')}, t), step(bayer(), smoothstep(0.25, 0.6, k))); o = vec4(haze(col, wp, ${HAZE}.0), 1.0); }` })); debu.frustumCulled = false; debu.renderOrder = 5; debu.visible = false; scene.add(debu)

  // --- pecahan yang tertinggal di parit: lempeng badan, rusuk, dan pecahan damar. Tiap ruas muncul sesudah kapalnya lewat
  const RUAS = 7, sisa = Array.from({ length: RUAS }, (_, n) => { const L: Part[] = [], a0 = AWAL + 120 + (n * (SERET - 420)) / RUAS; for (let i = 0; i < 26; i++) { const a = a0 + r() * ((SERET - 420) / RUAS), l = (r() - 0.5) * 2 * (W + 60), p = maju(a, l), y = GURUN.y - (Math.abs(l) < W * 0.7 ? DALAM - 4 : -22), q = 6 + r() * 20, j = i % 13; if (j < 7) L.push({ g: new THREE.TetrahedronGeometry(3 + r() * 9).scale(0.7, 1.5, 0.7), glow: 1, color: '#ffb03a', at: [p.x, y + 3, p.z], turn: [r() * 3, r() * 3, r()] }); else if (j < 11) L.push({ g: box(q * 2.4, 3 + r() * 3, q * 1.6), color: j % 2 ? '#327d8f' : '#245468', at: [p.x, y + 5, p.z], turn: [(r() - 0.5) * 1.1, r() * 6, (r() - 0.5) * 0.9] }); else L.push({ g: new THREE.TorusGeometry(q * 2.6, 4 + r() * 3, 6, 10, 1.7), color: '#1f3f5c', at: [p.x, y, p.z], turn: [r() - 0.5, r() * 6, r()] }) } const m = toon(scene, uniforms, L); m.visible = false; return { m, t: kapan(a0 + (SERET - 420) / RUAS + DEPAN) + 0.3 } })
  let acc = 0
  return {
    reset() { pulih(); debu.visible = false; for (const s of sisa) s.m.visible = false; for (const m of menara) { m.g.rotation.x = 0; m.g.position.y = m.y; m.g.visible = true } },
    step(t: number, dt: number) {
      u.uT.value = t; debu.visible = t > 1; if (t < SENTUH_T) return; acc += dt
      const ujung = Math.min(AKHIR, JALAN(t) + DEPAN - 120); if (acc > 0.3 && ujung > sampai + 24) { acc = 0; gali(Math.max(AWAL - 80, (sampai || AWAL) - 14), ujung); sampai = ujung }
      for (const s of sisa) s.m.visible = t > s.t; for (const m of menara) { const k = t - m.t; if (k < 0) continue; m.g.rotation.x = -Math.min(1.5, 0.3 * k + 1.6 * k * k); m.g.position.y = m.y - 60 * smooth(0.5, 2.4, k); m.g.visible = k < 3 }
      if (seret(t) > 0.05) for (let i = 0; i < 3; i++) { const p = maju(JALAN(t) + 260 + Math.random() * 380, (Math.random() - 0.5) * 1100); fx.dust(p.x, GURUN.y + 20 + Math.random() * 60, p.z, fxx * 200 * seret(t), fzz * 200 * seret(t), 26) } void v
    },
  }
}
