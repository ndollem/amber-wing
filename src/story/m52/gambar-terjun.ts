// Benda khas front Air Terjun: tirai air selebar tebing, kabut persembunyian, pelangi, pesawat Kapten Laras, tebing retak, tiga batu penahan sungai, dan kapal besar yang tertimpa sungai.
import * as THREE from 'three'
import { cat } from '../../pesawat/cat'
import { USULAN } from '../../pesawat/bentuk'
import { bentukDari } from '../../pesawat/fase3/alat'
import { ANGKUT_LARAS, PELANGI, TERJUN as AIR } from '../../pesawat/fase5/front'
import { soloOutline } from '../../jet'
import { COMMON, FRAG, hot } from '../../glsl'
import { heightAt, rng, smooth } from '../../world'
import { makePuffs, type Puff } from '../clouds'
import { benda, salin } from '../fase5/benda'
import { hullMat, seed } from '../m21/view'
import type { Rig } from '../rig'
import { toon, type Part } from '../toon'
import { DASAR, HALANG, JANGKAR, KABUT, RETAK, TERJUN, at, half } from './ngarai'
import type { Terjun } from './terjun'

export function makeTerjun(rig: Rig, run: Terjun) {
  const { scene, uniforms, fx } = rig, r = rng(77), v = new THREE.Vector3()
  // --- tirai utama: ruas 90 m yang disambung selebar tebing. Bentuknya setinggi 108 m, dibesarkan setinggi tebingnya
  const asal = benda(scene, uniforms, AIR, { tepi: false }), skala = (TERJUN.atas - DASAR + 12) / 108, lebar = 90 * 2.05, n = Math.ceil((TERJUN.x1 - TERJUN.x0) / lebar); for (let i = 0; i < n; i++) { const o = i ? salin(scene, asal) : asal; o.position.set(TERJUN.x0 + (i + 0.5) * lebar, DASAR - 12, TERJUN.z + 20 + 14 * Math.sin(i * 1.7)); o.rotation.y = Math.PI; o.scale.set(2.05, skala, 2.05) }
  // --- kabut: gumpal bertitik di tempat persembunyian, menipis kalau terlalu lama
  const awan = KABUT.map(([a, b], i) => { const tebal = { value: 1 }, isi: Puff[] = [], akhir = Math.min(b, a + 1100); for (let s = a; s < akhir; s += 34) { const h = half(s); for (let k = 0; k < 3; k++) { const p = at(s + r() * 30, (r() - 0.5) * 2 * (h - 20)); isi.push({ x: p.x, y: 26 + r() * 74, z: p.z, s: 34 + r() * 30 }) } } if (!i) for (let k = 0; k < 90; k++) isi.push({ x: TERJUN.x0 + 60 + r() * (TERJUN.x1 - TERJUN.x0 - 120), y: 14 + r() * 120, z: TERJUN.z + 60 + r() * 230, s: 48 + r() * 46 }); makePuffs(scene, uniforms, isi.length, true, tebal)(isi); return tebal })
  /** kabut baru di celah ketiga, sesudah tebingnya pecah */ const baru = { value: 0 }; { const isi: Puff[] = []; for (let s = 3640; s < 4980; s += 26) for (let k = 0; k < 3; k++) { const p = at(s + r() * 26, (r() - 0.5) * 2 * (half(s) - 16)); isi.push({ x: p.x, y: 20 + r() * 80, z: p.z, s: 38 + r() * 34 }) } makePuffs(scene, uniforms, isi.length, true, baru)(isi) }
  // --- pelangi di dalam kabut
  const busur = benda(scene, uniforms, PELANGI, { tepi: false, urut: 5 }); [[260, 4.4], [820, 2.6], [2050, 2.4], [3420, 2.5], [5200, 2.7], [6500, 4.2]].forEach(([s, k], i) => { const o = i ? salin(scene, busur) : busur, a = at(s); o.position.set(a.x, 4, a.z); o.rotation.y = a.yaw + 0.25; o.scale.setScalar(k) })
  // --- pesawat Laras, dengan damar yang bisa merambat di badannya
  const bungkus = { value: 0 }, laras = new THREE.Group(), g = bentukDari(ANGKUT_LARAS).g, u = { ...uniforms }, kulit = cat(u as never, USULAN.angkut, '#e08a3c', bungkus as never); for (const m of [new THREE.Mesh(g, kulit), new THREE.Mesh(g, soloOutline(uniforms))]) { m.frustumCulled = false; m.renderOrder = 2; laras.add(m) } laras.rotation.order = 'YXZ'; laras.scale.setScalar(1.7); scene.add(laras)
  // --- tebing retak: bongkah yang menahan air; pecah menjadi terjunan baru
  const R = at(RETAK.s, RETAK.lat), T = at(RETAK.s), bongkah = toon(scene, uniforms, Array.from({ length: 9 }, (_, i): Part => ({ g: new THREE.DodecahedronGeometry(17 + r() * 9), color: ['#8a6a5e', '#a5806c', '#6f5560'][i % 3], turn: [r() * 3, r() * 3, 0], at: [(i % 3 - 1) * 26, Math.floor(i / 3) * 22 - 22, r() * 10] })).concat([{ g: new THREE.TorusGeometry(15, 2.2, 5, 9), color: '#ffd77a', glow: 2, at: [0, 0, 26] }])); bongkah.position.set(R.x, RETAK.y, R.z); bongkah.lookAt(T.x, RETAK.y, T.z)
  const terjunan = salin(scene, asal); { const a = at(RETAK.s, RETAK.lat - 8); terjunan.position.set(a.x, DASAR - 12, a.z); terjunan.rotation.y = Math.atan2(-(T.x - a.x), -(T.z - a.z)); terjunan.scale.set(1.3, 2.1, 1.6); terjunan.visible = false }
  // --- batu yang menahan sungai di atas celah terakhir
  const jangkar = JANGKAR.map((_, i) => toon(scene, uniforms, [{ g: new THREE.DodecahedronGeometry(24), color: '#8a6a5e', turn: [i, i * 2, 0] }, { g: new THREE.DodecahedronGeometry(16), color: '#a5806c', at: [14, 12, 6] }, { g: new THREE.TorusGeometry(20, 2.6, 5, 10), color: '#ffd77a', glow: 2, turn: [0.4, i, 0] }, { g: new THREE.ConeGeometry(9, 15, 6), color: '#c23a2c', at: [-8, 26, 0] }]))
  // --- kapal besar yang menghalangi, dan kolom air yang menimpanya
  const kapal = new THREE.Group(), gk = seed(); for (const m of [new THREE.Mesh(gk, hullMat(uniforms, false)), new THREE.Mesh(gk, soloOutline(uniforms, true))]) { m.frustumCulled = false; m.renderOrder = 2; m.scale.set(92, 120, 100); kapal.add(m) } kapal.rotation.order = 'YXZ'; kapal.visible = false; scene.add(kapal)
  const uAir = { value: 0 }, air = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 22, 12, true), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...uniforms, uAir }, side: THREE.DoubleSide, vertexShader: COMMON + 'uniform float uAir; out vec3 op; void main(){ op = position; vec3 p = position; float t = 0.5 - p.y; p.xz *= 0.55 + 0.5 * t + 0.05 * sin(p.y * 20.0 + uTime * 9.0); gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(p, 1.0); }',
    fragmentShader: COMMON + FRAG + `uniform float uAir; in vec3 op; out vec4 o; void main(){ float t = 0.5 - op.y; if (t > uAir * 1.15) discard; float a = atan(op.z, op.x); float k = textureLod(uBrush, vec2(a * 0.35, t * 0.5 - uTime * 0.9), 0.0).g + 0.05 * sin(a * 19.0); if (k < 0.4 && bayer() > 0.4) discard; o = vec4(k > 0.62 ? ${hot('#fff8ea')} : k > 0.48 ? ${hot('#dfe6e0')} : ${hot('#8fb8bc')}, 1.0); }` })); air.frustumCulled = false; air.renderOrder = 3; air.visible = false; scene.add(air); const HA = at(HALANG.s, 20)
  air.position.set(HA.x, 160, HA.z); air.scale.set(120, 330, 120)
  return {
    laras, kapal,
    step(dt: number, W: number) {
      awan.forEach((q, i) => { const mau = i === run.kabut ? 0.25 + 0.75 * run.tebal : i < run.kabut ? 0.55 : 1; q.value += (mau - q.value) * Math.min(1, dt * 1.5) }); baru.value += ((run.tumpah > 0 || run.kabut > 2 ? 1 : 0) - baru.value) * Math.min(1, dt * 1.1)
      laras.position.copy(run.larasPos); laras.rotation.set(0.03 * Math.sin(W * 0.7), run.larasYaw, run.larasBank); bungkus.value = run.bungkus * 0.95
      const pecah = run.tumpah >= 0 || run.kabut > 2; bongkah.visible = !pecah; terjunan.visible = pecah; if (pecah && run.tumpah < 3 && run.tumpah >= 0) { terjunan.scale.y = 2.1 * smooth(0, 1.1, run.tumpah); terjunan.position.y = 220 - (232 - DASAR + 6) * smooth(0, 1.1, run.tumpah) }
      const J = run.foes.filter(e => e.tugas === 'diam' && e.ke === 1); jangkar.forEach((m, i) => { const e = J[i]; m.visible = run.phase === 'bendungan' ? !!e && e.state === 'kerja' : run.kabut < 3; const a = at(JANGKAR[i].s, JANGKAR[i].lat); m.position.set(a.x, Math.max(JANGKAR[i].y, heightAt(a.x, a.z) + 14) - 6, a.z); m.rotation.y = a.yaw })
      kapal.visible = run.phase === 'bendungan' || run.phase === 'banjir'; if (kapal.visible) { kapal.position.copy(run.kapal); kapal.rotation.set(0.5 * run.kapalTurun, run.kapalYaw, 0.7 * run.kapalTurun + 0.02 * Math.sin(W * 0.7)) }
      const banjir = run.phase === 'banjir' || run.phase === 'selesai'; air.visible = banjir; if (banjir) { uAir.value = run.phase === 'selesai' ? 1 : smooth(0.1, 1.2, run.t); if (run.phase === 'banjir' && run.t > 0.8) for (let k = 0; k < 3; k++) { const a = Math.random() * 6.28, d = Math.random() * 150; fx.snow(HA.x + Math.cos(a) * d, 12 + Math.random() * 60, HA.z + Math.sin(a) * d, Math.cos(a) * 70, Math.sin(a) * 70, 30) } }
      // percik di kaki tirai utama
      if (Math.random() < 0.4) fx.wake(TERJUN.x0 + Math.random() * (TERJUN.x1 - TERJUN.x0), TERJUN.z + 60 + Math.random() * 40)
      void v
    },
    retak(p: THREE.Vector3) { for (let k = 0; k < 12; k++) fx.dust(p.x, p.y + Math.random() * 40 - 20, p.z, (Math.random() - 0.5) * 80, (Math.random() - 0.5) * 80, 18) },
  }
}
