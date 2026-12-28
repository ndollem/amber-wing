// Close-up pesawat dari model game: kamera rendah dan dekat, lalu pesawatnya terlihat utuh. Adegan tersendiri di atas lautan awan, diputar lewat playCutscene seperti adegan lain.
// '3.1-jet' = empat jet skuadron sesudah pilotnya dikenalkan. Diputar sesudah pembuka 3.1 (AFTER di missions.ts). '3.3-alap' = Alap Mk II, sesudah pembuka 3.3.
import * as THREE from 'three'
import { COMMON, FRAG, c, hot, type Uniforms } from '../glsl'
import { currentLang, onLang } from '../i18n'
import { RES, makeJet } from '../jet'
import { tertahan } from '../layar'
import { panggung, senja } from '../pesawat/panggung'
import { ALAP2, ALAP2_PARKIR, gerakAlap2, titikSayap } from '../pesawat/fase3/alap2'
import type { Rancangan } from '../pesawat/fase3/alat'
import { SKUADRON } from '../pesawat/fase3/skuadron'
import { makeSky } from '../sky'
import { beep, flyby, hush } from '../sound'
import { makeDeck } from './clouds'
import { box, toon, type Part } from './toon'
import { ADEGAN, type CutsceneHost } from './cutscene'
import { melt, tahan } from './manga-gerak'
import { deru, type Mesin, type Telinga } from './mesin'
import { WHO } from './radio'

type P3 = [number, number, number]
/** detik, letak kamera, dan titik yang dipandang; keduanya dari pusat jet, hidung ke -z. Kalau `keliling`, letak kameranya [derajat dari hidung ke arah sayap kanan, jarak, tinggi] */
type Kunci = [t: number, kamera: P3, pandang: P3]
interface Bidikan { r: Rancangan; nama: [id: string, en: string]; warna: string; lama: number; kamera: Kunci[]; /** suara mesinnya */ mesin?: Mesin; /** kamera mengelilingi jet, dan sayapnya meninggalkan asap */ keliling?: boolean; /** detik namanya muncul */ tulis: number; /** kemiringan jet awal dan akhir */ miring?: [number, number]; gerak?: (t: number) => { sayap: number; nyala: number; lipat: number; roda: number }; /** derunya lebih pelan (0..1) */ pelan?: number; /** detik pelatnya mulai menyala, dengan dentingnya */ denting?: number; /** parkir di geladak, bukan terbang di atas awan */ geladak?: boolean }
const BIDIKAN: Record<string, Bidikan[]> = {
  // tiap jet: bagian khasnya dari dekat, lalu kamera mengelilinginya satu putaran. Lewat belakang selalu dari atas, supaya asap sayapnya tidak menutupi badan
  '3.1-jet': [
    // hidung berkerucut
    { r: SKUADRON.zainab, mesin: 'zainab', nama: ['Kapten Zainab Bello', 'Captain Zainab Bello'], warna: WHO.ZAINAB.color, lama: 6.8, tulis: 0.9, miring: [0, -0.2], keliling: true, kamera: [[0, [10, 14.6, -1.5], [0, 0, -7.5]], [1.1, [26, 15.4, -1.9], [0, 0.1, -6]], [2.4, [98, 20, 1.4], [0, 0.4, 3]], [3.8, [182, 20, 7.5], [0, 0.2, 1]], [5.2, [270, 20, 4.5], [0, 0.3, 3]], [6.8, [398, 21, 5], [0, 0.2, 2.5]]] },
    // senapan enam laras dan tanduk krem; berputar ke arah sebaliknya
    { r: SKUADRON.cole, mesin: 'cole', nama: ['Letnan Cole Whitaker', 'Lieutenant Cole Whitaker'], warna: WHO.COLE.color, lama: 6.8, tulis: 0.9, miring: [0, 0.2], keliling: true, kamera: [[0, [-10, 12.7, -1.9], [0, -0.2, -6]], [1.1, [-26, 14, -1.9], [0, 0.2, -4.6]], [2.4, [-98, 20, 1.6], [0, 0.6, 3]], [3.8, [-182, 20, 7.5], [0, 0.4, 1]], [5.2, [-270, 20.5, 4.5], [0, 0.5, 3]], [6.8, [-398, 21.5, 5.2], [0, 0.4, 2.5]]] },
    // ujung sayap seperti jari bulu
    { r: SKUADRON.mateo, mesin: 'mateo', nama: ['Letnan Mateo Quispe', 'Lieutenant Mateo Quispe'], warna: WHO.MATEO.color, lama: 6.8, tulis: 0.9, miring: [0.12, -0.16], keliling: true, kamera: [[0, [66, 14.6, 0.6], [8, 2, 0.4]], [1.1, [58, 15.2, -0.4], [5.5, 1.5, 0]], [2.3, [6, 18.5, -1.8], [0, 0.6, 0]], [3.7, [-86, 20.5, 2.6], [0, 0.6, 3]], [5.1, [-180, 19.5, 7.8], [0, 0.5, 0.5]], [6.8, [-322, 21.5, 5.4], [0, 0.6, 2.5]]] },
    // dua mesin terpisah, lalu sayap yang menyapu ke depan
    { r: SKUADRON.hana, mesin: 'hana', nama: ['Letnan Hana Kurose', 'Lieutenant Hana Kurose'], warna: WHO.HANA.color, lama: 6.8, tulis: 0.9, miring: [0, 0.16], keliling: true, kamera: [[0, [168, 14.4, 2.2], [0, 0.4, 5.5]], [1.1, [180, 16, 4.2], [0, 0.4, 3.5]], [2.4, [252, 21, 5.6], [0, 0.3, 0.5]], [3.8, [342, 21, -1.6], [0, 0.4, -2.5]], [5.2, [432, 21.5, 5.6], [0, 0.2, 0.5]], [6.8, [524, 18.5, 6.6], [0, 0.3, -0.3]]] },
  ],
  '3.3-alap': [
    // sebentar di geladak: sayap luarnya terbuka
    { r: ALAP2_PARKIR, mesin: 'alap', pelan: 0.5, nama: ['Bayu, Alap Mk II', 'Bayu, Alap Mk II'], warna: WHO.BAYU.color, lama: 3.4, tulis: 99, geladak: true, gerak: t => ({ sayap: 0, lipat: 1 - naik(0.5, 2.5, t), nyala: 0, roda: 1 }), kamera: [[0, [5, -1.5, -17], [0.4, 0.2, -5]], [1.7, [7.5, 0.6, -16.5], [0.3, 1, -1.5]], [3.4, [10.5, 3.4, -15.5], [0, 1.2, 0]]] },
    // lalu di udara: sayapnya naik, pelatnya menyala, dan kamera mengelilinginya satu putaran
    { r: ALAP2, mesin: 'alap', nama: ['Bayu, Alap Mk II', 'Bayu, Alap Mk II'], warna: WHO.BAYU.color, lama: 7.2, tulis: 0.6, miring: [0.05, -0.18], keliling: true, denting: 2.5, gerak: t => ({ sayap: 1 - naik(0.5, 2.6, t), lipat: 0, nyala: naik(2.5, 3.4, t), roda: 0 }), kamera: [[0, [12, 15.5, -1.6], [0, 0, -7]], [1.2, [30, 17, -1.8], [0, 0.2, -4.5]], [2.4, [88, 21, 3], [0, 0.6, 1]], [3.2, [132, 22, 12.5], [0, 0.4, 0.6]], [4.1, [184, 22, 13], [0, 0.4, 0.6]], [5, [234, 22, 12.5], [0, 0.4, 0.6]], [5.9, [290, 21.5, 5], [0, 0.4, 0.5]], [7.2, [398, 22, 5.4], [0, 0.4, 1.5]]] },
  ],
}
function naik(a: number, b: number, t: number) { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k) }
const lama = (id: string) => BIDIKAN[id].reduce((n, b) => n + b.lama, 0)

/** letak di jalur kamera: gerak halus di antara kunci, tanpa menyentak di setiap kunci */
function jalur(k: Kunci[], t: number, i: 1 | 2, to: THREE.Vector3) {
  let n = 0; while (n < k.length - 2 && t > k[n + 1][0]) n++
  const a = k[n], b = k[n + 1], h = b[0] - a[0], u = Math.min(1, Math.max(0, (t - a[0]) / h)), laju = (m: number, x: number) => (m <= 0 || m >= k.length - 1 ? 0 : (k[m + 1][i][x] - k[m - 1][i][x]) / (k[m + 1][0] - k[m - 1][0]))
  const q = [0, 1, 2].map(x => { const p0 = a[i][x], p1 = b[i][x], m0 = laju(n, x) * h, m1 = laju(n + 1, x) * h; return (2 * u ** 3 - 3 * u * u + 1) * p0 + (u ** 3 - 2 * u * u + u) * m0 + (3 * u * u - 2 * u ** 3) * p1 + (u ** 3 - u * u) * m1 }); return to.set(q[0], q[1], q[2])
}

/** asap panjang dari kedua ujung sayap: dua tabung yang melebar ke belakang, permukaannya digumpalkan coretan kuas. Gumpalannya diam di udara dan jetnya yang meninggalkannya */
const CINCIN = 110, SISI = 9, PANJANG = 340, LAJU = 95
function asap(scene: THREE.Scene, u: Uniforms) {
  const n = 2 * CINCIN * SISI, tengah = new Float32Array(n * 3), arah = new Float32Array(n * 3), jauh = new Float32Array(n), idx: number[] = [], d = (k: number) => PANJANG * (k / (CINCIN - 1)) ** 1.6
  for (let s = 0; s < 2; s++) for (let k = 0; k < CINCIN; k++) for (let a = 0; a < SISI; a++) { const v = (s * CINCIN + k) * SISI + a, q = (a / SISI) * Math.PI * 2; arah.set([Math.cos(q), Math.sin(q), 0], v * 3); jauh[v] = d(k); if (k < CINCIN - 1) { const w = (s * CINCIN + k) * SISI + ((a + 1) % SISI); idx.push(v, w, v + SISI, w, w + SISI, v + SISI) } }
  const g = new THREE.BufferGeometry(), at = new THREE.BufferAttribute(tengah, 3).setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', at); g.setAttribute('arah', new THREE.BufferAttribute(arah, 3)); g.setAttribute('jauh', new THREE.BufferAttribute(jauh, 1)); g.setIndex(idx)
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: u, side: THREE.DoubleSide,
    vertexShader: COMMON + /* glsl */ `in vec3 arah; in float jauh; out vec3 n, wp; out float d;
    void main(){ d = jauh; n = arah; float z = position.z + position.x * 7.0; vec2 k = vec2(arah.x * 0.11 + z / 38.0, arah.y * 0.11 + z / 97.0); float gumpal = textureLod(uBrush, k, 1.0).g + textureLod(uBrush, k * 2.7 + 0.3, 1.0).b - 1.0;
      float r = 0.13 + 2.7 * (1.0 - exp(-d / 60.0)); vec3 p = position + arah * r * (1.0 + gumpal * 1.9 * smoothstep(1.0, 16.0, d)); p.xy += vec2(textureLod(uBrush, vec2(z / 420.0, 0.2), 2.0).g - 0.5, textureLod(uBrush, vec2(z / 420.0, 0.7), 2.0).g - 0.5) * 7.0 * smoothstep(10.0, 220.0, d);
      wp = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
    fragmentShader: COMMON + FRAG + /* glsl */ `in vec3 n, wp; in float d; out vec4 o;
    void main(){ vec3 v = uCam - wp; float dekat = length(v), b = texture(uBrush, vec2(wp.z / 34.0, atan(n.y, n.x) * 0.32)).g, tepi = abs(dot(normalize(n), normalize(vec3(v.xy, 0.0001))));
      if (bayer() > smoothstep(4.0, 11.0, dekat)) discard; // kamera sedang lewat di dekatnya
      if (tepi < (0.5 - b) * 0.9 || bayer() > (1.25 - d / ${PANJANG}.0 * 1.3) + (b - 0.5) * 1.2) discard;
      o = vec4(ramp(${hot('#a792bd')}, ${hot('#d9c0d0')}, ${hot('#ffe6cf')}, ${hot('#fffaf0')}, 1.75 + n.y * 1.2 + n.x * 0.3 + (b - 0.5) * 3.2), 1.0); }` })); m.frustumCulled = false; m.visible = false; scene.add(m)
  return { m, /** ujung = ujung sayap kanan; guling(t) = kemiringan jet pada detik itu, jadi asap lama tetap di tempat sayapnya waktu itu */ ikuti(pusat: THREE.Vector3, ujung: P3, guling: (lalu: number) => number) {
    for (let k = 0; k < CINCIN; k++) { const jarak = d(k), q = guling(jarak / LAJU), co = Math.cos(q), si = Math.sin(q); for (let s = 0; s < 2; s++) { const x = ujung[0] * (s ? 1 : -1), y = ujung[1], X = pusat.x + x * co - y * si, Y = pusat.y + x * si + y * co, Z = pusat.z + ujung[2] + 0.2 + jarak; for (let a = 0; a < SISI; a++) { const o = ((s * CINCIN + k) * SISI + a) * 3; tengah[o] = X; tengah[o + 1] = Y; tengah[o + 2] = Z } } } at.needsUpdate = true } }
}

/** letak kamera terhadap mesin pada detik t, untuk suaranya. keras = pudar di awal dan akhir adegan */
export function dengar(id: string, t: number): { mesin: Mesin; telinga: Telinga; keras: number } | null {
  let i = 0, u = t; while (i < BIDIKAN[id].length - 1 && u >= BIDIKAN[id][i].lama) u -= BIDIKAN[id][i++].lama; const b = BIDIKAN[id][i]; if (!b.mesin) return null
  const L = jalur(b.kamera, u, 1, new THREE.Vector3()).toArray(), [derajat, r, y] = b.keliling ? L : [(Math.atan2(L[0], -L[2]) * 180) / Math.PI, Math.hypot(L[0], L[2]), L[1]], q = (derajat * Math.PI) / 180, knalpot = b.r.mesin[0][2], x = Math.sin(q) * r, z = -Math.cos(q) * r, dx = -x, dz = knalpot - z, jauh = Math.hypot(dx, y, dz), datar = Math.hypot(x, z)
  return { mesin: b.mesin, telinga: { belakang: (z - knalpot * 0.4) / Math.hypot(x, y, z - knalpot * 0.4), dekat: Math.min(1.15, Math.max(0.75, (17 / jauh) ** 0.5)), sisi: (dx * z - dz * x) / datar / jauh }, keras: (b.pelan ?? 1) * Math.min(1, t / 0.6, Math.max(0, (lama(id) - t) / 0.7)) }
}

/** geladak polos dan laut sore di sekelilingnya. Bukan Meridian: hanya lantai, garis, dan lampu tepi */
function geladak(scene: THREE.Object3D, u: Uniforms, y: number) {
  const air = new THREE.Mesh(new THREE.PlaneGeometry(24000, 24000).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: u, vertexShader: COMMON + 'out vec3 wp; void main(){ wp = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }',
    fragmentShader: COMMON + FRAG + `in vec3 wp; out vec4 o; void main(){ float d = length(wp - uCam); vec4 a = texture(uBrush, (wp.xz + uTime * vec2(5.0, 3.0)) / vec2(900.0, 260.0)), b = texture(uBrush, wp.zx / vec2(150.0, 420.0) + uTime * 0.004); vec3 col = ramp(${c('#2c3a6c')}, ${c('#46548c')}, ${c('#7d78a8')}, ${c('#f3bd86')}, 0.6 + (a.g - 0.5) * 3.4 + (b.b - 0.5) * 2.2); o = vec4(mix(col, skyBase(normalize(vec3(wp.x - uCam.x, 30.0, wp.z - uCam.z))), bands(smoothstep(700.0, 5200.0, d), 9.0)), 1.0); }` })); air.position.set(600, y - 20, 9000); air.frustumCulled = false; scene.add(air)
  const p: Part[] = [{ g: box(56, 2, 260), color: '#5b5a76', at: [600, y - 1, 9000] }, { g: box(57, 1.2, 261), color: '#35334d', at: [600, y - 2.4, 9000] }, { g: box(0.5, 0.06, 240), color: '#f3ead8', at: [600 - 11, y + 0.03, 9000] }, { g: box(0.5, 0.06, 240), color: '#f3ead8', at: [600 + 13, y + 0.03, 9000] }]
  for (let k = -10; k <= 10; k++) { p.push({ g: box(56, 0.05, 0.12), color: '#3f3d58', at: [600, y + 0.02, 9000 + k * 12 + 5] }); for (const x of [-27, 27]) p.push({ g: box(0.7, 0.5, 0.7), color: '#ffd77a', glow: 2, at: [600 + x, y + 0.25, 9000 + k * 12] }) }
  const m = toon(scene, u, p); m.frustumCulled = false
}

async function putar({ id, root, signal, stay }: CutsceneHost): Promise<void> {
  const cv = document.createElement('canvas'), nama = document.createElement('p'), q = new URLSearchParams(location.search), diam = q.has('detik') ? Number(q.get('detik')) : -1; cv.className = 'dk-gambar'; nama.className = 'dk-nama'; root.classList.add('dk'); root.append(cv, nama)
  const gl = new THREE.WebGLRenderer({ canvas: cv, antialias: false }); let tutup = 0, akhir = () => {}; const selesai = () => { clearTimeout(tutup); document.body.classList.remove('ms-manga'); try { akhir() } catch { /* tanpa peleburan */ } gl.dispose(); gl.forceContextLoss(); dispatchEvent(new Event('resize')) } // ukuran garis tepi dipakai bersama dengan game
  signal.addEventListener('abort', selesai)
  const { U } = panggung(), scene = new THREE.Scene(), eye = new THREE.PerspectiveCamera(40, 2, 0.5, 14000), LAUT = 420, diGeladak = !!BIDIKAN[id][0].geladak, lantai = new THREE.Group(), langit = new THREE.Group(); scene.add(lantai, langit); const awan = senja(() => { makeSky(scene, U); if (BIDIKAN[id].some(b => b.geladak)) geladak(lantai, U, LAUT - 3.25); return BIDIKAN[id].some(b => !b.geladak) ? makeDeck(langit as never, U, LAUT - 260) : () => {} })
  const jets = senja(() => BIDIKAN[id].map(b => { const j = makeJet(scene, U, b.r); j.group.scale.setScalar(1); j.reticle.visible = j.trail.visible = false; j.u.uInti.value = 0.42; j.u.uBurn.value = 0.35; for (const m of j.group.children) if (m.renderOrder === 3 || (b.geladak && (m as THREE.Mesh).geometry?.type === 'LatheGeometry')) m.visible = false; j.group.visible = false; return { j, g: b.r.gerak ? gerakAlap2(j.group) : null } }))
  const jejak = BIDIKAN[id].some(b => b.keliling) ? asap(scene, U) : null
  const ukur = () => { const w = Math.min(760, Math.max(480, Math.round((innerWidth * (devicePixelRatio || 1)) / Math.max(1, Math.round((innerWidth * (devicePixelRatio || 1)) / 640))))), h = Math.round((w * innerHeight) / innerWidth); gl.setPixelRatio(1); gl.setSize(w, h, false); RES.set(w, h); eye.aspect = w / h; eye.updateProjectionMatrix() }; ukur(); addEventListener('resize', ukur, { signal })
  let at = -1; const tulis = () => { if (BIDIKAN[id][at]) nama.textContent = BIDIKAN[id][at].nama[currentLang() === 'id' ? 0 : 1] }; onLang(tulis, signal)
  const kam = new THREE.Vector3(), arah = new THREE.Vector3(), pusat = new THREE.Vector3(), total = lama(id); let jalan = false
  function gambar(t: number) {
    let i = 0, u = t; while (i < BIDIKAN[id].length - 1 && u >= BIDIKAN[id][i].lama) u -= BIDIKAN[id][i++].lama; const b = BIDIKAN[id][i]
    if (i !== at) { if (at >= 0 && jalan) flyby(); at = i; nama.style.setProperty('--who', b.warna); tulis(); jets.forEach((k, n) => { k.j.group.visible = n === i }); lantai.visible = !!b.geladak; langit.visible = !b.geladak }
    const { j, g } = jets[i], m = b.miring ?? [0, 0], guling = (lalu: number) => m[0] + (m[1] - m[0]) * naik(0.9, b.lama * 0.75, u - lalu) + 0.012 * Math.sin((t - lalu) * 1.3); if (b.geladak) pusat.set(600, LAUT, 9000); else pusat.set(600, LAUT + Math.sin(t * 0.9) * 0.25, 9000 - t * LAJU); j.group.position.copy(pusat); j.group.rotation.set(0, 0, 0); if (!b.geladak) j.group.rotation.set(0.015 * Math.sin(t * 0.7), 0, guling(0)); U.uTime.value = 40 + t; let ujung = b.r.ujung as P3
    if (g && b.gerak) { const k = b.gerak(u); g.set(k.sayap, k.nyala, k.lipat, k.roda); if (b.keliling) ujung = titikSayap(b.r.ujung as P3, k.sayap) as P3 } if (jejak && (jejak.m.visible = !!b.keliling)) jejak.ikuti(pusat, ujung, guling); nama.classList.toggle('on', u > b.tulis && (diam >= 0 || total - t > 0.4))
    jalur(b.kamera, u, 1, kam); if (b.keliling) { const q = (kam.x * Math.PI) / 180; kam.set(Math.sin(q) * kam.y, kam.z, -Math.cos(q) * kam.y) } kam.add(pusat); jalur(b.kamera, u, 2, arah).add(pusat); eye.position.copy(kam); const sempit = Math.max(1, 1.5 / eye.aspect); if (sempit > 1) eye.position.sub(arah).multiplyScalar(sempit).add(arah); eye.lookAt(arah); eye.updateMatrixWorld(); U.uCam.value.copy(eye.position); awan(eye.position); gl.render(scene, eye)
  }
  if (diam >= 0) { cv.style.transition = 'none'; cv.classList.add('on'); gambar(diam); cv.addEventListener('detik', e => gambar((e as CustomEvent<number>).detail)); /* untuk merekam: node tools/rekam-dekat.cjs */ document.body.dataset.ready = JSON.stringify({ tris: gl.info.render.triangles, calls: gl.info.render.calls }); return new Promise(() => {}) }
  // setiap pesawat digambar sekali selagi kanvasnya masih tembus pandang, supaya pergantiannya tidak tersendat
  let mulai = 0; const awal = BIDIKAN[id].map(b => { const m = mulai; mulai += b.lama; return m }); for (const m of awal.reverse()) gambar(m)
  const suara = BIDIKAN[id].some(b => b.mesin) ? deru() : null; if (suara) { hush(true); signal.addEventListener('abort', () => { suara.lepas(); hush(false) }) }
  let kini = 0; akhir = () => { if (gl.getContext().isContextLost()) return; gambar(kini); tahan(cv, root, stay, 'dk-gambar on') }
  // masuk dengan melebur di atas gambar sebelumnya; sesudah tertutup penuh, dunia misi di baliknya berhenti digambar
  requestAnimationFrame(() => cv.classList.add('on')); tutup = window.setTimeout(() => { document.body.classList.add('ms-manga'); melt() }, 650); jalan = true
  return new Promise((done, gagal) => {
    let t = 0, last = performance.now(), pernah = false;
    requestAnimationFrame(function tick(now) {
      if (signal.aborted) return; const dt = document.hidden || tertahan() ? 0 : Math.min(0.1, (now - last) / 1000); last = now; t += dt; if (!pernah) { pernah = true; if (!diGeladak) flyby() }
      { let mulai = 0; for (const b of BIDIKAN[id]) { const d = mulai + (b.denting ?? 1e9); if (t - dt < d && t >= d) beep(330, 1.2, 0.03, 990); mulai += b.lama } } // pelatnya menyala
      if (suara) { const d = dengar(id, Math.min(t, total)); if (d) suara.ikuti(d.mesin, d.telinga, dt > 0 ? d.keras : 0) }
      try { gambar(kini = Math.min(t, total - 0.001)) } catch (e) { return gagal(e) } root.dataset.t = t.toFixed(2); if (t >= total) done(); else requestAnimationFrame(tick)
    })
  })
}
for (const id of Object.keys(BIDIKAN)) ADEGAN[id] = putar
