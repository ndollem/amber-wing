// Panggung yang dipakai semua mode: renderer, ukuran layar pixel, dan panel suara.
// Semuanya dilepas lagi lewat `signal`, jadi pindah mode tidak perlu memuat ulang halaman (penting untuk berkas lokal di HP).
import * as THREE from 'three'
import { currentLang, onLang, setLang, t } from './i18n'
import { RES } from './jet'
import { TRACKS, applyPrefs, beep, nextTrack, prefs } from './sound'

export const $ = (id: string) => document.getElementById(id)!

/** null kalau WebGL 2 tidak ada */
export function makeStage(camera: THREE.PerspectiveCamera, signal: AbortSignal, onResize?: (w: number, h: number, el: HTMLCanvasElement) => void) {
  let renderer: THREE.WebGLRenderer
  try { renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' }) }
  catch { $('load').className = ''; $('load').textContent = t('load.webgl'); return null }
  const el = renderer.domElement
  document.body.prepend(el)
  // ~360 baris pixel, dibesarkan dengan kelipatan bulat supaya grid pixelnya rata
  const resize = () => {
    const dpr = window.devicePixelRatio || 1, W = innerWidth * dpr, H = innerHeight * dpr
    const k = Math.max(1, Math.round(Math.min(W, H) / 360)), w = Math.ceil(W / k), h = Math.ceil(H / k)
    renderer.setPixelRatio(1); renderer.setSize(w, h, false)
    el.style.width = `${(w * k) / dpr}px`; el.style.height = `${(h * k) / dpr}px`
    camera.aspect = w / h; RES.set(w, h); onResize?.(w, h, el)
  }
  addEventListener('resize', resize, { signal }); resize()
  signal.addEventListener('abort', () => { renderer.dispose(); renderer.forceContextLoss(); el.remove() })
  return { renderer, el }
}

/** panel suara; permainan berhenti selama panel terbuka */
export function wirePanel(signal: AbortSignal) {
  const panel = $('panel'), slide = (id: string) => $(id) as HTMLInputElement
  const on = (id: string, type: string, f: () => void) => $(id).addEventListener(type, f, { signal })
  const show = () => {
    $('music-on').textContent = t('panel.music', { v: t(prefs.musicOn ? 'panel.on' : 'panel.off') }); $('sfx-on').textContent = t('panel.sfx', { v: t(prefs.sfxOn ? 'panel.on' : 'panel.off') })
    slide('music-vol').value = String(prefs.music * 100); slide('sfx-vol').value = String(prefs.sfx * 100); $('track').textContent = TRACKS[prefs.track][1]
  }
  const change = (f: () => void) => () => { f(); applyPrefs(); show() }
  on('sound', 'click', () => { panel.hidden = !panel.hidden; show() }); on('panel-close', 'click', () => { panel.hidden = true })
  on('music-on', 'click', change(() => { prefs.musicOn = !prefs.musicOn })); on('sfx-on', 'click', change(() => { prefs.sfxOn = !prefs.sfxOn }))
  on('music-vol', 'input', change(() => { prefs.music = Number(slide('music-vol').value) / 100; prefs.musicOn = true }))
  on('sfx-vol', 'input', change(() => { prefs.sfx = Number(slide('sfx-vol').value) / 100; prefs.sfxOn = true })); on('sfx-vol', 'change', () => beep(880, 0.08))
  on('track-prev', 'click', () => { nextTrack(-1); show() }); on('track-next', 'click', () => { nextTrack(1); show() })
  addEventListener('keydown', e => { if (e.code === 'KeyM' && !e.repeat) change(() => { prefs.musicOn = !prefs.musicOn })() }, { signal })
  on('lang', 'click', () => setLang(currentLang() === 'id' ? 'en' : 'id')); onLang(show, signal)
  return panel
}
