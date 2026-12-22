// Kontrol. HP: geser di mana saja = arah, tombol api = tap roll / tahan afterburner, tombol kamera.
// Desktop (seperti versi asli): mouse = arah, klik = roll, tahan klik = afterburner, klik kanan / F = misil, spasi = kamera.
import { clamp, type Input } from './flight'

const HOLD_MS = 180
export function makeInput(canvas: HTMLElement, fire: HTMLElement, view: HTMLElement, missile: HTMLElement, onRoll: () => void, onMissile: () => void) {
  const inp: Input & { used: boolean } = { x: 0, y: 0, burner: false, top: false, used: false }
  let id = -1, ox = 0, oy = 0, timer = 0

  const press = () => { inp.used = true; clearTimeout(timer); timer = window.setTimeout(() => { timer = 0; inp.burner = true }, HOLD_MS) }
  const lift = (tap: boolean) => { if (timer) { clearTimeout(timer); timer = 0; if (tap) onRoll() } inp.burner = false }

  const mouse = (e: PointerEvent) => {
    const r = Math.min(innerWidth, innerHeight) * 0.42
    inp.x = clamp((e.clientX - innerWidth / 2) / r, -1, 1); inp.y = clamp((e.clientY - innerHeight / 2) / r, -1, 1); inp.used = true
  }
  canvas.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') { if (e.button === 2) { inp.used = true; onMissile() }
      if (e.button === 0) { canvas.setPointerCapture(e.pointerId); press() } return }
    if (id < 0) { id = e.pointerId; ox = e.clientX; oy = e.clientY; canvas.setPointerCapture(id); inp.used = true }
  })
  canvas.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') return mouse(e)
    if (e.pointerId !== id) return
    const R = 70
    // titik asal ikut terseret kalau jari melewati batas, jadi balik arah selalu responsif
    ox = clamp(ox, e.clientX - R, e.clientX + R); oy = clamp(oy, e.clientY - R, e.clientY + R)
    inp.x = (e.clientX - ox) / R; inp.y = (e.clientY - oy) / R
  })
  const end = (tap: boolean) => (e: PointerEvent) => {
    if (e.pointerType === 'mouse') return e.button === 2 ? undefined : lift(tap)
    if (e.pointerId === id) { id = -1; inp.x = inp.y = 0 }
  }
  canvas.addEventListener('pointerup', end(true)); canvas.addEventListener('pointercancel', end(false))

  fire.addEventListener('pointerdown', e => { fire.setPointerCapture(e.pointerId); press() })
  fire.addEventListener('pointerup', () => lift(true)); fire.addEventListener('pointercancel', () => lift(false))
  missile.addEventListener('pointerdown', () => { inp.used = true; onMissile() })
  const toggle = () => { inp.top = !inp.top }
  view.addEventListener('pointerdown', toggle)
  addEventListener('keydown', e => { if (e.repeat) return; if (e.code === 'Space') { e.preventDefault(); toggle() } if (e.code === 'KeyF') { inp.used = true; onMissile() } if (e.code === 'ShiftLeft') press() })
  addEventListener('keyup', e => { if (e.code === 'ShiftLeft') lift(true) })
  addEventListener('contextmenu', e => e.preventDefault())
  addEventListener('blur', () => { id = -1; inp.x = inp.y = 0; lift(false) })
  return inp
}
