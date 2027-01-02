// Pemutar panel bergerak: satu ilustrasi per panel dengan kamera, hujan, cahaya, dan transisi.
// Mesin gambarnya milik sesi manga (manga/gerak/pemutar.js) dan dipakai apa adanya. Ia diambil bersama bahannya oleh tools/ambil-manga.py,
// jadi gerak atau transisi baru di sana langsung berlaku tanpa mengubah game. Berkas ini hanya mengurus waktu, suara, teks, dan kegagalan.
import { tertahan } from '../layar'
import { currentLang, onLang, t, type Lang } from '../i18n'
import { beep, buzz, hiss, hush } from '../sound'
import { HENTI } from './henti'
import { hitungan } from './hitungan'
import { logo } from '../logo'
import type { CutsceneHost } from './cutscene'
import { get, relax, release, retry, status } from './bahan'
import { makeClock, sound } from './manga-jam'

interface PanelGerak { kode: string; mulai: number; selesai: number; subtitle: { mulai: number; id: string; en: string }[]; /** judul besar mulai detik t sejak panel mulai */ judul?: { t: number; teks: string }; /** desis siaran radio: kerasnya pada detik t. pilihan = hanya percobaan di halaman contoh, tidak dibunyikan di game */ desis?: { kunci: { t: number; v: number }[]; pilihan?: boolean }; [k: string]: unknown }
/** dibuat tools/ambil-manga.py dari gerak.json dan daftar-cutscene.json */
export interface Paket { mesin: string; lama: number; gambar: Record<string, string>; /** gambar-gambarnya digabung: tiap isi = [nama, mulai, panjang] di dalam berkasnya */ kotak?: { berkas: string; besar: number; isi: [string, number, number][] }[]; audio: { berkas: string; mulai: number }[]; /** keras suara narator, 20 angka per detik */ amplop: number[]; panel: PanelGerak[] }
interface Mesin { siap: Promise<unknown>; /** mengembalikan nomor panel yang digambar */ gambar(panel: PanelGerak[], t: number): number }
/** narator bahasa lain untuk adegan yang sama. Gambarnya tidak berubah: `waktu` memetakan detik suara ke detik gambar. Dibuat tools/suara-en.py */
interface Suara { audio: { berkas: string; mulai: number }[]; lama: number; amplop: number[]; /** [detik suara, id, en] */ baris: [number, string, string][]; waktu: [number, number][] }
type BuatMesin = (kanvas: HTMLCanvasElement, gambar: Record<string, string>, amplop: number[]) => Mesin

/** bagian ukuran kanvas saat gambarnya tersendat, bertahap */
const SOFT = [0.7, 0.5]

const engines = new Map<string, Promise<BuatMesin>>()
/** isi berkasnya dijalankan sebagai skrip sebaris, sama seperti game ini sendiri */
function engine(src: string) {
  let p = engines.get(src)
  if (!p) {
    p = get(src).then(async b => { const s = document.createElement('script'); s.textContent = await b.text(); document.head.append(s); s.remove(); const make = (globalThis as unknown as { PemutarGerak?: BuatMesin }).PemutarGerak; if (!make) throw new Error('mesin tidak terpasang'); return make })
    engines.set(src, p); p.catch(() => engines.delete(src))
  }
  return p
}

// --- suara menurut bahasa. Hanya bahasa yang sedang dipilih yang diunduh; ganti bahasa berlaku di adegan berikutnya
let lain: Partial<Record<Lang, string>> = {}, others: Partial<Record<Lang, Promise<Record<string, Suara>>>> = {}; const ready = new Map<string, Suara>()
/** letak daftar suara tiap bahasa, dari daftar cutscene. Bahasa yang tidak ada di sini memakai suara Indonesia */
export const setSuara = (s: Partial<Record<Lang, string>> = {}) => { lain = s; others = {}; ready.clear() }
async function voiceOf(src: string, lang: Lang, now: boolean) {
  const f = lain[lang]; if (!f) return null
  const all = await (others[lang] ??= get(f, now).then(async b => JSON.parse(await b.text()) as Record<string, Suara>).catch(e => { delete others[lang]; throw e })), v = all[src]; if (v) ready.set(`${lang} ${src}`, v); return v ?? null
}
/** jam suara ke jam gambar: lewat semua titik, dan lajunya berubah halus di antara titik, supaya gerak tidak tersentak di batas panel */
export function petakan(titik: [number, number][]) {
  const n = titik.length, d = titik.slice(1).map((p, i) => (p[1] - titik[i][1]) / (p[0] - titik[i][0])), m = titik.map((_, i) => { if (!i) return d[0]; if (i === n - 1) return d[n - 2]; const a = titik[i][0] - titik[i - 1][0], b = titik[i + 1][0] - titik[i][0]; return (3 * (a + b)) / ((2 * b + a) / d[i - 1] + (b + 2 * a) / d[i]) }) // rata-rata harmonik: tidak pernah mundur
  const ke = (t: number) => { if (t <= titik[0][0]) return titik[0][1]; if (t >= titik[n - 1][0]) return titik[n - 1][1] + t - titik[n - 1][0]; let i = 0; while (titik[i + 1][0] <= t) i++; const h = titik[i + 1][0] - titik[i][0], u = (t - titik[i][0]) / h, v = u * u, w = v * u; return (2 * w - 3 * v + 1) * titik[i][1] + (w - 2 * v + u) * h * m[i] + (3 * v - 2 * w) * titik[i + 1][1] + (w - v) * h * m[i + 1] }
  return { ke, /** detik suara saat gambarnya sampai di g */ dari(g: number) { let a = titik[0][0], b = titik[n - 1][0]; if (g <= titik[0][1]) return a; for (let k = 0; k < 40; k++) { const c = (a + b) / 2; if (ke(c) < g) a = c; else b = c } return b } }
}

const asData = (b: Blob) => new Promise<string>((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result as string); r.onerror = () => no(r.error); r.readAsDataURL(b) })
const load = (url: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('gambar')); i.src = url })
const packs = new Map<string, Paket>()
const reading = new Map<string, Promise<Paket>>()
/** isi satu adegan. Selalu benda yang sama untuk semua peminta, karena alamat gambarnya diisi belakangan */
function pack(src: string, now: boolean) {
  let w = reading.get(src); if (w) { if (now) void get(src); return w }
  w = get(src, now).then(async b => { const p = JSON.parse(await b.text()) as Paket; if (reading.get(src) === w) packs.set(src, p); return p }); reading.set(src, w); w.catch(() => reading.delete(src)); return w
}
/** semua berkas sebuah adegan, sejauh yang sudah diketahui */
const files = (src: string, lang: Lang = currentLang()) => { const p = packs.get(src), v = ready.get(`${lang} ${src}`), f = lain[lang]; return p ? [src, p.mesin, ...(f ? [f] : []), ...(v ?? (f ? { audio: [] } : p)).audio.map(a => a.berkas), ...(p.kotak?.map(k => k.berkas) ?? [])] : [src] }

/** unduh saja, lalu lepaskan dari memori: untuk adegan yang masih jauh */
export async function fetchGerak(src: string) { await pack(src, false); await voiceOf(src, currentLang(), false); for (const f of files(src)) await get(f, false); release(files(src), true) }

/** gambar yang sudah dibongkar. Disimpan supaya browser tidak mengurainya dua kali */
const images = new Map<string, HTMLImageElement[]>(), warm = new Map<string, Promise<void>>()
/** adegan yang sedang ditunggu: dikerjakan secepatnya. Yang lain mengalah pada penerbangan */
const hot = new Set<string>()
/** beri alamat ke tiap gambar di kotak-kotaknya. Potongannya menunjuk ke kotak yang sama, jadi memorinya tidak dobel */
async function unbox(src: string, p: Paket, list: HTMLImageElement[]) {
  let plain = true
  await Promise.all(p.kotak!.map(async k => {
    const all = await get(k.berkas, hot.has(src)); if (all.size !== k.besar) throw new Error(`${k.berkas} tidak utuh`)
    const one = async ([name, from, long]: [string, number, number]) => {
      const cut = all.slice(from, from + long, 'image/webp'); let url = plain ? URL.createObjectURL(cut) : await asData(cut), i = await load(url).catch(() => null)
      if (!i) { plain = false; URL.revokeObjectURL(url); url = await asData(cut); i = await load(url) } // halaman yang melarang alamat blob untuk gambar
      p.gambar[name] = url; list.push(i)
    }
    const left = [...k.isi]; while (left.length) if (hot.has(src)) await Promise.all(left.splice(0).map(one)); else { await one(left.shift()!); await new Promise(r => setTimeout(r, 30)) } // satu per satu selama terbang
  }))
}
/** lepaskan sebuah adegan dari memori. Kalau diputar lagi, diambil dari simpanan HP */
function forgetImages(src: string, p: Paket) { release([...files(src, 'id'), ...files(src, 'en')].filter(f => f !== p.mesin && !Object.values(lain).includes(f))); images.delete(src); warm.delete(src); hot.delete(src); packs.delete(src); reading.delete(src); if (p.kotak) for (const k in p.gambar) { if (p.gambar[k].startsWith('blob:')) URL.revokeObjectURL(p.gambar[k]); p.gambar[k] = '' } }

/** tahap 1, jauh sebelum adegannya: ambil semua berkasnya */
export const warmGerak = (src: string) => fetchAll(src).catch(() => {})
function fetchAll(src: string) {
  let w = warm.get(src); if (w) return w
  w = (async () => {
    const p = await pack(src, hot.has(src)); await voiceOf(src, currentLang(), hot.has(src)); const list: HTMLImageElement[] = []; images.set(src, list); for (const f of files(src)) void get(f, hot.has(src))
    if (p.kotak) await unbox(src, p, list); else await Promise.all(Object.values(p.gambar).map(async f => { list.push(await load(f)) }))
  })()
  warm.set(src, w); w.catch(() => { if (warm.get(src) === w) { warm.delete(src); images.delete(src) } }); return w
}
/** pemain akan segera melihat adegan ini: dahulukan */
function hurry(src: string) { hot.add(src); for (const f of files(src)) void get(f) }
interface Siap { p: Paket; /** null = suara Indonesia, jam gambar dan jam suara sama */ v: Suara | null; m: Mesin; voices: HTMLAudioElement[]; canvas: HTMLCanvasElement; life: AbortController }
let next: { src: string; lang: Lang; life: AbortController; made: Promise<Siap> } | null = null
/** tahap 2, sesaat sebelum adegannya: mesin gambar dan suaranya disiapkan, supaya adegan bisa dimulai seketika. Hanya satu yang disiapkan pada satu waktu */
export function prepareGerak(src: string) {
  const lang = currentLang(); if (next?.src === src && next.lang === lang) return next.made
  dropGerak(); const life = new AbortController(), canvas = document.createElement('canvas'); canvas.className = 'mg-gerak'
  const made = (async () => {
    hurry(src); const p = await pack(src, true), v = await voiceOf(src, lang, true); hurry(src); await fetchAll(src); await Promise.all((images.get(src) ?? []).map(i => i.decode().catch(() => {}))) // diurai di luar jalur utama, supaya jet tidak tersendat
    const make = await engine(p.mesin); if (life.signal.aborted) throw new Error('dibatalkan')
    const m = make(canvas, p.gambar, v ? amplopGambar(v, p.lama) : p.amplop), [voices] = await Promise.all([Promise.all((v ?? p).audio.map(a => sound(a.berkas, life.signal))), m.siap]); return { p, v, m, voices, canvas, life }
  })()
  const mine = { src, lang, life, made }; next = mine; made.catch(() => { if (next === mine) next = null }); return made
}
/** keras suara bahasa lain, disusun menurut jam gambar: mulut dan cahaya yang mengikutinya tetap pas */
function amplopGambar(v: Suara, lama: number) { const { dari } = petakan(v.waktu); return Array.from({ length: Math.ceil(lama * 20) + 2 }, (_, k) => v.amplop[Math.round(dari(k / 20) * 20)] ?? 0) }
const free3D = (c: HTMLCanvasElement) => c.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext()
/** lepaskan yang sudah disiapkan tetapi tidak jadi diputar */
export function dropGerak() { const n = next; next = null; if (!n) return; n.life.abort(); n.made.then(s => free3D(s.canvas), () => {}) }

/** keras desis radio pada detik t, dengan pasang surut pelan seperti siaran jauh */
export function hissAt(panel: PanelGerak[], t: number) {
  let p = panel[0]; for (const x of panel) if (x.mulai <= t) p = x
  const d = p.desis; if (!d || d.pilihan || !d.kunci.length) return 0
  const u = t - p.mulai; let a = d.kunci[0], b = a; for (const k of d.kunci) if (k.t <= u) a = b = k; else { b = k; break }
  return (a.v + (b.t > a.t ? ((b.v - a.v) * (u - a.t)) / (b.t - a.t) : 0)) * (0.8 + 0.2 * Math.sin(t * 2.1) * Math.sin(t * 5.3))
}

/** gambar terakhir sebuah adegan, dilebur ke permainan yang sudah berjalan di bawahnya */
let ghost: HTMLElement | null = null
/** gambar terakhir sebuah adegan masih ditahan, menutup pergantian dunia ke misi berikutnya */
export const holding = () => !!ghost
export const melt = () => { const g = ghost; ghost = null; if (!g) return; requestAnimationFrame(() => requestAnimationFrame(() => g.classList.add('off'))); setTimeout(() => g.remove(), 1100) }

/** tahan salinan gambar terakhir sebuah kanvas di atas permainan. stay = sampai adegan berikutnya menutupinya, kalau tidak langsung dilebur. Panggil tepat sesudah kanvasnya digambar */
export function tahan(canvas: HTMLCanvasElement, root: HTMLElement, stay = false, cls = 'mg-gerak') {
  const g = document.createElement('div'), c = document.createElement('canvas'); c.width = canvas.width; c.height = canvas.height; c.getContext('2d')!.drawImage(canvas, 0, 0); c.className = cls; c.style.cssText = canvas.style.cssText
  ghost?.remove(); g.className = 'mg-ghost'; g.append(c); ghost = g; root.parentElement?.before(g); if (!stay) melt(); else setTimeout(() => { if (ghost === g) melt() }, 30000)
}

export async function showGerak({ id, root, signal, free, stay, strict, skip }: CutsceneHost, src: string) {
  // panggungnya tembus pandang sampai gambar pertama siap: yang terlihat selama menunggu adalah permainan yang berhenti, bukan layar hitam
  const stage = document.createElement('div'), text = document.createElement('p'), title = document.createElement('p'), wait = document.createElement('p')
  stage.className = 'mg-stage'; text.className = 'mg-text'; wait.className = 'mg-text mg-wait'; title.className = 'mg-title'; root.className += ' mg'; title.append(logo()); title.style.opacity = '0'; root.append(stage, wait)
  // bahannya bisa puluhan MB: tunggu selama unduhannya masih maju. Kalau putus, pemain yang memilih: coba lagi, baca teksnya, atau lewati
  const { p, v, m, voices, canvas, life } = await new Promise<Siap>((ok, no) => {
    const t0 = performance.now(), bar = document.createElement('i'), note = document.createElement('div'), says = document.createElement('p'), row = document.createElement('div'), label = document.createElement('span'); bar.className = 'mg-bar'; note.className = 'mg-net'; note.hidden = true; row.className = 'mg-row'; let mood = '', lang = ''
    const button = (f: () => void) => { const b = document.createElement('button'); b.type = 'button'; b.addEventListener('pointerdown', e => e.stopPropagation()); b.addEventListener('click', e => { e.stopPropagation(); f() }); row.append(b); return b }
    const redo = button(() => { retry(files(src)); mood = '' }), read = button(() => no(new Error('pemain memilih teks'))), pass = button(skip); redo.className = 'go'; note.append(says, row); wait.append(label, bar)
    const mb = (n: number) => (n / 1e6).toFixed(1).replace('.', currentLang() === 'id' ? ',' : '.')
    const id = window.setInterval(() => {
      const s = status(files(src)), now = performance.now(), known = s.all > 0 && packs.has(src), next = s.failed ? 'putus' : now - t0 > 10000 ? 'lambat' : ''
      if (s.failed && strict) return no(new Error('jaringan putus')) // adegan di tengah misi punya penggantinya sendiri di permainan
      if (now - t0 > 1200) { label.textContent = known ? `${t('story.loading')} ${Math.floor((s.got / s.all) * 100)}%  ${mb(s.got)} / ${mb(s.all)} MB` : `${t('story.loading')}…`; bar.style.setProperty('--isi', `${known ? (s.got / s.all) * 100 : 0}%`) }
      if (next === mood && lang === currentLang()) return
      mood = next; lang = currentLang(); note.hidden = !mood || (mood === 'lambat' && !!strict); if (!note.hidden && !note.isConnected) root.append(note)
      says.textContent = t(mood === 'putus' ? 'net.lost' : 'net.slow'); redo.hidden = mood !== 'putus'; redo.textContent = t('net.retry'); read.textContent = t('net.text'); pass.textContent = t('story.skip')
    }, 250)
    signal.addEventListener('abort', () => { clearInterval(id); no(new Error('dilewati')) })
    prepareGerak(src).then(ok, no).finally(() => { clearInterval(id); note.remove() })
  }).catch(e => { root.querySelector('.mg-net')?.remove(); dropGerak(); hot.delete(src); relax(files(src)); throw e }) // tidak jadi ditunggu: sisanya kembali mengalah
  if (signal.aborted) return // dilewati sebelum mulai: yang sudah disiapkan disimpan untuk kali berikutnya
  next = null; wait.remove(); stage.append(canvas, title, text); hush(true); let cover = 0, failed = false
  signal.addEventListener('abort', () => {
    clearTimeout(cover); hush(false); hiss(0); document.body.classList.remove('ms-manga')
    // salin gambar terakhir ke atas permainan, lalu lebur. Mesinnya baru dilepas sesudah itu
    if (!failed && !lost && canvas.width) try {
      draw(); tahan(canvas, root, stay)
    } catch { /* tanpa peleburan */ }
    life.abort(); free3D(canvas); forgetImages(src, p)
  })
  let lost = false; canvas.addEventListener('webglcontextlost', () => { lost = true }, { signal })
  const jam = v && petakan(v.waktu), lama = v?.lama ?? p.lama, berhenti = (HENTI[id] ?? []).flatMap(h => { const q = h.sebelum ? p.panel.find(q => q.subtitle[0]?.id === h.sebelum) : null; if (h.sebelum && !q) return []; if (h.diam && q) { const a = q.mulai + 0.35, t = jam ? jam.dari(a) : a, z = (v ? v.baris.find(b => b[1] === h.sebelum)?.[0] ?? t : q.subtitle[0].mulai) - 0.15; return z > t ? [{ ...h, g: a, t, z }] : [] } return [{ ...h, g: q ? q.mulai - 0.02 : Infinity, t: q ? (jam ? jam.dari(q.mulai) : q.mulai) - 0.02 : lama, z: 0 }] }), clock = makeClock({ henti: berhenti.map(h => h.t), root, signal, voices, audio: (v ?? p).audio, panel: jam ? p.panel.map(q => ({ mulai: q.mulai ? jam.dari(q.mulai) + 0.005 : 0 })) : p.panel, lama, free })
  // tombol di tempat berhenti. Muncul sesudah jarinya sempat lepas, dan sekali tekan sudah hilang
  let nomor = 0, tombol: HTMLButtonElement | null = null, tahanan: (() => number) | null = null; const tawarkan = () => {
    const h = berhenti[nomor]; if (h.diam) { // gambarnya mengalir sangat pelan dari awal panel sampai tepat sebelum kalimatnya
      let u = 0, dulu = performance.now(); const z = jam ? jam.ke(h.z) : h.z, habis = () => { if (!tahanan || signal.aborted) return; tahanan = null; delete root.dataset.diam; nomor++; clock.lanjut(h.z) }; root.dataset.diam = String(h.diam)
      tahanan = () => { const now = performance.now(); if (!document.hidden && !tertahan()) u += Math.min(0.25, (now - dulu) / 1000); dulu = now; if (u >= h.diam!) setTimeout(habis); return h.g + (z - h.g) * Math.min(1, u / h.diam!) }
      if (free) root.addEventListener('click', () => { if (u > 0.5) habis() }, { signal }); return
    }
    const b = (tombol = document.createElement('button')), sejak = performance.now(); b.type = 'button'; b.className = `mg-tanya${h.tombol ? '' : ' siap'}`; onLang(() => { b.textContent = h.tombol ? h.tombol[currentLang() === 'id' ? 0 : 1] : t('m6.5') }, signal)
    for (const e of ['pointerdown', 'pointerup']) b.addEventListener(e, e => e.stopPropagation()); b.addEventListener('click', e => { e.stopPropagation(); tekan() }); root.append(b); root.dataset.tanya = String(nomor + 1)
    function tekan() {
      if (tombol !== b || performance.now() - sejak < 450) return; tombol = null; b.remove(); delete root.dataset.tanya; buzz(30); const jalan = () => { if (signal.aborted) return; nomor++; clock.lanjut() }
      if (!h.cahaya) { beep(700, 0.06); return jalan() }
      const c = document.createElement('div'); c.className = 'mg-cahaya'; stage.append(c); beep(h.cahaya / 2, 0.5, 0.035, h.cahaya); setTimeout(jalan, 1300); setTimeout(() => c.remove(), 3000) // cahayanya menutupi pergantian panelnya
    }
    addEventListener('keydown', e => { if (['Space', 'Enter'].includes(e.code) && !e.repeat && tombol === b) { e.preventDefault(); tekan() } }, { signal })
  }
  /** detik gambar sekarang */ const detik = () => (jam ? jam.ke(clock.t) : clock.t)
  const sudut = hitungan(id, p.panel, stage), draw = () => {
    ;(self as never as { bahasaCutscene: string }).bahasaCutscene = currentLang() // tulisan di dalam gambar ikut bahasa yang dipilih
    const t = clock.menunggu && tahanan ? tahanan() : Math.min(detik(), clock.menunggu ? berhenti[nomor].g : Infinity), i = m.gambar(p.panel, Math.min(t, p.lama - 0.01)), q = p.panel[i], u = q.judul ? t - q.mulai - q.judul.t : -1
    title.style.opacity = String(Math.min(1, Math.max(0, u / 0.9))); sudut?.(t)
    const line = u >= 0 || !q.subtitle.length ? '' : v ? v.baris.filter(s => s[0] <= clock.t + 0.02).pop()?.[currentLang() === 'id' ? 1 : 2] ?? '' : q.subtitle.filter(s => s.mulai <= t).pop()?.[currentLang()] ?? ''; if (text.textContent !== line) text.textContent = line
  }
  const still = new URLSearchParams(location.search).get('detik'); if (still !== null) { clock.freeze(Number(still)); stage.style.transition = 'none'; stage.classList.add('on'); draw(); document.body.dataset.ready = JSON.stringify({ t: Number(still) }); return new Promise<void>(() => {}) }
  // HP yang tidak kuat: gambar di kanvas yang lebih kecil lalu dibesarkan. Mesinnya mengikuti ukuran kanvas, jadi susunan gambarnya tetap sama
  let soft = 0, last = 0, count = 0, from = 0; const pace = (now: number) => {
    if (now - last > 400) { from = now; count = 0 } last = now; count++ // layar baru menyala lagi, atau baru mulai
    if (now - from < 1500) return
    const fps = ((count - 1) * 1000) / (now - from); from = now; count = 1; if (fps < 24 && soft < SOFT.length) { const k = SOFT[soft++]; canvas.style.width = `${111 * k}%`; canvas.style.height = `${114 * k}%`; canvas.style.transform = `translate(-50%, -50%) scale(${1 / k})` }
    root.dataset.fps = `${Math.round(fps)}/${soft}`
  }
  clock.seek(0); draw(); requestAnimationFrame(() => stage.classList.add('on')); cover = window.setTimeout(() => { document.body.classList.add('ms-manga'); melt() }, 650) // sesudah tertutup penuh, permainan tidak perlu digambar
  await new Promise<void>((done, fail) => {
    signal.addEventListener('abort', () => done())
    requestAnimationFrame(function frame(now) {
      if (signal.aborted) return; clock.tick(now); if (clock.menunggu && !tombol && !tahanan && !root.querySelector('.mg-cahaya')) tawarkan(); hiss(document.hidden || tertahan() ? 0 : hissAt(p.panel, detik())); root.dataset.t = clock.t.toFixed(2); root.dataset.g = detik().toFixed(2); if (clock.t >= lama + 0.4) return done()
      // kartu grafis kehabisan memori di tengah jalan: suara tetap jalan, dan adegan tidak pernah membuat pemain terjebak
      try { if (!lost) draw(); pace(now) } catch (e) { failed = true; return fail(Object.assign(new Error(String(e)), { heard: p.panel.flatMap(q => q.subtitle).filter(s => s.mulai <= detik()).map(s => s.id) })) }
      requestAnimationFrame(frame)
    })
  })
}
