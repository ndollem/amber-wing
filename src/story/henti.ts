// Tempat cutscene bergerak berhenti menunggu pemain, menurut naskah narator (docs/naskah/vo/6.0.md, 6.5.md, 6.5-akhir-penjaga.md). Suara dan gambarnya diam sampai tombolnya ditekan; sentuhan di layar tidak melompatinya.
// Letaknya dicari dari kalimat narator, jadi tidak bergeser kalau waktunya disusun ulang.
import type { CutsceneId } from './cutscene'

export interface Henti { /** berhenti tepat sebelum kalimat ini (subtitle Indonesia). Kosong = di ujung adegan */ sebelum?: string; /** kosong = "Siap?" */ tombol?: [id: string, en: string]; /** cahaya amber menyambut jawabannya, dengan satu nada */ cahaya?: number; /** tanpa tombol: panelnya ditahan diam selama ini (detik), gambarnya bergerak pelan, lalu kalimatnya mulai. Sentuhan melanjutkannya lebih cepat */ diam?: number }
export const HENTI: Record<CutsceneId, Henti[]> = {
  '6.0-cermin': [{ sebelum: 'Kokpit itu terbuka, seperti kelopak.', tombol: ['Buka kokpit', 'Open the cockpit'] }],
  // sesudah tiap orang selesai bicara, pemain yang bertanya; lalu cahaya itu datang
  '6.5-pamit': [
    { sebelum: 'Hana menyerahkan jam sakunya. Sekarang jam itu berdetak lagi.', cahaya: 523 }, { sebelum: 'Mayor Wulan mencoret nama terakhir di daftarnya. Namanya sendiri.', cahaya: 587 },
    { sebelum: 'Marsekal menyalakan lampu teras di sampingnya. Kali ini, ia membiarkannya menyala.', cahaya: 659 }, { sebelum: 'Tinggal Sekar. Ia mengencangkan satu baut yang sudah kencang. Lalu mengencangkannya lagi.', cahaya: 784 },
    { sebelum: 'Sekar tersenyum di dalam cahaya itu. Satu tangannya masih terangkat, seperti mau membetulkan kacamata.', cahaya: 880 },
  ],
  // sesudah Bayu menjawab, amber memenuhi layar tanpa suara sekurang-kurangnya delapan detik (docs/naskah/vo/6.5-akhir-siap.md)
  '6.5-siap': [{ sebelum: 'Empat ratus dua belas tahun kemudian.', diam: 8 }],
  '6.5-penjaga': [{}],
}
