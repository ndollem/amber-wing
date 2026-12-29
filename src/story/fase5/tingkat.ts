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
