// Pemutar panel bergerak: satu ilustrasi per panel dengan kamera, hujan, cahaya, dan transisi.
// Mesin gambarnya milik sesi manga (manga/gerak/pemutar.js) dan dipakai apa adanya. Ia diambil bersama bahannya oleh tools/ambil-manga.py,
// jadi gerak atau transisi baru di sana langsung berlaku tanpa mengubah game. Berkas ini hanya mengurus waktu, suara, teks, dan kegagalan.
import { currentLang } from '../i18n'
import { hush } from '../sound'
import type { CutsceneHost } from './cutscene'
import { late, makeClock, sound } from './manga-jam'

interface PanelGerak { kode: string; mulai: number; selesai: number; subtitle: { mulai: number; id: string; en: string }[]; /** judul besar mulai detik t sejak panel mulai */ judul?: { t: number; teks: string }; [k: string]: unknown }
/** dibuat tools/ambil-manga.py dari gerak.json dan daftar-cutscene.json */
export interface Paket { mesin: string; lama: number; gambar: Record<string, string>; audio: { berkas: string; mulai: number }[]; /** keras suara narator, 20 angka per detik */ amplop: number[]; panel: PanelGerak[] }
interface Mesin { siap: Promise<unknown>; /** mengembalikan nomor panel yang digambar */ gambar(panel: PanelGerak[], t: number): number }
type BuatMesin = (kanvas: HTMLCanvasElement, gambar: Record<string, string>, amplop: number[]) => Mesin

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

export async function showGerak({ root, signal, free }: CutsceneHost, src: string) {
  const canvas = document.createElement('canvas'), text = document.createElement('p'), title = document.createElement('p')
  canvas.className = 'mg-gerak'; text.className = 'mg-text'; title.className = 'mg-title'; root.className += ' mg'; root.append(canvas, title, text)
  const load = async () => {
    const r = await fetch(src, { signal }); if (!r.ok) throw new Error(src); const p = await r.json() as Paket
    const make = await engine(p.mesin), m = make(canvas, p.gambar, p.amplop), [voices] = await Promise.all([Promise.all(p.audio.map(a => sound(a.berkas, signal))), m.siap]); return { p, m, voices }
  }
  const { p, m, voices } = await Promise.race([load(), late(15000)]); if (signal.aborted) return
  hush(true); document.body.classList.add('ms-manga')
  signal.addEventListener('abort', () => { hush(false); document.body.classList.remove('ms-manga'); canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext() })
  let lost = false; canvas.addEventListener('webglcontextlost', () => { lost = true }, { signal })
  const clock = makeClock({ root, signal, voices, audio: p.audio, panel: p.panel, lama: p.lama, free })
  const draw = () => {
    const t = clock.t, i = m.gambar(p.panel, Math.min(t, p.lama - 0.01)), q = p.panel[i], u = q.judul ? t - q.mulai - q.judul.t : -1
    title.textContent = u >= 0 ? q.judul!.teks : ''; title.style.opacity = String(Math.min(1, Math.max(0, u / 0.9)))
    const line = u >= 0 ? '' : q.subtitle.filter(s => s.mulai <= t).pop()?.[currentLang()] ?? ''; if (text.textContent !== line) text.textContent = line
  }
  const still = new URLSearchParams(location.search).get('detik'); if (still !== null) { clock.freeze(Number(still)); draw(); document.body.dataset.ready = JSON.stringify({ t: Number(still) }); return new Promise<void>(() => {}) }
  clock.seek(0)
  await new Promise<void>((done, fail) => {
    signal.addEventListener('abort', () => done())
    requestAnimationFrame(function frame(now) {
      if (signal.aborted) return; clock.tick(now); root.dataset.t = clock.t.toFixed(2); if (clock.t >= p.lama + 0.4) return done()
      // kartu grafis kehabisan memori di tengah jalan: suara tetap jalan, dan adegan tidak pernah membuat pemain terjebak
      try { if (!lost) draw() } catch (e) { return fail(e) }
      requestAnimationFrame(frame)
    })
  })
}
