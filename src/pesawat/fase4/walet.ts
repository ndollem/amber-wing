// Walet Damar (4.2): Walet serbu dengan inti damar di sepanjang punggungnya. Sayap luarnya merapat ke belakang saat burner menyala, ditarik selaput toska, bukan silinder.
import { licin } from '../../laguna/loft'
import { B, licinkan, type Kait, type Rancangan } from '../fase3/alat'
import { menyatu, type Irisan } from '../fase3/menyatu'
import { DALAM, SAYAP_SERBU, WALET_SERBU, catWalet, serbu } from '../fase3/walet3'
import { GERAK_DAMAR, KELOPAK, angkaDamar, catDamar, inti, lidah, type Inti } from './damar'

const INTI: Inti = { x: 0, y: 0.8, z: 0.1, L: 6.9, r: 0.9, pipih: 0.78, n: 7, buang: a => Math.sin(a) < -0.6 }
const TETAP: Irisan[] = [...DALAM, [3.6, 0.5, 6.9, 0.14, 0.24], [3.95, 1.06, 6.55, 0.16, 0.21], [4.4, 1.78, 4.6, 0.19, 0.15], [4.55, 2.3, 3.9, 0.195, 0.03]]
const LUAR: Irisan[] = [[2.9, 3.2, 4.6, 0.12, 0.05], [3.4, 2.6, 5.6, 0.14, 0.14], [3.95, 2.2, 6.5, 0.16, 0.16], ...SAYAP_SERBU.slice(-3)]
/** poros sayap luar (x, z) dan sudut merapat penuh */
const POROS = [3.4, 3.9], RAPAT = (36 * Math.PI) / 180
const kait: Kait = (b, tandai) => {
  inti(b, tandai, INTI); lidah(b, tandai, [0, INTI.y, INTI.z + INTI.L], 0.6)
  // pangkalnya di belakang kanopi: punggung nila yang mengalir ke inti
  licinkan(b, licin([[0, 0.86, -2.9, 0.1, 0.08], [0, 0.9, -2, 0.44, 0.3], [0, 0.88, -0.9, 0.7, 0.52], [0, INTI.y, 0.15, 0.86, 0.68], [0, INTI.y, 0.5, 0.78, 0.6]], 14), B.Kedua)
  // ekor toska menutup bekas nosel datar, menyatu ke bawah inti
  licinkan(b, licin([[0, 0.1, 5.6, 0.9, 0.42], [0, 0.12, 6.7, 0.88, 0.42], [0, 0.22, 7.5, 0.6, 0.3], [0, 0.34, 8.3, 0.24, 0.12], [0, 0.4, 8.8, 0.03]], 12), B.Toska)
  for (const s of [-1, 1]) {
    let m = b.mat.length; menyatu(b, LUAR, B.Badan, s as 1 | -1); tandai(m, 1)
    // selaput toska menutup sambungannya: pangkalnya di badan, ujungnya di sayap luar, jadi ikut meregang saat sayap merapat
    m = b.mat.length; menyatu(b, [[1.7, 5.2, 5.7, 0.3, 0.02], [2.3, 3.7, 6.15, 0.24, 0.16], [2.9, 2.3, 6.0, 0.24, 0.18], [3.5, 1.5, 6.6, 0.24, 0.17], [4.1, 2.2, 6.0, 0.25, 0.14], [4.8, 3.3, 5.6, 0.27, 0.1], [5.6, 4.7, 5.9, 0.32, 0.05], [6.2, 5.7, 6.1, 0.37, 0.02]], B.Toska, s as 1 | -1); for (let i = m; i < b.mat.length; i++) if (Math.abs(b.pos[i * 3]) > 3.2) tandai(i, 1, i + 1)
    // ujung batang ekor berselubung toska, meruncing
    licinkan(b, licin([[1.66 * s, 0.13, 6.9, 0.2, 0.17], [1.7 * s, 0.14, 7.3, 0.28, 0.24], [1.8 * s, 0.12, 8.3, 0.2, 0.17], [1.93 * s, 0.1, 9.9, 0.02]], 9), B.Toska)
  }
}
const f4 = (n: number) => n.toFixed(4)
const J = `length(max(abs(op - vec3(0.0, ${INTI.y}, ${INTI.z + INTI.L / 2})) - vec3(0.35, 0.3, 2.9), 0.0))`
export const WALET_DAMAR: Rancangan = { ...WALET_SERBU, geo: () => serbu({ tetap: TETAP, kait }), datar: false, mesin: [[0, INTI.y, INTI.z + INTI.L, 0.6]],
  cat: catDamar(catWalet(SAYAP_SERBU, 4.9), { jarak: J, jangkau: 9.5, sisik: 0.5, rapat: 2.1, sarang: `vec2(atan(op.y - ${INTI.y}, op.x) * 0.85, op.z)`, besar: '0.32' }),
  gerak: { angka: () => ({ uSayapLuar: { value: 0 }, ...angkaDamar() }), vertex: `in float aSendi; uniform float uSayapLuar;` + GERAK_DAMAR + `
  vec3 datar(vec3 v, float a){ float k = cos(a), s = sin(a); return vec3(v.x * k - v.z * s, v.y, v.x * s + v.z * k); }
  vec3 arah(vec3 v){ if (aSendi < 0.5 || aSendi > 1.5) return v; float q = sign(position.x); v.x *= q; v = datar(v, uSayapLuar * ${f4(RAPAT)}); v.x *= q; return v; }
  vec3 letak(vec3 p){ if (aSendi < 0.5) return p;
    if (aSendi < 1.5) { float q = sign(position.x); vec3 e = vec3(${f4(POROS[0])}, 0.0, ${f4(POROS[1])}); p.x *= q; p = e + datar(p - e, uSayapLuar * ${f4(RAPAT)}); p.x *= q; return p; }
    if (aSendi < ${KELOPAK + 0.5}) return mekar(p, vec3(0.0, ${INTI.y}, ${INTI.z}), ${INTI.L.toFixed(2)}, ${INTI.r});
    #ifndef TEPI
    p += lidah(normal, ${INTI.pipih});
    #endif
    return p; }` } }
