// Alap Damar (4.1, 4.3): Alap Mk II bermesin damar. Yang resmi versi A, dipilih pemilik game 2026-12-29: satu inti besar di ekor, di antara dua sirip, disuapi kedua mulut udaranya.
// Versi B (kedua mesinnya damar) tidak dipakai, tetapi disimpan.
import { licin } from '../../laguna/loft'
import { B, licinkan, type Kait, type Rancangan } from '../fase3/alat'
import { CAT_ALAP2, DASAR2, GERAK, alap2 } from '../fase3/alap2'
import { GERAK_DAMAR, KELOPAK, angkaDamar, catDamar, inti, lidah, type Inti } from './damar'

const TENGAH: Inti = { x: 0, y: -0.14, z: 4.9, L: 4.5, r: 1.42, n: 8, celah: 0.44 }, SAMPING: Inti = { x: 1.18, y: -0.18, z: 4.8, L: 3.8, r: 1.02, n: 6, celah: 0.42 }
const dasar = GERAK({ uPelat: 0 })
function versi(I: Inti, kait: Kait, saluran: [number, number, number, number, number][], kotak: [number, number, number], api: number) {
  const kembar = I.x > 0, P = `vec3(${kembar ? `sign(position.x) * ${I.x}` : '0.0'}, ${I.y}, ${I.z})`, jarak = `length(max(abs(vec3(${kembar ? 'ax' : 'op.x'}, op.yz) - vec3(${I.x.toFixed(2)}, ${I.y}, ${I.z + I.L / 2})) - vec3(${kotak.join(', ')}), 0.0))`
  const gerak = (awal: { uLipat?: number; uRoda?: number } = {}): Rancangan['gerak'] => ({ ...dasar, angka: () => ({ ...GERAK({ uPelat: 0, ...awal }).angka(), ...angkaDamar() }),
    vertex: dasar.vertex.replace('vec3 arah(', 'vec3 arahAlap(').replace('vec3 letak(', 'vec3 letakAlap(') + GERAK_DAMAR + `
  vec3 arah(vec3 v){ return aSendi > ${KELOPAK - 0.5} ? v : arahAlap(v); }
  vec3 letak(vec3 p){ if (aSendi < ${KELOPAK - 0.5}) return letakAlap(p); if (aSendi < ${KELOPAK + 0.5}) return mekar(p, ${P}, ${I.L.toFixed(2)}, ${I.r});
    #ifndef TEPI
    p += lidah(normal, 1.0);
    #endif
    return p; }` })
  const mesin = (kembar ? [-1, 1] : [0]).map((s): [number, number, number, number] => [s * I.x, I.y, I.z + I.L, api])
  const terbang: Rancangan = { ...DASAR2, geo: () => alap2(kait, saluran), cat: catDamar(CAT_ALAP2, { jarak, jangkau: kembar ? 9.5 : 11, sisik: kembar ? 0.42 : 0.6, jari: 0.7, sarang: `vec2(atan(op.y - ${I.y}, ${kembar ? `ax - ${I.x}` : 'op.x'}) * ${(I.r * 0.96).toFixed(2)}, op.z)`, besar: '0.36' }), gerak: gerak(), mesin }
  return { terbang, parkir: { ...terbang, gerak: gerak({ uLipat: 1, uRoda: 1 }) } as Rancangan }
}
const A = versi(TENGAH, (b, tandai) => {
  inti(b, tandai, TENGAH); lidah(b, tandai, [0, TENGAH.y, TENGAH.z + TENGAH.L], 1.0)
  // rumah mesin: kedua saluran udara bertemu di sini, lalu menggembung mulus ke inti
  licinkan(b, licin([[0, -0.3, 1.2, 1.5, 0.8], [0, -0.26, 2.8, 1.72, 1.06], [0, -0.18, 4.0, 1.6, 1.28], [0, TENGAH.y, 4.95, 1.46, 1.42], [0, TENGAH.y, 5.3, 1.3, 1.28]], 20), B.Badan)
}, [[3.6, 0.06, 1.8, -1.6, -0.2], [4.9, 0, 1.42, -1.3, 0]], [0.75, 0.75, 2.0], 1.05)
const K = versi(SAMPING, (b, tandai) => {
  for (const s of [-1, 1]) { const I = { ...SAMPING, x: SAMPING.x * s }; inti(b, tandai, I); lidah(b, tandai, [I.x, I.y, I.z + I.L], 0.72); licinkan(b, licin([[1.0 * s, -0.4, 0.8, 0.6, 0.55], [1.08 * s, -0.3, 2.6, 0.92, 0.84], [1.16 * s, -0.2, 4.0, 1.04, 1.0], [I.x, I.y, 4.85, 1.05, 1.03], [I.x, I.y, 5.15, 0.93, 0.92]], 16), B.Badan) }
}, [[4.9, 0.16, 1.7, -1.1, -0.1]], [0.6, 0.6, 1.6], 0.74)
export const ALAP_DAMAR_A = A.terbang, ALAP_DAMAR_A_PARKIR = A.parkir, ALAP_DAMAR_B = K.terbang, ALAP_DAMAR_B_PARKIR = K.parkir
/** yang resmi */
export const ALAP_DAMAR = ALAP_DAMAR_A, ALAP_DAMAR_PARKIR = ALAP_DAMAR_A_PARKIR
