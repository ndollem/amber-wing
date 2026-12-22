# Cara membuat cutscene: pilihan

**Arah sementara: pilihan A, dengan Flow untuk satu atau dua video khusus.** Menunggu dipastikan. Pemutar cutscene tidak dibangun sebelum desain karakter disetujui.

## Seberapa banyak
Menurut `CUTSCENES.md`: 30 misi dengan pembuka dan penutup 10-20 detik, ditambah sekitar 11 adegan besar 45-90 detik. Totalnya kira-kira **18 sampai 36 menit**, dan sebagian akan berubah setelah dimainkan.

## Perbandingan

| | A. Animasi dari kode | B. Video Google Flow |
|---|---|---|
| Cara | Lapisan gambar pixel dari Codex (latar, badan, tangan, mata) digerakkan game: kamera bergeser, hujan, kedip, rambut, pose berganti | Video jadi, dari gambar acuan tokoh dan prompt |
| Gaya pixel | Pasti sama, karena digambar mesin game yang sama | Tidak bisa dijamin. Pixel cenderung berenang dan kabur, perlu disaring ulang |
| Konsistensi tokoh | Pasti, gambarnya itu-itu juga | Berisiko berubah antar klip, padahal ada puluhan sampai ratusan klip |
| Gerak | Terbatas dan bergaya, seperti komik bergerak | Paling kaya dan luwes |
| Petunjuk cerita | Terkendali tepat (denyut di dada, salam sayap tiga kali, kain di leher Cermin) | Sulit dipastikan muncul dengan benar |
| Ukuran | Beberapa MB | Perkiraan 400-800 MB pada 3 Mbps. Game sekarang di bawah 1 MB tanpa musik |
| Perbaikan | Ubah data, langsung jadi | Buat ulang klipnya |
| Dua bahasa | Mudah | Mudah, selama tidak ada tulisan di dalam video |
| Beban kerja | Banyak gambar per adegan, perlu pemutar cutscene (T4) | Banyak prompt dan pemilihan hasil |

## Saran
**A sebagai cara utama**, dengan Flow untuk hal yang memang kuat di sana:
- **Contoh gerak**: buat adegan di Flow, lalu tiru waktunya di kode.
- **Trailer** dan materi promosi, tempat ukuran dan pixel tidak seketat di game.
- Kalau hasilnya bagus, satu atau dua adegan puncak.

## Uji kecil sebelum memutuskan
Buat adegan hujan 1.5 sekitar 10 detik dengan **kedua cara**, memakai gambar tokoh yang sudah disetujui, lalu bandingkan di HP. Uji ini baru bisa jujur setelah tahap 1 Codex disetujui, karena Flow juga membutuhkan gambar acuan tokoh.

Prompt Flow untuk uji itu ditulis setelah gambar acuannya ada.
