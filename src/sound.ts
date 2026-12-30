// Mesin dan bunyi peringatan disintesis; efek lain memakai rekaman (public/audio, lihat KREDIT.md); musik diputar dari file.
// Peringatan punya jalur sendiri, dan musik meredup saat ada misil datang, supaya alert selalu terdengar jelas.
import type * as THREE from 'three'

type Ctx = BaseAudioContext
interface Rig { ctx: Ctx; out: AudioNode; alert: GainNode; sfx: GainNode; music: GainNode; duck: GainNode; duckLp: BiquadFilterNode; rumble: GainNode; rumbleLp: BiquadFilterNode; roar: GainNode; hum: GainNode; humOsc: OscillatorNode; whine: GainNode; whineOsc: OscillatorNode; wind: GainNode; stitch: GainNode; beat: OscillatorNode; sewOsc: OscillatorNode; cabin: BiquadFilterNode }
let rig: Rig | undefined
const VOLUME = 0.72
const ear = { x: 0, y: 0, z: 0, rx: 1, rz: 0 }

// --- pengaturan, diingat di perangkat
export const TRACKS = [
  ['50-over-the-speed-limit', '50 Over The Speed Limit'], ['dear-mr-super-computer', 'Dear Mr Super Computer'], ['back-in-the-80s', 'Back In The 80s'],
  ['red-skies', 'Red Skies'], ['rising-hero', 'Rising Hero'],
] as const
export const prefs = { music: 0.5, musicOn: true, sfx: 0.9, sfxOn: true, track: 0 }
try { Object.assign(prefs, JSON.parse(localStorage.getItem('amber-wing.suara') ?? '{}')) } catch { /* pakai bawaan */ }
/** simpan dan terapkan perubahan pengaturan */
export function applyPrefs() {
  try { localStorage.setItem('amber-wing.suara', JSON.stringify(prefs)) } catch { /* tidak apa-apa */ }
  if (!rig) return
  const t = rig.ctx.currentTime, s = prefs.sfxOn ? prefs.sfx : 0
  rig.sfx.gain.setTargetAtTime(s * VOLUME, t, 0.03); rig.alert.gain.setTargetAtTime(s && Math.max(0.55, s) * VOLUME, t, 0.03) // alert tidak ikut terlalu pelan
  rig.music.gain.setTargetAtTime(prefs.musicOn ? prefs.music : 0, t, 0.05)
  if (song) { if (prefs.musicOn && prefs.music > 0) void song.play().catch(() => {}); else song.pause() }
}

/** rakit suara di atas sebuah AudioContext (atau OfflineAudioContext untuk pengujian) */
export function setup(ctx: Ctx): Rig {
  const noise = ctx.createBuffer(2, ctx.sampleRate * 3, ctx.sampleRate)
  for (let c = 0; c < 2; c++) { const d = noise.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1 }
  const gain = (v: number, to: AudioNode) => { const g = ctx.createGain(); g.gain.value = v; g.connect(to); return g }
  const filt = (type: BiquadFilterType, f: number, q: number, to: AudioNode) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(to); return b }
  const osc = (type: OscillatorType, f: number, to: AudioNode) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.connect(to); o.start(); return o }
  const loop = (to: AudioNode, rate = 1) => { const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true; s.playbackRate.value = rate; s.connect(to); s.start() }

  const s0 = prefs.sfxOn ? prefs.sfx : 0
  // pembatas di ujung: beberapa ledakan sekaligus tidak boleh pecah
  const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -7; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.12; lim.connect(ctx.destination)
  const sfx = gain(s0 * VOLUME, lim), alert = gain(s0 && Math.max(0.55, s0) * VOLUME, lim)
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6; comp.attack.value = 0.004; comp.release.value = 0.22; comp.connect(gain(0.8, sfx))
  const music = gain(prefs.musicOn ? prefs.music : 0, lim), duck = gain(1, music), duckLp = filt('lowpass', 18000, 0.4, duck)
  // mesin: gemuruh + desis pembakar + dengung + siulan turbin, semuanya lewat filter kabin
  const cabin = filt('lowpass', 9000, 0.3, comp)
  const rumble = gain(0, cabin), rumbleLp = filt('lowpass', 170, 0.8, rumble); loop(rumbleLp, 0.7)
  const roar = gain(0, cabin); loop(filt('bandpass', 420, 0.6, roar), 0.9)
  const hum = gain(0, cabin), humOsc = osc('sawtooth', 58, filt('lowpass', 260, 0.5, hum))
  const whine = gain(0, cabin), whineOsc = osc('triangle', 1180, whine)
  // Pipit: satu mesin tua yang berdetak seperti mesin jahit. Dengungnya dipotong-potong oleh gelombang kotak pelan, ditambah bunyi logam tipis
  const stitch = gain(0, cabin), chop = gain(0.5, stitch), beat = osc('square', 15, gain(0.5, chop.gain as unknown as AudioNode)), sew = filt('lowpass', 620, 1.1, chop), sewOsc = osc('sawtooth', 88, sew); loop(filt('bandpass', 2600, 2.4, gain(0.55, chop)), 1.3)
  const wind = gain(0, cabin); loop(filt('bandpass', 1500, 0.5, wind), 1.1)
  return (rig = { ctx, out: comp, alert, sfx, music, duck, duckLp, rumble, rumbleLp, roar, hum, humOsc, whine, whineOsc, wind, cabin, stitch, beat, sewOsc })
}

// --- rekaman
const NAMES = ['land1', 'land2', 'land3', 'water1', 'water2', 'air1', 'air2', 'kill1', 'kill2', 'launch1', 'launch2', 'hurt', 'flyby', 'roll', 'flare'] as const
const clips = new Map<string, AudioBuffer>()
export async function loadClips(ctx: Ctx, base = 'audio/') {
  await Promise.all(NAMES.map(async n => {
    try { const r = await fetch(`${base}${n}.mp3`); if (r.ok) clips.set(n, await ctx.decodeAudioData(await r.arrayBuffer())) } catch { /* efek ini diam saja */ }
  }))
  return clips.size
}

// --- musik
let song: HTMLAudioElement | undefined, songOf = -1
const urls = new Map<number, Promise<string>>()
async function playTrack(i: number) {
  const ctx = rig?.ctx as AudioContext | undefined
  if (!ctx) return
  if (!song) {
    song = new Audio(); ctx.createMediaElementSource(song).connect(rig!.duckLp)
    song.addEventListener('ended', () => nextTrack(1)) // lanjut ke lagu berikutnya
  }
  songOf = i
  if (!urls.has(i)) urls.set(i, fetch(`audio/${TRACKS[i][0]}.mp3`).then(r => { if (!r.ok) throw r.status; return r.blob() }).then(b => URL.createObjectURL(b)))
  try {
    const u = await urls.get(i)!
    if (songOf !== i) return // sudah diganti lagi
    song.src = u; if (prefs.musicOn && prefs.music > 0) await song.play()
  } catch { urls.delete(i) }
}
/** detik lagu yang sedang diputar, untuk uji */
export const songTime = () => (song && !song.paused ? song.currentTime : -1)
export function startMusic() { if (songOf < 0) void playTrack(prefs.track % TRACKS.length) }
export function nextTrack(step: number) { prefs.track = (prefs.track + step + TRACKS.length) % TRACKS.length; applyPrefs(); void playTrack(prefs.track) }
/** putar satu lagu tertentu dari awal, tanpa mengubah pilihan pemain. Kosong = kembali ke lagu pilihannya */
export function lagu(nama?: (typeof TRACKS)[number][0]) { const i = nama ? TRACKS.findIndex(t => t[0] === nama) : prefs.track % TRACKS.length; if (i >= 0 && i !== songOf) void playTrack(i) }
/** hentikan musik sampai lagu berikutnya diminta */
export function diamkan() { song?.pause(); songOf = -1 }
/** misil datang: musik turun dan teredam sampai bahaya lewat */
export function danger(on: boolean, t = rig?.ctx.currentTime ?? 0) {
  if (!rig) return
  rig.duck.gain.setTargetAtTime(on ? 0.3 : 1, t, on ? 0.08 : 0.5); rig.duckLp.frequency.setTargetAtTime(on ? 650 : 18000, t, on ? 0.08 : 0.4)
}

/** narator berbicara: musik hampir hilang, tetapi tidak berhenti */
export function hush(on: boolean) { if (rig) rig.duck.gain.setTargetAtTime(on ? 0.12 : 1, rig.ctx.currentTime, 0.4) }

let hissGain: GainNode | null = null
/** desis siaran radio di cutscene, 0 = diam. Dipanggil tiap frame selama adegannya berjalan */
export function hiss(v: number) {
  if (!rig || (!hissGain && v <= 0)) return
  if (!hissGain) {
    const c = rig.ctx, n = c.sampleRate * 3, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0), s = c.createBufferSource(), f = c.createBiquadFilter()
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (Math.random() < 0.0004 ? 3 : 1)
    f.type = 'bandpass'; f.frequency.value = 1900; f.Q.value = 0.6; hissGain = c.createGain(); hissGain.gain.value = 0; s.buffer = b; s.loop = true; s.connect(f).connect(hissGain).connect(rig.out); s.start()
  }
  hissGain.gain.setTargetAtTime(v, rig.ctx.currentTime, 0.06)
}

let waterGain: GainNode | null = null, waterPan: StereoPannerNode | null = null
/** air yang mengalir di antara tebing: 0 = diam. side -1..1 = sisi tebing yang lebih dekat, tempat gemericiknya memantul */
export function water(v: number, side = 0) {
  if (!rig || (!waterGain && v <= 0)) return
  if (!waterGain) {
    const c = rig.ctx, n = c.sampleRate * 5, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); let low = 0
    // desir lembut yang bergelombang, dengan tetes kecil di sana-sini
    for (let i = 0; i < n; i++) { const u = i / c.sampleRate, edge = Math.min(1, u * 8, (5 - u) * 8); low += (Math.random() * 2 - 1 - low) * 0.22; d[i] = low * (0.55 + 0.45 * Math.sin(u * 1.2566 * 3) * Math.sin(u * 1.2566 * 2 + 1)) * edge }
    for (let k = 0; k < 46; k++) { const at = Math.floor(Math.random() * (n - 4000)), f = 700 + Math.random() * 1500, a = 0.1 + Math.random() * 0.22; for (let i = 0; i < 2600; i++) d[at + i] += a * Math.exp(-i / 520) * Math.sin((i / c.sampleRate) * 6.283 * f * (1 + i / 9000)) }
    const s = c.createBufferSource(), h = c.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = 320; waterGain = c.createGain(); waterGain.gain.value = 0; waterPan = c.createStereoPanner(); s.buffer = b; s.loop = true; s.connect(h).connect(waterGain).connect(waterPan).connect(rig.out); s.start()
  }
  waterGain.gain.setTargetAtTime(v, rig.ctx.currentTime, 0.25); waterPan!.pan.setTargetAtTime(Math.max(-0.6, Math.min(0.6, side)), rig.ctx.currentTime, 0.3)
}
/** seekor burung di pulau: 0 = kicau pendek berderet, 1 = siulan yang turun, 2 = burung besar yang serak dan jauh */
export function bird(kind: 0 | 1 | 2, at: Pos, when?: number) {
  if (!ready()) return
  const out = place(...at, 420), t = now(when), k = 0.9 + Math.random() * 0.25
  if (kind === 0) { const n = 3 + ((Math.random() * 4) | 0); for (let i = 0; i < n; i++) tone('sine', 3300 * k, 4300 * k, 0.16, 0.055, out, t + i * 0.1) }
  else if (kind === 1) { tone('sine', 2900 * k, 2100 * k, 0.17, 0.32, out, t); tone('sine', 2300 * k, 1700 * k, 0.14, 0.42, out, t + 0.38) }
  else for (let i = 0; i < 3; i++) { tone('sawtooth', 620 * k, 430 * k, 0.12, 0.16, out, t + i * 0.27); tone('square', 1240 * k, 900 * k, 0.03, 0.14, out, t + i * 0.27) }
}

/** browser baru mengizinkan suara setelah sentuhan pertama */
const unlock = () => {
  try { if (!rig) { const ctx = new AudioContext(); setup(ctx); void loadClips(ctx) } if (!document.hidden) void (rig!.ctx as AudioContext).resume() } catch { /* tanpa suara */ }
}
if (typeof document !== 'undefined') {
  for (const e of ['pointerdown', 'pointerup', 'keydown']) addEventListener(e, unlock)
  document.addEventListener('visibilitychange', () => {
    const c = rig?.ctx as AudioContext | undefined
    if (document.hidden) { void c?.suspend(); song?.pause() } else { void c?.resume(); if (song && prefs.musicOn && prefs.music > 0) void song.play().catch(() => {}) }
  })
}

/** suara mesin jet yang sedang diterbangkan. cough = Pipit batuk: detaknya tersendat */
let voice: 'jet' | 'pipit' = 'jet'
export const setVoice = (v: 'jet' | 'pipit') => { voice = v }
/** panggil tiap frame. kokpit 0..1 meredam suara luar; mati = jet pemain sedang jatuh */
export function engine(burn: number, turn: number, cockpit: number, top: number, dead: boolean, t = rig?.ctx.currentTime ?? 0, cough = false) {
  if (!rig) return
  const old = voice === 'pipit', r = rig, set = (p: AudioParam, v: number, k = 0.09) => p.setTargetAtTime(v, t, k), on = dead ? 0 : 1, far = 1 - top * 0.45
  set(r.stitch.gain, old ? on * far * (cough ? 0.25 * (Math.random() < 0.45 ? 0.15 : 1) : 0.185 + burn * 0.09) : 0, cough ? 0.02 : 0.09)
  if (old) { // lebih ringan dan lebih tinggi daripada jet lain, tanpa raungan besar
    set(r.beat.frequency, (cough ? 8 + Math.random() * 7 : 15 + burn * 8) + Math.abs(turn) * 1.5); set(r.sewOsc.frequency, 88 + burn * 34 + Math.abs(turn) * 6)
    set(r.rumble.gain, on * far * (0.26 + burn * 0.3)); set(r.rumbleLp.frequency, 230 + burn * 160); set(r.roar.gain, on * far * (0.05 + burn * 0.2)); set(r.hum.gain, on * far * 0.02); set(r.whine.gain, on * far * 0.004); set(r.whineOsc.frequency, 760 + burn * 210 + Math.abs(turn) * 40, 0.25)
    set(r.wind.gain, 0.02 + Math.abs(turn) * 0.05 + burn * 0.025 + (dead ? 0.12 : 0)); set(r.cabin.frequency, 9000 - cockpit * 7600); return
  }
  set(r.rumble.gain, on * far * (0.62 + burn * 0.75)); set(r.rumbleLp.frequency, 170 + burn * 190)
  set(r.roar.gain, on * far * (0.1 + burn * 0.42)); set(r.hum.gain, on * far * (0.075 + burn * 0.04)); set(r.humOsc.frequency, 58 + burn * 17 + Math.abs(turn) * 5)
  set(r.whine.gain, on * far * 0.006); set(r.whineOsc.frequency, 1180 + burn * 320 + Math.abs(turn) * 70, 0.25)
  set(r.wind.gain, 0.02 + Math.abs(turn) * 0.055 + burn * 0.03 + (dead ? 0.12 : 0)); set(r.cabin.frequency, 9000 - cockpit * 7600)
}
export function listen(cam: THREE.Camera) {
  const m = cam.matrixWorld.elements
  ear.x = m[12]; ear.y = m[13]; ear.z = m[14]; ear.rx = m[0]; ear.rz = m[2]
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
/** jalur efek untuk suara yang dirakit di tempat lain; ikut pengaturan suara pemain. null = belum ada sentuhan pertama */
export const jalurSuara = () => (rig ? { ctx: rig.ctx, out: rig.out as AudioNode } : null)
const ready = () => !!rig && (rig.ctx.state === 'running' || 'startRendering' in rig.ctx) && prefs.sfxOn
const now = (t?: number) => t ?? rig!.ctx.currentTime
type Pos = [x: number, y: number, z: number]
/** putar salah satu variasi, dengan nada sedikit diacak supaya tidak terdengar berulang */
function clip(names: string[], vol: number, out: AudioNode, when?: number, rate = 1) {
  const b = clips.get(names[(Math.random() * names.length) | 0])
  if (!b) return
  const { ctx } = rig!, s = ctx.createBufferSource(), g = ctx.createGain()
  s.buffer = b; s.playbackRate.value = rate * (0.94 + Math.random() * 0.12); g.gain.value = vol
  s.connect(g).connect(out); s.start(now(when))
}
export function boom(kind: 'land' | 'water' | 'air' | 'kill', at: Pos, when?: number) {
  if (!ready()) return
  clip({ land: ['land1', 'land2', 'land3'], water: ['water1', 'water2'], air: ['air1', 'air2'], kill: ['kill1', 'kill2'] }[kind], kind === 'air' ? 0.95 : 1.3, place(...at, kind === 'air' ? 320 : 520), when)
}
export function launch(when?: number) { if (ready()) clip(['launch1', 'launch2'], 0.75, rig!.out, when) }
export function whoosh(when?: number) { if (ready()) clip(['roll'], 0.55, rig!.out, when) }
export function hurtSound(when?: number) { if (ready()) clip(['hurt'], 1.2, rig!.out, when) }
/** misil musuh lewat di dekat telinga */
export function flyby(when?: number) { if (ready()) clip(['flyby'], 0.9, rig!.out, when) }
export function flareSound(when?: number) { if (ready()) clip(['flare'], 0.6, rig!.out, when) }
export function beep(freq: number, dur: number, vol = 0.05, to = freq, when?: number) { if (ready()) tone('square', freq, to, vol, dur, rig!.alert, now(when), false) }

/** rentetan senapan mesin dari belakang */
export function guns(shots = 9, when?: number) {
  if (!ready()) return
  const t = now(when)
  for (let i = 0; i < shots; i++) tone('sawtooth', 190 + Math.random() * 50, 48, 0.2, 0.05, rig!.out, t + i * 0.055)
}

export const buzz = (ms: number | number[]) => { try { if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(ms) } catch { /* tidak didukung */ } }
