// Satu penampil 3D untuk halaman semua desain. Digambar di kanvas kecil lalu dibesarkan tanpa dihaluskan, jadi pikselnya sama besar dari jauh maupun dari dekat.
import * as THREE from 'three'
import { COMMON, FRAG, currentTheme, hot, setTheme } from '../../glsl'
import { RES } from '../../jet'
import { panggung } from '../panggung'
import type { Benda, Hidup, Latar } from './katalog'

const FOV = 26, K = Math.tan((FOV * Math.PI) / 360), JARI = 14
/** langit berpita, disusun dari palet game dan diayak di batasnya */
const LANGIT: Record<Latar, string> = {
  senja: `vec3 w[6] = vec3[6](${['#f8cd72', '#f3bd86', '#d9a08f', '#a583b2', '#75689f', '#4d4886'].map(hot).join(', ')});`,
  biru: `vec3 w[6] = vec3[6](${['#f4fbff', '#dcebf4', '#b8d8ee', '#8fc0e4', '#62a0d4', '#3f7fc0'].map(hot).join(', ')});`,
  laut: `vec3 w[6] = vec3[6](${['#061a2c', '#08233a', '#0c3150', '#124566', '#1b5f7c', '#2f8290'].map(hot).join(', ')});`,
  orbit: `vec3 w[6] = vec3[6](${['#05060f', '#05060f', '#070816', '#070816', '#05060f', '#05060f'].map(hot).join(', ')});`,
}
function langit(l: Latar) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...panggung().U, uRes: { value: RES } }, depthTest: false, depthWrite: false, vertexShader: 'out vec2 q; void main(){ q = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: COMMON + FRAG + `uniform vec2 uRes; in vec2 q; out vec4 o; void main(){ ${LANGIT[l]} float y = (q.y * 0.5 + 0.5) * 6.0, i = floor(y) + step(bayer(), smoothstep(0.3, 0.7, fract(y)) * 0.98); vec3 c = w[int(clamp(i, 0.0, 5.0))]; ${l === 'orbit' ? `vec2 k = floor(gl_FragCoord.xy / 2.0); float h = fract(sin(dot(k, vec2(12.9898, 78.233))) * 43758.5); if (h > 0.9965) c = h > 0.999 ? ${hot('#ffffff')} : ${hot('#8f9cc8')};` : l === 'laut' ? `float s = q.x * 1.6 - q.y * 0.5, b = textureLod(uBrush, vec2(s * 0.16 + uTime * 0.004, 0.3), 0.0).g; if (b > 0.58 && q.y > -0.1 && bayer() < (q.y + 0.1) * 0.5) c = w[5]; vec2 g = vec2(q.x * 30.0, q.y * 18.0 - uTime * 0.7), n = floor(g); float h = fract(sin(dot(n, vec2(12.9, 78.2))) * 437.5); if (h > 0.975 && length(fract(g) - 0.5) < 0.16) c = ${hot('#7fc4b4')};` : ''} o = vec4(c, 1.0); }` }))
  m.frustumCulled = false; m.renderOrder = -20; return m
}

export function penampil(kanvas: HTMLCanvasElement) {
  const { U } = panggung(), gl = new THREE.WebGLRenderer({ canvas: kanvas, antialias: false, powerPreference: 'low-power' }); gl.setPixelRatio(1)
  const adegan = new THREE.Scene(), putar = new THREE.Group(), skala = new THREE.Group(), kamera = new THREE.PerspectiveCamera(FOV, 1, 0.5, 400), v = new THREE.Vector3(); putar.add(skala); adegan.add(putar)
  let hidup: Hidup | null = null, latar: THREE.Mesh | null = null, tinggi = 1, datar = 1, tetap = false, t = 0, kotor = true, sentuh = 0, asal = { yaw: 0.75, pitch: 0.24, zoom: 1 }
  const s = { yaw: 0.75, pitch: 0.24, zoom: 1, geserX: 0, geserY: 0, /** berputar sendiri */ putar: true, contoh: true, geser: [] as number[], jari: false }
  function ukuran() { const w = kanvas.clientWidth, h = kanvas.clientHeight, dpr = devicePixelRatio || 1, k = Math.max(2, Math.round(1.2 * dpr)), W = Math.max(64, Math.round((w * dpr) / k)), H = Math.max(64, Math.round((h * dpr) / k)); if (kanvas.width !== W || kanvas.height !== H) { gl.setSize(W, H, false); kotor = true } RES.set(W * 1.45, H * 1.45) /* garis tepi setebal satu setengah piksel */; kamera.aspect = W / H }
  function gambar(paksa = false) {
    if (!hidup || (!kotor && !paksa)) return; ukuran(); putar.rotation.y = s.yaw; const a = kamera.aspect, muat = tetap ? (JARI * 1.02) / Math.min(1, a) : Math.max((tinggi * Math.cos(s.pitch) + datar * Math.abs(Math.sin(s.pitch))) * 1.1, (datar * 1.04) / a), d = muat / K, z = Math.max(1.2, d / s.zoom), n = z + (tetap ? 0 : datar * 0.12)
    kamera.position.set(0, Math.sin(s.pitch) * n, -Math.cos(s.pitch) * n); kamera.up.set(0, 1, 0); kamera.lookAt(0, 0, 0); kamera.translateX(-s.geserX * z * K * a); kamera.translateY(s.geserY * z * K); kamera.near = Math.max(0.08, n * 0.02); kamera.far = n + 1200; kamera.updateProjectionMatrix(); kamera.updateMatrixWorld()
    U.uCam.value.copy(kamera.position); U.uTime.value = t; gl.render(adegan, kamera); kotor = false
  }
  return { s, gambar, get waktu() { return t }, kotori() { kotor = true },
    tutup() { if (hidup) { skala.clear(); hidup.tutup(); hidup = null } if (latar) { adegan.remove(latar); latar.geometry.dispose(); (latar.material as THREE.Material).dispose(); latar = null } gl.renderLists.dispose() },
    pasang(b: Benda, k: number) {
      this.tutup(); const p = b.tampak[k], lama = currentTheme(); setTheme('senja'); try { hidup = p.buka(); latar = langit(p.latar ?? 'senja') } finally { setTheme(lama) } adegan.add(latar)
      const root = hidup.root; skala.scale.setScalar(1); skala.position.set(0, 0, 0); putar.rotation.set(0, 0, 0); if (!root.parent) skala.add(root); else { root.removeFromParent(); skala.add(root) } putar.updateMatrixWorld(true); const kotak = new THREE.Box3(), q = new THREE.Box3(), ukur = (semua: boolean) => root.traverse(o => { const m = o as THREE.Mesh; if (!m.isMesh || !m.visible || (!semua && m.renderOrder === 3)) return; m.geometry.computeBoundingBox(); kotak.union(q.copy(m.geometry.boundingBox!).applyMatrix4(m.matrixWorld)) }); ukur(false); if (kotak.isEmpty()) ukur(true)
      const u = kotak.getSize(new THREE.Vector3()), c = kotak.getCenter(new THREE.Vector3()); let R = Math.max(Math.hypot(u.x, u.z), u.y) / 2; tetap = false; if (p.pusat) { c.set(...p.pusat); if (p.R! > 0) { R = p.R!; tetap = true } }
      const f = JARI / R; skala.scale.setScalar(f); skala.position.copy(c).multiplyScalar(-f); tinggi = (u.y / 2) * f; datar = (Math.hypot(u.x, u.z) / 2) * f; if (tetap) tinggi = datar = JARI
      asal = { yaw: p.yaw ?? b.yaw, pitch: p.pitch ?? b.pitch, zoom: p.pusat && p.R! < 0 ? -p.R! : 1 }; this.ulang(); for (const m of [root]) m.traverse(o => { o.frustumCulled = false }); t = 0; kotor = true
    },
    ulang() { Object.assign(s, asal, { geserX: 0, geserY: 0 }); sentuh = 0; kotor = true },
    /** maju dt detik; mengembalikan true kalau perlu digambar */
    maju(dt: number, diam: boolean) { t += dt; sentuh += dt; if (s.jari) sentuh = 0; if (s.putar && !diam && sentuh > 1.4) { s.yaw += dt * 0.3; kotor = true } hidup?.laju?.(dt, s.geser, s.contoh); if (!diam || s.jari) kotor = true; gambar() },
    pegang() { sentuh = 0; kotor = true }, segitiga: () => gl.info.render.triangles, memori: () => gl.info.memory, v }
}
/** jari di kanvas: satu jari memutar, dua jari mendekat dan menggeser, roda tetikus mendekat, ketuk dua kali kembali */
export function jari(el: HTMLElement, p: ReturnType<typeof penampil>) {
  const J = new Map<number, [number, number]>(), { s } = p; let jarak = 0, tx = 0, ty = 0, ketuk = 0
  const ukur = () => { const [a, b] = [...J.values()]; return { d: Math.hypot(a[0] - b[0], a[1] - b[1]), x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 } }, dekat = (k: number) => { s.zoom = Math.min(40, Math.max(0.5, s.zoom * k)); p.pegang() }
  el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); J.set(e.pointerId, [e.clientX, e.clientY]); s.jari = true; if (J.size === 2) { const u = ukur(); jarak = u.d; tx = u.x; ty = u.y } else if (J.size === 1) { if (e.timeStamp - ketuk < 300) p.ulang(); ketuk = e.timeStamp } })
  el.addEventListener('pointermove', e => { const l = J.get(e.pointerId); if (!l) return; const dx = e.clientX - l[0], dy = e.clientY - l[1]; if (Math.hypot(dx, dy) > 3) ketuk = 0; J.set(e.pointerId, [e.clientX, e.clientY]); if (J.size === 1) { s.yaw += dx * 0.011; s.pitch = Math.min(1.5, Math.max(-1.2, s.pitch + dy * 0.009)) } else if (J.size === 2) { const u = ukur(); dekat(u.d / Math.max(20, jarak)); s.geserX += ((u.x - tx) * 2) / el.clientWidth; s.geserY += ((u.y - ty) * 2) / el.clientHeight; jarak = u.d; tx = u.x; ty = u.y } p.pegang() })
  for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, e => { J.delete((e as PointerEvent).pointerId); s.jari = J.size > 0; if (J.size === 1) ketuk = 0 })
  el.addEventListener('wheel', e => { e.preventDefault(); dekat(Math.exp(-e.deltaY * 0.0015)) }, { passive: false })
  return { dekat }
}
