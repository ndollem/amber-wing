// Halaman usulan laguna 2.3: Walet mendarat di air, sosok kaca, dan desa di atas air. Modelnya sama dengan yang nanti dipasang di game.
import * as THREE from 'three'
import { COMMON, FRAG, makeUniforms, setTheme } from '../glsl'
import { RES } from '../jet'
import { WALET } from '../pesawat/bentuk'
import { buildBrush, type World } from '../world'
import { air, ciprat } from './air'
import { AIR, desa } from './desa'
import { pose, segitigaSosok, sosok } from './sosok'
import { TAHAP, sikap, waletAir } from './walet'

setTheme('petang')
const titik = new THREE.DataTexture(new Uint8Array(4), 1, 1); titik.needsUpdate = true
const U = makeUniforms({ height: titik, info: titik, species: titik, brush: buildBrush() } as unknown as World); U.uFlash.value.w = 0; U.uClear.value = 0.86
const gl = new THREE.WebGLRenderer({ antialias: false }); gl.setPixelRatio(1)
const $ = <T extends Element>(q: string, r: ParentNode = document) => r.querySelector(q) as unknown as T

function langit(s: THREE.Scene) {
  const u = { ...U, uBalik: { value: new THREE.Matrix4() } }, m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: u, depthTest: false, depthWrite: false, vertexShader: 'out vec2 p; void main(){ p = position.xy; gl_Position = vec4(p, 0.0, 1.0); }',
    fragmentShader: COMMON + FRAG + 'uniform mat4 uBalik; in vec2 p; out vec4 o; void main(){ vec4 a = uBalik * vec4(p, 1.0, 1.0); o = vec4(skyBase(normalize(a.xyz / a.w - uCam)), 1.0); }' })); m.frustumCulled = false; m.renderOrder = -9; s.add(m); return u.uBalik.value
}
interface Pandang { yaw: number; pitch: number; jauh: number; tuju: THREE.Vector3; fov?: number }
interface Panggung { kotak: HTMLElement; cv: HTMLCanvasElement; scene: THREE.Scene; balik: THREE.Matrix4; p: Pandang; ke: Pandang; langkah: (t: number, dt: number) => void; tampak: boolean; diam: number; putar: boolean; batas: [number, number] }
const semua: Panggung[] = [], eye = new THREE.PerspectiveCamera(34, 1, 0.5, 3000)
function panggung(kotak: HTMLElement, p: Pandang, isi: (s: THREE.Scene) => Panggung['langkah'], batas: [number, number] = [0.02, 1.2]) {
  const scene = new THREE.Scene(), s: Panggung = { kotak, cv: $('canvas', kotak), scene, balik: langit(scene), p: { ...p, tuju: p.tuju.clone() }, ke: { ...p, tuju: p.tuju.clone() }, langkah: () => { }, tampak: false, diam: 0, putar: true, batas }; s.langkah = isi(scene); let id = -1, x = 0, y = 0
  kotak.addEventListener('pointerdown', e => { if ((e.target as Element).closest('button,input')) return; id = e.pointerId; x = e.clientX; y = e.clientY; if (e.pointerType === 'mouse') kotak.setPointerCapture(id) })
  kotak.addEventListener('pointermove', e => { if (e.pointerId !== id) return; s.ke.yaw -= (e.clientX - x) * 0.009; if (e.pointerType === 'mouse') s.ke.pitch += (e.clientY - y) * 0.006; s.ke.pitch = Math.min(batas[1], Math.max(batas[0], s.ke.pitch)); x = e.clientX; y = e.clientY; s.diam = 0 })
  for (const n of ['pointerup', 'pointercancel']) kotak.addEventListener(n, () => { id = -1 })
  new IntersectionObserver(l => { s.tampak = l[0].isIntersecting }).observe(kotak); semua.push(s); return s
}
let waktu = 0
function gambar(s: Panggung, dt: number, ke?: { ctx: CanvasRenderingContext2D; w: number; h: number }) {
  let w = 0, h = 0
  if (ke) { w = ke.w; h = ke.h } else { const css = s.cv.clientWidth, dpr = devicePixelRatio || 1; if (!css) return; const k = Math.max(1, Math.round((css * dpr) / 600)); w = Math.round((css * dpr) / k); h = Math.round((w * s.cv.clientHeight) / css); if (s.cv.width !== w || s.cv.height !== h) { s.cv.width = w; s.cv.height = h } }
  const l = ke ? 1 : 1 - Math.exp(-dt * 5), p = s.p, q = s.ke; p.yaw += (q.yaw - p.yaw) * l; p.pitch += (q.pitch - p.pitch) * l; p.jauh += (q.jauh - p.jauh) * l; p.tuju.lerp(q.tuju, l); eye.fov += ((q.fov ?? 34) - eye.fov) * (ke ? 1 : 1)
  gl.setSize(w, h, false); RES.set(w, h); eye.aspect = w / h; const jauh = p.jauh * Math.max(1, 1.5 / eye.aspect), C = Math.cos(p.pitch); eye.position.set(p.tuju.x + Math.sin(p.yaw) * C * jauh, p.tuju.y + Math.sin(p.pitch) * jauh, p.tuju.z + Math.cos(p.yaw) * C * jauh); eye.lookAt(p.tuju); eye.updateProjectionMatrix(); eye.updateMatrixWorld(); U.uCam.value.copy(eye.position); U.uTime.value = waktu
  s.balik.multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse).invert(); s.langkah(waktu, dt); gl.render(s.scene, eye); const c = ke?.ctx ?? s.cv.getContext('2d')!; c.drawImage(gl.domElement, 0, 0)
}
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
const tombol = (di: string, nama: string[], pilih: (i: number) => void) => { const n = $<HTMLElement>(di); n.innerHTML = nama.map((x, i) => `<button type="button" aria-pressed="${!i}">${x}</button>`).join(''); const b = [...n.querySelectorAll('button')], tandai = (i: number) => b.forEach((x, k) => x.setAttribute('aria-pressed', String(k === i))); b.forEach((x, i) => x.addEventListener('click', () => { tandai(i); pilih(i) })); return tandai }

// --- 1. Walet
const T = { t: 0, ke: 0, main: false }, geser = $<HTMLInputElement>('#geser'), putarBtn = $<HTMLButtonElement>('#main'), angka = $<HTMLElement>('#angka')
let segitigaWalet = 0
const walet = (s: THREE.Scene, warna = WALET.bayu) => {
  const w = waletAir(U, warna), a = air(s, U), c = ciprat(s, U); s.add(w.root); segitigaWalet = w.segitiga() + c.segitiga; let maju = 0
  return (t: number, k: number, dt: number) => { const p = sikap(k); w.root.position.y = p.tinggi + (p.laju < 5 ? Math.sin(t * 1.1) * 0.07 : 0); w.root.updateMatrixWorld(); w.atur(p); if (p.laju < 5) w.root.rotation.z = Math.sin(t * 0.8) * 0.012; maju += (p.laju / 3.6) * dt * 0.55
    a.u.uMaju.value = maju; a.u.uLaju.value = Math.min(1, p.laju / 200); a.u.uJejak.value.set(1.5, p.ciprat > 0.8 ? 1 : -4, k >= 3.98 ? 0 : p.ciprat ? 1 : k > 3 ? Math.max(0, 4 - k) : -1, 0.75); c.u.uKuat.value = p.ciprat; c.visible = p.ciprat > 0.02; c.u.uTitik.value.set(1.9, 0, p.ciprat > 0.8 ? 2.2 : -3, 1) }
}
const PW: Pandang[] = [{ yaw: 2.2, pitch: 0.1, jauh: 30, tuju: V(0, 13, 0) }, { yaw: 2.1, pitch: 0.0, jauh: 28, tuju: V(0, 6, 0) }, { yaw: 2.0, pitch: 0.07, jauh: 27, tuju: V(0, 2.6, 1) }, { yaw: 2.15, pitch: 0.12, jauh: 26, tuju: V(0, 1.7, 1) }, { yaw: 2.3, pitch: 0.14, jauh: 26, tuju: V(0, 1.4, 0) }]
const pw = panggung($('#walet'), PW[0], s => { const f = walet(s); return (t, dt) => { f(t, T.t, dt) } })
function ikuti() { const i = Math.min(3, Math.floor(T.t)), k = T.t - i, a = PW[i], b = PW[i + 1]; pw.ke.tuju.y = a.tuju.y + (b.tuju.y - a.tuju.y) * k; pw.ke.jauh = a.jauh + (b.jauh - a.jauh) * k; const p = sikap(T.t), n = Math.round(T.t); geser.value = String(T.t * 100); angka.textContent = `${Math.round(p.laju)} km/jam`; $('#ket').innerHTML = `<b>${n + 1}. ${TAHAP[n].nama}.</b> ${TAHAP[n].ket}`; document.querySelectorAll('#tahap button').forEach((b, i) => b.setAttribute('aria-pressed', String(i === n))) }
const pilihTahap = (i: number) => { T.main = false; putarBtn.textContent = 'Putar'; T.ke = i }
$('#tahap').innerHTML = TAHAP.map((x, i) => `<button type="button" aria-pressed="${!i}"><canvas width="320" height="200"></canvas><span>${i + 1}. ${x.nama}</span></button>`).join('')
document.querySelectorAll('#tahap button').forEach((b, i) => b.addEventListener('click', () => pilihTahap(i)))
geser.addEventListener('input', () => { T.main = false; putarBtn.textContent = 'Putar'; T.t = T.ke = Number(geser.value) / 100; ikuti() })
putarBtn.addEventListener('click', () => { T.main = !T.main; putarBtn.textContent = T.main ? 'Jeda' : 'Putar'; if (T.main && T.t > 3.98) T.t = 0; T.ke = T.t })

// --- 2. sosok kaca
const P2 = { jalan: 0, bungkuk: 0, toleh: 0 }, K2 = { ...P2 }; let mata = 0
const PS: Pandang[] = [{ yaw: Math.PI - 0.5, pitch: 0.06, jauh: 21, tuju: V(0, 5, 0) }, { yaw: Math.PI - 1.1, pitch: 0.05, jauh: 21, tuju: V(0, 5, 0) }, { yaw: Math.PI - 1.25, pitch: 0.1, jauh: 20, tuju: V(0, 4.2, -1) }, { yaw: Math.PI + 0.55, pitch: 0.02, jauh: 11, tuju: V(0, 8, 0) }]
const tangga = (s: THREE.Scene) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.9, 0.5, 40).translate(0, -0.25, 0), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: U, vertexShader: COMMON + 'out vec3 op, wp; void main(){ op = position; wp = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }', fragmentShader: COMMON + FRAG + 'in vec3 op, wp; out vec4 o; void main(){ float q = abs(fract(op.x / 1.15) - 0.5), b = fract(sin(floor(op.x / 1.15 + 0.5) * 12.9) * 437.5); vec3 k = mix(vec3(0.58, 0.41, 0.29), vec3(0.69, 0.54, 0.40), step(0.5, b)); if (q > 0.46 || op.y < -0.02) k *= 0.55; o = vec4(dim(k), 1.0); }' })); s.add(l) }
const ps = panggung($('#sosok'), PS[0], s => { air(s, U).position.y = AIR; tangga(s); const f = sosok(s, U); return (t, dt) => { const l = Math.min(1, dt * 1.6); for (const n of ['jalan', 'bungkuk', 'toleh'] as const) P2[n] += (K2[n] - P2[n]) * l; pose(f, t, P2) } }, [-0.05, 1])
tombol('#pose', ['Berdiri', 'Berjalan', 'Merapikan damar', 'Menoleh'], i => { mata = i; Object.assign(K2, [{ jalan: 0, bungkuk: 0, toleh: 0 }, { jalan: 1, bungkuk: 0, toleh: 0 }, { jalan: 0, bungkuk: 1, toleh: 0 }, { jalan: 0, bungkuk: 0, toleh: 0.9 }][mata]); Object.assign(ps.ke, { ...PS[i], tuju: PS[i].tuju.clone() }); ps.diam = 0 })

// --- 3. desa
let segitigaDesa = 0
const PD: Pandang[] = [{ yaw: 0.1, pitch: 0.035, jauh: 420, tuju: V(0, 14, 4), fov: 34 }]
panggung($('#desa'), PD[0], s => { air(s, U).position.y = AIR; const d = desa(s, U); segitigaDesa = d.segitiga() + 3 * segitigaSosok(true); const f = [0, 1, 2].map(() => sosok(s, U, true))
  return t => { f[0].root.position.set(-70 + ((t * 1.3) % 60), 0.25, 5); f[0].root.rotation.y = -Math.PI / 2; pose(f[0], t, { jalan: 1 }); f[1].root.position.set(1, 0.25, 44 - ((t * 1.1) % 34)); pose(f[1], t + 2, { jalan: 1 }); f[2].root.position.set(19.6, 0.25, 1.4); f[2].root.rotation.y = 0.16; pose(f[2], t, { bungkuk: 0.8 }) } }, [0.02, 0.5])

// --- putaran gambar
const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches; let akhir = performance.now()
function maju(dt: number) { waktu += dt; if (T.main) { T.t = Math.min(4, T.t + dt * 0.42); T.ke = T.t; if (T.t >= 4) { T.main = false; putarBtn.textContent = 'Putar' } ikuti() } else if (Math.abs(T.ke - T.t) > 0.002) { T.t += Math.sign(T.ke - T.t) * Math.min(Math.abs(T.ke - T.t), dt * 0.8); ikuti() } }
const foto = new URLSearchParams(location.search).has('foto')
function lembar() { document.querySelectorAll<HTMLCanvasElement>('#tahap canvas').forEach((cv, i) => { const simpan = { ...pw.p, tuju: pw.p.tuju.clone() }, k = { ...pw.ke, tuju: pw.ke.tuju.clone() }, t = T.t; T.t = i; Object.assign(pw.p, { yaw: Math.PI / 2, pitch: 0.03, jauh: 31, tuju: PW[i].tuju.clone() }); Object.assign(pw.ke, { ...pw.p, tuju: pw.p.tuju.clone() }); gambar(pw, 0.016, { ctx: cv.getContext('2d')!, w: 320, h: 200 }); T.t = t; Object.assign(pw.p, simpan); Object.assign(pw.ke, k) }) }
waktu = 3; lembar(); ikuti()
$('#berat').textContent = `Desa dengan tiga sosoknya ${(segitigaDesa / 1000).toFixed(1).replace('.', ',')} ribu segitiga, Walet ${(segitigaWalet / 1000).toFixed(1).replace('.', ',')} ribu termasuk cipratan.`
if (!foto) requestAnimationFrame(function kali(now) { requestAnimationFrame(kali); const dt = Math.min(0.1, (now - akhir) / 1000); if (dt < 1 / 32) return; akhir = now; maju(dt); for (const s of semua) if (s.tampak) { s.diam += dt; if (!tenang && s.diam > 4 && s !== ps) s.ke.yaw += dt * 0.05; gambar(s, dt) } })
/** untuk alat foto: satu gambar beku dari panggung mana pun */
Object.assign(window, { potret(nama: 'walet' | 'sosok' | 'desa', w: number, h: number, o: { t?: number; pose?: Partial<typeof P2>; waktu?: number; yaw?: number; pitch?: number; jauh?: number; tuju?: [number, number, number]; sudut?: number }) {
  const s = { walet: pw, sosok: ps, desa: semua[2] }[nama], a = { walet: PW, sosok: PS, desa: PD }[nama][o.sudut ?? 0]; waktu = o.waktu ?? 3; T.t = T.ke = o.t ?? 0; Object.assign(K2, { jalan: 0, bungkuk: 0, toleh: 0 }, o.pose); Object.assign(P2, K2); const p = { ...a, ...Object.fromEntries(Object.entries(o).filter(([k]) => ['yaw', 'pitch', 'jauh'].includes(k))), tuju: o.tuju ? V(...o.tuju) : a.tuju.clone() }; Object.assign(s.p, p); Object.assign(s.ke, { ...p, tuju: p.tuju.clone() }); const cv = document.createElement('canvas'); cv.width = w; cv.height = h; gambar(s, 0.016, { ctx: cv.getContext('2d')!, w, h }); return cv.toDataURL('image/png')
} })
document.body.dataset.ready = '1'
