// Daftar pesawat dan benda Fase 5 untuk halaman desain dan lembar acuan.
import type { Isi4, Tampilan } from '../fase4/daftar'
import { BONGKAH_ES, CAMAR_KUTUB, HEWAN, HUTAN_ES, INTI_TUA, PAKIS, POS_ES } from './antartika'

const dekat = (x: number, y: number, z: number, yaw: number, pitch: number, zoom: number): Tampilan['lihat'] => [[x, y, z], yaw, pitch, zoom]
const isi = (id: string, nama: string, misi: string, tempat: string, tampilan: Tampilan[], cerita: string, ciri: string[], lain: Partial<Isi4> = {}): Isi4 => ({ id, nama, misi, tempat, tanda: 'Baru', tampilan, cerita, ciri, ...lain })
export const FASE5: Isi4[] = [
  isi('camar-kutub', 'Camar kutub', '5.1', 'Antartika', [{ nama: 'Terbang', r: CAMAR_KUTUB }, { nama: 'Cakar', r: CAMAR_KUTUB, a: { uTegak: 1, uInti: 1 }, lihat: dekat(0, -3, -0.9, 0.9, -0.05, 2.6) }], 'Camar yang sama, disiapkan untuk es.', ['Ski lebar, dua lampu sorot, dan karet hangat gelap di tepi depan sayap.', 'Cakar empat jari di perutnya mengambil inti tua.', 'Bidang jingga besar supaya mudah dicari di atas salju.'], { geser: [['Mesin menengadah', 'uTegak'], ['Cakar menutup', 'uCakar']], sudut: [0.75, 0.2] }),
  isi('inti-tua', 'Inti tua', '5.1', 'Dasar retakan', [{ nama: 'Utuh', r: INTI_TUA }], 'Jauh lebih tua daripada mesin musuh mana pun.', ['Kulitnya sudah membatu dan retak, ambernya redup.', 'Begitu diangkat, retakannya menyala.'], { geser: [['Menyala', 'uTua']], sudut: [0.6, 0.15] }),
  isi('hutan-es', 'Hutan di dalam es', '5.1', 'Dinding retakan', HUTAN_ES.map((r, k) => ({ nama: `Halaman ${k + 1}`, r })), 'Lapisan damar di dalam es, seperti halaman buku.', ['Hutannya hijau, warna yang sudah lama hilang dari dunia ini.', 'Pakis setinggi rumah, dan capung raksasa yang berhenti di tengah kepakan.', 'Tiga corak yang ditempel berderet di dinding.'], { sudut: [0.35, 0.05] }),
  isi('hewan', 'Hewan kecil', '5.1', 'Di antara akar', [{ nama: 'Tidur', r: HEWAN }, { nama: 'Pakis dan capung', r: PAKIS }], 'Meringkuk seperti kucing yang tidur siang.', ['Matanya bisa terbuka dan menutup pelan.', 'Tidak meniru hewan yang masih ada.'], { geser: [['Mata terbuka', 'uMata']], sudut: [2.4 - Math.PI, 0.35] }),
  isi('pos-es', 'Pos Direktorat', '5.1', 'Bibir retakan', [{ nama: 'Utuh', r: POS_ES }, { nama: 'Bongkah es', r: BONGKAH_ES }], 'Datang untuk menutup tempat ini.', ['Tenda putih rapi, pagar, dan papan berlogo tanpa tulisan.', 'Bongkah es yang patah dari dinding dipakai sebagai rintangan saat keluar.'], { sudut: [0.4, 0.28] }),
]
export const JUDUL5: Record<string, string> = { '5.1': 'Di Bawah Es', '5.2': 'Dua Front', '5.3': 'Pintu Langit', '5.4': 'Jantung' }
