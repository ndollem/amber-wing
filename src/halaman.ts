// Game ini dipasang di dua halaman selama masa uji, karena satu halaman claude.ai tidak cukup untuk semua cutscene. Dibangun oleh tools/halaman.mjs.
// Progres tersimpan sendiri-sendiri di tiap halaman.
/** halaman yang memuat cutscene Fase 3 */
export const DI_FASE3 = import.meta.env.VITE_HALAMAN === 'fase3'
/** alamat halaman yang satu lagi; kosong = belum ada, dan tautannya tidak tampil */
export const SEBERANG: string = import.meta.env.VITE_SEBERANG ?? ''
/** halaman yang hanya memuat Fase 5, dengan progresnya sendiri */
export const DI_FASE5 = import.meta.env.VITE_HALAMAN === 'fase5'
/** satu-satunya fase yang dibuka halaman ini, atau null */
export const FASE_INI = DI_FASE3 ? '3' : DI_FASE5 ? '5' : null
