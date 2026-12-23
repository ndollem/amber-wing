// Pemutar cutscene manga: lembar dibuka panel demi panel mengikuti suara narator. Dipasang lewat setCutscenePlayer; adegan yang belum `siap` tetap memakai teks.
import { currentLang } from '../i18n'
import { hush, prefs } from '../sound'
import { setCutscenePlayer, type CutsceneHost } from './cutscene'
import { covers, panelAt, shotAt, subtitleAt, type Daftar, type Panel, type Titik } from './manga-kamera'

/** semua bahan ada di folder ini di sebelah index.html; dibuat oleh tools/ambil-manga.py */
const LIST = 'manga/daftar-cutscene.json', DARK = '#0d0c18'
let list: Daftar | null = null
/** baca daftarnya sekali; tanpa daftar (atau dibuka dari berkas lokal) semua adegan memakai teks */
export async function loadManga() {
  if (list) return
  try { const r = await fetch(LIST); if (!r.ok) return; const d = await r.json() as Daftar; if (d.versi === 1) { list = d; setCutscenePlayer(h => (d.cutscene[h.id]?.siap ? show(h, d) : null)) } } catch { /* pakai teks */ }
}

const url = (png: string) => png.replace(/\.png$/, '.webp')
const image = (src: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(src)); i.src = src })
/** dimuat utuh dulu sebagai blob: melompat ke tengah rekaman gagal kalau servernya tidak mendukung permintaan sebagian */
async function sound(src: string, signal: AbortSignal) {
  const r = await fetch(src, { signal }); if (!r.ok) throw new Error(src)
  const u = URL.createObjectURL(await r.blob()), v = new Audio(); signal.addEventListener('abort', () => URL.revokeObjectURL(u))
  await new Promise<void>((ok, no) => { v.addEventListener('loadedmetadata', () => ok(), { once: true }); v.onerror = () => no(new Error(src)); v.src = u; v.load() }); return v
}
const late = (ms: number) => new Promise<never>((_, no) => setTimeout(() => no(new Error('terlalu lama')), ms))

async function show({ id, root, signal }: CutsceneHost, d: Daftar) {
  const a = d.cutscene[id], canvas = document.createElement('canvas'), text = document.createElement('p'), g = canvas.getContext('2d')!
  canvas.className = 'mg-page'; text.className = 'mg-text'; root.className += ' mg'; root.append(canvas, text)
  // lembar pertama dan semua suara ditunggu; lembar lain menyusul. Gagal = janji ditolak, dan adegan tampil sebagai teks
  const sheets: (HTMLImageElement | undefined)[] = [], loading = a.gambar.map(s => image(url(s.berkas)))
  loading.forEach((p, i) => p.then(m => { sheets[i] = m }, () => {}))
  const [voices] = await Promise.race([Promise.all([Promise.all(a.audio.map(r => sound(r.berkas, signal))), loading[0]]), late(12000)])
  if (signal.aborted) return
  hush(true); document.body.classList.add('ms-manga')
  signal.addEventListener('abort', () => { hush(false); document.body.classList.remove('ms-manga'); for (const v of voices) v.pause() })

  // --- jam: ikut suara yang sedang diputar, dan berjalan sendiri di jeda antar rekaman atau kalau suara tidak boleh diputar
  let t = 0, last = performance.now(), mute = false, playing = -1
  const voiceAt = (at: number) => { let k = -1; a.audio.forEach((r, i) => { if (r.mulai <= at + 0.01) k = i }); return k }
  const seek = (at: number) => {
    t = at; voices.forEach(v => v.pause()); playing = -1; const k = voiceAt(at); if (k < 0 || mute) return
    const v = voices[k], pos = at - a.audio[k].mulai; if (pos >= v.duration) return
    v.currentTime = pos; v.volume = prefs.sfxOn ? Math.min(1, prefs.sfx * 1.1) : 0; playing = k; v.play().catch(() => { mute = true; playing = -1 })
  }
  const tick = (now: number) => {
    const dt = Math.min(0.25, (now - last) / 1000); last = now; if (document.hidden) return
    const v = playing >= 0 ? voices[playing] : null
    if (v && !v.ended) { if (!v.paused) t = a.audio[playing].mulai + v.currentTime } else { t += dt; const k = voiceAt(t); if (!mute && k !== playing && k >= 0 && t - a.audio[k].mulai < 0.5) seek(a.audio[k].mulai) }
    // lembar yang belum selesai dimuat: berhenti sebentar, jangan melompat
    const p = a.panel[panelAt(a, t)]; if (p.gambar !== undefined && !sheets[p.gambar]) { if (v) v.pause(); t = p.mulai; loading[p.gambar].then(() => { if (!signal.aborted && v?.paused) seek(p.mulai) }, () => { sheets[p.gambar!] = sheets[0] }) }
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) voices.forEach(v => v.pause()); else { last = performance.now(); seek(t) } }, { signal })
  // sentuhan singkat = panel berikutnya; tahan = lewati semuanya (diurus cutscene.ts)
  let down = 0; root.addEventListener('pointerdown', () => { down = performance.now() }, { signal })
  const next = () => { const i = panelAt(a, t); if (i + 1 < a.panel.length) seek(a.panel[i + 1].mulai); else t = a.lama + 9 }
  root.addEventListener('click', () => { if (performance.now() - down < 350) next() }, { signal })
  addEventListener('keydown', e => { if (e.repeat) return; if (['Space', 'Enter', 'ArrowRight'].includes(e.code)) { e.preventDefault(); next() } if (e.code === 'Escape') t = a.lama + 9 }, { signal })

  // --- gambar
  const path = (b: Titik[], w: number, h: number) => { g.beginPath(); b.forEach(([x, y], i) => (i ? g.lineTo : g.moveTo).call(g, (x / 100) * w, (y / 100) * h)); g.closePath() }
  const size = (i: number): [number, number] => { const s = sheets[i] ?? sheets[0]!; return [s.naturalWidth, s.naturalHeight] }
  /** tutupi panel yang belum tayang, sampai menutup garis tepinya */
  function cover(p: Panel, w: number, h: number, alpha = 1) { g.globalAlpha = alpha; path(p.bentuk!, w, h); g.fillStyle = g.strokeStyle = DARK; g.lineWidth = w * 0.006; g.lineJoin = 'round'; g.fill(); g.stroke(); g.globalAlpha = 1 }
  function draw() {
    const dpr = Math.min(2, devicePixelRatio || 1), W = Math.round(innerWidth * dpr), H = Math.round(innerHeight * dpr); if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H }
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
    else { g.globalAlpha = Math.min(1, (u - 0.62) / 0.16); g.fillStyle = '#ffd766'; g.font = `700 ${Math.round(Math.min(H * 0.2, W * 0.1))}px ui-monospace, Menlo, Consolas, monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('AMBER WING', W / 2, H * 0.44); g.globalAlpha = 1 }
  }
  const still = new URLSearchParams(location.search).get('detik'); if (still !== null) { mute = true; t = Number(still); await Promise.all(loading.map(p => p.catch(() => {}))); draw(); document.body.dataset.ready = JSON.stringify({ panel: a.panel[panelAt(a, t)].kode }); return new Promise<void>(() => {}) }
  seek(0)
  await new Promise<void>(done => { signal.addEventListener('abort', () => done()); requestAnimationFrame(function frame(now) { if (signal.aborted) return; tick(now); root.dataset.t = t.toFixed(2); if (t >= a.lama + 0.5) return done(); draw(); requestAnimationFrame(frame) }) })
}
