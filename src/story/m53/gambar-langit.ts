// Benda khas 5.3: armada gabungan, badai, lapisan awan, bintang dan lengkung bumi, perisai yang tersibak, matahari yang tidak lagi disaring, petir, pecahan es, dan kapal mereka.
import * as THREE from 'three'
import { COMMON, hot } from '../../glsl'
import { makeJet, soloOutline } from '../../jet'
import { EKOR } from '../../pesawat/bentuk'
import { bentukDari, catBaru, type Cat, type U } from '../../pesawat/fase3/alat'
import { JET_KEDUA } from '../../pesawat/fase4/amazon'
import { ANGKUT_MISIL } from '../../pesawat/fase5/front'
import { BUMI, MATAHARI, PERISAI } from '../../pesawat/fase5/langit'
import { rng, smooth } from '../../world'
import { makeDeck, makePuffs, makeRain, type Puff } from '../clouds'
import { benda } from '../fase5/benda'
import { hullMat, seed } from '../m21/view'
import type { Rig } from '../rig'
import { kawan } from '../skuadron'
import { toon } from '../toon'
import { AWAN, LAJU, SAMBAR, YAW, type Kawan53, type Naik } from './naik'

/** langit, awan, laut, dan medan dari makeRig dipindah ke satu kelompok, supaya bisa disembunyikan saat jet sudah di atas udara */
export function pisahkanBumi(rig: Rig) { const g = new THREE.Group(), a = rig.scene.children, i = a.indexOf(rig.jet.group); for (const m of a.slice(1, i)) g.add(m); rig.scene.add(g); return g }
/** bintang siang hari, ditempel ke kamera. uAda 0..1 */
export function makeBintang(rig: Rig) {
  const r = rng(5), n = 700, pos = new Float32Array(n * 3), uAda = { value: 0 }; for (let i = 0; i < n; i++) { const y = r() * 1.05 - 0.1, a = r() * 6.283, k = Math.sqrt(Math.max(0, 1 - y * y)); pos.set([Math.cos(a) * k * 900, y * 900, Math.sin(a) * k * 900], i * 3) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const m = new THREE.Points(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...rig.uniforms, uAda }, depthTest: false, depthWrite: false, vertexShader: COMMON + 'uniform float uAda; out float k; void main(){ k = fract(position.x * 7.13 + position.z * 3.7); gl_Position = projectionMatrix * viewMatrix * vec4(position + uCam, 1.0); gl_PointSize = k > 0.9 ? 2.0 : 1.0; if (fract(position.y * 1.77) > uAda) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }', fragmentShader: COMMON + `in float k; out vec4 o; void main(){ o = vec4(k > 0.6 ? ${hot('#fff6e2')} : ${hot('#c9b8d8')}, 1.0); }` })); m.frustumCulled = false; m.renderOrder = -9; rig.scene.add(m); return uAda
}
export function makeLangit(rig: Rig, run: Naik) {
  const { scene, uniforms, fx } = rig, v = new THREE.Vector3(), q = new THREE.Vector3(), eul = new THREE.Euler(0, 0, 0, 'YXZ'), bawah = pisahkanBumi(rig), bintang = makeBintang(rig), rain = makeRain(scene, uniforms), deck = makeDeck(scene, uniforms, AWAN), r = rng(9)
  const geladak: THREE.Object3D[] = scene.children.slice(-2).filter(o => o instanceof THREE.Mesh); void deck
  // menara awan badai di kiri dan kanan jalur
  { const isi: Puff[] = []; for (let m = 200; m < 8600; m += 46) { const s = r() < 0.5 ? -1 : 1, x = s * (210 + r() * 330), y = 120 + (m * 0.05) + (r() - 0.45) * 330; run.dunia(0, 0, 0, v); isi.push({ x: 6000 - Math.sin(YAW) * m + Math.cos(YAW) * x, y, z: 9000 - Math.cos(YAW) * m - Math.sin(YAW) * x, s: 90 + r() * 120, ember: 0 }) } makePuffs(scene, uniforms, isi.length)(isi); geladak.push(scene.children[scene.children.length - 1]) }
  // --- armada: satu bentuk ringan digambar berulang, makin tinggi makin sedikit
  const N = 72, A = JET_KEDUA[0], gk = bentukDari(A).g, armada = [0, 1, 2].map(k => { const kulit = catBaru({ ...uniforms } as unknown as U, JET_KEDUA[k * 2 % 6].cat as Cat, true); kulit.vertexShader = kulit.vertexShader.replaceAll('modelViewMatrix', '(viewMatrix * modelMatrix * instanceMatrix)').replaceAll('mat3(modelMatrix)', 'mat3(modelMatrix * instanceMatrix)').replaceAll('(modelMatrix * vec4', '(modelMatrix * instanceMatrix * vec4'); const m = new THREE.InstancedMesh(gk, kulit, N / 3); m.frustumCulled = false; m.renderOrder = 2; scene.add(m); return m })
  const asap = new THREE.InstancedMesh(new THREE.BoxGeometry(0.45, 0.45, 230).translate(0, 0, 145), new THREE.MeshBasicMaterial({ color: '#f4e6da' }), N); asap.frustumCulled = false; asap.renderOrder = 3; scene.add(asap)
  const slot = Array.from({ length: N }, (_, i) => { const s = i % 2 ? 1 : -1, k = Math.floor(i / 2); return { a: 120 + r() * 1300 - k * 9, u: s * (120 + r() * 640), w: -70 + r() * 230, f: r() * 6.28, sampai: 0.12 + 0.85 * r() } }), o = new THREE.Object3D(); o.rotation.order = 'YXZ'
  // --- kawan bernama
  const jet = new Map<Kawan53, { g: THREE.Object3D; nyala?: { value: number } }>(); for (const s of ['zainab', 'cole', 'hana'] as const) { const j = kawan(scene, uniforms, s); j.trail.visible = false; j.u.uBurn.value = 0.7; jet.set(s, { g: j.group, nyala: j.u.uBurn }) }
  if (run.penyintas === 'togar') { const j = makeJet(scene, uniforms, 'alap', EKOR.togar); j.group.scale.setScalar(1.7); j.trail.visible = j.reticle.visible = false; jet.set('togar', { g: j.group, nyala: j.u.uBurn }) } else { const b = benda(scene, uniforms, ANGKUT_MISIL, { kabut: false }); b.scale.setScalar(1.35); jet.set('laras', { g: b }) }
  // --- kapal mereka
  const badan = seed(), kulit = hullMat(uniforms, false), tepi = soloOutline(uniforms, true), kapal = Array.from({ length: 8 }, () => { const g = new THREE.Group(); for (const m of [new THREE.Mesh(badan, kulit), new THREE.Mesh(badan, tepi)]) { m.frustumCulled = false; m.renderOrder = 2; g.add(m) } g.rotation.order = 'YXZ'; g.scale.setScalar(8.5); scene.add(g); return g })
  const misil = Array.from({ length: 6 }, () => { const m = rig.jet.buildMissile(); m.scale.setScalar(2.2); m.visible = false; scene.add(m); return m })
  // --- petir: garis patah-patah setinggi layar; menyala redup dulu, lalu putih penuh
  const kilat = Array.from({ length: 4 }, (_, i) => { const p = [...Array(13)].map((_, k) => new THREE.Vector3((r() - 0.5) * 26, 420 - k * 70, (r() - 0.5) * 20)), garis = new THREE.CatmullRomCurve3(p, false, 'catmullrom', 0.01), g = new THREE.TubeGeometry(garis, 40, 1, 5), m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false })); m.frustumCulled = false; m.renderOrder = 7; m.visible = false; m.userData.i = i; scene.add(m); return m })
  // --- pecahan es di batas udara
  const serpih = Array.from({ length: 12 }, (_, i) => { const m = toon(scene, uniforms, [{ g: new THREE.DodecahedronGeometry(1), color: '#9fd0cb', turn: [i, i * 2, 0] }, { g: new THREE.ConeGeometry(0.5, 1.9, 5), color: '#eafaf0', turn: [i, 0, 1], at: [0.5, 0.4, 0] }, { g: new THREE.ConeGeometry(0.42, 1.7, 5), color: '#6fbdb8', turn: [2, i, 0.4], at: [-0.5, -0.3, 0.3] }]); m.visible = false; return m })
  // --- bumi, perisai, dan matahari
  const bumi = benda(scene, uniforms, BUMI, { kabut: false, tepi: false, urut: -8 }); bumi.scale.setScalar(4); bumi.children.forEach(m => { const k = (m as THREE.Mesh).material as THREE.Material; k.depthTest = k.depthWrite = false }); const perisai = benda(scene, uniforms, PERISAI, { kabut: false, tepi: false, urut: 4 }); perisai.scale.setScalar(3.1); const matahari = benda(scene, uniforms, MATAHARI, { kabut: false, tepi: false, urut: -7 }); bumi.visible = perisai.visible = matahari.visible = false
  const simpul = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 4, 6), new THREE.MeshBasicMaterial({ toneMapped: false })); simpul.renderOrder = 9; simpul.visible = false; scene.add(simpul); const inti = toon(scene, uniforms, [{ g: new THREE.OctahedronGeometry(3), color: '#fff2c4', glow: 2 }]); inti.visible = false
  let naik = 0
  return {
    perisai,
    step(dt: number, T: number, cam: THREE.Vector3) {
      const P = run.phase, angkasa = P === 'batas' ? smooth(0, 3.5, run.t) : ['pintu', 'tembus', 'luar', 'selesai'].includes(P) || (P === 'lepas' && run.checkpoint > 1) ? 1 : 0, mau = P === 'badai' || (P === 'lepas' && !run.checkpoint) ? 0.06 + (run.latih ? 0.25 : 0) : 1 + angkasa; naik += (mau - naik) * Math.min(1, dt * (P === 'lautan' ? 3 : 1.6)); if (!dt) naik = mau; uniforms.uClear.value = naik
      const luar = naik > 1.72; bawah.visible = !luar; for (const g of geladak) g.visible = !luar; bintang.value = smooth(1.3, 1.95, naik); rain(P === 'badai' ? 0.85 : 0, run.f.vel); bumi.visible = luar; if (luar) { bumi.position.set(cam.x, cam.y - (P === 'batas' ? 210 + 5 * run.t : (P === 'pintu' ? 400 : 330)), cam.z); bumi.rotation.y = T * 0.002 }
      // armada: tertinggal satu demi satu
      const maju = P === 'badai' ? run.t / 46 * 0.3 : P === 'lautan' ? 0.3 + run.t / 50 * 0.5 : P === 'batas' ? 0.8 + run.t / 44 * 0.4 : 2; let n = 0; const hitung = [0, 0, 0]
      slot.forEach((s, i) => { const j = i % 3, m = armada[j], k = hitung[j]++, lewat = Math.max(0, maju - s.sampai) * 60, on = lewat < 7; run.dunia(s.a - lewat * lewat * 14, s.u + 9 * Math.sin(T * 0.5 + s.f), s.w + 6 * Math.sin(T * 0.7 + s.f) - lewat * lewat * 5, v); o.position.copy(v); o.rotation.set(0.12 - lewat * 0.05, YAW, 0.12 * Math.sin(T * 0.6 + s.f)); o.scale.setScalar(on ? 1.6 : 0); o.updateMatrix(); m.setMatrixAt(k, o.matrix); asap.setMatrixAt(i, o.matrix); if (on) n++ }); for (const m of armada) { m.instanceMatrix.needsUpdate = true; m.visible = n > 0 } asap.instanceMatrix.needsUpdate = true; asap.visible = n > 0
      for (const k of run.teman) { const j = jet.get(k.siapa); if (!j) continue; j.g.visible = k.tertinggal < 5 && k.a > -160; run.dunia(k.a, k.u, k.w, j.g.position); const x = k.dikejar ? 0.5 * Math.sin(T * 1.5 + k.a) : 0.06 * Math.sin(T * 0.8 + k.a); j.g.rotation.copy(eul.set(0.12 - Math.min(0.7, k.tertinggal * 0.25), YAW, x)); if ((k.dikejar && Math.random() < 0.25) || (k.tertinggal > 0 && k.tertinggal < 4)) fx.damaged(j.g.position, k.tertinggal > 0) }
      kapal.forEach((g, i) => { const m = run.musuh[i]; g.visible = !!m; if (!m) return; run.dunia(m.a, m.u, m.w, g.position); g.rotation.set(m.jatuh ? -0.6 : 0, YAW - m.vu * 0.004, THREE.MathUtils.clamp(-m.vu * 0.012, -0.9, 0.9) + m.jatuh * 3); if (m.jatuh && m.jatuh < 2 && Math.random() < 0.6) fx.burning(g.position) })
      misil.forEach((g, i) => { const m = run.misil[i]; g.visible = !!m; if (!m) return; q.copy(g.position); run.dunia(m.a, m.u, m.w, g.position); g.lookAt(q); fx.trail(g.position) })
      kilat.forEach((g, i) => { const p = run.petir[i]; g.visible = !!p && (p.lewat || Math.sin(p.t * 34) > -0.2); if (!p) return; run.dunia(70, p.u, 0, g.position); g.rotation.y = YAW + p.u; const kuat = p.lewat ? 4.2 : 0.7 + 0.8 * (p.t / SAMBAR.tanda); g.scale.set(kuat, 1, kuat); (g.material as THREE.MeshBasicMaterial).color.setRGB(1, p.lewat ? 1 : 0.86, p.lewat ? 0.92 : 0.45, THREE.LinearSRGBColorSpace) })
      serpih.forEach((g, i) => { const s = run.serpih[i]; g.visible = !!s; if (!s) return; run.dunia(s.a, s.u, s.w, g.position); g.scale.setScalar(s.r); g.rotation.set(s.putar, s.putar * 0.7, s.id) })
      const pintu = P === 'pintu' || P === 'tembus' || P === 'luar'; perisai.visible = pintu; if (pintu) { const jauh = P === 'pintu' ? 1500 - 850 * run.tahan - 300 * smooth(0, 6, run.t) : P === 'tembus' ? 350 - 560 * (run.t / 1.9) : -900 - 260 * run.t; run.dunia(jauh, 0, P === 'luar' ? -60 : 10, perisai.position); perisai.rotation.set(-Math.PI / 2 + 0.16, YAW, 0); perisai.angka.uBuka.value = P === 'pintu' ? smooth(0.1, 1, run.tahan) * 0.75 : 1 }
      simpul.visible = P === 'pintu'; inti.visible = P === 'pintu'; if (simpul.visible) { const R = run.tune.simpul; run.dunia(46, run.su, run.sw, simpul.position); simpul.rotation.set(0, YAW, 0.2 * Math.sin(T)); simpul.scale.setScalar(R * 1.25); (simpul.material as THREE.MeshBasicMaterial).color.setRGB(run.dalam ? 0.36 : 1, run.dalam ? 1 : 0.72, run.dalam ? 0.63 : 0.24, THREE.LinearSRGBColorSpace); inti.position.copy(simpul.position); inti.scale.setScalar(1 + 0.2 * Math.sin(T * 9)); inti.rotation.y = T * 2; if (run.dalam && Math.random() < 0.7) fx.flare(v.lerpVectors(run.f.pos, simpul.position, Math.random())) }
      matahari.visible = P === 'tembus' || P === 'luar' || P === 'selesai'; if (matahari.visible) { v.set(-0.42, 0.04, -0.78).normalize().multiplyScalar(5200).add(cam); matahari.position.copy(v); matahari.scale.setScalar(13); matahari.angka.uMarah.value = 0.85 } void LAJU
    },
    /** awan putih yang disibak saat menembus lapisannya */ kepul() { for (let k = 0; k < 16; k++) { run.dunia(120 + Math.random() * 200, (Math.random() - 0.5) * 260, (Math.random() - 0.5) * 150, v); fx.snow(v.x, v.y, v.z, 0, 0, 34) } },
    gugur() { for (const s of [0, 1, 2]) { run.dunia(-10 * s, run.u, run.w, v); fx.kill(v) } },
  }
}
