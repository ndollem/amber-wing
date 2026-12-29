// Halaman penilaian pesawat Fase 4. npm run fase4 -> dist-fase4/fase4.html
import * as THREE from 'three'
import { bentukDari, gabung, rakit, type Rancangan } from '../fase3/alat'
import { gambar, panggung, putar, senja, type Model, type Shot } from '../panggung'
import { gerakDamar } from './damar'
import { BELUM, FASE4, type Isi4 } from './daftar'

const { shoot, blueprint, U, center } = panggung(), gl = new THREE.WebGLRenderer({ antialias: false, alpha: true }); gl.setPixelRatio(1)
const $ = <T extends Element>(q: string, r: ParentNode = document) => r.querySelector(q) as unknown as T
type N = Record<string, { value: number }>
const utuh = (r: Rancangan) => { const { g, k } = bentukDari(r); return k ? gabung(g, k) : g }
const skala = (g: THREE.BufferGeometry) => { g.computeBoundingBox(); const s = g.boundingBox!.getSize(new THREE.Vector3()); return 20 / Math.max(20, s.x, s.z) }
const jadi = new Map<Rancangan, Model>(), ambil = (r: Rancangan) => { let m = jadi.get(r); if (!m) jadi.set(r, m = senja(() => { const g = utuh(r); return { root: center(rakit(U, r), g, skala(g)) } })); return m }
const angka = (r: Rancangan) => ambil(r).root.children[0].userData.gerak as N
const diam = matchMedia('(prefers-reduced-motion: reduce)').matches

$('#daftar').innerHTML = FASE4.map(i => `<section id="${i.id}"><div class="head"><h2>${i.nama}</h2><span>Misi ${i.misi}. ${i.tempat}</span></div><div class="row"><div><div class="stage"><canvas></canvas></div>${i.tab.length ? `<div class="pick tab">${i.tab.map((n, k) => `<button type="button" aria-pressed="${!k}">${n}</button>`).join('')}</div>` : ''}<div class="gerak"><div class="pick aksi"><button type="button" data-a="contoh" aria-pressed="${!diam}">Contoh</button><button type="button" data-a="burner" aria-pressed="false">Burner damar</button></div><div class="pick lihat"><button type="button">Belakang</button><button type="button">Depan</button><button type="button">Atas</button><button type="button">Inti</button></div></div></div><div class="sheet"><canvas role="img" aria-label="Blueprint ${i.nama}"></canvas></div></div><p class="cerita">${i.cerita}</p><ul>${i.ciri.map(x => `<li>${x}</li>`).join('')}</ul><div class="banding"><figure><canvas data-r="dulu" role="img" aria-label="${i.dulu.nama}"></canvas><figcaption>Fase 3: ${i.dulu.nama}</figcaption></figure><figure><canvas data-r="r" role="img" aria-label="${i.nama}"></canvas><figcaption>Fase 4: ${i.nama}, burner menyala</figcaption></figure></div></section>`).join('')
$('#belum').innerHTML = `<ul>${BELUM.map(([m, l]) => `<li><b>${m}:</b> ${l.join('; ')}.</li>`).join('')}</ul>`

const stages: ReturnType<typeof putar>[] = [], tiap: ((dt: number) => void)[] = []
function stage(el: HTMLElement, isi: () => Model[], p: Partial<Shot>) { const s = putar(el, { models: [], yaw: 0.75, pitch: 0.26, ...p }); new IntersectionObserver(l => { s.seen = l[0].isIntersecting; if (s.seen && !s.shot.models.length) s.shot.models = isi(); s.dirty = true }, { rootMargin: '150px' }).observe(el); stages.push(s); return s }
stage($('#hero'), () => FASE4.map(i => ambil(i.r)), { yaw: 0.6, pitch: 0.3, gap: 23, zoom: 1.12 })
/** letak inti untuk tombol "Inti", dan perbesarannya */
const DEKAT: Record<string, [[number, number, number], number, number, number]> = { 'alap-damar': [[1.6, 0, 5.6], 3.75, 0.35, 3.2], 'walet-damar': [[0, 0.8, 3.4], 2.5, 0.6, 2.6], 'rajawali-damar': [[8.4, -0.6, -4.6], 5.5, 0.25, 4] }
for (const i of FASE4) {
  const root = $<HTMLElement>('#' + i.id), s = stage($('.stage', root), () => [ambil(i.r)], { yaw: i.id === 'alap-damar' ? 3.85 : 2.55, pitch: 0.32 }), tabs = [...root.querySelectorAll<HTMLButtonElement>('.tab button')], [bContoh, bBurner] = [...root.querySelectorAll<HTMLButtonElement>('.aksi button')]
  let contoh = !diam, burner = false, t = 0, k = 0, lama = 0; const tulis = () => { bContoh.setAttribute('aria-pressed', String(contoh)); bBurner.setAttribute('aria-pressed', String(burner)) }
  const g = new Map<Rancangan, ReturnType<typeof gerakDamar>>(), kejar = (n: { value: number } | undefined, ke: number, w: number, dt: number) => { if (n) n.value += (ke - n.value) * Math.min(1, dt * w) }
  bContoh.addEventListener('click', () => { contoh = !contoh; t = 0; if (!contoh) burner = false; tulis() }); bBurner.addEventListener('click', () => { contoh = false; burner = !burner; tulis() })
  tabs.forEach((b, n) => b.addEventListener('click', () => { k = n; tabs.forEach((x, q) => x.setAttribute('aria-pressed', String(q === n))); s.shot.models = [ambil(n === 2 ? i.lain!.r : i.r)]; pusat(n === 2 ? [0, -2, 9] : undefined); Object.assign(s.shot, i.id === 'rajawali-damar' ? { yaw: n === 2 ? 2.5 : 0.75, pitch: 0.18, zoom: n === 2 ? 3 : undefined } : { zoom: undefined }); s.idle = -8; s.dirty = true }))
  function pusat(d?: [number, number, number]) { const q = s.shot.models[0].root.children[0]; q.userData.asal ??= q.position.clone(); if (d) q.position.set(-d[0], -d[1], -d[2]).multiplyScalar(q.scale.x); else q.position.copy(q.userData.asal) }
  root.querySelectorAll<HTMLButtonElement>('.lihat button').forEach((b, n) => b.addEventListener('click', () => { const [titik, yaw, pitch, zoom] = DEKAT[i.id]; if (n === 3) { pusat(titik); Object.assign(s.shot, { yaw, pitch, zoom }) } else { pusat(); Object.assign(s.shot, { yaw: [Math.PI, 0, Math.PI / 2][n], pitch: [0.24, 0.05, 1.4][n], zoom: undefined }) } s.idle = -14; s.dirty = true }))
  // contoh: burner tidur, menyala, makin liar, lalu dilepas
  tiap.push(dt => { if (!s.seen || !s.shot.models.length) return; if (contoh) { t = (t + dt) % 15; const b = t > 2.5 && t < 11.5 && k !== 1 || k === 1 && i.id !== 'alap-damar'; if (b !== burner) { burner = b; tulis() } } const r = k === 2 ? i.lain!.r : i.r, n = angka(r), q = g.get(r) ?? gerakDamar(n as never); g.set(r, q); q.ikuti(burner && k !== 2, dt); lama += dt
    if (i.id === 'alap-damar') { kejar(n.uSayap, burner ? 1 : 0, 2, dt); kejar(n.uLipat, k === 1 ? 1 : 0, 2, dt); kejar(n.uRoda, k === 1 ? 1 : 0, 2, dt) } else if (i.id === 'walet-damar') kejar(n.uSayapLuar, burner ? 1 : 0, 3, dt); else if (k < 2) { kejar(n.uTegak, k === 1 ? 1 : 0, 1.4, dt); kejar(n.uRoda, k === 1 ? 1 : 0, 1.6, dt); if (k === 1) n.uLiar.value = Math.min(n.uLiar.value, 0.12) } s.dirty = true })
  const lihat = (cv: HTMLCanvasElement, f: () => void) => { const o = new IntersectionObserver(l => { if (!l[0].isIntersecting) return; o.disconnect(); f() }, { rootMargin: '300px' }); o.observe(cv) }
  const cv = $<HTMLCanvasElement>('.sheet canvas', root); lihat(cv, () => senja(() => blueprint(gl, cv, utuh(i.r), ['Atas', 'Samping', 'Depan'])))
  root.querySelectorAll<HTMLCanvasElement>('canvas[data-r]').forEach(c => lihat(c, () => { const e = c.dataset.r === 'dulu' ? empat(i.dulu.r) : empat(i.r, { uDamar: 1, uLiar: 0.25 }); c.width = e.width; c.height = e.height; c.getContext('2d')!.drawImage(e, 0, 0) }))
}
let last = performance.now(), waktu = 0
requestAnimationFrame(function kali(now) { requestAnimationFrame(kali); const dt = Math.min(0.1, (now - last) / 1000); if (dt < 1 / 32) return; last = now; waktu += dt; for (const f of tiap) f(dt); for (const s of stages) if (s.shot.models.length) gambar(gl, s, dt, waktu) })

/** jalankan f dengan angka tertentu, lalu kembalikan */
function dengan<T>(r: Rancangan, a: Record<string, number> | undefined, f: () => T): T { const n = angka(r); if (!n) return f(); const lama = Object.fromEntries(Object.entries(n).map(([k, v]) => [k, v.value])); if (r === FASE4[0].r || r === FASE4[1].r || r === FASE4[2].r) for (const k in n) n[k].value = k === 'uPelat' ? 0 : 0; for (const k in a) if (n[k]) n[k].value = a[k]; try { return f() } finally { for (const k in lama) n[k].value = lama[k] } }
/** gambar sekali, ukur, lalu besarkan sampai memenuhi petaknya */
const pas = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, s: Shot, t = 0.3) => { let zoom = 1; for (let k = 0; k < 3; k++) { shoot(gl, g, x, y, w, h, { ...s, bg: 'paper', zoom }, t); const d = g.getImageData(x, y, w, h).data; let q = 0; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const n = (j * w + i) * 4; if (d[n] < 250 || d[n + 2] < 215) q = Math.max(q, Math.abs(i - w / 2) / (w / 2), Math.abs(j - h / 2) / (h / 2)) } if (k < 2) zoom *= Math.min(1.8, 0.92 / Math.max(0.1, q)) } }
const kanvas = (w: number, h: number) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv }
const Q = Math.PI / 2
function empat(r: Rancangan, a?: Record<string, number>) { const cv = kanvas(768, 512), g = cv.getContext('2d', { willReadFrequently: true })!; dengan(r, a, () => [[Q, 0.03], [0, 0.03], [Q, 1.5], [Math.PI, 0.16]].forEach(([yaw, pitch], k) => pas(g, (k % 2) * 384, (k >> 1) * 256, 384, 256, { models: [ambil(r)], yaw, pitch }))); return cv }
const cari = (id: string): [Isi4, Rancangan] => { const [n, w] = id.split(':'), i = FASE4.find(x => x.id === n)!; return [i, w === 'lain' ? i.lain!.r : w === 'dulu' ? i.dulu.r : i.r] }
Object.assign(window, { daftarFase4: () => FASE4.map(i => ({ id: i.id, segitiga: Math.round(bentukDari(i.r).g.getAttribute('position').count * 2 / 3), lain: i.lain && Math.round(bentukDari(i.lain.r).g.getAttribute('position').count * 2 / 3) })),
  empat: (id: string, a?: Record<string, number>) => empat(cari(id)[1], a).toDataURL('image/png'),
  /** lembar acuan 1536x1536: samping, serong depan, serong belakang, atas, lalu tampilan lain */
  acuan(id: string) {
    const [i, r] = cari(id), kecil = kanvas(768, 768), g = kecil.getContext('2d', { willReadFrequently: true })!, kanan = id === 'alap-damar', a = { uDamar: 0.12 }
    dengan(r, a, () => ([[kanan ? Q : Q, 0.04], [0.75, 0.24], [kanan ? Math.PI + 0.65 : Math.PI - 0.55, 0.3], [Q, 1.35]] as const).forEach(([yaw, pitch], k) => pas(g, (k % 2) * 384, (k >> 1) * 256, 384, 256, { models: [ambil(r)], yaw, pitch })))
    if (kanan) dengan(r, a, () => pas(g, 0, 0, 384, 256, { models: [ambil(r)], yaw: -Q, pitch: 0.04 }))
    const L = i.lain?.r ?? r, b: Record<string, number> | undefined = i.lain ? (kanan ? { uLipat: 1, uRoda: 1, uDamar: 0.12 } : { uRoda: 1, uPintu: 1, uDamar: 0.12 }) : { uDamar: 1, uLiar: 0.7, uSayapLuar: 1 }
    dengan(L, b, () => [[0.75, 0.22], [i.id === 'walet-damar' ? Math.PI - 0.6 : Math.PI + 0.6, 0.3]].forEach(([yaw, pitch], k) => pas(g, k * 384, 512, 384, 256, { models: [ambil(L)], yaw, pitch })))
    const cv = kanvas(1536, 1536), o = cv.getContext('2d')!; o.imageSmoothingEnabled = false; o.drawImage(kecil, 0, 0, 1536, 1536); return cv.toDataURL('image/png')
  },
  /** foto dengan pusat dan angka tertentu */
  dekat(id: string, titik: [number, number, number], yaw: number, pitch: number, zoom: number, a?: Record<string, number>, t = 0.3, w = 640, h = 360) { const r = cari(id)[1], m = ambil(r), q = m.root.children[0], was = q.position.clone(), cv = kanvas(w, h); q.position.set(-titik[0], -titik[1], -titik[2]).multiplyScalar(q.scale.x); dengan(r, a, () => shoot(gl, cv.getContext('2d')!, 0, 0, w, h, { models: [m], yaw, pitch, zoom }, t)); q.position.copy(was); return cv.toDataURL('image/png') } })
document.body.dataset.ready = '1'
