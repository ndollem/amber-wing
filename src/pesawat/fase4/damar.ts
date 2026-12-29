// Teknologi damar, dipakai ketiga pesawat Fase 4: inti amber yang hidup, kelopak pelat toska yang membungkusnya, urat amber di kulit pesawat, dan lidah api keemasan.
// Dua angka dari luar: uDamar 0 = tidur, 1 = burner damar menyala. uLiar 0 = jinak, 1 = burner terlalu lama dipakai, dan musuh berkumpul.
// Nyalanya berkedip cepat dan tidak teratur. Sengaja tidak berdenyut pelan: denyut pelan hanya milik orang di dalam damar (STORY.md, Fase 6).
import { hot } from '../../glsl'
import { ring, type Builder, type V } from '../../shape'
import { licin, type Ruas } from '../../laguna/loft'
import { B, SARANG, licinkan, type Cat } from '../fase3/alat'

export type AngkaDamar = Record<'uDamar' | 'uLiar' | /** arah tarikan mesin, -1 kiri sampai 1 kanan: apinya melengkung ke sana */ 'uTarik', { value: number }>
export const angkaDamar = (): AngkaDamar => ({ uDamar: { value: 0 }, uLiar: { value: 0 }, uTarik: { value: 0 } })
/** nomor sendi: kelopak yang membuka, dan lidah api */
export const KELOPAK = 6, LIDAH = 7

/** profil jari-jari sepanjang inti, t 0..1 */
const gendut = (t: number) => 0.52 + 0.5 * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.12)) ** 0.8
export interface Inti { x: number; y: number; z: number; /** panjang dan jari-jari */ L: number; r: number; /** pipih: tinggi dibanding lebar */ pipih?: number; n?: number; /** bagian celah antarkelopak, 0..1 */ celah?: number; /** sudut yang tertutup badan, kelopaknya tidak dibuat */ buang?: (a: number) => boolean }
/** inti amber di dalam kelopak pelat; cahayanya keluar dari celah antarkelopak, dan ujung kelopak menjadi bibir semburan */
export function inti(b: Builder, tandai: (dari: number, n: number) => void, { x, y, z, L, r, pipih = 1, n = 6, celah = 0.36, buang }: Inti) {
  licinkan(b, licin([0, 0.06, 0.18, 0.36, 0.56, 0.74, 0.88, 0.97].map((t): Ruas => [x, y, z + t * L, gendut(t) * r * (t < 0.03 ? 0.5 : 0.93), gendut(t) * r * pipih * (t < 0.03 ? 0.5 : 0.93)]), 16), B.Sarang)
  // cincin mulut semburan yang gelap, dengan putih panas di dalamnya
  const R = r * 0.72, E = z + L; b.loft([ring(x, y, E - 0.08 * L, R, R * pipih, 14), ring(x, y, E, R * 0.96, R * 0.96 * pipih, 14)], B.Gelap); b.loft([ring(x, y, E - 0.02, R * 0.8, R * 0.8 * pipih, 12), ring(x, y, E + 0.03, R * 0.74, R * 0.74 * pipih, 12)], B.Semburan)
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2 + Math.PI / n; if (buang?.(a0)) continue
    // satu kelopak: pelat melengkung yang sedikit terpuntir, melebar di pinggang inti lalu meruncing melewati mulut semburan
    const mulai = b.mat.length, K = 9, cincin = Array.from({ length: K }, (_, k): V[] => { const t = 0.02 + (k / (K - 1)) * 1.2, lebar = (Math.PI / n) * (t < 0.12 ? 0.98 : t < 0.8 ? 0.98 - celah * Math.min(1, (t - 0.12) / 0.2) : 0.98 - celah - ((t - 0.8) / 0.42) ** 1.3 * (0.9 - celah)), q = (t < 1 ? gendut(t) * 1.07 : gendut(1) * 1.07 - (t - 1) * 0.5) * r, a = a0 + 0.3 * t, S = 4, luar = Array.from({ length: S + 1 }, (_, j): V => { const u = a - lebar + (2 * lebar * j) / S, naik = q + 0.045 * r * Math.sin((j / S) * Math.PI); return [x + Math.cos(u) * naik, y + Math.sin(u) * naik * pipih, z + t * L] }), dalam = Array.from({ length: S + 1 }, (_, j): V => { const u = a + lebar - (2 * lebar * j) / S, m = q - 0.07 * r; return [x + Math.cos(u) * m, y + Math.sin(u) * m * pipih, z + t * L] }); return [...luar, ...dalam] })
    b.loft(cincin, B.Toska); tandai(mulai, KELOPAK)
  }
}
/** lidah api: posisinya disimpan mengumpul di mulut semburan, bentuknya dihitung di shader dari normal (keliling, panjang, lapis) */
export function lidah(b: Builder, tandai: (dari: number, n: number) => void, p: V, r: number) {
  const mulai = b.mat.length, U = r < 0.5 ? 6 : 11, T = r < 0.5 ? 5 : 9, titik = (u: number, t: number, lapis: number) => { b.pos.push(...p); b.nrm.push(u / U, t / T, lapis + Math.min(0.99, r / 4)); b.soft.push(0, 0, 0); b.mat.push(B.Kaca) }
  for (const lapis of [0, 1]) for (let t = 0; t < T; t++) for (let u = 0; u < U; u++) { const q: [number, number][] = [[u, t], [u + 1, t], [u + 1, t + 1], [u, t + 1]]; for (const k of [0, 1, 2, 0, 2, 3, 0, 2, 1, 0, 3, 2]) titik(q[k][0], q[k][1], lapis) }
  tandai(mulai, LIDAH)
}
/** GLSL titik: buka(p, inti) untuk kelopak, dan lidah(normal) untuk api. Inti terdekat dipilih dari letaknya */
export const GERAK_DAMAR = /* glsl */ `uniform float uDamar, uLiar, uTarik;
  vec3 mekar(vec3 p, vec3 e, float L, float r){ float t = clamp((p.z - e.z) / L, 0.0, 1.4); vec2 d = p.xy - e.xy; float k = t * t * r * (0.1 * uDamar + 0.34 * uLiar) * (1.0 + 0.12 * uLiar * sin(uTime * 31.0 + d.x * 9.0)); return vec3(p.xy + normalize(d + 1e-4) * k, p.z); }
  vec3 lidah(vec3 q, float pipih){ float dalam = floor(q.z), r = fract(q.z) * 4.0, a = q.x * 6.28319, t = q.y, L = r * (dalam < 0.5 ? mix(1.1, 9.0, uDamar) + 5.0 * uLiar : mix(0.6, 5.0, uDamar) + 2.0 * uLiar);
    float R = r * (dalam < 0.5 ? 1.0 : 0.55) * (1.0 + 0.3 * sin(t * 3.1)) * pow(max(0.0, 1.0 - t), 0.75); R *= 1.0 + uLiar * t * (0.55 * sin(a * 3.0 + uTime * 23.0 - t * 14.0) + 0.3 * sin(a * 2.0 - uTime * 37.0));
    vec2 c = t * t * r * uLiar * 1.5 * vec2(sin(uTime * 11.0 - t * 5.0) + 0.6 * sin(uTime * 27.0), cos(uTime * 8.3 - t * 4.0)); c.x += t * t * r * uTarik * 3.2; c *= dalam < 0.5 ? 1.0 : 0.25; return vec3(cos(a) * R + c.x, (sin(a) * R + c.y) * pipih, t * L); }`

/** warna: kulit toska alien, urat, inti, dan api. jarak = GLSL jarak (meter) dari inti terdekat ke op */
export const FUNGSI_DAMAR = /* glsl */ `uniform float uDamar, uLiar;
  float kedip(float s){ return 0.5 + 0.5 * sin(uTime * 41.0 + s * 7.0) * sin(uTime * 23.0 - s * 3.0); }
  vec2 acak2(vec2 p){ return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5); }
  float desah(vec2 p){ vec2 n = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); float a = acak2(n).x, b = acak2(n + vec2(1, 0)).x, c = acak2(n + vec2(0, 1)).x, d = acak2(n + vec2(1, 1)).x; return mix(mix(a, b, f.x), mix(c, d, f.x), f.y); }
  /** urat tipis bercabang. s = jarak dari inti, 0..1: menjalar makin jauh saat damar menyala, dan ke seluruh pesawat saat liar */
  void urat(inout vec3 col, vec2 p, float s){ float jauh = 0.16 + 0.26 * uDamar + 0.66 * uLiar; if (s > jauh) return; vec2 w = p + 0.7 * vec2(desah(p * 1.3 + 7.0), desah(p * 1.3 + 31.0));
    float n1 = desah(w * vec2(1.0, 0.42)), n2 = desah(w * vec2(2.3, 1.0) + 19.0), g1 = abs(n1 - 0.5) / max(fwidth(n1), 1e-4), g2 = abs(n2 - 0.5) / max(fwidth(n2), 1e-4), maju = smoothstep(jauh, jauh - 0.2, s); if (max(fwidth(w.x), fwidth(w.y)) > 0.5) return;
    bool besar = g1 < 0.75 + 0.35 * uLiar, kecil = g2 < 0.6 && abs(n1 - 0.5) < 0.05 + 0.1 * maju * (0.4 + uLiar); if (bayer() > maju * 1.3) return;
    if (besar || kecil) col = uLiar > 0.02 && kedip(s * 9.0) < uLiar * 0.7 ? ${hot('#fff0b8')} : besar ? ${hot('#ffbe42')} : ${hot('#ee9428')}; else if (g1 < 1.9 && bayer() < 0.35 + 0.4 * uDamar) col = ${hot('#a3501c')}; }`
/** bahan khusus: api (Kaca), inti (Sarang), dan pelat (Toska) yang diterangi inti. p = GLSL koordinat sarang, dekat = GLSL 0..1 kuatnya cahaya inti di pelat */
export const AWAL_DAMAR = (p: string, besar: string, /** kerapatan sisik di pelat datar */ rapat = 1) => `if (m > 4.5 && m < 5.5) { float T = on.y, lapis = floor(on.z), alir = 0.5 + 0.5 * sin(on.x * 50.3 + T * 9.0 - uTime * 26.0); if (uDamar + uLiar < 0.02 || bayer() > (1.0 - T * T * T) * (lapis > 0.5 ? 1.5 : 1.12) * (0.62 + 0.45 * alir)) discard; o = vec4(lapis > 0.5 ? (T < 0.55 ? ${hot('#fffbe6')} : ${hot('#ffe48a')}) : T < 0.3 ? ${hot('#ffdf7e')} : T < 0.68 ? ${hot('#ffb02e')} : ${hot('#f2701c')}, 1.0); return; }
      if (m > 11.5) { ${SARANG(p, besar, '#8a3f10')} float hidup = 0.62 + 0.38 * uDamar; col *= hidup; if (bayer() < uDamar * 0.28 + uLiar * 0.55 * kedip(op.z)) col = ${hot('#fff6d2')}; o = vec4(col, 1.0); return; }
      if (m > 10.5) { float q = dot(N, L) * 1.2 + 0.75 + N.y * 0.55 + pow(1.0 - max(0.0, dot(N, V)), 3.0) * 0.9; col = ramp(${hot('#112f3a')}, ${hot('#1d5662')}, ${hot('#3b8b90')}, ${hot('#a6dccf')}, q); if (abs(on.y) > 0.8 && op.y < 0.75) { vec2 k = op.xz * vec2(${(1.7 * rapat).toFixed(2)}, ${(1.15 * rapat).toFixed(2)}); float jauhSisik = max(fwidth(k.x), fwidth(k.y)); k.x += mod(floor(k.y), 2.0) * 0.5; float l = length(vec2(fract(k.x) - 0.5, fract(k.y))); if (jauhSisik < 0.34 && l > 0.5 && l < 0.6) col = ${hot('#112f3a')}; else if (l < 0.3) col = mix(col, ${hot('#7cc4bb')}, 0.25); } float tepi = 1.0 - abs(dot(N, V)); if (bayer() < tepi * tepi * (0.04 + 0.2 * uDamar + 0.35 * uLiar)) col = ${hot('#ffb93c')}; o = vec4(col, 1.0); return; }`
/** tambahkan damar ke cat pesawat yang sudah ada: kulit toska bersisik di sekitar inti, lalu urat yang menjalar darinya */
export const catDamar = (cat: Cat, { jarak, jangkau, sarang, besar, sisik, jari = 1.9, rapat = 1 }: { jarak: string; /** meter dari inti sampai urat terjauh */ jangkau: number; sarang: string; besar: string; /** meter: lebar kulit toska di sekitar inti */ sisik: number; /** panjang jari-jari tepi kulit toska */ jari?: number; /** kerapatan sisik di pelat datar */ rapat?: number }): Cat => ({ ...cat, fungsi: (cat.fungsi ?? '') + FUNGSI_DAMAR, awal: (cat.awal ?? '') + AWAL_DAMAR(sarang, besar, rapat),
  badan: cat.badan + `
    { float jauh = ${jarak}; vec2 kulit = abs(on.y) > 0.55 ? op.xz : abs(on.x) > 0.55 ? op.yz : op.xy; vec2 sk = vec2(kulit.x * 1.5, kulit.y * 1.05); sk.x += mod(floor(sk.y), 2.0) * 0.5; float lk = length(vec2(fract(sk.x) - 0.5, fract(sk.y))), jari = 0.5 + 0.5 * sin(kulit.x * 3.3 + 1.2 * sin(kulit.y * 0.6)), bibir = ${sisik.toFixed(2)} * (0.45 + ${jari.toFixed(2)} * jari * jari * jari);
      if (jauh < bibir) { col = ramp(${hot('#112f3a')}, ${hot('#1d5662')}, ${hot('#3b8b90')}, ${hot('#7cc4bb')}, t + 0.15); if (lk > 0.5 && lk < 0.6) col = ${hot('#0f2a35')}; if (jauh > bibir - 0.07) col = ${hot('#0f2a35')}; }
      urat(col, kulit * 0.62 + 3.0, jauh / ${jangkau.toFixed(1)}); }` })
/** penggerak halus angka damar. liar naik sendiri selama burner menyala dan turun saat dilepas; tarikannya berkelana makin kuat */
export function gerakDamar(n: AngkaDamar, /** detik burner sampai sepenuhnya liar */ lama = 7) {
  let t = 0; return { angka: n, set(damar: number, liar: number) { n.uDamar.value = damar; n.uLiar.value = liar; n.uTarik.value = 0 }, /** kuat dan arah tarikan, -1..1: untuk membelokkan jet di 4.1 */ get tarik() { return n.uTarik.value },
    ikuti(burner: boolean, dt: number) { dt = Math.min(dt, 0.1); t += dt; n.uDamar.value += ((burner ? 1 : 0) - n.uDamar.value) * Math.min(1, dt * (burner ? 5 : 2.4)); n.uLiar.value = Math.min(1, Math.max(0, n.uLiar.value + (burner ? dt / lama : -dt / 3.5))); const mau = Math.sin(t * 1.1) * 0.7 + Math.sin(t * 2.7 + 1) * 0.5; n.uTarik.value += (Math.max(-1, Math.min(1, mau)) * n.uDamar.value * (0.15 + 0.85 * n.uLiar.value) - n.uTarik.value) * Math.min(1, dt * 4) } }
}
