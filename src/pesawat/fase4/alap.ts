// Alap Damar (4.1, 4.3): Alap Mk II yang mesin kanannya diganti inti damar. Mesin kirinya tetap mesin biasa, jadi jetnya tertarik ke satu sisi.
import { plate, type V } from '../../shape'
import { licin, tabung } from '../../laguna/loft'
import { B, licinkan, type Kait, type Rancangan } from '../fase3/alat'
import { CAT_ALAP2, DASAR2, GERAK, alap2 } from '../fase3/alap2'
import { GERAK_DAMAR, KELOPAK, angkaDamar, catDamar, inti, lidah, type Inti } from './damar'

const INTI: Inti = { x: 1.22, y: -0.18, z: 4.7, L: 3.9, r: 1.14, n: 6, celah: 0.44 }
const kait: Kait = (b, tandai) => {
  inti(b, tandai, INTI); lidah(b, tandai, [INTI.x, INTI.y, INTI.z + INTI.L], 0.78)
  // rumah mesin: kulit arang yang sama dengan badan, menggembung mulus ke inti
  licinkan(b, licin([[1.0, -0.4, 0.6, 0.55, 0.5], [1.1, -0.3, 2.4, 0.95, 0.82], [1.18, -0.2, 3.8, 1.14, 1.06], [1.22, -0.18, 4.75, 1.16, 1.14], [1.22, -0.18, 5.05, 1.02, 1.0]], 16), B.Badan)
  // mulut udara kanan tidak dipakai lagi: ditutup insang toska bercelah amber
  b.part([[[0.2, -1.8, -2.92], [1.44, -1.8, -2.92], [1.54, -0.76, -3.94], [0.2, -0.76, -3.94]].reverse() as V[]], B.Sarang)
  for (let i = 0; i < 5; i++) { const t = (i + 0.5) / 5, y = -1.76 + t * 0.98, z = -2.98 - t * 0.98; licinkan(b, tabung([[0.2, y, z], [0.85, y + 0.05, z - 0.06], [1.5, y + 0.02, z]], [0.07, 0.115, 0.06], 6), B.Toska) }
  // sirip penyeimbang kecil di sisi kiri, melawan tarikan inti
  plate(b, [-1.6, -1.0, 4.4], [-1.6, -1.0, 6.6], [-2.35, -2.0, 5.9], [-2.35, -2.0, 7.1], [-0.8, 0.6, 0], 0.09, 0.04, B.Aksen)
}
const J = `length(max(abs(op - vec3(${INTI.x}, ${INTI.y}, ${INTI.z + INTI.L / 2})) - vec3(0.7, 0.7, 1.7), 0.0))`
const CAT = catDamar(CAT_ALAP2, { jarak: J, jangkau: 12.5, sisik: 0.75, sarang: `vec2(atan(op.y - ${INTI.y}, op.x - ${INTI.x}) * 1.1, op.z)`, besar: '0.36' })
const dasar = GERAK({ uPelat: 0 }), P = `vec3(${INTI.x}, ${INTI.y}, ${INTI.z})`
const gerak = (awal: { uLipat?: number; uRoda?: number } = {}): Rancangan['gerak'] => ({ ...dasar, angka: () => ({ ...GERAK({ uPelat: 0, ...awal }).angka(), ...angkaDamar() }),
  vertex: dasar.vertex.replace('vec3 arah(', 'vec3 arahAlap(').replace('vec3 letak(', 'vec3 letakAlap(') + GERAK_DAMAR + `
  vec3 arah(vec3 v){ return aSendi > ${KELOPAK - 0.5} ? v : arahAlap(v); }
  vec3 letak(vec3 p){ if (aSendi < ${KELOPAK - 0.5}) return letakAlap(p); if (aSendi < ${KELOPAK + 0.5}) return mekar(p, ${P}, ${INTI.L.toFixed(2)}, ${INTI.r});
    #ifndef TEPI
    p += lidah(normal, 1.0);
    #endif
    return p; }` })
export const ALAP_DAMAR: Rancangan = { ...DASAR2, geo: () => alap2(kait), cat: CAT, gerak: gerak(), mesin: [[-0.94, -0.14, 8.4, 0.5], [INTI.x, INTI.y, INTI.z + INTI.L, 0.8]] }
export const ALAP_DAMAR_PARKIR: Rancangan = { ...ALAP_DAMAR, gerak: gerak({ uLipat: 1, uRoda: 1 }) }
