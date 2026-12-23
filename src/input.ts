// Kontrol. HP: geser di mana saja = arah, tombol api = tap roll / tahan afterburner, tombol kamera.
// Desktop (seperti versi asli): mouse = arah, klik = roll, tahan klik = afterburner, klik kanan / F = misil, G = flare, spasi = kamera.
import { clamp, type Input } from './flight'

const HOLD_MS = 180
/** gerak pointer kamera atas dibanding gerak jari; < 1 = lebih halus */
const AIM_GAIN = 0.75
export function makeInput(canvas: HTMLElement, fire: HTMLElement, view: HTMLElement, missile: HTMLElement, flare: HTMLElement,
  on: { roll: () => void; missile: () => void; flare: () => void; heading: () => number; urgent: () => boolean; /** kamera hanya belakang dan atas */ noCockpit?: boolean; /** kamera hanya belakang */ noTop?: boolean }, signal?: AbortSignal) {
  const inp: Input & { used: boolean } = { x: 0, y: 0, ax: 0, ay: 0, burner: false, top: false, cockpit: false, used: false }
  let id = -1, ox = 0, oy = 0, px = 0, py = 0, timer = 0, fresh = true
  const aimTo = (x: number, y: number) => { const w = (innerWidth / innerHeight) * 0.85; inp.ax = clamp(x, -w, w); inp.ay = clamp(y, -0.8, 0.8) }

  // saat misil mendekat, roll jalan begitu tombol ditekan: waktunya harus tepat, tidak menunggu jari diangkat
  const press = () => { inp.used = true; clearTimeout(timer); fresh = !on.urgent(); if (!fresh) on.roll(); timer = window.setTimeout(() => { timer = 0; inp.burner = true }, HOLD_MS) }
  const lift = (tap: boolean) => { if (timer) { clearTimeout(timer); timer = 0; if (tap && fresh) on.roll() } inp.burner = false }

  const mouse = (e: PointerEvent) => {
    const r = Math.min(innerWidth, innerHeight) * 0.42
    inp.x = clamp((e.clientX - innerWidth / 2) / r, -1, 1); inp.y = clamp((e.clientY - innerHeight / 2) / r, -1, 1); inp.used = true
    if (inp.top) aimTo((e.clientX * 2 - innerWidth) / innerHeight, (e.clientY * 2) / innerHeight - 1) // tepat di bawah kursor
  }
  canvas.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') { if (e.button === 2) { inp.used = true; on.missile() }
      if (e.button === 0) { canvas.setPointerCapture(e.pointerId); press() } return }
    if (id < 0) { id = e.pointerId; ox = px = e.clientX; oy = py = e.clientY; canvas.setPointerCapture(id); inp.used = true }
  }, { signal })
  canvas.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') return mouse(e)
    if (e.pointerId !== id) return
    if (inp.top) {
      // seperti trackpad: pointer bergeser sejauh jari, dan diam di tempat saat jari dilepas
      const k = (2 * AIM_GAIN) / innerHeight
      aimTo(inp.ax + (e.clientX - px) * k, inp.ay + (e.clientY - py) * k)
      px = ox = e.clientX; py = oy = e.clientY
      return
    }
    const R = 70
    // titik asal ikut terseret kalau jari melewati batas, jadi balik arah selalu responsif
    ox = clamp(ox, e.clientX - R, e.clientX + R); oy = clamp(oy, e.clientY - R, e.clientY + R)
    inp.x = (e.clientX - ox) / R; inp.y = (e.clientY - oy) / R
  }, { signal })
  const end = (tap: boolean) => (e: PointerEvent) => {
    if (e.pointerType === 'mouse') return e.button === 2 ? undefined : lift(tap)
    if (e.pointerId === id) { id = -1; inp.x = inp.y = 0 }
  }
  canvas.addEventListener('pointerup', end(true), { signal }); canvas.addEventListener('pointercancel', end(false), { signal })

  fire.addEventListener('pointerdown', e => { fire.setPointerCapture(e.pointerId); press() }, { signal })
  fire.addEventListener('pointerup', () => lift(true), { signal }); fire.addEventListener('pointercancel', () => lift(false), { signal })
  missile.addEventListener('pointerdown', () => { inp.used = true; on.missile() }, { signal })
  flare.addEventListener('pointerdown', () => { inp.used = true; on.flare() }, { signal })
  const toggle = () => {
    if (on.noTop) return // tombol Kamera tersembunyi, tetapi spasi tetap bisa ditekan
    // belakang -> kokpit -> atas -> belakang
    if (inp.top) inp.top = false; else if (inp.cockpit || on.noCockpit) { inp.cockpit = false; inp.top = true } else inp.cockpit = true
    inp.used = true
    // mulai dengan pointer sedikit di depan hidung jet
    if (inp.top) { inp.x = inp.y = 0; const h = on.heading(); aimTo(-Math.sin(h) * 0.5, -Math.cos(h) * 0.5) }
  }
  view.addEventListener('pointerdown', toggle, { signal })
  addEventListener('keydown', e => { if (e.repeat) return; if (e.code === 'Space') { e.preventDefault(); toggle() } if (e.code === 'KeyF') { inp.used = true; on.missile() } if (e.code === 'KeyG') { inp.used = true; on.flare() } if (e.code === 'ShiftLeft') press() }, { signal })
  addEventListener('keyup', e => { if (e.code === 'ShiftLeft') lift(true) }, { signal })
  addEventListener('contextmenu', e => e.preventDefault(), { signal })
  addEventListener('blur', () => { id = -1; inp.x = inp.y = 0; lift(false) }, { signal })
  return inp
}
