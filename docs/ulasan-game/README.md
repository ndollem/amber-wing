# Ulasan game Fase 4 sampai 6

Sesi penguji memainkan tiap misi sesudah commit-nya menyatakan selesai, lalu menulis temuannya di berkas misi itu. Sumber: `docs/naskah/fase-4.md` sampai `fase-6.md`, `docs/GAMEPLAY.md`, dan `docs/pesawat/`. Kode game tidak diubah dari sini.

Temuan diurutkan **Wajib**, **Sebaiknya**, **Kecil**. Tiap temuan memuat tingkat kesulitan, cara mengulangnya (alamat uji dan detiknya), dan nama gambarnya.

## Pemeriksaan umum, di Kadet, Pilot, dan Ace
- [ ] Lembar misi dan 20 detik pertama cukup untuk orang yang belum membaca naskah. Semua label dan ikon di layar pernah dijelaskan (pelajaran 3.5).
- [ ] Pilot uji yang diam, yang terbang setinggi mungkin, dan yang hanya menahan burner tidak bisa menamatkan misi (pelajaran 3.1). Pengecualian: 4.3 dan 6.5 memang tidak bisa gagal.
- [ ] Pilot uji biasa menamatkan Kadet. Ace jelas lebih sulit daripada Pilot.
- [ ] Penanda berada tepat di bendanya, dan yang sudah selesai beda dari yang belum (pelajaran 3.6).
- [ ] Dari kejadian terakhir sampai cutscene penutup tidak lebih dari sekitar tiga detik diam (pelajaran 3.4).
- [ ] Di layar 844 x 390 dan 740 x 360: tidak ada teks yang bertumpuk atau terpotong, dalam Indonesia dan Inggris. Tombol terjangkau dua jempol dan tidak saling menutupi.
- [ ] Tamat, gagal, ulang dari titik ulang, kembali ke menu, jeda, dan pindah aplikasi berjalan. Bintang dan kemajuan tersimpan sesudah halaman dimuat ulang.
- [ ] Radio tidak bertabrakan, dan tiap baris cukup lama untuk dibaca.
- [ ] Tidak ada kesalahan di konsol. Jumlah gambar dan segitiga per bingkai tidak jauh di atas misi 3.6.

## Permintaan untuk sesi pembuat
1. Tulis di commit misinya kata "selesai" dan alamat ujinya (`?misi=4.x&langsung=1&dari=...`).
2. Sertakan pilot uji misi itu di `src/story/uji.ts`, termasuk yang diam, yang terbang tinggi, dan yang goyah.
3. Simpan lembar gambar di `docs/misi/4.x.webp` pada ukuran layar HP, minimal: lembar misi, tiap babak dengan HUD lengkap, saat radio terpanjang muncul, dan layar hasil. Sesi penguji tidak punya browser, jadi tata letak HUD diperiksa dari gambar ini.
4. Biarkan aturan misi (`aturan`, `jalur`, `pilot`) tanpa DOM dan tanpa gambar, seperti `m41/damar.ts`. Alat di `alat/` menerbangkannya langsung dari berkas itu, tanpa memasang paket.
5. Uji juga pilot yang mengakali aturan intinya, misalnya melepas tombol tiap kali masalahnya datang (pelajaran 4.1).

## Sambungan antar fase
1. **Saat cabang digabung.** Fase 5 menyimpan `pilihan['5.4']` dan memasang tema `biru` sesudah 5.4. Di cabang Fase 6, tipe `Pilihan` belum punya '5.4', dan `src/main.ts` selalu memasang tema `senja`. Ambil versi Fase 5, supaya layar judul tetap biru sesudah 5.4.
2. Beres: pilihan 5.2 (`front`) dibaca benar di 6.4 dan 6.5, dan pilihan 3.4 dibaca di 6.2.
3. Beres: `tambahJatuh()` sudah dipanggil di Fase 4 dan 5, dan isinya sama di kedua cabang.

## Keadaan
| Misi | Commit yang diuji | Hasil |
|---|---|---|
| 4.1 | a457225, diulang di 05b36c7 | siap dimainkan |
| 4.2 | a457225, diulang di 05b36c7 | siap dimainkan |
| 4.3 | a10be5c, diulang di 05b36c7 | siap dimainkan |
| 4.4 | 05b36c7 | **satu wajib**: "BELOK!" muncul sesudah ledakan |
| 4.5 | 05b36c7 | **satu wajib**: pengejar menembus tebing |
| 4.6 | 05b36c7 | siap dimainkan |
| 5.1 | 319468e | siap dimainkan |
| 5.2 | 319468e | siap dimainkan |
| 5.3 | 319468e | siap dimainkan |
| 5.4 | 319468e | siap dimainkan |
| 6.0 | 1d3cf16 | menunggu gambar |
| 6.1 | 5f54177 | siap dimainkan |
| 6.2 | 5f54177 | siap dimainkan |
| 6.3 | 5f54177 | siap dimainkan |
| 6.4 | 5f54177 | siap dimainkan |
| 6.5 | 5f54177 | siap dimainkan |

"Siap dimainkan" berarti tidak ada hal wajib. Belum diuji di mana pun: suara, sentuhan sungguhan, dan kelancaran di HP.
