// Semua suara disintesis (tanpa file audio). Mesin berbunyi terus; yang lain dibuat sekali pakai.
// Nada tengah sengaja sedikit ditonjolkan karena speaker HP hampir tidak membunyikan nada di bawah 200 Hz.
import type * as THREE from 'three'

type Ctx = BaseAudioContext
interface Rig { ctx: Ctx; out: AudioNode; master: GainNode; noise: AudioBuffer; rumble: GainNode; rumbleLp: BiquadFilterNode; roar: GainNode; hum: GainNode; humOsc: OscillatorNode; whine: GainNode; whineOsc: OscillatorNode; wind: GainNode; cabin: BiquadFilterNode }
let rig: Rig | undefined
let muted = false
const VOLUME = 0.72
try { muted = localStorage.getItem('amber-wing.muted') === '1' } catch { /* penyimpanan tidak tersedia */ }
const ear = { x: 0, y: 0, z: 0, rx: 1, rz: 0 }

/** rakit suara di atas sebuah AudioContext (atau OfflineAudioContext untuk pengujian) */
export function setup(ctx: Ctx): Rig {
  const noise = ctx.createBuffer(2, ctx.sampleRate * 3, ctx.sampleRate)
  for (let c = 0; c < 2; c++) { const d = noise.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1 }
  const gain = (v: number, to: AudioNode) => { const g = ctx.createGain(); g.gain.value = v; g.connect(to); return g }
  const filt = (type: BiquadFilterType, f: number, q: number, to: AudioNode) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(to); return b }
  const osc = (type: OscillatorType, f: number, to: AudioNode) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.connect(to); o.start(); return o }
  const loop = (to: AudioNode, rate = 1) => { const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true; s.playbackRate.value = rate; s.connect(to); s.start() }

  const master = gain(muted ? 0 : VOLUME, ctx.destination)
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6; comp.attack.value = 0.004; comp.release.value = 0.22
  // pembatas: beberapa ledakan sekaligus tidak boleh pecah
  const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -7; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.12
  comp.connect(gain(0.8, lim)); lim.connect(master)
  // mesin: gemuruh + desis pembakar + dengung + siulan turbin, semuanya lewat filter kabin
  const cabin = filt('lowpass', 9000, 0.3, comp)
  const rumble = gain(0, cabin), rumbleLp = filt('lowpass', 170, 0.8, rumble); loop(rumbleLp, 0.7)
  const roar = gain(0, cabin); loop(filt('bandpass', 420, 0.6, roar), 0.9)
  const hum = gain(0, cabin), humOsc = osc('sawtooth', 58, filt('lowpass', 260, 0.5, hum))
  const whine = gain(0, cabin), whineOsc = osc('triangle', 1180, whine)
  const wind = gain(0, cabin); loop(filt('bandpass', 1500, 0.5, wind), 1.1)
  return (rig = { ctx, out: comp, master, noise, rumble, rumbleLp, roar, hum, humOsc, whine, whineOsc, wind, cabin })
}

/** browser baru mengizinkan suara setelah sentuhan pertama */
const unlock = () => { try { if (!rig) setup(new AudioContext()); void (rig!.ctx as AudioContext).resume() } catch { /* tanpa suara */ } }
if (typeof document !== 'undefined') {
  for (const e of ['pointerdown', 'pointerup', 'keydown']) addEventListener(e, unlock)
  document.addEventListener('visibilitychange', () => { const c = rig?.ctx as AudioContext | undefined; if (c) void (document.hidden ? c.suspend() : c.resume()) })
}
export const isMuted = () => muted
export function toggleMute() {
  muted = !muted
  try { localStorage.setItem('amber-wing.muted', muted ? '1' : '0') } catch { /* tidak apa-apa */ }
  if (rig) rig.master.gain.setTargetAtTime(muted ? 0 : VOLUME, rig.ctx.currentTime, 0.03)
  return muted
}

/** panggil tiap frame. kokpit 0..1 meredam suara luar; mati = jet pemain sedang jatuh */
export function engine(burn: number, turn: number, cockpit: number, top: number, dead: boolean, t = rig?.ctx.currentTime ?? 0) {
  if (!rig) return
  const r = rig, set = (p: AudioParam, v: number, k = 0.09) => p.setTargetAtTime(v, t, k), on = dead ? 0 : 1, far = 1 - top * 0.45
  set(r.rumble.gain, on * far * (0.62 + burn * 0.75)); set(r.rumbleLp.frequency, 170 + burn * 190)
  set(r.roar.gain, on * far * (0.1 + burn * 0.42)); set(r.hum.gain, on * far * (0.075 + burn * 0.04)); set(r.humOsc.frequency, 58 + burn * 17 + Math.abs(turn) * 5)
  set(r.whine.gain, on * far * 0.006); set(r.whineOsc.frequency, 1180 + burn * 320 + Math.abs(turn) * 70, 0.25)
  set(r.wind.gain, 0.02 + Math.abs(turn) * 0.055 + burn * 0.03 + (dead ? 0.12 : 0)); set(r.cabin.frequency, 9000 - cockpit * 7600)
}
export function listen(cam: THREE.Camera) {
  const m = cam.matrixWorld.elements
  ear.x = m[12]; ear.y = m[13]; ear.z = m[14]; ear.rx = m[0]; ear.rz = m[2]
}

const ready = () => !!rig && (rig.ctx.state === 'running' || !('resume' in rig.ctx) || 'startRendering' in rig.ctx) && !muted
interface Burst { f0: number; f1: number; type?: BiquadFilterType; q?: number; vol: number; dur: number; attack?: number; delay?: number }
/** letusan noise dengan filter yang menyapu dari f0 ke f1 */
function burst(b: Burst, out: AudioNode, t0: number) {
  const { ctx, noise } = rig!, t = t0 + (b.delay ?? 0), s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain()
  s.buffer = noise; f.type = b.type ?? 'lowpass'; f.Q.value = b.q ?? 0.5
  f.frequency.setValueAtTime(b.f0, t); f.frequency.exponentialRampToValueAtTime(b.f1, t + b.dur)
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(b.vol, t + (b.attack ?? 0.004)); g.gain.exponentialRampToValueAtTime(0.0006, t + b.dur)
  s.connect(f).connect(g).connect(out); s.start(t, Math.random() * 1.5); s.stop(t + b.dur + 0.02)
}
function tone(type: OscillatorType, f0: number, f1: number, vol: number, dur: number, out: AudioNode, t: number, fade = true) {
  const { ctx } = rig!, o = ctx.createOscillator(), g = ctx.createGain()
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur)
  g.gain.setValueAtTime(vol, t)
  if (fade) g.gain.exponentialRampToValueAtTime(0.0006, t + dur); else { g.gain.setValueAtTime(vol, t + dur * 0.8); g.gain.linearRampToValueAtTime(0, t + dur) }
  o.connect(g).connect(out); o.start(t); o.stop(t + dur)
}
/** jalur suara di suatu tempat: makin jauh makin pelan dan teredam, dengan arah kiri-kanan */
function place(x: number, y: number, z: number, reach: number) {
  const { ctx, out } = rig!, dx = x - ear.x, dy = y - ear.y, dz = z - ear.z, d = Math.hypot(dx, dy, dz) || 1
  const g = ctx.createGain(), f = ctx.createBiquadFilter(), p = ctx.createStereoPanner()
  g.gain.value = 1 / (1 + (d / reach) ** 1.5); f.type = 'lowpass'; f.frequency.value = Math.max(500, 11000 / (1 + d / 260))
  p.pan.value = Math.max(-0.75, Math.min(0.75, (dx * ear.rx + dz * ear.rz) / d))
  g.connect(f).connect(p).connect(out)
  return g
}
const now = (t?: number) => t ?? rig!.ctx.currentTime
type Pos = [x: number, y: number, z: number]

export function boom(kind: 'land' | 'water' | 'air' | 'kill', at: Pos, when?: number) {
  if (!ready()) return
  const t = now(when), out = place(...at, kind === 'air' ? 300 : 480), k = kind === 'air' ? 0.75 : 1
  burst({ f0: 7000, f1: 900, vol: 0.55 * k, dur: 0.12 }, out, t) // kilat
  tone('sine', 120, 32, 1.05 * k, kind === 'air' ? 0.45 : 0.75, out, t)
  burst({ f0: 850, f1: 300, type: 'bandpass', q: 0.7, vol: 1.1 * k, dur: 0.42 }, out, t) // badan suara untuk speaker kecil
  if (kind === 'water') {
    burst({ f0: 700, f1: 110, vol: 0.9, dur: 0.6 }, out, t)
    burst({ f0: 1300, f1: 2600, type: 'bandpass', q: 0.4, vol: 0.5, dur: 1.5, attack: 0.09, delay: 0.05 }, out, t) // semburan
  } else {
    burst({ f0: 1500, f1: 120, vol: 1.25 * k, dur: 0.7 * k }, out, t)
    burst({ f0: 420, f1: 70, vol: 0.8 * k, dur: 1.9 * k, attack: 0.05 }, out, t) // gema
    if (kind === 'kill') for (let i = 0; i < 5; i++) burst({ f0: 3200, f1: 700, type: 'bandpass', q: 1.2, vol: 0.32, dur: 0.12, delay: 0.16 + i * 0.09 + Math.random() * 0.05 }, out, t)
  }
}
export function launch(when?: number) {
  if (!ready()) return
  const t = now(when), out = rig!.out
  burst({ f0: 900, f1: 180, vol: 0.55, dur: 0.22 }, out, t)
  burst({ f0: 5200, f1: 700, type: 'bandpass', q: 0.5, vol: 0.75, dur: 1.05, attack: 0.03 }, out, t)
  burst({ f0: 500, f1: 160, vol: 0.55, dur: 0.8, attack: 0.05 }, out, t)
}
export function whoosh(when?: number) {
  if (!ready()) return
  const t = now(when)
  burst({ f0: 260, f1: 1500, type: 'bandpass', q: 0.9, vol: 0.5, dur: 0.75, attack: 0.28 }, rig!.out, t)
}
/** misil musuh lewat di dekat telinga */
export function flyby(when?: number) { if (ready()) burst({ f0: 3600, f1: 380, type: 'bandpass', q: 1.1, vol: 0.85, dur: 0.6, attack: 0.16 }, rig!.out, now(when)) }
export function flareSound(when?: number) {
  if (!ready()) return
  for (let i = 0; i < 6; i++) burst({ f0: 2800, f1: 900, type: 'bandpass', q: 0.8, vol: 0.32, dur: 0.22, delay: i * 0.06 }, rig!.out, now(when))
}
export function beep(freq: number, dur: number, vol = 0.05, to = freq, when?: number) { if (ready()) tone('square', freq, to, vol, dur, rig!.out, now(when), false) }

export const buzz = (ms: number | number[]) => { try { if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(ms) } catch { /* tidak didukung */ } }
