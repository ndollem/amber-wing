// Akhir 3.2 di geladak Meridian: Camar mendekat dari belakang kapal sambil melambat, menurunkan bangkai, melepas kabel, lalu mendarat di dudukannya. Hanya gambar; misinya sudah selesai.
// Semua letak dalam meter di kerangka kapal: x ke kanan, z ke buritan, haluan ke -z. Tanpa DOM.
import { smooth } from '../../world'
import { GELADAK } from '../../pesawat/fase3/benda31'

export type T3 = [number, number, number]
/** tempat bangkai direbahkan dan tempat Camar mendarat */
export const X = -16, TURUN = 62, DUDUK = -4
/** cincin bangkai saat badannya rebah, tinggi Camar saat bebannya menyentuh, dan saat duduk di dudukan */
const CINCIN = GELADAK + 20.2, KABEL = 26, LAYANG = CINCIN + KABEL + 2.7, DASAR = GELADAK + 4.7
/** detik: tiba di atas geladak, menyentuh, kabel lepas, mulai turun, roda... dudukan menerima, selesai */
export const WAKTU = { tiba: 4.6, sentuh: 7.7, lepas: 8.1, geser: 9.1, turun: 11.2, duduk: 14, habis: 16 }
const W = WAKTU, L = (a: number, b: number, k: number) => a + (b - a) * k, bukit = (a: number, b: number, t: number) => (t <= a || t >= b ? 0 : Math.sin(((t - a) / (b - a)) * Math.PI))

export interface Darat { /** Camar */ pos: T3; angguk: number; oleng: number; tegak: number; daya: number; /** cincin bangkai */ cincin: T3; /** kabel masih terpasang */ kabel: boolean; /** 0..1 kabel digulung naik sesudah lepas */ gulung: number; /** 0..1 embusan baling-baling di geladak */ hembus: number; kamera: T3; pandang: T3; fov: number; /** sentuhan: 1 sesaat */ hentak: number }
export function darat(t: number): Darat {
  // mendekat: cepat di jauh, makin pelan, dan berhenti tepat di atas tempat bangkainya
  const u = Math.min(1, t / W.tiba), z0 = TURUN + 340 * Math.pow(1 - u, 2.3), maju = smooth(W.geser, W.turun + 0.7, t), z = L(z0, DUDUK, maju)
  const turun1 = smooth(W.tiba - 0.8, W.sentuh, t), ringan = 5.5 * smooth(W.lepas, W.lepas + 0.7, t) - 2 * smooth(W.lepas + 0.7, W.lepas + 1.5, t), k = Math.min(1, Math.max(0, (t - W.turun) / (W.duduk - W.turun))), jatuh = 1 - Math.pow(1 - k, 2.2)
  let y = L(98, LAYANG + 13, smooth(0, W.tiba, t)); y = L(y, LAYANG, turun1) + ringan; y = L(L(y, LAYANG - 12, smooth(W.geser, W.turun + 0.5, t)), DASAR, k > 0 ? jatuh : 0) - 0.35 * bukit(W.duduk, W.duduk + 0.5, t)
  const goyang = (1 - smooth(W.turun, W.duduk, t)) * smooth(W.tiba - 1, W.tiba, t), angguk = 0.13 * bukit(0.8, W.tiba + 0.5, t) - 0.07 * bukit(W.geser, W.geser + 1.3, t) + 0.08 * bukit(W.geser + 1.2, W.turun + 1.2, t) + 0.01 * goyang * Math.sin(t * 1.9), oleng = goyang * 0.022 * Math.sin(t * 1.35)
  // bangkai terayun ke depan saat Camar mengerem, lalu tenang sebelum menyentuh
  const ayun = 10 * bukit(1.2, W.tiba + 1.2, t) - 3.5 * bukit(W.tiba + 1.0, W.sentuh, t), panjang = L(34, KABEL, smooth(1, W.tiba, t)), rebah = t >= W.sentuh, cy = rebah ? CINCIN : Math.max(CINCIN, y - 2.7 - Math.sqrt(panjang * panjang - ayun * ayun))
  const cincin: T3 = [X, cy, rebah ? TURUN : z - ayun]
  // tiga pandangan: menyambut dari sisi geladak, dekat dengan bangkainya, lalu melingkar menunjukkan kapalnya
  let kamera: T3, pandang: T3, fov = 50
  if (t < W.tiba) { const q = smooth(0, W.tiba, t); kamera = [L(-62, -70, q), L(27, 33, q), L(-36, -8, q)]; pandang = [X, L(74, 58, q), Math.min(z, TURUN + 150 * (1 - q) + 8)]; fov = L(40, 54, q) }
  else if (t < W.geser) { const q = smooth(W.tiba, W.geser, t); kamera = [L(-62, -54, q), L(25, 29, q), L(112, 104, q)]; pandang = [X + 2, L(48, 39, q), TURUN - 2]; fov = 62 }
  else { const q = smooth(W.geser, W.habis - 0.6, t); kamera = [L(-112, -78, q), L(66, 38, q), L(74, -62, q)]; pandang = [L(-10, X, q), L(50, 27, q), L(26, DUDUK, q)]; fov = 48 }
  return { pos: [X, y, z], angguk, oleng, tegak: smooth(0.5, W.tiba - 0.9, t), daya: 1 - 0.95 * smooth(W.duduk + 0.3, W.duduk + 1.6, t), cincin, kabel: t < W.lepas, gulung: smooth(W.lepas, W.lepas + 0.9, t), hembus: smooth(W.tiba - 1, W.tiba + 0.6, t) * (1 - smooth(W.duduk + 0.4, W.duduk + 1.4, t)), kamera, pandang, fov, hentak: bukit(W.sentuh, W.sentuh + 0.25, t) + bukit(W.duduk, W.duduk + 0.3, t) }
}
