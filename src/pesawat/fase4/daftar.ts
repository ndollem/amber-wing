// Daftar usulan pesawat Fase 4 untuk halaman penilaian.
import { ALAP2 } from '../fase3/alap2'
import { RAJAWALI } from '../fase3/besar'
import { WALET_SERBU } from '../fase3/walet3'
import type { Rancangan } from '../fase3/alat'
import { ALAP_DAMAR, ALAP_DAMAR_PARKIR } from './alap'
import { RAJAWALI_DAMAR, RAJAWALI_DAMAR_MUAT } from './rajawali'
import { WALET_DAMAR } from './walet'

export interface Isi4 { id: string; nama: string; misi: string; tempat: string; r: Rancangan; /** tampilan lain, sudah dalam keadaannya */ lain?: { nama: string; r: Rancangan }; dulu: { nama: string; r: Rancangan }; tab: string[]; cerita: string; ciri: string[] }
export const FASE4: Isi4[] = [
  { id: 'alap-damar', nama: 'Alap Damar', misi: '4.1 dan 4.3', tempat: 'Islandia, lalu padang garam Uyuni', r: ALAP_DAMAR, lain: { nama: 'Parkir', r: ALAP_DAMAR_PARKIR }, dulu: { nama: 'Alap Mk II', r: ALAP2 }, tab: ['Terbang', 'Parkir'], cerita: 'Hanya mesin kanannya yang diganti, sesuai naskah. Jadi jetnya berat sebelah, dan memang ingin menarik ke kanan.',
    ciri: ['Kanan: inti amber yang hidup, dibungkus enam kelopak pelat toska. Cahayanya keluar dari celah antarkelopak, dan kelopaknya membuka saat nyalanya liar.', 'Kiri: mesin biasa yang sama dengan Alap Mk II, dengan sirip kecil tambahan untuk melawan tarikan.', 'Mulut udara kanannya tidak dipakai lagi, jadi tertutup insang toska bercelah amber.', 'Kulit toska dan urat amber menjalar dari inti ke badan. Makin lama burner menyala, makin jauh uratnya, sampai ke sayap kiri.', 'Moncong, kaca, badan arang, pita amber, dan sayap yang naik turun tetap sama. Pelat toska di sayap sudah dilepas sesudah 3.3.'] },
  { id: 'walet-damar', nama: 'Walet Damar', misi: '4.2', tempat: 'Tebing tepui, Amazon', r: WALET_DAMAR, dulu: { nama: 'Walet serbu', r: WALET_SERBU }, tab: [], cerita: 'Intinya memanjang di punggung, seperti tulang belakang.',
    ciri: ['Inti menggantikan mulut udara dan nosel lama, menyatu dengan garis punggungnya.', 'Sayap luarnya merapat ke belakang saat burner menyala. Sambungannya ditutup selaput toska yang ikut meregang, bukan silinder buatan manusia.', 'Ujung kedua batang ekornya berselubung toska dan meruncing.', 'Hidung bermata laser, misil di dalam badan, kaca amber, dan motif burung waletnya tetap.'] },
  { id: 'rajawali-damar', nama: 'Rajawali Damar', misi: '4.6', tempat: 'Lembah batu di Andes', r: RAJAWALI_DAMAR, lain: { nama: 'Memuat', r: RAJAWALI_DAMAR_MUAT }, dulu: { nama: 'Rajawali', r: RAJAWALI }, tab: ['Terbang', 'Turun tegak', 'Memuat penduduk'], cerita: 'Pesawat yang dulu membawa bom, kini perutnya penuh manusia.',
    ciri: ['Dua mesin dalamnya diganti inti damar, dipegang garpu toska yang tumbuh dari tepi depan sayap.', 'Kedua inti itu bisa menunduk sampai semburannya ke bawah, jadi ia turun tegak di teras yang pendek. Dua semburan kecil di bawah ekor menjaga keseimbangan.', 'Ruang bomnya ditutup menjadi kabin berjendela. Di bawah ekor ada landasan berengsel yang turun sampai tanah.', 'Roda besarnya berpasangan, masuk ke rumah roda di sisi perut.', 'Paruh, kepala putih, sisik bulu, dua mesin luar, dan ekor kipasnya tetap.'] },
]
export const BELUM: [string, string[]][] = [
  ['4.1 Islandia', ['Gerbang uji terbang', 'Hanggar di atas es', 'Sungai lava dan semburan uap']],
  ['4.2 Amazon', ['Kapal Cermin, juga dipakai di 4.3', 'Pos pengintai di puncak tepui', 'Jet skuadron kedua, enam buah', 'Jet yang membeku di dalam damar']],
  ['4.4 Kapadokia', ['Pesawat Dr. Leyla Aksoy', 'Balon udara dan keranjangnya', 'Misil manusia tanpa cincin']],
  ['4.5 Australia', ['Pipit tua sekolah terbang, catnya mengelupas', 'Jet pengejar milik Direktorat', 'Penjara gurun, menara, dan lampu sorot']],
  ['4.6 Andes', ['Kota batu dan teras tempat mendarat', 'Senapan penjaga lembah', 'Senjata Fajar dan pesawat pembawanya']],
]
