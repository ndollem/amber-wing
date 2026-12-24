// Hanggar: koleksi pesawat cerita. Yang belum pernah diterbangkan atau ditemui hanya tampak sebagai siluet.
import * as THREE from 'three'
import { t, type Key } from '../i18n'
import { gambar, panggung, putar, senja, type Pesawat } from '../pesawat/panggung'
import type { MissionId } from './missions'
import { flown } from './save'

const times = (p: Pesawat) => p.misi.reduce((n, m) => n + flown(m as MissionId), 0)
/** pesawat terakhir yang dilihat, diingat selama game terbuka */
let last: Pesawat['id'] = 'pipit'

export function makeHangar(button: (text: string, f: () => void, cls?: string) => HTMLButtonElement, back: () => void, signal: AbortSignal) {
  const { list, blueprint } = panggung(), gl = new THREE.WebGLRenderer({ antialias: false }); gl.setPixelRatio(1)
  const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = '') => { const n = document.createElement(tag); n.className = cls; n.textContent = text; return n }
  const head = el('div', 'ms-head'), mine = list.filter(p => p.terbang), body = el('div', 'hg-body'), view = el('div', 'hg-stage'), name = el('b'), about = el('p'), paints = el('div', 'hg-paints'), sheet = el('canvas', 'hg-sheet'), strip = el('div', 'hg-strip')
  head.append(button(t('story.back'), back, 'ms-back'), el('h2', '', t('story.hangar')), el('span', 'hg-count', t('hangar.count', { n: mine.filter(times).length, of: mine.length })))
  view.append(el('canvas'), name, about, paints); body.append(view, sheet); sheet.setAttribute('role', 'img')
  const stage = putar(view, { models: [], yaw: 0.75, pitch: 0.24 }, true), made = new Map<string, ReturnType<Pesawat['looks'][0][1]>>()
  const wear = (p: Pesawat, i: number) => { const k = `${p.id}${i}`; if (!made.has(k)) made.set(k, senja(p.looks[i][1])); stage.shot.models = [made.get(k)!]; stage.dirty = true; [...paints.children].forEach((b, n) => b.setAttribute('aria-pressed', String(n === i))) }
  function pick(p: Pesawat) {
    last = p.id; const open = times(p) > 0; stage.shot.dark = !open; body.classList.toggle('locked', !open)
    name.textContent = open ? t(`plane.${p.id}`) : t('hangar.locked'); about.textContent = open ? t(`plane.${p.id}.d` as Key) : t(p.terbang ? 'hangar.fly' : 'hangar.meet', { id: p.misi[0] })
    paints.replaceChildren(...(open && p.looks.length > 1 ? p.looks.map(([who], i) => button(who, () => wear(p, i))) : [])); wear(p, 0)
    if (open) { senja(() => blueprint(gl, sheet, p.geo(), [t('hangar.top'), t('hangar.side'), t('hangar.front')], t('hangar.comma'))); sheet.setAttribute('aria-label', t('hangar.sheet', { n: t(`plane.${p.id}`) })) }
    for (const b of strip.children) { const on = (b as HTMLElement).dataset.id === p.id; b.setAttribute('aria-pressed', String(on)); if (on) b.scrollIntoView({ block: 'nearest', inline: 'nearest' }) }
  }
  strip.append(...list.map(p => { const n = times(p), b = button('', () => pick(p)); b.dataset.id = p.id; b.append(el('b', '', n ? t(`plane.${p.id}`) : '?'), el('small', '', !n ? t('hangar.locked') : !p.terbang ? t('hangar.met') : n === 1 ? t('hangar.once') : t('hangar.flown', { n }))); b.classList.toggle('shut', !n); return b }))
  document.body.classList.add('ms-hanggar'); let alive = true
  const close = () => { if (!alive) return; alive = false; document.body.classList.remove('ms-hanggar'); gl.dispose(); gl.forceContextLoss(); dispatchEvent(new Event('resize')) } // ukuran garis tepi dipakai bersama dengan game: hitung ulang
  signal.addEventListener('abort', close)
  let was = performance.now(), time = 0
  // digambar setelah terpasang di halaman, karena ukurannya mengikuti layar
  requestAnimationFrame(() => { if (alive) pick(list.find(p => p.id === last)!) })
  requestAnimationFrame(function frame(now) { if (!alive) return; requestAnimationFrame(frame); const dt = Math.min(0.1, (now - was) / 1000); if (dt < 1 / 32) return; was = now; time += dt; if (stage.shot.models.length) gambar(gl, stage, dt, time) })
  return { nodes: [head, body, strip] as Node[], close }
}
