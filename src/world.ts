// Data dunia: satu petak kepulauan yang berulang mulus (tileable), dihitung sekali saat start.
import * as THREE from 'three'
import { setPadat } from './bangunan/padat'

export const N = 1024
export const CHUNKS = 16
/** lebar satu petak dunia. Mode ngarai memakai petak setengahnya supaya sel peta 6 m, bukan 12 m, dan dinding bisa curam */
export let WORLD = 12288
export let CELL = WORLD / N
export let CHUNK = WORLD / CHUNKS
/** jarak pandang = setengah dunia, jadi tiap chunk cukup digambar sekali */
export let VIEW = WORLD / 2
/** ganti ukuran petak; panggil lewat setMapSize di glsl.ts supaya shader ikut */
/** jarak kabut menutup penuh; di ngarai lebih dekat supaya dinding jauh dan dekat mudah dibedakan */
export let HAZE = VIEW
/** cahaya pantul di sisi teduh, 0 = tidak ada (sandbox) */
export let BOUNCE = 0
export function setWorldSize(size: number, haze = size / 2, bounce = 0) { WORLD = size; CELL = size / N; CHUNK = size / CHUNKS; VIEW = size / 2; HAZE = haze; BOUNCE = bounce }

// Arah menuju cahaya (untuk shading) dan menuju matahari yang terlihat di langit.
export const LIGHT = new THREE.Vector3(-0.42, 0.62, -0.66).normalize()
export const SUN = new THREE.Vector3(-0.42, 0.108, -0.78).normalize()

export function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const mod = (a: number, n: number) => ((a % n) + n) % n
const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
export const smooth = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t) }

// Gradient noise periodik
const GX = new Float32Array(4096), GY = new Float32Array(4096), PERM = new Uint16Array(8192)
{
  const r = rng(11)
  for (let i = 0; i < 4096; i++) { const a = r() * Math.PI * 2; GX[i] = Math.cos(a); GY[i] = Math.sin(a); PERM[i] = i }
  for (let i = 4095; i > 0; i--) { const j = (r() * (i + 1)) | 0; const t = PERM[i]; PERM[i] = PERM[j]; PERM[j] = t }
  for (let i = 0; i < 4096; i++) PERM[i + 4096] = PERM[i]
}
/** u,v dalam 0..1 per dunia; p = jumlah sel per dunia (integer) */
function noise(u: number, v: number, p: number, s: number) {
  const x = u * p, y = v * p, fx = Math.floor(x), fy = Math.floor(y)
  const x0 = mod(fx, p), y0 = mod(fy, p), x1 = (x0 + 1) % p, y1 = (y0 + 1) % p
  const dx = x - fx, dy = y - fy
  const g = (ix: number, iy: number, ax: number, ay: number) => { const h = PERM[PERM[(ix + s * 57) & 4095] + iy]; return GX[h] * ax + GY[h] * ay }
  const sx = dx * dx * dx * (dx * (dx * 6 - 15) + 10), sy = dy * dy * dy * (dy * (dy * 6 - 15) + 10)
  const a = g(x0, y0, dx, dy), b = g(x1, y0, dx - 1, dy), c = g(x0, y1, dx, dy - 1), d = g(x1, y1, dx - 1, dy - 1)
  return (a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy) * 1.5
}
export function fbm(u: number, v: number, p: number, oct: number, s: number) {
  let a = 0.5, r = 0
  for (let i = 0; i < oct; i++) { r += a * noise(u, v, p, s + i); p *= 2; a *= 0.5 }
  return r
}

const H = new Float32Array(N * N)
/** pengisi peta tinggi (N x N, baris = z) */
export type Shape = (H: Float32Array) => void
/** true = tanpa pohon, misalnya landasan */
export type Bare = (x: number, z: number) => boolean
const FOREST = new Float32Array(N * N)
const SPECIES = new Float32Array(N * N)

function bilinear(f: Float32Array, x: number, z: number) {
  const a = x / CELL, b = z / CELL, i = Math.floor(a), j = Math.floor(b), s = a - i, t = b - j
  const i0 = mod(i, N), j0 = mod(j, N) * N, i1 = (i0 + 1) % N, j1 = mod(j + 1, N) * N
  return (f[j0 + i0] * (1 - s) + f[j0 + i1] * s) * (1 - t) + (f[j1 + i0] * (1 - s) + f[j1 + i1] * s) * t
}
export const heightAt = (x: number, z: number) => bilinear(H, x, z)

/** kepulauan mode bebas; misi boleh memanggilnya lalu mengubah sebagian tanah */
export const islands: Shape = H => {
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    let u = i / N, v = j / N
    const wu = u + 0.028 * fbm(u, v, 6, 3, 1), wv = v + 0.028 * fbm(u, v, 6, 3, 5)
    const c = fbm(wu, wv, 7, 6, 10) + 0.03
    let h: number
    if (c > 0) {
      const inland = smooth(0.02, 0.26, c)
      const mount = smooth(-0.02, 0.24, fbm(u, v, 4, 3, 20))
      const r = 1 - Math.abs(fbm(wu, wv, 11, 5, 30)) * 2.4
      const r2 = Math.max(0, r) ** 2, ridge = (1.3 * r2) / (1 + 0.55 * r2) // puncak dibulatkan
      h = 62 * (1 - Math.exp(-c * 6)) + inland * (70 * (0.5 + 1.3 * fbm(u, v, 20, 4, 40)) + mount * (70 + ridge * 250) + mount * smooth(0.1, 0.7, ridge) * 80 * (0.5 - 1.6 * Math.abs(fbm(wu, wv, 34, 4, 45))))
    } else h = -75 * (1 - Math.exp(c * 7))
    H[j * N + i] = h
  }
}

function buildMaps(shape: Shape, bare?: Bare) {
  shape(H)
  const nrm = new Uint8Array(N * N * 4), hgt = new Uint16Array(N * N)
  const step = CELL * 1.5, len = Math.hypot(LIGHT.x, LIGHT.z), lx = (LIGHT.x / len) * step, lz = (LIGHT.z / len) * step, ly = (LIGHT.y / len) * step
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const k = j * N + i, h = H[k]
    const nx = H[j * N + ((i + N - 1) % N)] - H[j * N + ((i + 1) % N)]
    const nz = H[((j + N - 1) % N) * N + i] - H[((j + 1) % N) * N + i]
    const l = Math.hypot(nx, 2 * CELL, nz), ny = (2 * CELL) / l
    const u = i / N, v = j / N
    // hutan: gerombolan besar + bukaan padang; tidak di pantai atau tebing
    const f = smooth(-0.06, 0.1, fbm(u, v, 14, 4, 60) + 0.055) * smooth(5, 14, h) * smooth(0.76, 0.86, ny) * (1 - smooth(270, 380, h)) * (bare?.(i * CELL, j * CELL) ? 0 : 1)
    FOREST[k] = f
    SPECIES[k] = clamp01(0.5 + 1.55 * fbm(u, v, 9, 3, 70))
    // bayangan gunung yang dibakar ke peta
    let sh = 1
    if (h > -5) for (let s = 1, x = i * CELL, z = j * CELL, y = h + 3; s < 26; s++) {
      x += lx; z += lz; y += ly
      const d = H[mod(Math.round(z / CELL), N) * N + mod(Math.round(x / CELL), N)] - y
      if (d > 0) { sh = Math.min(sh, 1 - clamp01(d / 14)); if (sh === 0) break }
    }
    nrm[k * 4] = (nx / l * 0.5 + 0.5) * 255; nrm[k * 4 + 1] = (nz / l * 0.5 + 0.5) * 255
    nrm[k * 4 + 2] = f * 255; nrm[k * 4 + 3] = (0.12 + 0.88 * sh) * 255
    hgt[k] = THREE.DataUtils.toHalfFloat(h)
  }
  const height = new THREE.DataTexture(hgt, N, N, THREE.RedFormat, THREE.HalfFloatType)
  const info = new THREE.DataTexture(nrm, N, N, THREE.RGBAFormat)
  const sp = new Uint8Array(N * N); for (let k = 0; k < N * N; k++) sp[k] = SPECIES[k] * 255
  const species = new THREE.DataTexture(sp, N, N, THREE.RedFormat)
  for (const t of [height, info, species]) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearFilter; t.needsUpdate = true
  }
  info.minFilter = THREE.LinearMipmapLinearFilter; info.generateMipmaps = true
  return { height, info, species }
}

/** ubah tinggi tanah di satu kotak selagi bermain (parit bekas seretan 3.6). Hanya baris yang berubah yang dikirim ulang ke GPU */
export function ubahTanah(w: { height: THREE.DataTexture; info: THREE.DataTexture }, x0: number, z0: number, x1: number, z1: number, tinggi: (x: number, z: number, k: number) => number) {
  const i0 = Math.max(1, Math.floor(x0 / CELL)), i1 = Math.min(N - 2, Math.ceil(x1 / CELL)), j0 = Math.max(1, Math.floor(z0 / CELL)), j1 = Math.min(N - 2, Math.ceil(z1 / CELL)), hgt = w.height.image.data as Uint16Array, nrm = w.info.image.data as Uint8Array
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = j * N + i; H[k] = tinggi(i * CELL, j * CELL, k); hgt[k] = THREE.DataUtils.toHalfFloat(H[k]) }
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = j * N + i, nx = H[k - 1] - H[k + 1], nz = H[k - N] - H[k + N], l = Math.hypot(nx, 2 * CELL, nz); nrm[k * 4] = (nx / l * 0.5 + 0.5) * 255; nrm[k * 4 + 1] = (nz / l * 0.5 + 0.5) * 255 }
  for (const t of [w.height, w.info]) { for (let j = j0; j <= j1; j++) t.addUpdateRange((j * N + i0) * 4, (i1 - i0 + 1) * 4); t.needsUpdate = true }
}
export const tanahDi = (k: number) => H[k]

/** R = sapuan kuas, G = awan halus, B = noise halus, A = noise butir. Semua tileable. */
export function buildBrush() {
  const S = 512, r = rng(5), stroke = new Float32Array(S * S).fill(0.5), out = new Uint8Array(S * S * 4)
  for (let n = 0; n < 7000; n++) {
    const cx = r() * S, cy = r() * S, a = (r() - 0.5) * 0.9, L = 8 + r() * 26, W = 1.5 + r() * 4.5, val = r()
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(L)
    for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
      const p = (x * ca + y * sa) / L, q = (-x * sa + y * ca) / W
      if (p * p + q * q > 1) continue
      const k = mod(Math.floor(cy + y), S) * S + mod(Math.floor(cx + x), S)
      stroke[k] += (val - stroke[k]) * 0.75
    }
  }
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const k = j * S + i, u = i / S, v = j / S
    out[k * 4] = stroke[k] * 255
    out[k * 4 + 1] = clamp01(0.5 + 0.95 * fbm(u, v, 4, 5, 80)) * 255
    out[k * 4 + 2] = clamp01(0.5 + 0.95 * fbm(u, v, 24, 3, 90)) * 255
    out[k * 4 + 3] = r() * 255
  }
  const t = new THREE.DataTexture(out, S, S, THREE.RGBAFormat)
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter
  t.generateMipmaps = true; t.needsUpdate = true
  return t
}

/** Pohon per chunk, diurutkan menurut rank: menggambar n pertama = hutan yang lebih jarang. */
export interface TreeChunk { pos: Float32Array; attr: Uint8Array; count: number }
function buildTrees(bare?: Bare): TreeChunk[] {
  const r = rng(77), SP = 15.36, per = Math.round(CHUNK / SP), res: TreeChunk[] = []
  for (let cz = 0; cz < CHUNKS; cz++) for (let cx = 0; cx < CHUNKS; cx++) {
    const list: number[][] = []
    for (let j = 0; j < per; j++) for (let i = 0; i < per; i++) {
      const x = (i + 0.1 + r() * 0.8) * SP, z = (j + 0.1 + r() * 0.8) * SP, wx = cx * CHUNK + x, wz = cz * CHUNK + z
      const f = bilinear(FOREST, wx, wz), h = heightAt(wx, wz), q = r(), q2 = r(), q3 = r()
      const flat = Math.abs(heightAt(wx + 12, wz) - h) + Math.abs(heightAt(wx, wz + 12) - h) < 11
      const lone = h > 7 && h < 260 && q2 < 0.03 && flat
      if (q > f * 0.97 && !lone) continue
      if (bare?.(wx, wz)) continue
      const sp = clamp01(bilinear(SPECIES, wx, wz) + (q2 - 0.5) * 0.24)
      // cemara muncul bergerombol, plus beberapa tersebar
      const pine = fbm(wx / WORLD, wz / WORLD, 40, 2, 95) > 0.17 - (q3 < 0.06 ? 0.5 : 0) ? 1 : 0
      list.push([x, h, z, (pine ? 6.5 : 8) + q3 * 5, r(), sp, pine, r()])
    }
    list.sort((a, b) => a[4] - b[4])
    const pos = new Float32Array(list.length * 4), attr = new Uint8Array(list.length * 4)
    list.forEach((t, i) => { pos.set(t.slice(0, 4), i * 4); attr.set([(i / list.length) * 255, t[5] * 255, t[6] * 255, t[7] * 255], i * 4) })
    res.push({ pos, attr, count: list.length })
  }
  return res
}

export function buildWorld(shape: Shape = islands, bare?: Bare) {
  setPadat(null) // bangunan dunia sebelumnya; yang baru dipasang oleh rencana() lewat `bare`
  return { ...buildMaps(shape, bare), brush: buildBrush(), trees: buildTrees(bare) }
}
export type World = ReturnType<typeof buildWorld>
