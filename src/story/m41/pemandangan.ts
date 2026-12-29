// Benda khas 4.1: sungai lava yang mengikuti jalur, gerbang uji, semburan uap, lengkung es, hanggar, dan uap tipis di atas lava. Bentuknya dari pesawat/fase4/islandia.ts.
import * as THREE from 'three'
import type { Fx } from '../../fx'
import type { Uniforms } from '../../glsl'
import { bentukDari, catBaru, gerakkan, rakit, type Cat, type U } from '../../pesawat/fase3/alat'
import { GERBANG_UJI, HANGGAR_ES, LAVA, UAP as BENTUK_UAP } from '../../pesawat/fase4/islandia'
import { heightAt, rng } from '../../world'
import { makePuffs, type Puff } from '../clouds'
import { toon, type Part } from '../toon'
import { kuatUap, type Uji } from './damar'
import { AKHIR, GERBANG, HANGGAR, LAVA_W, S3, S4, SKALA, UAP, at, half } from './es'

const RUAS = 240, JUMLAH = 11
/** ruas lava dibengkokkan mengikuti jalur di GPU: uA dan uB = x, z, arah di kedua ujungnya */
const BENGKOK = /* glsl */ `uniform vec3 uA, uB;
  vec2 maju(float a){ return vec2(-sin(a), -cos(a)); }
  float putaran(float t){ float d = uB.z - uA.z; d = atan(sin(d), cos(d)); return uA.z + d * t; }
  vec3 arah(vec3 v){ float a = putaran((60.0 - position.z) / 120.0), k = cos(a), s = sin(a); return vec3(v.x * k + v.z * s, v.y, -v.x * s + v.z * k); }
  vec3 letak(vec3 p){ float t = (60.0 - p.z) / 120.0, t2 = t * t, t3 = t2 * t, a = putaran(t); vec2 c = (2.0 * t3 - 3.0 * t2 + 1.0) * uA.xy + (t3 - 2.0 * t2 + t) * ${RUAS}.0 * maju(uA.z) + (3.0 * t2 - 2.0 * t3) * uB.xy + (t3 - t2) * ${RUAS}.0 * maju(uB.z); vec2 q = c + vec2(cos(a), -sin(a)) * p.x * ${(LAVA_W / 17.5).toFixed(3)}; return vec3(q.x, 1.4 + p.y * 1.7, q.y); }`

export function makeIslandia(scene: THREE.Scene, uniforms: Uniforms, fx: Fx) {
  const r = rng(83), v = new THREE.Vector3()
  // --- lava: sekumpulan ruas yang dipakai bergantian di sekitar jet
  const bentuk = bentukDari(LAVA).g, lava = Array.from({ length: JUMLAH }, () => { const u = { ...uniforms, uA: { value: new THREE.Vector3() }, uB: { value: new THREE.Vector3() } }, m = catBaru(u as unknown as U, LAVA.cat as Cat, false); gerakkan(m, { angka: () => ({}), vertex: BENGKOK }); const q = new THREE.Mesh(bentuk, m); q.frustumCulled = false; q.renderOrder = 2; scene.add(q); return { q, u, i: -1 } })
  const aliri = (s: number) => { const awal = Math.floor((s - 260) / RUAS); for (let k = 0; k < JUMLAH; k++) { const i = awal + k, l = lava[((i % JUMLAH) + JUMLAH) % JUMLAH]; if (l.i === i) continue; l.i = i; const a = at(i * RUAS), b = at((i + 1) * RUAS + 2); l.u.uA.value.set(a.x, a.z, a.yaw); l.u.uB.value.set(b.x, b.z, b.yaw) } }
  // --- gerbang: tiga yang terdekat, masing-masing lampunya sendiri
  const gerbang = Array.from({ length: 3 }, () => { const u = { ...uniforms, ...GERBANG_UJI.gerak!.angka() } as unknown as U, g = rakit(u, GERBANG_UJI); g.scale.setScalar(SKALA); g.visible = false; scene.add(g); return { g, u } })
  // --- uap
  const uap = Array.from({ length: 4 }, () => { const u = { ...uniforms, ...BENTUK_UAP.gerak!.angka() } as unknown as U, g = rakit(u, BENTUK_UAP); g.scale.set(2.5, 2.4, 2.5); g.visible = false; scene.add(g); return { g, u } })
  const hanggar = rakit(uniforms as unknown as U, HANGGAR_ES); hanggar.scale.setScalar(2.2); hanggar.position.set(HANGGAR.x, heightAt(HANGGAR.x, HANGGAR.z) + 4, HANGGAR.z); hanggar.rotation.y = HANGGAR.yaw + Math.PI + 0.7; scene.add(hanggar)
  // --- es: gigi es di bibir celah, tiga lengkung alami di atasnya, dan bongkah di dataran
  const ES = ['#c4dcf0', '#a9c9e6', '#e8f1fa'], P: Part[] = []; for (let k = 0; k < 150; k++) { const s = S3 - 200 + r() * (S4 - S3 + 200), sisi = r() < 0.5 ? -1 : 1, lat = sisi * (half(s) + 14 + r() * 26), p = at(s, lat), y = heightAt(p.x, p.z), h = 18 + r() * 40; P.push({ g: new THREE.ConeGeometry(4 + r() * 6, h, 5), color: ES[k % 3], at: [p.x, y + h * 0.35, p.z], turn: [0.25 * (r() - 0.5), r() * 6, 0.3 * (r() - 0.5)] }) }
  for (const s of [S3 + 1080, S3 + 2550, S3 + 3900]) { const W = half(s) + 46; for (let k = -13; k <= 13; k++) { const t = k / 13, p = at(s + 5 * Math.sin(k * 2.1), t * W), y = 184 - 64 * t * t + 4 * Math.sin(k * 2.7); P.push({ g: new THREE.IcosahedronGeometry(24 + 5 * Math.sin(k * 1.7), 0).scale(1, 0.75, 1.15), color: ES[k % 4 ? 0 : 2], at: [p.x, y, p.z], turn: [k * 0.7, k * 1.3, 0] }, { g: new THREE.ConeGeometry(3.4, 16 + (k * k) % 9, 5).rotateX(Math.PI), color: '#e8f1fa', at: [p.x, y - 22, p.z] }) } }
  for (let k = 0; k < 120; k++) { const s = 300 + r() * (AKHIR - 300); if (s > S3 - 300 && s < S4) continue; const lat = (r() < 0.5 ? -1 : 1) * (LAVA_W + 40 + r() * 80), p = at(s, lat), q = 4 + r() * 9; P.push({ g: new THREE.IcosahedronGeometry(q, 1).scale(1, 0.8, 1.1), color: r() < 0.35 ? '#5a4f62' : ES[k % 3], at: [p.x, heightAt(p.x, p.z) + q * 0.3, p.z], turn: [0, r() * 6, 0] }) }
  toon(scene, uniforms, P)
  // uap tipis yang selalu naik dari tepi lava
  const tipis: Puff[] = []; for (let k = 0; k < 170; k++) { const s = 200 + r() * AKHIR, sisi = r() < 0.5 ? -1 : 1, p = at(s, sisi * (LAVA_W + 24 + r() * 40)); tipis.push({ x: p.x, y: 6, z: p.z, s: 9 + r() * 15, rise: 7 + r() * 9, span: 60 + r() * 50 }) } makePuffs(scene, uniforms, 170, true)(tipis)
  let bara = 0
  return {
    step(e: Uji, dt: number) {
      hanggar.visible = e.s > S4; aliri(e.s); const awal = Math.max(0, e.berikut - 1)
      gerbang.forEach(({ g, u }, k) => { const i = awal + ((k - (awal % 3) + 3) % 3), q = GERBANG[i]; g.visible = !!q && Math.abs(q.s - e.s) < 2600 && !(e.latih && i < 2 && q.s < e.s); if (!q) return; const p = at(q.s, q.lat); g.position.set(p.x, Math.max(1, Math.min(8, heightAt(p.x, p.z))), p.z); g.rotation.y = p.yaw; (u as unknown as { uNyala: { value: number } }).uNyala.value = i === e.berikut && e.nyala > 0 && !e.latih ? 1 : 0 })
      const dekat = UAP.map((q, i) => ({ q, i })).filter(x => x.q.s > e.s - 150).slice(0, uap.length); uap.forEach(({ g, u }, k) => { const x = dekat[k]; g.visible = !!x && x.q.s - e.s < 1700; if (!g.visible) return; const p = at(x.q.s, x.q.lat); g.position.set(p.x, 2, p.z); g.rotation.y = x.i; (u as unknown as { uKuat: { value: number } }).uKuat.value = kuatUap(x.i, e.t) })
      if ((bara -= dt) < 0) { bara = 0.09; const p = at(e.s + 120 + r() * 700, (r() - 0.5) * 2 * LAVA_W); fx.burning(v.set(p.x, 6 + r() * 5, p.z)) }
      // serpih es yang melesat di sisi jet saat damar menyala: dunia terasa memanjang
      if (e.damar > 0.5 && Math.random() < 0.8) { const p = at(e.s + 260 + Math.random() * 160, (Math.random() < 0.5 ? -1 : 1) * (26 + Math.random() * 70)); fx.snow(p.x, e.f.pos.y - 18 + Math.random() * 46, p.z, 0, 0, 1.5) }
    },
  }
}
