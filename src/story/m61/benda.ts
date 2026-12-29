// Benda khas 6.1: pelampung kapal selam Sekar, cahaya amber KM Teratai di dasar laut, dan gambar dari kamera Sekar.
import * as THREE from 'three'
import type { Fx } from '../../fx'
import { COMMON, FRAG, hot, type Uniforms } from '../../glsl'
import { box, toon } from '../toon'
import { SEKAR } from './teratai'

/** SEMENTARA: kapal selam kuning buatan sendiri, sampai desainnya di-push */
export function makeLaut(scene: THREE.Scene, uniforms: Uniforms, fx: Fx) {
  const tabung = (r: number, l: number) => new THREE.CapsuleGeometry(r, l, 4, 10).rotateX(Math.PI / 2)
  const kapal = toon(scene, uniforms, [{ g: tabung(5.5, 13), color: '#f2c230' }, { g: new THREE.CylinderGeometry(2.6, 3.2, 5, 8), color: '#f2c230', at: [0, 6.5, 1] }, { g: new THREE.CylinderGeometry(2.2, 2.6, 1.2, 8), color: '#c8461f', at: [0, 9.4, 1] }, { g: new THREE.SphereGeometry(3.6, 10, 6), color: '#6fd0d8', at: [0, 0.4, -9.4] }, { g: box(13, 0.8, 4), color: '#c8461f', at: [0, 0, 9] }, { g: box(0.8, 9, 4), color: '#c8461f', at: [0, 1, 10] }, { g: box(1.2, 5, 1.2), color: '#5d5b74', at: [0, 12, 1] }, { g: box(5, 1.4, 1.6), color: '#a98a7a', at: [5.2, 2.5, -2], turn: [0, 0.2, 0.3] }])
  kapal.position.set(SEKAR.x, 1.5, SEKAR.z); kapal.scale.setScalar(1.7)
  // pelampung bertali: tanda di permukaan selama Sekar menyelam
  const pelampung = toon(scene, uniforms, [{ g: new THREE.CylinderGeometry(9, 11, 7, 12), color: '#e8662a' }, { g: new THREE.CylinderGeometry(9.2, 9.2, 2, 12), color: '#fff4e2', at: [0, 1, 0] }, { g: box(1.6, 30, 1.6), color: '#5d5b74', at: [0, 18, 0] }, { g: box(12, 8, 0.8), color: '#f2c230', at: [6, 29, 0] }, { g: new THREE.IcosahedronGeometry(2.4, 1), color: '#ffd766', glow: 2, at: [0, 35, 0] }]); pelampung.position.set(SEKAR.x, 0, SEKAR.z); pelampung.visible = false
  // cahaya dari bawah laut: amber, berdenyut pelan
  const u = { ...uniforms, uAda: { value: 0 } }, cahaya = new THREE.Mesh(new THREE.PlaneGeometry(620, 620).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: u, depthWrite: false, transparent: true, vertexShader: COMMON + 'out vec3 wp; void main(){ wp = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }',
    fragmentShader: COMMON + FRAG + /* glsl */ `uniform float uAda; in vec3 wp; out vec4 o; void main(){ vec2 e = wp.xz - vec2(${SEKAR.x}.0, ${SEKAR.z}.0); e.x *= 1.9; vec4 a = texture(uBrush, wp.xz / 260.0 + uTime * 0.004); float r = length(e) / 270.0 + (a.g - 0.5) * 0.7 + (a.b - 0.5) * 0.4, g = uAda * (1.0 - smoothstep(0.0, 1.0, r)) * (0.8 + 0.2 * sin(uTime * 1.5)); if (bayer() > g * 1.25) discard; o = vec4(ramp(${hot('#c06a1c')}, ${hot('#eb9a32')}, ${hot('#ffc95e')}, ${hot('#fff0b8')}, g * 3.0 + (a.r - 0.5)), 1.0); }` })); cahaya.position.set(SEKAR.x, 1.2, SEKAR.z); cahaya.renderOrder = 3; scene.add(cahaya)
  let buih = 0
  return {
    /** selam 0..1: Sekar sudah di bawah; ada 0..1: cahaya kapal terlihat */
    step(dt: number, time: number, selam: number, ada: number) {
      kapal.visible = selam < 1; kapal.position.y = 1.5 + 0.5 * Math.sin(time * 0.9) - selam * 34; kapal.rotation.set(-0.35 * Math.min(1, selam * 3), 0.5, 0.03 * Math.sin(time * 0.7)); pelampung.visible = selam > 0.35; pelampung.position.y = -8 * (1 - Math.min(1, (selam - 0.35) * 3)) + 0.7 * Math.sin(time * 1.1); pelampung.rotation.set(0.05 * Math.sin(time * 0.8), 0, 0.06 * Math.sin(time * 0.6)); u.uAda.value += (ada - u.uAda.value) * Math.min(1, dt * 0.6)
      if ((buih -= dt) < 0 && selam > 0) { buih = selam < 1 ? 0.08 : 0.5; fx.wake(SEKAR.x + (Math.random() - 0.5) * 24, SEKAR.z + (Math.random() - 0.5) * 24) }
    },
  }
}

export type Bidikan = 'pasir' | 'lambung' | 'jendela' | 'daftar' | 'tanggal' | 'foto' | 'ibu'
/** gambar kecil 104 x 62 dari kamera Sekar, digambar titik per titik */
export function makeKamera(c: CanvasRenderingContext2D) {
  const W = 104, H = 62, kotak = (x: number, y: number, w: number, h: number, k: string) => { c.fillStyle = k; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)) }
  const HURUF: Record<string, string[]> = { T: ['111', '010', '010', '010', '010'], E: ['111', '100', '110', '100', '111'], R: ['110', '101', '110', '101', '101'], A: ['010', '101', '111', '101', '101'], I: ['1', '1', '1', '1', '1'], S: ['111', '100', '111', '001', '111'], U: ['101', '101', '101', '101', '111'], B: ['110', '101', '110', '101', '110'], J: ['001', '001', '001', '101', '111'], N: ['101', '111', '111', '101', '101'], M: ['101', '111', '111', '101', '101'], H: ['101', '101', '111', '101', '101'], '1': ['01', '11', '01', '01', '01'], '9': ['111', '101', '111', '001', '111'], '6': ['111', '100', '111', '101', '111'], '8': ['111', '101', '111', '101', '111'], ' ': ['0', '0', '0', '0', '0'] }
  const tulis = (s: string, x: number, y: number, k: string, b = 1) => { for (const ch of s) { const g = HURUF[ch] ?? HURUF[' ']; g.forEach((r, j) => [...r].forEach((p, i) => { if (p === '1') kotak(x + i * b, y + j * b, b, b, k) })); x += (g[0].length + 1) * b } }
  const acak = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s) }
  /** sosok yang tidur, dengan cahaya kecil berdenyut di dada */
  const orang = (x: number, y: number, t: number, k: string, ph = 0) => { kotak(x - 3, y, 7, 11, k); kotak(x - 2, y - 5, 5, 5, '#c98a5c'); kotak(x - 2, y - 6, 5, 2, '#2a1c22'); const d = Math.max(0, Math.sin(t * 1.5 + ph)) ** 4; kotak(x, y + 3, 2, 2, d > 0.35 ? '#fff6d0' : '#e89a34') }
  return (apa: Bidikan, t: number) => {
    kotak(0, 0, W, H, '#071a24'); const l = 52 + 26 * Math.sin(t * 0.55)
    if (apa === 'pasir') { for (let y = 34; y < H; y += 2) for (let x = 0; x < W; x += 2) { const d = Math.hypot((x - l) / 28, (y - 48) / 12); if (d < 1 + acak(x * 7 + y) * 0.4) kotak(x, y, 2, 2, d < 0.55 ? '#a99a7c' : '#4e5a56') } for (let i = 0; i < 8; i++) kotak((i * 17 + t * 6) % W, 8 + ((i * 23) % 40) - ((t * 5 + i * 9) % 12), 1, 1, '#9fd8d8') }
    else if (apa === 'lambung' || apa === 'jendela') { const dekat = apa === 'jendela'; for (let y = 8; y < 52; y += 2) for (let x = 0; x < W; x += 2) { const d = Math.hypot((x - l) / 40, (y - 30) / 26), n = acak(x * 3 + y * 11); kotak(x, y, 2, 2, d < 0.8 ? (n > 0.72 ? '#8a4a32' : '#6a3a34') : n > 0.8 ? '#33262c' : '#1c1f2c') } if (!dekat) tulis('TERATAI', 18, 22, Math.abs(l - 52) < 30 ? '#f0e2c8' : '#a08c80', 3)
      for (let i = 0; i < (dekat ? 3 : 7); i++) { const x = dekat ? 8 + i * 33 : 6 + i * 14, y = dekat ? 14 : 43, w = dekat ? 24 : 6, h = dekat ? 30 : 5; kotak(x - 1, y - 1, w + 2, h + 2, '#2a1c22'); kotak(x, y, w, h, '#eb9a32'); kotak(x + 1, y + 1, w - 2, h * 0.4, '#ffc95e'); if (dekat) { orang(x + 8, y + 16, t, i % 2 ? '#7a4a5a' : '#3f6a72', i); orang(x + 17, y + 19, t, '#8a6a3a', i + 2) } } }
    else if (apa === 'daftar' || apa === 'tanggal') { kotak(12, 5, 80, 54, '#d8c8a0'); kotak(51, 5, 2, 54, '#a08a68'); for (let i = 0; i < 9; i++) { kotak(17, 16 + i * 5, 20 + acak(i) * 10, 1, '#7a6a58'); kotak(57, 16 + i * 5, 18 + acak(i + 9) * 12, 1, '#7a6a58') } if (apa === 'daftar') tulis('SURABAJA', 17, 8, '#8a3a2a'); else { kotak(22, 18, 60, 27, '#f0e4c4'); tulis('1961', 30, 24, '#8a2a20', 3) } kotak(l, 30, 3, 26, '#5fb0a0'); kotak(l - 2, 27, 7, 4, '#5fb0a0') }
    else if (apa === 'foto') { kotak(30, 6, 44, 50, '#f0e4c8'); kotak(34, 10, 36, 30, '#b89a78'); orang(47, 24, 99, '#7a4a5a'); kotak(56, 28, 6, 9, '#4f7a86'); kotak(57, 23, 5, 5, '#c98a5c'); tulis('BAJU 6', 38, 46, '#6a4a3a') }
    else { for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) { const d = Math.hypot((x - 52) / 46, (y - 34) / 30); if (acak(x + y * 13) > d * 0.75) kotak(x, y, 2, 2, d < 0.5 ? '#e89a34' : d < 0.8 ? '#b0641e' : '#4a2a1c') }
      // ia berlutut, kedua lengannya mendekap ruang kosong seukuran anak
      kotak(36, 30, 14, 20, '#8a4a5e'); kotak(34, 44, 24, 9, '#6a3a50'); kotak(38, 20, 9, 10, '#d09a6c'); kotak(37, 17, 11, 6, '#2a1c22'); kotak(36, 28, 15, 3, '#c8707a'); kotak(49, 32, 17, 3, '#c8707a'); kotak(49, 43, 17, 3, '#c8707a'); kotak(65, 32, 3, 14, '#d09a6c'); kotak(50, 35, 15, 8, '#ffd77a'); const d = Math.max(0, Math.sin(t * 1.5)) ** 4; kotak(42, 35, 3, 3, d > 0.3 ? '#fff6d0' : '#ffb84a') }
    c.fillStyle = '#0d1c2240'; for (let y = 0; y < H; y += 2) c.fillRect(0, y, W, 1)
  }
}
