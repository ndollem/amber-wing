// Daftar misi. Misi baru: tambah barisnya di sini, tulis teksnya di i18n.ts (kunci m<id>.*), dan isi `load` dengan modul misinya.
// Daftar ini hanya memuat fase yang sedang dibuat, supaya judul fase berikutnya tidak terbaca lebih dulu.
import { load as loadM13 } from './m13/main'
import { load as loadM14 } from './m14/main'
import { load as loadM15 } from './m15/main'
import { load as loadM21 } from './m21/main'
import { load as loadM22 } from './m22/main'
import { load as loadM23 } from './m23/main'
import { load as loadM24 } from './m24/main'
import { load as loadM31 } from './m31/main'
import { load as loadM32 } from './m32/main'
import { load as loadM33 } from './m33/main'
import { load as loadM34 } from './m34/main'
import { load as loadM35 } from './m35/main'
import { load as loadM36 } from './m36/main'
import { load as loadM41 } from './m41/main'
import { load as loadM42 } from './m42/main'
import { load as loadM43 } from './m43/main'
import { load as loadM44 } from './m44/main'
import { load as loadM45 } from './m45/main'
import { load as loadM46 } from './m46/main'
import { load as loadM61 } from './m61/main'
import { load as loadM62 } from './m62/main'
import { load as loadM63 } from './m63/main'
import { load as loadM64 } from './m64/main'
import { load as loadM65 } from './m65/main'
import { load as loadUji } from './m33/uji'
import { faseDiSini } from '../halaman'
import { load as loadM51 } from './m51/main'
import { load as loadM52 } from './m52/main'
import { load as loadM53 } from './m53/main'
import { load as loadM54 } from './m54/main'
import type { Key } from '../i18n'
import type { Level } from '../difficulty'
import { progress } from './save'
import { load as loadM11 } from './m11/main'
import { load as loadM12 } from './m12/main'
import type { Code } from './naskah.gen'
import type { Radio } from './radio'

export type MissionId = '1.1' | '1.2' | '1.3' | '1.4' | '1.5' | '2.1' | '2.2' | '2.3' | '2.4' | '3.1' | '3.2' | '3.3' | '3.4' | '3.5' | '3.6' | '4.1' | '4.2' | '4.3' | '4.4' | '4.5' | '4.6' | '5.1' | '5.2' | '5.3' | '5.4' | '6.1' | '6.2' | '6.3' | '6.4' | '6.5' | '3.3-uji'
/** hasil misi yang tamat. stars[0] selalu true */
export interface Outcome { /** kosong = lama misinya selalu sama */ time?: number; rank?: number; stars: [boolean, boolean, boolean]; /** misi tanpa bintang: peta hasil 3.4 */ peta?: Sektor34[] }
/** satu sektor di peta hasil 3.4. gosong = keadaan sebenarnya; lapor = angka yang dilaporkan */
export interface Sektor34 { n: number; x: number; z: number; siapa: string; gosong: boolean; lapor: number; tepat?: number }
export interface MissionHost {
  signal: AbortSignal; radio: Radio
  /** adegan panel di tengah misi. ready = halamannya sudah ada; play menghentikan permainan, memutarnya, lalu melanjutkan. Hasil play false = gagal diputar, pakai pengganti */
  scene: { ready(id: string): boolean; /** halaman manganya ada */ manga(id: string): boolean; /** muat bahannya lebih dulu */ warm(id: string, /** sebentar lagi diputar */ soon?: boolean): void; play(id: string): Promise<boolean>; /** baris radio ini sudah diucapkan di adegan itu */ says(id: string, code: Code): boolean }
  win(o: Outcome): void
  /** babak ke-n (mulai 0) dicapai: lain kali bisa dimulai dari sana */
  part(n: number): void
  /** gagal, dengan titik ulang yang masih bisa dipakai */
  fail(checkpoint: number, reason?: Key, /** titik ulang selain gerbang */ again?: Key): void
}
/** satu misi yang dunianya sudah dimuat */
export interface MissionStage {
  /** latar menu dan cutscene: kamera pelan di tempat misi dimulai */
  idle(): void
  /** quick = percobaan ulang, lewati basa-basi awal */
  start(level: Level, quick: boolean, /** mulai dari babak ini, untuk misi yang punya `parts` */ from?: number): void
  retry(): void
  pause(on: boolean): void
}
export interface Mission { id: MissionId; /** bintangnya disembunyikan sampai tamat, karena akan membocorkan cerita */ secret?: boolean; /** tanpa bintang sama sekali */ polos?: boolean; /** lembar misinya memuat cara main bergambar (kunci cara0..2) dan tombol Latihan */ latihan?: boolean; /** lembar misi memuat "Cara main" bergambar */ cara?: boolean; /** jumlah babak yang bisa dipilih di lembar misi */ parts?: number; /** pembuka langsung menyambung ke terbang, tanpa lembar misi di antaranya */ seamless?: boolean; /** bukan misi cerita: tempat mencoba, dengan adegan yang bisa ditonton dari lembarnya */ uji?: { adegan: { id: string; nama: Key }[] }; load?: (host: MissionHost) => MissionStage | null }
export const MISSIONS: Mission[] = [
  { id: '1.1', load: loadM11, seamless: true },
  { id: '1.2', load: loadM12, seamless: true },
  { id: '1.3', load: loadM13, seamless: true },
  { id: '1.4', load: loadM14, seamless: true }, { id: '1.5', load: loadM15, seamless: true, secret: true },
  { id: '2.1', load: loadM21, seamless: true }, { id: '2.2', load: loadM22, seamless: true }, { id: '2.3', load: loadM23, seamless: true }, { id: '2.4', load: loadM24, seamless: true, secret: true, parts: 3 },
  { id: '3.1', load: loadM31, seamless: true }, { id: '3.2', load: loadM32, seamless: true }, { id: '3.3', load: loadM33, seamless: true }, { id: '3.4', load: loadM34, seamless: true, polos: true }, { id: '3.5', load: loadM35, seamless: true, latihan: true }, { id: '3.6', load: loadM36, seamless: true },
  { id: '4.1', load: loadM41, seamless: true, latihan: true },
  { id: '4.2', load: loadM42, seamless: true, cara: true, secret: true },
  { id: '4.3', load: loadM43, seamless: true, cara: true, secret: true },
  { id: '4.4', load: loadM44, seamless: true, cara: true },
  { id: '4.5', load: loadM45, seamless: true, cara: true },
  { id: '4.6', load: loadM46, seamless: true, cara: true },
  { id: '5.1', load: loadM51, seamless: true, latihan: true }, { id: '5.2', load: loadM52, seamless: true, latihan: true }, { id: '5.3', load: loadM53, seamless: true, latihan: true }, { id: '5.4', load: loadM54, seamless: true, latihan: true, secret: true },
  { id: '6.1', load: loadM61, seamless: true, cara: true }, { id: '6.2', load: loadM62, seamless: true, cara: true }, { id: '6.3', load: loadM63, seamless: true, cara: true }, { id: '6.4', load: loadM64, seamless: true, cara: true }, { id: '6.5', load: loadM65, parts: 3, seamless: true, polos: true },
]
/** tempat mencoba Alap Mk II dan close-up pesawat, tampil di daftar misi selama masa uji. Di luar MISSIONS, jadi tidak ikut urutan cerita */
export const UJI: Mission[] = [{ id: '3.3-uji', load: loadUji, uji: { adegan: [{ id: '3.1-jet', nama: 'uji.jet' }, { id: '3.3-alap', nama: 'uji.alap' }] } }]
/** misi pertama yang belum tamat */
export const nextMission = () => MISSIONS.find(m => m.load && diSini(m.id) && !progress(m.id)) ?? null
export type Fase = '1' | '2' | '3' | '4' | '5' | '6'
export const phaseOf = (id: MissionId) => id[0] as Fase
/** fase yang punya misi, untuk tab di daftar misi */
export const FASE = [...new Set(MISSIONS.map(m => phaseOf(m.id)))]
/** misi ini dimainkan di halaman ini */
export const diSini = (id: MissionId) => faseDiSini(phaseOf(id))
/** masa uji: semua misi bisa dibuka tanpa menamatkan misi sebelumnya. Kembalikan ke false sebelum rilis */
export const OPEN_ALL = true
/** adegan yang menyusul pembuka sebelum terbang, berurutan. 3.1: pilotnya dikenalkan di pembuka, lalu close-up jet mereka, lalu tenda pengarahan. 3.3: close-up Alap Mk II tepat sebelum terbang */
export const AFTER: Partial<Record<MissionId, string[]>> = { '3.1': ['3.1-jet', '3.1-tenda'], '3.3': ['3.3-alap'] }
/** cutscene yang diputar sebelum pembuka misi, sekali saja. 3.0-surat menyambung Fase 2 ke Fase 3, dan ikut di tombol Tonton pembuka 3.1; Prolog punya tombolnya sendiri */
export const BEFORE: Partial<Record<MissionId, string>> = { '1.1': '0-prolog', '3.1': '3.0-surat', '6.1': '6.0-cermin', '6.4': '6.3-persimpangan' }
