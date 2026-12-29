// Daftar pesawat dan benda Fase 4 untuk halaman penilaian.
import { ALAP2 } from '../fase3/alap2'
import { RAJAWALI } from '../fase3/besar'
import { WALET_SERBU } from '../fase3/walet3'
import type { Rancangan } from '../fase3/alat'
import { ALAP_DAMAR_A, ALAP_DAMAR_A_PARKIR, ALAP_DAMAR_B } from './alap'
import { CERMIN } from './cermin'
import { RAJAWALI_DAMAR, RAJAWALI_DAMAR_MUAT } from './rajawali'
import { WALET_DAMAR } from './walet'

type A = Record<string, number>
/** satu tab: rancangan, angka yang dituju, dan letak kamera kalau perlu mendekat: titik pusat, yaw, pitch, zoom */
export interface Tampilan { nama: string; r: Rancangan; a?: A; lihat?: [[number, number, number], number, number, number] }
export interface Isi4 { id: string; nama: string; misi: string; tempat: string; tanda: 'Disetujui' | 'Usulan' | 'Pilih satu'; tampilan: Tampilan[]; /** penggeser: tulisan, angka yang diatur */ geser?: [string, string][]; /** angka yang ikut burner */ ikut?: string; /** gambar berdampingan dari empat sisi */ banding?: { nama: string; r: Rancangan; a?: A }[]; /** baris nyala dari belakang: tidur, burner, liar */ nyala?: { nama: string; r: Rancangan }[]; /** sudut awal */ sudut?: [number, number]; cerita: string; ciri: string[] }
const dekat = (x: number, y: number, z: number, yaw: number, pitch: number, zoom: number): Tampilan['lihat'] => [[x, y, z], yaw, pitch, zoom]
export const FASE4: Isi4[] = [
  { id: 'alap-damar', nama: 'Alap Damar', misi: '4.1', tempat: 'Islandia, lalu padang garam Uyuni di 4.3', tanda: 'Pilih satu', sudut: [2.45, 0.32], ikut: 'uSayap',
    tampilan: [{ nama: 'Versi A', r: ALAP_DAMAR_A }, { nama: 'Versi B', r: ALAP_DAMAR_B }, { nama: 'A parkir', r: ALAP_DAMAR_A_PARKIR, a: { uLipat: 1, uRoda: 1 } }, { nama: 'Inti A', r: ALAP_DAMAR_A, lihat: dekat(0, 0.2, 6, 2.5, 0.45, 2.8) }, { nama: 'Inti B', r: ALAP_DAMAR_B, lihat: dekat(0, 0.2, 6, 2.5, 0.45, 2.8) }],
    nyala: [{ nama: 'Versi A: satu mesin besar di tengah', r: ALAP_DAMAR_A }, { nama: 'Versi B: kedua mesinnya damar', r: ALAP_DAMAR_B }],
    banding: [{ nama: 'Fase 3: Alap Mk II', r: ALAP2 }, { nama: 'Versi A', r: ALAP_DAMAR_A, a: { uDamar: 1, uLiar: 0.2 } }, { nama: 'Versi B', r: ALAP_DAMAR_B, a: { uDamar: 1, uLiar: 0.2 } }],
    cerita: 'Dua versi untuk dibandingkan. Aku memilih A.',
    ciri: ['Versi A: satu inti besar di ekor, di antara dua sirip. Kedua mulut udaranya bertemu dan menyuapi mesin ini.', 'Versi B: kedua mesin menjadi damar, masing-masing lebih kecil. Susunannya paling dekat dengan Alap Mk II.', 'Kenapa A: cocok dengan naskah, yaitu satu inti sebesar tong. Dari kamera belakang nyalanya juga satu titik yang besar, jadi lebih mudah dibaca.', 'Kelemahan A: dua mesin khas Alap hilang. Kalau itu paling penting bagimu, pilih B.', 'Kesan ditarik datang dari geraknya: apinya melengkung dan jetnya ikut oleng, makin kuat kalau burner dipakai lama.'] },
  { id: 'cermin', nama: 'Kapal Cermin', misi: '4.2', tempat: 'Amazon, lalu duel di Uyuni', tanda: 'Usulan', sudut: [0.7, 0.28], geser: [['Sayap melentur', 'uLentur'], ['Tangan terangkat ke kaca', 'uTangan'], ['Inti menyala', 'uNyala']],
    tampilan: [{ nama: 'Terbang', r: CERMIN }, { nama: 'Kokpit', r: CERMIN, lihat: dekat(0, 0.6, -4, 0.9, 0.3, 4.6) }, { nama: 'Dari atas', r: CERMIN, lihat: dekat(0, 0, 0, Math.PI / 2, 1.4, 1) }],
    cerita: 'Ace musuh. Ia datang sendirian, dan geraknya persis gerakmu.',
    ciri: ['Kulitnya mengilap seperti cermin toska dan memantulkan langit, dengan satu garis cakrawala keemasan.', 'Badannya setipis jarum dan sayapnya sabit yang ujungnya melengkung naik. Tidak ada sudut, sambungan, atau nosel.', 'Kubahnya berwarna madu dan cukup bening untuk melihat sosok di dalamnya. Sosok itu bisa mengangkat tangan ke kaca, untuk akhir 4.3.', 'Sayapnya melentur saat bermanuver, jadi terasa hidup dan bukan mesin.', 'Tidak ada petunjuk siapa pilotnya: tidak ada warna merah, lencana, atau bagian buatan manusia.'] },
  { id: 'walet-damar', nama: 'Walet Damar', misi: '4.2', tempat: 'Tebing tepui, Amazon', tanda: 'Disetujui', sudut: [2.55, 0.32], ikut: 'uSayapLuar', tampilan: [{ nama: 'Terbang', r: WALET_DAMAR }, { nama: 'Inti', r: WALET_DAMAR, lihat: dekat(0, 0.8, 3.4, 2.5, 0.6, 2.6) }], banding: [{ nama: 'Fase 3: Walet serbu', r: WALET_SERBU }, { nama: 'Walet Damar', r: WALET_DAMAR, a: { uDamar: 1, uLiar: 0.25 } }], cerita: 'Intinya memanjang di punggung, seperti tulang belakang.', ciri: ['Sayap luarnya merapat ke belakang saat burner menyala.', 'Hidung bermata laser, kaca amber, dan motif burung waletnya tetap.'] },
  { id: 'rajawali-damar', nama: 'Rajawali Damar', misi: '4.6', tempat: 'Lembah batu di Andes', tanda: 'Disetujui', sudut: [0.75, 0.2],
    tampilan: [{ nama: 'Terbang', r: RAJAWALI_DAMAR }, { nama: 'Turun tegak', r: RAJAWALI_DAMAR, a: { uTegak: 1, uRoda: 1 } }, { nama: 'Memuat', r: RAJAWALI_DAMAR_MUAT, a: { uRoda: 1, uPintu: 1 }, lihat: dekat(0, -2, 9, 2.5, 0.18, 3) }], banding: [{ nama: 'Fase 3: Rajawali', r: RAJAWALI }, { nama: 'Rajawali Damar', r: RAJAWALI_DAMAR, a: { uDamar: 1, uLiar: 0.25 } }], cerita: 'Pesawat yang dulu membawa bom, kini perutnya penuh manusia.', ciri: ['Dua mesin dalamnya menunduk untuk turun tegak.', 'Ruang bomnya menjadi kabin, dan landasannya turun sampai tanah.'] },
]
export const JUDUL4: Record<string, string> = { '4.1': 'Mesin yang Berbisik', '4.2': 'Tamu Tak Diundang', '4.4': 'Konferensi', '4.5': 'Tanpa Cincin', '4.6': 'Fajar' }
