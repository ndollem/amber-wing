// Tingkat kesulitan untuk SELURUH game: Kadet / Pilot / Ace. Dipilih di menu, diingat di perangkat.
// Semua angka yang berbeda per tingkat ada di tabel ini. Mode lain cukup menambah kolomnya di sini, lalu membaca `level()`.
export type Level = 'kadet' | 'pilot' | 'ace'
export const LEVELS: Level[] = ['kadet', 'pilot', 'ace']

export interface Tuning {
  /** bantuan dinding: kekuatan belok otomatis (1 = stick penuh), batasnya, geser samping (m/detik), jarak aman dari dasar (m) */
  assist: { yaw: number; max: number; slide: number; floor: number }
  /** celah wajib miring: lebar (m, bentang sayap 22, tebal jet 7), tarikan ke tengah 0..1, celah yang dipasang (nomor di SLOTS) */
  slot: { gap: number; pull: number; use: number[] }
  /** batu runtuh: detik tanda sebelum batu lepas, jumlah bongkah, letak (nomor di ROCKS), petunjuk sisi aman di layar */
  rocks: { warn: number; count: number; use: number[]; hint: boolean }
  /** longsor: detik tanda, lebar jalan yang tersisa (m), letak (nomor di SLIDES) */
  slide: { warn: number; free: number; use: number[] }
  /** pengejar: jeda antar tembakan (detik), lama garis bidik sebelum peluru, setengah lebar berkas (m) */
  chase: { wait: number; warn: number; beam: number }
  /** batas waktu: modal awal (detik) dan tambahan tiap gerbang, dikali waktu tempuh pada kecepatan jelajah */
  clock: { start: number; gain: number }
}

export const TUNING: Record<Level, Tuning> = {
  kadet: {
    assist: { yaw: 0.8, max: 0.32, slide: 9, floor: 24 },
    slot: { gap: 17, pull: 1, use: [0, 1] },
    rocks: { warn: 2.1, count: 6, use: [0, 3, 6], hint: true },
    slide: { warn: 2.1, free: 62, use: [0, 3] },
    chase: { wait: 6, warn: 1.7, beam: 9 },
    clock: { start: 14, gain: 1.25 },
  },
  pilot: {
    assist: { yaw: 0.45, max: 0.2, slide: 5, floor: 16 },
    slot: { gap: 15, pull: 0.5, use: [0, 1, 3] },
    rocks: { warn: 1.5, count: 9, use: [0, 1, 3, 6, 7], hint: true },
    slide: { warn: 1.5, free: 54, use: [0, 1, 3] },
    chase: { wait: 4, warn: 1.3, beam: 10 },
    clock: { start: 10, gain: 1.08 },
  },
  ace: {
    assist: { yaw: 0, max: 0, slide: 0, floor: 0 },
    slot: { gap: 13.5, pull: 0.3, use: [0, 1, 2, 3] },
    rocks: { warn: 1.05, count: 12, use: [0, 1, 2, 3, 4, 5, 6, 7], hint: false },
    slide: { warn: 1.05, free: 48, use: [0, 1, 2, 3] },
    chase: { wait: 2.4, warn: 1, beam: 11 },
    clock: { start: 7, gain: 0.92 },
  },
}

const KEY = 'amber-wing.tingkat'
let current: Level = 'kadet'
try { const v = localStorage.getItem(KEY) as Level; if (LEVELS.includes(v)) current = v } catch { /* pakai bawaan */ }
export const level = () => current
export function setLevel(v: Level) { current = v; try { localStorage.setItem(KEY, v) } catch { /* tidak apa-apa */ } }
