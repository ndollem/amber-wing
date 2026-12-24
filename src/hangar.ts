// Hangar: memilih pesawat sebelum terbang, melihat blueprint + model 3D semua aset, dan catatan pesawat yang pernah dipakai.
// Model digambar oleh renderer game di balik halaman (bagian halaman yang tembus pandang), jadi tidak perlu WebGL kedua.
import * as THREE from 'three'
import { COMMON, c, type Uniforms } from './glsl'
import { bodyMaterial, jetUniforms, makeHull, outlineMaterial } from './jet'
import type { Places } from './places'
import { FOE, PLANES, missileGeometry, planeById, planeGeometry, type Plane } from './planes'
import { PROPS, propGeometry, propMaterial } from './props'

const $ = (id: string) => document.getElementById(id)!
const KEY = 'amber-wing.hangar'

/** catatan di perangkat: pesawat terakhir dan jumlah penerbangan tiap pesawat */
const log: { last: string; flown: Record<string, number> } = { last: PLANES[0].id, flown: {} }
try {
  const old = JSON.parse(localStorage.getItem(KEY) ?? '{}')
  log.last = planeById(old.last).id
  for (const p of PLANES) if (old.flown?.[p.id] > 0) log.flown[p.id] = Math.floor(old.flown[p.id])
} catch { /* mulai kosong */ }
export const lastPlane = () => planeById(log.last)
function record(p: Plane) {
  log.last = p.id; log.flown[p.id] = (log.flown[p.id] ?? 0) + 1
  try { localStorage.setItem(KEY, JSON.stringify(log)) } catch { /* tidak apa-apa */ }
}

interface Item { id: string; name: string; role: string; note: () => string; plane?: Plane; geo: THREE.BufferGeometry; kind: 'plane' | 'missile' | 'prop' }
const metres = (x: number) => `${x.toFixed(1).replace('.', ',')} m`

/** siluet kecil untuk kartu: semua bidang diratakan ke satu warna */
function icon(geo: THREE.BufferGeometry, top: boolean) {
  const cv = document.createElement('canvas'), S = 40; cv.width = cv.height = S
  const g = cv.getContext('2d')!, p = geo.getAttribute('position'), b = geo.boundingBox!
  const lo = top ? b.min.z : Math.max(0, b.min.y), hi = top ? b.max.z : b.max.y, k = (S - 2) / Math.max(hi - lo, b.max.x - b.min.x), mid = (b.max.x + b.min.x) / 2
  g.fillStyle = '#fff'
  const at = (i: number) => [S / 2 + (p.getX(i) - mid) * k, S / 2 + (top ? p.getZ(i) - (lo + hi) / 2 : (lo + hi) / 2 - Math.max(lo, p.getY(i))) * k] as const
  g.strokeStyle = '#fff'; g.lineWidth = 0.6
  // satu per satu: bidang yang bertumpuk dengan arah berlawanan tidak saling melubangi
  for (let i = 0; i < p.count; i += 3) { g.beginPath(); g.moveTo(...at(i)); g.lineTo(...at(i + 1)); g.lineTo(...at(i + 2)); g.closePath(); g.fill(); g.stroke() }
  return cv.toDataURL()
}

/** bangunan tanpa bagian pondasi yang tertanam di tanah */
function above(geo: THREE.BufferGeometry) {
  const g = geo.clone(), p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) p.setY(i, Math.max(0, p.getY(i)))
  return g
}

export function makeHangar(renderer: THREE.WebGLRenderer, uniforms: Uniforms, places: Places, onFly: (p: Plane, fresh: boolean) => void) {
  const page = $('hangar'), stage = $('stage'), sheet = $('sheet') as HTMLCanvasElement, strip = $('strip'), fly = $('fly') as HTMLButtonElement
  const planes: Item[] = PLANES.map(p => ({ id: p.id, name: p.name, role: p.role, plane: p, geo: planeGeometry(p), kind: 'plane', note: () => log.flown[p.id] ? `${log.flown[p.id]}x terbang` : 'Belum dipakai' }))
  const things: Item[] = [
    ...PROPS.map((p): Item => ({ id: p.id, name: p.name, role: p.role, geo: p.id === 'kapal' ? propGeometry(p) : above(propGeometry(p)), kind: 'prop', note: () => `${places[p.id].length} di peta` })),
    { id: 'musuh', name: FOE.name, role: FOE.role, plane: FOE, geo: planeGeometry(FOE), kind: 'plane', note: () => '3 di udara' },
    { id: 'misil', name: 'Misil', role: 'Misil udara dan darat, empat sekali isi', geo: missileGeometry(), kind: 'missile', note: () => '4 per isi' },
  ]
  for (const i of [...planes, ...things]) i.geo.computeBoundingBox()

  // --- panggung 3D
  const res = new THREE.Vector2(1, 1), u = jetUniforms(uniforms, res); u.uBurn.value = 0.12
  const show = new THREE.Scene(), eye = new THREE.PerspectiveCamera(28, 1, 1, 600), turn = new THREE.Group(); show.add(turn)
  const hull = makeHull(u, PLANES[0]), solo = new THREE.Mesh<THREE.BufferGeometry, THREE.Material>(), soloLine = new THREE.Mesh(solo.geometry, outlineMaterial(u))
  const missileMat = bodyMaterial(u, PLANES[0]), propMat = propMaterial(uniforms, false)
  turn.add(hull.group, solo, soloLine)
  const disc = new THREE.Mesh(new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, vertexShader: `out vec2 q; void main(){ q = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: COMMON + `in vec2 q; out vec4 o; void main(){ float r = length(q), a = atan(q.y, q.x) / 6.28318 * 24.0; bool mark = r > 0.9 && r < 0.96 && fract(a) < 0.5; o = vec4(r > 0.98 || mark ? ${c('#f6c767')} : r > 0.86 ? ${c('#3b3853')} : ${c('#2f2c49')}, 1.0); }`, uniforms,
  }))
  show.add(disc)

  // --- lembar blueprint: kisi, lalu tiga tampak; bidang diisi warna kertas supaya garis di belakang tertutup
  const PAPER = '#1d3a6e', grid = new THREE.Scene(), draft = new THREE.Scene(), ortho = new THREE.OrthographicCamera()
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, uniforms: { uAt: { value: new THREE.Vector2() } },
    vertexShader: `void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: `precision highp float; uniform vec2 uAt; out vec4 o; void main(){ vec2 p = mod(floor(gl_FragCoord.xy - uAt), 40.0), q = mod(p, 8.0); o = vec4(min(p.x, p.y) < 0.5 ? ${c('#2f5392')} : min(q.x, q.y) < 0.5 ? ${c('#234480')} : ${c(PAPER)}, 1.0); }` }))
  paper.frustumCulled = false; grid.add(paper)
  const flat = new THREE.Mesh(solo.geometry, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2,
    vertexShader: `void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`, fragmentShader: `precision highp float; out vec4 o; void main(){ o = vec4(${c('#2a4f8f')}, 1.0); }` }))
  const inkRes = new THREE.Vector2(1, 1), ink = new THREE.Mesh(solo.geometry, outlineMaterial(jetUniforms(uniforms, inkRes), '#f2f7ff'))
  const folds = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3,
    vertexShader: `void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`, fragmentShader: `precision highp float; out vec4 o; void main(){ o = vec4(${c('#8fb4e6')}, 1.0); }` }))
  for (const m of [flat, ink, folds]) { m.frustumCulled = false; draft.add(m) }
  const foldCache = new Map<string, THREE.BufferGeometry>()

  let item = planes[0], tab: 'plane' | 'thing' = 'plane', inUse: Plane | null = null, yaw = 0.7, pitch = 0.32, idle = 0, radius = 1
  const size = new THREE.Vector3(), mid = new THREE.Vector3(), box = new THREE.Box3()

  function select(i: Item) {
    item = i; box.copy(i.geo.boundingBox!); box.getSize(size); box.getCenter(mid)
    hull.group.visible = i.kind === 'plane'; solo.visible = !hull.group.visible; soloLine.visible = solo.visible && i.id !== 'kincir' // garis tepi tidak ikut berputar dengan baling-baling
    if (i.plane) hull.setPlane(i.plane); else { solo.geometry = soloLine.geometry = i.geo; solo.material = i.kind === 'prop' ? propMat : missileMat }
    const pos = turn.children; for (const m of pos) m.position.set(-mid.x, -mid.y, -mid.z)
    radius = size.length() / 2
    disc.scale.setScalar(Math.max(size.x, size.z) * 0.62); disc.position.y = box.min.y - mid.y - (i.kind === 'prop' ? 0 : size.y * 0.35)
    let f = foldCache.get(i.id); if (!f) foldCache.set(i.id, f = new THREE.EdgesGeometry(i.geo, 24)); folds.geometry = f; flat.geometry = ink.geometry = i.geo
    $('h-name').textContent = i.name; $('h-role').textContent = i.role
    for (const b of strip.children) { const on = (b as HTMLElement).dataset.id === i.id; b.setAttribute('aria-pressed', String(on)); if (on) b.scrollIntoView({ block: 'nearest', inline: 'nearest' }) }
    label(); drawSheet()
  }
  /** pesawat yang akan diterbangkan: yang sedang dilihat, atau pilihan terakhir saat melihat objek */
  let pick = lastPlane()
  function label() {
    if (tab === 'plane' && item.plane) pick = item.plane
    const s = document.createElement('small'); s.textContent = pick.name; fly.replaceChildren(inUse === pick ? 'Lanjut' : 'Terbang', s)
  }
  function setTab(t: 'plane' | 'thing') {
    tab = t; const list = t === 'plane' ? planes : things
    $('tab-plane').setAttribute('aria-pressed', String(t === 'plane')); $('tab-thing').setAttribute('aria-pressed', String(t === 'thing'))
    $('h-count').textContent = `Koleksi ${Object.keys(log.flown).length}/${PLANES.length}`
    strip.replaceChildren(...list.map(i => {
      const b = document.createElement('button'), im = document.createElement('img'), s = document.createElement('span'), n = document.createElement('small')
      b.type = 'button'; b.dataset.id = i.id; b.className = t === 'thing' || log.flown[i.id] ? 'known' : ''
      im.src = icon(i.geo, i.kind !== 'prop'); im.alt = ''; n.textContent = i.note(); s.append(i.name, n); b.append(im, s)
      b.addEventListener('click', () => select(i)); return b
    }))
    select(t === 'plane' ? planes.find(i => i.plane === pick)! : things[0])
  }
  $('tab-plane').addEventListener('click', () => setTab('plane')); $('tab-thing').addEventListener('click', () => setTab('thing'))
  fly.addEventListener('click', () => {
    const fresh = inUse !== pick; if (fresh) { record(pick); inUse = pick }
    page.hidden = true; full(); onFly(pick, fresh)
  })
  addEventListener('keydown', e => {
    if (page.hidden || (e.code !== 'ArrowLeft' && e.code !== 'ArrowRight')) return
    const l = tab === 'plane' ? planes : things; select(l[(l.indexOf(item) + (e.code === 'ArrowRight' ? 1 : l.length - 1)) % l.length])
  })
  // putar model dengan jari atau mouse
  let finger = -1, fx = 0, fy = 0
  // tanpa ini, sentakan cepat dianggap gulir meluncur oleh Chrome dan ketukan tombol berikutnya hilang
  stage.addEventListener('touchstart', e => e.preventDefault(), { passive: false })
  stage.addEventListener('pointerdown', e => { if (finger < 0) { finger = e.pointerId; fx = e.clientX; fy = e.clientY; stage.setPointerCapture(finger) } })
  stage.addEventListener('pointermove', e => { if (e.pointerId !== finger) return; yaw += (e.clientX - fx) * 0.011; pitch = Math.min(1.45, Math.max(-0.5, pitch + (e.clientY - fy) * 0.009)); fx = e.clientX; fy = e.clientY; idle = 0 })
  for (const n of ['pointerup', 'pointercancel']) stage.addEventListener(n, e => { if ((e as PointerEvent).pointerId === finger) finger = -1 })

  // --- tata letak lembar: ketiga tampak memakai skala yang sama. x,y,w,h dalam pixel CSS di dalam #sheet
  interface View { x: number; y: number; w: number; h: number; title: string; dir: THREE.Vector3; up: THREE.Vector3 }
  const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1)
  let views: View[] = [], scale = 1
  function drawSheet() {
    const r = sheet.getBoundingClientRect(), dpr = window.devicePixelRatio || 1; if (!r.width) return
    const W = r.width, H = r.height, L = size.z, S = size.x, T = size.y, GX = 44, GY = 34, MX = 34, MY = 30
    // dua susunan gambar; pakai yang membuat gambarnya paling besar
    const stack = Math.min((W - MX * 2 - GX) / (L + S), (H - MY * 2 - GY) / (S + T)), row = Math.min((W - MX * 2 - GX * 2) / (L * 2 + S), (H - MY * 2) / Math.max(T, S))
    scale = Math.max(0.1, stack, row); const l = L * scale, s = S * scale, t = T * scale
    const top = { title: 'ATAS', dir: Y, up: X }, side = { title: 'SAMPING', dir: X.clone().negate(), up: Y }, front = { title: 'DEPAN', dir: Z.clone().negate(), up: Y }
    if (stack >= row) {
      const x = (W - l - s - GX) / 2, y = (H - s - t - GY) / 2
      views = [{ ...top, x, y, w: l, h: s }, { ...side, x, y: y + s + GY, w: l, h: t }, { ...front, x: x + l + GX, y: y + s + GY, w: s, h: t }]
    } else {
      const x = (W - l * 2 - s - GX * 2) / 2, y = (H + Math.max(t, s)) / 2
      views = [{ ...side, x, y: y - t, w: l, h: t }, { ...front, x: x + l + GX, y: y - t, w: s, h: t }, { ...top, x: x + l + s + GX * 2, y: y - s, w: l, h: s }]
    }
    sheet.width = Math.round(W * dpr); sheet.height = Math.round(H * dpr)
    const g = sheet.getContext('2d')!; g.scale(dpr, dpr); g.font = '11px ui-monospace,Menlo,Consolas,monospace'; g.lineWidth = 1; g.textBaseline = 'middle'; g.textAlign = 'center'
    const words = (w: string, x: number, y: number, color: string) => { const k = g.measureText(w).width + 6; g.fillStyle = PAPER; g.fillRect(x - k / 2, y - 7, k, 14); g.fillStyle = color; g.fillText(w, x, y) }
    /** garis ukuran: di bawah gambar (across) atau di kirinya */
    const ruler = (v: View, len: number, across: boolean) => {
      g.strokeStyle = '#f6c767'; g.beginPath()
      if (across) { const y = Math.round(v.y + v.h + 10) + 0.5; g.moveTo(v.x, y); g.lineTo(v.x + v.w, y); for (const x of [v.x, v.x + v.w]) { g.moveTo(x, y - 4); g.lineTo(x, y + 4) } g.stroke(); words(metres(len), v.x + v.w / 2, y + (v.w < 52 ? 12 : 0), '#f6c767') }
      else {
        const x = Math.round(v.x - 10) + 0.5; g.moveTo(x, v.y); g.lineTo(x, v.y + v.h); for (const y of [v.y, v.y + v.h]) { g.moveTo(x - 4, y); g.lineTo(x + 4, y) } g.stroke()
        g.save(); g.translate(x - (v.h < 52 ? 12 : 0), v.y + v.h / 2); g.rotate(-Math.PI / 2); words(metres(len), 0, 0, '#f6c767'); g.restore()
      }
    }
    for (const v of views) words(v.title, v.x + v.w / 2, v.y - 12, '#cfe0fa')
    const by = (t: string) => views.find(v => v.title === t)!
    ruler(by('SAMPING'), L, true); ruler(by('DEPAN'), S, true); ruler(by('SAMPING'), T, false); if (stack >= row) ruler(by('ATAS'), S, false)
  }

  /** kembalikan renderer ke layar penuh */
  function full() { renderer.setScissorTest(false); const s = renderer.getSize(new THREE.Vector2()); renderer.setViewport(0, 0, s.x, s.y) }
  const buf = new THREE.Vector2()
  /** batasi gambar ke sebuah kotak halaman; hasil = ukurannya dalam pixel internal */
  function clip(x: number, y: number, w: number, h: number) {
    const cv = renderer.domElement, o = cv.getBoundingClientRect(); renderer.getSize(buf); const k = buf.x / o.width
    const X0 = Math.round((x - o.left) * k), Y0 = Math.round((y - o.top) * k), W = Math.max(1, Math.round(w * k)), H = Math.max(1, Math.round(h * k)), B = buf.y - Y0 - H
    renderer.setViewport(X0, B, W, H); renderer.setScissor(X0, B, W, H); return { k, W, H, X0, B }
  }

  addEventListener('resize', () => { if (!page.hidden) drawSheet() })
  return {
    get open() { return !page.hidden },
    show() { page.hidden = false; pick = inUse ?? pick; setTab('plane'); yaw = 0.7; pitch = 0.32; fly.focus({ preventScroll: true }) },
    /** pilih aset lewat id, untuk screenshot dan uji */
    view(id: string) { setTab(PLANES.some(p => p.id === id) ? 'plane' : 'thing'); const i = [...planes, ...things].find(x => x.id === id); if (i) select(i) },
    render(dt: number) {
      if (finger < 0 && (idle += dt) > 0.6) yaw += dt * 0.45
      renderer.setScissorTest(true)
      const a = stage.getBoundingClientRect(), s = clip(a.left, a.top, a.width, a.height); res.set(s.W, s.H)
      renderer.setClearColor('#25233a'); eye.aspect = s.W / s.H
      // sepas mungkin di panggung, dari sudut mana pun
      const flatR = Math.hypot(size.x, size.z) / 2, tall = (size.y / 2) * Math.cos(pitch) + flatR * Math.abs(Math.sin(pitch))
      const d = Math.max(tall * 1.22, (flatR * 1.05) / eye.aspect) / Math.tan((eye.fov * Math.PI) / 360) + flatR * 0.5; eye.near = d * 0.2; eye.far = d * 3
      eye.position.set(0, Math.sin(pitch) * d, -Math.cos(pitch) * d); eye.lookAt(0, 0, 0); eye.setViewOffset(s.W, s.H, 0, Math.round(s.H * 0.02), s.W, s.H); eye.updateProjectionMatrix(); turn.rotation.y = yaw; disc.visible = pitch > 0.02
      renderer.render(show, eye)

      const b = sheet.getBoundingClientRect(), p = clip(b.left, b.top, b.width, b.height)
      ;(paper.material as THREE.ShaderMaterial).uniforms.uAt.value.set(p.X0, p.B); renderer.render(grid, eye)
      renderer.autoClear = false
      for (const v of views) {
        const M = 3, r = clip(b.left + v.x - M, b.top + v.y - M, v.w + M * 2, v.h + M * 2), hw = r.W / r.k / scale / 2, hh = r.H / r.k / scale / 2
        inkRes.set(r.W, r.H); renderer.clearDepth()
        ortho.left = -hw; ortho.right = hw; ortho.top = hh; ortho.bottom = -hh; ortho.near = 0.1; ortho.far = radius * 4
        ortho.up.copy(v.up); ortho.position.copy(mid).addScaledVector(v.dir, radius * 2); ortho.lookAt(mid); ortho.updateProjectionMatrix()
        renderer.render(draft, ortho)
      }
      renderer.autoClear = true
    },
  }
}
