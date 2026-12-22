// Lembar tokoh, hanya untuk pengujian: ?mode=tokoh&siapa=raka. Dirender semua dari model yang sama, lalu dibandingkan setiap ada perubahan.
import * as THREE from 'three'
import { makeUniforms } from '../glsl'
import { buildWorld } from '../world'
import { makeActor, portraitCamera, type Actor } from './actor'
import { startScene } from './scenes'
import { CAST, MOODS, type Mood, type Name } from './cast'
import type { PoseName } from './poses'

const LABEL: Record<string, string> = { tegap: 'tegap', belakang: 'tangan di belakang', menunduk: 'menunduk', berlutut: 'berlutut', ulur: 'mengulurkan tangan', hormat: 'hormat', duduk: 'duduk' }
export function startSheet() {
  const q = new URLSearchParams(location.search)
  if (q.has('adegan')) return startScene(q.get('adegan')!)
  const who = (q.get('siapa') ?? 'raka') as Name, zoom = Number(q.get('besar') ?? 2)
  document.body.className = 'lembar'; for (const n of [...document.body.children]) if (n.tagName !== 'SCRIPT') (n as HTMLElement).style.display = 'none'
  const face = CAST[who].head.kind === 'wajah', W = 640, H = face ? 688 : 766, renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }), el = renderer.domElement
  renderer.setPixelRatio(1); renderer.setSize(W, H, false); el.style.cssText = `width:${W * zoom}px;height:${H * zoom}px;position:absolute`; document.body.append(el); document.body.style.overflow = 'auto'
  const uniforms = makeUniforms(buildWorld()), scene = new THREE.Scene(), res = new THREE.Vector2()
  const mk = (n: Name) => { const a = makeActor(uniforms, n, res); a.shadow.visible = false; scene.add(a.group); a.group.visible = false; return a }
  const a = mk(who), other = mk(who === 'raka' ? 'bayu' : 'raka')
  const crate = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(0.29, 0.27, 0.38, THREE.LinearSRGBColorSpace) })); crate.visible = false; scene.add(crate)
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace
  renderer.setScissorTest(true); renderer.autoClear = true
  const cam = new THREE.PerspectiveCamera(16, 1, 0.05, 100), bg = new THREE.Color()
  const text = (s: string, x: number, y: number, size = 8, color = '#f6e7d8') => { const n = document.createElement('div'); n.textContent = s; n.style.cssText = `position:absolute;left:${x * zoom}px;top:${y * zoom}px;font-size:${size * zoom}px;line-height:1;color:${color};white-space:nowrap`; document.body.append(n) }
  const hex = (s: string) => bg.setRGB(parseInt(s.slice(1, 3), 16) / 255, parseInt(s.slice(3, 5), 16) / 255, parseInt(s.slice(5, 7), 16) / 255, THREE.LinearSRGBColorSpace)
  /** satu kotak. tall = tinggi bidang gambar dalam meter, mid = tinggi tengahnya */
  function cell(who: Actor, x: number, y: number, w: number, h: number, o: { yaw?: number; tall: number; mid: number; back?: string; pose?: PoseName; mood?: Mood; sil?: boolean; portrait?: boolean; dx?: number }) {
    who.group.visible = true; who.group.rotation.y = o.yaw ?? 0; who.pose(o.pose ?? (who.look.rest as PoseName), 0); who.wind(o.sil ? 1.6 : 0.35); who.mood(o.mood ?? 'netral'); who.silhouette(!!o.sil)
    who.shadow.visible = false; crate.visible = o.pose === 'duduk'
    if (crate.visible) { crate.scale.set(0.62, who.unit * 1.42, 0.5); crate.position.set(0, who.unit * 0.71, 0.18).applyAxisAngle(new THREE.Vector3(0, 1, 0), who.group.rotation.y); crate.rotation.y = who.group.rotation.y }
    res.set(w, h); renderer.setViewport(x, H - y - h, w, h); renderer.setScissor(x, H - y - h, w, h); renderer.setClearColor(hex(o.back ?? '#2a2745'), 1)
    let c = cam
    if (o.portrait) c = portraitCamera(who, w / h)
    else { const d = o.tall / 2 / Math.tan((cam.fov * Math.PI) / 360); cam.aspect = w / h; cam.position.set(o.dx ?? 0, o.mid, -d); cam.lookAt(o.dx ?? 0, o.mid, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld() }
    uniforms.uCam.value.copy(c.position); renderer.render(scene, c); who.group.visible = false; crate.visible = false
  }
  renderer.setViewport(0, 0, W, H); renderer.setScissor(0, 0, W, H); renderer.setClearColor(hex('#1c1e39'), 1); renderer.clear()
  text(who.toUpperCase(), 12, 10, 18, '#ffd766')
  const tall = 2.15, mid = 0.99
  ;([['depan', 0], ['3/4', -0.7], ['samping', -Math.PI / 2], ['belakang', Math.PI]] as const).forEach(([n, yaw], i) => { cell(a, 12 + i * 104, 38, 100, 200, { yaw, tall, mid }); text(n, 16 + i * 104, 41) })
  // potret radio dan siluet 60 pixel
  cell(a, 436, 38, 92, 92, { tall: 1, mid: 1, portrait: true, back: CAST[who].dark }); cell(a, 536, 38, 92, 92, { tall: 1, mid: 1, portrait: true, back: CAST[who].dark, mood: face ? 'marah' : 'netral', pose: face ? undefined : 'sikap.senyum' }); text('potret radio', 436, 134); for (const x of [436, 536]) { const f = document.createElement('div'); f.style.cssText = `position:absolute;box-sizing:border-box;left:${x * zoom}px;top:${38 * zoom}px;width:${92 * zoom}px;height:${92 * zoom}px;border:${2 * zoom}px solid #f6e7d8`; document.body.append(f) }
  const s = 60 / 1.95; cell(a, 436, 150, 92, 76, { yaw: -0.45, tall: 76 / s, mid: 1.02, sil: true, back: '#e9b98a' }); cell(other, 536, 150, 92, 76, { yaw: -0.45, tall: 76 / s, mid: 1.02, sil: true, back: '#e9b98a' }); text(`siluet: ${who}, ${other.name}`, 436, 230)
  if (face) MOODS.forEach((m, i) => { cell(a, 12 + i * 104, 250, 100, 120, { yaw: -0.3, tall: a.unit * 1.86, mid: a.unit * 5.56, mood: m, pose: 'tegap' }); text(m, 16 + i * 104, 253) })
  else MOODS.forEach((m, i) => { cell(a, 12 + i * 104, 250, 100, 200, { yaw: -0.5, tall: 1.95, mid: 0.9, pose: `sikap.${m}` as PoseName }); text(m, 16 + i * 104, 253) })
  const y = face ? 384 : 462, P = ['tegap', 'belakang', 'menunduk', 'hormat', 'ulur', 'berlutut', 'duduk'] as PoseName[]
  P.forEach((p, i) => { const w = 86; cell(a, 12 + i * (w + 2.4) | 0, y, w, 180, { yaw: p === 'belakang' ? 2.5 : p === 'ulur' || p === 'berlutut' || p === 'duduk' ? -1.0 : -0.5, tall: 2.1, mid: 0.98, pose: p, dx: p === 'ulur' ? 0.14 : p === 'hormat' ? 0.09 : p === 'berlutut' ? 0.02 : p === 'duduk' ? 0.02 : 0 }); text(LABEL[p] ?? p, 15 + i * (w + 2.4), y + 3, 7) })
  // gerak antarpose: 6 gambar berurutan, 12 per detik
  const yy = y + 190, n = 7; a.pose('menunduk', 0)
  for (let i = 0; i < n; i++) { const w = 86; a.group.visible = true; a.silhouette(false); a.shadow.visible = false; a.group.rotation.y = -0.5; a.mood('netral'); if (i === 0) { a.pose('menunduk', 0); a.pose('hormat', 0.5) } else a.step(1 / 12 + 1e-4)
    res.set(w, 96); const x = (12 + i * (w + 2.4)) | 0; renderer.setViewport(x, H - yy - 96, w, 96); renderer.setScissor(x, H - yy - 96, w, 96); renderer.setClearColor(hex('#2a2745'), 1); cam.aspect = w / 96; const d = 2.1 / 2 / Math.tan((cam.fov * Math.PI) / 360); cam.position.set(0, 0.98, -d); cam.lookAt(0, 0.98, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); renderer.render(scene, cam); a.group.visible = false }
  text('gerak: menunduk ke hormat, 12 gambar per detik', 14, yy + 100, 7)
  document.body.dataset.ready = JSON.stringify({ who, segitiga: (a.group.children[0] as THREE.Mesh).geometry.getAttribute('position').count / 3 })
}
