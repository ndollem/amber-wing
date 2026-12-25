# Tata letak Hanggar

Dipilih pemilik game, 2026-12-25: satu kertas blueprint seluas layar, dengan spesifikasi di kanan. Tangkapan layar HP mendatar ada di folder ini.

- Layar mendatar: tampak atas setinggi lembar di kiri, samping dan depan berjajar di samping judul, pesawat 3D di bawahnya, spesifikasi dan pilihan cat di kanan. Tampak atas semua pesawat digambar dengan hidung ke atas (catatan pemilik game).
- Layar tegak: spesifikasi di atas, lalu pesawat 3D, lalu ketiga gambar: tampak atas di kiri, samping dan depan bertumpuk di kanan.
- Susunannya dihitung di `blueprint()` (`src/pesawat/panggung.ts`), halamannya di `src/story/hanggar.ts`.
- Angka dan keunggulan di kolom kanan adalah **teks contoh**, bukan aturan permainan. Ubah di `src/i18n.ts`: `spec.*`, `plane.*.s`, `plane.*.u`.
