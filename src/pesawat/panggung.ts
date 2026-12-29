// Panggung untuk memajang pesawat: model yang sama persis dengan di misi, tampilan 3D, dan blueprint.
// Dipakai hanggar di game (story/hanggar.ts) dan halaman bentuk pesawat (halaman.ts).
import * as THREE from 'three'
import { c, currentTheme, makeUniforms, setTheme } from '../glsl'
import { RES, jetGeometry, makeJet, soloOutline, type Skin } from '../jet'
import { hullMat, seed } from '../story/m21/view'
import { hauler } from '../story/m22/view'
import { buildBrush, type World } from '../world'
import { EKOR, USULAN, WALET, type Usulan } from './bentuk'
import { cat } from './cat'
import { utuh, type Rancangan } from './fase3/alat'
import { RAJAWALI } from './fase3/besar'
import { CAMAR } from './fase3/camar'
import { SKUADRON } from './fase3/skuadron'
import { ALAP2, ALAP2_POLOS, gerakAlap2 } from './fase3/alap2'
import { ALAP_DAMAR } from './fase4/alap'
import { gerakDamar } from './fase4/damar'
import { CERMIN } from './fase4/cermin'
import { PIPIT_TUA } from './fase4/gurun'
import { RAJAWALI_DAMAR } from './fase4/rajawali'
import { WALET_DAMAR } from './fase4/walet'
import { progress } from '../story/save'
import { WALET_OBAT, WALET_SERBU, gerakWalet } from './fase3/walet3'

export type Model = { root: THREE.Group; tick?: (t: number) => void }
export interface Shot { models: Model[]; yaw: number; pitch: number; gap?: number; bg?: 'sky' | 'paper' | /** tembus: pesawat berdiri di atas kertas blueprint */ 'kertas'; zoom?: number; /** belum terbuka: hanya siluet */ dark?: boolean }
export interface Pesawat { id: 'pipit' | 'alap' | 'walet' | 'angkut' | 'penjaga' | 'waletTinggi' | 'waletSerbu' | 'hana' | 'alap2' | 'zainab' | 'cole' | 'mateo' | 'camar' | 'rajawali' | 'alapDamar' | 'waletDamar' | 'pipitTua' | 'rajawaliDamar' | 'cermin'; /** misi tempat ia muncul */ misi: string[]; /** diterbangkan pemain */ terbang: boolean; geo: () => THREE.BufferGeometry; /** cat per pilot */ looks: [string, () => Model][] }

export interface Kotak { x: number; y: number; w: number; h: number }
/** semuanya dibuat sekali dan dengan warna senja, apa pun tema misi yang sedang dimuat */
let made: ReturnType<typeof build> | undefined
export function panggung() { if (!made) { const was = currentTheme(); setTheme('senja'); try { made = build() } finally { setTheme(was) } } return made }
/** jalankan pembuat model dengan warna senja */
export function senja<T>(f: () => T) { const was = currentTheme(); setTheme('senja'); try { return f() } finally { setTheme(was) } }

function build() {
  const dot = new THREE.DataTexture(new Uint8Array(4), 1, 1); dot.needsUpdate = true
  const U = makeUniforms({ height: dot, info: dot, species: dot, brush: buildBrush() } as unknown as World)
  U.uFlash.value.w = 0 // tidak ada ledakan di sini

  /** pusatkan di titik nol dan ukur, tanpa menghitung api dan bayangan */
  function center(root: THREE.Group, g: THREE.BufferGeometry, k: number) { g.computeBoundingBox(); const m = g.boundingBox!.getCenter(new THREE.Vector3()).multiplyScalar(-k), out = new THREE.Group(); root.position.copy(m); root.scale.setScalar(k); out.add(root); out.userData.size = g.boundingBox!.getSize(new THREE.Vector3()).multiplyScalar(k); return out }
  const RED = '#e0341f'
  const geos = new Map<Usulan, THREE.BufferGeometry>(), geoOf = (p: Usulan) => { let g = geos.get(p); if (!g) geos.set(p, g = p.geo()); return g }
  const penuh = new Map<Rancangan, THREE.BufferGeometry>(), utuhDari = (r: Rancangan) => { let g = penuh.get(r); if (!g) penuh.set(r, g = utuh(r)); return g }
  function jet(skin: Skin | Rancangan, tail?: string, park = false): Model {
    const j = makeJet(new THREE.Scene(), U, skin, tail); j.u.uBurn.value = 0; j.gear.visible = park; for (const m of j.group.children) if (m.renderOrder === 3 || (park && (m as THREE.Mesh).geometry?.type === 'LatheGeometry')) m.visible = false
    if (park) (j.group.children[0] as THREE.Mesh).material = cat(U, USULAN.pipitParkir, RED) // mesin mati, knalpotnya gelap
    j.group.scale.setScalar(1); return { root: center(j.group, skin === 'pipit' ? geoOf(USULAN.pipitUtuh) : (j.group.children[0] as THREE.Mesh).geometry, 1) }
  }
  /** sayap luarnya merapat ke belakang, lalu terbentang lagi */
  function walet(): Model { const m = jet(WALET_OBAT), g = gerakWalet(m.root.children[0].userData.gerak); return { root: m.root, tick: t => g.set(Math.min(1, Math.max(0, 0.5 - 0.9 * Math.cos(t * 0.6)))) } }
  /** di Hanggar sayapnya bergerak pelan, supaya cirinya terlihat */
  /** pelat asingnya dilepas Direktorat sesudah misi 3.3 */
  /** Alap Damar: mesinnya tidur, lalu menyala dan makin liar, lalu tenang lagi */
  function alapDamar(): Model { const m = jet({ ...ALAP_DAMAR, mesin: [] }), d = gerakDamar(m.root.children[0].userData.gerak); let lalu = 0; return { root: m.root, tick: t => { d.ikuti(t % 11 > 3.5 && t % 11 < 8.5, Math.min(0.1, Math.max(0, t - lalu))); lalu = t } } }
  function waletDamar(): Model { const m = jet({ ...WALET_DAMAR, mesin: [] }), g = m.root.children[0].userData.gerak, d = gerakDamar(g); let lalu = 0; return { root: m.root, tick: t => { d.ikuti(t % 9 > 3 && t % 9 < 6.5, Math.min(0.1, Math.max(0, t - lalu))); lalu = t; g.uSayapLuar.value = d.angka.uDamar.value } } }
  function cermin(): Model { const m = jet(CERMIN), g = m.root.children[0].userData.gerak; return { root: m.root, tick: t => { g.uLentur.value = 0.6 * Math.sin(t * 0.8) } } }
  function rajawaliDamar(): Model { const m = jet({ ...RAJAWALI_DAMAR, mesin: [RAJAWALI_DAMAR.mesin[0], RAJAWALI_DAMAR.mesin[3]] }), g = m.root.children[0].userData.gerak, d = gerakDamar(g); let lalu = 0; return { root: m.root, tick: t => { const k = t % 14; g.uTegak.value = Math.max(0, Math.min(1, k < 7 ? (k - 3) / 2.2 : (12 - k) / 2.2)); d.ikuti(k > 2.5 && k < 8, Math.min(0.1, Math.max(0, t - lalu))); lalu = t } } }
  function alap2(): Model { const m = jet(progress('3.3') ? ALAP2_POLOS : ALAP2), g = gerakAlap2(m.root.children[0]); return { root: m.root, tick: t => g.set(0.5 - 0.5 * Math.cos(t * 0.7), 0) } }
  /** baling-balingnya berputar pelan, dan mesinnya menengadah lalu mendatar */
  function camar(): Model { const m = jet(CAMAR), n = m.root.children[0].userData.gerak as Record<'uTegak' | 'uPutar', { value: number }>; return { root: m.root, tick: t => { n.uTegak.value = Math.min(1, Math.max(0, 0.5 - 0.8 * Math.cos(t * 0.6))); n.uPutar.value = (t * 5) % (Math.PI * 2) } } }
  function angkut(band: string): Model { const h = hauler(new THREE.Scene(), U, band); h.root.removeFromParent(); const g = geoOf(USULAN.angkut), root = center(h.root, g, 1); return { root, tick: t => h.props.forEach((p, i) => { p.rotation.z = t * 9 + i }) } }
  let seeded: THREE.BufferGeometry | undefined; const seedGeo = () => { if (!seeded) { seeded = seed().scale(8.5, 8.5, 8.5).toNonIndexed(); seeded.setAttribute('aSoft', seeded.getAttribute('normal')) } return seeded }
  function penjaga(): Model { const g = seed(), root = new THREE.Group(); root.add(new THREE.Mesh(g, hullMat(U, false)), new THREE.Mesh(g, soloOutline(U, true))); return { root: center(root, g, 8.5) } }

  // --- langit senja di belakang model
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, uniforms: { uH: { value: 1 } }, vertexShader: 'out float y; void main(){ y = position.y * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `precision highp float; in float y; uniform float uH; out vec4 o; void main(){ vec2 p = floor(gl_FragCoord.xy); float d = mod(p.x + p.y, 2.0) * 0.5 + 0.25, q = y * 6.0, i = floor(q) + step(d, smoothstep(0.35, 0.65, fract(q)));
      o = vec4(i < 1.0 ? ${c('#f8cd72')} : i < 2.0 ? ${c('#f3bd86')} : i < 3.0 ? ${c('#d9a08f')} : i < 4.0 ? ${c('#a583b2')} : i < 5.0 ? ${c('#75689f')} : ${c('#4d4886')}, 1.0); }` })); sky.frustumCulled = false; sky.renderOrder = -9
  const scene = new THREE.Scene(), eye = new THREE.PerspectiveCamera(26, 1, 1, 900), paper = new THREE.Color('#fff6e4'); scene.add(sky)
  const back = new THREE.Scene(), sky2 = sky.clone(); back.add(sky2) // siluet: langit digambar dulu, lalu semua bidang satu warna gelap
  const shade = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `precision highp float; out vec4 o; void main(){ o = vec4(${c('#2b2743')}, 1.0); }` })
  // lingkaran tapak di bawah pesawat, digambar dengan garis blueprint
  const ring = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `precision highp float; out vec4 o; void main(){ o = vec4(${c('#6f97d0')}, 1.0); }` })); ring.frustumCulled = false; ring.visible = false; scene.add(ring)
  { const p: number[] = [], at = (r: number, a: number) => p.push(Math.cos(a) * r, 0, Math.sin(a) * r); for (let i = 0; i < 96; i++) { const a = (i / 96) * Math.PI * 2, b = ((i + 1) / 96) * Math.PI * 2; at(1, a); at(1, b); if (i % 2) { at(0.86, a); at(0.86, b) } if (i % 8 === 0) { at(1, a); at(i % 24 ? 1.05 : 1.12, a) } } ring.geometry.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)) }
  function shoot(gl: THREE.WebGLRenderer, to: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, s: Shot, t: number) {
    gl.setSize(w, h, false); RES.set(w, h); const bare = s.bg === 'kertas', DROP = 1.8; sky.visible = !s.bg || s.bg === 'sky'; gl.setClearColor(bare ? 0 : paper, bare ? 0 : 1); if (bare) to.clearRect(x, y, w, h)
    const n = s.models.length, gap = s.gap ?? 0; let flat = 0, tall = 0
    s.models.forEach((m, i) => { m.tick?.(t); m.root.rotation.y = s.yaw; m.root.position.set(((n - 1) / 2 - i) * gap, 0, 0); m.root.visible = true; scene.add(m.root); const z = m.root.userData.size as THREE.Vector3; flat = Math.max(flat, Math.hypot(z.x, z.z) / 2); tall = Math.max(tall, z.y / 2) })
    eye.aspect = w / h; const half = flat + ((n - 1) / 2) * gap, up = (tall + (bare ? DROP / 2 : 0)) * Math.cos(s.pitch) + flat * Math.abs(Math.sin(s.pitch)), k = Math.tan((eye.fov * Math.PI) / 360), d = Math.max(up * 1.12, (half * 1.02) / eye.aspect) / k / (s.zoom ?? 1) + flat * 0.45
    eye.position.set(0, Math.sin(s.pitch) * d, -Math.cos(s.pitch) * d); eye.up.set(0, 1, 0); eye.near = d * 0.1; eye.far = d * 4; eye.lookAt(0, 0, 0); if (bare) eye.position.y -= DROP / 2; eye.updateProjectionMatrix(); eye.updateMatrixWorld(); ring.visible = bare; ring.position.y = -tall - DROP; ring.scale.setScalar(flat); ring.rotation.y = s.yaw; U.uCam.value.copy(eye.position); U.uTime.value = t
    scene.overrideMaterial = s.dark ? shade : null; if (s.dark && !bare) { gl.autoClear = true; scene.overrideMaterial = null; gl.render(back, eye); gl.autoClear = false; gl.clearDepth(); sky.visible = false; scene.overrideMaterial = shade }
    if (s.dark && bare) { for (const m of s.models) m.root.visible = false; scene.overrideMaterial = null; gl.render(scene, eye); for (const m of s.models) m.root.visible = true; ring.visible = false; scene.overrideMaterial = shade; gl.autoClear = false } // tapaknya tetap bergaris biru, hanya pesawatnya yang gelap
    gl.render(scene, eye); gl.autoClear = true; scene.overrideMaterial = null; for (const m of s.models) m.root.removeFromParent(); to.drawImage(gl.domElement, x, y)
  }

  // --- blueprint: tiga tampak dengan skala sama, dari geometri yang sama
  const INK = 2, PAPER = '#1d3a6e', draft = new THREE.Scene(), ortho = new THREE.OrthographicCamera(), plain = (hex: string, back = false) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: back ? THREE.BackSide : THREE.FrontSide, polygonOffset: !back, polygonOffsetFactor: 1, polygonOffsetUnits: 2, uniforms: { uRes: { value: new THREE.Vector2() } },
    vertexShader: `${back ? 'in vec3 aSoft; uniform vec2 uRes;' : ''} void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); ${back ? 'vec2 d = mat3(modelViewMatrix)[0].xy * aSoft.x + mat3(modelViewMatrix)[1].xy * aSoft.y + mat3(modelViewMatrix)[2].xy * aSoft.z; gl_Position.xy += d / max(length(d), 1e-4) * 3.4 / uRes;' : ''} }`, fragmentShader: `precision highp float; out vec4 o; void main(){ o = vec4(${c(hex)}, 1.0); }` })
  const face = new THREE.Mesh(new THREE.BufferGeometry(), plain('#2a4f8f')), rim = new THREE.Mesh(new THREE.BufferGeometry(), plain('#f2f7ff', true)), fold = new THREE.LineSegments(new THREE.BufferGeometry(), plain('#8fb4e6')); for (const m of [face, rim, fold]) { m.frustumCulled = false; draft.add(m) }
  /** Tanpa `layar`: satu lembar 960x600, gambarnya di tengah. Dengan `layar`: kertasnya seluas layar, tampak atas di kiri, samping dan depan berjajar di atas, dan hasilnya sisa area yang kosong untuk model 3D (semua dalam pixel CSS). geo null = kertas kosong */
  function blueprint(gl: THREE.WebGLRenderer, cv: HTMLCanvasElement, geo: THREE.BufferGeometry | null, name: [string, string, string], comma = ',', layar?: { w: number; h: number; area: Kotak; /** batas kiri ruang kosong di samping judul, dan tepi atasnya: tampak samping dan depan mulai dari sini */ judul: { x: number; y: number }; /** lebar kolom teks di kanan yang harus dikosongkan */ teks: number }): Kotak {
    const Q = 2, W = layar ? Math.round(layar.w * Q) : 960, H = layar ? Math.round(layar.h * Q) : 600, g = cv.getContext('2d')!; cv.width = W; cv.height = H; g.fillStyle = PAPER; g.fillRect(0, 0, W, H)
    for (const big of [false, true]) for (let i = 0; i < Math.max(W, H); i += big ? 100 : 20) { g.fillStyle = big ? '#2f5392' : '#234480'; g.fillRect(i, 0, 1, H); g.fillRect(0, i, W, 1) }
    if (!geo) return { ...layar!.area, w: layar!.area.w - (layar!.area.w > layar!.area.h * 1.3 ? layar!.teks : 0) }
    geo.computeBoundingBox(); const b = geo.boundingBox!, s = b.getSize(new THREE.Vector3()), mid = b.getCenter(new THREE.Vector3()), a = layar?.area, wide = !!a && a.w > a.h * 1.3
    // layar tegak: ketiga tampak di paruh bawah
    const P = a ? { x: a.x * Q, y: (a.y + (wide ? 0 : a.h * 0.5)) * Q, w: a.w * Q, h: a.h * Q * (wide ? 1 : 0.5) } : { x: 0, y: 0, w: W, h: H }, GX = a ? 56 : 90, GY = a ? 88 : 92, font = a ? 22 : 20
    const k0 = Math.min((P.w - GX - (a ? 80 : 120)) / (s.x + Math.max(s.z, s.x)), (P.h - (a ? 92 : 116)) / s.z, (P.h - GY - (a ? 92 : 116)) / (s.y * 2)), L = s.z * k0, S = s.x * k0, T = s.y * k0, M = Math.max(L, S), x0 = P.x + (P.w - M - S - GX) / 2 + 16, y0 = P.y + (P.h - Math.max(L, T * 2 + GY)) / 2
    face.geometry = rim.geometry = geo; fold.geometry.dispose(); fold.geometry = new THREE.EdgesGeometry(geo, 26)
    const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), /** semua tampak atas berhidung ke atas */ NOSE = new THREE.Vector3(0, 0, -1), view = (x: number, y: number, w: number, h: number, dir: THREE.Vector3, up: THREE.Vector3, title: string, k = k0) => {
      const m = 8, pw = Math.round((w + m * 2) / INK), ph = Math.round((h + m * 2) / INK); gl.setSize(pw, ph, false); gl.setClearColor(0, 0); rim.material.uniforms.uRes.value.set(pw, ph)
      ortho.left = -(pw * INK) / 2 / k; ortho.right = -ortho.left; ortho.top = (ph * INK) / 2 / k; ortho.bottom = -ortho.top; ortho.near = 0.1; ortho.far = Math.max(200, s.length() * 2.2); ortho.up.copy(up); ortho.position.copy(mid).addScaledVector(dir, Math.max(80, s.length())); ortho.lookAt(mid); ortho.updateProjectionMatrix(); gl.render(draft, ortho)
      g.imageSmoothingEnabled = false; g.drawImage(gl.domElement, x - m, y - m, pw * INK, ph * INK); g.font = `${font}px ui-monospace,Menlo,Consolas,monospace`; g.textAlign = 'center'; g.fillStyle = '#cfe0fa'; g.fillText(title, x + w / 2, y - 16)
      g.strokeStyle = '#6f97d0'; g.lineWidth = 1; g.setLineDash([14, 5, 3, 5]); g.beginPath(); if (!dir.x) { /* tampak samping tanpa sumbu */ g.moveTo(x + w / 2, y - 8); g.lineTo(x + w / 2, y + h + 10) } g.stroke(); g.setLineDash([])
    }
    const say = (v: number) => `${v.toFixed(1).replace('.', comma)} m`, rule = (ax: number, ay: number, len: number, across: boolean, v: number) => {
      g.save(); g.translate(ax, ay); if (!across) g.rotate(-Math.PI / 2); g.strokeStyle = '#f6c767'; g.lineWidth = 2; g.beginPath(); const e = across ? len : -len; g.moveTo(0, 0); g.lineTo(e, 0); g.moveTo(0, -6); g.lineTo(0, 6); g.moveTo(e, -6); g.lineTo(e, 6); g.stroke()
      const w = g.measureText(say(v)).width + 12, dy = len > w + 24 ? 0 : across ? 20 : -20; g.fillStyle = PAPER; g.fillRect(e / 2 - w / 2, dy - 12, w, 24); g.fillStyle = '#f6c767'; g.textBaseline = 'middle'; g.fillText(say(v), e / 2, dy); g.textBaseline = 'alphabetic'; g.restore() }
    if (a && wide) {
      // tampak atas setinggi area
      const end = (a.x + a.w - layar!.teks) * Q - 16, u = s.x, v = s.z, k1 = Math.min((P.h - 66) / v, (end - P.x) * 0.42 / u), ax = P.x + 48, ay = P.y + 26 + (P.h - 66 - v * k1) / 2, right = ax + u * k1
      // baris samping + depan: boleh naik ke samping judul. Dua kemungkinan, ambil yang gambarnya lebih besar: tipis di atas tampak atas, atau tinggi di sebelah kanannya
      const top = layar!.judul.y * Q + 34, GAP = 108, fit = (x: number, h: number) => Math.min((end - x - GAP + 48) / (s.z + s.x), h / s.y), x1 = layar!.judul.x * Q + 60, x2 = Math.max(x1, right + 74), tipis = fit(x1, ay - top - 70), tinggi = fit(x2, P.h * 0.36), k2 = Math.max(tipis, tinggi), bx = tipis > tinggi ? x1 : x2, hy = s.y * k2, free = Math.max(0, end - bx - (s.z + s.x) * k2 - GAP + 48), fx = bx + s.z * k2 + GAP - 48 + free
      view(ax, ay, u * k1, v * k1, Y, NOSE, name[0], k1); view(bx, top, s.z * k2, hy, X.clone().negate(), Y, name[1], k2); view(fx, top, s.x * k2, hy, Z.clone().negate(), Y, name[2], k2)
      rule(ax, ay + v * k1 + 20, u * k1, true, u); rule(ax - 22, ay, v * k1, false, v); rule(bx, top + hy + 18, s.z * k2, true, s.z); rule(bx - 22, top, hy, false, s.y); rule(fx, top + hy + 18, s.x * k2, true, s.x)
      const y = Math.max(a.y, (top + hy + 22) / Q), x = (right + 8) / Q; return { x, y, w: end / Q - x, h: a.y + a.h - y }
    }
    // tampak atas di kiri; samping dan depan bertumpuk di kanannya
    const yt = P.y + (P.h - L) / 2, x2 = x0 + S + GX, yb = y0 + T + GY; view(x0, yt, S, L, Y, NOSE, name[0]); view(x2 + (M - L) / 2, y0, L, T, X.clone().negate(), Y, name[1]); view(x2 + (M - S) / 2, yb, S, T, Z.clone().negate(), Y, name[2])
    rule(x0, yt + L + 22, S, true, s.x); rule(x0 - 24, yt, L, false, s.z); rule(x2 + (M - L) / 2, y0 + T + 22, L, true, s.z); rule(x2 + (M - L) / 2 - 24, y0, T, false, s.y); rule(x2 + (M - S) / 2, yb + T + 22, S, true, s.x)
    if (!a) return { x: 0, y: 0, w: 0, h: 0 }
    const teks = Math.min(170, a.h * 0.28); return { x: a.x, y: a.y + teks, w: a.w, h: a.h * 0.5 - teks + 12 } // di bawah kolom teks
  }

  // --- isi halaman

  const list: Pesawat[] = [
    { id: 'pipit', misi: ['1.1', '1.2'], terbang: true, geo: () => geoOf(USULAN.pipitUtuh), looks: [['Bayu', () => jet('pipit', RED, true)]] },
    { id: 'alap', misi: ['1.3', '1.4', '1.5', '2.1', '2.2', '2.4'], terbang: true, geo: jetGeometry, looks: [['Bayu', () => jet('alap')], ['Raka', () => jet('senior', EKOR.raka)], ['Gilang', () => jet('senior', EKOR.gilang)], ['Togar', () => jet('senior', EKOR.togar)]] },
    { id: 'walet', misi: ['2.3'], terbang: true, geo: () => geoOf(USULAN.walet), looks: [['Bayu', () => jet('walet', WALET.bayu)], ['Raka', () => jet('walet', WALET.raka)]] },
    { id: 'angkut', misi: ['2.2'], terbang: false, geo: () => geoOf(USULAN.angkut), looks: [['1', () => angkut('#cf4a3a')], ['2', () => angkut('#e9a93b')], ['3', () => angkut('#3f93c9')]] },
    { id: 'waletTinggi', misi: ['3.1'], terbang: true, geo: () => utuhDari(WALET_OBAT), looks: [['Bayu', walet]] },
    { id: 'camar', misi: ['3.2', '4.4'], terbang: true, geo: () => utuhDari(CAMAR), looks: [['Bayu', camar]] },
    { id: 'alap2', misi: ['3.3', '3.3-uji'], terbang: true, geo: () => utuhDari(ALAP2), looks: [['Bayu', alap2]] },
    { id: 'rajawali', misi: ['3.4', '3.5'], terbang: true, geo: () => utuhDari(RAJAWALI), looks: [['Bayu', () => jet(RAJAWALI)]] },
    { id: 'waletSerbu', misi: ['3.6'], terbang: true, geo: () => utuhDari(WALET_SERBU), looks: [['Bayu', () => jet(WALET_SERBU)]] },
    { id: 'alapDamar', misi: ['4.1', '4.3'], terbang: true, geo: () => utuhDari(ALAP_DAMAR), looks: [['Bayu', alapDamar]] },
    { id: 'waletDamar', misi: ['4.2'], terbang: true, geo: () => utuhDari(WALET_DAMAR), looks: [['Bayu', waletDamar]] },
    { id: 'pipitTua', misi: ['4.5', '4.6'], terbang: true, geo: () => utuhDari(PIPIT_TUA), looks: [['Bayu', () => jet(PIPIT_TUA)]] },
    { id: 'rajawaliDamar', misi: ['4.6'], terbang: true, geo: () => utuhDari(RAJAWALI_DAMAR), looks: [['Bayu', rajawaliDamar]] },
    ...(['zainab', 'cole', 'mateo', 'hana'] as const).map((id): Pesawat => ({ id, misi: ['3.1', '3.2'], terbang: false, geo: () => utuhDari(SKUADRON[id]), looks: [['', () => jet(SKUADRON[id])]] })),
    { id: 'cermin', misi: ['4.2', '4.3'], terbang: false, geo: () => utuhDari(CERMIN), looks: [['', cermin]] },
    { id: 'penjaga', misi: ['2.1', '2.2', '2.3', '2.4'], terbang: false, geo: () => seedGeo(), looks: [['', penjaga]] },
  ]
  return { list, shoot, blueprint, U, center }
}

export interface Stage { cv: HTMLCanvasElement; shot: Shot; seen: boolean; idle: number; dirty: boolean }
/** kanvas yang bisa diputar dengan jari. upDown = geseran tegak juga dipakai (halaman yang tidak digulir) */
export function putar(el: HTMLElement, shot: Shot, upDown = false): Stage {
  const cv = el.querySelector('canvas')!, s: Stage = { cv, shot, seen: false, idle: 9, dirty: true }; let id = -1, x = 0, y = 0
  if (upDown) { el.addEventListener('touchstart', e => { if (!(e.target as Element).closest('button')) e.preventDefault() }, { passive: false }); s.seen = true } // sentakan cepat jangan dianggap gulir: ketukan tombol berikutnya bisa hilang
  el.addEventListener('pointerdown', e => { if ((e.target as Element).closest('button')) return; id = e.pointerId; x = e.clientX; y = e.clientY; if (upDown || e.pointerType === 'mouse') el.setPointerCapture(id) })
  el.addEventListener('pointermove', e => { if (e.pointerId !== id) return; shot.yaw += (e.clientX - x) * 0.011; if (upDown || e.pointerType === 'mouse') shot.pitch = Math.min(1.4, Math.max(-0.7, shot.pitch + (e.clientY - y) * 0.008)); x = e.clientX; y = e.clientY; s.idle = 0; s.dirty = true })
  for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, () => { id = -1 })
  return s
}
const still = matchMedia('(prefers-reduced-motion: reduce)').matches
/** gambar satu panggung kalau perlu, sekitar 520 pixel lebarnya supaya pixelnya sebesar di game */
export function gambar(gl: THREE.WebGLRenderer, s: Stage, dt: number, time: number) {
  if (!s.seen) return; if (!still && (s.idle += dt) > 1.2) { s.shot.yaw += dt * 0.35; s.dirty = true } if (!s.dirty) return
  const css = s.cv.clientWidth, dpr = devicePixelRatio || 1; if (!css) return
  const k = Math.max(1, Math.round((css * dpr) / 520)), w = Math.round((css * dpr) / k), h = Math.round((w * s.cv.clientHeight) / css)
  if (s.cv.width !== w || s.cv.height !== h) { s.cv.width = w; s.cv.height = h } panggung().shoot(gl, s.cv.getContext('2d')!, 0, 0, w, h, s.shot, time); s.dirty = false
}
