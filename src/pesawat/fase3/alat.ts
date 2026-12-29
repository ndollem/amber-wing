// Alat bersama untuk pesawat dan benda besar Fase 3: bahan cat, kaca bening, dan lencana lampu amber.
// Hidung -Z, 1 satuan = 1 meter. Pesawat Fase 1 dan 2 (bentuk.ts, cat.ts, jet.ts) tidak disentuh.
import * as THREE from 'three'
import { COMMON, FRAG, c, hot, ikutTema, type Uniforms } from '../../glsl'
import { soloOutline } from '../../jet'
import { HAZE } from '../../world'
import { kacaBening } from '../cat'
import { Builder, plate, ring, type V } from '../../shape'

export enum B { Badan, Aksen, Lampu, Logam, Putih, Kaca, Kedua, Bingkai, Gelap, Ban, Semburan, Toska, Sarang }
export type U = Uniforms & Record<string, THREE.IUniform>
export const ATAS: V = [0, 1, 0], SAMPING: V = [1, 0, 0]
/** empat nada dari satu warna dasar */
const nada = (hex: string, t = 't') => { const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)), k = (a: number, d: number, e: number, w = 0) => '#' + [r * a, g * d, b * e].map((v, i) => Math.min(255, Math.round(v + ([255, 246, 226][i] - v) * w)).toString(16).padStart(2, '0')).join(''); return `ramp(${c(k(0.42, 0.36, 0.5))}, ${c(k(0.7, 0.62, 0.7))}, ${c(hex)}, ${c(k(1, 1, 1, 0.4))}, ${t})` }
export { nada }

export interface Cat { /** GLSL untuk badan: isi `col`; tersedia op, on = arah bidang di badan, N = arah di dunia, t, ax = |x|, b = kuas */ badan: string; aksen: string; kedua: string; putih?: string; /** GLSL tambahan di atas warna kedua, misalnya garis geladak */ garis?: string; /** GLSL pengganti untuk bahan Lampu, misalnya kanopi amber Alap */ kanopi?: string; /** fungsi GLSL tambahan */ fungsi?: string; /** GLSL paling awal, misalnya bahan khusus yang menulis o lalu selesai */ awal?: string }
/** jendela dan lampu di dalam cat badan ditulis sebagai kuning hangat; tandai supaya tetap menyala saat malam */
const nyala = (glsl: string) => glsl.replace(/vec3\(1\.0, 0\.8[25], 0\.(47|54)\)/g, k => `menyala(${k})`)
export function catBaru(u: U, p: Cat, /** untuk benda jauh: ikut memudar ke cakrawala */ kabut = false) {
  const redup = ikutTema(), tema = redup && `if (terang < 0.5) { ${redup} }` // badan, kanopi, dan putih dirakit saat berkas dimuat, jadi masih berwarna senja
  return new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: u,
    vertexShader: COMMON + /* glsl */ `in float aMat; out vec3 op, on, n, wp; flat out float m; void main(){ op = position; m = aMat; on = normal; n = normalize(mat3(modelMatrix) * normal); wp = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }`,
    fragmentShader: COMMON + FRAG + /* glsl */ `in vec3 op, on, n, wp; flat in float m; out vec4 o; float terang = 0.0; /* 1 = bagian ini menyala sendiri, jangan ikut redup */ vec3 menyala(vec3 k){ terang = 1.0; return k; } ${p.fungsi ?? ''}
    void main(){
      vec3 N = normalize(n), V = normalize(uCam - wp), col; float t = (dot(N, L) * 0.6 + 0.4 + 0.18 * N.y) * 3.0 - 0.1, ax = abs(op.x); vec4 b = textureLod(uBrush, vec2(op.x + op.y * 0.9, op.z * 0.62) / 34.0 + 0.13, 0.0);
      ${p.awal ?? ''}
      if (m < 0.5) { ${nyala(p.badan)} ${tema} }
      else if (m < 1.5) col = ${nada(p.aksen, 't + 0.2')};
      else if (m < 2.5) { ${p.kanopi ? p.kanopi + tema : `col = ${hot('#ffd98a')};`} }
      else if (m < 3.5) col = ramp(${c('#23223a')}, ${c('#3a3950')}, ${c('#5d5b74')}, ${c('#8b88a0')}, t);
      else if (m < 4.5) { col = ${p.putih ?? nada('#e6e0e4', 't + 0.2')}; ${p.putih ? tema : ''} }
      else if (m < 5.5) col = ${nada('#b9a1cb', '1.1 + N.y * 1.3')};
      else if (m < 6.5) { col = ${nada(p.kedua, 't + 0.2')}; ${p.garis ?? ''} }
      else if (m < 7.5) col = ${nada('#c0a288')};
      else if (m < 8.5) col = ramp(${c('#171328')}, ${c('#241d38')}, ${c('#372b48')}, ${c('#4d3d58')}, t);
      else if (m < 9.5) col = ramp(${c('#2b1c30')}, ${c('#402b3d')}, ${c('#5f434d')}, ${c('#80605f')}, t);
      else if (m < 10.5) col = ${hot('#ffb03a')};
      else if (m < 11.5) { ${TOSKA} }
      else ${SARANG('(abs(on.x) > 0.6 ? op.zy : op.xz)', '0.34')}
      o = vec4(${kabut ? `haze(col, wp, ${HAZE}.0)` : 'col'}, 1.0);
    }` })
}

/** salin bagian yang dibuat di titik nol ke letaknya sendiri */
export function tempel(b: Builder, src: Builder, m: THREE.Matrix4) {
  const v = new THREE.Vector3(), r = new THREE.Matrix3().setFromMatrix4(m)
  for (let i = 0; i < src.mat.length; i++) { v.fromArray(src.pos, i * 3).applyMatrix4(m); b.pos.push(v.x, v.y, v.z); v.fromArray(src.nrm, i * 3).applyMatrix3(r).normalize(); b.nrm.push(v.x, v.y, v.z); v.fromArray(src.soft, i * 3).applyMatrix3(r).normalize(); b.soft.push(v.x, v.y, v.z); b.mat.push(src.mat[i]) }
}
/** permukaan licin dari geometri three.js, dengan normal halusnya; buang = lewati segitiga yang pusatnya memenuhi syarat */
export function licinkan(b: Builder, geo: THREE.BufferGeometry, mat: number, buang?: (c: THREE.Vector3) => boolean, balik = false) {
  const g = geo.index ? geo.toNonIndexed() : geo, P = g.getAttribute('position'), N = g.getAttribute('normal'), c = new THREE.Vector3(), v = new THREE.Vector3()
  for (let i = 0; i < P.count; i += 3) { c.set(0, 0, 0); for (let k = 0; k < 3; k++) c.add(v.fromBufferAttribute(P, i + k)); if (buang?.(c.multiplyScalar(1 / 3))) continue
    for (const k of balik ? [0, 2, 1] : [0, 1, 2]) { b.pos.push(P.getX(i + k), P.getY(i + k), P.getZ(i + k)); v.fromBufferAttribute(N, i + k); if (balik) v.negate(); b.nrm.push(v.x, v.y, v.z); b.soft.push(v.x, v.y, v.z); b.mat.push(mat) } }
}
/** warna kapal mereka: sama dengan hullMat di misi 2.1 */
export const TOSKA = `float tt = dot(N, L) * 1.35 + 0.72 + N.y * 0.5 + pow(1.0 - max(0.0, dot(N, V)), 3.0) * 1.6; col = ramp(${c('#1f3f5c')}, ${c('#327d8f')}, ${c('#9fd0cb')}, ${c('#eafaf0')}, tt);`
/** sarang lebah amber: sel rapi dengan bayangan kecil di tengahnya. p = koordinat, besar = ukuran sel */
export const SARANG = (p: string, besar: string, isi = '#7a3a12') => `{ vec2 h = ${p} / ${besar}, r = vec2(1.0, 1.7320508), a = mod(h, r) - r * 0.5, q = mod(h - r * 0.5, r) - r * 0.5, g = dot(a, a) < dot(q, q) ? a : q; vec2 s = abs(g); float e = max(dot(s, normalize(r)), s.x), k = 0.55 + 0.45 * abs(dot(N, V)); col = ramp(${hot('#a85a1c')}, ${hot('#eb9a32')}, ${hot('#ffc95e')}, ${hot('#fff0b8')}, k * 2.1 + (b.g - 0.5) * 0.9); if (e > 0.445) col = ${hot('#8a4716')}; else if (length(g * vec2(1.7, 0.8)) < 0.2) col = ${hot('#7a3a12')}; }`.replace(hot('#7a3a12'), hot(isi))

/** mesin: tabung logam dengan mulut menyala bertingkat */
export function mesin(b: Builder, x: number, y: number, z: number, r: number, panjang = 1.3, n = 12) {
  b.loft([ring(x, y, z - panjang, r * 1.18, r * 1.18, n), ring(x, y, z - panjang * 0.4, r * 1.12, r * 1.12, n), ring(x, y, z, r * 0.9, r * 0.9, n)], B.Logam)
  b.loft([ring(x, y, z - 0.05, r * 0.72, r * 0.72, n), ring(x, y, z + 0.03, r * 0.66, r * 0.66, n)], B.Semburan); b.loft([ring(x, y, z, r * 0.34, r * 0.34, n), ring(x, y, z + 0.06, r * 0.3, r * 0.3, n)], B.Lampu)
}
/** kursi dan helm pilot, terlihat dari balik kaca bening */
export function kokpit(b: Builder, z: number, y: number, k = 1) {
  b.loft([ring(0, y - 0.35 * k, z + 0.62 * k, 0.3 * k, 0.32 * k, 6, 0.6), ring(0, y + 0.42 * k, z + 0.78 * k, 0.24 * k, 0.46 * k, 6, 0.6)], B.Gelap)
  b.loft([ring(0, y - 0.1 * k, z - 0.05 * k, 0.32 * k, 0.26 * k, 8), ring(0, y - 0.02 * k, z + 0.42 * k, 0.34 * k, 0.34 * k, 8)], B.Bingkai)
  b.loft([ring(0, y + 0.44 * k, z - 0.14 * k, 0.1 * k, 0.1 * k, 8), ring(0, y + 0.46 * k, z, 0.25 * k, 0.26 * k, 8), ring(0, y + 0.46 * k, z + 0.2 * k, 0.27 * k, 0.28 * k, 8), ring(0, y + 0.42 * k, z + 0.36 * k, 0.12 * k, 0.12 * k, 8)], B.Aksen)
}
export const roda = (b: Builder, x: number, y: number, z: number, r: number, w: number, n = 12) => { const q = (X: number, k: number): V[] => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return [X, y + Math.sin(a) * r * k, z + Math.cos(a) * r * k] }); b.loft([q(x + w, 0.86), q(x + w * 0.6, 1), q(x - w * 0.6, 1), q(x - w, 0.86)], B.Ban); b.loft([q(x + w * 1.1, 0.5), q(x - w * 1.1, 0.5)], B.Bingkai) }
export const misil = (b: Builder, x: number, y: number, z: number, L = 3) => { b.loft([ring(x, y, z, 0.03, 0.03, 6), ring(x, y, z + 0.5, 0.14, 0.14, 6), ring(x, y, z + L, 0.14, 0.14, 6)], B.Putih); for (const [a, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) plate(b, [x + a * 0.1, y + d * 0.1, z + L - 0.7], [x + a * 0.1, y + d * 0.1, z + L], [x + a * 0.42, y + d * 0.42, z + L - 0.25], [x + a * 0.42, y + d * 0.42, z + L], [d, a, 0], 0.03, 0.02, B.Aksen) }

// --- lencana skuadron: lampu minyak amber di cakram gelap, dilukis mengikuti lengkung lambung

const LAMPU = ['....aaa....', '...a...a...', '..a.kkk.a..', '..a.kak.a..', '..akkkkka..', '...kaaak...', '..kaallaak.', '..kallllak.', '..kallllak.', '..kaallaak.', '...kaaak...', '..kkkkkkk..', '...aaaaa...']
let gambar: THREE.DataTexture | undefined
function lukisan() {
  if (gambar) return gambar; const n = 21, d = new Uint8Array(n * n * 4), W: Record<string, number[]> = { a: [255, 176, 58], k: [246, 231, 216], l: [255, 240, 184], g: [43, 39, 67], t: [255, 215, 102] }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const r = Math.hypot(x - 10, y - 10), q = LAMPU[y - 4]?.[x - 5], w = r > 10.4 ? null : r > 9.2 ? W.t : q && q !== '.' ? W[q] : W.g, i = ((n - 1 - y) * n + x) * 4; if (w) { d[i] = w[0]; d[i + 1] = w[1]; d[i + 2] = w[2]; d[i + 3] = 255 } }
  gambar = new THREE.DataTexture(d, n, n); gambar.magFilter = gambar.minFilter = THREE.NearestFilter; gambar.needsUpdate = true; return gambar
}
/** tempelkan di kedua sisi: z, y pusatnya dan garis tengahnya. Bentuknya dicari dengan menyinari lambung, jadi pas di badan apa pun */
export function lencana(g: THREE.BufferGeometry, u: U, z: number, y: number, besar: number, /** lebar setengah lambung; sayap dan mesin di luar ini diabaikan */ batas = 1.9) {
  const n = 7, pos: number[] = [], uv: number[] = [], P = g.getAttribute('position'), t = new THREE.Triangle(), ray = new THREE.Ray(), kena = new THREE.Vector3(), idx: number[] = []
  const tri: THREE.Triangle[] = []; for (let i = 0; i < P.count; i += 3) { t.a.fromBufferAttribute(P, i); t.b.fromBufferAttribute(P, i + 1); t.c.fromBufferAttribute(P, i + 2); if (Math.min(t.a.z, t.b.z, t.c.z) < z + besar && Math.max(t.a.z, t.b.z, t.c.z) > z - besar) tri.push(t.clone()) }
  for (const s of [1, -1]) { const dasar = pos.length / 3; let akhir = 0
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const Z = z + (i / (n - 1) - 0.5) * besar, Y = y + (j / (n - 1) - 0.5) * besar; ray.origin.set(s * 60, Y, Z); ray.direction.set(-s, 0, 0); let x = -1e9; for (const q of tri) if (ray.intersectTriangle(q.a, q.b, q.c, false, kena) && kena.x * s < batas) x = Math.max(x, kena.x * s); if (x < -1e8) x = akhir; akhir = x; pos.push(s * (x + 0.035), Y, Z); uv.push(s > 0 ? 1 - i / (n - 1) : i / (n - 1), j / (n - 1)) }
    for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const a = dasar + j * n + i; idx.push(a, a + 1, a + n, a + 1, a + n + 1, a + n) } }
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); q.setIndex(idx)
  const m = new THREE.Mesh(q, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...u, uLukis: { value: lukisan() } }, side: THREE.DoubleSide, vertexShader: COMMON + 'in vec2 uv; out vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }'.replace('in vec2 uv; ', ''), fragmentShader: COMMON + FRAG + `uniform sampler2D uLukis; in vec2 q; out vec4 o; void main(){ vec4 k = texture(uLukis, q); if (k.a < 0.5) discard; o = vec4(k.rgb, 1.0); }` })); m.renderOrder = 1; return m
}

/** satu benda: badan bercat, garis tepi, kaca bening, lencana */
/** varian yang menambah bagiannya sendiri: b = pembangun, tandai(dari, n) = beri nomor sendi pada titik sejak `dari` */
export type Kait = (b: Builder, tandai: (dari: number, n: number, sampai?: number) => void) => void
export interface Rancangan { geo: () => THREE.BufferGeometry; kaca?: () => THREE.BufferGeometry; cat: Cat | ((u: U) => THREE.Material); /** z, y, besar, batas lebar lambung */ lampu?: [number, number, number, number?]; /** mulut mesin x, y, z, jari-jari; untuk api di game */ mesin: [number, number, number, number][]; /** ujung sayap kanan */ ujung?: V; /** nosel datar: apinya ikut gepeng */ datar?: boolean; /** muatan yang ikut terpasang, dan letaknya */ muatan?: { r: Rancangan; di: V[] }; /** bagian yang bergerak: angka yang diatur dari luar, dan fungsi GLSL letak(p) serta arah(v). Angkanya ada di root.userData.gerak */ gerak?: { angka: () => Record<string, THREE.IUniform>; vertex: string; /** GLSL tambahan untuk warna garis tepi; tersedia op */ tepi?: { fungsi: string; isi: string } } }
const simpan = new Map<Rancangan, { g: THREE.BufferGeometry; k?: THREE.BufferGeometry }>()
export function bentukDari(r: Rancangan) { let s = simpan.get(r); if (!s) simpan.set(r, s = { g: r.geo(), k: r.kaca?.() }); return s }
/** buang bentuk yang sudah tidak ditampilkan, supaya memori HP tidak menumpuk */
export function lupakan(r: Rancangan) { for (const g of Object.values(simpan.get(r) ?? {})) g?.dispose(); simpan.delete(r); muat.get(r)?.dispose(); muat.delete(r); if (r.muatan) lupakan(r.muatan.r) }
/** pasang gerakan rancangan ke satu bahan: titik dan arahnya digeser di shader. tepi = bahan garis tepi, yang warnanya boleh ikut berubah */
export function gerakkan(m: THREE.ShaderMaterial, g: NonNullable<Rancangan['gerak']>, tepi = false, /** garis tepi dan bayangan: tanpa bagian tembus pandang seperti cakram baling-baling */ polos = tepi) {
  m.vertexShader = m.vertexShader.replace('void main()', `${polos ? '\n#define TEPI\n' : ''}${g.vertex} void main()`).replaceAll('vec4(position, 1.0)', 'vec4(letak(position), 1.0)').replace('mat3(modelMatrix) * normal', 'mat3(modelMatrix) * arah(normal)').replace('mat3(modelViewMatrix) * aSoft', 'mat3(modelViewMatrix) * arah(aSoft)')
  const T = tepi && g.tepi; if (T) { m.vertexShader = m.vertexShader.replace('void main(){', 'out vec3 op; void main(){ op = position;'); m.fragmentShader = m.fragmentShader.replace('out vec4 o; void main(){', `in vec3 op; out vec4 o; ${T.fungsi} void main(){`).replace(/\}\s*$/, T.isi + ' }') }
}
export function rakit(u: U, r: Rancangan) {
  const { g, k } = bentukDari(r), root = new THREE.Group(), angka = r.gerak?.angka(), v = angka ? { ...u, ...angka } : u, kulit = typeof r.cat === 'function' ? r.cat(v) : catBaru(v, r.cat), tepi = soloOutline(v); root.add(new THREE.Mesh(g, kulit), new THREE.Mesh(g, tepi))
  if (r.gerak) { root.userData.gerak = angka; gerakkan(kulit as THREE.ShaderMaterial, r.gerak); gerakkan(tepi, r.gerak, true) }
  if (r.lampu) root.add(lencana(g, u, ...r.lampu)); if (k) { const m = new THREE.Mesh(k, kacaBening(u)); m.renderOrder = 2; root.add(m) }
  for (const m of root.children) m.frustumCulled = false; return root
}
/** semua muatan digabung menjadi satu bentuk, supaya sekali gambar */
const muat = new Map<Rancangan, THREE.BufferGeometry>()
export function muatanDari(r: Rancangan) { if (!r.muatan) return; let g = muat.get(r); if (!g) { const { r: m, di } = r.muatan; muat.set(r, g = gabung(...di.map(p => bentukDari(m).g.clone().translate(...p)))) } return g }
/** badan, kaca, dan muatan menjadi satu, untuk blueprint di Hanggar */
export function utuh(r: Rancangan) { const { g, k } = bentukDari(r), m = muatanDari(r); return gabung(g, ...(k ? [k] : []), ...(m ? [m] : [])) }
/** badan dan kaca menyatu, untuk blueprint */
export function gabung(...l: THREE.BufferGeometry[]) { const o = new THREE.BufferGeometry(); for (const n of ['position', 'normal', 'aSoft', 'aMat']) { const a = l.flatMap(g => [...(g.getAttribute(n).array as Float32Array)]); o.setAttribute(n, new THREE.Float32BufferAttribute(a, n === 'aMat' ? 1 : 3)) } return o }
