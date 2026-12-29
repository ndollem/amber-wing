// Benda yang ditampilkan di dalam suasana misinya, untuk halaman desain.
import * as THREE from 'three'
import { hot } from '../glsl'
import { Builder } from '../shape'
import { acak, licin } from '../laguna/loft'
import { B, licinkan, type Rancangan } from './fase3/alat'
import type { Adegan } from './fase4/daftar'
import { BUMI } from './fase5/langit'
import { BENIH, SELAM, TERATAI } from './fase6/laut'
import { COLE_ORBIT, PAYUNG } from './fase6/orbit'

/** dasar laut: pasir bergelombang yang menghilang ke dalam gelap, karang tabung, dan batu */
const DASAR: Rancangan = { mesin: [], geo: () => { const b = new Builder(), g = new THREE.PlaneGeometry(260, 260, 60, 60).rotateX(-Math.PI / 2), P = g.getAttribute('position') as THREE.BufferAttribute, h = (x: number, z: number) => -0.7 + 0.5 * Math.sin(x * 0.17 + z * 0.06) + 0.35 * Math.sin(z * 0.23 - x * 0.09) + Math.max(0, Math.hypot(x, z) - 40) * 0.05 * (1 + Math.sin(x * 0.05 + 1) * Math.sin(z * 0.06)); for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), d = Math.hypot(x, z); P.setY(i, d < 9 ? -0.05 : h(x, z) * Math.min(1, (d - 9) / 14)) } g.computeVertexNormals(); licinkan(b, g, B.Badan)
  const r = acak(44); for (let i = 0; i < 26; i++) { const a = r() * 6.28, q = 17 + r() * 52, x = Math.cos(a) * q, z = Math.sin(a) * q, y = h(x, z); if (i % 3) for (let k = 0; k < 4; k++) { const H = 1.4 + r() * 3.6, X = x + (r() - 0.5) * 2.4, Z = z + (r() - 0.5) * 2.4; licinkan(b, licin([[X, y - 0.6, Z, 0.34], [X + r() * 0.4, y + H * 0.6, Z, 0.42], [X + r() * 0.6, y + H, Z, 0.62], [X + r() * 0.6, y + H + 0.1, Z, 0.36]], 9), i % 2 ? B.Aksen : B.Kedua) } else licinkan(b, new THREE.IcosahedronGeometry(1.2 + r() * 2, 1).scale(1.3, 0.7, 1).rotateY(r() * 6).translate(x, y, z), B.Logam) } return b.geometry() },
  cat: { aksen: '#b8506a', kedua: '#d08a4a', badan: 'col = vec3(1.0);', awal: `{ float d = length(op.xz), jauh = smoothstep(46.0, 104.0, d); if (bayer() < jauh * 1.02) discard; if (m < 0.5) { float g = b.g * 0.5 + b.r * 0.5, riak = sin(op.x * 1.1 + op.z * 0.5 + b.b * 6.0); o = vec4(ramp(${hot('#0c2a40')}, ${hot('#17506a')}, ${hot('#2f8290')}, ${hot('#7fc4b4')}, t * 0.8 + (g - 0.5) * 1.1 + (riak > 0.86 ? 0.5 : 0.0) - d * 0.016), 1.0); return; } }` } }
/** 6.1: benih yang baru ditanam di samping KM Teratai, dengan kapal selam Sekar menungguinya */
export const DI_LAUT: Adegan = { latar: 'laut', isi: [{ r: BENIH, di: [0, 0, 0], s: 2.2, a: { uAkar: 0.45 } }, { r: TERATAI, di: [-4, 1.4, 27], putar: [0.02, 1.32, 0.12] }, { r: SELAM, di: [9.5, 5.4, -1], putar: [0.12, 1.35, 0], a: { uLampu: 1 } }, { r: DASAR, di: [0, 0, 0] }] }
/** 6.4: payung di atas lengkung bumi, dan jet Cole di puncaknya */
export const DI_ORBIT: Adegan = { latar: 'orbit', isi: [{ r: PAYUNG, di: [0, 0, 0] }, { r: BUMI, di: [0, 40, 0], s: 1.7, a: { uBiru: 0.0 } }, { r: COLE_ORBIT, di: [-15, 533, -13], putar: [0.1, -1.0, 0.12] }] }
