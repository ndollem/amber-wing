// Halaman pesawat dan benda, dipakai Fase 4, 5, dan 6: model yang bisa diputar, blueprint, dan lembar acuan. npm run fase4 / fase5 / fase6
import * as THREE from 'three'
import { bentukDari, gabung, rakit, type Rancangan } from './fase3/alat'
import { gambar, panggung, putar, senja, type Model, type Shot } from './panggung'
import { gerakDamar } from './fase4/damar'
import { WARNA_LOGO, gambarLogo } from './fase4/logo'
import type { Isi4, Tampilan } from './fase4/daftar'

export function halaman(FASE4: Isi4[], JUDUL4: Record<string, string>) {
const { shoot, blueprint, U, center } = panggung(), gl = new THREE.WebGLRenderer({ antialias: false, alpha: true }); gl.setPixelRatio(1)
const $ = <T extends Element>(q: string, r: ParentNode = document) => r.querySelector(q) as unknown as T
type A = Record<string, number>; type N = Record<string, { value: number }>
const utuh = (r: Rancangan) => { const { g, k } = bentukDari(r); return k ? gabung(g, k) : g }
/** benda besar dikecilkan supaya garis tepinya setebal pesawat */
const skala = (g: THREE.BufferGeometry) => { g.computeBoundingBox(); const s = g.boundingBox!.getSize(new THREE.Vector3()); return 20 / Math.max(20, s.x, s.y, s.z) }
const jadi = new Map<Rancangan, Model>(), ambil = (r: Rancangan) => { let m = jadi.get(r); if (!m) jadi.set(r, m = senja(() => { const g = utuh(r), root = rakit(U, r), out = center(root, g, skala(g)); root.userData.asal = root.position.clone(); return { root: out } })); return m }
const angka = (r: Rancangan) => ambil(r).root.children[0].userData.gerak as N | undefined
const diam = matchMedia('(prefers-reduced-motion: reduce)').matches, damar = (i: Isi4) => !!angka(i.tampilan[0].r)?.uDamar

const tombol = (l: string[], kelas: string) => `<div class="pick ${kelas}">${l.map((n, k) => `<button type="button" aria-pressed="${!k}">${n}</button>`).join('')}</div>`
const petak = (l: { nama: string }[], jenis: string) => l.map((b, k) => `<figure><canvas data-${jenis}="${k}" role="img" aria-label="${b.nama}"></canvas><figcaption>${b.nama}</figcaption></figure>`).join('')
const misi = [...new Set(FASE4.map(i => i.misi))]
$('#pintas').innerHTML = FASE4.map(i => `<a href="#${i.id}">${i.nama}</a>`).join('')
$('#daftar').innerHTML = misi.map(m => `<h2 class="misi">Misi ${m}: ${JUDUL4[m]}</h2>` + FASE4.filter(i => i.misi === m).map(i => `<section id="${i.id}"><div class="head"><h3>${i.nama}<em>${i.tanda}</em></h3><span>${i.tempat}</span></div><div class="row"><div><div class="stage"><canvas></canvas></div>${i.tampilan.length > 1 ? tombol(i.tampilan.map(t => t.nama), 'tab') : ''}<div class="gerak">${damar(i) ? `<div class="pick aksi"><button type="button" aria-pressed="${!diam}">Contoh</button><button type="button" aria-pressed="false">Burner damar</button></div>` : ''}${i.geser ? i.geser.map(([n], k) => `<label>${n}<input type="range" data-g="${k}" min="0" max="100" value="0"></label>`).join('') + `<div class="pick aksi"><button type="button" aria-pressed="${!diam}">Contoh</button></div>` : ''}</div></div><div class="sheet"><canvas role="img" aria-label="Blueprint ${i.nama}"></canvas></div></div><p class="cerita">${i.cerita}</p><ul>${i.ciri.map(x => `<li>${x}</li>`).join('')}</ul>${i.foto ? `<img class="lembar" src="${i.foto}" alt="${i.nama}, sebelum dan sesudah">` : ''}${i.nyala ? `<p class="cerita">Dari kamera belakang: tidur, burner baru menyala, dan sudah liar.</p><div class="banding satu">${petak(i.nyala, 'nyala')}</div>` : ''}${i.banding ? `<div class="banding">${petak(i.banding, 'sisi')}</div>` : ''}</section>`).join('')).join('')

// logo Direktorat: besar di atas gelap dan terang, lalu ukuran kecil seperti di sirip jet
function lembarLogo() { const cv = document.createElement('canvas'), g = cv.getContext('2d')!; cv.width = 1200; cv.height = 620; g.fillStyle = WARNA_LOGO.gelap; g.fillRect(0, 0, 600, 480); g.fillStyle = '#e6eaef'; g.fillRect(600, 0, 600, 480); gambarLogo(g, 300, 240, 200, WARNA_LOGO.terang); gambarLogo(g, 900, 240, 200, WARNA_LOGO.gelap); g.fillStyle = '#1c1e39'; g.fillRect(0, 480, 1200, 140); let x = 90; for (const [r, p] of [[56, 7], [56, 4], [48, 2], [32, 1], [20, 1], [12, 1]]) { gambarLogo(g, x, 550, r, WARNA_LOGO.terang, p); x += r * 2 + 90 } return cv }
if (document.querySelector('#logo')) { const c = $<HTMLCanvasElement>('#logo canvas'), e = lembarLogo(); c.width = e.width; c.height = e.height; c.getContext('2d')!.drawImage(e, 0, 0) }

const stages: ReturnType<typeof putar>[] = [], tiap: ((dt: number) => void)[] = []
function stage(el: HTMLElement, isi: () => Model[], p: Partial<Shot>) { const s = putar(el, { models: [], yaw: 0.75, pitch: 0.26, ...p }); new IntersectionObserver(l => { s.seen = l[0].isIntersecting; if (s.seen && !s.shot.models.length) s.shot.models = isi(); s.dirty = true }, { rootMargin: '150px' }).observe(el); stages.push(s); return s }
const lihatNanti = (cv: HTMLCanvasElement, f: () => void) => { const o = new IntersectionObserver(l => { if (!l[0].isIntersecting) return; o.disconnect(); f() }, { rootMargin: '300px' }); o.observe(cv) }
const salin = (c: HTMLCanvasElement, e: HTMLCanvasElement) => { c.width = e.width; c.height = e.height; c.getContext('2d')!.drawImage(e, 0, 0) }
function pusat(r: Rancangan, d?: readonly number[]) { const q = ambil(r).root.children[0]; if (d) q.position.set(-d[0], -d[1], -d[2]).multiplyScalar(q.scale.x); else q.position.copy(q.userData.asal) }

for (const i of FASE4) {
  const root = $<HTMLElement>('#' + i.id), [yaw, pitch] = i.sudut ?? [0.75, 0.26], s = stage($('.stage', root), () => [ambil(i.tampilan[0].r)], { yaw, pitch }), tabs = [...root.querySelectorAll<HTMLButtonElement>('.tab button')], aksi = [...root.querySelectorAll<HTMLButtonElement>('.aksi button')], geser = [...root.querySelectorAll<HTMLInputElement>('[data-g]')], api = damar(i)
  let contoh = !diam, burner = false, t = 0, tampil: Tampilan = i.tampilan[0]; const tulis = () => { aksi[0]?.setAttribute('aria-pressed', String(contoh)); if (api) aksi[1].setAttribute('aria-pressed', String(burner)) }
  aksi[0]?.addEventListener('click', () => { contoh = !contoh; t = 0; if (!contoh) burner = false; tulis() }); if (api) aksi[1].addEventListener('click', () => { contoh = false; burner = !burner; tulis() })
  for (const g of geser) g.addEventListener('input', () => { contoh = false; tulis() })
  tabs.forEach((b, n) => b.addEventListener('click', () => { tampil = i.tampilan[n]; tabs.forEach((x, q) => x.setAttribute('aria-pressed', String(q === n))); s.shot.models = [ambil(tampil.r)]; const L = tampil.lihat; pusat(tampil.r, L?.[0]); Object.assign(s.shot, L ? { yaw: L[1], pitch: L[2], zoom: L[3] } : { yaw, pitch, zoom: undefined }); s.idle = L ? -9 : -3; s.dirty = true }))
  const g = new Map<Rancangan, ReturnType<typeof gerakDamar>>(), turun = i.tampilan.some(q => q.a?.uTegak), kunci = [...new Set(i.tampilan.flatMap(q => Object.keys(q.a ?? {})))]
  tiap.push(dt => {
    if (!s.seen || !s.shot.models.length) return; const n = angka(tampil.r); if (!n) return; t += dt; const kejar = (k: string, ke: number, w: number) => { if (n[k]) n[k].value += (ke - n[k].value) * Math.min(1, dt * w) }
    if (api) {
      const parkir = !!tampil.a?.uLipat || !!tampil.a?.uPintu, tegak = !!tampil.a?.uTegak; if (contoh) { const f = t % 16, b = !parkir && (tegak || f > 2.5 && f < 12.5); if (b !== burner) { burner = b; tulis() } }
      const q = g.get(tampil.r) ?? gerakDamar(n as never); g.set(tampil.r, q); q.ikuti(burner && !parkir, dt); if (turun) { n.uTarik.value = 0; if (tegak) n.uLiar.value = Math.min(n.uLiar.value, 0.12) }
      // jetnya ikut oleng ke arah tarikan
      const m = ambil(tampil.r).root.children[0]; m.rotation.z = -q.tarik * 0.13 * (tampil.lihat ? 0 : 1); m.rotation.y = -q.tarik * 0.05 * (tampil.lihat ? 0 : 1); if (i.ikut) kejar(i.ikut, burner && !parkir ? 1 : 0, 2.5)
    }
    for (const k of kunci) kejar(k, tampil.a?.[k] ?? 0, 1.6)
    i.geser?.forEach(([, k], j) => { if (contoh) geser[j].value = String(Math.round(50 - 50 * Math.cos(t * (0.8 - j * 0.17)))); kejar(k, k === 'uLentur' ? +geser[j].value / 50 - 1 : +geser[j].value / 100, 6) }); s.dirty = true
  })
  const cv = $<HTMLCanvasElement>('.sheet canvas', root); lihatNanti(cv, () => senja(() => blueprint(gl, cv, utuh(i.tampilan[0].r), ['Atas', 'Samping', 'Depan'])))
  root.querySelectorAll<HTMLCanvasElement>('canvas[data-sisi]').forEach(c => { const b = i.banding![+c.dataset.sisi!]; lihatNanti(c, () => salin(c, empat(b.r, b.a))) })
  root.querySelectorAll<HTMLCanvasElement>('canvas[data-nyala]').forEach(c => { const b = i.nyala![+c.dataset.nyala!]; lihatNanti(c, () => salin(c, nyala(b.r))) })
}
let last = performance.now(), waktu = 0
requestAnimationFrame(function kali(now) { requestAnimationFrame(kali); const dt = Math.min(0.1, (now - last) / 1000); if (dt < 1 / 32) return; last = now; waktu += dt; for (const f of tiap) f(dt); for (const s of stages) if (s.shot.models.length) gambar(gl, s, dt, waktu) })

// --- foto
/** jalankan f dengan angka tertentu di letak aslinya, lalu kembalikan semuanya */
function dengan<T>(r: Rancangan, a: A | undefined, f: () => T): T {
  const n = angka(r) ?? {}, q = ambil(r).root.children[0], lama = Object.fromEntries(Object.entries(n).map(([k, v]) => [k, v.value])), pos = q.position.clone(), rot = q.rotation.clone(), awal = r.gerak?.angka() as N | undefined
  for (const k in n) n[k].value = a?.[k] ?? awal?.[k]?.value ?? 0; q.position.copy(q.userData.asal); q.rotation.set(0, 0, 0)
  try { return f() } finally { for (const k in lama) n[k].value = lama[k]; q.position.copy(pos); q.rotation.copy(rot) }
}
/** gambar sekali, ukur, lalu besarkan sampai memenuhi petaknya */
const pas = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, s: Shot, t = 0.3) => { let zoom = 1; for (let k = 0; k < 3; k++) { shoot(gl, g, x, y, w, h, { ...s, bg: 'paper', zoom }, t); const d = g.getImageData(x, y, w, h).data; let q = 0; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const n = (j * w + i) * 4; if (d[n] < 250 || d[n + 2] < 215) q = Math.max(q, Math.abs(i - w / 2) / (w / 2), Math.abs(j - h / 2) / (h / 2)) } if (k < 2) zoom *= Math.min(1.8, 0.92 / Math.max(0.1, q)) } }
const kanvas = (w: number, h: number) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv }, Q = Math.PI / 2
function empat(r: Rancangan, a?: A) { const cv = kanvas(768, 512), g = cv.getContext('2d', { willReadFrequently: true })!; dengan(r, a, () => [[Q, 0.03], [0, 0.03], [Q, 1.5], [Math.PI, 0.16]].forEach(([yaw, pitch], k) => pas(g, (k % 2) * 384, (k >> 1) * 256, 384, 256, { models: [ambil(r)], yaw, pitch }))); return cv }
/** tidur, burner, dan liar dari kamera belakang */
function nyala(r: Rancangan) { const cv = kanvas(1440, 270), g = cv.getContext('2d')!; [{ uDamar: 0.05 }, { uDamar: 1, uLiar: 0.05, uSayap: 1, uSayapLuar: 1 }, { uDamar: 1, uLiar: 1, uTarik: 0.8, uSayap: 1, uSayapLuar: 1 }].forEach((a, k) => dengan(r, a as A, () => shoot(gl, g, k * 480, 0, 480, 270, { models: [ambil(r)], yaw: Math.PI, pitch: 0.24, zoom: 1.15 }, 0.3 + k * 0.37))); return cv }
const cari = (id: string): [Isi4, Tampilan] => { const [n, k] = id.split(':'), i = FASE4.find(x => x.id === n)!; return [i, i.tampilan[+(k ?? 0)]] }
const tri = (r: Rancangan) => Math.round(bentukDari(r).g.getAttribute('position').count * 2 / 3)
Object.assign(window, { logo: () => lembarLogo().toDataURL('image/png'), daftarFase4: () => FASE4.map(i => ({ id: i.id, segitiga: [...new Set(i.tampilan.map(t => tri(t.r)))], banding: i.banding?.length ?? 0, nyala: i.nyala?.length ?? 0 })),
  sisi: (id: string, k: number) => { const b = cari(id)[0].banding![k]; return empat(b.r, b.a).toDataURL('image/png') }, nyala: (id: string, k: number) => nyala(cari(id)[0].nyala![k].r).toDataURL('image/png'),
  /** lembar acuan 1536x1536: samping, serong depan, serong belakang, atas, lalu tampilan kedua yang berbeda bentuk atau dua sudut lagi */
  acuan(id: string) {
    const [i, t] = cari(id), kecil = kanvas(768, 768), g = kecil.getContext('2d', { willReadFrequently: true })!, a = { uDamar: 0.12, ...t.a }, L = i.tampilan.find(q => q !== t && (q.a || q.r !== t.r) && !q.lihat) ?? i.tampilan.find(q => q !== t && q.a)
    dengan(t.r, a, () => [[Q, 0.04], [0.75, 0.24], [Math.PI - 0.65, 0.3], [Q, 1.35]].forEach(([yaw, pitch], k) => pas(g, (k % 2) * 384, (k >> 1) * 256, 384, 256, { models: [ambil(t.r)], yaw, pitch })))
    const r = L?.r ?? t.r; dengan(r, L ? { uDamar: 0.12, ...L.a } : { ...a, uDamar: 1, uLiar: 0.7, uSayapLuar: 1, uLentur: 0.9, uNyala: 1, uTangan: 1 }, () => (L ? [[0.75, 0.22], [Math.PI - 0.6, 0.3]] : [[0, 0.06], [Math.PI, 0.2]]).forEach(([yaw, pitch], k) => pas(g, k * 384, 512, 384, 256, { models: [ambil(r)], yaw, pitch })))
    const cv = kanvas(1536, 1536), o = cv.getContext('2d')!; o.imageSmoothingEnabled = false; o.drawImage(kecil, 0, 0, 1536, 1536); return cv.toDataURL('image/png')
  },
  /** foto dengan pusat dan angka tertentu; id boleh "nama:nomor tampilan" */
  dekat(id: string, titik: [number, number, number], yaw: number, pitch: number, zoom: number, a?: A, t = 0.3, w = 640, h = 360) { const r = cari(id)[1].r, m = ambil(r), cv = kanvas(w, h); dengan(r, a, () => { pusat(r, titik); shoot(gl, cv.getContext('2d')!, 0, 0, w, h, { models: [m], yaw, pitch, zoom }, t) }); return cv.toDataURL('image/png') } })
document.body.dataset.ready = '1'
}
