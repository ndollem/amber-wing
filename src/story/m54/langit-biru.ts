// Sesudah Jantung hancur: perisai robek dan empat jet turun, geladak Meridian di bawah langit biru, gambar-gambar kredit, dan matahari yang bercincin.
// ATURAN CERITA: semua yang biru di sini hanya boleh tampil lewat step() dengan mode selain 'dalam', jadi tidak pernah sebelum 5.4 tamat.
import * as THREE from 'three'
import { rakit, type U } from '../../pesawat/fase3/alat'
import { CERMIN } from '../../pesawat/fase4/cermin'
import { PERISAI } from '../../pesawat/fase5/langit'
import { makeRing } from '../../ring'
import { SUN, heightAt, smooth } from '../../world'
import { benda } from '../fase5/benda'
import { CINCIN } from '../fase5/tingkat'
import { meridian } from '../m32/view'
import type { Rig } from '../rig'
import type { Front } from '../save'
import { kawan } from '../skuadron'
import { box, toon, type Part, type V3 } from '../toon'
import { benda3, orang } from './orang'

/** arah ke matahari, dan titik turun empat jet */ const YAW = Math.atan2(0.42, 0.78), L = new THREE.Vector3(6000, 0, 9000), S = 9
/** laut lepas: tidak ada pulau dalam jarak r */
function laut(r: number, sejak: number) { for (let i = sejak; i < 4000; i++) { const x = 300 + ((i * 743) % 11700), z = 300 + ((i * 1319) % 11700); let ok = true; for (let a = 0; a < 16 && ok; a++) for (const k of [0.35, 0.7, 1]) if (heightAt(x + Math.cos(a * 0.393) * r * k, z + Math.sin(a * 0.393) * r * k) > -6) { ok = false; break } if (ok && heightAt(x, z) < -6) return { x, z, i } } return { x: 6000, z: 6000, i: 0 } }
const cyl = (a: number, b: number, h: number, n = 8) => new THREE.CylinderGeometry(a, b, h, n)
/** pohon palem: batang melengkung dan delapan pelepah */
const palem = (x: number, z: number, h: number, a: number): Part[] => [...[0, 1, 2, 3].map(i => benda3(cyl(0.13, 0.17, h / 4 + 0.1, 6), '#a87c54', [x + 0.055 * i * i * Math.cos(a), (i + 0.5) * (h / 4), z + 0.055 * i * i * Math.sin(a)])), ...Array.from({ length: 9 }, (_, i) => { const q = (i / 9) * 6.283; return benda3(new THREE.ConeGeometry(0.28, 2.6, 4).scale(1, 1, 0.25).rotateZ(-1.9).translate(1.15, 0, 0).rotateY(-q), i % 2 ? '#5f9a4a' : '#7fae58', [x + 0.6 * Math.cos(a), h, z + 0.6 * Math.sin(a)]) })]

export const GAMBAR = ['rosa', 'kawan', 'nil', 'hana', 'ikan'] as const
export function makeLangitBiru(rig: Rig, front: Front) {
  const { scene, uniforms, camera, fx } = rig, v = new THREE.Vector3(), w = new THREE.Vector3(), semua = new THREE.Group(); scene.add(semua)
  const perisai = benda(semua, uniforms, PERISAI, { kabut: false, tepi: false, urut: 4 }); perisai.scale.setScalar(3)
  const tim = (['zainab', 'cole', 'hana'] as const).map(s => { const j = kawan(scene, uniforms, s); j.u.uBurn.value = 0.6; j.trail.visible = false; j.group.rotation.order = 'YXZ'; return j })
  // --- Meridian di laut lepas, haluannya ke arah matahari; sebuah derek di sampingnya mengangkat bangkai Cermin
  const P = laut(520, 0), kapal = meridian(scene, uniforms); kapal.position.set(P.x, 0, P.z); kapal.rotation.y = YAW; semua.add(kapal)
  { const d: Part[] = [{ g: box(3, 13, 3), color: '#c98a35', at: [25, 25, 100] }, { g: box(1.6, 1.6, 46), color: '#c98a35', at: [42, 43, 100], turn: [0, Math.PI / 2, 0.6] }, { g: box(0.35, 30, 0.35), color: '#2b2943', at: [60, 42, 100] }]; const m = toon(semua, uniforms, d); kapal.add(m) }
  const bangkai = rakit(uniforms as unknown as U, CERMIN); bangkai.scale.setScalar(1.7); bangkai.position.set(60, 20, 100); bangkai.rotation.set(1.15, 0.5, 0.35); kapal.add(bangkai); { const k = bangkai.userData.gerak as Record<string, { value: number }>; k.uNyala.value = 0; k.uLentur.value = 0.7 }
  // --- Bayu di tepi geladak, kakinya di atas laut
  const tepi = new THREE.Group(); kapal.add(tepi); tepi.position.set(9.7, 22.25, -166.8); tepi.scale.setScalar(S)
  const BAYU = { at: [0, 0, 0] as V3, tinggi: 1.6, baju: '#6f6d88', celana: '#47455f', topi: '#8a5a3c', kaca: true, syal: '#e0341f' }
  const duduk = toon(tepi, uniforms, orang({ ...BAYU, at: [0, -0.46, 0.2], duduk: true, kiri: [0.5, 0.3], kanan: [0.5, 0.3], tunduk: 0.12 })), berdiri = toon(tepi, uniforms, orang({ ...BAYU, at: [0, 0, 0.55], kiri: [0.1, 0.16], kanan: [0.1, 0.16], tunduk: -0.12 }))
  // --- gambar kredit: panggung kecil di atas air, satu per satu
  const Q = laut(420, P.i + 60), panggung = new THREE.Group(); panggung.position.set(Q.x, 6, Q.z); panggung.rotation.y = YAW + 2.5 /* membelakangi matahari, supaya wajah dan bajunya terang */; panggung.scale.setScalar(S); semua.add(panggung)
  const gb = Object.fromEntries(GAMBAR.map(n => { const g = new THREE.Group(); panggung.add(g); return [n, g] })) as Record<(typeof GAMBAR)[number], THREE.Group>
  // Mamá Rosa: satu kursi lagi di mejanya
  const kursi = (x: number, z: number, a: number, c = '#c8643c'): Part[] => { const g = (h: THREE.BufferGeometry, y: number, dz: number, dx = 0) => benda3(h.translate(dx, 0, dz).rotateY(a), c, [x, y, z]); return [g(box(0.46, 0.06, 0.46), 0.45, 0), g(box(0.46, 0.5, 0.05), 0.75, 0.21), ...[-1, 1].flatMap(s => [g(box(0.06, 0.45, 0.06), 0.22, -0.18, s * 0.18), g(box(0.06, 0.45, 0.06), 0.22, 0.18, s * 0.18)])] }
  toon(gb.rosa, uniforms, [benda3(box(9, 0.3, 6.4), '#d9a27a', [0, -0.15, 0]), benda3(box(9, 0.55, 0.3), '#f3e6d2', [0, 0.27, -3]), benda3(box(3.2, 0.08, 1.3), '#b5713f', [0, 0.78, -0.4]), benda3(box(3.24, 0.03, 0.7), '#e0483a', [0, 0.835, -0.4]), ...[-1.4, 1.4].flatMap(x => [-0.9, 0.1].map(z => benda3(box(0.1, 0.78, 0.1), '#8a5232', [x, 0.39, z]))), ...[-1.1, -0.35, 0.4, 1.15].map((x, i) => benda3(cyl(0.17, 0.13, 0.06, 10), ['#fff6e6', '#7fb8d8', '#fff6e6', '#ffd766'][i], [x, 0.87, -0.35 + 0.12 * (i % 2)])), benda3(cyl(0.2, 0.15, 0.24, 9), '#3f8f8a', [0.02, 0.96, -0.6]), benda3(new THREE.IcosahedronGeometry(0.15, 1), '#ffb03a', [-0.05, 1.12, -0.6]),
    ...kursi(-1.1, -1.35, Math.PI), ...kursi(0, -1.35, Math.PI, '#3f8f8a'), ...kursi(1.1, -1.35, Math.PI, '#ffd766'), ...kursi(-1.1, 0.6, 0), ...kursi(1.15, 0.6, 0, '#3f8f8a'), ...[-3.8, 3.9].flatMap(x => [benda3(cyl(0.34, 0.24, 0.5), '#c8643c', [x, 0.25, -2.3]), benda3(new THREE.IcosahedronGeometry(0.62, 1), '#5f9a4a', [x, 1.05, -2.3]), benda3(new THREE.IcosahedronGeometry(0.12, 1), '#ffd23c', [x + 0.4, 1.1, -1.95]), benda3(new THREE.IcosahedronGeometry(0.12, 1), '#ffd23c', [x - 0.35, 0.85, -1.9])]),
    ...orang({ at: [-1.1, 0, -1.3], yaw: Math.PI, tinggi: 1.7, baju: '#e9e2da', duduk: true, kiri: [1, 0.2], kanan: [1, 0.2] }), ...orang({ at: [1.1, 0, -1.3], yaw: Math.PI + 0.3, tinggi: 1.2, baju: '#ffb03a', duduk: true, kanan: [2.2, 0.4] })])
  const rosa = toon(gb.rosa, uniforms, [...orang({ at: [0, 0, 0.62], tinggi: 1.55, baju: '#c03a50', celana: '#7c2f42', jubah: true, rambut: '#b9b2bd', kulit: '#b87a52', kiri: [1.15, 0.05], kanan: [1.15, 0.05], tunduk: 0.12 }), ...kursi(0, 0, 0, '#ffd766')])
  // yang selamat di 5.2: Togar di atas tembok, atau Kapten Laras di tepi sungai, dengan anak-anak di pelukannya
  if (front === 'tembok') toon(gb.kawan, uniforms, [benda3(box(12, 1.2, 4), '#b9a08a', [0, -0.6, 0]), ...Array.from({ length: 7 }, (_, i) => benda3(box(1.05, 0.95, 0.5), '#c9b29a', [-5.1 + i * 1.7, 0.48, -1.9])), benda3(box(3.6, 3.4, 3.4), '#a58e7a', [-5.4, 1.6, 0.4]), benda3(new THREE.ConeGeometry(3.1, 1.3, 4).rotateY(0.785), '#5c4a5e', [-5.4, 3.9, 0.4]),
    ...orang({ at: [0, 0, 0], yaw: Math.PI, tinggi: 1.82, baju: '#8a6a3c', celana: '#4b4562', topi: '#d8662f', kiri: [2.3, 0.7], kanan: [1.4, 0.35] }), ...orang({ at: [0, 1.26, 0.14], yaw: Math.PI, tinggi: 1.02, baju: '#ffd766', celana: '#3f8f8a', duduk: true, kiri: [2.8, 0.3], kanan: [2.8, 0.3] }), ...orang({ at: [0.52, 0.75, 0.32], yaw: Math.PI - 0.6, tinggi: 0.95, baju: '#e0483a', duduk: true, kiri: [1.6, 0.2] }), ...orang({ at: [1.5, 0, 0.5], yaw: Math.PI + 0.7, tinggi: 1.15, baju: '#7fb8d8', kiri: [2.7, 0.3], kanan: [2.7, 0.3] }), ...orang({ at: [-1.6, 0, 0.6], yaw: Math.PI - 0.8, tinggi: 1.25, baju: '#f3e6d2', kanan: [1.9, 0.1], panjang: 0.35 })])
  else toon(gb.kawan, uniforms, [benda3(cyl(7, 8, 1, 18), '#dcb67e', [0, -0.55, 0]), ...palem(-3.6, -1.6, 4.2, 0.4), ...palem(3.9, -2.4, 3.4, 2.6), ...[0, 1, 2, 3, 4].map(i => benda3(new THREE.IcosahedronGeometry(0.4 + 0.1 * (i % 3), 1).scale(1, 0.6, 1), '#a8937e', [-5 + i * 2.4, 0.05, -3.4 - (i % 2)])),
    ...orang({ at: [0, 0, 0], yaw: Math.PI, tinggi: 1.68, baju: '#5b6a8c', celana: '#3a4460', rambut: '#241c2c', panjang: 0.3, kiri: [1.5, 0.3], kanan: [1.5, 0.3] }), ...orang({ at: [-0.32, 0.72, 0.36], yaw: Math.PI + 0.9, tinggi: 0.95, baju: '#ffd766', duduk: true, kulit: '#6a4232', kanan: [1.7, 0.2] }), ...orang({ at: [0.38, 0.72, 0.34], yaw: Math.PI - 0.9, tinggi: 0.92, baju: '#e0483a', duduk: true, kulit: '#7c4c38', kiri: [1.7, 0.2] }), ...orang({ at: [1.25, 0, 0.35], yaw: Math.PI + 1.2, tinggi: 1.1, baju: '#3f8f8a', kulit: '#6a4232', kiri: [1.4, 0.2], kanan: [1.4, 0.2] }), ...orang({ at: [-1.3, 0, 0.45], yaw: Math.PI - 1.2, tinggi: 1.3, baju: '#f3e6d2', kulit: '#7c4c38', kiri: [1.4, 0.2], kanan: [1.4, 0.2] })])
  // dua delegasi di tepi Sungai Nil, satu teko
  toon(gb.nil, uniforms, [benda3(cyl(6.5, 7.6, 1, 20).scale(1.4, 1, 1), '#e2bd82', [0, -0.55, 0.6]), benda3(box(3.6, 0.05, 2.4), '#b03a48', [0, 0, 0]), benda3(box(3.2, 0.06, 2), '#ffd766', [0, 0.005, 0]), benda3(box(2.9, 0.07, 1.7), '#7c2f42', [0, 0.01, 0]), ...palem(-4.6, -1.4, 5, 0.2), ...palem(-3.4, -2.4, 3.8, 1.2), ...palem(5.2, -2, 4.6, 2.8),
    benda3(cyl(0.45, 0.45, 0.05, 12), '#d9a441', [0, 0.16, 0]), benda3(new THREE.IcosahedronGeometry(0.17, 1), '#e9e2da', [0, 0.36, 0]), benda3(cyl(0.02, 0.05, 0.26, 5), '#e9e2da', [0.2, 0.42, 0], [0, 0, -0.9]), ...[-0.28, 0.28].map(x => benda3(cyl(0.06, 0.045, 0.1), '#fff6e6', [x, 0.23, 0.2])),
    ...orang({ at: [-1.15, -0.42, 0.25], yaw: -Math.PI / 2 - 0.35, baju: '#e9e2da', celana: '#d5c9b8', topi: '#ffffff', kulit: '#8a5a3e', duduk: true, kanan: [1.25, 0.1] }), ...orang({ at: [-1.1, -0.42, -0.65], yaw: -Math.PI / 2 - 0.1, baju: '#4f8a86', celana: '#3f6f74', kulit: '#9a6648', duduk: true }), ...orang({ at: [1.15, -0.42, 0.25], yaw: Math.PI / 2 + 0.35, baju: '#d8662f', celana: '#8f4a2f', topi: '#ffb03a', kulit: '#5c3a2c', duduk: true, kiri: [1.3, 0.1] }), ...orang({ at: [1.1, -0.42, -0.65], yaw: Math.PI / 2 + 0.1, baju: '#7a5a9a', celana: '#4b4562', panjang: 0.35, kulit: '#6a4232', duduk: true })])
  const perahu = toon(gb.nil, uniforms, [benda3(cyl(0.2, 0.55, 5, 6).rotateZ(Math.PI / 2).scale(1, 0.5, 1), '#f3e6d2', [0, 0, 0]), benda3(new THREE.ConeGeometry(2.3, 5.6, 3).scale(1, 1, 0.05), '#ffffff', [0.3, 3.2, 0], [0, 0, -0.16])])
  // Hana dan jam sakunya: jamnya besar di depan, tangannya di bawahnya
  toon(gb.hana, uniforms, [benda3(box(14, 0.4, 8), '#8a6a52', [0, -0.2, -2]), benda3(box(14, 1.1, 0.2), '#a8866a', [0, 0.6, -5.6]), ...orang({ at: [1.5, 0, -2.3], yaw: Math.PI - 0.35, tinggi: 1.6, baju: '#3f4a6e', celana: '#2f3550', kulit: '#e8bd98', rambut: '#1f1a2c', duduk: true, kiri: [1.25, -0.12], kanan: [1.25, -0.12], tunduk: 0.35 }), benda3(cyl(0.95, 0.95, 0.12, 28).rotateX(Math.PI / 2), '#c9952f', [-0.75, 1.15, 0]), benda3(cyl(0.83, 0.83, 0.14, 28).rotateX(Math.PI / 2), '#fff6e0', [-0.75, 1.15, 0.01]), benda3(new THREE.TorusGeometry(0.15, 0.04, 5, 12), '#c9952f', [-0.75, 2.24, 0]), ...Array.from({ length: 12 }, (_, i) => benda3(box(0.045, i % 3 ? 0.09 : 0.17, 0.03), '#3a2a3c', [-0.75 + 0.69 * Math.sin((i / 12) * 6.283), 1.15 + 0.69 * Math.cos((i / 12) * 6.283), 0.09], [0, 0, -(i / 12) * 6.283])), ...Array.from({ length: 9 }, (_, i) => benda3(new THREE.TorusGeometry(0.09, 0.025, 4, 8), '#c9952f', [-0.75 - 0.13 * i, 2.42 + 0.05 * i * i * 0.4, 0], [0, i % 2 ? 1.2 : 0, 0]))])
  const jarum = [0.5, 0.68, 0.62].map((l, i) => { const m = toon(gb.hana, uniforms, [{ g: box([0.07, 0.05, 0.025][i], l, 0.02).translate(0, l * 0.4, 0), color: i === 2 ? '#e0341f' : '#2a2038' }]); m.position.set(-0.75, 1.15, 0.11 + i * 0.03); return m })
  // anak perempuan dengan toples ikan, di ujung dermaga
  toon(gb.ikan, uniforms, [...Array.from({ length: 9 }, (_, i) => benda3(box(0.52, 0.1, 2.3), i % 2 ? '#a8805c' : '#b98e66', [-4.4 + i * 0.56, 0, 0])), ...[-4.2, -1.9, 0.1].flatMap(x => [-0.95, 0.95].map(z => benda3(cyl(0.1, 0.1, 2.4, 6), '#7a5a42', [x, -0.7, z]))), ...orang({ at: [-0.35, 0.05, 0], yaw: -Math.PI / 2, tinggi: 1.18, baju: '#ff8a4a', celana: '#ff8a4a', rambut: '#2a2030', panjang: 0.34, berlutut: true, kiri: [1.35, -0.05], kanan: [1.35, -0.05], tunduk: 0.35 })])
  const toples = toon(gb.ikan, uniforms, [benda3(cyl(0.17, 0.17, 0.3, 10), '#cfeef2', [0, 0, 0]), benda3(cyl(0.18, 0.18, 0.05, 10), '#ffffff', [0, 0.17, 0]), benda3(cyl(0.14, 0.14, 0.2, 10), '#6fc6dc', [0, -0.03, 0])]), ikan = toon(gb.ikan, uniforms, [benda3(new THREE.IcosahedronGeometry(0.12, 1).scale(1.5, 0.8, 0.5), '#ff6a2a', [0, 0, 0]), benda3(new THREE.ConeGeometry(0.1, 0.16, 4).rotateZ(-Math.PI / 2).scale(1, 1, 0.3), '#ffb03a', [-0.24, 0, 0])]); toples.position.set(0.42, 0.72, 0)
  // Meridian kelihatan di belakang dermaganya, dengan dereknya
  const jauh = new THREE.Vector3(Q.x, 0, Q.z)
  const { ring, uniforms: ringU } = makeRing(uniforms, CINCIN.pilot); ring.frustumCulled = false; ring.renderOrder = 14; ring.visible = false; scene.add(ring)
  let arah = 0, naik = 0
  /** titik di ruang panggung kredit atau tepi geladak, ke dunia */ const di = (g: THREE.Object3D, x: number, y: number, z: number, o: THREE.Vector3) => { g.updateWorldMatrix(true, false); return o.set(x, y, z).applyMatrix4(g.matrixWorld) }
  const pandang = (fov: number) => { camera.fov = fov; rig.lens() }
  return {
    tim, kapal,
    sembunyi() { semua.visible = false; ring.visible = false; for (const j of tim) j.group.visible = j.trail.visible = false },
    /** empat jet turun menembus perisai yang robek. t = detik; hasilnya letak jet Bayu */
    turun(t: number, T: number, jet: THREE.Group) {
      semua.visible = true; kapal.visible = panggung.visible = ring.visible = false; perisai.visible = t < 6.2; perisai.angka.uBuka.value = 1; perisai.angka.uRobek.value = smooth(0.6, 5.6, t)
      uniforms.uTinta.value.set(-Math.sin(YAW) * 0.8, 0.42, -Math.cos(YAW) * 0.8).normalize(); uniforms.uClear.value = smooth(6.6, 13, t)
      const fz = -Math.cos(YAW), fx0 = -Math.sin(YAW), taruh = (a: number, u: number, y: number, o: THREE.Vector3) => o.set(L.x + fx0 * a - fz * u, y, L.z + fz * a + fx0 * u); perisai.rotation.set(-0.5, YAW, 0); taruh(1050, 0, 2150, perisai.position)
      const slot: [number, number, number][] = [[0, 0, 0], [-38, -44, -4], [-46, 46, 6], [-64, 78, 16]]
      ;[jet, ...tim.map(j => j.group)].forEach((g, i) => { const [a, u, h] = slot[i]; g.visible = true; g.rotation.order = 'YXZ'; if (t < 5.6) { const k = t / 5.6; taruh(1000 - 1010 * k + a * -1.4, u * (1.8 - 0.5 * k), 2130 - 640 * k + h, g.position); g.rotation.set(-0.42, YAW + Math.PI, 0.1 * Math.sin(T + i)) } else { const s = t - 5.6, y = 1350 - 1180 * smooth(0, 12, s); taruh(170 * s + a, u, y + h + 3 * Math.sin(T * 0.8 + i * 2), g.position); g.rotation.set(-0.36 * (1 - smooth(7, 12, s)) + 0.12 * smooth(9, 13, s), YAW, 0.07 * Math.sin(T * 0.7 + i)) } })
      if (t < 5.6) { taruh(-60, 26, 1475, camera.position); taruh(700, -20, 1960 - 120 * smooth(0, 5.6, t), v); camera.lookAt(v); pandang(56) }
      else { const s = t - 5.6, k = smooth(6.6, 11, s); w.copy(jet.position); taruh(170 * s - 172 + 70 * k, -22 + 60 * k, w.y + 30 - 20 * k, camera.position); taruh(170 * s + 240, 0, w.y - 20 + 90 * smooth(8, 13, s), v); camera.lookAt(v); pandang(60) }
      if (t > 5.6 && t < 13 && Math.random() < 0.15) fx.flare(v.copy(camera.position).add(w.set((Math.random() - 0.5) * 300, 60 + Math.random() * 90, (Math.random() - 0.5) * 300)))
    },
    /** geladak di bawah langit biru: latar menu 5.4 sesudah tamat, dan latar teks penutupnya */
    geladak(T: number, jet: THREE.Group) {
      semua.visible = true; perisai.visible = panggung.visible = tepi.visible = ring.visible = false; kapal.visible = true; uniforms.uClear.value = 1; bangkai.visible = false; for (const j of tim) j.group.visible = true
      const pos: [number, number, number][] = [[-9.5, 21.4, -60], [9.5, 21.4, -48], [-14, 21.4, -22], [12, 21.4, -8]]; [jet, ...tim.map(j => j.group)].forEach((g, i) => { g.visible = true; di(kapal, ...pos[i], g.position); g.rotation.order = 'YXZ'; g.rotation.set(0, YAW, 0) })
      const a = 0.06 * Math.sin(T * 0.08); di(kapal, -52 + 60 * a, 31, -128 + 40 * a, camera.position); di(kapal, 4, 30, -26, v); camera.lookAt(v); pandang(54)
    },
    /** gambar kredit ke-i pada detik t (0..lama) */
    kredit(i: number, t: number, lama: number, jet: THREE.Group) {
      semua.visible = true; perisai.visible = tepi.visible = ring.visible = false; jet.visible = false; for (const j of tim) j.group.visible = false; uniforms.uClear.value = 1; panggung.visible = true; const n = GAMBAR[i], k = t / lama; for (const g of GAMBAR) gb[g].visible = g === n
      kapal.visible = bangkai.visible = n === 'ikan'; if (n === 'ikan') { di(panggung, 13, 0, -46, jauh); kapal.position.set(jauh.x, 0, jauh.z); kapal.rotation.y = YAW + 2.5 + 1.9; bangkai.position.y = 12 + 9 * k } 
      if (n === 'rosa') { const m = smooth(0.3, 3.4, t); rosa.position.set(0, 0, 1.9 - 1.25 * m) } if (n === 'nil') { perahu.position.set(-9 + 5 * k, -0.4, -13) }
      if (n === 'hana') { const j = Math.max(0, t - 2.4), s = Math.floor(j * 2) / 2; jarum[2].rotation.z = -s * 0.9; jarum[1].rotation.z = -1.2 - s * 0.16; jarum[0].rotation.z = 0.7 - s * 0.02 }
      if (n === 'ikan') { toples.rotation.z = -1.15 * smooth(0.6, 2, t); const q = (t - 1.9) / 1.25, on = q > 0 && q < 1; ikan.visible = on || t < 1.9; if (on) { ikan.position.set(0.6 + 1.5 * q, 0.75 + 1.9 * q - 3.2 * q * q, 0); ikan.rotation.z = 0.9 - 2.3 * q } else { ikan.position.set(0.42, 0.7, 0); ikan.rotation.z = 0 } if (q > 1 && q < 1.35) for (let c = 0; c < 3; c++) { di(panggung, 2.1, -0.55, 0, v); fx.snow(v.x, v.y, v.z, 0, 0, 5) } }
      const C: Record<(typeof GAMBAR)[number], [V3, V3, number]> = { rosa: [[2.6 - 0.8 * k, 2.3, 5.4 - 0.4 * k], [1, 0.95, -0.8], 44], kawan: [[1.5 - 0.6 * k, 1.25 + 0.3 * k, 5.2 - 0.3 * k], [1.1, 1.35, -0.5], 42], nil: [[1.9 - k, 1.7, 6.8 - 0.5 * k], [1.4, 0.95, -1], 42], hana: [[0.5 + 0.25 * k, 1.5, 4.3 - 0.4 * k], [0.55, 1.25, 0], 42], ikan: [[1.7 + 0.4 * k, 1.35, 5.2], [1.35, 0.72, -0.4], 42] }
      const [c, p, f] = C[n]; di(panggung, ...c, camera.position); di(panggung, ...p, v); camera.lookAt(v); pandang(f)
    },
    /** geladak yang sepi. t = detik sejak gambarnya mulai; berdiri, tengok, dan naik = kapan Bayu bangun, menoleh, lalu menengadah; ciut = 0..1 cincinnya mengecil */
    sepi(t: number, W: { cincin: number; bangun: number; toleh: number; naik: number; ciut: number }, jet: THREE.Group) {
      semua.visible = true; perisai.visible = panggung.visible = bangkai.visible = false; jet.visible = false; for (const j of tim) j.group.visible = false; kapal.visible = tepi.visible = true; kapal.position.set(P.x, 0, P.z); kapal.rotation.y = YAW; uniforms.uClear.value = 1
      const bangun = t > W.bangun; duduk.visible = !bangun; berdiri.visible = bangun; duduk.rotation.z = 0.035 * Math.sin(t * 2.1); duduk.position.y = 0.012 * Math.sin(t * 4.2)
      const a = t - W.toleh, toleh = 0.62 * (smooth(0, 1.5, a) - 2 * smooth(2, 4.4, a) + smooth(5, 6.4, a)), n = smooth(W.naik, W.naik + 3.4, t); berdiri.rotation.y = toleh * 0.9
      const mundur = 5.6 - 1.4 * smooth(0, W.cincin, t); di(tepi, 0.9 - 0.9 * smooth(W.cincin - 1, W.bangun + 1, t), 2.5 - 1.1 * n, mundur, camera.position); di(tepi, 0, 0.42, -0.4, v); v.sub(camera.position).normalize(); const y0 = Math.atan2(-v.x, -v.z), p0 = Math.asin(v.y); arah = Math.atan2(-SUN.x, -SUN.z); naik = Math.asin(SUN.y)
      const yaw = y0 + (arah - y0) * Math.max(n, smooth(W.toleh + 5, W.toleh + 6.4, t)) + toleh, pitch = p0 + (naik + 0.02 - p0) * n; v.set(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)).add(camera.position); camera.lookAt(v); pandang(46 - 14 * n)
      // cincinnya selalu berpusat di matahari; waktu baru muncul, yang terlihat cuma lengkungnya di sekitar Bayu
      ring.visible = t > W.cincin && (t < W.cincin + 0.5 ? Math.floor(t * 14) % 2 === 0 : true); if (ring.visible) { w.copy(SUN).multiplyScalar(9000).add(camera.position).project(camera); ringU.uAt.value.set(w.x, w.y); ringU.uTti.value = Math.max(0, 1.9 - 1.95 * smooth(W.ciut, W.ciut + 3.2, t)) }
    },
  }
}
export type LangitBiru = ReturnType<typeof makeLangitBiru>
