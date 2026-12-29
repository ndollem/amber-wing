// Potongan shader yang dipakai bersama: dither, ramp warna, langit dan haze.
import * as THREE from 'three'
import { LIGHT, SUN, WORLD, setWorldSize, type World } from './world'

/** badai = kelabu cokelat di bawah awan, kembali ke warna asli lewat uClear 0..1 (berubah saat bermain). senja = warna asli palet. malam = semua warna palet digelapkan ke biru, kecuali yang ditulis dengan hot() */
/** petang = senja yang menggelap saat bermain lewat uClear (1 = senja, 0 = malam); warna hot() tetap menyala */
/** biru = siang sesudah perisai runtuh (akhir 5.4 dan Fase 6): langit, laut, awan, dan bayangan berganti; warna benda tetap */
export type Theme = 'senja' | 'malam' | 'badai' | 'petang' | 'biru'
let night = false, storm = false, evening = false, blue = false, putih = 0, abu = 0, hijau = false
export const currentTheme = (): Theme => (night ? 'malam' : storm ? 'badai' : evening ? 'petang' : blue ? 'biru' : 'senja')
export const isNight = () => night
/** kegelapan awan dan kubah langit di malam hari; malam beraurora lebih biru */
export const redupMalam = () => (terangMalam ? 'vec3(0.42, 0.5, 0.66)' : null)
/** faktor GLSL untuk matahari dan kilaunya: 1 = tampak */
export const sunShown = () => (night ? '0.0' : storm || evening ? 'uClear' : '1.0')
export const isStorm = () => storm
export const isEvening = () => evening
/** pengali warna malam; malam beraurora (6.4) lebih terang */
let DIM = [0.17, 0.21, 0.36], terangMalam = 0; const LIFT = [0.012, 0.014, 0.035]
const vec = (hex: string, dim: boolean) => {
  const n = parseInt(hex.slice(1), 16)
  return `vec3(${[n >> 16, (n >> 8) & 255, n & 255].map((v, i) => (dim ? (v / 255) * DIM[i] + LIFT[i] : v / 255).toFixed(4)).join(',')})`
}
/** '#rrggbb' -> vec3 GLSL (sengaja tanpa konversi colorspace: palet = warna layar) */
/** pasangan warna langit, awan, kabut, dan laut untuk tema biru. Tidak boleh dipakai sebelum Jantung hancur di 5.4 */
const BIRU: Record<string, string> = {
  '#c79aa6': '#b4d4ea', '#f8cd72': '#eaf5fb', '#9d7fae': '#8fbfe4', '#f3bd86': '#bfe0f2', '#7a68a2': '#5f9ed6', '#a583b2': '#86bfe8', '#4d4886': '#3573bd', '#75689f': '#4f90d2', '#86738f': '#9cc2dc',
  '#fcdc92': '#ffffff', '#fdf4dd': '#ffffff', '#fce3a6': '#ffffff', '#f9d080': '#fff8e0', '#d79aa8': '#e2eef6', '#fbd9a4': '#ffffff', '#a985b3': '#b7d3e8', '#eab99b': '#dcebf5',
  '#c998ad': '#c3dcec', '#e9b99a': '#e6f2f8', '#a68bb4': '#a9cbe3', '#8b80ac': '#92bbdb', '#9c8bb0': '#a3c6e0', '#5f5d90': '#7fa6c8', '#756da0': '#9dbdd8', '#8f7fae': '#bcd3e6', '#b995b4': '#d8e6f1', '#e8b5a0': '#f1f7fb', '#fbd9a8': '#ffffff',
  '#6fb5b2': '#7fdcd6', '#3f8fa3': '#35b0c4', '#2f6f94': '#2596cb', '#2a4f80': '#1f7cbb', '#233a6a': '#1c69a8', '#1a2752': '#185a96', '#fdeec4': '#ffffff', '#d6ebe2': '#ffffff', '#4a4660': '#5a6a78', '#ffc86a': '#ffe6b0',
}
/** empat ratus tahun kemudian: pohon-pohon yang selama ini merah menjadi hijau. Hanya di akhir "Siap" */
const HIJAU: Record<string, string> = { '#542a45': '#1d4a34', '#93303f': '#2c7a3e', '#c93f3a': '#4fa648', '#ee6a45': '#93cf62', '#5a3247': '#1f4a30', '#a4452f': '#3a8440', '#dd6630': '#63b04a', '#f79048': '#a6d868', '#6b3c44': '#254d30', '#b9602f': '#468c3e', '#ee8c38': '#7cbc4e', '#fdb655': '#bde070', '#6f4a42': '#2c5234', '#b9782f': '#55983f', '#e9a93b': '#8fc94f', '#ffd766': '#cdea7c', '#a3a352': '#7fb04c', '#d2c56c': '#b4d870', '#667059': '#4f7a4c', '#7d6b4c': '#4f7040', '#a98a4e': '#7a9a4c' }
/** bayangan ungu menjadi kelabu biru: hanya warna gelap yang memang ungu, bukan cat pesawat */
function netral(hex: string) { const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; if (!(b > g + 14 && r > g - 6 && b > r && Math.max(r, g, b) < 150)) return hex; return '#' + [r * 0.82, g * 1.12, b * 1.02].map(v => Math.min(255, Math.round(v)).toString(16).padStart(2, '0')).join('') }
/** makin hari makin putih: 0 = biru jernih, 1 = hampir putih */
const pucat = (hex: string) => { if (!putih) return hex; const n = parseInt(hex.slice(1), 16); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map((v, i) => Math.round(v + ([255, 253, 246][i] - v) * putih * 0.72).toString(16).padStart(2, '0')).join('') }
/** tanah yang kehilangan warna (Kano hangus, 6.2): 0 = biasa, 1 = kelabu */
const luntur = (hex: string) => { if (!abu) return hex; const n = parseInt(hex.slice(1), 16), w = [n >> 16, (n >> 8) & 255, n & 255], g = w[0] * 0.34 + w[1] * 0.52 + w[2] * 0.14; return '#' + w.map((v, i) => Math.round(v + (g * [0.97, 0.94, 0.95][i] - v) * abu).toString(16).padStart(2, '0')).join('') }
export const c = (hex: string) => (blue && hijau && HIJAU[hex] ? vec(HIJAU[hex], false) : blue ? vec(BIRU[hex] ? pucat(BIRU[hex]) : luntur(netral(hex)), false) : storm ? `gloom(${vec(hex, false)})` : evening ? `dim(${vec(hex, false)})` : vec(hex, night))
/** baris GLSL yang menggelapkan `col` sesuai tema; untuk cat yang teksnya sudah dirakit saat berkas dimuat, dengan warna senja */
export const ikutTema = () => (storm ? 'col = gloom(col);' : evening ? 'col = dim(col);' : night ? `col = col * vec3(${DIM.join(', ')}) + vec3(${LIFT.join(', ')});` : '')
/** warna yang menyala sendiri: api, percikan, lampu. Tidak ikut digelapkan */
export const hot = (hex: string) => vec(hex, false)
const v3 = (v: THREE.Vector3) => `vec3(${v.x.toFixed(5)},${v.y.toFixed(5)},${v.z.toFixed(5)})`

export function makeUniforms(w: World) {
  return { uHeight: { value: w.height }, uInfo: { value: w.info }, uSpecies: { value: w.species }, uBrush: { value: w.brush }, uTime: { value: 0 }, uCam: { value: new THREE.Vector3() }, uFlash: { value: new THREE.Vector4() }, uLamp: { value: new THREE.Vector4() }, uAim: { value: new THREE.Vector3(0, 0, -1) }, uGlow: { value: new THREE.Vector4() }, uClear: { value: 0 } }
}
export type Uniforms = ReturnType<typeof makeUniforms>

const common = () => /* glsl */ `
precision highp float;
precision highp sampler2D;
uniform sampler2D uHeight, uInfo, uSpecies, uBrush;
uniform float uTime;
uniform vec3 uCam;
uniform vec4 uFlash; // posisi ledakan terakhir + intensitas
${storm ? 'uniform float uClear; vec3 gloom(vec3 k){ return mix(vec3(dot(k, vec3(0.3, 0.5, 0.2))) * vec3(0.34, 0.30, 0.33) + k * vec3(0.33, 0.24, 0.22) + vec3(0.010, 0.010, 0.018), k, uClear); }' : ''}${evening ? 'uniform float uClear; vec3 dim(vec3 k){ return mix(k * vec3(0.36, 0.30, 0.47) + vec3(0.020, 0.014, 0.045), k, uClear); }' : ''}${night ? 'uniform vec4 uLamp, uGlow; uniform vec3 uAim; vec3 dusk(vec3 k){ return k * vec3(' + DIM.join() + ') + vec3(' + LIFT.join() + '); }' : ''}const vec3 L = ${v3(LIGHT)};
const vec3 SUN = ${v3(SUN)};
const float WORLD = ${WORLD}.0;
vec2 mapUV(vec2 p){ return p / WORLD + ${(0.5 / 1024).toFixed(8)}; }
float hAt(vec2 p){ return textureLod(uHeight, mapUV(p), 0.0).r; }
float cloudShade(vec2 p){
  float n = textureLod(uBrush, (p + uTime * vec2(9.0, 4.0)) / 6144.0, 2.0).g;
  return smoothstep(0.64, 0.68, n);
}
`
export let COMMON = common()
/** ganti ukuran petak dunia; berlaku untuk shader yang dirakit sesudahnya */
export function setMapSize(size: number, haze?: number, bounce?: number) { setWorldSize(size, haze, bounce); COMMON = common() }

const frag = () => /* glsl */ `
float bayer2(vec2 a){ a = floor(a); return fract(a.x * 0.5 + a.y * a.y * 0.75); }
float bayer(){ vec2 p = gl_FragCoord.xy; return bayer2(p * 0.5) * 0.25 + bayer2(p) + 0.03; }
// t 0..3 di antara 4 warna: bidang datar, hanya tepinya yang di-dither
vec3 ramp(vec3 a, vec3 b, vec3 d, vec3 e, float t){
  t = clamp(t, 0.0, 2.999);
  float i = floor(t), f = step(bayer(), smoothstep(0.3, 0.7, t - i));
  i += f;
  return i < 0.5 ? a : i < 1.5 ? b : i < 2.5 ? d : e;
}
float bands(float x, float n){ x *= n; return (floor(x) + step(bayer(), smoothstep(0.3, 0.7, fract(x)))) / n; }
vec3 skyBase(vec3 d){
  float e = clamp(d.y, 0.0, 1.0);
  float s = dot(normalize(d.xz + 1e-5), normalize(SUN.xz)) * 0.5 + 0.5;
  s = smoothstep(0.1, 0.97, s);
  vec3 h0 = mix(${c('#c79aa6')}, ${c('#f8cd72')}, s);
  vec3 h1 = mix(${c('#9d7fae')}, ${c('#f3bd86')}, s);
  vec3 h2 = mix(${c('#7a68a2')}, ${c('#a583b2')}, s);
  vec3 h3 = mix(${c('#4d4886')}, ${c('#75689f')}, s);
  e = bands(sqrt(e), 22.0);
  vec3 r = mix(h0, h1, smoothstep(0.10, 0.42, e));
  r = mix(r, h2, smoothstep(0.36, 0.56, e));
  r = mix(r, h3, smoothstep(0.55, 0.85, e));
  return r${night ? ` * vec3(${[0, 1, 2].map(i => ([0.42, 0.36, 0.34][i] + ([0.2, 0.3, 0.5][i] - [0.42, 0.36, 0.34][i]) * terangMalam).toFixed(3)).join(', ')}) + vec3(0.008, 0.005, 0.004)` : ''};
}
vec3 haze(vec3 col, vec3 wp, float far){${night ? /* glsl */ `
  { // lampu hidung: kerucut cahaya hangat di depan jet, bertingkat seperti warna lain
    vec3 to = wp - uLamp.xyz; float len = length(to), cone = smoothstep(0.90, 0.985, dot(to / max(len, 1.0), uAim));
    float g = bands(cone * uLamp.w * smoothstep(720.0, 60.0, len), 6.0);
    if (uGlow.w > 0.01 && wp.y > 0.6) { // cahaya di bawah laut menyinari tebing, karang, dan pohon dari bawah
      float a = bands(uGlow.w * max(0.0, exp(-length(wp - vec3(uGlow.x, 0.0, uGlow.z)) / 210.0) - 0.13), 7.0); col = col * (1.0 + a * vec3(4.0, 2.2, 0.6)) + a * vec3(0.20, 0.095, 0.012);
    }
    col = col * (1.0 + g * vec3(4.4, 3.3, 1.35)) + g * vec3(0.05, 0.035, 0.012); // mengembalikan warna siang
  }` : ''}
  if (uFlash.w > 0.0) { // ledakan menerangi sekitarnya
    float g = uFlash.w * exp(-length(wp - uFlash.xyz) / ${night ? '330.0' : storm ? 'mix(900.0, 190.0, step(uFlash.w, 1.0))' : '190.0'});
    col = mix(col, col * 0.55 + ${c('#ffc86a')} * 0.62, bands(min(g, 1.0), 6.0));
  }
  vec3 v = wp - uCam;
  float d = length(v) / far;
  float a = bands(clamp(1.0 - exp(-d * d * 2.9), 0.0, 1.0), 9.0);
  a = max(a, smoothstep(0.8, 1.0, d));
  vec3 dir = normalize(v); dir.y = max(dir.y, 0.0) ;
  vec3 h = skyBase(dir);
  h = mix(mix(h, ${c('#86738f')}, 0.62), h, smoothstep(0.35, 1.05, d) * 0.72);
  return mix(col, h, a);
}
// warna tajuk per jenis: merah -> oranye -> kuning
vec3 canopy(float sp, float t){
  if (sp < 0.33) return ramp(${c('#542a45')}, ${c('#93303f')}, ${c('#c93f3a')}, ${c('#ee6a45')}, t);
  if (sp < 0.45) return ramp(${c('#5a3247')}, ${c('#a4452f')}, ${c('#dd6630')}, ${c('#f79048')}, t);
  if (sp < 0.60) return ramp(${c('#6b3c44')}, ${c('#b9602f')}, ${c('#ee8c38')}, ${c('#fdb655')}, t);
  return ramp(${c('#6f4a42')}, ${c('#b9782f')}, ${c('#e9a93b')}, ${c('#ffd766')}, t);
}
`
export let FRAG = frag()
/** warna damar menurut terang 0..3 */
export const HOT_AMBER = `vec3 amber(float t){ return ramp(${hot('#7a3a12')}, ${hot('#c06a1c')}, ${hot('#f0a02c')}, ${hot('#ffd77a')}, t); }\n`
/** ganti tema warna; berlaku untuk shader yang dirakit sesudahnya, jadi panggil sebelum membuat dunia */
export function setTheme(t: Theme, /** tema biru: seberapa putih langitnya. Tema malam: seberapa terang auroranya */ pucatnya = 0, /** dan seberapa luntur tanahnya */ lunturnya = 0, /** pohon hijau */ hijaunya = false) { hijau = hijaunya; blue = t === 'biru'; DIM = [0.17, 0.21, 0.36].map((v, i) => v + ([0.44, 0.62, 0.78][i] - v) * (t === 'malam' ? pucatnya : 0)); terangMalam = t === 'malam' ? pucatnya : 0; putih = t === 'biru' ? pucatnya : 0; abu = lunturnya; night = t === 'malam'; storm = t === 'badai'; evening = t === 'petang'; COMMON = common(); FRAG = frag() }
