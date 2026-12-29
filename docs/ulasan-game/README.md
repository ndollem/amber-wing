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
1. **Wajib.** Pilihan 5.2 ditulis Fase 5 dengan nama `front`, tetapi dibaca Fase 6 dengan nama `selamat`. Rinciannya di `5.2.md` nomor 1.
2. Misi 6.1 dibuat dua kali: di `claude/busy-galileo-j4eild` dan di `claude/peaceful-fermi-dek7kz` (sesi desain, juga 6.2 dan 6.3). Pilih satu sebelum keduanya makin jauh.
3. `tambahJatuh()` belum dipanggil di Fase 4 dan 5. Rinciannya di `5.2.md` nomor 3.

## Keadaan
| Misi | Commit yang diuji | Hasil |
|---|---|---|
| 4.1 | a457225 | siap dimainkan |
| 4.2 | a457225 | siap dimainkan |
| 4.3 | a10be5c | siap dimainkan |
| 5.1 | 1f43f64 | dua wajib |
| 5.2 | 0d8e95a | siap dimainkan, satu wajib di sambungan ke Fase 6 |
| 6.0 | 1d3cf16 | menunggu gambar |
| 6.1 | 1d3cf16 | dua wajib |
