// Angka Fase 6 per tingkat kesulitan. Dipisah dari difficulty.ts supaya tidak bertabrakan dengan sesi Fase 4 dan 5 yang berjalan bersamaan.
import type { Level } from '../../difficulty'
import type { Frame } from '../../flight'
import type { Jendela } from './rudal'

/** rasa terbang Amber Wing: lebih cepat dari Alap, dan sesudah mesinnya dilepas tidak ada lagi */
export const AMBER_WING: Frame = { cruise: 148, burner: 246, turn: 0.98, climb: 0, ceiling: 620, margin: 42, floor: 14, brave: 0.5 }
export const RUDAL: Record<Level, Jendela> = {
  kadet: { early: 1.25, late: 0.1, eta: 4.4, cue: true }, pilot: { early: 1.05, late: 0.12, eta: 3.8, cue: true }, ace: { early: 0.9, late: 0.15, eta: 3.2, cue: false },
}
/** 6.1. hp = kena tembak, selam = kena bom, jatuh = detik mesin mati sampai laut, tanya = detik mengunci sambil bertanya, kerucut = sudut kunci (rad), jeda = antar tembakan, pancing = jarak memancing pembom (m), pembom = lajunya, gelombang = [pengejar, pembom], sela = jeda antar mesin yang mati, besar = detik pesawat komando jatuh, isi = isi ulang misil */
export const TERATAI: Record<Level, { hp: number; selam: number; jatuh: number; tanya: number; kerucut: number; jeda: number; pancing: number; pembom: number; gelombang: [number, number][]; sela: number; besar: number; isi: number }> = {
  kadet: { hp: 5, selam: 3, jatuh: 14, tanya: 0.7, kerucut: 0.3, jeda: 6.5, pancing: 330, pembom: 58, gelombang: [[1, 1], [2, 1]], sela: 5, besar: 34, isi: 1 },
  pilot: { hp: 4, selam: 3, jatuh: 13, tanya: 0.9, kerucut: 0.24, jeda: 4.8, pancing: 270, pembom: 66, gelombang: [[2, 1], [2, 2]], sela: 4.6, besar: 33, isi: 1.3 },
  ace: { hp: 4, selam: 2, jatuh: 13, tanya: 1, kerucut: 0.19, jeda: 4.8, pancing: 220, pembom: 76, gelombang: [[2, 2], [3, 1]], sela: 4.6, besar: 30, isi: 1.5 },
}
/** 6.2. hp = kena, putaran = lama tiap putaran (detik), misil = jeda antar misil, senapan = [tanda, jeda] detik, garis = setengah lebar tembakan (m), tebak = seberapa jauh ia membaca belokanmu 0..1, kunci = detik sampai terkunci, sembunyi = detik di dalam jelaga sampai kuncinya lepas, jelaga = jari-jari kolom (m), balas = Zainab dari depan */
export const HARMATTAN: Record<Level, { hp: number; putaran: [number, number, number]; misil: number; ganda: boolean; senapan: [number, number]; garis: number; tebak: number; kunci: number; sembunyi: number; jelaga: number; rantai: number }> = {
  kadet: { hp: 4, putaran: [24, 28, 32], misil: 6.4, ganda: false, senapan: [1.7, 3], garis: 13, tebak: 0.35, kunci: 8, sembunyi: 0.3, jelaga: 92, rantai: 1 },
  pilot: { hp: 4, putaran: [28, 32, 38], misil: 5, ganda: false, senapan: [1.35, 2.3], garis: 17, tebak: 0.55, kunci: 6.6, sembunyi: 0.3, jelaga: 82, rantai: 2 },
  ace: { hp: 3, putaran: [30, 36, 44], misil: 4.6, ganda: true, senapan: [1.1, 1.8], garis: 20, tebak: 0.9, kunci: 5.8, sembunyi: 0.3, jelaga: 76, rantai: 2 },
}
/** 6.3. luka = kerusakan menara tiap rudal (%), sulut = jarak misil meledak (m), rudal = laju rudal jelajah, ombak = selang antar rudal di tiap babak (detik), lama = lama tiap babak, kawan = detik antar tangkapan kawan, jatuh = detik pilot jatuh, bantu = titik bidik di depan sasaran tampil, besar = tahan rudal terakhir, jet = jumlah jet Direktorat, jeda = antar tembakan mereka */
export const SIARAN: Record<Level, { hp: number; luka: number; sulut: number; rudal: number; ombak: [number, number, number]; lama: [number, number, number]; kawan: number; jatuh: number; bantu: boolean; besar: number; jet: number; jeda: number }> = {
  kadet: { hp: 5, luka: 13, sulut: 44, rudal: 74, ombak: [5.2, 5, 3.8], lama: [40, 46, 30], kawan: 34, jatuh: 22, bantu: true, besar: 3, jet: 1, jeda: 8 },
  pilot: { hp: 4, luka: 15, sulut: 34, rudal: 88, ombak: [4.4, 4.2, 3], lama: [42, 48, 32], kawan: 26, jatuh: 23, bantu: true, besar: 4, jet: 2, jeda: 6.4 },
  ace: { hp: 3, luka: 18, sulut: 27, rudal: 102, ombak: [3.8, 3.6, 2.6], lama: [44, 50, 34], kawan: 25, jatuh: 20, bantu: false, besar: 5, jet: 2, jeda: 5 },
}
/** 6.4. Satu kena = gagal. tanda = detik sebelum pecahan lewat, sela = jarak antar pecahan jatuh (m) di hujan dan saat naik, celah = jari-jari jalur aman di antara bangkai (m), lubang = jari-jari lubang di dinding pecahan, dinding = jarak antar dinding Togar (m), buka = detik sebelum tiba lubangnya terbuka, selang = jari-jari dan detik mengisi dari Laras, kait = jari-jari dan detik menyerahkan mesin, waktu = batas bintang (detik), pandu = tarikan kembali ke jalur saat stik dilepas */
export const LONGHORN: Record<Level, { tanda: number; sela: [number, number]; celah: number; lubang: number; dinding: number; buka: number; selang: [number, number]; kait: [number, number]; waktu: number; pandu: number }> = {
  kadet: { tanda: 3, sela: [450, 520], celah: 104, lubang: 78, dinding: 780, buka: 4, selang: [46, 7], kait: [34, 1.2], waktu: 152, pandu: 0.9 },
  pilot: { tanda: 2.6, sela: [370, 450], celah: 82, lubang: 60, dinding: 660, buka: 3.2, selang: [36, 9], kait: [26, 1.6], waktu: 144, pandu: 0.5 },
  ace: { tanda: 2.25, sela: [305, 390], celah: 66, lubang: 47, dinding: 560, buka: 2.6, selang: [28, 11], kait: [20, 2], waktu: 140, pandu: 0.2 },
}
