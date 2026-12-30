// Benda khas front Tembok Besar: tembok yang meliuk, menara dengan api sinyal, damar yang merambat, akar di kaki tembok, kapal besar, dan salju yang longsor saat ia jatuh.
import * as THREE from 'three'
import { hot } from '../../glsl'
import { soloOutline } from '../../jet'
import { MENARA_TEMBOK, RUAS_TEMBOK, TEMBOK, TEMBOK_JAUH } from '../../pesawat/fase5/front'
import { bentukDari, catBaru, gerakkan, type Cat, type U } from '../../pesawat/fase3/alat'
import { beep, guns } from '../../sound'
import { heightAt } from '../../world'
import { hullMat, seed } from '../m21/view'
import type { Rig } from '../rig'
import { benda, salin } from '../fase5/benda'
import { box, toon, type Part } from '../toon'
import { BESAR, LONG, MENARA, UJUNG, at, punggung } from './gunung'
import { KAPAL, type Tembok } from './tembok'

export function makeTembok(rig: Rig, run: Tembok) {
  const { scene, uniforms, fx } = rig, v = new THREE.Vector3(), q = new THREE.Vector3(), PANJANG = RUAS_TEMBOK * BESAR
  // --- tembok: satu bentuk, digambar berulang; tiap ruas punya tanjakannya sendiri
  /** kelompok ruas: yang rinci di dekat kamera, yang ringan di kejauhan */ const kelompok: { dekat: THREE.Mesh; jauh: THREE.Mesh; x: number; y: number; z: number }[] = []
  { const n = Math.floor((LONG - 40) / PANJANG), rinci = bentukDari(TEMBOK).g, ringan = bentukDari(TEMBOK_JAUH).g, tanjak = new Float32Array(n), u = { ...uniforms, uTanjak: { value: 0 } } as unknown as U, kulit = catBaru(u, TEMBOK.cat as Cat, true); gerakkan(kulit, TEMBOK.gerak!)
    kulit.vertexShader = kulit.vertexShader.replace('uniform float uTanjak;', 'in float aTanjak;').replaceAll('uTanjak', 'aTanjak').replaceAll('modelMatrix', '(modelMatrix * instanceMatrix)').replaceAll('modelViewMatrix', '(modelViewMatrix * instanceMatrix)')
    // digambar per kelompok tiga ruas, supaya yang di luar pandangan tidak ikut dihitung
    const KEL = 3, o = new THREE.Object3D(); o.rotation.order = 'YXZ'; for (let k = 0; k < n; k += KEL) {
      const isi = Math.min(KEL, n - k), matriks: THREE.Matrix4[] = []; for (let i = k; i < k + isi; i++) { const s = 20 + (i + 0.5) * PANJANG, a = at(s), y0 = punggung(s - PANJANG / 2), y1 = punggung(s + PANJANG / 2); o.position.set(a.x, (y0 + y1) / 2 - 9, a.z); o.rotation.y = a.yaw; o.scale.set(BESAR, BESAR, BESAR * 1.06); o.updateMatrix(); matriks.push(o.matrix.clone()); tanjak[i] = (y0 - y1) / BESAR }
      const buat = (g: THREE.BufferGeometry) => { const h = new THREE.BufferGeometry(); for (const nama in g.attributes) h.setAttribute(nama, g.attributes[nama]); if (g.index) h.setIndex(g.index); h.setAttribute('aTanjak', new THREE.InstancedBufferAttribute(tanjak.slice(k, k + isi), 1)); const m = new THREE.InstancedMesh(h, kulit, isi); matriks.forEach((q, i) => m.setMatrixAt(i, q)); m.computeBoundingSphere(); m.boundingSphere!.radius += 60; m.renderOrder = 2; scene.add(m); return m }
      const dekat = buat(rinci), c = dekat.boundingSphere!.center; kelompok.push({ dekat, jauh: buat(ringan), x: c.x, y: c.y, z: c.z }) } }
  const asal = benda(scene, uniforms, MENARA_TEMBOK), menara = MENARA.map((s, i) => { const o = i ? salin(scene, asal) : asal, a = at(s); o.position.set(a.x, punggung(s) - 8, a.z); o.rotation.y = a.yaw; o.scale.setScalar(BESAR * (i === 2 ? 1.45 : 1.15)); for (const k of o.children) k.frustumCulled = true; return o })
  /** damar yang menutup menara: gumpal yang membesar dari kakinya */
  const gumpal = new THREE.IcosahedronGeometry(1, 3); { const p = gumpal.getAttribute('position'); for (let k = 0; k < p.count; k++) { const b = 0.93 + 0.12 * Math.sin(p.getX(k) * 7 + p.getY(k) * 5) * Math.sin(p.getZ(k) * 6); p.setXYZ(k, p.getX(k) * b, p.getY(k) * b, p.getZ(k) * b) } gumpal.computeVertexNormals() }
  const selimut = MENARA.map((s, i) => { const m = toon(scene, uniforms, [{ g: gumpal, glow: 1, color: '#ffb03a' }]), a = at(s); m.position.set(a.x, punggung(s) - 8, a.z); m.visible = false; m.userData.k = i === 2 ? 1.3 : 1; return m })
  /** api sinyal: tiang asap merah di atas menara yang diserang */
  const sinyal = MENARA.map(s => { const a = at(s); return new THREE.Vector3(a.x, punggung(s) + 42, a.z) })
  // --- damar merambat: selubung di atas tembok, tampak dari ujung sampai garis depannya
  const jalar = (() => { const pos: number[] = [], uv: number[] = [], idx: number[] = [], K = 9, langkah = 16, n = Math.floor((UJUNG - 700) / langkah); for (let i = 0; i <= n; i++) { const s = 700 + i * langkah, a = at(s), y = punggung(s) - 12, c = Math.cos(a.yaw), d = Math.sin(a.yaw); for (let k = 0; k < K; k++) { const b = (k / (K - 1)) * Math.PI, r = 17 + 3 * Math.sin(s * 0.09 + k * 2.1) + 2 * Math.sin(s * 0.31 + k), x = Math.cos(b) * r; pos.push(a.x + c * x, y + Math.sin(b) * r * 1.65, a.z - d * x); uv.push(1 - s / UJUNG, 0) } if (i < n) for (let k = 0; k < K - 1; k++) { const e = i * K + k; idx.push(e, e + 1, e + K, e + 1, e + K + 1, e + K) } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const m = toon(scene, uniforms, [{ g, glow: 1, grow: true, color: '#ffb03a' }]); m.visible = false; return m })()
  const akar = Array.from({ length: 3 }, () => { const P: Part[] = [{ g: gumpal.clone().scale(13, 17, 13), glow: 1 }, { g: new THREE.OctahedronGeometry(7), color: '#fff2c4', glow: 2, at: [0, 17, 0] }]; for (let k = 0; k < 7; k++) { const a = (k / 7) * 6.283; P.push({ g: new THREE.CylinderGeometry(1.4, 4.2, 46, 6).translate(0, 23, 0), glow: k % 2, color: '#2c6f7c', turn: [1.15, a, 0], at: [Math.cos(a) * 3, -4, Math.sin(a) * 3] }) } const m = toon(scene, uniforms, P); m.visible = false; return m })
  // --- kapal besar: bentuk kapal mereka yang dibesarkan, dengan tiga lubang nyala di punggungnya
  const kapal = new THREE.Group(), g = seed(), kulit = hullMat(uniforms, false), badan = new THREE.Mesh(g, kulit), garis = new THREE.Mesh(g, soloOutline(uniforms, true)); for (const m of [badan, garis]) { m.frustumCulled = false; m.renderOrder = 2; m.scale.set(118, 128, 112); kapal.add(m) } kapal.rotation.order = 'YXZ'; kapal.visible = false; scene.add(kapal)
  const lubang = KAPAL.lubang.map((z, i) => { const m = toon(kapal, uniforms, [{ g: new THREE.CylinderGeometry(15, 19, 12, 14, 1), color: '#1f3f5c', at: [0, 0, 0] }, { g: new THREE.CylinderGeometry(12, 12, 13, 14), color: '#ffd77a', glow: 2, at: [0, 1, 0] }, { g: new THREE.TorusGeometry(17, 2.4, 6, 18).rotateX(Math.PI / 2), color: '#9fd0cb', at: [0, 6, 0] }]); m.position.set(0, KAPAL.tebal * (i === 1 ? 1 : 0.8) - 8, -z); return m }), suar = lubang.map(m => { const o = toon(m, uniforms, [{ g: new THREE.OctahedronGeometry(7), color: '#fff0c0', glow: 2, at: [0, 18, 0] }, { g: new THREE.OctahedronGeometry(15).scale(0.3, 1.6, 0.3), color: '#ff5a32', glow: 2, at: [0, 18, 0] }]); o.visible = false; return o })
  let asap = 0, tembak = 0
  void box; void hot
  return {
    kapal, menara, lubang,
    step(dt: number, T: number) {
      for (const k of kelompok) { const c = rig.camera.position; k.dekat.visible = Math.hypot(k.x - c.x, k.y - c.y, k.z - c.z) < 330; k.jauh.visible = !k.dekat.visible }
      asap -= dt; const kepul = asap < 0; if (kepul) asap = 0.12
      MENARA.forEach((_, i) => { const k = run.menara[i], m = selimut[i], b = m.userData.k as number; m.visible = k > 0.02; m.scale.set(26 * b * (0.75 + 0.25 * k), 88 * b * k, 26 * b * (0.75 + 0.25 * k)); if (kepul && k < 1 && (run.diserang(i) || run.menembak[i] > 0)) fx.damaged(v.copy(sinyal[i]).add(q.set(0, Math.random() * 60, 0)), true) })
      // regu menembak: garis cahaya dari menara
      if ((tembak -= dt) < 0) { tembak = 0.08; let bunyi = false; run.menembak.forEach((k, i) => { if (k <= 0) return; bunyi = true; const e = run.phase === 'besar' || run.phase === 'karam' ? run.kapal : run.foes.find(e => e.tugas === 'kejar' && e.state !== 'pergi')?.pos; if (!e) return; const a = Math.random(); for (let j = 0; j < 3; j++) fx.flare(v.lerpVectors(sinyal[i], e, (a + j / 3) % 1)) }); if (bunyi && Math.random() < 0.3) guns(5) }
      jalar.visible = run.phase === 'rambat' && run.damar < UJUNG; jalar.grow.value = Math.max(0, 1 - run.damar / UJUNG); if (jalar.visible && kepul) { const a = at(run.damar, (Math.random() - 0.5) * 24); fx.flare(v.set(a.x, punggung(run.damar) + 14 + Math.random() * 12, a.z)) }
      const hidup = run.foes.filter(e => e.tugas === 'diam'); akar.forEach((m, i) => { const e = hidup[i]; m.visible = !!e && e.state === 'kerja'; if (m.visible) { m.position.copy(e.pos).setY(heightAt(e.pos.x, e.pos.z) - 2); m.scale.setScalar(1.25 + 0.05 * Math.sin(T * 3 + i)) } })
      kapal.visible = run.phase === 'besar' || run.phase === 'karam' || run.phase === 'selesai'; if (kapal.visible) { const k = run.phase === 'karam' ? run.t : run.phase === 'selesai' ? 6 : 0; kapal.position.copy(run.kapal); kapal.rotation.set(-0.32 * Math.min(1, k / 2.4), run.kapalYaw, 0.5 * Math.min(1, k / 3) + 0.02 * Math.sin(T * 0.6) + (run.retak > 0 ? 0.03 * Math.sin(T * 40) * run.retak : 0)); suar.forEach((m, i) => { m.visible = run.tanda[i]; if (m.visible && Math.random() < 0.5) { fx.burning(run.lubang(i, v)) } }) }
    },
    api(i: number) { beep(330 + i * 60, 0.12, 0.03) },
    /** ledakan berantai di badan kapal */ ledak(n: number) { for (let k = 0; k < n; k++) fx.kill(v.set(run.kapal.x + (Math.random() - 0.5) * 220, run.kapal.y + (Math.random() - 0.3) * 60, run.kapal.z + (Math.random() - 0.5) * 220)) },
    longsor() { for (let k = 0; k < 14; k++) { const a = Math.random() * 6.28, r = 60 + Math.random() * 190; fx.snow(run.kapal.x + Math.cos(a) * r, heightAt(run.kapal.x, run.kapal.z) + 20 + Math.random() * 60, run.kapal.z + Math.sin(a) * r, Math.cos(a) * 60, Math.sin(a) * 60, 34) } },
  }
}
