// Bunyi khas 5.4: dengung kapal yang perlahan menjadi nada, satu tarikan napas panjang, dan senandung Bayu. Disintesis, tanpa rekaman.
import { jalurSuara } from '../../sound'

/** nada pelan yang berayun, setengah detik per ketuk; 0 = diam. Kalimat terakhirnya sengaja tidak pernah selesai */
export const LAGU = [392, 0, 494, 523, 587, 0, 523, 494, 440, 0, 494, 392, 330, 0, 0, 0, 392, 0, 494, 523, 659, 0, 587, 523, 494, 0, 440, 494, 392, 0, 0, 0]
let dengungan: { utama: GainNode; nada: GainNode; osc: OscillatorNode[]; ketuk: number } | null = null
/** kuat 0..1 = dengungnya; lagu 0..1 = seberapa jelas nadanya. Dipanggil tiap bingkai; kuat 0 mematikannya */
export function dengung(kuat: number, lagu: number) {
  const j = jalurSuara(); if (!j) return; const { ctx, out } = j, T = ctx.currentTime
  if (!dengungan) {
    if (kuat <= 0) return; const utama = ctx.createGain(), lp = ctx.createBiquadFilter(), nada = ctx.createGain(); utama.gain.value = 0; nada.gain.value = 0; lp.type = 'lowpass'; lp.frequency.value = 720; lp.connect(utama).connect(out); nada.connect(lp)
    const osc = ([[98, 'sine', lp, 0.5], [147, 'sine', lp, 0.3], [98.6, 'triangle', lp, 0.25], [392, 'triangle', nada, 0.7], [394, 'sine', nada, 0.5]] as const).map(([f, t, ke, v]) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = t; o.frequency.value = f; g.gain.value = v; o.connect(g).connect(ke); o.start(); return o }); dengungan = { utama, nada, osc, ketuk: -1 }
  }
  const d = dengungan, k = Math.floor(T / 0.52); d.utama.gain.setTargetAtTime(kuat * 0.22, T, 0.5); if (k === d.ketuk) return; d.ketuk = k; const n = LAGU[k % LAGU.length]; if (n) { d.osc[3].frequency.setTargetAtTime(n / 2, T, 0.05); d.osc[4].frequency.setTargetAtTime(n / 2 + 1, T, 0.05) } d.nada.gain.setTargetAtTime(n ? lagu * 0.9 : lagu * 0.25, T, 0.12)
}
/** satu tarikan napas panjang dari segala arah */
export function napas(lama = 3.6) {
  const j = jalurSuara(); if (!j) return; const { ctx, out } = j, T = ctx.currentTime, n = Math.floor(ctx.sampleRate * lama), b = ctx.createBuffer(2, n, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1 }
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; f.type = 'bandpass'; f.Q.value = 1.1; f.frequency.setValueAtTime(420, T); f.frequency.exponentialRampToValueAtTime(1900, T + lama * 0.8); g.gain.setValueAtTime(0.0001, T); g.gain.exponentialRampToValueAtTime(0.75, T + lama * 0.72); g.gain.linearRampToValueAtTime(0, T + lama); s.connect(f).connect(g).connect(out); s.start()
}
/** satu nada senandung */
export function hum(f: number, lama = 0.46, keras = 0.1) { const j = jalurSuara(); if (!j) return; const { ctx, out } = j, T = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(), l = ctx.createBiquadFilter(); o.type = 'triangle'; o.frequency.setValueAtTime(f * 0.985, T); o.frequency.linearRampToValueAtTime(f, T + 0.07); l.type = 'lowpass'; l.frequency.value = 620; g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(keras, T + 0.06); g.gain.linearRampToValueAtTime(0, T + lama); o.connect(l).connect(g).connect(out); o.start(); o.stop(T + lama + 0.05) }
