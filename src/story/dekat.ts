// Close-up pesawat dari model game: kamera rendah dan dekat, lalu pesawatnya terlihat utuh. Adegan tersendiri di atas lautan awan, diputar lewat playCutscene seperti adegan lain.
// '3.1-jet' = empat jet skuadron sesudah pilotnya dikenalkan. Diputar sesudah pembuka 3.1 (AFTER di missions.ts). '3.3-alap' = Alap Mk II di awal misi 3.3, belum disambungkan ke misi.
import * as THREE from 'three'
import { COMMON, FRAG, c, type Uniforms } from '../glsl'
import { currentLang, onLang } from '../i18n'
import { RES, makeJet } from '../jet'
import { tertahan } from '../layar'
import { panggung, senja } from '../pesawat/panggung'
import { ALAP2_PARKIR, gerakAlap2 } from '../pesawat/fase3/alap2'
import type { Rancangan } from '../pesawat/fase3/alat'
import { SKUADRON } from '../pesawat/fase3/skuadron'
import { makeSky } from '../sky'
import { beep, flyby } from '../sound'
import { makeDeck } from './clouds'
import { box, toon, type Part } from './toon'
import { ADEGAN, type CutsceneHost } from './cutscene'
import { melt, tahan } from './manga-gerak'
import { WHO } from './radio'

type P3 = [number, number, number]
/** detik, letak kamera, dan titik yang dipandang; keduanya dari pusat jet, hidung ke -z */
type Kunci = [t: number, kamera: P3, pandang: P3]
interface Bidikan { r: Rancangan; nama: [id: string, en: string]; warna: string; lama: number; kamera: Kunci[]; /** detik namanya muncul */ tulis: number; /** kemiringan jet awal dan akhir */ miring?: [number, number]; gerak?: (t: number) => { sayap: number; nyala: number; lipat: number }; /** parkir di geladak, bukan terbang di atas awan */ geladak?: boolean }
const BIDIKAN: Record<string, Bidikan[]> = {
  '3.1-jet': [
    // hidung berkerucut, lalu sayap segitiganya
    { r: SKUADRON.zainab, nama: ['Kapten Zainab Bello', 'Captain Zainab Bello'], warna: WHO.ZAINAB.color, lama: 3.2, tulis: 0.9, miring: [0, -0.22], kamera: [[0, [2.4, -1.5, -14.5], [0, 0, -7.5]], [1.1, [3.6, -1.7, -15], [0, 0.1, -6.5]], [2.1, [12.5, -2.6, -15], [0, 0.6, 0]], [3.2, [13.6, -2.3, -14], [0, 0.6, 0]]] },
    // senapan enam laras dan tanduk krem
    { r: SKUADRON.cole, nama: ['Letnan Cole Whitaker', 'Lieutenant Cole Whitaker'], warna: WHO.COLE.color, lama: 3.2, tulis: 0.9, miring: [0, 0.2], kamera: [[0, [-2.2, -1.9, -12.5], [0, -0.2, -6]], [1.1, [-3.4, -1.9, -13.2], [0, 0.2, -5]], [2.1, [-14, -2.6, -14.5], [0, 0.8, 0]], [3.2, [-15, -2.3, -13.5], [0, 0.8, 0]]] },
    // ujung sayap seperti jari bulu, lalu badannya yang bulat
    { r: SKUADRON.mateo, nama: ['Letnan Mateo Quispe', 'Lieutenant Mateo Quispe'], warna: WHO.MATEO.color, lama: 3.2, tulis: 0.9, miring: [0.12, -0.2], kamera: [[0, [13.5, 0.4, -4.5], [8.4, 2, 0.4]], [1.1, [13.8, 0, -6], [7, 1.6, 0]], [2.1, [12.5, -2.6, -14.5], [0, 0.6, 0]], [3.2, [13.6, -2.2, -13.6], [0, 0.6, 0]]] },
    // dua mesin terpisah, lalu sayap yang menyapu ke depan
    { r: SKUADRON.hana, nama: ['Letnan Hana Kurose', 'Lieutenant Hana Kurose'], warna: WHO.HANA.color, lama: 3.2, tulis: 0.9, miring: [0, 0.16], kamera: [[0, [3.2, 1.2, 14], [0, 0.4, 5.5]], [1.1, [1.6, 1.8, 15], [0, 0.4, 4]], [2.1, [-11, 5.8, 14], [0, 0.3, -0.5]], [3.2, [-12.6, 5.6, 12.6], [0, 0.3, -0.5]]] },
  ],
  '3.3-alap': [
    // dari moncong, menyusuri badan, sampai sayapnya naik dan pelatnya menyala
    { r: ALAP2_PARKIR, nama: ['Alap Mk II', 'Alap Mk II'], warna: '#f58220', lama: 8.6, tulis: 6.2, geladak: true, gerak: t => ({ sayap: 0, lipat: 1 - naik(3.7, 5.6, t), nyala: naik(5.7, 6.7, t) }),
      kamera: [[0, [1.8, -1.9, -17], [0, -0.4, -10]], [1.8, [4, -1.4, -13], [0.2, 0.1, -7.5]], [3.5, [7.5, 1.6, -6.5], [1.5, 0.8, -1.5]], [5, [13, 4.4, 8], [1.5, 1.6, 2.5]], [6.4, [8.5, 5.6, 18.5], [0, 1, 1.5]], [8.6, [-3.5, 5.4, 20], [0, 1, 0.5]]] },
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

/** geladak polos dan laut sore di sekelilingnya. Bukan Meridian: hanya lantai, garis, dan lampu tepi */
function geladak(scene: THREE.Scene, u: Uniforms, y: number) {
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
  const { U } = panggung(), scene = new THREE.Scene(), eye = new THREE.PerspectiveCamera(40, 2, 0.5, 14000), LAUT = 420, diGeladak = BIDIKAN[id].some(b => b.geladak), awan = senja(() => { makeSky(scene, U); if (diGeladak) { geladak(scene, U, LAUT - 3.25); return () => {} } return makeDeck(scene, U, LAUT - 260) })
  const jets = senja(() => BIDIKAN[id].map(b => { const j = makeJet(scene, U, b.r); j.group.scale.setScalar(1); j.reticle.visible = j.trail.visible = false; j.u.uInti.value = 0.42; j.u.uBurn.value = 0.35; for (const m of j.group.children) if (m.renderOrder === 3 || (b.geladak && (m as THREE.Mesh).geometry?.type === 'LatheGeometry')) m.visible = false; j.group.visible = false; return { j, g: b.r.gerak ? gerakAlap2(j.group) : null } }))
  const ukur = () => { const w = Math.min(760, Math.max(480, Math.round((innerWidth * (devicePixelRatio || 1)) / Math.max(1, Math.round((innerWidth * (devicePixelRatio || 1)) / 640))))), h = Math.round((w * innerHeight) / innerWidth); gl.setPixelRatio(1); gl.setSize(w, h, false); RES.set(w, h); eye.aspect = w / h; eye.updateProjectionMatrix() }; ukur(); addEventListener('resize', ukur, { signal })
  let at = -1; const tulis = () => { if (BIDIKAN[id][at]) nama.textContent = BIDIKAN[id][at].nama[currentLang() === 'id' ? 0 : 1] }; onLang(tulis, signal)
  const kam = new THREE.Vector3(), arah = new THREE.Vector3(), pusat = new THREE.Vector3(), total = lama(id); let jalan = false
  function gambar(t: number) {
    let i = 0, u = t; while (i < BIDIKAN[id].length - 1 && u >= BIDIKAN[id][i].lama) u -= BIDIKAN[id][i++].lama; const b = BIDIKAN[id][i]
    if (i !== at) { if (at >= 0 && jalan) flyby(); at = i; nama.style.setProperty('--who', b.warna); tulis(); jets.forEach((k, n) => { k.j.group.visible = n === i }) }
    const { j, g } = jets[i], m = b.miring ?? [0, 0]; if (b.geladak) pusat.set(600, LAUT, 9000); else pusat.set(600, LAUT + Math.sin(t * 0.9) * 0.25, 9000 - t * 95); j.group.position.copy(pusat); j.group.rotation.set(0, 0, 0); if (!b.geladak) j.group.rotation.set(0.015 * Math.sin(t * 0.7), 0, m[0] + (m[1] - m[0]) * naik(0.9, b.lama * 0.75, u) + 0.012 * Math.sin(t * 1.3)); U.uTime.value = 40 + t
    if (g && b.gerak) { const k = b.gerak(u); g.set(k.sayap, k.nyala, k.lipat, 1) } nama.classList.toggle('on', u > b.tulis && (diam >= 0 || total - t > 0.4))
    jalur(b.kamera, u, 1, kam).add(pusat); jalur(b.kamera, u, 2, arah).add(pusat); eye.position.copy(kam); const sempit = Math.max(1, 1.5 / eye.aspect); if (sempit > 1) eye.position.sub(arah).multiplyScalar(sempit).add(arah); eye.lookAt(arah); eye.updateMatrixWorld(); U.uCam.value.copy(eye.position); awan(eye.position); gl.render(scene, eye)
  }
  if (diam >= 0) { cv.style.transition = 'none'; cv.classList.add('on'); gambar(diam); cv.addEventListener('detik', e => gambar((e as CustomEvent<number>).detail)); /* untuk merekam: node tools/rekam-dekat.cjs */ document.body.dataset.ready = JSON.stringify({ tris: gl.info.render.triangles, calls: gl.info.render.calls }); return new Promise(() => {}) }
  // setiap pesawat digambar sekali selagi kanvasnya masih tembus pandang, supaya pergantiannya tidak tersendat
  let mulai = 0; const awal = BIDIKAN[id].map(b => { const m = mulai; mulai += b.lama; return m }); for (const m of awal.reverse()) gambar(m)
  let kini = 0; akhir = () => { if (gl.getContext().isContextLost()) return; gambar(kini); tahan(cv, root, stay, 'dk-gambar on') }
  // masuk dengan melebur di atas gambar sebelumnya; sesudah tertutup penuh, dunia misi di baliknya berhenti digambar
  requestAnimationFrame(() => cv.classList.add('on')); tutup = window.setTimeout(() => { document.body.classList.add('ms-manga'); melt() }, 650); jalan = true
  return new Promise((done, gagal) => {
    let t = 0, last = performance.now(), pernah = false;
    requestAnimationFrame(function tick(now) {
      if (signal.aborted) return; const dt = document.hidden || tertahan() ? 0 : Math.min(0.1, (now - last) / 1000); last = now; t += dt; if (!pernah) { pernah = true; if (!diGeladak) flyby() }
      if (id === '3.3-alap' && t - dt < 5.7 && t >= 5.7) beep(330, 1.2, 0.03, 990) // pelatnya menyala
      try { gambar(kini = Math.min(t, total - 0.001)) } catch (e) { return gagal(e) } root.dataset.t = t.toFixed(2); if (t >= total) done(); else requestAnimationFrame(tick)
    })
  })
}
for (const id of Object.keys(BIDIKAN)) ADEGAN[id] = putar
