// Hanggar: koleksi pesawat cerita. Seluruh layar adalah satu kertas blueprint, dan model 3D berdiri di bagian kertas yang kosong.
// Yang belum pernah diterbangkan atau ditemui hanya tampak sebagai siluet.
import * as THREE from 'three'
import { t, type Key } from '../i18n'
import { gambar, panggung, putar, senja, type Pesawat } from '../pesawat/panggung'
import type { MissionId } from './missions'
import { flown } from './save'

const times = (p: Pesawat) => p.misi.reduce((n, m) => n + flown(m as MissionId), 0)
/** contoh tata letak untuk dipilih: ?gaya=1 = gambar blueprint penuh, ?gaya=2 = dengan spesifikasi. Tanpa itu, tata letak yang sekarang */
const GAYA = Number(new URLSearchParams(location.search).get('gaya') ?? 0), KOLOM = 206
/** pesawat terakhir yang dilihat, diingat selama game terbuka */
let last: Pesawat['id'] = 'pipit'

export function makeHangar(button: (text: string, f: () => void, cls?: string) => HTMLButtonElement, back: () => void, signal: AbortSignal) {
  const { list, blueprint } = panggung(), gl = new THREE.WebGLRenderer({ antialias: false, alpha: true }); gl.setPixelRatio(1)
  const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = '') => { const n = document.createElement(tag); n.className = cls; n.textContent = text; return n }
  const head = el('div', 'ms-head'), mine = list.filter(p => p.terbang), body = el('div', 'hg-stage'), view = el('div', 'hg-room'), name = el('b'), about = el('p'), paints = el('div', 'hg-paints'), sheet = el('canvas', 'hg-sheet'), strip = el('div', 'hg-strip'), spec = el('div', 'hg-spec')
  head.append(button(t('story.back'), back, 'ms-back'), el('h2', '', t('story.hangar')), el('span', 'hg-count', t('hangar.count', { n: mine.filter(times).length, of: mine.length })))
  view.append(el('canvas'), name, about, paints); body.append(view); body.classList.toggle('spek', GAYA === 2); body.classList.toggle('penuh', GAYA === 1); if (GAYA === 2) { body.append(spec); spec.append(name, about); body.append(paints) } sheet.setAttribute('role', 'img')
  const stage = putar(body, { models: [], yaw: 0.75, pitch: 0.24, bg: 'kertas' }, true), made = new Map<string, ReturnType<Pesawat['looks'][0][1]>>()
  const wear = (p: Pesawat, i: number) => { const k = `${p.id}${i}`; if (!made.has(k)) made.set(k, senja(p.looks[i][1])); stage.shot.models = [made.get(k)!]; stage.dirty = true; [...paints.children].forEach((b, n) => b.setAttribute('aria-pressed', String(n === i))) }
  function pick(p: Pesawat) {
    last = p.id; const open = times(p) > 0; stage.shot.dark = !open; body.classList.toggle('locked', !open)
    name.textContent = open ? t(`plane.${p.id}`) : t('hangar.locked'); about.textContent = open ? t(`plane.${p.id}.d` as Key) : t(p.terbang ? 'hangar.fly' : 'hangar.meet', { id: p.misi[0] })
    // gambar tampaknya mengisi satu sisi kertas; sisanya, `room`, menjadi tempat model 3D
    const all = (sheet.parentElement ?? body).getBoundingClientRect(), b = body.getBoundingClientRect(), area = { x: b.left - all.left, y: b.top - all.top, w: b.width, h: b.height }
    const room = senja(() => blueprint(gl, sheet, open ? p.geo() : null, [t('hangar.top'), t('hangar.side'), t('hangar.front')], t('hangar.comma'), { w: all.width, h: all.height, area, penuh: GAYA === 1, teks: GAYA === 2 && b.width > b.height * 1.3 ? KOLOM : 0 }))
    if (GAYA === 2) {
      const split = (k: string) => t(k as Key).split('|'), table = el('dl'), good = el('ul')
      if (open) { split('spec.rows').forEach((n, i) => table.append(el('dt', '', n), el('dd', '', split(`plane.${p.id}.s`)[i]))); good.append(...split(`plane.${p.id}.u`).map(x => el('li', '', x))) }
      spec.replaceChildren(name, ...(open ? [table, el('h3', '', t(p.id === 'penjaga' ? 'spec.note' : 'spec.good')), good] : [about]))
    }
    Object.assign(view.style, { left: `${room.x - area.x}px`, top: `${room.y - area.y}px`, width: `${room.w}px`, height: `${room.h}px` }); sheet.setAttribute('aria-label', open ? t('hangar.sheet', { n: t(`plane.${p.id}`) }) : t('hangar.locked'))
    paints.replaceChildren(...(open && p.looks.length > 1 ? p.looks.map(([who], i) => button(who, () => wear(p, i))) : [])); wear(p, 0)
    for (const b of strip.children) { const on = (b as HTMLElement).dataset.id === p.id; b.setAttribute('aria-pressed', String(on)); if (on) b.scrollIntoView({ block: 'nearest', inline: 'nearest' }) }
  }
  strip.append(...list.map(p => { const n = times(p), b = button('', () => pick(p)); b.dataset.id = p.id; b.append(el('b', '', n ? t(`plane.${p.id}`) : '?'), el('small', '', !n ? t('hangar.locked') : !p.terbang ? t('hangar.met') : n === 1 ? t('hangar.once') : t('hangar.flown', { n }))); b.classList.toggle('shut', !n); return b }))
  document.body.classList.add('ms-hanggar'); let alive = true
  const close = () => { if (!alive) return; alive = false; document.body.classList.remove('ms-hanggar'); gl.dispose(); gl.forceContextLoss(); dispatchEvent(new Event('resize')) } // ukuran garis tepi dipakai bersama dengan game: hitung ulang
  signal.addEventListener('abort', close)
  addEventListener('resize', () => { if (alive) { const i = [...paints.children].findIndex(b => b.getAttribute('aria-pressed') === 'true'), p = list.find(q => q.id === last)!; pick(p); if (i > 0) wear(p, i) } }, { signal })
  let was = performance.now(), time = 0
  // digambar setelah terpasang di halaman, karena ukurannya mengikuti layar
  requestAnimationFrame(() => { if (alive) pick(list.find(p => p.id === last)!) })
  requestAnimationFrame(function frame(now) { if (!alive) return; requestAnimationFrame(frame); const dt = Math.min(0.1, (now - was) / 1000); if (dt < 1 / 32) return; was = now; time += dt; if (stage.shot.models.length) gambar(gl, stage, dt, time) })
  return { nodes: [sheet, head, body, strip] as Node[], close }
}
