// Jam cutscene: mengikuti rekaman narator yang sedang diputar, dan berjalan sendiri di jeda antar rekaman atau kalau suara tidak boleh diputar.
// Dipakai pemutar lembar (manga.ts) dan pemutar panel bergerak (manga-gerak.ts).
import { tertahan } from '../layar'
import { prefs } from '../sound'
import { get } from './bahan'

/** pelankan sampai diam, supaya kalimat narator tidak terpotong kasar */
const fade = (v: HTMLAudioElement) => { if (v.paused || fading.has(v)) return; const from = v.volume, mulai = performance.now(); const id = window.setInterval(() => { const k = 1 - (performance.now() - mulai) / 300; if (k <= 0) { keep(v); v.pause() } else v.volume = from * k }, 30); fading.set(v, id) }
/** yang sedang dipelankan. Rekaman yang diputar lagi harus dibatalkan pelannya, kalau tidak ia berhenti sendiri dan adegannya macet */
const fading = new Map<HTMLAudioElement, number>(), keep = (v: HTMLAudioElement) => { clearInterval(fading.get(v)); fading.delete(v) }
/** dimuat utuh dulu sebagai blob: melompat ke tengah rekaman gagal kalau servernya tidak mendukung permintaan sebagian */
export async function sound(src: string, signal: AbortSignal) {
  const b = await get(src)
  const u = URL.createObjectURL(b), v = new Audio(); signal.addEventListener('abort', () => setTimeout(() => URL.revokeObjectURL(u), 2000))
  await new Promise<void>((ok, no) => { v.addEventListener('loadedmetadata', () => ok(), { once: true }); v.onerror = () => no(new Error(src)); v.src = u; v.load() }); return v
}
export const late = (ms: number) => new Promise<never>((_, no) => setTimeout(() => no(new Error('terlalu lama')), ms))

interface Setup {
  root: HTMLElement; signal: AbortSignal; voices: HTMLAudioElement[]; audio: { mulai: number }[]; panel: { mulai: number }[]; lama: number
  /** false = pemain belum boleh melompati apa pun */ free: boolean
  /** detik tempat jam berhenti sampai lanjut() dipanggil, berurutan */ henti?: number[]
  /** janji kalau gambar di detik ini belum termuat: jam berhenti sampai selesai */ wait?(t: number): Promise<unknown> | null
}
export function makeClock({ root, signal, voices, audio, panel, lama, free, wait, henti = [] }: Setup) {
  let t = 0, last = performance.now(), mute = false, playing = -1, held = false, ke = 0, tunggu = false
  /** sampai di tempat berhenti berikutnya: jam tidak pernah melewatinya */
  const sampai = (at: number) => { if (ke >= henti.length || at < henti[ke]) return false; if (!tunggu) { tunggu = true; if (playing >= 0) fade(voices[playing]); playing = -1 } t = henti[ke]; return true }
  const voiceAt = (at: number) => { let k = -1; audio.forEach((r, i) => { if (r.mulai <= at + 0.01) k = i }); return k }, panelAt = (at: number) => { let i = 0; while (i + 1 < panel.length && panel[i + 1].mulai <= at) i++; return i }
  const seek = (at: number) => {
    if (tunggu || sampai(at)) return
    t = at; voices.forEach(v => { keep(v); v.pause() }); playing = -1; const k = voiceAt(at); if (k < 0 || mute) return
    const v = voices[k], pos = at - audio[k].mulai; if (pos >= v.duration) return
    v.currentTime = pos; v.volume = prefs.sfxOn ? Math.min(1, prefs.sfx * 1.1) : 0; playing = k; v.play().catch(() => { if (!signal.aborted) { mute = true; playing = -1 } })
  }
  signal.addEventListener('abort', () => voices.forEach(fade))
  for (const e of ['visibilitychange', 'amber-tahan']) document.addEventListener(e, () => { if (document.hidden || tertahan()) voices.forEach(v => v.pause()); else { last = performance.now(); seek(t) } }, { signal })
  // sentuhan singkat = panel berikutnya; tahan = lewati semuanya (diurus cutscene.ts)
  let down = 0; const next = () => { const i = panelAt(t); if (i + 1 < panel.length) seek(panel[i + 1].mulai); else if (!sampai(lama + 9)) t = lama + 9 }
  if (free) {
    root.addEventListener('pointerdown', () => { down = performance.now() }, { signal })
    root.addEventListener('click', () => { if (performance.now() - down < 350) next() }, { signal })
    addEventListener('keydown', e => { if (e.repeat) return; if (['Space', 'Enter', 'ArrowRight'].includes(e.code)) { e.preventDefault(); next() } if (e.code === 'Escape') t = lama + 9 }, { signal })
  }
  return {
    get t() { return t }, seek, /** sedang menunggu pemain */ get menunggu() { return tunggu }, /** jalan lagi, dari detik ini atau dari detik di depannya */ lanjut(ke2 = t + 0.01) { if (!tunggu) return; tunggu = false; ke++; last = performance.now(); seek(ke2) }, /** bekukan di satu saat, untuk screenshot */ freeze(at: number) { mute = true; t = at },
    tick(now: number) {
      const dt = Math.min(0.25, (now - last) / 1000); last = now; if (document.hidden || held || tunggu || tertahan()) return
      const v = playing >= 0 ? voices[playing] : null
      if (v && !v.ended) { if (!v.paused) t = audio[playing].mulai + v.currentTime } else { t += dt; const k = voiceAt(t); if (!mute && k !== playing && k >= 0 && t - audio[k].mulai < 0.5) seek(audio[k].mulai) }
      if (sampai(t)) return
      const load = wait?.(t); if (load) { const from = panel[panelAt(t)].mulai; held = true; v?.pause(); t = from; const go = () => { held = false; last = performance.now(); if (!signal.aborted) seek(from) }; load.then(go, go) }
    },
  }
}
