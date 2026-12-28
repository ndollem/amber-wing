// Halaman penilaian pesawat dan benda besar Fase 3. npm run fase3 -> dist-fase3/fase3.html
import * as THREE from 'three'
import { jetGeometry } from '../../jet'
import { USULAN } from '../bentuk'
import { gambar, panggung, putar, senja, type Model, type Shot } from '../panggung'
import lembarWalet from '../../../docs/pesawat/rapat-walet.webp?inline'
import { gerakWalet } from './walet3'
import { gerakAlap2 } from './alap2'
import { ENGSEL, gerakCamar } from './camar'
import { FASE3, geoUtuh, pasang, segitiga, type Isi } from './daftar'

const { shoot, blueprint, U, center } = panggung(), gl = new THREE.WebGLRenderer({ antialias: false, alpha: true }); gl.setPixelRatio(1)
const $ = <T extends Element>(q: string, r: ParentNode = document) => r.querySelector(q) as unknown as T
/** benda besar dikecilkan supaya garis tepinya setebal pesawat */
const skala = (g: THREE.BufferGeometry) => { g.computeBoundingBox(); const s = g.boundingBox!.getSize(new THREE.Vector3()); return 20 / Math.max(20, s.x, s.z) || 1 }
const model = (i: Isi, k: number): Model => senja(() => { const q = k ? i.lain![k - 1] : i, g = geoUtuh(q); return { root: center(pasang(U, q), g, skala(g)) } })
const JUDUL: Record<string, string> = { '3.1': 'Himalaya', '3.2': 'Fjord Norwegia', '3.3': 'Topan di Jepang', '3.4': 'Kano dan Sungai Nil', '3.6': 'Grand Canyon' }
/** panel gerak Alap Mk II: dua penggeser dan contoh yang berjalan sendiri */
const PANEL = `<div class="gerak"><label>Kecepatan<input type="range" id="laju" min="0" max="100" value="0"></label><label>Pelat alien menyala<input type="range" id="nyala" min="0" max="100" value="0"></label><div class="pick"><button type="button" id="contoh" aria-pressed="false">Contoh</button><button type="button" id="kilat">Firasat</button><button type="button" data-lihat="belakang">Belakang</button><button type="button" data-lihat="depan">Depan</button></div></div>`
const PANEL_CAMAR = `<div class="gerak"><label>Mesin menengadah<input type="range" id="tegak" min="0" max="100" value="0"></label><label>Putaran baling-baling<input type="range" id="daya" min="0" max="100" value="0"></label><div class="pick"><button type="button" id="contohCamar" aria-pressed="false">Contoh</button><button type="button" id="dekatMesin" aria-pressed="false">Lihat mesin dari dekat</button></div></div>`
const PANEL_WALET = `<div class="gerak"><label>Sayap merapat<input type="range" id="rapat" min="0" max="100" value="0"></label><div class="pick"><button type="button" id="contohWalet" aria-pressed="false">Contoh</button><button type="button" id="walet0">Atas</button><button type="button" id="walet1">Belakang</button><button type="button" id="walet2">Depan</button></div></div>`
const misi = [...new Set(FASE3.map(i => i.misi))]
$('#daftar').innerHTML = misi.map(m => `<h2 class="misi" id="m${m.replace('.', '-')}">Misi ${m}${m === '3.4' ? ' dan 3.5' : ''}: ${JUDUL[m]}</h2>` + FASE3.filter(i => i.misi === m).map(i => `<section id="${i.id}"><div class="head"><h3>${i.nama}${i.ok ? '<em>Disetujui</em>' : i.dulu ? `<em>${i.dulu.empat ? 'Diperbarui' : 'Diubah'}</em>` : ''}</h3><span>${i.siapa}</span></div><div class="row"><div><div class="stage"><canvas></canvas></div>${i.lain ? `<div class="pick">${[i, ...i.lain].map((q, k) => `<button type="button" aria-pressed="${!k}">${k ? q.nama : i.id === 'walet-tinggi' ? 'Terbentang' : i.id === 'camar' || i.id === 'alap2' ? 'Terbang' : i.id === 'rajawali' ? 'Tertutup' : i.id === 'bangkai' ? 'Di fjord' : i.id === 'feri' ? 'Feri' : i.id === 'kereta' ? 'Rangkaian' : i.nama}</button>`).join('')}</div>` : ''}${i.id === 'alap2' ? PANEL : i.id === 'camar' ? PANEL_CAMAR : i.id === 'walet-tinggi' ? PANEL_WALET : ''}</div><div class="sheet"><canvas role="img" aria-label="Blueprint ${i.nama}"></canvas></div></div><p class="cerita">${i.cerita}</p><ul>${i.ciri.map(x => `<li>${x}</li>`).join('')}</ul>${i.id === 'walet-tinggi' ? `<img class="lembar" src="${lembarWalet}" alt="Perbandingan sayap terbentang, setengah, dan rapat, serta letaknya di celah tersempit misi 3.1">` : ''}${i.dulu ? `<div class="banding"><figure><img src="${i.dulu.foto}" alt="${i.nama}, rancangan sebelumnya"><figcaption>Sebelum${i.dulu.empat ? ': samping, depan, atas, belakang' : ''}</figcaption></figure><figure><canvas data-baru="${i.id}" width="640" height="360" role="img" aria-label="${i.nama}, rancangan sekarang"></canvas><figcaption>Sesudah</figcaption></figure></div>` : ''}</section>`).join('')).join('')
$('#pintas').innerHTML = FASE3.map(i => `<a href="#${i.id}">${i.nama}</a>`).join('')

const stages: ReturnType<typeof putar>[] = [], made = new Map<string, Model>(), ambil = (i: Isi, n = 0) => { const k = i.id + n; let m = made.get(k); if (!m) made.set(k, m = model(i, n)); return m }
function stage(el: HTMLElement, isi: () => Model[], p: Partial<Shot>) { const s = putar(el, { models: [], yaw: 0.75, pitch: 0.26, ...p }); new IntersectionObserver(l => { s.seen = l[0].isIntersecting; if (s.seen && !s.shot.models.length) s.shot.models = isi(); s.dirty = true }, { rootMargin: '200px' }).observe(el); stages.push(s); return s }
const tiapBingkai: ((dt: number) => void)[] = []
let sendi: ReturnType<typeof gerakAlap2> | undefined
const gerak = () => sendi ??= gerakAlap2(ambil(FASE3.find(i => i.id === 'alap2')!).root.children[0])
const lima = ['zainab', 'cole', 'walet-tinggi', 'hana', 'mateo'].map(n => FASE3.find(i => i.id === n)!)
stage($('#hero'), () => lima.map(i => ambil(i)), { yaw: 0.5, pitch: 0.3, gap: 20, zoom: 1.1 })
for (const i of FASE3) {
  const root = $<HTMLElement>('#' + i.id), s = stage($('.stage', root), () => [ambil(i)], { yaw: i.yaw ?? 0.75, pitch: i.pitch ?? 0.26 }), tabs = [...root.querySelectorAll<HTMLButtonElement>('.stage + .pick button')]
  tabs.forEach((b, k) => b.addEventListener('click', () => { if (i.id === 'alap2') { const g = gerak(); g.lipat = g.roda = k === 1 ? 1 : 0; g.pelat(k !== 2) } else if (i.id === 'camar' && k < 2 || i.id === 'walet-tinggi') s.shot.models = [ambil(i)]; else s.shot.models = [ambil(i, k)]; tabs.forEach((x, q) => x.setAttribute('aria-pressed', String(q === k))); s.dirty = true }))
  if (i.id === 'alap2') {
    const laju = $<HTMLInputElement>('#laju'), nyala = $<HTMLInputElement>('#nyala'), contoh = $<HTMLButtonElement>('#contoh'); let jalan = !matchMedia('(prefers-reduced-motion: reduce)').matches, t = 0; const tekan = () => contoh.setAttribute('aria-pressed', String(jalan)); tekan()
    for (const x of [laju, nyala]) x.addEventListener('input', () => { jalan = false; tekan() }); $('#kilat').addEventListener('click', () => gerak().kilat()); contoh.addEventListener('click', () => { jalan = !jalan; t = 0; tekan() })
    root.querySelectorAll<HTMLButtonElement>('[data-lihat]').forEach(b => b.addEventListener('click', () => { s.shot.yaw = b.dataset.lihat === 'depan' ? 0 : Math.PI; s.shot.pitch = b.dataset.lihat === 'depan' ? 0.04 : 0.2; s.idle = -6; s.dirty = true }))
    for (const b of tabs) b.addEventListener('click', () => { jalan = false; tekan() })
    // contoh 17 detik: terlipat di geladak, sayap membuka, memacu, pelat menyala saat berangin, lalu satu kilat firasat
    tiapBingkai.push(dt => { if (!s.seen || !s.shot.models.length) return; const g = gerak(); if (jalan) { const dulu = t; t = (t + dt) % 17; g.lipat = t < 2.5 ? 1 : 0; g.roda = t < 5.5 ? 1 : 0; laju.value = t > 7 && t < 15.5 ? '100' : '0'; nyala.value = t > 9 && t < 12 ? '100' : '0'; if (dulu < 14 && t >= 14) g.kilat() } g.ikuti(+laju.value / 100, +nyala.value / 100, dt); s.dirty = true })
  }
  if (i.id === 'walet-tinggi') {
    const rapat = $<HTMLInputElement>('#rapat'), contoh = $<HTMLButtonElement>('#contohWalet'); let jalan = !matchMedia('(prefers-reduced-motion: reduce)').matches, t = 0; const tekan = () => contoh.setAttribute('aria-pressed', String(jalan)); tekan()
    rapat.addEventListener('input', () => { jalan = false; tekan() }); contoh.addEventListener('click', () => { jalan = !jalan; t = 0; tekan() }); [[Math.PI / 2, 1.45], [Math.PI, 0.3], [0, 0.04]].forEach(([yaw, pitch], n) => $('#walet' + n).addEventListener('click', () => { s.shot.yaw = yaw; s.shot.pitch = pitch; s.idle = -12; s.dirty = true }))
    tabs.forEach((b, k) => b.addEventListener('click', () => { jalan = false; tekan(); rapat.value = k ? '100' : '0' })); let g: ReturnType<typeof gerakWalet> | undefined
    tiapBingkai.push(dt => { if (!s.seen || !s.shot.models.length) return; if (jalan) { t = (t + dt) % 9; rapat.value = t > 2.5 && t < 6.5 ? '100' : '0' } (g ??= gerakWalet(ambil(i).root.children[0].userData.gerak)).ikuti(+rapat.value / 100, dt); s.dirty = true })
  }
  if (i.id === 'camar') {
    const tegak = $<HTMLInputElement>('#tegak'), daya = $<HTMLInputElement>('#daya'), contoh = $<HTMLButtonElement>('#contohCamar'), dekat = $<HTMLButtonElement>('#dekatMesin'); let jalan = !matchMedia('(prefers-reduced-motion: reduce)').matches, t = 0, dari = false; const tekan = () => contoh.setAttribute('aria-pressed', String(jalan)); tekan()
    for (const x of [tegak, daya]) x.addEventListener('input', () => { jalan = false; tekan() }); contoh.addEventListener('click', () => { jalan = !jalan; t = 0; tekan() })
    dekat.addEventListener('click', () => { dari = !dari; dekat.setAttribute('aria-pressed', String(dari)); const q = ambil(i).root.children[0]; q.userData.asal ??= q.position.clone(); if (dari) q.position.set(ENGSEL[1][0], -ENGSEL[1][1], -ENGSEL[1][2]).multiplyScalar(q.scale.x); else q.position.copy(q.userData.asal); s.shot.zoom = dari ? 4.2 : undefined; s.shot.yaw = dari ? -0.75 : 0.75; s.shot.pitch = dari ? 0.4 : 0.2; s.idle = dari ? -20 : 0; s.dirty = true })
    tabs.forEach((b, k) => b.addEventListener('click', () => { if (k < 2) { jalan = false; tekan(); tegak.value = k ? '100' : '0' } }))
    // contoh 18 detik: baling-baling mulai berputar, mesin menegak, bertahan, lalu mendatar lagi dan melambat
    tiapBingkai.push(dt => { if (!s.seen || !s.shot.models.length) return; if (jalan) { t = (t + dt) % 18; daya.value = t > 1.5 && t < 14.5 ? '100' : '0'; tegak.value = t > 4.5 && t < 10 ? '100' : '0' } for (const m of s.shot.models) (m.root.userData.g ??= gerakCamar(m.root.children[0])).ikuti(m === ambil(i, 2) ? 0 : +tegak.value / 100, +daya.value / 100, dt); s.dirty = true })
  }
  const cv = $<HTMLCanvasElement>('.sheet canvas', root), o = new IntersectionObserver(l => { if (!l[0].isIntersecting) return; o.disconnect(); senja(() => blueprint(gl, cv, geoUtuh(i), ['Atas', 'Samping', 'Depan'])) }, { rootMargin: '300px' }); o.observe(cv)
}
document.querySelectorAll<HTMLCanvasElement>('canvas[data-baru]').forEach(cv => { const i = FASE3.find(x => x.id === cv.dataset.baru)!, o = new IntersectionObserver(l => { if (!l[0].isIntersecting) return; o.disconnect(); if (i.dulu!.empat) { const e = empat(i); cv.width = e.width; cv.height = e.height; cv.getContext('2d')!.drawImage(e, 0, 0); return } shoot(gl, cv.getContext('2d')!, 0, 0, 640, 360, { models: [ambil(i)], yaw: i.dulu!.yaw, pitch: i.dulu!.pitch, zoom: 1.3 }, 0) }, { rootMargin: '300px' }); o.observe(cv) })
let last = performance.now(), waktu = 0
requestAnimationFrame(function kali(now) { requestAnimationFrame(kali); const dt = Math.min(0.1, (now - last) / 1000); if (dt < 1 / 32) return; last = now; waktu += dt; for (const f of tiapBingkai) f(dt); for (const s of stages) if (s.shot.models.length) gambar(gl, s, dt, waktu) })
/** gambar sekali, ukur, lalu besarkan sampai memenuhi petaknya */
const pas = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, s: Shot) => { let zoom = 1; for (let k = 0; k < 3; k++) { shoot(gl, g, x, y, w, h, { ...s, bg: 'paper', zoom }, 0); const d = g.getImageData(x, y, w, h).data; let q = 0; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const n = (j * w + i) * 4; if (d[n] < 250 || d[n + 2] < 220) q = Math.max(q, Math.abs(i - w / 2) / (w / 2), Math.abs(j - h / 2) / (h / 2)) } if (k < 2) zoom *= Math.min(1.8, 0.9 / Math.max(0.1, q)) } }
/** empat sisi dalam satu gambar berlatar polos: samping, depan, atas, belakang */
function empat(i: Isi) { if (i.id === 'alap2') gerak().set(0, 0); const cv = document.createElement('canvas'), g = cv.getContext('2d', { willReadFrequently: true })!; const dua = i.id === 'feri'; cv.width = 768; cv.height = dua ? 768 : 512; const Q = Math.PI / 2; [[Q, 0.03], [0, 0.03], [Q, 1.5], [Math.PI, 0.16]].forEach(([yaw, pitch], k) => pas(g, (k % 2) * 384, (k >> 1) * 256, 384, 256, { models: [ambil(i)], yaw, pitch })); if (dua) [[i.yaw!, i.pitch!], [Math.PI + 0.6, 0.15]].forEach(([yaw, pitch], k) => pas(g, k * 384, 512, 384, 256, { models: [ambil(i, 1)], yaw, pitch })); return cv }
Object.assign(window, { empat: (id: string) => empat(FASE3.find(x => x.id === id)!).toDataURL('image/png'), /** pembanding: Alap, Walet, dan Pipit yang sekarang, dengan garis tepi */ banding: () => [jetGeometry(), USULAN.walet.geo(), USULAN.pipitUtuh.geo(), USULAN.angkut.geo()].map(g => (g.getAttribute('position').count / 3) * 2), daftarFase3: () => FASE3.map(i => ({ id: i.id, segitiga: Math.round(segitiga(i)) })),
  /** lembar acuan 1536x1024 berlatar polos: samping, serong depan, serong belakang, atas */
  acuan(id: string) {
    if (id === 'walet-tinggi' || id === 'skuadron') gerakWalet(ambil(FASE3.find(x => x.id === 'walet-tinggi')!).root.children[0].userData.gerak).set(0)
    if (id === 'camar') gerakCamar(ambil(FASE3.find(x => x.id === 'camar')!).root.children[0]).set(0)
    if (id === 'alap2') gerak().set(0, 0)
    const cv = document.createElement('canvas'), kecil = document.createElement('canvas'), g = kecil.getContext('2d', { willReadFrequently: true })!; const T = FASE3.find(x => x.id === id)?.lain ? 768 : 512; kecil.width = 768; kecil.height = T; cv.width = 1536; cv.height = T * 2; const Q = Math.PI / 2
    if (id === 'skuadron') { const m = lima.map(i => ambil(i)); pas(g, 0, 0, 768, 256, { models: m, yaw: 0.6, pitch: 0.22, gap: 18 }); pas(g, 0, 256, 768, 256, { models: m, yaw: Math.PI + 0.35, pitch: 0.42, gap: 18 }) }
    else { const i = FASE3.find(x => x.id === id)!, serong = [i.yaw ?? 0.75, i.pitch ?? 0.2]; [[Q, 0.04], serong, [Math.PI + 0.55, 0.25], [Q, 1.35]].forEach(([yaw, pitch], k) => pas(g, (k % 2) * 384, (k >> 1) * 256, 384, 256, { models: [ambil(i)], yaw, pitch }))
      // baris ketiga: tampilan lain
      if (i.lain) { const n = i.lain.length; for (const [k, m, yaw, pitch] of n > 1 ? [[0, 1, ...serong], [1, n, ...serong]] : [[0, 1, ...serong], [1, 1, Math.PI + 0.6, 0.15]]) pas(g, k * 384, 512, 384, 256, { models: [ambil(i, m)], yaw, pitch: id === 'rajawali' ? -0.25 : pitch }) } }
    const o = cv.getContext('2d')!; o.imageSmoothingEnabled = false; o.drawImage(kecil, 0, 0, 1536, T * 2); return cv.toDataURL('image/png')
  },
  /** enam keadaan Alap Mk II dari satu sudut: pelan, sedang, kencang; baris atas pelat padam, baris bawah menyala */
  gerak(yaw: number, pitch: number, zoom = 1.25, nyala = [0, 1]) { const cv = document.createElement('canvas'), g = cv.getContext('2d')!; cv.width = 1440; cv.height = 270 * nyala.length; nyala.forEach((n, j) => [0, 0.5, 1].forEach((k, i) => { gerak().set(k, n); shoot(gl, g, i * 480, j * 270, 480, 270, { models: [ambil(FASE3.find(x => x.id === 'alap2')!)], yaw, pitch, zoom }, 0.3) })); gerak().set(0, 0); return cv.toDataURL('image/png') },
  /** foto dekat: titik (meter, di badan pesawat) menjadi pusat gambar */
  dekat(id: string | [string, number], titik: [number, number, number], yaw: number, pitch: number, zoom: number, a?: Record<string, number>, w = 640, h = 360) { const [nama, lain] = typeof id === 'string' ? [id, 0] : id, m = ambil(FASE3.find(x => x.id === nama)!, lain), q = m.root.children[0] as THREE.Group, was = q.position.clone(), n = q.userData.gerak as Record<string, { value: number }> | undefined, lama = n && Object.fromEntries(Object.entries(n).map(([k, v]) => [k, v.value])); for (const k in a) n![k].value = a[k]; q.position.set(-titik[0], -titik[1], -titik[2]).multiplyScalar(q.scale.x); const cv = document.createElement('canvas'); cv.width = w; cv.height = h; shoot(gl, cv.getContext('2d')!, 0, 0, w, h, { models: [m], yaw, pitch, zoom }, 0.3); q.position.copy(was); for (const k in lama) n![k].value = lama[k]; return cv.toDataURL('image/png') },
  potret(id: string, yaw: number, pitch: number, w: number, h: number, zoom = 1.2) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; shoot(gl, cv.getContext('2d')!, 0, 0, w, h, { models: [ambil(FASE3.find(x => x.id === id)!)], yaw, pitch, zoom }, 0); return cv.toDataURL('image/png') } })
document.body.dataset.ready = '1'
