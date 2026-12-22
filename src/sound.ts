// Sementara hanya bunyi peringatan; suara mesin, misil, dan ledakan menyusul di Tahap 5.
let ctx: AudioContext | undefined
/** browser baru mengizinkan suara setelah sentuhan pertama */
const unlock = () => { try { ctx ??= new AudioContext(); void ctx.resume() } catch { /* tanpa suara */ } }
for (const e of ['pointerdown', 'pointerup', 'keydown']) addEventListener(e, unlock)

export function beep(freq: number, dur: number, vol = 0.05, to = freq) {
  if (!ctx || ctx.state !== 'running') return
  const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain()
  o.type = 'square'; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(to, t + dur)
  g.gain.setValueAtTime(vol, t); g.gain.setValueAtTime(vol, t + dur * 0.8); g.gain.linearRampToValueAtTime(0, t + dur)
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur)
}
export const buzz = (ms: number | number[]) => { try { if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(ms) } catch { /* tidak didukung */ } }
