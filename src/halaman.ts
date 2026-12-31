// Game ini dipasang di beberapa halaman selama masa uji, karena satu halaman claude.ai tidak cukup untuk semua cutscene. Dibangun oleh tools/halaman.mjs; daftar dan alamatnya di docs/bahan/halaman.json.
// Progres tersimpan sendiri-sendiri di tiap halaman. Tautan antarhalaman membawanya (story/pindah.ts).
export type Halaman = 'utama' | 'fase3' | 'fase4' | 'fase5'
/** halaman ini. Kosong = build biasa: semua fase, tanpa tautan */
export const HALAMAN = (import.meta.env.VITE_HALAMAN ?? '') as Halaman | ''
/** fase yang dimainkan di halaman khusus. Halaman utama memuat semuanya, tetapi cutscene Fase 3 ke atas di sana masih teks */
const KHUSUS: Partial<Record<Halaman | '', string>> = { fase3: '3', fase4: '4', fase5: '5' }
export const faseDiSini = (fase: string) => !KHUSUS[HALAMAN] || KHUSUS[HALAMAN]!.includes(fase)
/** satu-satunya fase yang dibuka halaman ini, atau null */
export const FASE_INI = KHUSUS[HALAMAN] ?? null
export const DI_KHUSUS = !!KHUSUS[HALAMAN]
/** alamat halaman lain; yang belum ada tidak tertulis, dan tautannya tidak tampil */
const ALAMAT: Partial<Record<Halaman, string>> = JSON.parse(import.meta.env.VITE_ALAMAT || '{}')
/** halaman yang memuat fase ini lengkap dengan cutscene-nya, kalau bukan halaman ini */
export function rumah(fase: string): string | undefined {
  const h = (Object.keys(KHUSUS) as Halaman[]).find(k => KHUSUS[k]!.includes(fase)) ?? 'utama'
  return HALAMAN && h !== HALAMAN ? ALAMAT[h] || undefined : undefined
}
