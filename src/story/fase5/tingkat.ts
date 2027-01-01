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
  /** jari-jari lingkaran di atas inti (m), detik yang harus ditahan, dan kuatnya angin di ruang inti */ lingkar: number; tahan: number; angin: number; /** detik bayangan bongkah es sebelum jatuh ke ruang inti */ bongkah: number
  /** 0..1 melambat sendiri menjelang rintangan */ pelan: number
}
export const ES: Record<Level, Es> = {
  kadet: { hp: 5, pulih: 10, masuk: 98, keluar: 118, modal: 32, suar: 9.2, celah: 23, bantu: true, tuntun: 0.8, jaga: 22, bebas: 78, tanda: 2.4, incar: 0.45, lingkar: 17, tahan: 4.6, angin: 9, bongkah: 1.9, pelan: 0.4 },
  pilot: { hp: 4, pulih: 11, masuk: 104, keluar: 130, modal: 25, suar: 9.2, celah: 21, bantu: false, tuntun: 0.35, jaga: 10, bebas: 70, tanda: 1.9, incar: 0.7, lingkar: 15, tahan: 5, angin: 12, bongkah: 1.6, pelan: 0.2 },
  ace: { hp: 3, pulih: 15, masuk: 106, keluar: 134, modal: 19, suar: 8.8, celah: 18.5, bantu: false, tuntun: 0.15, jaga: 5, bebas: 64, tanda: 1.55, incar: 1, lingkar: 12, tahan: 5.4, angin: 15, bongkah: 1.45, pelan: 0 },
}

/** 5.2, sama di kedua front. isi = detik per misil, kerucut = sudut bidik (rad), jeda = detik antar tembakan, beruntun = peluang tembakan ganda */
const TEMPUR = { kadet: { hp: 5, pulih: 26, isi: 2, kunci: 0.45, kerucut: 0.28, jeda: 3.6, beruntun: 0.35, terjang: 8.5, tanda: 1.35 }, pilot: { hp: 5, pulih: 20, isi: 2.4, kunci: 0.52, kerucut: 0.24, jeda: 3.2, beruntun: 0.5, terjang: 7, tanda: 1.15 }, ace: { hp: 4, pulih: 26, isi: 2.8, kunci: 0.6, kerucut: 0.22, jeda: 3, beruntun: 0.65, terjang: 6, tanda: 1 } }
/** Tembok Besar. gelombang = [menara, pembungkus, pengejar]; harm = bagian menara yang terbungkus tiap detik per kapal; rambat = detik damar merambat sampai gerbang tengah; akar = misil per akar; tiba = detik kapal besar sampai di gerbang; dekat = jarak menaruh suar di punggungnya (m); ganti = detik di dekat menara sampai regu Togar menembak pengejar */
export const TEMBOK: Record<Level, (typeof TEMPUR)['kadet'] & { gelombang: [number, number, number][][]; harm: number; rambat: number; akar: number; tiba: number; dekat: number; ganti: number }> = {
  kadet: { ...TEMPUR.kadet, gelombang: [[[1, 2, 1]], [[2, 3, 1], [0, 1, 0]], [[3, 3, 2], [1, 2, 0]]], harm: 0.024, rambat: 105, akar: 2, tiba: 92, dekat: 130, ganti: 1.4 },
  pilot: { ...TEMPUR.pilot, gelombang: [[[1, 3, 1]], [[2, 3, 2], [0, 1, 0]], [[3, 3, 2], [1, 2, 1]]], harm: 0.024, rambat: 96, akar: 2, tiba: 86, dekat: 105, ganti: 1.9 },
  ace: { ...TEMPUR.ace, gelombang: [[[1, 3, 1]], [[2, 3, 2], [0, 1, 0]], [[3, 3, 2], [1, 2, 0]]], harm: 0.024, rambat: 88, akar: 2, tiba: 74, dekat: 85, ganti: 2.4 },
}
/** Air Terjun. jaga = kapal penjaga di tiap celah kabut; harm = bagian pesawat yang terbungkus tiap detik per kapal; kabut = detik sampai kabut persembunyian menipis; laju = laju pesawat Laras (m/detik); batu = misil untuk memecah tebing; jangkar = misil per batu bendungan; sabar = detik kapal besar sebelum mulai membungkus */
export const TERJUN: Record<Level, (typeof TEMPUR)['kadet'] & { jaga: [number, number][]; harm: number; kabut: number; laju: number; batu: number; jangkar: number; sabar: number }> = {
  kadet: { ...TEMPUR.kadet, jaga: [[2, 1], [3, 1], [5, 1], [2, 2]], harm: 0.03, kabut: 60, laju: 72, batu: 2, jangkar: 3, sabar: 66 },
  pilot: { ...TEMPUR.pilot, jaga: [[3, 1], [4, 1], [5, 2], [2, 2]], harm: 0.034, kabut: 48, laju: 72, batu: 2, jangkar: 2, sabar: 58 },
  ace: { ...TEMPUR.ace, jaga: [[3, 1], [4, 1], [6, 2], [2, 2]], harm: 0.038, kabut: 38, laju: 70, batu: 3, jangkar: 3, sabar: 55 },
}

/** 5.3. inti = kena sampai inti tuanya lepas, rehat = yang kembali di tiap lapis; licin = redaman kendali di tiga lapis (makin kecil makin licin); petir = detik antar petir; tolong = detik kawan bertahan dikejar; pengejar = kapal di tiap kejaran; gelombang = kapal per formasi di tiap lapis; umur = detik paling lama satu gelombang; napas = jeda antar gelombang; serbu = selang antar penyerbu, tanda = detik garisnya menyala; pintal = misil untuk pemintal, sulam = detik antar tirai, celah = lebar celahnya (m); gesit = cepatnya formasi berayun; serpih = detik antar pecahan; jeda = detik antar cahaya; simpul = jari-jari tempat menahan (m), tahan = lamanya */
export const NAIK: Record<Level, { inti: number; rehat: number; pulih: number; licin: [number, number, number]; petir: number; tolong: number; pengejar: number[]; gelombang: [number, number, number]; umur: number; napas: number; serbu: number; tanda: number; pintal: number; sulam: number; celah: number; gesit: number; serpih: number; jeda: number; isi: number; kunci: number; kerucut: number; simpul: number; tahan: number }> = {
  kadet: { inti: 5, rehat: 2, pulih: 24, licin: [4.6, 3.4, 1.9], petir: 2.9, tolong: 21, pengejar: [2, 2, 2, 3], gelombang: [3, 3, 3], umur: 17, napas: 1.8, serbu: 1.7, tanda: 1.3, pintal: 6, sulam: 3.3, celah: 78, gesit: 0.95, serpih: 1.2, jeda: 2.8, isi: 1.15, kunci: 0.4, kerucut: 0.2, simpul: 30, tahan: 8 },
  pilot: { inti: 5, rehat: 1, pulih: 26, licin: [4.2, 2.8, 1.45], petir: 2.3, tolong: 18, pengejar: [2, 2, 3, 3], gelombang: [4, 4, 4], umur: 17, napas: 1.3, serbu: 1.35, tanda: 1.05, pintal: 8, sulam: 2.8, celah: 66, gesit: 1.15, serpih: 1, jeda: 2.5, isi: 1.15, kunci: 0.45, kerucut: 0.17, simpul: 26, tahan: 9 },
  ace: { inti: 4, rehat: 1, pulih: 30, licin: [4, 2.5, 1.2], petir: 1.9, tolong: 17, pengejar: [2, 3, 3, 3], gelombang: [4, 5, 5], umur: 17, napas: 1, serbu: 1.1, tanda: 0.9, pintal: 9, sulam: 2.5, celah: 60, gesit: 1.3, serpih: 0.9, jeda: 2, isi: 1.1, kunci: 0.48, kerucut: 0.15, simpul: 23, tahan: 10 },
}

/** 5.4. hati = kena sampai gugur, pulih = hati yang kembali tiap putaran; keras = misil per kelopak; misil = isi penuh; tajam = belokan (0..1) yang dihitung tajam; tebal = setengah tinggi cakram cahaya (m); susun = cakram beruntun sesudah satu kelopak pecah di tiap putaran, jarak = detik di antaranya; sabar = detik ia menempel di ekor sebelum menerjang; denyut = detik antar cakram cahaya selagi ia goyah; lepas = detik belok tajam per ruas; kejar = lama ia di depan; ayun, lincah = seberapa sering dan tajam belokannya; jedaRoll = detik sampai ia bisa roll lagi; goyah = lama goyahnya di tiap putaran; beruntun = cincin tiap serangan di tiap putaran, sela = jarak antar cincinnya, jeda = antar serangan; terjang, tanda = detik tanda sebelum terjangan dan cakram cahaya. Sisanya untuk tempur.ts */
export const DUEL54: Record<Level, { hati: number; pulih: number; keras: number; misil: number; tajam: number; tebal: number; susun: [number, number, number]; jarak: number; sabar: number; denyut: number; lepas: number; kejar: number; ayun: number; lincah: number; jedaRoll: number; goyah: [number, number, number]; beruntun: [number, number, number]; sela: number; jeda: number; terjang: number; tanda: number; early: number; late: number; eta: number; cue: boolean; rest: number; cone: number; lock: number; reload: number }> = {
  kadet: { ...CINCIN.kadet, early: 0.88, late: 0.15, eta: 2.1, hati: 5, pulih: 2, keras: 1, misil: 6, tajam: 0.42, tebal: 30, susun: [1, 1, 2], jarak: 1.4, sabar: 6, denyut: 2.1, lepas: 1.3, kejar: 10.5, ayun: 1.95, lincah: 0.78, jedaRoll: 2.8, goyah: [8.8, 7.8, 7.3], beruntun: [1, 2, 2], sela: 0.6, jeda: 1.15, terjang: 1.3, tanda: 1.2, rest: 5, cone: 0.35, lock: 0.38, reload: 1.3 },
  pilot: { ...CINCIN.pilot, early: 0.76, eta: 1.95, hati: 5, pulih: 1, keras: 1, misil: 6, tajam: 0.5, tebal: 36, susun: [1, 2, 2], jarak: 1.15, sabar: 5.2, denyut: 2, lepas: 1.7, kejar: 9, ayun: 1.5, lincah: 1, jedaRoll: 2.05, goyah: [6.8, 6, 5.6], beruntun: [2, 2, 3], sela: 0.5, jeda: 0.9, terjang: 1.2, tanda: 0.95, rest: 4, cone: 0.27, lock: 0.5, reload: 1.5 },
  ace: { ...CINCIN.ace, eta: 1.8, hati: 5, pulih: 1, keras: 1, misil: 6, tajam: 0.6, tebal: 40, susun: [2, 2, 3], jarak: 0.95, sabar: 4.1, denyut: 1.3, lepas: 1.85, kejar: 7, ayun: 1.05, lincah: 1.25, jedaRoll: 1.65, goyah: [6.4, 6, 5.7], beruntun: [2, 3, 3], sela: 0.42, jeda: 0.7, terjang: 0.98, tanda: 0.82, rest: 3.3, cone: 0.25, lock: 0.42, reload: 1.15 },
}
