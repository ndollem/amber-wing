// Benda khas 3.3: pelabuhan evakuasi, feri yang berangkat, kereta di rel tepi pantai, mata topan di lapisan awan, petir, kapal musuh dengan sulurnya, dan lembah yang menyala.
import * as THREE from 'three'
import type { Fx } from '../../fx'
import { hot, COMMON, FRAG, type Uniforms } from '../../glsl'
import { soloOutline } from '../../jet'
import { bentukDari, catBaru, gerakkan, type Cat, type Rancangan } from '../../pesawat/fase3/alat'
import { FERI } from '../../pesawat/fase3/kapal'
import { GERBONG, KERETA as LOKO } from '../../pesawat/fase3/lain3'
import { heightAt, rng } from '../../world'
import { makeDeck, makePuffs, makeRain, type Puff } from '../clouds'
import { hullMat, seed } from '../m21/view'
import { box, toon, type Part } from '../toon'
import { KERETA, MATA, SAMBAR, type Badai, type Foe } from './badai'
import { AWAN, DESA, HARBOR, PANJANG, SANDAR, TINGGI_REL, rel } from './pantai'

const GERBONG_N = 6, BESAR = 1.5
export function makeBadai(scene: THREE.Scene, uniforms: Uniforms, fx: Fx) {
  const r = rng(41), lubang = { value: new THREE.Vector3(HARBOR.x, HARBOR.z, MATA.r) }, deck = makeDeck(scene, uniforms, AWAN, lubang), rain = makeRain(scene, uniforms), v = new THREE.Vector3(), w = new THREE.Vector3()
  // dinding awan yang berputar di sekeliling mata topan
  const dinding: Puff[] = Array.from({ length: 78 }, (_, i) => ({ x: 0, y: AWAN - 50 + (i % 4) * 46, z: 0, s: 100 + r() * 60 })), cincin = makePuffs(scene, uniforms, dinding.length, true); cincin(dinding); const putar = dinding.map(() => [r() * 6.283, MATA.r + 30 + r() * 200] as const)

  // --- pelabuhan
  const P: Part[] = [], lampu = (x: number, y: number, z: number, s = 1.6) => P.push({ g: box(s, s, s), color: '#ffd77a', glow: 2, at: [x, y, z] }), H = HARBOR, lantai = 14
  P.push({ g: box(760, 12, 70), color: '#6f6a80', at: [H.x, 5, 6030] }, { g: box(764, 3, 74), color: '#e9b45c', at: [H.x, 11.4, 6030] })
  for (let i = 0; i <= SANDAR.length; i++) { const x = 5720 + i * 140; P.push({ g: box(26, 8, 400), color: '#7d778c', at: [x, 5, 6260] }, { g: box(27, 1.2, 400), color: '#b9b0b8', at: [x, 9.4, 6260] }); for (let k = 0; k < 6; k++) { P.push({ g: box(4, 34, 4), color: '#4c4760', at: [x + (k % 2 ? 9 : -9), -10, 6090 + k * 70] }); lampu(x + (k % 2 ? 11 : -11), 18, 6090 + k * 70); P.push({ g: box(0.8, 9, 0.8), color: '#3c3850', at: [x + (k % 2 ? 11 : -11), 13, 6090 + k * 70] }) }
    for (let k = 0; k < 34; k++) P.push({ g: box(1.3, 2.9, 1.3), color: ['#c8643c', '#3f7f93', '#e9dcc4', '#6a4a6e', '#d9a441'][k % 5], at: [x - 8 + r() * 16, 11.4, 6080 + r() * 330] }) } // antrean pengungsi
  for (let k = 0; k < 9; k++) { const x = 5660 + k * 85, h = 20 + (k * 7) % 14; P.push({ g: box(62, h, 40), color: ['#8b5a4e', '#8a7a86', '#5f7a86'][k % 3], at: [x, lantai + h / 2, 5905] }, { g: box(66, 4, 44), color: '#3f3a56', at: [x, lantai + h + 2, 5905] }); for (let q = 0; q < 4; q++) P.push({ g: box(6, 6, 1), color: '#ffcf7a', glow: 2, at: [x - 22 + q * 15, lantai + h * 0.55, 5925.6] }) }
  for (const x of [5790, 6070, 6350]) { // derek
    for (const [dx, dz] of [[-12, -10], [12, -10], [-12, 10], [12, 10]]) P.push({ g: box(3, 62, 3), color: '#c8562f', at: [x + dx, 44, 6034 + dz] }); P.push({ g: box(34, 6, 26), color: '#c8562f', at: [x, 74, 6034] }, { g: box(6, 5, 150), color: '#dd6b38', at: [x, 82, 6080] }, { g: box(4, 34, 4), color: '#c8562f', at: [x, 96, 6034] }); lampu(x, 116, 6034, 3); P.push({ g: box(0.8, 40, 0.8), color: '#2d2a42', at: [x, 60, 6130] }) }
  P.push({ g: new THREE.CylinderGeometry(7, 11, 66, 10), color: '#efe6da', at: [6470, 42, 6070] }, { g: new THREE.CylinderGeometry(9, 9, 9, 10), color: '#c8452f', at: [6470, 60, 6070] }, { g: new THREE.CylinderGeometry(6, 6, 8, 10), color: '#fff0b8', glow: 2, at: [6470, 79, 6070] }, { g: new THREE.ConeGeometry(9, 9, 10), color: '#c8452f', at: [6470, 87, 6070] })
  const port = toon(scene, uniforms, P)

  // --- rel di tepi pantai, dengan jembatan di dua teluk
  const Q: Part[] = []; for (let s = 0; s < PANJANG - 20; s += 32) { const a = rel(s + 16), g = heightAt(a.x, a.z), turn: [number, number, number] = [0, a.yaw, 0]; Q.push({ g: box(11, 3, 33), color: '#c9bfc4', turn, at: [a.x, TINGGI_REL - 2, a.z] }, { g: box(11.6, 1.4, 33), color: '#8f8698', turn, at: [a.x, TINGGI_REL - 4, a.z] }); if ((s / 32) % 2 < 1) { const b = Math.max(-34, g - 6), h = TINGGI_REL - 5 - b; Q.push({ g: box(7, h, 8), color: g < 0 ? '#a79dab' : '#8f8698', turn, at: [a.x, b + h / 2, a.z] }); if (g < 0) Q.push({ g: box(13, 5, 14), color: '#7d778c', turn, at: [a.x, 1, a.z] }) } if ((s / 32) % 3 < 1) { const c = rel(s + 16, -6.5); Q.push({ g: box(0.7, 15, 0.7), color: '#3c3850', at: [c.x, TINGGI_REL + 7, c.z] }) } }
  toon(scene, uniforms, Q)
  const bahan = (x: Rancangan) => { const m = catBaru(uniforms, x.cat as Cat, true); if (x.gerak) gerakkan(m, x.gerak); return m }, garis = (x: Rancangan) => { const m = soloOutline(uniforms); if (x.gerak) gerakkan(m, x.gerak, true); return m }
  const benda = (g: THREE.BufferGeometry, ...ms: THREE.Material[]) => { const o = new THREE.Group(); for (const m of ms) { const q = new THREE.Mesh(g, m); q.frustumCulled = false; q.renderOrder = 2; o.add(q) } o.rotation.order = 'YXZ'; scene.add(o); return o }
  const cat = bahan(LOKO), tepi = garis(LOKO), kereta = [benda(bentukDari(LOKO).g, cat, tepi), ...Array.from({ length: GERBONG_N }, () => benda(bentukDari(GERBONG).g, cat, tepi))]; for (const k of kereta) k.scale.setScalar(BESAR)
  /** damar yang menutup gerbong, dari ekor ke depan */
  const selimut = kereta.map((_, i) => { const g = new THREE.IcosahedronGeometry(1, 2), p = g.getAttribute('position'), n = rng(i + 3); for (let k = 0; k < p.count; k++) { const b = 0.88 + 0.24 * n(); p.setXYZ(k, p.getX(k) * b, p.getY(k) * b, p.getZ(k) * b) } g.computeVertexNormals(); const m = toon(scene, uniforms, [{ g, glow: 1, color: '#ffb03a' }]); m.rotation.order = 'YXZ'; m.visible = false; return m })

  // --- feri
  const catF = bahan(FERI), tepiF = garis(FERI), feri = SANDAR.map(() => benda(bentukDari(FERI).g, catF, tepiF)), sejak = SANDAR.map(() => -1)

  // --- desa di lembah, dan damar yang menyala di atasnya
  const D: Part[] = [], dasar = heightAt(DESA.x, DESA.z); for (let k = 0; k < 34; k++) { const x = DESA.x + (r() - 0.5) * 380, z = DESA.z + (r() - 0.5) * 300, y = heightAt(x, z), t = r() * 3; D.push({ g: box(20, 10, 15), color: '#7a5c50', turn: [0, t, 0], at: [x, y + 5, z] }, { g: new THREE.ConeGeometry(17, 11, 4), color: '#3f3a56', turn: [0, t + 0.78, 0], at: [x, y + 15, z] }, { g: box(3, 3, 3), color: '#ffcf7a', glow: 2, at: [x, y + 6, z + 8] }) } const desa = toon(scene, uniforms, D)
  const nyala = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16, 0, 6.2832, 0, 1.5708), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...uniforms, uNyala: { value: 0 } }, side: THREE.DoubleSide, depthWrite: false, vertexShader: COMMON + 'out vec3 n, wp; void main(){ n = normalize(mat3(modelMatrix) * normal); wp = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }',
    fragmentShader: COMMON + FRAG + `uniform float uNyala; in vec3 n, wp; out vec4 o; void main(){ float t = abs(dot(normalize(n), normalize(uCam - wp))); if (bayer() > uNyala * (0.25 + 0.75 * t)) discard; o = vec4(t > 0.72 ? ${hot('#fff0b8')} : t > 0.4 ? ${hot('#ffc95e')} : ${hot('#f0a02c')}, 1.0); }` })); nyala.position.set(DESA.x, dasar - 10, DESA.z); nyala.scale.set(460, 300, 400); nyala.renderOrder = 3; nyala.visible = false; scene.add(nyala)

  // --- kapal musuh, sulurnya, dan pecahannya
  const geo = seed(), kulit = hullMat(uniforms, false), kapal = Array.from({ length: 14 }, () => { const m = new THREE.Mesh(geo, kulit); m.scale.setScalar(12); m.renderOrder = 6; m.rotation.order = 'YXZ'; m.visible = false; m.frustumCulled = false; scene.add(m); return m })
  const sulur = Array.from({ length: 6 }, () => { const m = toon(scene, uniforms, [{ g: new THREE.CylinderGeometry(1.5, 3.4, 1, 7, 6).translate(0, -0.5, 0), glow: 1, color: '#ffb03a' }]); m.visible = false; return m })
  let pecah: { pos: THREE.Vector3; vel: THREE.Vector3; t: number }[] = []; const beling = Array.from({ length: 20 }, (_, i) => { const m = toon(scene, uniforms, [{ g: new THREE.TetrahedronGeometry(2.4 + (i % 4)), color: i % 5 ? '#327d8f' : '#9fd0cb' }], 3); m.visible = false; return m })

  // --- petir: lingkaran terang di air, lalu garis patah dari awan
  const terang = new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(1, 0.95, 0.8, THREE.LinearSRGBColorSpace), toneMapped: false }), tanda = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...uniforms, uT: { value: 0 } }, side: THREE.DoubleSide, depthWrite: false, vertexShader: COMMON + 'out vec2 q; void main(){ q = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: COMMON + FRAG + `uniform float uT; in vec2 q; out vec4 o; void main(){ float r = length(q); if (r > 1.0) discard; float isi = step(r, uT), pinggir = step(0.9, r); if (pinggir < 0.5 && bayer() > 0.16 + 0.5 * isi * uT) discard; o = vec4(isi > 0.5 || pinggir > 0.5 ? ${hot('#fff0b8')} : ${hot('#ffc95e')}, 1.0); }` })); m.renderOrder = 5; m.visible = false; scene.add(m); return m })
  const tiang = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(SAMBAR.r, SAMBAR.r, 1, 20, 1, true), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...uniforms, uT: { value: 0 } }, side: THREE.DoubleSide, depthWrite: false, vertexShader: COMMON + 'out vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: COMMON + FRAG + `uniform float uT; in vec2 q; out vec4 o; void main(){ if (bayer() > (0.1 + 0.3 * uT) * (0.35 + 0.65 * step(0.5, fract(q.x * 10.0)))) discard; o = vec4(${hot('#ffe39a')}, 1.0); }` })); m.renderOrder = 5; m.visible = false; scene.add(m); return m })
  const kilat = Array.from({ length: 2 }, (_, i) => { const q: THREE.BufferGeometry[] = [], n = rng(i + 9); let x = 0, z = 0; const parts: Part[] = []; for (let y = AWAN; y > -10; y -= 46) { const X = y - 46 < -10 ? 0 : (n() - 0.5) * 60, Z = y - 46 < -10 ? 0 : (n() - 0.5) * 60, a = new THREE.Vector3(x, y, z), b = new THREE.Vector3(X, y - 46, Z), g = new THREE.CylinderGeometry(3.4, 3.4, a.distanceTo(b), 5).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), a.clone().sub(b).normalize())); g.translate((x + X) / 2, y - 23, (z + Z) / 2); parts.push({ g }); x = X; z = Z } void q; const m = toon(scene, uniforms, parts, 7); m.material = terang as never; m.visible = false; return m })

  let puff = 0
  return {
    kapal, kereta,
    step(a: Badai, dt: number, time: number, cam: THREE.Vector3, atas: boolean) {
      lubang.value.set(a.mata.x, a.mata.y, MATA.r + 60); deck(cam); cincin.move(putar.map(([q, d], i) => [i, a.mata.x + Math.cos(q + time * 0.05) * d, a.mata.y + Math.sin(q + time * 0.05) * d]))
      const g = Math.min(1, a.wind / a.tune.gust); rain(atas || cam.y > AWAN ? 0 : 0.12 + 0.88 * (1 - a.teduh) * (0.55 + 0.45 * g), w.set(a.dir.x, 0, a.dir.y).multiplyScalar(a.wind * 5).addScaledVector(a.f.vel, 0.6))
      port.wrap.value = a.harbor * 0.95
      feri.forEach((o, i) => { const pergi = i < a.gone; if (!pergi) sejak[i] = -1; else if (sejak[i] < 0) sejak[i] = a.checkpoint === 2 && a.phase === 'kereta' && a.t < 0.1 ? 60 : 0; else sejak[i] += dt; const t = Math.max(0, sejak[i]), maju = t * t < 200 ? t * t * 1.1 : 220 + (t - 14.1) * 31, q = SANDAR[i]; o.visible = t < 58; o.position.set(q[0], 0.6 * Math.sin(time * 0.8 + i), q[1] + Math.max(0, maju)); o.children[1].visible = o.position.distanceTo(cam) < 650; /* garis tepi hanya terlihat dari dekat */ o.rotation.set(0.02 * Math.sin(time * 0.7 + i), Math.PI, 0.03 * Math.sin(time * 0.9 + i * 2)) })
      const jalan = a.phase === 'kereta' || a.phase === 'selesai' || (a.phase === 'gagal' && a.checkpoint === 2), s0 = a.phase === 'selesai' ? a.s + a.t * KERETA.laju : a.s
      kereta.forEach((k, i) => { const off = i ? 26 * BESAR * 0.5 + 24 * BESAR + (i - 1) * 25.2 * BESAR + 14 : 0, s = s0 - off, q = rel(s); k.position.set(q.x, TINGGI_REL - 0.5, q.z); k.rotation.set(0, q.yaw, 0.012 * Math.sin(time * 5 + i)); k.visible = s0 < PANJANG - 60 && k.position.distanceTo(cam) < 3800; k.children[1].visible = k.position.distanceTo(cam) < 800; const z = selimut[i], penuh = Math.min(1, Math.max(0, a.train * (GERBONG_N + 1) - (GERBONG_N - i))); z.visible = penuh > 0.02 && k.visible; if (z.visible) { z.position.copy(k.position); z.position.y += 6; z.rotation.copy(k.rotation); z.scale.set(9 * penuh + 1, 8 * penuh + 1, (i ? 19 : 46) * (0.4 + 0.6 * penuh)) } }); void jalan
      desa.visible = true; nyala.visible = a.lembah > 0.01; (nyala.material as THREE.ShaderMaterial).uniforms.uNyala.value = a.lembah * 0.7
      let n = 0; kapal.forEach((m, i) => { const e = a.foes[i]; m.visible = !!e && !(e.state === 'jatuh' && e.t > 0.25); if (!e) return; m.position.copy(e.pos); m.rotation.set(0, e.yaw, e.bank)
        if (e.tugas === 'bungkus' && e.state === 'kerja' && n < sulur.length) { const u = sulur[n++], bawah = a.phase === 'kereta' ? TINGGI_REL + 8 : 14; u.visible = true; u.position.copy(e.pos); u.position.y -= 4; const L = (e.pos.y - 4 - bawah) * Math.min(1, e.t / 3); u.scale.set(1, Math.max(1, L), 1); u.rotation.set(0.06 * Math.sin(time * 1.3 + i), 0, 0.06 * Math.cos(time * 1.1 + i)) } }); for (; n < sulur.length; n++) sulur[n].visible = false
      if ((puff -= dt) < 0) { puff = 0.06; for (const e of a.foes) if (e.tugas === 'bungkus' && e.state === 'kerja' && Math.random() < 0.35) fx.flare(e.pos) }
      tanda.forEach((m, i) => { const p = a.petir[i], on = !!p && p.t < SAMBAR.tanda; m.visible = tiang[i].visible = on; if (on) { const k = p.t / SAMBAR.tanda, y = Math.max(0, heightAt(p.x, p.z)) + 2; m.position.set(p.x, y, p.z); m.scale.setScalar(SAMBAR.r); (m.material as THREE.ShaderMaterial).uniforms.uT.value = k; tiang[i].position.set(p.x, y + AWAN / 2, p.z); tiang[i].scale.set(1, AWAN, 1); (tiang[i].material as THREE.ShaderMaterial).uniforms.uT.value = k } })
      kilat.forEach((m, i) => { const p = a.petir.filter(p => p.t >= SAMBAR.tanda && p.t < SAMBAR.tanda + 0.34)[i]; m.visible = !!p && (p.t - SAMBAR.tanda < 0.16 || p.t - SAMBAR.tanda > 0.22); if (p) m.position.set(p.x, 0, p.z) })
      pecah = pecah.filter(s => s.t < 6); beling.forEach((m, i) => { const s = pecah[i]; m.visible = !!s; if (!s) return; s.t += dt; s.vel.y -= 38 * dt; s.pos.addScaledVector(s.vel, dt); if (s.pos.y < 1) s.t = 9; else m.rotation.set(time * 3 + i, time * 2, i); m.position.copy(s.pos) }); void v
    },
    shatter(e: Foe) { for (let i = 0; i < 9; i++) pecah.push({ pos: e.pos.clone(), vel: e.vel.clone().multiplyScalar(0.5).add(new THREE.Vector3((Math.random() - 0.5) * 70, Math.random() * 40, (Math.random() - 0.5) * 70)), t: 0 }); if (pecah.length > 20) pecah.splice(0, pecah.length - 20) },
  }
}
