// Halaman usulan bentuk pesawat: satu renderer WebGL, hasilnya disalin ke kanvas tiap bagian yang sedang terlihat.
import * as THREE from 'three'
import { c, makeUniforms } from '../glsl'
import { RES, makeJet, soloOutline } from '../jet'
import { hullMat, seed } from '../story/m21/view'
import { hauler } from '../story/m22/view'
import { buildBrush, type World } from '../world'
import { EKOR, USULAN, type Usulan } from './bentuk'
import { cat } from './cat'
import refAlap from '../../docs/pesawat/ref-alap.webp?inline'
import refPipit from '../../docs/pesawat/ref-pipit.webp?inline'

const dot = new THREE.DataTexture(new Uint8Array(4), 1, 1); dot.needsUpdate = true
const U = makeUniforms({ height: dot, info: dot, species: dot, brush: buildBrush() } as unknown as World)
U.uFlash.value.w = 0 // tidak ada ledakan di sini
const gl = new THREE.WebGLRenderer({ antialias: false }); gl.setPixelRatio(1)

type Model = { root: THREE.Group; tick?: (t: number) => void }
/** pusatkan di titik nol dan ukur, tanpa menghitung api dan bayangan */
function center(root: THREE.Group, g: THREE.BufferGeometry, k: number) { g.computeBoundingBox(); const m = g.boundingBox!.getCenter(new THREE.Vector3()).multiplyScalar(-k), out = new THREE.Group(); root.position.copy(m); root.scale.setScalar(k); out.add(root); out.userData.size = g.boundingBox!.getSize(new THREE.Vector3()).multiplyScalar(k); return out }
const geos = new Map<Usulan, THREE.BufferGeometry>(), geoOf = (p: Usulan) => { let g = geos.get(p); if (!g) { geos.set(p, g = p.geo()); g.computeBoundingBox() } return g }
const RED = '#e0341f'
function baru(p: Usulan, tanda?: string, accent = RED): Model {
  const g = geoOf(p), root = new THREE.Group(), body = new THREE.Mesh(g, cat(U, p, accent, tanda)), line = new THREE.Mesh(g, soloOutline(U)); root.add(body, line)
  return { root: center(root, g, 1) }
}
function lama(skin: 'alap' | 'pipit' | 'senior' | 'walet', tail?: string): Model {
  const j = makeJet(new THREE.Scene(), U, skin, tail); j.u.uBurn.value = 0; for (const m of j.group.children) if (m.renderOrder === 3) m.visible = false
  const g = (j.group.children[0] as THREE.Mesh).geometry; j.group.scale.setScalar(1); return { root: center(j.group as unknown as THREE.Group, g, 1) }
}
function angkutLama(): Model { const h = hauler(new THREE.Scene(), U, '#cf4a3a'), g = h.body.geometry; h.root.removeFromParent(); return { root: center(h.root, g, 1 / 1.75), tick: t => h.props.forEach((p, i) => { p.rotation.z = t * 9 + i }) } }
function penjaga(): Model { const g = seed(), root = new THREE.Group(); root.add(new THREE.Mesh(g, hullMat(U, false)), new THREE.Mesh(g, soloOutline(U, true))); return { root: center(root, g, 8.5) } }

// --- langit senja di belakang model
const sky = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, uniforms: { uH: { value: 1 } }, vertexShader: 'out float y; void main(){ y = position.y * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `precision highp float; in float y; uniform float uH; out vec4 o; void main(){ vec2 p = floor(gl_FragCoord.xy); float d = mod(p.x + p.y, 2.0) * 0.5 + 0.25, q = y * 6.0, i = floor(q) + step(d, smoothstep(0.35, 0.65, fract(q)));
    o = vec4(i < 1.0 ? ${c('#f8cd72')} : i < 2.0 ? ${c('#f3bd86')} : i < 3.0 ? ${c('#d9a08f')} : i < 4.0 ? ${c('#a583b2')} : i < 5.0 ? ${c('#75689f')} : ${c('#4d4886')}, 1.0); }` })); sky.frustumCulled = false; sky.renderOrder = -9
const scene = new THREE.Scene(), eye = new THREE.PerspectiveCamera(26, 1, 1, 900), paper = new THREE.Color('#fff6e4'); scene.add(sky)
interface Shot { models: Model[]; yaw: number; pitch: number; gap?: number; bg?: 'sky' | 'paper'; zoom?: number }
function shoot(to: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, s: Shot, t: number) {
  gl.setSize(w, h, false); RES.set(w, h); sky.visible = s.bg !== 'paper'; gl.setClearColor(paper)
  const n = s.models.length, gap = s.gap ?? 0; let flat = 0, tall = 0
  s.models.forEach((m, i) => { m.tick?.(t); m.root.rotation.y = s.yaw; m.root.position.set(((n - 1) / 2 - i) * gap, 0, 0); m.root.visible = true; scene.add(m.root); const z = m.root.userData.size as THREE.Vector3; flat = Math.max(flat, Math.hypot(z.x, z.z) / 2); tall = Math.max(tall, z.y / 2) })
  eye.aspect = w / h; const half = flat + ((n - 1) / 2) * gap, up = tall * Math.cos(s.pitch) + flat * Math.abs(Math.sin(s.pitch)), k = Math.tan((eye.fov * Math.PI) / 360), d = Math.max(up * 1.12, (half * 1.02) / eye.aspect) / k / (s.zoom ?? 1) + flat * 0.45
  eye.position.set(0, Math.sin(s.pitch) * d, -Math.cos(s.pitch) * d); eye.up.set(0, 1, 0); eye.near = d * 0.1; eye.far = d * 4; eye.lookAt(0, 0, 0); eye.updateProjectionMatrix(); eye.updateMatrixWorld(); U.uCam.value.copy(eye.position); U.uTime.value = t
  gl.render(scene, eye); for (const m of s.models) m.root.removeFromParent(); to.drawImage(gl.domElement, x, y)
}

// --- blueprint: tiga tampak dengan skala sama, dari geometri yang sama
const INK = 2, PAPER = '#1d3a6e', draft = new THREE.Scene(), ortho = new THREE.OrthographicCamera(), plain = (hex: string, back = false) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: back ? THREE.BackSide : THREE.FrontSide, polygonOffset: !back, polygonOffsetFactor: 1, polygonOffsetUnits: 2, uniforms: { uRes: { value: new THREE.Vector2() } },
  vertexShader: `${back ? 'in vec3 aSoft; uniform vec2 uRes;' : ''} void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); ${back ? 'vec2 d = mat3(modelViewMatrix)[0].xy * aSoft.x + mat3(modelViewMatrix)[1].xy * aSoft.y + mat3(modelViewMatrix)[2].xy * aSoft.z; gl_Position.xy += d / max(length(d), 1e-4) * 3.4 / uRes;' : ''} }`, fragmentShader: `precision highp float; out vec4 o; void main(){ o = vec4(${c(hex)}, 1.0); }` })
const face = new THREE.Mesh(new THREE.BufferGeometry(), plain('#2a4f8f')), rim = new THREE.Mesh(new THREE.BufferGeometry(), plain('#f2f7ff', true)), fold = new THREE.LineSegments(new THREE.BufferGeometry(), plain('#8fb4e6')); for (const m of [face, rim, fold]) { m.frustumCulled = false; draft.add(m) }
function blueprint(cv: HTMLCanvasElement, geo: THREE.BufferGeometry) {
  const W = 960, H = 600, g = cv.getContext('2d')!; cv.width = W; cv.height = H; g.fillStyle = PAPER; g.fillRect(0, 0, W, H)
  for (let i = 0; i < W; i += 20) { g.fillStyle = i % 100 ? '#234480' : '#2f5392'; g.fillRect(i, 0, 1, H); if (i < H) g.fillRect(0, i, W, 1) }
  const b = geo.boundingBox!, s = b.getSize(new THREE.Vector3()), mid = b.getCenter(new THREE.Vector3()), k = Math.min((W - 210) / (s.z + s.x), (H - 190) / (s.x + s.y)), L = s.z * k, S = s.x * k, T = s.y * k, x0 = (W - L - S - 90) / 2 + 16, y0 = (H - S - T - 74) / 2
  face.geometry = rim.geometry = geo; fold.geometry.dispose(); fold.geometry = new THREE.EdgesGeometry(geo, 26)
  const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), view = (x: number, y: number, w: number, h: number, dir: THREE.Vector3, up: THREE.Vector3, title: string) => {
    const m = 8, pw = Math.round((w + m * 2) / INK), ph = Math.round((h + m * 2) / INK); gl.setSize(pw, ph, false); gl.setClearColor(PAPER); rim.material.uniforms.uRes.value.set(pw, ph)
    ortho.left = -(pw * INK) / 2 / k; ortho.right = -ortho.left; ortho.top = (ph * INK) / 2 / k; ortho.bottom = -ortho.top; ortho.near = 0.1; ortho.far = 200; ortho.up.copy(up); ortho.position.copy(mid).addScaledVector(dir, 80); ortho.lookAt(mid); ortho.updateProjectionMatrix(); gl.setClearAlpha(0); gl.render(draft, ortho); gl.setClearAlpha(1)
    g.imageSmoothingEnabled = false; g.drawImage(gl.domElement, x - m, y - m, pw * INK, ph * INK); g.font = '20px ui-monospace,Menlo,Consolas,monospace'; g.textAlign = 'center'; g.fillStyle = '#cfe0fa'; g.fillText(title, x + w / 2, y - 16)
  }
  view(x0, y0, L, S, Y, X, 'Atas'); view(x0, y0 + S + 74, L, T, X.clone().negate(), Y, 'Samping'); view(x0 + L + 90, y0 + S + 74, S, T, Z.clone().negate(), Y, 'Depan')
  const say = (v: number) => `${v.toFixed(1).replace('.', ',')} m`, rule = (ax: number, ay: number, len: number, across: boolean, v: number) => {
    g.save(); g.translate(ax, ay); if (!across) g.rotate(-Math.PI / 2); g.strokeStyle = '#f6c767'; g.lineWidth = 2; g.beginPath(); const e = across ? len : -len; g.moveTo(0, 0); g.lineTo(e, 0); g.moveTo(0, -6); g.lineTo(0, 6); g.moveTo(e, -6); g.lineTo(e, 6); g.stroke()
    const w = g.measureText(say(v)).width + 12, dy = len > w + 24 ? 0 : 20; g.fillStyle = PAPER; g.fillRect(e / 2 - w / 2, dy - 12, w, 24); g.fillStyle = '#f6c767'; g.textBaseline = 'middle'; g.fillText(say(v), e / 2, dy); g.textBaseline = 'alphabetic'; g.restore() }
  const yb = y0 + S + 74; rule(x0, yb + T + 22, L, true, s.z); rule(x0 + L + 90, yb + T + 22, S, true, s.x); rule(x0 - 24, y0, S, false, s.x); rule(x0 - 24, yb, T, false, s.y)
}

// --- isi halaman
interface Plane { id: string; name: string; who: string; p: Usulan; now: () => Model; next: () => Model; ref?: [string, string]; change: string[]; why: string }
const LIST: Plane[] = [
  { id: 'alap', name: 'Alap', who: 'Tempur ringan. Bayu dan tiga senior', p: USULAN.alap, now: () => lama('alap'), next: () => lama('alap'), ref: [refAlap, 'Acuan: halaman manga 2.1 yang disetujui'],
    why: 'Bentuknya tidak diubah, karena halaman manga 2.1 yang disetujui digambar dari jet ini. Yang ditetapkan catnya.',
    change: ['Badan abu polos untuk keempat jet, sama dengan manga. Corak loreng tinggal di mode bebas.', 'Ujung kedua sirip merah untuk semua. Sekarang Gilang kuning dan Togar biru, berbeda dengan manga.', 'Tanda pribadi di ujung sayap: Raka merah, Gilang kuning, Togar biru. Bayu polos, supaya langsung terlihat mana jetnya.'] },
  { id: 'pipit', name: 'Pipit', who: 'Jet latih tua. Bayu', p: USULAN.pipit, now: () => lama('pipit'), next: () => baru(USULAN.pipitParkir), ref: [refPipit, 'Acuan: gambar Pipit yang disetujui'],
    why: 'Model di game dibuat sebelum gambarnya ada, jadi banyak yang berbeda.',
    change: ['Hidung dan pita sayap menjadi ungu.', 'Kanopi menjadi dua gelembung kaca ungu dengan bingkai.', 'Badan lebih gempal, corong udara bulat di kedua sisi.', 'Tangki di ujung sayap, warna oranye, dan sayap ekor datar dihilangkan. Ketiganya tidak ada di gambar.', 'Tambalan abu ditaruh di tempat yang sama dengan gambar, karat menetes di sepanjang badan. Roda hanya tampil saat parkir.'] },
  { id: 'walet', name: 'Walet', who: 'Pengintai berpelampung. Bayu dan Raka', p: USULAN.walet, now: () => lama('walet', RED), next: () => baru(USULAN.walet, undefined, '#ffb03a'),
    why: 'Bentuknya sudah sesuai naskah: ramping, berpelampung, tanpa misil. Belum ada gambar manganya.',
    change: ['Bentuk tetap.', 'Sayap luar dan ujung sirip Bayu menjadi amber, Raka tetap merah. Sekarang keduanya merah.'] },
  { id: 'angkut', name: 'Pesawat angkut', who: 'Kapten Laras dan dua lainnya', p: USULAN.angkut, now: angkutLama, next: () => baru(USULAN.angkut, undefined, '#cf4a3a'),
    why: 'Ukuran dan susunannya sama, tetapi yang sekarang tersusun dari balok dan tabung. Belum ada gambar manganya.',
    change: ['Badan menyatu dan bulat, ekor naik untuk pintu muat.', 'Sayap meruncing. Baling-baling, jendela menyala, dan pita warna tetap ada.', 'Ketiga pesawat tetap dibedakan pita merah, kuning, dan biru.'] },
]
const $ = <T extends Element>(q: string, r: ParentNode = document) => r.querySelector(q) as unknown as T
$('#list').innerHTML = LIST.map(p => `<section id="${p.id}"><div class="head"><h2>${p.name}</h2><span>${p.who}</span></div><div class="row"><div><div class="stage" data-id="${p.id}"><canvas></canvas></div><div class="pick"><button type="button" aria-pressed="true">Usulan</button><button type="button" aria-pressed="false">Sekarang di game</button></div></div><div class="sheet"><canvas role="img" aria-label="Blueprint ${p.name}"></canvas></div></div><div class="row"><div><p>${p.why}</p><ul>${p.change.map(x => `<li>${x}</li>`).join('')}</ul></div>${p.ref ? `<figure><img src="${p.ref[0]}" alt="${p.ref[1]}"><figcaption>${p.ref[1]}</figcaption></figure>` : ''}</div></section>`).join('')

interface Stage { cv: HTMLCanvasElement; shot: Shot; seen: boolean; idle: number; dirty: boolean }
const stages: Stage[] = [], still = matchMedia('(prefers-reduced-motion: reduce)').matches
function stage(el: HTMLElement, shot: Shot) {
  const cv = $<HTMLCanvasElement>('canvas', el), s: Stage = { cv, shot, seen: false, idle: 9, dirty: true }; let id = -1, x = 0, y = 0
  el.addEventListener('pointerdown', e => { id = e.pointerId; x = e.clientX; y = e.clientY; if (e.pointerType === 'mouse') el.setPointerCapture(id) })
  el.addEventListener('pointermove', e => { if (e.pointerId !== id) return; shot.yaw += (e.clientX - x) * 0.011; if (e.pointerType === 'mouse') shot.pitch = Math.min(1.4, Math.max(-0.7, shot.pitch + (e.clientY - y) * 0.008)); x = e.clientX; y = e.clientY; s.idle = 0; s.dirty = true })
  for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, () => { id = -1 })
  new IntersectionObserver(l => { s.seen = l[0].isIntersecting; s.dirty = true }).observe(el); stages.push(s); return s
}
const four = [lama('alap'), ...Object.values(EKOR).map(k => lama('senior', k))]
stage($('#hero'), { models: four, yaw: 0.45, pitch: 0.24, gap: 14 })
for (const p of LIST) {
  const root = $<HTMLElement>('#' + p.id), s = stage($('.stage', root), { models: [p.next()], yaw: 0.75, pitch: 0.26 }), next = s.shot.models, [a, z] = root.querySelectorAll('button'); let now: Model[] | undefined
  const pick = (old: boolean) => { s.shot.models = old ? (now ??= [p.now()]) : next; a.setAttribute('aria-pressed', String(!old)); z.setAttribute('aria-pressed', String(old)); s.dirty = true }
  a.addEventListener('click', () => pick(false)); z.addEventListener('click', () => pick(true)); blueprint($('.sheet canvas', root), geoOf(p.p))
}
stage($('[data-id=penjaga]'), { models: [penjaga()], yaw: 0.6, pitch: 0.2 })
let last = performance.now(), turn = 0
requestAnimationFrame(function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(0.1, (now - last) / 1000); if (dt < 1 / 32) return; last = now; turn += dt
  for (const s of stages) {
    if (!s.seen) continue; if (!still && (s.idle += dt) > 1.2) { s.shot.yaw += dt * 0.35; s.dirty = true } if (!s.dirty) continue
    const css = s.cv.clientWidth, dpr = devicePixelRatio || 1, k = Math.max(1, Math.round((css * dpr) / 520)), w = Math.round((css * dpr) / k), h = Math.round((w * s.cv.clientHeight) / css)
    if (s.cv.width !== w) { s.cv.width = w; s.cv.height = h } shoot(s.cv.getContext('2d')!, 0, 0, w, h, s.shot, turn); s.dirty = false
  }
})

/** lembar acuan 1536x1024 untuk pembuat gambar; dipanggil tools/acuan.cjs */
Object.assign(window, { acuan(what: string) {
  const cv = document.createElement('canvas'), small = document.createElement('canvas'), g = small.getContext('2d')!; small.width = 768; small.height = 512; cv.width = 1536; cv.height = 1024
  const one = LIST.find(p => p.id === what), m = one ? [one.next()] : four, Q = Math.PI / 2
  if (one) [[Q, 0.04], [0.75, 0.2], [Math.PI + 0.55, 0.25], [Q, 1.35]].forEach(([yaw, pitch], i) => shoot(g, (i % 2) * 384, (i >> 1) * 256, 384, 256, { models: m, yaw, pitch, bg: 'paper', zoom: [1.25, 1.35, 1.4, what === 'angkut' ? 1.35 : 1.7][i] }, 0))
  else { shoot(g, 0, 0, 768, 256, { models: m, yaw: 0.5, pitch: 0.22, gap: 14, bg: 'paper', zoom: 1.1 }, 0); shoot(g, 0, 256, 768, 256, { models: m, yaw: Math.PI + 0.35, pitch: 0.4, gap: 14, bg: 'paper', zoom: 1.1 }, 0) }
  const o = cv.getContext('2d')!; o.imageSmoothingEnabled = false; o.drawImage(small, 0, 0, 1536, 1024); return cv.toDataURL('image/png')
} })
document.body.dataset.ready = '1'
