// Benda khas 3.4: kota Kano yang dilapisi damar, api yang merambat dari tiap bom, asap, gelombang pasir, bom, dan kapal penjaga.
import * as THREE from 'three'
import type { Fx } from '../../fx'
import { COMMON, FRAG, HOT_AMBER, c, hot, isStorm, type Uniforms } from '../../glsl'
import { soloOutline } from '../../jet'
import { bentukDari, catBaru, type Cat } from '../../pesawat/fase3/alat'
import { BOM_JAUH } from '../../pesawat/fase3/besar'
import { HAZE, heightAt, rng } from '../../world'
import { makePuffs, type Puff } from '../clouds'
import { hullMat, seed } from '../m21/view'
import { box, toon } from '../toon'
import { LUAS, MENUNGGU, SEKTOR, SIMPUL, TANAH, simpul } from './kano'
import type { Foe, Ladang } from './ladang'

/** damar yang menutupi satu ladang. bakar(p): 0 = utuh, 0..1 = tepi api, 1 = arang. damar(p): 0..1 tebal lapisannya, dengan tepi berlekuk */
const LADANG = /* glsl */ `uniform vec3 uTitik[5]; uniform vec4 uPusat;
  float bakar(vec2 p){ float k = 0.0; float n = (texture(uBrush, p / 95.0).g - 0.5) * 46.0 + (texture(uBrush, p / 31.0).b - 0.5) * 18.0; for (int i = 0; i < 5; i++) if (uTitik[i].z > 0.0) k = max(k, clamp((uTitik[i].z * (100.0 + 95.0 * uPusat.w) - distance(p, uTitik[i].xy) + n) / 16.0, 0.0, 1.0)); return k; }
  float damar(vec2 p){ vec2 d = p - uPusat.xy; float a = uPusat.z; d = vec2(d.x * cos(a) - d.y * sin(a), d.x * sin(a) + d.y * cos(a)) / vec2(${(LUAS.z / 2).toFixed(1)}, ${(LUAS.x / 2).toFixed(1)}); return 1.0 - length(d) + (texture(uBrush, p / 240.0).g - 0.5) * 0.7; }`
const KABUT = `o = vec4(haze(${isStorm() ? 'col' : 'col'}, wp, ${HAZE}.0), 1.0);`

export function makeKano(scene: THREE.Scene, uniforms: Uniforms, fx: Fx) {
  const r = rng(77), isi = SEKTOR.map(s => ({ uTitik: { value: SIMPUL.map((_, i) => { const p = simpul(s, i); return new THREE.Vector3(p.x, p.z, 0) }) }, uPusat: { value: new THREE.Vector4(s.x, s.z, s.arah, 0) } }))
  const gelap = isStorm() ? 'col = mix(gloom(col), col, 0.55);' : ''
  SEKTOR.forEach((s, k) => {
    const u = { ...uniforms, ...isi[k] }
    // lapisan damar di tanah: seperti madu yang dituang, dengan urat sarang lebah
    const lantai = new THREE.Mesh(new THREE.PlaneGeometry(760, 760).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: u, vertexShader: COMMON + 'out vec3 wp; void main(){ wp = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }',
      fragmentShader: COMMON + FRAG + HOT_AMBER + LADANG + /* glsl */ `in vec3 wp; out vec4 o; void main(){ float d = damar(wp.xz), b = bakar(wp.xz); if (d < 0.0 && b <= 0.0) discard; if (d < -0.12) discard;
        vec2 h = wp.xz / 26.0; h.x += 0.5 * mod(floor(h.y), 2.0); vec2 f = abs(fract(h) - 0.5); float urat = step(0.43, max(f.x, f.y)); vec4 t = texture(uBrush, wp.xz / 150.0), q = texture(uBrush, wp.zx / 46.0);
        vec3 col = amber(0.55 + d * 1.5 + (t.g - 0.5) * 1.7 + (q.b - 0.5) * 1.1 - urat * 0.5); if (d < 0.05) col = ${hot('#ffe9a8')};
        if (b > 0.0) { vec3 arang = ramp(${c('#1d1a2b')}, ${c('#332c40')}, ${c('#4f4453')}, ${c('#6f6068')}, 0.9 + (t.r - 0.5) * 2.2 + (q.g - 0.5) * 1.6); float retak = abs(q.g - 0.5); if (retak < 0.012) arang = ${c('#12101c')}; col = b < 0.35 ? ${hot('#fff0b8')} : b < 0.75 ? ${hot('#ff9a3c')} : b < 0.98 ? ${hot('#d8481f')} : arang; }
        ${KABUT} }` })); lantai.position.set(s.x, TANAH + 1.2, s.z); lantai.renderOrder = 1; scene.add(lantai)
    // rumah tanah: kotak dengan atap datar dan tembok halaman. Yang di dalam ladang berlapis damar
    const pos: number[] = [], nor: number[] = [], jenis: number[] = [], kotak = (x: number, y: number, z: number, w: number, h: number, l: number, a: number, j: number) => { const g = new THREE.BoxGeometry(w, h, l).rotateY(a).translate(x, y + h / 2, z).toNonIndexed(), P = g.getAttribute('position'), n = g.getAttribute('normal'); for (let i = 0; i < P.count; i++) { pos.push(P.getX(i), P.getY(i), P.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); jenis.push(j) } }
    const co = Math.cos(s.arah), si = Math.sin(s.arah), di = (a: number, b: number): [number, number] => [s.x - si * a + co * b, s.z - co * a - si * b]
    for (let a = -15; a <= 15; a++) for (let b = -14; b <= 14; b++) { const tepi = Math.hypot(a / 7.6, b / 6.6), luar = tepi > 1; if (luar && r() < 0.18 + (tepi - 1) * 0.85) continue; const jalan = Math.abs(b) === 2 || a === 3 || a === -4; if (jalan || r() < 0.16) continue; const A = a * 46 + (r() - 0.5) * 12, B = b * 44 + (r() - 0.5) * 12; const [x, z] = di(A, B), w = 20 + r() * 13, l = 18 + r() * 14, h = 8 + r() * 9, y = (luar ? heightAt(x, z) : TANAH) - 1; kotak(x, y, z, w, h, l, s.arah, 0); if (!luar && r() < 0.6) kotak(x + (r() - 0.5) * 8, y + h, z + (r() - 0.5) * 8, w * 0.5, 5 + r() * 4, l * 0.5, s.arah, 0); if (!luar && r() < 0.35) { const [q, e] = di(A + w * 0.7, B); kotak(q, y, e, 2, 5, l * 1.3, s.arah, 0) } }
    // menara tanah di tengah ladang, dan orang-orang yang diam di jalan
    { const [x, z] = di(-42, 6); kotak(x, TANAH, z, 26, 20, 26, s.arah, 0); kotak(x, TANAH + 20, z, 16, 22, 16, s.arah, 0); kotak(x, TANAH + 42, z, 10, 7, 10, s.arah, 0) }
    for (let i = 0; i < 70; i++) { const t = r() < 0.5, [x, z] = t ? di((r() - 0.5) * 560, (r() < 0.5 ? -2 : 2) * 44 + (r() - 0.5) * 18) : di((r() < 0.5 ? 3 : -4) * 46 + (r() - 0.5) * 18, (r() - 0.5) * 430); kotak(x, TANAH, z, 1.8, 4.2, 1.8, r() * 3, 1) }
    if (s.n === 4) { // pasar dan pohon mangga di halaman: hanya ada di sektor empat, dan tidak pernah disebut
      for (let i = 0; i < 46; i++) { const [x, z] = di(-150 + (i % 8) * 19 + r() * 5, -96 + Math.floor(i / 8) * 17); kotak(x, TANAH, z, 11, 5, 9, s.arah, 2 + (i % 3)) } const [x, z] = di(96, 86); for (let i = 0; i < 11; i++) { const a = i * 2.4, d = 3 + (i % 4) * 4.4; kotak(x + Math.cos(a) * d, TANAH + 13 + (i % 3) * 4, z + Math.sin(a) * d, 13, 9, 13, a, 5) } kotak(x, TANAH, z, 4, 16, 4, 0, 1) }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('aJenis', new THREE.Float32BufferAttribute(jenis, 1))
    const kota = new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: u, vertexShader: COMMON + 'in float aJenis; out vec3 n, wp; flat out float j; void main(){ j = aJenis; n = normal; wp = position; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }',
      fragmentShader: COMMON + FRAG + HOT_AMBER + LADANG + /* glsl */ `in vec3 n, wp; flat in float j; out vec4 o; void main(){ float d = damar(wp.xz), b = bakar(wp.xz), l = dot(n, L) * 1.6 + 1.15 + n.y * 0.5 + (texture(uBrush, (wp.xz + wp.y) / 34.0).r - 0.5) * 0.9; vec3 k = j < 0.5 ? ${c('#b07a52')} : j < 1.5 ? ${c('#3a2c3e')} : j < 2.5 ? ${c('#c8503a')} : j < 3.5 ? ${c('#e9c46a')} : j < 4.5 ? ${c('#3f7f93')} : ${c('#a83a30')}, col = ramp(k * 0.42, k * 0.7, k, mix(k, vec3(1.0, 0.92, 0.78), 0.45), l); ${gelap}
        float lapis = texture(uBrush, vec2(wp.x + wp.z, wp.y * 1.6) / 40.0).g; if (j < 0.5 || j > 1.5 ? d + lapis * 0.5 > 0.32 : false) col = amber(l * 0.8 + 0.5 + (lapis - 0.5));
        if (b > 0.0) col = b < 0.35 ? ${hot('#fff0b8')} : b < 0.98 ? ${hot('#e8602a')} : ramp(${c('#15121f')}, ${c('#2a2436')}, ${c('#443a48')}, ${c('#63565e')}, l); ${KABUT} }` })); kota.frustumCulled = true; g.computeBoundingSphere(); kota.renderOrder = 2; scene.add(kota)
  })
  // tembok kota lama yang terputus-putus
  { const P = []; for (let i = 0; i < 90; i++) { const a = (i / 90) * 6.283, x = 5900 + Math.cos(a) * 2350, z = 5950 + Math.sin(a) * 2650; if (i % 11 < 3 || SEKTOR.some(s => Math.hypot(s.x - x, s.z - z) < 640)) continue; P.push({ g: box(150, 16, 12), color: '#8f6247', turn: [0, -a + Math.PI / 2, 0] as [number, number, number], at: [x, heightAt(x, z) + 5, z] as [number, number, number] }) } toon(scene, uniforms, P) }

  // --- asap di atas ladang yang terbakar, dan gelombang pasir
  const asap = makePuffs(scene, uniforms, 84), pasirPuffs = makePuffs(scene, uniforms, 60, true), awan: Puff[] = Array.from({ length: 60 }, (_, i) => ({ x: SEKTOR[3].x + (r() - 0.5) * 900, y: TANAH + 20 + r() * 130, z: SEKTOR[3].z + (r() - 0.5) * 900, s: 90 + r() * 90 + (i % 3) * 10 })); pasirPuffs(awan)
  let berasap = ''
  // --- bom, bidikan, dan kapal
  const catBom = catBaru(uniforms, BOM_JAUH.cat as Cat), tepiBom = soloOutline(uniforms), bom = Array.from({ length: 12 }, () => { const g = new THREE.Group(); for (const m of [catBom, tepiBom]) { const q = new THREE.Mesh(bentukDari(BOM_JAUH).g, m); q.frustumCulled = false; q.renderOrder = 3; g.add(q) } g.scale.setScalar(2.6); g.visible = false; scene.add(g); return g })
  const datar = (warna: string, isiFrag: string) => { const u = { ...uniforms, uK: { value: 0 } }, m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: u, depthTest: false, depthWrite: false, transparent: true, vertexShader: COMMON + 'out vec2 q; void main(){ q = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: COMMON + FRAG + `uniform float uK; in vec2 q; out vec4 o; void main(){ float r = length(q), a = atan(q.y, q.x); ${isiFrag} o = vec4(${hot(warna)}, 1.0); }` })); m.renderOrder = 9; m.visible = false; scene.add(m); return { m, u } }
  const sasaran = SIMPUL.map(() => datar('#fff6e6', 'if (r > 1.0 || r < 0.88 || abs(fract(a / 1.5708) - 0.5) < 0.24) discard;')), bidik = datar('#ff4326', 'bool garis = (abs(q.x) < 0.035 || abs(q.y) < 0.035) && r > 0.2 && r < 1.0; if (!(garis || (r > 0.9 && r < 1.0))) discard;'), hijau = datar('#5dffa0', 'bool garis = (abs(q.x) < 0.05 || abs(q.y) < 0.05) && r > 0.2 && r < 1.0; if (!(garis || (r > 0.86 && r < 1.0) || (r < 0.86 && bayer() < 0.18))) discard;')
  const geo = seed(), kulit = hullMat(uniforms, false), kapal = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(geo, kulit); m.scale.setScalar(12); m.renderOrder = 6; m.rotation.order = 'YXZ'; m.visible = false; m.frustumCulled = false; scene.add(m); return m })
  // yang menunggu sejak awal: diam dan menghadap pemain, lalu masuk ke pasir saat serangan pertama datang
  const tunggu = MENUNGGU.map(() => { const m = new THREE.Mesh(geo, kulit); m.scale.setScalar(16); m.rotation.order = 'YXZ'; m.visible = false; scene.add(m); return m }); let bubar = 0
  let api = 0, pasir = 0, pecah: { pos: THREE.Vector3; vel: THREE.Vector3; t: number }[] = []; const beling = Array.from({ length: 16 }, (_, i) => { const m = toon(scene, uniforms, [{ g: new THREE.TetrahedronGeometry(2.4 + (i % 4)), color: i % 5 ? '#327d8f' : '#9fd0cb' }], 3); m.visible = false; return m })
  return {
    step(a: Ladang, dt: number, time: number, cam: THREE.Vector3) {
      a.ladang.forEach((l, k) => l.bakar.forEach((x, i) => { isi[k].uTitik.value[i].z = x })); a.ladang.forEach((l, k) => { const v = isi[k].uPusat.value; v.w = l.bakar.every(x => x >= 1) ? Math.min(1, v.w + dt / 7) : l.bakar.every(x => x === 0) ? 0 : v.w }) // kalau semua simpulnya habis, sisanya ikut terbakar
      // api kecil di tepi yang sedang merambat, lalu asap yang naik pelan
      if ((api -= dt) < 0) { api = 0.07; for (const l of a.ladang) l.bakar.forEach((x, i) => { if (x > 0 && x < 1 && Math.random() < 0.5) { const p = simpul(l.s, i), q = Math.random() * 6.283, d = x * 95; fx.burning(new THREE.Vector3(p.x + Math.cos(q) * d, TANAH + 6, p.z + Math.sin(q) * d)) } }) }
      const kunci = a.ladang.map(l => l.bakar.map(x => (x > 0.5 ? 1 : 0)).join('')).join(); if (kunci !== berasap) { berasap = kunci; const list: Puff[] = [], n = rng(5); for (const l of a.ladang) l.bakar.forEach((x, i) => { if (x > 0.5) { const p = simpul(l.s, i); for (let j = 0; j < 3; j++) list.push({ x: p.x + (n() - 0.5) * 110, y: TANAH + 10, z: p.z + (n() - 0.5) * 110, s: 34 + n() * 30, ember: j ? 0 : 0.35, rise: 13 + n() * 9, span: 150 }) } }); asap(list) }
      // pasir yang tertiup melintas di dekat kamera
      const kuat = Math.hypot(a.angin.x, a.angin.y); if ((pasir -= dt) < 0) { pasir = 0.045; for (let k = 0; k < 1 + a.debu * 5; k++) { const q = Math.random() * 6.283, d = 30 + Math.random() * 190; fx.dust(cam.x + Math.cos(q) * d - a.angin.x * 2, Math.max(TANAH + 6, cam.y - 20 - Math.random() * 170), cam.z + Math.sin(q) * d - a.angin.y * 2, a.angin.x * 4 + 20, a.angin.y * 4 + 8, 1.6 + a.debu * 1.8) } } void kuat
      bom.forEach((g, i) => { const b = a.bom[i]; g.visible = !!b; if (b) { g.position.copy(b.pos); g.rotation.set(Math.max(-1.45, -b.t * 0.62), Math.atan2(-b.vel.x, -b.vel.z), 0, 'YXZ') } })
      const di = a.phase === 'sektor' && a.atas > 0.4, l = a.sektor; let siap = false; sasaran.forEach(({ m }, i) => { const p = simpul(l.s, i); m.visible = di && l.bakar[i] <= 0; m.position.set(p.x, TANAH + 3, p.z); m.scale.setScalar(a.tune.ledak); m.rotation.y = time * 0.2; if (m.visible && Math.hypot(p.x - a.bidik.x, p.z - a.bidik.z) < a.tune.ledak * 0.8) siap = true })
      for (const [o, on] of [[bidik, di && !(siap && a.tune.tahu > 0.9)], [hijau, di && siap && a.tune.tahu > 0.9]] as const) { o.m.visible = on; o.m.position.copy(a.bidik); o.m.position.y += 3; o.m.scale.setScalar(30); o.m.rotation.y = a.f.yaw }
      kapal.forEach((m, i) => { const e = a.foes[i]; m.visible = !!e && !(e.state === 'jatuh' && e.t > 0.25); if (e) { m.position.copy(e.pos); m.rotation.set(0, e.yaw, e.bank) } })
      bubar = a.langkah < 2 ? 0 : a.time < 1 ? 99 : bubar + dt; tunggu.forEach((m, i) => { const s = MENUNGGU[i], k = Math.max(0, bubar - i * 0.35), jauh = 60 * k * k, yaw = Math.atan2(m.position.x - a.f.pos.x, m.position.z - a.f.pos.z); m.visible = k < 6; if (!m.visible) return; if (!k) m.rotation.y = yaw; m.position.set(s.x - Math.sin(m.rotation.y) * -jauh, s.y + Math.sin(time * 0.5 + i * 1.9) * 5 + jauh * 0.25, s.z - Math.cos(m.rotation.y) * -jauh); m.rotation.x = Math.min(0.35, k * 0.2) })
      pecah = pecah.filter(s => s.t < 5); beling.forEach((m, i) => { const s = pecah[i]; m.visible = !!s; if (!s) return; s.t += dt; s.vel.y -= 38 * dt; s.pos.addScaledVector(s.vel, dt); if (s.pos.y < TANAH) s.t = 9; m.rotation.set(time * 3 + i, time * 2, i); m.position.copy(s.pos) })
      return siap
    },
    shatter(e: Foe) { for (let i = 0; i < 8; i++) pecah.push({ pos: e.pos.clone(), vel: e.vel.clone().multiplyScalar(0.5).add(new THREE.Vector3((Math.random() - 0.5) * 70, Math.random() * 40, (Math.random() - 0.5) * 70)), t: 0 }) },
  }
}
