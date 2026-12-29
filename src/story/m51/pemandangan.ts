// Benda khas 5.1: dinding es, hutan purba di balik damar, suar, inti tua dan ruangnya, hewan kecil, runtuhan, dan bibir retakan yang menutup.
import * as THREE from 'three'
import type { Fx } from '../../fx'
import { c, hot, type Uniforms } from '../../glsl'
import { rng, smooth } from '../../world'
import { box, toon, type Part, type V3 } from '../toon'
import { NYAWA, SAYAP, UKUR, type Es, type Runtuhan } from './es'
import { ATAS, HUTAN, LENGKUNG, MULUT, PILAR, RUANG, SUAR, at, half, lantai } from './retakan'

const ES = ['#22395c', '#3b6480', '#7fb0b8', '#cfe3dd'], void_ = NYAWA + SAYAP; void void_
/** warna medan: dataran salju di atas, es gelap yang licin di dalam, makin dekat ruang inti makin tersentuh cahaya amber */
export const MEDAN = () => `{ float jal = textureLod(uBrush, vec2(ruv.x / 300.0, wp.y / 58.0), 0.0).g, urat = abs(textureLod(uBrush, vec2(ruv.x / 420.0 + wp.y / 700.0, wp.y / 600.0), 0.0).b - 0.5), kilap = textureLod(uBrush, vec2(ruv.x / 34.0, wp.y / 620.0), 0.0).r;
  vec3 salju = ramp(${c('#6b6796')}, ${c('#a49fc6')}, ${c('#e3d8e2')}, ${c('#fff4e2')}, lit * 2.7 + (b.r - 0.5) * 0.6 + (b2.g - 0.5) * 0.9 + 0.45);
  float dalam = smoothstep(${(ATAS - 20).toFixed(1)}, 40.0, wp.y), t = 0.75 + lit * 1.1 + (kilap - 0.5) * 1.5 + (jal - 0.5) * 1.6 + 0.9 * (1.0 - dalam);
  vec3 es = ramp(${c('#141f42')}, ${c('#24466a')}, ${c('#4d8596')}, ${c('#b9dcd8')}, t); if (urat < 0.0045 && jal > 0.5) es = ${c('#dcefe6')}; if (fract(wp.y / 41.0 + (b2.g - 0.5) * 0.7) < 0.05) es = mix(es, ${c('#8fc0c4')}, 0.55);
  col = wp.y > ${(ATAS - 26).toFixed(1)} + rough * 26.0 || steep > 0.86 ? salju : es;
  if (steep > 0.86 && wp.y < 120.0) col = ramp(${c('#2b3a66')}, ${c('#5d7f9c')}, ${c('#a8c9d0')}, ${c('#eaf3ec')}, lit * 1.5 + 0.7 + (b.r - 0.5) * 1.3 + (b2.g - 0.5) * 1.1);
  float a = smoothstep(900.0, 120.0, distance(wp.xz, vec2(${RUANG.x.toFixed(1)}, ${RUANG.z.toFixed(1)}))) * smoothstep(210.0, 10.0, wp.y); if (a > 0.02) col = mix(col, ramp(${hot('#5a2f1a')}, ${hot('#a8621f')}, ${hot('#e39a3a')}, ${hot('#ffd98a')}, (steep > 0.86 ? 0.5 + (b.b - 0.5) * 2.2 + (b2.g - 0.5) * 2.4 : t) + a * 0.7 - 0.4), step(bayer(), a * 0.62)); }`

/** bongkah es bersudut; atas dan bawahnya menyempit */
function runcing(r: number, h: number, seed: number) { const g = new THREE.CylinderGeometry(r * 0.28, r, h, 7, 3), p = g.getAttribute('position'), a = rng(seed); const geser = Array.from({ length: 40 }, () => 0.82 + a() * 0.36); for (let i = 0; i < p.count; i++) { const k = geser[(Math.round(Math.atan2(p.getZ(i), p.getX(i)) * 3) + 12 + Math.round(p.getY(i) / h * 6) * 7 + 40) % 40]; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k) } const q = g.toNonIndexed(); q.computeVertexNormals(); return q }
/** pakis setinggi rumah: batang dan pelepah melengkung, semuanya hijau */
function pakis(P: Part[], x: number, y: number, z: number, h: number, r: () => number) {
  P.push({ g: new THREE.CylinderGeometry(h * 0.025, h * 0.045, h, 6), color: '#5d5a3c', at: [x, y + h / 2, z] })
  for (let k = 0; k < 9; k++) { const a = (k / 9) * 6.283 + r(), L = h * (0.42 + 0.2 * r()); for (let j = 0; j < 4; j++) { const d = (j + 0.5) / 4, turun = d * d * L * 0.55; P.push({ g: new THREE.ConeGeometry(h * 0.075 * (1.15 - d), L / 3.4, 4).rotateX(Math.PI / 2).scale(1.7, 0.3, 1), color: ['#2f7d4a', '#3f9a56', '#58b465', '#82cf7a'][j], turn: [d * 0.9, -a + Math.PI / 2, 0] as V3, at: [x + Math.cos(a) * L * d, y + h + L * 0.16 - turun, z + Math.sin(a) * L * d] }) } }
}
/** serangga bersayap lebar yang berhenti di tengah kepakan */
const capung = (P: Part[], x: number, y: number, z: number, s: number) => { P.push({ g: box(s * 0.12, s * 0.12, s), color: '#3b4a5e', at: [x, y, z] }); for (const k of [-1, 1]) for (const d of [0, 1]) P.push({ g: box(s * 0.85, s * 0.03, s * 0.2), color: '#d8f0dc', turn: [0, 0, k * (0.35 - d * 0.5)], at: [x + k * s * 0.45, y + s * (0.16 - d * 0.1), z - s * 0.22 + d * s * 0.26] }) }

export function makeEs(scene: THREE.Scene, uniforms: Uniforms, fx: Fx) {
  const r = rng(51), v = new THREE.Vector3()
  // --- hutan purba: ceruk damar di dinding, daunnya menjulur di depannya, lalu lapisan es tipis bertitik
  for (const [i, h] of HUTAN.entries()) {
    const a = at(h.s, h.sisi * (half(h.s) + 9)), P: Part[] = [], w = 130, t = 92; const batu: Part[] = [{ g: new THREE.SphereGeometry(1, 22, 12).scale(w * 0.56, t * 0.6, 13), color: '#ffb03a', glow: 1, at: [0, t * 0.5, 0] }]
    for (let k = 0; k < 5; k++) pakis(P, -46 + k * 23 + (r() - 0.5) * 8, 4, -13 - r() * 3, 26 + r() * 26, r); for (let k = 0; k < 3; k++) P.push({ g: new THREE.CylinderGeometry(2.6, 3.6, 84, 7), color: '#6d5238', turn: [0, 0, (r() - 0.5) * 0.3], at: [-40 + k * 38, 42, -10] }); capung(P, 12, 60, -17, 13); capung(P, -30, 44, -17, 10)
    const grup = new THREE.Group(); grup.position.set(a.x, lantai(h.s) + 4, a.z); grup.rotation.y = a.yaw + (h.sisi > 0 ? -Math.PI / 2 : Math.PI / 2) + Math.PI; scene.add(grup); toon(grup, uniforms, batu, 1); toon(grup, uniforms, P, 2)
    const bingkai: Part[] = []; for (let k = 0; k < 15; k++) { const q = (k / 15) * 6.283, s = 9 + r() * 9; bingkai.push({ g: runcing(s, s * 2.4, i * 20 + k), color: ES[1 + (k % 3)], turn: [0, 0, q + Math.PI / 2], at: [Math.cos(q) * w * 0.55, t * 0.5 + Math.sin(q) * t * 0.58, -4] }) } toon(grup, uniforms, bingkai, 2)
  }
  // --- lengkung es di atas jalur, dan pilar di dasar
  const L: Part[] = [], T: Part[] = []
  for (const s of LENGKUNG) { const h = half(s) + 22, y = lantai(s) + 150 + r() * 26; for (let k = 0; k < 9; k++) { const u = (k / 8) * 2 - 1, a = at(s + (r() - 0.5) * 22, u * h); L.push({ g: runcing(21 + r() * 8, 60 + r() * 30, Math.round(s) + k), color: ES[1 + (k % 3)], turn: [Math.PI / 2 + (r() - 0.5) * 0.4, 0, a.yaw + Math.PI / 2 + (r() - 0.5) * 0.4], at: [a.x, y + 34 * (1 - u * u), a.z] }); if (k % 2) L.push({ g: runcing(3.4, 26 + r() * 20, k).rotateX(Math.PI), color: '#cfe3dd', at: [a.x, y + 34 * (1 - u * u) - 30, a.z] }) } }
  for (const p of PILAR) { const a = at(p.s, p.lat); T.push({ g: runcing(p.r, 150, Math.round(p.s)), color: ES[2], at: [a.x, lantai(p.s) + 70, a.z] }, { g: runcing(p.r * 0.62, 70, Math.round(p.s) + 3), color: ES[3], at: [a.x + p.r * 0.7, lantai(p.s) + 30, a.z + 4] }) }
  toon(scene, uniforms, L, 2); const pilar = toon(scene, uniforms, T, 2)

  // --- suar: tiang kecil yang menunggu, lalu menyala
  const suar = SUAR.map(q => { const a = at(q.s, q.lat), g = new THREE.Group(), y = lantai(q.s); g.position.set(a.x, y, a.z); g.rotation.y = a.yaw; scene.add(g); const api = toon(g, uniforms, [{ g: new THREE.OctahedronGeometry(5.5), color: '#ffe9a8', glow: 2, at: [0, 26, 0] }, { g: new THREE.OctahedronGeometry(9).scale(0.35, 1.9, 0.35), color: '#ff7a3c', glow: 2, at: [0, 26, 0] }, { g: new THREE.OctahedronGeometry(9).scale(1.9, 0.35, 0.35), color: '#ff7a3c', glow: 2, at: [0, 26, 0] }]); toon(g, uniforms, [{ g: box(1.6, 26, 1.6), color: '#c8562f', at: [0, 11, 0] }, { g: runcing(9, 12, 3), color: ES[3], at: [0, 3, 0] }]); api.visible = false; return { api, pos: new THREE.Vector3(a.x, y + 26, a.z) } })

  // --- ruang inti: akar, inti tua, lingkaran cahaya, dan kail
  const pusat = at(RUANG.s), Y = lantai(RUANG.s), ruang = new THREE.Group(); ruang.position.set(pusat.x, Y, pusat.z); ruang.rotation.y = pusat.yaw; scene.add(ruang)
  const akar: Part[] = []; for (let k = 0; k < 13; k++) { const a = (k / 13) * 6.283, L2 = 60 + r() * 60; for (let j = 0; j < 5; j++) { const d = (j + 0.6) / 5; akar.push({ g: new THREE.CylinderGeometry(3.4 * (1.15 - d), 4.4 * (1.2 - d), L2 / 4.2, 6).rotateX(Math.PI / 2), color: j % 2 ? '#a8621f' : '#c98435', glow: j === 0 ? 1 : 0, turn: [0, -a + Math.PI / 2 + 0.3 * Math.sin(j + k), 0], at: [Math.cos(a + 0.1 * j) * L2 * d, 2 + 10 * (1 - d), Math.sin(a + 0.1 * j) * L2 * d] }) } } toon(ruang, uniforms, akar)
  const inti = new THREE.Group(); toon(inti, uniforms, [{ g: new THREE.IcosahedronGeometry(8, 1).scale(0.8, 1.25, 0.8), color: '#ffb03a', glow: 1 }, { g: new THREE.OctahedronGeometry(4.6), color: '#fff2c4', glow: 2 }, ...[0, 1, 2, 3, 4].map((k): Part => ({ g: new THREE.TorusGeometry(8.2, 0.7, 5, 14, 3.4).rotateY((k / 5) * Math.PI), color: '#2c6f7c' }))]); scene.add(inti)
  const lingkar = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#5dffa0', side: THREE.DoubleSide, toneMapped: false })); lingkar.material.color.setRGB(0.36, 1, 0.63, THREE.LinearSRGBColorSpace); lingkar.renderOrder = 3; ruang.add(lingkar); const bayang = new THREE.Mesh(new THREE.RingGeometry(0.0, 1, 24).rotateX(-Math.PI / 2), lingkar.material.clone()); bayang.material.color.setRGB(1, 0.84, 0.4, THREE.LinearSRGBColorSpace); bayang.scale.setScalar(3.4); bayang.renderOrder = 3; ruang.add(bayang)
  const kabel = toon(scene, uniforms, [{ g: box(0.7, 1, 0.7), color: '#3a3950', at: [0, -0.5, 0] }])

  // --- hewan kecil yang meringkuk di antara akar, di dalam damar bening. Matanya terbuka, lalu menutup lagi
  const H = at(RUANG.s + 150, -96), hewan = new THREE.Group(); hewan.position.set(H.x, Y + 6, H.z); hewan.rotation.y = pusat.yaw + 0.5; scene.add(hewan)
  const bulu = '#b98a5a', tua = '#8a5f3c', B: Part[] = [{ g: new THREE.SphereGeometry(1, 16, 10).scale(9.5, 6, 7.5), color: bulu, at: [2, 5, 1] }, { g: new THREE.SphereGeometry(1, 14, 10).scale(4.6, 3.9, 4.2), color: '#cb9d6c', at: [-6.6, 4.6, 3.4] }, { g: new THREE.SphereGeometry(1, 10, 8).scale(2.1, 1.6, 1.7), color: '#e8cfa4', at: [-9.6, 3.6, 5] }, { g: new THREE.SphereGeometry(0.62, 8, 6), color: '#4a2d2a', at: [-11.2, 4.2, 5.9] }, { g: new THREE.ConeGeometry(1.7, 3.6, 5), color: tua, turn: [0.2, 0, 0.35], at: [-5.8, 8.8, 1.4] }, { g: new THREE.ConeGeometry(1.7, 3.6, 5), color: tua, turn: [0.5, 0, 0.1], at: [-4, 8.4, 5] }, { g: new THREE.SphereGeometry(1, 8, 6).scale(3.2, 1.4, 1.6), color: tua, at: [-4.6, 1.5, 7.2] }]
  for (let k = 0; k < 8; k++) { const a = 0.4 + k * 0.36; B.push({ g: new THREE.SphereGeometry(1, 8, 6).scale(2.3 - k * 0.12, 1.9, 2.3 - k * 0.12), color: k % 2 ? tua : bulu, at: [3 + Math.cos(a) * 9.6, 2.2, 1 + Math.sin(a) * 9.4] }) } for (let k = 0; k < 6; k++) B.push({ g: box(0.7, 0.4, 7), color: tua, turn: [0, 0.2 * k - 0.4, 0], at: [-2 + k * 1.9, 10.6 - Math.abs(k - 2.5) * 0.7, 1] })
  toon(hewan, uniforms, B); const mata = toon(hewan, uniforms, [{ g: new THREE.SphereGeometry(1, 10, 8).scale(1.05, 1, 0.7), color: '#ffd766', glow: 2, at: [-8.35, 5.75, 6.35] }, { g: box(0.5, 1.5, 0.5), color: '#1c1230', glow: 2, turn: [0, -0.77, 0], at: [-8.95, 5.7, 6.75] }, { g: box(0.42, 0.42, 0.3), color: '#ffffff', glow: 2, turn: [0, -0.77, 0], at: [-8.9, 6.15, 7.15] }]), kelopak = toon(hewan, uniforms, [{ g: new THREE.SphereGeometry(1, 10, 8).scale(1.4, 1.25, 1), color: '#c0925f', at: [-8.3, 5.8, 6.2] }, { g: box(2, 0.32, 0.5), color: '#4a2d2a', turn: [0, 0.25, 0.1], at: [-8.4, 5.3, 7.2] }]); for (const m of [mata, kelopak]) m.position.y = 0
  { const P: Part[] = []; pakis(P, 14, -4, -10, 30, r); pakis(P, -18, -4, -12, 24, r); for (let k = 0; k < 7; k++) { const a = k * 0.9; P.push({ g: new THREE.CylinderGeometry(1.4, 2.2, 26, 6).rotateX(Math.PI / 2), color: '#6d5238', turn: [0, a, 0], at: [Math.cos(a) * 13, -1.6, Math.sin(a) * 9 - 4] }) } P.push({ g: new THREE.SphereGeometry(1, 20, 12).scale(46, 40, 20), color: '#ffb03a', glow: 1, at: [0, 10, -28] }); toon(hewan, uniforms, P, 1) }

  // --- runtuhan jalan keluar
  const kelompok = new Map<Runtuhan, THREE.Object3D[]>(), buang = () => { for (const l of kelompok.values()) for (const o of l) { scene.remove(o); (o as THREE.Mesh).geometry?.dispose() } kelompok.clear() }
  const siapkan = (q: Runtuhan) => { const n = Math.round(q.s); const list = q.j === 'batu' ? q.lat.map((_, i) => toon(scene, uniforms, [{ g: runcing(UKUR.batu.r * 1.12, 150, n + i).rotateX(Math.PI), color: ES[3] }, { g: runcing(UKUR.batu.r * 0.7, 90, n + i + 9).rotateX(Math.PI).translate(9, 20, 4), color: ES[2] }])) : q.j === 'pilar' ? [toon(scene, uniforms, [{ g: runcing(UKUR.pilar.r * 1.25, 200, n).translate(0, 100, 0), color: ES[2] }, { g: runcing(UKUR.pilar.r * 0.8, 150, n + 5).translate(5, 76, 6), color: ES[3] }])]
    : q.j === 'jembatan' ? [toon(scene, uniforms, [-1, 0, 1].flatMap((k): Part[] => [{ g: runcing(19, 78, n + k).rotateZ(Math.PI / 2), color: ES[2 + (k & 1)], at: [k * 62, 0, 0] }, { g: runcing(5, 34, n + k).rotateX(Math.PI), color: '#cfe3dd', at: [k * 50 + 12, -6, 3] }]))] : [toon(scene, uniforms, Array.from({ length: 22 }, (_, k): Part => ({ g: runcing(20 + (k * 7) % 17, 90 + (k * 13) % 70, n + k), color: ES[1 + (k % 3)], turn: [((k * 5) % 7) * 0.06 - 0.2, k, ((k * 3) % 7) * 0.08 - 0.26], at: [18 + (k % 4) * 34, 30 + ((k * 11) % 30), -78 + Math.floor(k / 4) * 31] })))]; kelompok.set(q, list); return list }
  let milik: Runtuhan[] | null = null
  function runtuhan(run: Es) {
    if (milik !== run.runtuh) { buang(); milik = run.runtuh; if (run.arah < 0) run.runtuh.forEach(siapkan) }
    for (const [q, list] of kelompok) { const y0 = lantai(q.s), k = q.turun, getar = q.t > 0 && q.t < q.tanda ? Math.sin(q.t * 60) * 0.8 : 0
      list.forEach((o, i) => { if (q.j === 'batu') { const a = at(q.s, -q.lat[i]); o.position.set(a.x + getar, y0 + 75 + (1 - k) * 215, a.z); o.rotation.y = q.s + i }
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
      SUAR.forEach((_, i) => { const on = run.suar[i]; suar[i].api.visible = on; if (on) { suar[i].api.scale.setScalar(1 + 0.12 * Math.sin(T * 17 + i)); if (Math.abs(run.s - SUAR[i].s) < 900 && Math.random() < 0.25) fx.flare(suar[i].pos) } })
      pilar.visible = run.arah > 0 || run.phase === 'balik'; runtuhan(run)
      const dekat = run.phase === 'hewan' || run.phase === 'angkat', bawa = run.phase === 'balik' || run.phase === 'keluar' || run.phase === 'jatuh' && run.checkpoint === 2 || run.phase === 'selesai' || run.phase === 'habis'
      hewan.visible = run.arah > 0 || run.phase === 'balik'; mata.visible = buka.value > 0.08; mata.scale.y = Math.max(0.1, buka.value); mata.position.y = 5.75 * (1 - mata.scale.y); kelopak.visible = buka.value < 0.6; kelopak.position.y = buka.value * 0.8
      const f = run.f.pos, panjang = run.phase === 'angkat' ? 46 - 0 : run.phase === 'balik' ? 46 - 38 * smooth(0, 1.6, run.t) : 8; inti.visible = run.arah > 0 || bawa
      if (bawa) { inti.scale.setScalar(run.phase === 'balik' ? 1 - 0.62 * smooth(0.6, 2, run.t) : 0.38); inti.position.set(f.x, f.y - 3 - panjang, f.z); inti.rotation.y = T * 0.5 } else { inti.scale.setScalar(1); inti.position.set(ruang.position.x, Y + 13 + 0.6 * Math.sin(T * 0.8), ruang.position.z); inti.rotation.y = T * 0.12 }
      kabel.visible = (run.phase === 'angkat' && run.tahan > 0.05) || bawa; const pj = bawa ? panjang : Math.max(1, (f.y - inti.position.y - 8) * Math.min(1, run.tahan * 1.6)); kabel.position.set(f.x, f.y - 2, f.z); kabel.scale.set(1, pj, 1)
      lingkar.visible = run.phase === 'angkat'; bayang.visible = lingkar.visible; if (lingkar.visible) { const R = run.tune.lingkar; lingkar.scale.set(R, 1, R); lingkar.position.y = 30; lingkar.material.color.setRGB(run.dalam ? 0.36 : 1, run.dalam ? 1 : 0.42, run.dalam ? 0.63 : 0.24, THREE.LinearSRGBColorSpace); bayang.position.set(run.u, 30.5, run.w) }
      const tutup = run.arah < 0 ? smooth(1250, 330, run.s - MULUT.s) : 0; bibir.forEach((o, i) => { const k = i ? 1 : -1, g = run.phase === 'selesai' ? (run.tune.celah / 2) * (1 - smooth(0.05, 0.7, run.t)) : run.tune.celah / 2 + (1 - tutup) * 118, a = v.set(M.x + Math.cos(M.yaw) * k * g, My + 44, M.z - Math.sin(M.yaw) * k * g); o.position.copy(a); o.rotation.y = M.yaw; o.visible = run.arah < 0 }); void dekat; void dt
    },
  }
}
