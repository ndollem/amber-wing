// Game ini dipasang di dua halaman selama masa uji, karena satu halaman claude.ai tidak cukup untuk semua cutscene. Dibangun oleh tools/halaman.mjs.
// Progres tersimpan sendiri-sendiri di tiap halaman.
/** halaman yang memuat cutscene Fase 3 */
export const DI_FASE3 = import.meta.env.VITE_HALAMAN === 'fase3'
/** alamat halaman yang satu lagi; kosong = belum ada, dan tautannya tidak tampil */
export const SEBERANG: string = import.meta.env.VITE_SEBERANG ?? ''
/** halaman Fase 6 yang terpisah: hanya memuat Fase 6, dengan progres sendiri. Keputusan dari fase sebelumnya dipilih di daftar misinya */
export const DI_FASE6 = import.meta.env.VITE_HALAMAN === 'fase6'
