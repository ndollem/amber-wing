// Close-up pesawat dari model game: kamera rendah dan dekat, lalu pesawatnya terlihat utuh. Adegan tersendiri di atas lautan awan, diputar lewat playCutscene seperti adegan lain.
// '3.1-jet' = empat jet skuadron sesudah pilotnya dikenalkan. '3.3-alap' = Alap Mk II di awal misi 3.3. Keduanya belum disambungkan ke misi.
import * as THREE from 'three'
import { currentLang, onLang } from '../i18n'
import { RES, makeJet } from '../jet'
import { tertahan } from '../layar'
import { panggung, senja } from '../pesawat/panggung'
import { ALAP2, gerakAlap2 } from '../pesawat/fase3/alap2'
import type { Rancangan } from '../pesawat/fase3/alat'
import { SKUADRON } from '../pesawat/fase3/skuadron'
import { makeSky } from '../sky'
import { beep, flyby } from '../sound'
import { makeDeck } from './clouds'
import { ADEGAN, type CutsceneHost } from './cutscene'
import { WHO } from './radio'

type P3 = [number, number, number]
/** detik, letak kamera, dan titik yang dipandang; keduanya dari pusat jet, hidung ke -z */
type Kunci = [t: number, kamera: P3, pandang: P3]
interface Bidikan { r: Rancangan; nama: [id: string, en: string]; warna: string; lama: number; kamera: Kunci[]; /** detik namanya muncul */ tulis: number; /** kemiringan jet awal dan akhir */ miring?: [number, number]; gerak?: (t: number) => [sayap: number, nyala: number] }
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
    { r: ALAP2, nama: ['Alap Mk II', 'Alap Mk II'], warna: '#f58220', lama: 8.4, tulis: 5.6, miring: [0.05, -0.1], gerak: t => [1 - naik(3.6, 5.3, t), naik(5, 6.4, t)],
      kamera: [[0, [1.6, -1.3, -16.5], [0, -0.3, -10]], [1.8, [3.6, -0.9, -13], [0.2, 0.2, -7.5]], [3.4, [6.2, 2.6, -5.5], [1.5, 0.6, -1.5]], [4.8, [9.5, 6, 7], [2.5, 0.8, 2.5]], [6, [6, 8.5, 20], [0, 0.6, 1.5]], [8.4, [-5, 8, 22.5], [0, 0.8, 0]]] },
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

function putar({ id, root, signal }: CutsceneHost): Promise<void> {
  const cv = document.createElement('canvas'), nama = document.createElement('p'), q = new URLSearchParams(location.search), diam = q.has('detik') ? Number(q.get('detik')) : -1; cv.className = 'dk-gambar'; nama.className = 'dk-nama'; root.classList.add('dk'); root.append(cv, nama)
  const gl = new THREE.WebGLRenderer({ canvas: cv, antialias: false }), selesai = () => { document.body.classList.remove('ms-manga'); gl.dispose(); gl.forceContextLoss(); dispatchEvent(new Event('resize')) } // ukuran garis tepi dipakai bersama dengan game
  document.body.classList.add('ms-manga') // dunia misi di baliknya berhenti digambar
  signal.addEventListener('abort', selesai)
  const { U } = panggung(), scene = new THREE.Scene(), eye = new THREE.PerspectiveCamera(40, 2, 0.5, 14000), LAUT = 420, awan = senja(() => { makeSky(scene, U); return makeDeck(scene, U, LAUT - 260) })
  const jets = senja(() => BIDIKAN[id].map(b => { const j = makeJet(scene, U, b.r); j.group.scale.setScalar(1); j.reticle.visible = j.trail.visible = false; j.u.uInti.value = 0.42; j.u.uBurn.value = 0.35; for (const m of j.group.children) if (m.renderOrder === 3) m.visible = false; j.group.visible = false; return { j, g: b.r.gerak ? gerakAlap2(j.group) : null } }))
  const ukur = () => { const w = Math.min(760, Math.max(480, Math.round((innerWidth * (devicePixelRatio || 1)) / Math.max(1, Math.round((innerWidth * (devicePixelRatio || 1)) / 640))))), h = Math.round((w * innerHeight) / innerWidth); gl.setPixelRatio(1); gl.setSize(w, h, false); RES.set(w, h); eye.aspect = w / h; eye.updateProjectionMatrix() }; ukur(); addEventListener('resize', ukur, { signal })
  let at = -1; const tulis = () => { if (BIDIKAN[id][at]) nama.textContent = BIDIKAN[id][at].nama[currentLang() === 'id' ? 0 : 1] }; onLang(tulis, signal)
  const kam = new THREE.Vector3(), arah = new THREE.Vector3(), pusat = new THREE.Vector3(), total = lama(id)
  function gambar(t: number) {
    let i = 0, u = t; while (i < BIDIKAN[id].length - 1 && u >= BIDIKAN[id][i].lama) u -= BIDIKAN[id][i++].lama; const b = BIDIKAN[id][i]
    if (i !== at) { if (at >= 0 && diam < 0) flyby(); at = i; nama.style.setProperty('--who', b.warna); tulis(); jets.forEach((k, n) => { k.j.group.visible = n === i }) }
    const { j, g } = jets[i], m = b.miring ?? [0, 0]; pusat.set(600, LAUT + Math.sin(t * 0.9) * 0.25, 9000 - t * 95); j.group.position.copy(pusat); j.group.rotation.set(0.015 * Math.sin(t * 0.7), 0, m[0] + (m[1] - m[0]) * naik(0.9, b.lama * 0.75, u) + 0.012 * Math.sin(t * 1.3)); U.uTime.value = 40 + t
    if (g && b.gerak) g.set(...b.gerak(u)); nama.classList.toggle('on', u > b.tulis)
    jalur(b.kamera, u, 1, kam).add(pusat); jalur(b.kamera, u, 2, arah).add(pusat); eye.position.copy(kam); const sempit = Math.max(1, 1.5 / eye.aspect); if (sempit > 1) eye.position.sub(arah).multiplyScalar(sempit).add(arah); eye.lookAt(arah); eye.updateMatrixWorld(); U.uCam.value.copy(eye.position); awan(eye.position); gl.render(scene, eye)
  }
  if (diam >= 0) { gambar(diam); document.body.dataset.ready = JSON.stringify({ tris: gl.info.render.triangles, calls: gl.info.render.calls }); return new Promise(() => {}) }
  return new Promise(done => {
    let t = 0, last = performance.now(), pernah = false;
    requestAnimationFrame(function tick(now) {
      if (signal.aborted) return; const dt = document.hidden || tertahan() ? 0 : Math.min(0.1, (now - last) / 1000); last = now; t += dt; if (!pernah) { pernah = true; flyby() }
      if (id === '3.3-alap' && t - dt < 5 && t >= 5) beep(330, 1.2, 0.03, 990) // pelatnya menyala
      gambar(Math.min(t, total - 0.001)); root.style.setProperty('--gelap', Math.max(0, 1 - t / 0.35, 1 - (total - t) / 0.35).toFixed(2)); root.dataset.t = t.toFixed(2); if (t >= total) done(); else requestAnimationFrame(tick)
    })
  })
}
for (const id of Object.keys(BIDIKAN)) ADEGAN[id] = putar
