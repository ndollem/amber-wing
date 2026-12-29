// Angka per tingkat kesulitan untuk Fase 5. Terpisah dari difficulty.ts supaya tidak berebut baris dengan fase yang dikerjakan sesi lain.
import type { Level } from '../../difficulty'

/** jendela roll dan lama tembakan sampai; sama di semua misi Fase 5 */
export const CINCIN: Record<Level, { early: number; late: number; eta: number; cue: boolean }> = {
  kadet: { early: 0.95, late: 0.14, eta: 2.9, cue: true }, pilot: { early: 0.82, late: 0.18, eta: 2.5, cue: true }, ace: { early: 0.68, late: 0.2, eta: 2.1, cue: false },
}
export interface Es {
  /** senggolan sampai jatuh, dan detik bersih sampai pulih satu */ hp: number; pulih: number
  /** laju biasa masuk dan keluar (m/detik) */ masuk: number; keluar: number
  /** waktu di awal, dan tambahan tiap suar yang dilewati (detik) */ modal: number; suar: number
  /** lebar celah wajib miring (m), dan jet miring sendiri kalau lupa */ celah: number; bantu: boolean
  /** hidung lurus ke jalur, dan dorongan menjauhi dinding (m/detik) */ tuntun: number; jaga: number
  /** lebar jalan yang tersisa di samping longsor (m), detik tanda sebelum runtuh, seberapa jauh batu es mengikuti jet */ bebas: number; tanda: number; incar: number
  /** jari-jari lingkaran di atas inti (m), detik yang harus ditahan, dan kuatnya angin di ruang inti */ lingkar: number; tahan: number; angin: number
  /** 0..1 melambat sendiri menjelang rintangan */ pelan: number
}
export const ES: Record<Level, Es> = {
  kadet: { hp: 5, pulih: 8, masuk: 94, keluar: 108, modal: 41, suar: 9.5, celah: 24, bantu: true, tuntun: 1.3, jaga: 34, bebas: 84, tanda: 2.9, incar: 0.15, lingkar: 19, tahan: 3, angin: 7, pelan: 0.6 },
  pilot: { hp: 4, pulih: 11, masuk: 104, keluar: 130, modal: 25, suar: 9.2, celah: 21, bantu: false, tuntun: 0.35, jaga: 10, bebas: 70, tanda: 1.9, incar: 0.7, lingkar: 15, tahan: 3.6, angin: 11, pelan: 0.25 },
  ace: { hp: 3, pulih: 15, masuk: 106, keluar: 134, modal: 19, suar: 8.8, celah: 18.5, bantu: false, tuntun: 0.15, jaga: 5, bebas: 64, tanda: 1.55, incar: 1, lingkar: 12, tahan: 4.2, angin: 15, pelan: 0 },
}

/** 5.2, sama di kedua front. isi = detik per misil, kerucut = sudut bidik (rad), jeda = detik antar tembakan, beruntun = peluang tembakan ganda */
const TEMPUR = { kadet: { hp: 5, pulih: 24, isi: 2.6, kunci: 0.5, kerucut: 0.3, jeda: 6, beruntun: 0 }, pilot: { hp: 5, pulih: 20, isi: 3, kunci: 0.6, kerucut: 0.25, jeda: 4.8, beruntun: 0.25 }, ace: { hp: 4, pulih: 26, isi: 3.3, kunci: 0.65, kerucut: 0.22, jeda: 3.9, beruntun: 0.5 } }
/** Tembok Besar. gelombang = [menara, pembungkus, pengejar]; harm = bagian menara yang terbungkus tiap detik per kapal; rambat = detik damar merambat sampai gerbang tengah; akar = misil per akar; tiba = detik kapal besar sampai di gerbang; dekat = jarak menaruh suar di punggungnya (m); ganti = detik di dekat menara sampai regu Togar menembak pengejar */
export const TEMBOK: Record<Level, (typeof TEMPUR)['kadet'] & { gelombang: [number, number, number][][]; harm: number; rambat: number; akar: number; tiba: number; dekat: number; ganti: number }> = {
  kadet: { ...TEMPUR.kadet, gelombang: [[[1, 2, 0]], [[2, 2, 1]], [[3, 2, 1], [1, 1, 0]]], harm: 0.022, rambat: 120, akar: 1, tiba: 105, dekat: 130, ganti: 1.4 },
  pilot: { ...TEMPUR.pilot, gelombang: [[[1, 2, 1]], [[2, 3, 1]], [[3, 2, 2], [1, 2, 0]]], harm: 0.024, rambat: 100, akar: 2, tiba: 86, dekat: 105, ganti: 1.9 },
  ace: { ...TEMPUR.ace, gelombang: [[[1, 3, 1]], [[2, 3, 2], [0, 1, 0]], [[3, 3, 2], [1, 2, 0]]], harm: 0.024, rambat: 88, akar: 2, tiba: 74, dekat: 85, ganti: 2.4 },
}
/** Air Terjun. jaga = kapal penjaga di tiap celah kabut; harm = bagian pesawat yang terbungkus tiap detik per kapal; kabut = detik sampai kabut persembunyian menipis; laju = laju pesawat Laras (m/detik); batu = misil untuk memecah tebing; jangkar = misil per batu bendungan; sabar = detik kapal besar sebelum mulai membungkus */
export const TERJUN: Record<Level, (typeof TEMPUR)['kadet'] & { jaga: [number, number][]; harm: number; kabut: number; laju: number; batu: number; jangkar: number; sabar: number }> = {
  kadet: { ...TEMPUR.kadet, jaga: [[2, 0], [2, 1], [4, 1], [1, 1]], harm: 0.03, kabut: 75, laju: 74, batu: 2, jangkar: 2, sabar: 80 },
  pilot: { ...TEMPUR.pilot, jaga: [[2, 1], [3, 1], [5, 1], [2, 2]], harm: 0.034, kabut: 48, laju: 72, batu: 2, jangkar: 2, sabar: 58 },
  ace: { ...TEMPUR.ace, jaga: [[3, 1], [4, 1], [6, 2], [2, 2]], harm: 0.038, kabut: 38, laju: 70, batu: 3, jangkar: 3, sabar: 55 },
}

/** 5.3. inti = kena sampai inti tuanya lepas; licin = redaman kendali di tiga lapis (makin kecil makin licin); petir = detik antar petir; tolong = detik kawan bertahan dikejar; pengejar = kapal di tiap kejaran; serpih = detik antar pecahan; jeda = detik antar cahaya; simpul = jari-jari tempat menahan (m), tahan = lamanya */
export const NAIK: Record<Level, { inti: number; pulih: number; licin: [number, number, number]; petir: number; tolong: number; pengejar: number[]; serpih: number; jeda: number; isi: number; kunci: number; kerucut: number; simpul: number; tahan: number }> = {
  kadet: { inti: 6, pulih: 12, licin: [4.6, 3.4, 1.9], petir: 3.4, tolong: 20, pengejar: [1, 1, 2, 2], serpih: 1.5, jeda: 7.5, isi: 2, kunci: 0.45, kerucut: 0.2, simpul: 30, tahan: 5 },
  pilot: { inti: 5, pulih: 17, licin: [4.2, 2.8, 1.35], petir: 2.6, tolong: 16, pengejar: [1, 2, 2, 3], serpih: 1.15, jeda: 5.8, isi: 2.4, kunci: 0.55, kerucut: 0.165, simpul: 25, tahan: 6 },
  ace: { inti: 4, pulih: 22, licin: [4, 2.4, 1.05], petir: 2.1, tolong: 15.5, pengejar: [2, 2, 3, 3], serpih: 0.95, jeda: 4.6, isi: 2.7, kunci: 0.6, kerucut: 0.14, simpul: 21, tahan: 7 },
}

/** 5.4. hati = kena sampai gugur; kena = misil yang harus mengenai Cermin di tiap putaran; buka = detik ia terbuka di tiap putaran; beruntun = cincin tiap serangan di putaran 1 dan 3; sela = detik di antara cincin beruntun; terjang = detik garisnya menyala sebelum ia menerjang; jeda = detik antar serangan. Sisanya untuk tempur.ts */
export const JANTUNG54: Record<Level, { hati: number; kena: [number, number, number]; buka: [number, number, number]; beruntun: [number, number]; sela: number; terjang: number; jeda: number; early: number; late: number; eta: number; cue: boolean; rest: number; cone: number; lock: number; reload: number }> = {
  kadet: { ...CINCIN.kadet, hati: 6, kena: [2, 3, 3], buka: [4.2, 2.3, 3.8], beruntun: [1, 1], sela: 0.9, terjang: 1.9, jeda: 2.4, rest: 5, cone: 0.36, lock: 0.4, reload: 2.2 },
  pilot: { ...CINCIN.pilot, hati: 5, kena: [2, 4, 3], buka: [3.2, 1.8, 2.9], beruntun: [1, 2], sela: 0.75, terjang: 1.55, jeda: 1.7, rest: 4, cone: 0.3, lock: 0.5, reload: 2.6 },
  ace: { ...CINCIN.ace, hati: 4, kena: [2, 5, 3], buka: [2.7, 1.55, 2.4], beruntun: [2, 3], sela: 0.65, terjang: 1.35, jeda: 1.2, rest: 3.3, cone: 0.26, lock: 0.55, reload: 3 },
}
