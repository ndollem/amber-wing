// Benda khas 6.2: Kano yang hangus, kolom jelaga tempat bersembunyi, garis senapan, dan petak pasar yang masih keemasan.
import * as THREE from 'three'
import type { Fx } from '../../fx'
import { COMMON, hot, type Uniforms } from '../../glsl'
import { PASAR as RUPA_PASAR, RERUNTUHAN } from '../../pesawat/fase6/kano'
import { heightAt, rng } from '../../world'
import { makePuffs, type Puff } from '../clouds'
import { benda } from '../f6/rupa'
import { hamparan } from '../f6/selubung'
import { sebar, type Letak } from '../f6/tempel'
import { SEKTOR } from '../m34/kano'
import { LAMA_TEMBAK, PASAR, TINGGI_JELAGA, jelagaDekat, type Harmattan } from './harmattan'

const DEKAT = 7, GUMPAL = 13
export function makeHangus(scene: THREE.Scene, uniforms: Uniforms, fx: Fx, utuh: number[]) {
  const r = rng(62), boleh = (x: number, z: number) => Math.hypot(x - PASAR.x, z - PASAR.z) > 620 && !utuh.some(n => { const s = SEKTOR.find(q => q.n === n)!; return Math.hypot(x - s.x, z - s.z) < 420 })
  // satu gabungan per sektor, supaya yang di belakang kamera tidak ikut digambar
  const petak = (n: number, k: number, letak: () => [number, number]) => { const l: Letak[] = []; for (let i = 0; i < n; i++) { const [x, z] = letak(); if (boleh(x, z)) l.push({ x, y: heightAt(x, z) - 0.6, z, yaw: Math.floor(r() * 4) * 1.5708 + k, besar: 1.5 + r() * 0.8 }) } if (l.length) sebar(scene, uniforms, RERUNTUHAN[k % 4], l, false) }
  for (const s of SEKTOR) for (let k = 0; k < 4; k++) petak(5, k, () => { const a = r() * 6.283, d = 40 + Math.sqrt(r()) * 420; return [s.x + Math.cos(a) * d, s.z + Math.sin(a) * d] })
  for (let k = 0; k < 9; k++) petak(5, k, () => [3400 + (k % 3) * 1750 + r() * 1700, 3000 + Math.floor(k / 3) * 2050 + r() * 2000])
  // yang masih keemasan: sektor empat selalu, dan sektor yang dulu sengaja dibiarkan pemain
  const pasar = benda(scene, uniforms, RUPA_PASAR, 2.1).g; pasar.position.set(PASAR.x, heightAt(PASAR.x, PASAR.z), PASAR.z); pasar.rotation.y = PASAR.arah; hamparan(scene, uniforms, PASAR.x, heightAt(PASAR.x, PASAR.z) + 0.8, PASAR.z, 190)
  for (const n of utuh) { const s = SEKTOR.find(q => q.n === n); if (!s || n === 4) continue; const g = benda(scene, uniforms, RUPA_PASAR, 1.8).g; g.position.set(s.x, heightAt(s.x, s.z), s.z); g.rotation.y = s.arah + 1.1; hamparan(scene, uniforms, s.x, heightAt(s.x, s.z) + 0.8, s.z, 240) }
  // --- jelaga
  const asap = makePuffs(scene, uniforms, DEKAT * GUMPAL + 40); let kunci = '', debu = 0
  const isi = (e: Harmattan) => { const tegang = e.phase === 'terkunci' || e.phase === 'hana', l = jelagaDekat(e.f.pos.x, e.f.pos.z, 2300).filter(j => !e.buyar.has(`${j.i},${j.j}`) && !(tegang && Math.hypot(j.x - e.f.pos.x, j.z - e.f.pos.z) < 1100)).slice(0, DEKAT), k = l.map(j => `${j.i},${j.j}`).join(' '); if (k === kunci) return; kunci = k; const R = e.tune.jelaga, p: Puff[] = []; for (const j of l) { const q = rng(j.i * 97 + j.j * 13 + 5); for (let i = 0; i < GUMPAL; i++) { const a = q() * 6.28, d = q() * R * 0.52, y = (i / GUMPAL) * TINGGI_JELAGA; p.push({ x: j.x + Math.cos(a) * d + y * 0.12, y: 18 + y, z: j.z + Math.sin(a) * d, s: R * (0.52 + 0.3 * q()) * (0.75 + 0.35 * (y / TINGGI_JELAGA)) }) } }
    // dinding jelaga di sekeliling pasar: baru tersibak di akhir
    if (e.phase !== 'selesai') for (let i = 0; i < 40; i++) { const a = (i / 40) * 6.283, d = 300 + (i % 3) * 60; p.push({ x: PASAR.x + Math.cos(a) * d, y: 26 + (i % 4) * 26, z: PASAR.z + Math.sin(a) * d, s: 92 + (i % 5) * 10 }) } asap(p) }
  // --- garis senapan: berkedip saat membidik, menjadi peluru saat menembak
  const u = { ...uniforms, uTembak: { value: 0 }, uTanda: { value: 0 } }, garis = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 6, 1, true).rotateX(-Math.PI / 2).translate(0, 0, -0.5), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: u, side: THREE.DoubleSide, depthWrite: false, transparent: true, vertexShader: COMMON + 'out float z; void main(){ z = -position.z * 2400.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: COMMON + `uniform float uTembak, uTanda; in float z; out vec4 o; void main(){ if (uTembak > 0.5) { float k = fract(z / 90.0 - uTime * 9.0); if (k > 0.45) discard; o = vec4(k < 0.2 ? ${hot('#fff6d0')} : ${hot('#ffb03a')}, 1.0); } else { if (fract(z / 36.0 - uTime * 2.0) > 0.35 + 0.6 * uTanda) discard; o = vec4(${hot('#ff3a22')}, 1.0); } }` })); garis.frustumCulled = false; garis.renderOrder = 7; garis.visible = false; scene.add(garis); const v = new THREE.Vector3()
  return {
    pasar,
    step(e: Harmattan, dt: number) {
      isi(e); const g = e.garis; garis.visible = !!g; if (g) { const nembak = g.t > g.tanda; u.uTembak.value = nembak ? 1 : 0; u.uTanda.value = Math.min(1, g.t / g.tanda); garis.position.copy(g.dari); garis.lookAt(v.copy(g.dari).sub(g.arah)); garis.scale.set(nembak ? 2.6 : 1.3, nembak ? 2.6 : 1.3, 2400); if (nembak && g.t < g.tanda + LAMA_TEMBAK && Math.random() < 0.5) fx.flare(e.z.pos) }
      // abu yang terbang rendah di sekitar jet, supaya lajunya terasa
      if ((debu -= dt) < 0) { debu = 0.12; const f = e.f, a = Math.random() * 6.28; fx.dust(f.pos.x - Math.sin(f.yaw) * 260 + Math.cos(a) * 120, Math.max(8, f.pos.y - 60 - Math.random() * 60), f.pos.z - Math.cos(f.yaw) * 260 + Math.sin(a) * 120, -30, 12, 9) }
    },
  }
}
