// Benda 5.4 di dalam kapal utama: lorong bersel cahaya, Penjaga di balkon, pintu berkelopak, ruang bulat, Jantung, Cermin, dan garis terjangannya.
import * as THREE from 'three'
import type { U } from '../../pesawat/fase3/alat'
import { bentukDari, catBaru, type Cat } from '../../pesawat/fase3/alat'
import { JANTUNG, LORONG_RUAS, PENJAGA_JAUH, RUANG } from '../../pesawat/fase5/kapalutama'
import { rng, smooth } from '../../world'
import { benda, salin } from '../fase5/benda'
import { makeCermin } from '../m42/pemandangan'
import type { Rig } from '../rig'
import { kawan } from '../skuadron'
import { toon } from '../toon'
import { COMMON, FRAG, hot } from '../../glsl'
import { inMirror } from '../mirror'
import { BESAR_J, KELOPAK as N_KEL } from './duel'
import { LORONG, PUSAT, RUANG_R, Y, type Jantung } from './jantung'

const RUAS = 11, ORANG = 40, KELOPAK = 9
/** satu kelopak pintu: irisan juring yang melengkung, engselnya di tepi luar */
function kelopak(R: number) { const P: number[] = [], n = 7, a = Math.PI / KELOPAK; const q = (i: number, s: number) => { const t = i / n, r = R * (1 - t) + 2, l = Math.sin(Math.min(a, 0.05 + a * (0.75 + 0.6 * Math.sin(t * 3.1)))) * r; return [s * l, r - R, -26 * Math.sin(t * Math.PI * 0.6) - (s ? 0 : 5)] }; for (let i = 0; i < n; i++) for (const s of [-1, 0]) { const A = q(i, s), B = q(i, s + 1), C = q(i + 1, s + 1), D = q(i + 1, s); P.push(...A, ...B, ...C, ...A, ...C, ...D) } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g }

/** dinding sel dibuat lebih tenang dan lebih gelap, supaya jet, Cermin, dan cahayanya selalu lebih menonjol. Dilihat dari dalam, jadi kedua sisinya digambar */
function lembut<T extends THREE.Object3D>(o: T, k: number): T { o.traverse(n => { const m = (n as THREE.Mesh).material as THREE.ShaderMaterial | undefined; if (!m?.fragmentShader) return; m.side = THREE.DoubleSide; m.fragmentShader = m.fragmentShader.replace(/(if \(m > 11\.5\) \{[\s\S]*?)o = vec4\(col, 1\.0\); return; \}/, `$1 float jauhD = length(wp - uCam); col = mix(col, vec3(0.47, 0.235, 0.1), ${k.toFixed(2)} + ${k > 0.3 ? '0.34 * smoothstep(120.0, 900.0, jauhD)' : '0.5 * smoothstep(250.0, 1100.0, jauhD)'}); o = vec4(col, 1.0); return; }`) }); return o }
/** Jantung yang kelopaknya bisa lepas satu per satu: uPatah[i] 0..1 = kelopak ke-i terlempar keluar, jatuh, lalu hilang */
const JANTUNG_PATAH = { ...JANTUNG, gerak: { angka: () => ({ ...JANTUNG.gerak!.angka(), uPatah: { value: Array(N_KEL).fill(0) } }), vertex: JANTUNG.gerak!.vertex.replace('uniform float uBuka, uRetak;', 'uniform float uBuka, uRetak, uPatah[9];').replace('return p + d * uBuka', 'float q = uPatah[int(aSendi - 0.5)]; if (q > 0.0) { vec3 s = vec3(cos(a - 0.35), -0.2, sin(a - 0.35)) * 38.0; p = s + (p - s) * (1.0 - 0.75 * q) * step(q, 0.999) + d * 60.0 * q - vec3(0.0, 70.0 * q * q, 0.0); } return p + d * uBuka') } } as unknown as typeof JANTUNG
export function makeKapal(rig: Rig, run: () => Jantung) {
  const { scene, uniforms, fx } = rig, dalam = new THREE.Group(), v = new THREE.Vector3(), o = new THREE.Object3D(); scene.add(dalam)
  // --- lorong: satu ruas, digambar berulang di depan jet
  const lorong = new THREE.Group(); dalam.add(lorong); const satu = benda(lorong, uniforms, LORONG_RUAS, { kabut: false, tepi: false, urut: 1 }), ruas = [lembut(satu, 0.16), ...Array.from({ length: RUAS - 1 }, () => salin(lorong, satu))]; for (const r of ruas) r.scale.set(LORONG.besar, LORONG.besar, LORONG.ruas / 60)
  // --- Penjaga: satu bentuk ringan digambar berulang
  const kulit = catBaru({ ...uniforms } as unknown as U, PENJAGA_JAUH.cat as Cat, false); kulit.vertexShader = kulit.vertexShader.replaceAll('modelViewMatrix', '(viewMatrix * modelMatrix * instanceMatrix)').replaceAll('mat3(modelMatrix)', 'mat3(modelMatrix * instanceMatrix)').replaceAll('(modelMatrix * vec4', '(modelMatrix * instanceMatrix * vec4')
  const orang = new THREE.InstancedMesh(bentukDari(PENJAGA_JAUH).g, kulit, ORANG); orang.frustumCulled = false; orang.renderOrder = 2; lorong.add(orang)
  // --- pintu: sembilan kelopak yang membuka sendiri
  const G = kelopak(80 * LORONG.besar - 4), pintu = LORONG.pintu.map(a => { const g = new THREE.Group(); g.position.set(0, Y, -a); const kel = Array.from({ length: KELOPAK }, (_, i) => { const poros = new THREE.Group(), m = toon(poros, uniforms, [{ g: G, color: i % 2 ? '#8fd0cc' : '#6fb5b6' }], 2); m.position.y = 80 * LORONG.besar - 4; poros.rotation.z = (i / KELOPAK) * Math.PI * 2; g.add(poros); return m }); lorong.add(g); return { g, kel, a } })
  const misil = Array.from({ length: 5 }, () => { const m = rig.jet.buildMissile(); m.scale.setScalar(2.2); m.visible = false; scene.add(m); return m })
  // --- ruang bulat dan Jantung
  const ruang = new THREE.Group(); ruang.position.copy(PUSAT); dalam.add(ruang); const bola = benda(ruang, uniforms, RUANG, { kabut: false, tepi: false, urut: 0 }); bola.scale.setScalar(RUANG_R / 420); lembut(bola, 0.42)
  const jantung = benda(ruang, uniforms, JANTUNG_PATAH, { kabut: false, urut: 2 }); jantung.scale.setScalar(BESAR_J); inMirror(bola); inMirror(jantung)
  const cermin = makeCermin(scene, uniforms, 2.1)
  const EKOR = 46, isi = [false, false], ekor = [0, 1].map(() => { const g = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(EKOR * 3), 3)), new THREE.LineBasicMaterial({ color: '#e2fff4', toneMapped: false })); g.frustumCulled = false; g.renderOrder = 6; g.visible = false; scene.add(g); return g })
  // cakram cahaya Jantung: pita setinggi bahayanya, dan garis tipis di ketinggian itu selama tandanya
  const pita = [0, 1, 2].map(() => { const u = { ...uniforms, uTanda: { value: 0 } }, m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 72, 1, true), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: u, side: THREE.DoubleSide, depthWrite: false, vertexShader: COMMON + 'out vec3 op; void main(){ op = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: COMMON + FRAG + `uniform float uTanda; in vec3 op; out vec4 o; void main(){ float t = abs(op.y) * 2.0; if (uTanda > 0.5) { if (fract(atan(op.z, op.x) * 12.0 + uTime * 2.0) < 0.35) discard; o = vec4(${hot('#ff6a3c')}, 1.0); return; } float n = texture(uBrush, vec2(atan(op.z, op.x) * 1.6, op.y * 0.4 - uTime * 0.7)).g; if (bayer() > 1.05 - t * 0.75 + (n - 0.5) * 0.9) discard; o = vec4(t < 0.3 ? ${hot('#fffbe6')} : t < 0.65 ? ${hot('#ffd77a')} : ${hot('#f0a02c')}, 1.0); }` })); m.frustumCulled = false; m.renderOrder = 7; m.visible = false; scene.add(m); return { m, u } })
  // cincin penanda di kelopak yang harus dipecahkan
  const sasar = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(34, 2.6, 4, 6), new THREE.MeshBasicMaterial({ toneMapped: false })); m.frustumCulled = false; m.renderOrder = 5; m.visible = false; scene.add(m); return m })
  // garis terjangan: kolom cahaya tipis yang makin tebal
  const garis = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 6, 1, true).rotateX(Math.PI / 2).translate(0, 0, 0.5), new THREE.MeshBasicMaterial({ toneMapped: false, side: THREE.DoubleSide })); garis.frustumCulled = false; garis.renderOrder = 7; garis.visible = false; scene.add(garis)
  // kawan menahan pintu di dekat dinding: terlihat jauh, dikejar cahaya kecil
  const r = rng(6), tim = (['zainab', 'cole', 'hana'] as const).map((s, i) => { const j = kawan(scene, uniforms, s); j.trail.visible = false; j.u.uBurn.value = 0.8; return { j, s, a: i * 2.1, h: 90 - i * 120 } })
  let buka = 0
  return {
    dalam, cermin, jantung, ekor, sasar, pita, tim, misil,
    step(dt: number, T: number) {
      const g = run(), P = g.phase, diLorong = P === 'lorong', diRuang = !diLorong && P !== 'langit' && P !== 'selesai'; dalam.visible = diLorong || diRuang; lorong.visible = diLorong; ruang.visible = diRuang
      if (diLorong) {
        const awal = Math.floor(g.maju / LORONG.ruas) - 1; ruas.forEach((m, i) => { m.position.set(0, Y, -(awal + i) * LORONG.ruas) })
        const dekat = g.penjaga.filter(p => p.a > g.maju - 60 && p.a < g.maju + 950); orang.count = Math.min(ORANG, dekat.length); dekat.slice(0, ORANG).forEach((p, i) => { const k = Math.min(1, p.padam / 1.6); o.position.set(p.x, Y + p.y - k * 5, -p.a); o.rotation.set(0, Math.atan2(p.x - g.u, -p.a + g.maju) + Math.PI + Math.PI, 0); o.rotation.x = -1.35 * k * k; o.scale.setScalar(3.1 * (p.padam > 3 ? Math.max(0, 1 - (p.padam - 3)) : 1) * (1 + 0.012 * Math.sin(T * 1.4 + p.id))); o.updateMatrix(); orang.setMatrixAt(i, o.matrix) }); orang.instanceMatrix.needsUpdate = true
        for (const q of pintu) { const d = q.a - g.maju; q.g.visible = d > -80 && d < 1050; const b = 1 - smooth(230, 620, d); q.kel.forEach((m, i) => { m.rotation.x = -1.42 * smooth(i * 0.045, 0.62 + i * 0.045, b) }) }
      }
      misil.forEach((m, i) => { const q = diLorong ? g.roket[i] : null, t = P === 'duel' ? g.T.rockets[i] : null; m.visible = !!q || !!t || (i === 0 && P === 'tembak'); if (!m.visible) return; if (q) { m.position.set(q.u, Y + q.w, -q.a); m.lookAt(v.copy(m.position).setZ(m.position.z + 9)); fx.trail(m.position) } else if (t) { m.position.copy(t.pos); m.lookAt(v.copy(t.pos).sub(t.dir)); fx.trail(t.pos) } else { m.position.copy(g.misil); m.lookAt(v.copy(g.misil).add(g.arah)); fx.trail(g.misil) } })
      const adaCermin = diRuang && P !== 'retak' && !(P === 'jatuh' && g.t > 5.4); cermin.pose(adaCermin ? g.e : null, dt)
      if (P === 'benteng' || P === 'diam' || P === 'tembak') { const lebar = P === 'benteng' ? smooth(1.2, 3.2, g.t) : 1; cermin.u.uLentur.value = -0.5 * lebar; cermin.group.scale.setScalar(2.9 * (1 + 0.12 * lebar)); cermin.u.uNyala.value = 0.4 + 0.5 * lebar } else cermin.group.scale.setScalar(P === 'masuk' ? 2.1 : 3.2)
      // asap dari kedua ujung sayapnya, supaya arahnya selalu terbaca
      ekor.forEach((g, i) => { g.visible = P === 'duel' && adaCermin; if (!g.visible) { isi[i] = false; return } cermin.group.updateMatrixWorld(); v.set(i ? 7 : -7, 0.6, 2).applyMatrix4(cermin.group.matrixWorld); const a = g.geometry.getAttribute('position') as THREE.BufferAttribute, d = a.array as Float32Array; if (!isi[i]) { isi[i] = true; for (let k = 0; k < EKOR; k++) d.set([v.x, v.y, v.z], k * 3) } if (dt) d.copyWithin(3, 0, (EKOR - 1) * 3); d.set([v.x, v.y, v.z]); a.needsUpdate = true })
      cermin.u.uTangan.value = 0; if (adaCermin && P === 'jatuh' && Math.random() < 0.8) fx.damaged(cermin.group.position, true); if (adaCermin && P === 'duel' && (g.d.pola === 'goyah' || Math.random() < 0.04 * g.putaran) && Math.random() < 0.7) fx.damaged(cermin.group.position, false)
      if (diRuang) { jantung.rotation.y = g.d.putar; { const q = (jantung.angka as unknown as { uPatah: { value: number[] } }).uPatah.value, habis = g.checkpoint > 3 || P === 'benteng'; g.d.kelopak.forEach((k, i) => { q[i] = habis ? 1 : Math.min(1, k.patah / 1.5) }) } const mau = P === 'retak' ? 1 : P === 'jatuh' ? 0.25 * smooth(1.5, 5, g.t) : 0; buka += (mau - buka) * Math.min(1, dt * 1.4); if (!dt) buka = mau; jantung.angka.uBuka.value = buka; jantung.angka.uRetak.value = P === 'retak' ? smooth(0.6, 4.6, g.t) : 0 }
      const S = P === 'duel' && (g.d.pola === 'siap' || g.d.pola === 'terjang'); garis.visible = S; if (S) { const k = g.d.pola === 'siap' ? 1 - g.d.pt / g.tune.terjang : 1, w = g.d.pola === 'siap' ? 0.7 + 3.4 * k * k : 6; garis.position.copy(g.d.garis.dari); garis.lookAt(v.copy(g.d.garis.dari).add(g.d.garis.arah)); garis.scale.set(w, w, g.d.garis.jauh * 1.5); (garis.material as THREE.MeshBasicMaterial).color.setRGB(1, k > 0.8 || Math.sin(T * 30 * (0.4 + k)) > 0 ? 0.86 : 0.5, g.d.pola === 'siap' ? 0.3 : 0.8, THREE.LinearSRGBColorSpace) }
      pita.forEach((q, i) => { const G = P === 'duel' ? g.d.gelombang[i] : undefined; q.m.visible = !!G && !Number.isNaN(G.y); if (!q.m.visible || !G) return; const tanda = G.t < 0; q.u.uTanda.value = tanda ? 1 : 0; q.m.position.set(PUSAT.x, G.y, PUSAT.z); const R = tanda ? Math.max(200, Math.hypot(g.f.pos.x - PUSAT.x, g.f.pos.z - PUSAT.z) - 170) : G.r; q.m.scale.set(R, tanda ? 5 : g.tune.tebal * 2, R) })
      sasar.forEach((m, i) => { const k = P === 'duel' ? g.d.sisaKelopak[i] : undefined; m.visible = !!k; if (!k) return; m.position.copy(k.e.pos).addScaledVector(k.arah, 26); m.lookAt(v.copy(m.position).add(k.arah)); m.rotateZ(T * 0.8); m.scale.setScalar(1 + 0.07 * Math.sin(T * 7)); const bebas = g.d.pola !== 'jaga'; (m.material as THREE.MeshBasicMaterial).color.setRGB(bebas ? 0.36 : 1, bebas ? 1 : 0.45, bebas ? 0.63 : 0.2, THREE.LinearSRGBColorSpace) })
      const tempur = diRuang && P !== 'masuk'; for (const q of tim) { q.j.group.visible = tempur || P === 'masuk'; if (!q.j.group.visible) continue; q.a += dt * 0.21; const R = 820; q.j.group.position.set(PUSAT.x + Math.cos(q.a) * R, PUSAT.y + q.h + 50 * Math.sin(q.a * 3), PUSAT.z + Math.sin(q.a) * R); q.j.group.rotation.order = 'YXZ'; q.j.group.rotation.set(0.1 * Math.cos(q.a * 3), Math.PI - q.a, 0.7); q.j.group.scale.setScalar(2.4); if (q.s === 'cole' && (g.putaran === 3 || g.checkpoint > 3) && Math.random() < 0.5) fx.damaged(q.j.group.position, true); if (P === 'duel' && Math.random() < 0.02) { v.copy(q.j.group.position).add(o.position.set((r() - 0.5) * 120, (r() - 0.5) * 80, (r() - 0.5) * 120)); fx.flare(v) } }
    },
  }
}
