// Benda khas 4.6: kota batu, senapan penjaga dan pelurunya, lapangan di tempat aman, penduduk yang naik ke Rajawali, armada di balik gunung, pembawa Fajar, dan kolom abu sesudah cahaya putih.
import * as THREE from 'three'
import type { Uniforms } from '../../glsl'
import type { Fx } from '../../fx'
import { rakit, type U } from '../../pesawat/fase3/alat'
import { KOTA_BATU, PEMBAWA, SENAPAN } from '../../pesawat/fase4/andes'
import { RAJAWALI_DAMAR_MUAT } from '../../pesawat/fase4/rajawali'
import { heightAt, rng } from '../../world'
import { makePuffs } from '../clouds'
import { hullMat, seed } from '../m21/view'
import { kawan } from '../skuadron'
import { toon, type Part } from '../toon'
import { AMAN, KOTA, KOTA_S, LAPANG, SK, at, half, pad } from './andes'
import { BESAR, KAKI, type Ungsi } from './ungsi'

type Angka = Record<string, { value: number }>
export function makeAndes(scene: THREE.Scene, uniforms: Uniforms, fx: Fx) {
  const r = rng(46), v = new THREE.Vector3(), U1 = uniforms as unknown as U
  const kota = rakit(U1, KOTA_BATU); kota.scale.setScalar(SK); kota.position.set(KOTA.x, KOTA.y - 2, KOTA.z); kota.rotation.y = KOTA.yaw; scene.add(kota)
  const muat = rakit(U1, RAJAWALI_DAMAR_MUAT); muat.scale.setScalar(BESAR); muat.rotation.order = 'YXZ'; muat.visible = false; scene.add(muat)
  const senapan = Array.from({ length: 6 }, (_, i) => { const g = rakit(U1, SENAPAN), s = 1150 + i * 260, k = i % 2 ? 1 : -1, p = at(s, k * half(s) * 0.86); g.scale.setScalar(2.2); g.position.set(p.x, heightAt(p.x, p.z) - 0.5, p.z); g.rotation.y = p.yaw + (k > 0 ? 1.2 : -1.2); scene.add(g); return { g, s, u: g.userData.gerak as Angka } })
  // peluru: garis pendek yang menyala
  const garis = Array.from({ length: 40 }, () => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 13), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(1, 0.72, 0.3, THREE.LinearSRGBColorSpace), toneMapped: false })); m.visible = false; m.frustumCulled = false; scene.add(m); return m })
  // rumah, jagung, dan obor kecil di lereng teras; tiap tempat aman punya lapangan batu, tenda, obor, dan orang yang menunggu
  const P: Part[] = []; for (let k = 0; k < 150; k++) { const s = 300 + r() * 6200, sisi = r() < 0.5 ? -1 : 1, p = at(s, sisi * (half(s) * 0.62 + r() * 190)), y = heightAt(p.x, p.z); if (y > 260 || y < 12) continue; const a = r() * 6; if (r() < 0.4) P.push({ g: new THREE.BoxGeometry(9, 6, 7), color: '#b9a08c', at: [p.x, y + 2.6, p.z], turn: [0, a, 0] }, { g: new THREE.CylinderGeometry(0.1, 6.6, 4.4, 4).rotateY(Math.PI / 4), color: r() < 0.5 ? '#a8763e' : '#8a5a4a', at: [p.x, y + 7.8, p.z], turn: [0, a, 0] }); else P.push({ g: new THREE.IcosahedronGeometry(2.4 + r() * 3, 0).scale(1.6, 0.5, 1), color: ['#e0a83a', '#c98a35', '#7f8f4e'][k % 3], at: [p.x, y + 0.6, p.z], turn: [0, a, 0] }) }
  for (const a of AMAN) { const p = pad(a), y = p.y; P.push({ g: new THREE.CylinderGeometry(33, 35, 3, 26), color: '#a99a92', at: [p.x, y - 1.3, p.z] }, { g: new THREE.CylinderGeometry(25, 25, 0.5, 26), color: '#cbb9a4', at: [p.x, y + 0.3, p.z] }); for (let i = 0; i < 10; i++) { const q = (i / 10) * 6.283; P.push({ g: new THREE.BoxGeometry(1.1, 6, 1.1), color: '#5a4038', at: [p.x + Math.cos(q) * 36, y + 2, p.z + Math.sin(q) * 36] }, { g: new THREE.IcosahedronGeometry(1.7, 1), color: '#ffb84a', glow: 2, at: [p.x + Math.cos(q) * 36, y + 6, p.z + Math.sin(q) * 36] }) } for (let i = 0; i < 5; i++) { const q = 2.4 + i * 0.42; P.push({ g: new THREE.ConeGeometry(8, 9, 4), color: ['#c9553c', '#d98a3a', '#7a4a7a', '#3f8a80', '#c9a04a'][i], at: [p.x + Math.cos(q + p.yaw) * 52, y + 3, p.z + Math.sin(q + p.yaw) * 52], turn: [0, q, 0] }) } for (let i = 0; i < 16; i++) { const q = r() * 6.28, R = 40 + r() * 7; P.push({ g: new THREE.CylinderGeometry(0.5, 0.9, 3, 5), color: ['#c9463c', '#e0843a', '#5a4a86', '#3f8a80', '#d9b25a'][i % 5], at: [p.x + Math.cos(q) * R, y + 1.4, p.z + Math.sin(q) * R] }, { g: new THREE.IcosahedronGeometry(0.7, 0), color: '#7a4a3c', at: [p.x + Math.cos(q) * R, y + 3.4, p.z + Math.sin(q) * R] }) } } toon(scene, uniforms, P)
  // ribuan orang yang terbungkus damar di kaki gunung. Tidak pernah disebut; hilang bersama cahayanya
  const O: Part[] = []; for (let i = 0; i < 1500; i++) { const g = Math.floor(i / 60), s = 3350 + g * 108 + (r() - 0.5) * 120, k = g % 2 ? 1 : -1, p = at(s, k * (half(s) * 0.5 + r() * r() * 70)), y = heightAt(p.x, p.z); if (y < 8 || y > 120 || Math.hypot(p.x - KOTA.x, p.z - KOTA.z) < 190) continue; O.push({ g: new THREE.IcosahedronGeometry(2.1, 0).scale(1, 2, 1), glow: 1, at: [p.x, y + 2, p.z], turn: [0, r() * 6, 0.2 * (r() - 0.5)] }) } const orang = toon(scene, uniforms, O)
  // penanda lapangan: lingkaran terang di tempat yang dituju
  const cincinTanah = toon(scene, uniforms, [{ g: new THREE.RingGeometry(23, 25.5, 40).rotateX(-Math.PI / 2), color: '#5dffa0', glow: 2 }, { g: new THREE.RingGeometry(8.4, 9.6, 30).rotateX(-Math.PI / 2), color: '#5dffa0', glow: 2 }], 3); cincinTanah.visible = false
  // armada: jauh sekali di balik gunung, mengikuti kamera seperti langit, jadi tidak pernah mendekat
  const geo = seed(), kulit = hullMat(uniforms, false), armada = Array.from({ length: 11 }, (_, i) => { const m = new THREE.Mesh(geo, kulit); m.scale.setScalar(70 + 60 * ((i * 7) % 5) / 4); m.rotation.order = 'YXZ'; m.renderOrder = 1; m.frustumCulled = false; scene.add(m); return { m, a: 0.55 + (i % 6) * 0.13 + Math.floor(i / 6) * 1.9, y: 1050 + 170 * ((i * 3) % 4), d: 5000 + 180 * (i % 3) } })
  const pembawa = rakit(U1, PEMBAWA), pu = pembawa.userData.gerak as Angka; pembawa.scale.setScalar(3); pembawa.rotation.order = 'YXZ'; pembawa.visible = false; scene.add(pembawa)
  const kolom = makePuffs(scene, uniforms, 60, true), cole = kawan(scene, uniforms, 'cole'), mateo = kawan(scene, uniforms, 'mateo'); let debu = 0
  return {
    muat, kota,
    bersih() { kolom([]); pembawa.visible = false },
    abu() { kolom(Array.from({ length: 60 }, (_, i) => { const k = i / 60, a = r() * 6.28, R = k < 0.55 ? 60 + r() * 90 : 160 + r() * 330; return { x: LAPANG.x + Math.cos(a) * R, y: k < 0.55 ? 60 + k * 1500 : 860 + r() * 200, z: LAPANG.z + Math.sin(a) * R, s: 130 + r() * 150 } })) },
    step(g: Ungsi, dt: number, cam: THREE.Vector3, main: boolean) {
      const { f } = g; senapan.forEach(k => { k.g.visible = Math.abs(k.s - g.s) < 1700; const a = Math.atan2(-(f.pos.x - k.g.position.x), -(f.pos.z - k.g.position.z)) - k.g.rotation.y, e = Math.atan2(Math.sin(a), Math.cos(a)); k.u.uPutar.value += (Math.max(-1, Math.min(1, e / 1.6)) - k.u.uPutar.value) * Math.min(1, dt * 3); k.u.uAngkat.value = Math.max(-1, Math.min(1, (f.pos.y - k.g.position.y) / 260)) })
      garis.forEach((m, i) => { const p = g.peluru[i]; m.visible = main && !!p && p.t > 0; if (m.visible) { m.position.copy(p.pos); m.lookAt(v.copy(p.pos).add(p.vel)) } })
      const tuju = g.phase === 'antar' || g.phase === 'turun'; cincinTanah.visible = main && tuju; if (tuju) { const p = g.tujuan; cincinTanah.position.set(p.x, p.y + 0.9, p.z); cincinTanah.scale.setScalar(g.tune.lingkar / 9 > 1.9 ? 1.25 : 1) }
      // Rajawali yang sedang memuat atau menurunkan penduduk memakai model berisi orang
      const diam = main && (g.phase === 'muat' || g.phase === 'pamit' || g.phase === 'bongkar'); muat.visible = diam; if (diam) { muat.position.copy(f.pos); muat.rotation.set(0, f.yaw, 0) }
      if (main && (g.phase === 'turun' || g.phase === 'naik') && (debu -= dt) < 0) { debu = 0.03; const y = g.phase === 'naik' ? LAPANG.y : g.tujuan.y, h = f.pos.y - y; if (h < 70) for (let i = 0; i < 2; i++) { const a = r() * 6.28; fx.dust(f.pos.x + Math.cos(a) * 14, y + 2, f.pos.z + Math.sin(a) * 14, Math.cos(a) * 34, Math.sin(a) * 34, 9 + r() * 8) } }
      for (const k of armada) { k.m.visible = main ? g.phase !== 'putih' && g.phase !== 'selesai' : true; const a = k.a; k.m.position.set(cam.x + Math.sin(a) * k.d, k.y + 20 * Math.sin(uniforms.uTime.value * 0.2 + k.a * 5), cam.z - Math.cos(a) * k.d); k.m.rotation.y = -a + 1.2 }
      // Cole menemani di perjalanan kedua; Mateo berlari ke jetnya dan naik ke sekolah di puncak
      kota.visible = !(main && ((g.phase === 'putih' && g.t > 1) || g.phase === 'selesai')); orang.visible = kota.visible; const c = cole.group; c.visible = main && g.ke === 2 && (g.phase === 'antar' || g.phase === 'naik'); cole.trail.visible = false; if (c.visible) { const y = f.yaw; v.set(f.pos.x - Math.sin(y) * 34 + Math.cos(y) * 62, f.pos.y + 12, f.pos.z - Math.cos(y) * 34 - Math.sin(y) * 62); if (c.position.distanceTo(v) > 260) c.position.copy(v); c.position.lerp(v, 1 - Math.exp(-2.4 * dt)); c.rotation.order = 'YXZ'; c.rotation.set(f.pitch, f.yaw, f.bank * 0.9); cole.u.uBurn.value = 0.4 }
      const m = mateo.group; m.visible = main && g.phase === 'pamit' && g.t > 10.5; mateo.trail.visible = false; if (m.visible) { const k = Math.min(1, (g.t - 10.5) / 8), e = k * k, y = KOTA.yaw + 2.3; m.position.set(LAPANG.x + 60 * Math.cos(y) - Math.sin(y) * 260 * e, LAPANG.y + 14 + 120 * e, LAPANG.z - 60 * Math.sin(y) - Math.cos(y) * 260 * e); m.rotation.order = 'YXZ'; m.rotation.set(0.35 * k, y, 0.3 * k); mateo.u.uBurn.value = 0.9 }
      // pembawa Fajar lewat tinggi di atas, berlawanan arah dengan Rajawali
      const T = g.phase === 'keluar' ? g.t : -1, D = g.tune.keluar; pembawa.visible = main && T > D * 0.16 && T < D * 0.62; if (pembawa.visible) { const k = (T - D * 0.16) / (D * 0.46), p = at(g.s + 3000 - 4600 * k, -60); pembawa.position.set(p.x, 500, p.z); pembawa.rotation.set(0, p.yaw + Math.PI, 0); pu.uPintu.value = Math.max(0, Math.min(1, (k - 0.35) * 4)); pu.uSiap.value = 0.15 + 0.85 * k }
      if (main && g.phase === 'putih' && g.t > 4) for (let i = 0; i < 2; i++) fx.snow(cam.x + (r() - 0.5) * 120, cam.y + 30 + r() * 20, cam.z + (r() - 0.5) * 120, 3, 2, 1)
    },
  }
}
void [KOTA_S, KAKI]
