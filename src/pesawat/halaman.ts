// Halaman bentuk tetap pesawat, memakai model yang sama persis dengan di misi: satu renderer WebGL, hasilnya disalin ke kanvas tiap bagian yang sedang terlihat.
import * as THREE from 'three'
import { gambar, panggung, putar, type Model, type Shot } from './panggung'
import refAlap from '../../docs/pesawat/ref-alap.webp?inline'
import refPipit from '../../docs/pesawat/ref-pipit.webp?inline'

const { list, shoot, blueprint, waletHias } = panggung(), of = (id: string) => list.find(p => p.id === id)!
const gl = new THREE.WebGLRenderer({ antialias: false }); gl.setPixelRatio(1)

// --- isi halaman
interface Plane { id: string; name: string; who: string; ref?: [string, string]; change: string[]; why: string }
const LIST: Plane[] = [
  { id: 'alap', name: 'Alap', who: 'Tempur ringan. Bayu dan tiga senior', ref: [refAlap, 'Halaman manga 2.1 yang disetujui'],
    why: 'Alap asli dari game, bentuk dan catnya tidak diubah.', change: ['Bayu: loreng abu, ujung sirip merah.', 'Raka, Gilang, dan Togar: loreng yang sama. Pembedanya hanya warna ujung ekor: Raka merah, Gilang kuning, Togar biru.'] },
  { id: 'pipit', name: 'Pipit', who: 'Jet latih tua. Bayu', ref: [refPipit, 'Gambar Pipit yang disetujui'],
    why: 'Mengikuti gambar yang disetujui.', change: ['Hidung dan pita sayap ungu, kanopi dua gelembung bening, kedua kursi terlihat.', 'Badan gempal krem, tambalan abu, karat.', 'Roda hanya tampil saat parkir dan lepas landas.'] },
  { id: 'walet', name: 'Walet', who: 'Pengintai berpelampung. Bayu dan Raka',
    why: 'Ramping, berpelampung, tanpa misil.', change: ['Sayap luar dan ujung sirip Bayu amber, Raka merah.'] },
  { id: 'angkut', name: 'Pesawat angkut', who: 'Kapten Laras dan dua lainnya',
    why: 'Gemuk, empat baling-baling, ekor naik untuk pintu muat.', change: ['Pita badan dan ujung ekor: pertama merah (Kapten Laras), kedua kuning, ketiga biru.'] },
]
const $ = <T extends Element>(q: string, r: ParentNode = document) => r.querySelector(q) as unknown as T
$('#list').innerHTML = LIST.map(p => `<section id="${p.id}"><div class="head"><h2>${p.name}</h2><span>${p.who}</span></div><div class="row"><div><div class="stage" data-id="${p.id}"><canvas></canvas></div>${of(p.id).looks.length > 1 ? `<div class="pick">${of(p.id).looks.map(([n], i) => `<button type="button" aria-pressed="${!i}">${p.id === 'angkut' ? 'Pesawat ' : ''}${n}</button>`).join('')}</div>` : ''}</div><div class="sheet"><canvas role="img" aria-label="Blueprint ${p.name}"></canvas></div></div><div class="row"><div><p>${p.why}</p><ul>${p.change.map(x => `<li>${x}</li>`).join('')}</ul></div>${p.ref ? `<figure><img src="${p.ref[0]}" alt="${p.ref[1]}"><figcaption>${p.ref[1]}</figcaption></figure>` : ''}</div></section>`).join('')

const stages: ReturnType<typeof putar>[] = []
function stage(el: HTMLElement, shot: Shot) { const s = putar(el, shot); new IntersectionObserver(l => { s.seen = l[0].isIntersecting; s.dirty = true }).observe(el); stages.push(s); return s }
const four = of('alap').looks.map(([, f]) => f())
stage($('#hero'), { models: four, yaw: 0.45, pitch: 0.24, gap: 14 })
for (const p of LIST) {
  const root = $<HTMLElement>('#' + p.id), s = stage($('.stage', root), { models: [of(p.id).looks[0][1]()], yaw: 0.75, pitch: 0.26 })
  const tabs = [...root.querySelectorAll('button')], made: Model[] = [s.shot.models[0]]
  tabs.forEach((b, i) => b.addEventListener('click', () => { s.shot.models = [made[i] ??= of(p.id).looks[i][1]()]; tabs.forEach((x, k) => x.setAttribute('aria-pressed', String(k === i))); s.dirty = true }))
  blueprint(gl, $('.sheet canvas', root), of(p.id).geo(), ['Atas', 'Samping', 'Depan'])
}
// contoh cat Walet: sebelum dan sesudah berputar bersama
const W = { yaw: 0.75, pitch: 0.5 }, duo = (id: string, i: number, baru: Model) => [stage($(`[data-id=walet-${id}-lama]`), { ...W, models: [of('walet').looks[i][1]()] }), stage($(`[data-id=walet-${id}-baru]`), { ...W, models: [baru] })], pairs = [duo('bayu', 0, waletHias.bayu()), duo('raka', 1, waletHias.raka())]
stage($('[data-id=penjaga]'), { models: [of('penjaga').looks[0][1]()], yaw: 0.6, pitch: 0.2 })
let last = performance.now(), turn = 0
requestAnimationFrame(function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(0.1, (now - last) / 1000); if (dt < 1 / 32) return; last = now; turn += dt
  for (const [a, b] of pairs) { const [from, to] = b.idle < a.idle ? [b, a] : [a, b]; to.shot.yaw = from.shot.yaw; to.shot.pitch = from.shot.pitch; to.idle = from.idle; to.dirty ||= from.dirty }
  for (const s of stages) gambar(gl, s, dt, turn)
})

/** lembar acuan 1536x1024 untuk pembuat gambar; dipanggil tools/acuan.cjs */
Object.assign(window, { acuan(what: string) {
  const cv = document.createElement('canvas'), small = document.createElement('canvas'), g = small.getContext('2d')!; small.width = 768; small.height = 512; cv.width = 1536; cv.height = 1024
  const one = LIST.find(p => p.id === what), m = one ? [of(one.id).looks[0][1]()] : four, Q = Math.PI / 2
  if (one) [[Q, 0.04], [0.75, 0.2], [Math.PI + 0.55, 0.25], [Q, 1.35]].forEach(([yaw, pitch], i) => shoot(gl, g, (i % 2) * 384, (i >> 1) * 256, 384, 256, { models: m, yaw, pitch, bg: 'paper', zoom: [1.25, 1.35, 1.4, what === 'angkut' ? 1.35 : 1.7][i] }, 0))
  else { shoot(gl, g, 0, 0, 768, 256, { models: m, yaw: 0.5, pitch: 0.22, gap: 14, bg: 'paper', zoom: 1.1 }, 0); shoot(gl, g, 0, 256, 768, 256, { models: m, yaw: Math.PI + 0.35, pitch: 0.4, gap: 14, bg: 'paper', zoom: 1.1 }, 0) }
  const o = cv.getContext('2d')!; o.imageSmoothingEnabled = false; o.drawImage(small, 0, 0, 1536, 1024); return cv.toDataURL('image/png')
} })
document.body.dataset.ready = '1'
