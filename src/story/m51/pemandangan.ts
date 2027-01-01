// Benda khas 5.1: dinding es, hutan purba di balik damar, suar, inti tua dan ruangnya, hewan kecil, runtuhan, dan bibir retakan yang menutup.
import * as THREE from 'three'
import type { Fx } from '../../fx'
import { c, hot, type Uniforms } from '../../glsl'
import { rng, smooth } from '../../world'
import type { Rancangan } from '../../pesawat/fase3/alat'
import { KULIT_KAYU, dahan } from '../../pesawat/kayu'
import { Builder, type V } from '../../shape'
import { BONGKAH_ES, HEWAN, HUTAN_ES, INTI_TUA, PAKIS, POS_ES } from '../../pesawat/fase5/antartika'
import { benda, salin } from '../fase5/benda'
import { box, toon, type Part } from '../toon'
import { UKUR, type Es, type Runtuhan, BONGKAH_R } from './es'
import { ATAS, HUTAN, LENGKUNG, MULUT, PILAR, RUANG, SUAR, at, half, lantai } from './retakan'

const ES = ['#22395c', '#3b6480', '#7fb0b8', '#cfe3dd']
/** warna medan: dataran salju di atas, es gelap yang licin di dalam, makin dekat ruang inti makin tersentuh cahaya amber */
export const MEDAN = () => `{ float jal = textureLod(uBrush, vec2(ruv.x / 300.0, wp.y / 58.0), 0.0).g, urat = abs(textureLod(uBrush, vec2(ruv.x / 420.0 + wp.y / 700.0, wp.y / 600.0), 0.0).b - 0.5), kilap = textureLod(uBrush, vec2(ruv.x / 34.0, wp.y / 620.0), 0.0).r;
  vec3 salju = ramp(${c('#6b6796')}, ${c('#a49fc6')}, ${c('#e3d8e2')}, ${c('#fff4e2')}, lit * 2.7 + (b.r - 0.5) * 0.6 + (b2.g - 0.5) * 0.9 + 0.45);
  float dalam = (1.0 - smoothstep(40.0, ${(ATAS - 20).toFixed(1)}, wp.y)), t = 0.75 + lit * 1.1 + (kilap - 0.5) * 1.5 + (jal - 0.5) * 1.6 + 0.9 * (1.0 - dalam);
  vec3 es = ramp(${c('#141f42')}, ${c('#24466a')}, ${c('#4d8596')}, ${c('#b9dcd8')}, t); if (urat < 0.0045 && jal > 0.5) es = ${c('#dcefe6')}; if (fract(wp.y / 41.0 + (b2.g - 0.5) * 0.7) < 0.05) es = mix(es, ${c('#8fc0c4')}, 0.55);
  col = wp.y > ${(ATAS - 26).toFixed(1)} + rough * 26.0 || steep > 0.86 ? salju : es;
  if (steep > 0.86 && wp.y < 120.0) col = ramp(${c('#2b3a66')}, ${c('#5d7f9c')}, ${c('#a8c9d0')}, ${c('#eaf3ec')}, lit * 1.5 + 0.7 + (b.r - 0.5) * 1.3 + (b2.g - 0.5) * 1.1);
  float a = (1.0 - smoothstep(120.0, 900.0, distance(wp.xz, vec2(${RUANG.x.toFixed(1)}, ${RUANG.z.toFixed(1)})))) * (1.0 - smoothstep(10.0, 210.0, wp.y)); if (a > 0.02) col = mix(col, ramp(${hot('#5a2f1a')}, ${hot('#a8621f')}, ${hot('#e39a3a')}, ${hot('#ffd98a')}, (steep > 0.86 ? 0.5 + (b.b - 0.5) * 2.2 + (b2.g - 0.5) * 2.4 : t) + a * 0.7 - 0.4), step(bayer(), a * 0.62)); }`

/** bongkah es bersudut; atas dan bawahnya menyempit */
function runcing(r: number, h: number, seed: number) { const g = new THREE.CylinderGeometry(r * 0.28, r, h, 7, 3), p = g.getAttribute('position'), a = rng(seed); const geser = Array.from({ length: 40 }, () => 0.82 + a() * 0.36); for (let i = 0; i < p.count; i++) { const k = geser[(Math.round(Math.atan2(p.getZ(i), p.getX(i)) * 3) + 12 + Math.round(p.getY(i) / h * 6) * 7 + 40) % 40]; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k) } const q = g.toNonIndexed(); q.computeVertexNormals(); return q }
export function makeEs(scene: THREE.Scene, uniforms: Uniforms, fx: Fx) {
  const r = rng(51), v = new THREE.Vector3()
  // --- hutan purba di dalam es: panel damar di dinding, muka depannya menghadap jalur
  const hutan = HUTAN_ES.map(h => benda(scene, uniforms, h, { tepi: false })); hutan.forEach(h => scene.remove(h))
  for (const [i, h] of HUTAN.entries()) { const a = at(h.s, h.sisi * (half(h.s) + 4)), o = salin(scene, hutan[i % 3]); o.position.set(a.x, lantai(h.s) + 3 + (i % 2) * 9, a.z); o.rotation.set(0, a.yaw + (h.sisi * Math.PI) / 2, 0); o.scale.setScalar(2.5) }
  const pakis = benda(scene, uniforms, PAKIS, { tepi: false }); scene.remove(pakis)
  // --- lengkung es di atas jalur, dan pilar di dasar
  const L: Part[] = [], T: Part[] = []
  for (const s of LENGKUNG) { const h = half(s) + 22, y = lantai(s) + 150 + r() * 26; for (let k = 0; k < 9; k++) { const u = (k / 8) * 2 - 1, a = at(s + (r() - 0.5) * 22, u * h); L.push({ g: runcing(21 + r() * 8, 60 + r() * 30, Math.round(s) + k), color: ES[1 + (k % 3)], turn: [Math.PI / 2 + (r() - 0.5) * 0.4, 0, a.yaw + Math.PI / 2 + (r() - 0.5) * 0.4], at: [a.x, y + 34 * (1 - u * u), a.z] }); if (k % 2) L.push({ g: runcing(3.4, 26 + r() * 20, k).rotateX(Math.PI), color: '#cfe3dd', at: [a.x, y + 34 * (1 - u * u) - 30, a.z] }) } }
  for (const p of PILAR) { const a = at(p.s, p.lat); T.push({ g: runcing(p.r, 150, Math.round(p.s)), color: ES[2], at: [a.x, lantai(p.s) + 70, a.z] }, { g: runcing(p.r * 0.62, 70, Math.round(p.s) + 3), color: ES[3], at: [a.x + p.r * 0.7, lantai(p.s) + 30, a.z + 4] }) }
  toon(scene, uniforms, L, 2); const pilar = toon(scene, uniforms, T, 2)

  // --- suar: tiang kecil yang menunggu, lalu menyala
  const suar = SUAR.map(q => { const a = at(q.s, q.lat), g = new THREE.Group(), y = lantai(q.s); g.position.set(a.x, y, a.z); g.rotation.y = a.yaw; scene.add(g); const api = toon(g, uniforms, [{ g: new THREE.OctahedronGeometry(5.5), color: '#ffe9a8', glow: 2, at: [0, 26, 0] }, { g: new THREE.OctahedronGeometry(9).scale(0.35, 1.9, 0.35), color: '#ff7a3c', glow: 2, at: [0, 26, 0] }, { g: new THREE.OctahedronGeometry(9).scale(1.9, 0.35, 0.35), color: '#ff7a3c', glow: 2, at: [0, 26, 0] }]); toon(g, uniforms, [{ g: box(1.6, 26, 1.6), color: '#c8562f', at: [0, 11, 0] }, { g: runcing(9, 12, 3), color: ES[3], at: [0, 3, 0] }]); api.visible = false; return { api, pos: new THREE.Vector3(a.x, y + 26, a.z) } })

  // --- ruang inti: akar, inti tua, lingkaran cahaya, dan kail
  const pusat = at(RUANG.s), Y = lantai(RUANG.s), ruang = new THREE.Group(); ruang.position.set(pusat.x, Y, pusat.z); ruang.rotation.y = pusat.yaw; scene.add(ruang)
  // akar kayu yang menjalar dari inti, dengan alat dan kulit kayu dari sesi desain
  const AKAR: Rancangan = { mesin: [], geo: () => { const b = new Builder(); for (let k = 0; k < 9; k++) { const a = (k / 9) * 6.283 + 0.25 * r(), l = 62 + r() * 58, t = (d: number, g: number, y: number): V => [Math.cos(a + g) * l * d, y, Math.sin(a + g) * l * d], s = r() < 0.5 ? -1 : 1; dahan(b, [t(0.1, 0, 9), t(0.3, 0.12 * s, 10), t(0.55, 0.05 * s, 3.5), t(0.8, 0.24 * s, 2.4), t(1, 0.36 * s, -2)], { r: [5.4, 0.7], alur: 5, n: 11, benih: 40 + k, cabang: 2, anak: 0.4 }) } return b.geometry() }, cat: { aksen: '#ffb03a', kedua: '#6e3f28', awal: KULIT_KAYU(undefined, 0.15), badan: 'col = vec3(0.5);' } }
  const akarnya = benda(scene, uniforms, AKAR); ruang.add(akarnya)
  const inti = benda(scene, uniforms, INTI_TUA)
  const lingkar = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#5dffa0', side: THREE.DoubleSide, toneMapped: false })); lingkar.material.color.setRGB(0.36, 1, 0.63, THREE.LinearSRGBColorSpace); lingkar.renderOrder = 3; ruang.add(lingkar); const bayang = new THREE.Mesh(new THREE.RingGeometry(0.0, 1, 24).rotateX(-Math.PI / 2), lingkar.material.clone()); bayang.material.color.setRGB(1, 0.84, 0.4, THREE.LinearSRGBColorSpace); bayang.scale.setScalar(3.4); bayang.renderOrder = 3; ruang.add(bayang)
  /** bongkah yang jatuh ke ruang inti, dan bayangannya yang mengecil sampai pas */ const tanda = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false })), bongkahan = benda(scene, uniforms, BONGKAH_ES); tanda.renderOrder = 4; tanda.visible = bongkahan.visible = false; ruang.add(tanda); bongkahan.scale.setScalar(2.2)
  const kabel = toon(scene, uniforms, [{ g: box(0.7, 1, 0.7), color: '#3a3950', at: [0, -0.5, 0] }])

  // --- hewan kecil yang meringkuk di antara akar. Matanya terbuka, lalu menutup lagi, sekali saja
  const H = at(RUANG.s + 150, -96), hewan = new THREE.Group(); hewan.position.set(H.x, Y + 4, H.z); hewan.rotation.y = pusat.yaw + 2.4; scene.add(hewan); const sosok = benda(hewan, uniforms, HEWAN); sosok.scale.setScalar(9)
  toon(hewan, uniforms, [{ g: new THREE.SphereGeometry(1, 20, 12).scale(58, 44, 16), color: '#ffb03a', glow: 1, at: [0, 12, 40] }, { g: new THREE.CylinderGeometry(60, 66, 6, 18), color: '#6d5238', at: [0, -4, 6] }], 1); for (const [x, z, k] of [[-26, 22, 2.4], [22, 24, 2], [34, 6, 1.5]]) { const o = salin(hewan, pakis); o.position.set(x, -2, z); o.scale.setScalar(k); o.rotation.y = x }
  const pos = benda(scene, uniforms, POS_ES), Q = at(330, half(330) + 95); pos.position.set(Q.x, ATAS - 1, Q.z); pos.rotation.y = Q.yaw + 1.2; pos.scale.setScalar(3)

  // --- runtuhan jalan keluar
  const bongkah = benda(scene, uniforms, BONGKAH_ES); scene.remove(bongkah)
  const kelompok = new Map<Runtuhan, THREE.Object3D[]>(), buang = () => { for (const l of kelompok.values()) for (const o of l) scene.remove(o); kelompok.clear() }
  const siapkan = (q: Runtuhan) => { const n = Math.round(q.s); const list = q.j === 'batu' ? q.lat.map(() => { const o = salin(scene, bongkah); o.scale.set(3, 7.2, 3); return o }) : q.j === 'pilar' ? [toon(scene, uniforms, [{ g: runcing(UKUR.pilar.r * 1.25, 200, n).translate(0, 100, 0), color: ES[2] }, { g: runcing(UKUR.pilar.r * 0.8, 150, n + 5).translate(5, 76, 6), color: ES[3] }])]
    : q.j === 'jembatan' ? [toon(scene, uniforms, [-1, 0, 1].flatMap((k): Part[] => [{ g: runcing(19, 78, n + k).rotateZ(Math.PI / 2), color: ES[2 + (k & 1)], at: [k * 62, 0, 0] }, { g: runcing(5, 34, n + k).rotateX(Math.PI), color: '#cfe3dd', at: [k * 50 + 12, -6, 3] }]))] : [toon(scene, uniforms, Array.from({ length: 22 }, (_, k): Part => ({ g: runcing(20 + (k * 7) % 17, 90 + (k * 13) % 70, n + k), color: ES[1 + (k % 3)], turn: [((k * 5) % 7) * 0.06 - 0.2, k, ((k * 3) % 7) * 0.08 - 0.26], at: [18 + (k % 4) * 34, 30 + ((k * 11) % 30), -78 + Math.floor(k / 4) * 31] })))]; kelompok.set(q, list); return list }
  let milik: Runtuhan[] | null = null
  function runtuhan(run: Es) {
    if (milik !== run.runtuh) { buang(); milik = run.runtuh; if (run.arah < 0) run.runtuh.forEach(siapkan) }
    for (const [q, list] of kelompok) { const y0 = lantai(q.s), k = q.turun, getar = q.t > 0 && q.t < q.tanda ? Math.sin(q.t * 60) * 0.8 : 0
      list.forEach((o, i) => { if (q.j === 'batu') { const a = at(q.s, -q.lat[i]); o.position.set(a.x + getar, y0 + 58 + (1 - k) * 215, a.z); o.rotation.y = q.s + i }
        else if (q.j === 'pilar') { const a = at(q.s, -q.sisi * (half(q.s) + 4)); o.position.set(a.x, y0 + 40, a.z); o.rotation.set(0, a.yaw + Math.PI, 0); o.rotateZ(q.sisi * (0.12 + getar * 0.01 + k * 1.45)) }
        else if (q.j === 'jembatan') { const a = at(q.s); o.position.set(a.x + getar, y0 + 168 - (168 - UKUR.jembatan.bawah - 18) * k, a.z); o.rotation.set(0, a.yaw, 0.05 * k) }
        else { const h = half(q.s), a = at(q.s, -q.sisi * (h + 40)); const maju2 = q.t < q.tanda ? 0 : h - q.tepi() + 0; o.position.set(a.x, y0 - 12 * (1 - Math.min(1, maju2 / 30)), a.z); o.rotation.y = a.yaw + (q.sisi > 0 ? 0 : Math.PI); o.scale.set(Math.max(0.3, (maju2 + 40) / 132), 1, 1) } }) }
  }
  // --- bibir retakan yang menutup di jalan keluar
  const bibir = [-1, 1].map(k => toon(scene, uniforms, [...Array.from({ length: 10 }, (_, i): Part => ({ g: box(26, 190 + ((i * 37) % 50), 10.5).translate(k * 13, 0, 0), color: ES[2 + (i % 2)], at: [k * ((i * 5) % 4) * 0.6, 0, -MULUT.long + 4 + i * 9.4] })),
    ...Array.from({ length: 34 }, (_, i): Part => ({ g: runcing(15 + ((i * 7) % 11), 150 + ((i * 53) % 110), i * 3 + k), color: ES[[1, 2, 2, 3][i % 4]], turn: [((i * 5) % 7) * 0.03 - 0.09, i, k * ((i * 3) % 5) * 0.03], at: [k * (34 + (i % 5) * 23), -14 + ((i * 11) % 24), -MULUT.long + 2 + Math.floor(i / 5) * 15] }))])), M = at(MULUT.s), My = lantai(MULUT.s)

  const buka = { value: 0 }
  return {
    suar, inti, hewan, /** 0 tertutup, 1 terbuka */ mata: buka,
    tembakan(q: Runtuhan) { for (let k = 0; k < 14; k++) { const a = at(q.s, (Math.random() - 0.5) * 2 * half(q.s)); fx.snow(a.x, lantai(q.s) + 20 + Math.random() * 60, a.z, (Math.random() - 0.5) * 70, (Math.random() - 0.5) * 70, 15) } },
    retak(q: Runtuhan) { for (let k = 0; k < 9; k++) { const a = at(q.s, (Math.random() - 0.5) * 2 * half(q.s)); fx.snow(a.x, lantai(q.s) + 175 + Math.random() * 40, a.z, 0, 0, 11) } },
    step(run: Es, dt: number, T: number) {
      { const b = run.phase === 'angkat' ? run.bongkah : null; tanda.visible = bongkahan.visible = !!b; if (b) { const k = b.t / run.tune.bongkah, c = Math.cos(pusat.yaw), d = Math.sin(pusat.yaw), x = pusat.x + c * b.u + d * b.w, z = pusat.z - d * b.u + c * b.w; tanda.position.set(b.u, 61, b.w); tanda.scale.setScalar(BONGKAH_R * (1 + 0.9 * (1 - k))); (tanda.material as THREE.MeshBasicMaterial).color.setRGB(1, Math.sin(T * 24) > 0 ? 0.42 : 0.2, 0.14, THREE.LinearSRGBColorSpace); bongkahan.position.set(x, Y + 62 + 330 * (1 - k * k), z); bongkahan.rotation.set(T * 2, T, 0) } }
      SUAR.forEach((_, i) => { const on = run.suar[i]; suar[i].api.visible = on; if (on) { suar[i].api.scale.setScalar(1 + 0.12 * Math.sin(T * 17 + i)); if (Math.abs(run.s - SUAR[i].s) < 900 && Math.random() < 0.25) fx.flare(suar[i].pos) } })
      pilar.visible = run.arah > 0 || run.phase === 'balik'; runtuhan(run)
     
      hewan.visible = run.arah > 0 || run.phase === 'balik'; sosok.angka.uMata.value = buka.value
      const f = run.f.pos, naik = run.phase === 'balik' ? smooth(0, 1.3, run.t) : 0; inti.visible = run.arah > 0 && !(run.phase === 'balik' && run.t > 1.3); inti.angka.uTua.value = 0.12 + 0.6 * run.tahan
      { const dasar = Y + 16 + 0.6 * Math.sin(T * 0.8), atas = f.y - 3.6; inti.position.set(ruang.position.x + (f.x - ruang.position.x) * naik, dasar + (atas - dasar) * naik * naik, ruang.position.z + (f.z - ruang.position.z) * naik); inti.scale.setScalar(5.5 - 4.8 * naik); inti.rotation.y = T * 0.12 }
      kabel.visible = run.phase === 'angkat' && run.tahan > 0.05 || (run.phase === 'balik' && inti.visible); const pj = Math.max(1, (f.y - inti.position.y - 8 * inti.scale.x / 5.5) * Math.min(1, run.tahan * 1.6)); kabel.position.set(f.x, f.y - 2, f.z); kabel.scale.set(1, pj, 1)
      lingkar.visible = run.phase === 'angkat'; bayang.visible = lingkar.visible; if (lingkar.visible) { const R = run.tune.lingkar; lingkar.scale.set(R, 1, R); lingkar.position.y = 30; lingkar.material.color.setRGB(run.dalam ? 0.36 : 1, run.dalam ? 1 : 0.42, run.dalam ? 0.63 : 0.24, THREE.LinearSRGBColorSpace); bayang.position.set(run.u, 30.5, run.w) }
      const tutup = run.arah < 0 ? smooth(1250, 330, run.s - MULUT.s) : 0; bibir.forEach((o, i) => { const k = i ? 1 : -1, g = run.phase === 'selesai' ? (run.tune.celah / 2) * (1 - smooth(0.05, 0.7, run.t)) : run.tune.celah / 2 + (1 - tutup) * 118, a = v.set(M.x + Math.cos(M.yaw) * k * g, My + 44, M.z - Math.sin(M.yaw) * k * g); o.position.copy(a); o.rotation.y = M.yaw; o.visible = run.arah < 0 }); void dt
    },
  }
}
