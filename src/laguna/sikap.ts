// Tahap Walet mendarat di air: bantalan, sikap badan, tinggi, dan laju. Tanpa DOM, jadi dipakai juga oleh aturan misi 2.3.
export interface Sikap { /** bantalan 0 = terlipat rata, 1 = penuh */ kembang: number; /** pintu saluran udara */ pintu: number; /** derajat, hidung naik */ angguk: number; /** titik tengah jet di atas air, meter */ tinggi: number; /** km/jam */ laju: number; /** cipratan 0..1 */ ciprat: number }
export const TAHAP: { nama: string; ket: string; s: Sikap }[] = [
  { nama: 'Terbang', ket: 'Bentuknya persis Walet yang sudah kamu setujui. Bantalan karetnya terlipat rata di perut, di bawah panel tipis.', s: { kembang: 0, pintu: 0, angguk: 0, tinggi: 13, laju: 420, ciprat: 0 } },
  { nama: 'Mendekati air', ket: 'Di ketinggian sekitar 8 meter, pengukur ketinggian memicu bantalan. Udara dari mesin mengisinya mulai dari tengah ke hidung dan ekor. Kedua pelampung ikut terbungkus, dan pintu menutup saluran udara.', s: { kembang: 0.55, pintu: 0.6, angguk: 3, tinggi: 6.2, laju: 260, ciprat: 0 } },
  { nama: 'Menyentuh', ket: 'Udara keluar lewat ribuan lubang kecil di dasar bantalan. Walet meluncur di atas lapisan udara tipis, jadi tidak terbanting dan tidak tersangkut ombak.', s: { kembang: 1, pintu: 1, angguk: 5, tinggi: 2.25, laju: 200, ciprat: 1 } },
  { nama: 'Melambat', ket: 'Aliran udara ke lubang dikurangi. Dasar bantalan mulai menggesek air dan mengerem, hidung turun perlahan.', s: { kembang: 1, pintu: 1, angguk: 2, tinggi: 1.85, laju: 70, ciprat: 0.5 } },
  { nama: 'Terapung', ket: 'Lubangnya menutup dan bantalan menjadi lambung perahu. Badan jet duduk rendah dan stabil, sayapnya sekitar satu setengah meter di atas air.', s: { kembang: 1, pintu: 1, angguk: 0, tinggi: 1.65, laju: 0, ciprat: 0 } },
]
const halus = (k: number) => k * k * (3 - 2 * k)
/** sikap di antara dua tahap; t = 0..4 */
export function sikap(t: number): Sikap {
  const i = Math.min(TAHAP.length - 2, Math.max(0, Math.floor(t))), k = Math.min(1, Math.max(0, t - i)), a = TAHAP[i].s, b = TAHAP[i + 1].s, o = {} as Sikap
  for (const n of Object.keys(a) as (keyof Sikap)[]) o[n] = a[n] + (b[n] - a[n]) * (n === 'tinggi' || n === 'laju' ? k : halus(k))
  if (i === 0) o.kembang = 0.55 * halus(Math.max(0, (k - 0.45) / 0.55)) // baru terpicu saat sudah rendah
  if (i === 1) o.ciprat = k > 0.93 ? (k - 0.93) / 0.07 : 0
  return o
}
