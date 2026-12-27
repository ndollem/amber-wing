// Pemutar cutscene manga: lembar dibuka panel demi panel mengikuti suara narator. Dipasang lewat setCutscenePlayer; adegan yang belum `siap` tetap memakai teks.
import { currentLang } from '../i18n'
import { logo } from '../logo'
import { hush } from '../sound'
import { setCutscenePlayer, type CutsceneHost } from './cutscene'
import { LINES, type Code } from './naskah.gen'
import { spokenIn } from './ucapan'
import { at, readList, type Versi } from './bahan'
import { fetchGerak, prepareGerak, showGerak, warmGerak, setSuara } from './manga-gerak'
import { late, makeClock, sound } from './manga-jam'
import { covers, panelAt, shotAt, subtitleAt, type Daftar, type Panel, type Titik } from './manga-kamera'

/** semua bahan ada di folder ini di sebelah index.html; dibuat oleh tools/ambil-manga.py */
const LIST = 'manga/daftar-cutscene.json', DARK = '#0d0c18'
let list: Daftar | null = null
/** baca daftarnya sekali; tanpa daftar (atau dibuka dari berkas lokal) semua adegan memakai teks */
export async function loadManga() {
  if (list) return
  const d = await readList<Daftar & { bahan?: Versi; suara?: { en?: string } }>(LIST); if (d?.versi !== 1) return
  list = d; setSuara(d.suara); const at = (id: string) => { const a = d.cutscene[id]; return a?.siap && (a.paket || !a.gerak) ? a : null }; setCutscenePlayer(h => { const a = at(h.id); return !a ? null : a.paket ? showGerak(h, a.paket) : show(h, d) }, id => !!at(id))
}

/** unduh ke HP saja, untuk adegan yang masih jauh. Selesai saat semuanya ada */
export const fetchManga = async (id: string) => { const a = list?.cutscene[id]; if (a?.siap && a.paket) await fetchGerak(a.paket) }
/** siapkan adegan yang akan diputar: ambil bahannya. soon = sebentar lagi, jadi mesin gambarnya juga disiapkan */
export const warmManga = (id: string, soon = false) => { const a = list?.cutscene[id]; if (!a?.siap || !a.paket) return Promise.resolve(); if (soon) prepareGerak(a.paket).catch(() => {}); return warmGerak(a.paket) }
export { dropGerak as dropManga, holding, melt } from './manga-gerak'

/** baris radio ini sudah diucapkan di adegan itu, jadi tidak perlu terdengar dua kali */
export const saidInManga = (id: string, code: Code) => { const a = list?.cutscene[id]; return !!a && spokenIn(LINES[code][1], a.panel.flatMap(p => p.subtitle.map(s => s.id))) }

const url = (png: string) => png.replace(/\.png$/, '.webp')
const image = (src: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(src)); i.src = at(src) })
/** lembar berisi banyak panel, dibuka satu per satu */
async function show({ id, root, signal, free }: CutsceneHost, d: Daftar) {
  const a = d.cutscene[id], canvas = document.createElement('canvas'), text = document.createElement('p'), title = document.createElement('p'), g = canvas.getContext('2d')!
  canvas.className = 'mg-page'; text.className = 'mg-text'; root.className += ' mg'; title.className = 'mg-title'; title.append(logo()); title.style.opacity = '0'; root.append(canvas, title, text)
  // lembar pertama dan semua suara ditunggu; lembar lain menyusul. Gagal = janji ditolak, dan adegan tampil sebagai teks
  const sheets: (HTMLImageElement | undefined)[] = [], loading = a.gambar.map(s => image(url(s.berkas)))
  loading.forEach((p, i) => p.then(m => { sheets[i] = m }, () => {}))
  const [voices] = await Promise.race([Promise.all([Promise.all(a.audio.map(r => sound(r.berkas, signal))), loading[0]]), late(12000)])
  if (signal.aborted) return
  hush(true); document.body.classList.add('ms-manga')
  signal.addEventListener('abort', () => { hush(false); document.body.classList.remove('ms-manga') })

  // lembar yang belum selesai dimuat: berhenti sebentar, jangan melompat
  const clock = makeClock({ root, signal, voices, audio: a.audio, panel: a.panel, lama: a.lama, free, wait: t => { const p = a.panel[panelAt(a, t)]; return p.gambar === undefined || sheets[p.gambar] ? null : loading[p.gambar].catch(() => { sheets[p.gambar!] = sheets[0] }) } })

  // --- gambar
  const path = (b: Titik[], w: number, h: number) => { g.beginPath(); b.forEach(([x, y], i) => (i ? g.lineTo : g.moveTo).call(g, (x / 100) * w, (y / 100) * h)); g.closePath() }
  const size = (i: number): [number, number] => { const s = sheets[i] ?? sheets[0]!; return [s.naturalWidth, s.naturalHeight] }
  /** tutupi panel yang belum tayang, sampai menutup garis tepinya */
  function cover(p: Panel, w: number, h: number, alpha = 1) { g.globalAlpha = alpha; path(p.bentuk!, w, h); g.fillStyle = g.strokeStyle = DARK; g.lineWidth = w * 0.006; g.lineJoin = 'round'; g.fill(); g.stroke(); g.globalAlpha = 1 }
  function draw() {
    const t = clock.t, dpr = Math.min(2, devicePixelRatio || 1), W = Math.round(innerWidth * dpr), H = Math.round(innerHeight * dpr); if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H }
    const s = shotAt(a, t, size, W, H), p = a.panel[s.panel]
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = s.view ? DARK : '#000'; g.fillRect(0, 0, W, H)
    if (s.view) {
      const sheet = sheets[p.gambar!] ?? sheets[0]!, w = sheet.naturalWidth, h = sheet.naturalHeight, k = s.view.k
      g.setTransform(k, 0, 0, k, W / 2 - s.view.x * k, H / 2 - s.view.y * k); g.imageSmoothingEnabled = k < 1; g.drawImage(sheet, 0, 0)
      const { seen, hidden } = covers(d, id, a.gambar[p.gambar!].berkas, s.panel)
      for (const o of seen) if (o !== p) cover(o, w, h, 0.5) // yang sudah lewat diredupkan
      for (const o of hidden) cover(o, w, h)
      if (s.open < 1) wipe(p, w, h, s.open)
    } else ending(W, H, (t - p.mulai) / (p.selesai - p.mulai))
    if (s.black > 0) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = s.black; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.globalAlpha = 1 }
    const line = t < p.selesai + 0.4 ? subtitleAt(p, t)?.[currentLang()] ?? '' : ''; if (text.textContent !== line) text.textContent = line
  }
  /** panel dibuka: yang bundar dari tengah, yang lain disapu searah sisi miringnya */
  function wipe(p: Panel, w: number, h: number, open: number) {
    const [x, y, pw, ph] = p.kotak!.map((n, i) => (n / 100) * (i % 2 ? h : w)), b = p.bentuk!
    g.save(); g.beginPath(); g.rect(x - w, y - h, pw + 2 * w, ph + 2 * h)
    if (b.length > 12) g.arc(x + pw / 2, y + ph / 2, Math.max(0.1, (Math.max(pw, ph) / 2) * 1.05 * open), 0, 7)
    else { const lean = (((b[3]?.[0] ?? b[0][0]) - b[0][0]) / 100) * w, m = Math.abs(lean) + w * 0.01, edge = x - m + (pw + 2 * m) * open; g.moveTo(x - w * 0.5, y - h * 0.02); g.lineTo(edge, y - h * 0.02); g.lineTo(edge + lean, y + ph + h * 0.02); g.lineTo(x - w * 0.5, y + ph + h * 0.02); g.closePath() }
    g.clip('evenodd'); cover(p, w, h); g.restore()
  }
  /** layar_hitam penutup prolog: cincin amber mengecil, jarum radio meredup, lalu judul */
  function ending(W: number, H: number, u: number) {
    const close = Math.min(1, u / 0.62), q = Math.max(2, Math.round(H / 180))
    if (close < 1) { const r = H * 0.34 * (1 - close) ** 0.8; g.fillStyle = '#ffb03a'; for (let i = 0; i < 240; i++) { const n = (i / 240) * 6.2832; g.fillRect(Math.round((W / 2 + Math.cos(n) * r) / q) * q, Math.round((H * 0.42 + Math.sin(n) * r) / q) * q, q, q) } g.globalAlpha = (1 - close) * 0.8; g.fillStyle = '#ffd766'; g.fillRect(Math.round(W / 2 - H * 0.12), Math.round(H * 0.8), Math.round(H * 0.24), q); g.globalAlpha = 1 }
    title.style.opacity = String(Math.min(1, Math.max(0, (u - 0.62) / 0.16)))
  }
  const still = new URLSearchParams(location.search).get('detik'); if (still !== null) { const t = Number(still); clock.freeze(t); await Promise.all(loading.map(p => p.catch(() => {}))); draw(); document.body.dataset.ready = JSON.stringify({ panel: a.panel[panelAt(a, t)].kode }); return new Promise<void>(() => {}) }
  clock.seek(0)
  // gagal menggambar: janji ditolak dan adegannya tampil sebagai teks, supaya pemain tidak terjebak di layar hitam
  await new Promise<void>((done, fail) => { signal.addEventListener('abort', () => done()); requestAnimationFrame(function frame(now) { if (signal.aborted) return; clock.tick(now); root.dataset.t = clock.t.toFixed(2); if (clock.t >= a.lama + 0.5) return done(); try { draw() } catch (e) { return fail(Object.assign(new Error(String(e)), { heard: a.panel.flatMap(q => q.subtitle).filter(s => s.mulai <= clock.t).map(s => s.id) })) } requestAnimationFrame(frame) }) })
}
