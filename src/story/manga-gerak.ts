// Pemutar panel bergerak: satu ilustrasi per panel dengan kamera, hujan, cahaya, dan transisi.
// Mesin gambarnya milik sesi manga (manga/gerak/pemutar.js) dan dipakai apa adanya. Ia diambil bersama bahannya oleh tools/ambil-manga.py,
// jadi gerak atau transisi baru di sana langsung berlaku tanpa mengubah game. Berkas ini hanya mengurus waktu, suara, teks, dan kegagalan.
import { currentLang, t } from '../i18n'
import { hiss, hush } from '../sound'
import { logo } from '../logo'
import type { CutsceneHost } from './cutscene'
import { makeClock, sound } from './manga-jam'

interface PanelGerak { kode: string; mulai: number; selesai: number; subtitle: { mulai: number; id: string; en: string }[]; /** judul besar mulai detik t sejak panel mulai */ judul?: { t: number; teks: string }; /** desis siaran radio: kerasnya pada detik t. pilihan = hanya percobaan di halaman contoh, tidak dibunyikan di game */ desis?: { kunci: { t: number; v: number }[]; pilihan?: boolean }; [k: string]: unknown }
/** dibuat tools/ambil-manga.py dari gerak.json dan daftar-cutscene.json */
export interface Paket { mesin: string; lama: number; gambar: Record<string, string>; audio: { berkas: string; mulai: number }[]; /** keras suara narator, 20 angka per detik */ amplop: number[]; panel: PanelGerak[] }
interface Mesin { siap: Promise<unknown>; /** mengembalikan nomor panel yang digambar */ gambar(panel: PanelGerak[], t: number): number }
type BuatMesin = (kanvas: HTMLCanvasElement, gambar: Record<string, string>, amplop: number[]) => Mesin

/** bagian ukuran kanvas saat gambarnya tersendat, bertahap */
const SOFT = [0.7, 0.5]

const engines = new Map<string, Promise<BuatMesin>>()
/** isi berkasnya dijalankan sebagai skrip sebaris, sama seperti game ini sendiri */
function engine(src: string) {
  let p = engines.get(src)
  if (!p) {
    p = fetch(src).then(async r => { if (!r.ok) throw new Error(src); const s = document.createElement('script'); s.textContent = await r.text(); document.head.append(s); s.remove(); const make = (globalThis as unknown as { PemutarGerak?: BuatMesin }).PemutarGerak; if (!make) throw new Error('mesin tidak terpasang'); return make })
    engines.set(src, p); p.catch(() => engines.delete(src))
  }
  return p
}

/** ambil semua berkasnya ke tembolok browser lebih dulu, supaya adegan di tengah misi langsung mulai */
export async function warmGerak(src: string) {
  try { const p = await (await fetch(src)).json() as Paket; await Promise.all([p.mesin, ...Object.values(p.gambar), ...p.audio.map(a => a.berkas)].map(async f => { await (await fetch(f)).blob() })) } catch { /* nanti dicoba lagi saat diputar */ }
}

/** keras desis radio pada detik t, dengan pasang surut pelan seperti siaran jauh */
export function hissAt(panel: PanelGerak[], t: number) {
  let p = panel[0]; for (const x of panel) if (x.mulai <= t) p = x
  const d = p.desis; if (!d || d.pilihan || !d.kunci.length) return 0
  const u = t - p.mulai; let a = d.kunci[0], b = a; for (const k of d.kunci) if (k.t <= u) a = b = k; else { b = k; break }
  return (a.v + (b.t > a.t ? ((b.v - a.v) * (u - a.t)) / (b.t - a.t) : 0)) * (0.8 + 0.2 * Math.sin(t * 2.1) * Math.sin(t * 5.3))
}

export async function showGerak({ root, signal, free }: CutsceneHost, src: string) {
  const canvas = document.createElement('canvas'), text = document.createElement('p'), title = document.createElement('p')
  canvas.className = 'mg-gerak'; text.className = 'mg-text'; title.className = 'mg-title'; root.className += ' mg'; logo(title); title.style.opacity = '0'; root.append(canvas, title, text)
  let files: string[] = []
  const load = async () => {
    const r = await fetch(src, { signal }); if (!r.ok) throw new Error(src); const p = await r.json() as Paket; files = [...Object.values(p.gambar), ...p.audio.map(a => a.berkas)]
    const make = await engine(p.mesin), m = make(canvas, p.gambar, p.amplop), [voices] = await Promise.all([Promise.all(p.audio.map(a => sound(a.berkas, signal))), m.siap]); return { p, m, voices }
  }
  // bahannya bisa puluhan MB: tunggu selama unduhannya masih maju, dan menyerah hanya kalau 20 detik tidak ada kemajuan
  let watch = 0; const stuck = new Promise<never>((_, no) => {
    let done = -1, at = performance.now(); performance.setResourceTimingBufferSize?.(2000); const t0 = at
    watch = window.setInterval(() => {
      const now = performance.now(), n = files.filter(f => performance.getEntriesByName(new URL(f, document.baseURI).href).length).length; if (n !== done) { done = n; at = now }
      if (now - t0 > 1200) text.textContent = `${t('story.loading')} ${files.length ? Math.round((n / files.length) * 100) : 0}%`
      if (now - at > 20000) no(new Error('unduhan berhenti'))
    }, 250)
  })
  const { p, m, voices } = await Promise.race([load(), stuck]).finally(() => clearInterval(watch)); if (signal.aborted) return; text.textContent = ''
  hush(true); document.body.classList.add('ms-manga')
  signal.addEventListener('abort', () => { hush(false); hiss(0); document.body.classList.remove('ms-manga'); canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext() })
  let lost = false; canvas.addEventListener('webglcontextlost', () => { lost = true }, { signal })
  const clock = makeClock({ root, signal, voices, audio: p.audio, panel: p.panel, lama: p.lama, free })
  const draw = () => {
    const t = clock.t, i = m.gambar(p.panel, Math.min(t, p.lama - 0.01)), q = p.panel[i], u = q.judul ? t - q.mulai - q.judul.t : -1
    title.style.opacity = String(Math.min(1, Math.max(0, u / 0.9)))
    const line = u >= 0 ? '' : q.subtitle.filter(s => s.mulai <= t).pop()?.[currentLang()] ?? ''; if (text.textContent !== line) text.textContent = line
  }
  const still = new URLSearchParams(location.search).get('detik'); if (still !== null) { clock.freeze(Number(still)); draw(); document.body.dataset.ready = JSON.stringify({ t: Number(still) }); return new Promise<void>(() => {}) }
  // HP yang tidak kuat: gambar di kanvas yang lebih kecil lalu dibesarkan. Mesinnya mengikuti ukuran kanvas, jadi susunan gambarnya tetap sama
  let soft = 0, last = 0, count = 0, from = 0; const pace = (now: number) => {
    if (now - last > 400) { from = now; count = 0 } last = now; count++ // layar baru menyala lagi, atau baru mulai
    if (now - from < 1500) return
    const fps = ((count - 1) * 1000) / (now - from); from = now; count = 1; if (fps < 24 && soft < SOFT.length) { const k = SOFT[soft++]; canvas.style.width = `${111 * k}%`; canvas.style.height = `${114 * k}%`; canvas.style.transform = `translate(-50%, -50%) scale(${1 / k})` }
    root.dataset.fps = `${Math.round(fps)}/${soft}`
  }
  clock.seek(0)
  await new Promise<void>((done, fail) => {
    signal.addEventListener('abort', () => done())
    requestAnimationFrame(function frame(now) {
      if (signal.aborted) return; clock.tick(now); hiss(document.hidden ? 0 : hissAt(p.panel, clock.t)); root.dataset.t = clock.t.toFixed(2); if (clock.t >= p.lama + 0.4) return done()
      // kartu grafis kehabisan memori di tengah jalan: suara tetap jalan, dan adegan tidak pernah membuat pemain terjebak
      try { if (!lost) draw(); pace(now) } catch (e) { return fail(e) }
      requestAnimationFrame(frame)
    })
  })
}
