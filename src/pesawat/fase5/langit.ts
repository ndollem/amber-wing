// Misi 5.3, Pintu Langit: selaput perisai yang membuka, lengkung bumi, dan matahari yang tidak lagi disaring.
import * as THREE from 'three'
import { hot } from '../../glsl'
import { Builder, type V } from '../../shape'
import { B, licinkan, type Rancangan } from '../fase3/alat'
import { TEMBUS } from '../fase4/islandia'

// --- perisai: selembar selaput emas yang sangat tipis, garis tengah 900 m, melengkung. uBuka 0 = utuh, 1 = lubang 240 m di tengahnya, tersibak seperti tirai. uRobek 0..1 = terurai menjadi benang (akhir 5.4)
export const PERISAI: Rancangan = { mesin: [], geo: () => { const b = new Builder(), nr = 18, na = 48, R = 450, p = (i: number, j: number): V => { const r = R * (i / nr) ** 1.2, a = (j / na) * Math.PI * 2; return [Math.cos(a) * r, -(r * r) / 5200, Math.sin(a) * r] }; for (let i = 0; i < nr; i++) for (let j = 0; j < na; j++) { const q = [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)]; b.part([q, [...q].reverse()], B.Kaca) } return b.geometry() },
  cat: { aksen: '#ffb93c', kedua: '#a8641c', fungsi: 'uniform float uBuka, uRobek;', badan: 'col = vec3(1.0);',
    awal: `{ float r = length(op.xz), a = atan(op.z, op.x), serong = 1.0 - abs(dot(N, V)), lubang = uBuka * (118.0 + 8.0 * sin(a * 5.0 + uTime * 1.3) + 5.0 * sin(a * 11.0 - uTime * 2.1)); if (r < lubang) discard; float bibir = 1.0 - smoothstep(0.0, 46.0, r - lubang); bibir *= step(0.01, uBuka);
      vec2 h = op.xz / 9.0, d = vec2(1.0, 1.7320508), x = mod(h, d) - d * 0.5, y = mod(h - d * 0.5, d) - d * 0.5, g = dot(x, x) < dot(y, y) ? x : y; vec2 s = abs(g); float sel = max(dot(s, normalize(d)), s.x);
      vec4 q = textureLod(uBrush, op.xz / 900.0 + uTime * 0.004, 0.0); float isi = 0.1 + 0.34 * pow(serong, 2.0) + (sel > 0.46 ? 0.26 : 0.0) + bibir * 0.6 + (q.g - 0.5) * 0.25; isi *= (1.0 - smoothstep(330.0, 450.0, r));
      if (uRobek > 0.0) { float benang = abs(fract(a * 14.0 + q.r * 1.5) - 0.5); if (benang > 0.5 - 0.46 * uRobek) isi = 0.0; isi *= 1.3 - uRobek; }
      if (bayer() > isi) discard; o = vec4(bibir > 0.72 ? ${hot('#fff6d2')} : bibir > 0.3 || sel > 0.46 && serong > 0.4 ? ${hot('#ffd97e')} : q.b > 0.52 ? ${hot('#ffc04a')} : ${hot('#e8952a')}, 1.0); return; }` },
  gerak: TEMBUS(() => ({ uBuka: { value: 0 }, uRobek: { value: 0 } }), 'uniform float uBuka, uRobek;', `float r = length(p.xz), a = atan(p.z, p.x); p.y += (2.2 * sin(r * 0.03 - uTime * 1.1) + 1.4 * sin(a * 6.0 + uTime * 0.8)) * smoothstep(20.0, 160.0, r); float dekat = uBuka * exp(-max(0.0, r - 115.0) / 55.0); p.y += dekat * (26.0 + 7.0 * sin(a * 7.0 + uTime * 1.6)); p.y -= uRobek * uRobek * 90.0 * (0.5 + 0.5 * sin(a * 14.0)); return p;`) }

// --- lengkung bumi dari ketinggian: kubah lebar dengan laut, awan, dan tepi yang menyala. uBiru 0 = dunia amber, 1 = sesudah perisai runtuh
export const BUMI: Rancangan = { mesin: [], geo: () => { const b = new Builder(), g = new THREE.SphereGeometry(2000, 72, 20, 0, Math.PI * 2, 0, 0.62).translate(0, -2000, 0); licinkan(b, g, B.Badan); return b.geometry() },
  cat: { aksen: '#ffb93c', kedua: '#a8641c', fungsi: 'uniform float uBiru;',
    badan: `vec2 p = op.xz; vec4 q = textureLod(uBrush, p / 2400.0 + 0.2, 0.0), w = textureLod(uBrush, p / 900.0 + uTime * 0.0006, 0.0); float tanah = q.g + (w.g - 0.5) * 0.3, awan = w.r * 0.7 + q.b * 0.5, serong = 1.0 - max(0.0, dot(N, V)); vec3 laut = mix(tanah > 0.35 ? ${hot('#b06a4a')} : ${hot('#8f5648')}, tanah > 0.35 ? ${hot('#2f7fb8')} : ${hot('#24659c')}, uBiru), darat = mix(${hot('#a8402e')}, b.g > 0.5 ? ${hot('#5f9a4a')} : ${hot('#7fae58')}, uBiru);
      col = tanah > 0.56 ? darat : laut; if (awan > 0.66 + bayer() * 0.06) col = mix(${hot('#ffd9a0')}, ${hot('#ffffff')}, uBiru); else if (awan > 0.6) col = mix(col, mix(${hot('#eab07a')}, ${hot('#c9dcec')}, uBiru), 0.5);
      if (serong > 0.93 - bayer() * 0.05) col = mix(${hot('#ffe7a8')}, ${hot('#d8f0ff')}, uBiru); else if (serong > 0.84 - bayer() * 0.06) col = mix(${hot('#ffbe5a')}, ${hot('#7fc0ee')}, uBiru);` },
  gerak: { angka: () => ({ uBiru: { value: 0 } }), vertex: 'vec3 arah(vec3 v){ return v; } vec3 letak(vec3 p){ return p; }' } }

// --- matahari di luar perisai: putih, terlalu besar, permukaannya bergolak. Jari-jari 100; taruh jauh dan besarkan
export const MATAHARI: Rancangan = { mesin: [], geo: () => { const b = new Builder(); licinkan(b, new THREE.SphereGeometry(100, 40, 26), B.Semburan); licinkan(b, new THREE.SphereGeometry(128, 40, 26), B.Kaca); return b.geometry() },
  cat: { aksen: '#ffffff', kedua: '#ffd97e', fungsi: 'uniform float uMarah;', badan: 'col = vec3(1.0);',
    awal: `{ vec3 k = normalize(op); vec2 p = vec2(atan(k.z, k.x) * 0.42, k.y * 0.8); vec4 q = textureLod(uBrush, p * 0.5 + uTime * 0.004, 0.0), w = textureLod(uBrush, p * 1.3 - uTime * 0.01 + q.rg * 0.12, 0.0); float serong = 1.0 - abs(dot(N, V));
      if (m > 4.5 && m < 5.5) { float lidah = 0.5 + 0.5 * sin(atan(dot(k, normalize(cross(V, vec3(0.0, 1.0, 0.0)))), k.y) * 9.0 + uTime * 0.7 + w.g * 5.0); if (bayer() > (1.0 - serong) * 0.0 + (1.0 - smoothstep(0.35, 0.98, serong)) * smoothstep(0.1, 0.42, serong) * (0.35 + 0.5 * lidah * uMarah)) discard; o = vec4(lidah > 0.6 ? ${hot('#fff3cf')} : ${hot('#ffe2a0')}, 1.0); return; }
      float golak = w.g + (q.g - 0.5) * 0.8; o = vec4(golak > 0.66 - 0.06 * uMarah ? ${hot('#ffffff')} : golak > 0.42 ? ${hot('#fffbe8')} : golak > 0.3 ? ${hot('#ffeeb8')} : ${hot('#ffd884')}, 1.0); return; }` },
  gerak: TEMBUS(() => ({ uMarah: { value: 0.6 } })) }
