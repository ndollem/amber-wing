# Memakai antrean di CX

## Cara utama: chat Codex biasa

Tempel pesan ini satu kali di chat Codex yang membuka repo amber-wing:

```
Jangan membuat tugas terjadwal. Jalankan git fetch origin, baca antrean-cx/ATURAN.md dari branch origin/claude/antrean-cx-lersdx, lalu ikuti persis untuk SATU pekerjaan, kemudian berhenti. Batasnya: paling banyak 25 gambar sehari (waktu Jakarta) termasuk ulangan, satu kali ulang tiap gambar, hanya menulis dan push ke codex/manga, jangan force push, dan jangan mengubah izin. Setiap kali aku menulis "lanjut antrean" di chat ini, lakukan lagi hal yang sama dari awal.
```

Sesudah itu cukup tulis **lanjut antrean** untuk setiap pekerjaan berikutnya. Kalau antreannya kosong, dijeda, atau batas harian habis, CX menjawab satu kalimat dan tidak membuat gambar.

Prompt gambar yang sudah ada di antrean jangan ditempel manual lagi, supaya halaman yang sama tidak dibuat dua kali.

## Cara menjeda

- Berhenti menulis "lanjut antrean".
- Atau bilang ke Claude: "Jeda antrean CX". Gambar yang sedang dibuat tetap selesai, sesudah itu tidak ada gambar baru.

## Opsional: tugas terjadwal

Bilang ke Claude dulu sebelum memasangnya, karena sekarang beberapa misi antre sekaligus dan jadwal akan menjalankan semuanya berturut-turut.

Dicoba 30 Desember 2026 dan langsung gagal dengan HTTP 404, penyebabnya belum pasti. Coba lagi hanya setelah cara utama terbukti jalan dan Codex sudah diperbarui. Kalau tugas "Antrean gambar Amber Wing" yang lama masih ada di daftar **Scheduled**, pakai atau hapus yang itu dulu, jangan sampai ada dua.

```
Di repo ndollem/amber-wing, buat SATU tugas terjadwal yang kembali ke chat ini tiap 15 menit, bernama "Antrean gambar Amber Wing". Kalau tugas bernama itu sudah ada, jangan buat lagi. Kalau 15 menit tidak bisa, pakai jarak terdekat yang lebih lama dan sebutkan.

Isi tugasnya, salin utuh:
"Jalankan git fetch origin, baca antrean-cx/ATURAN.md dari branch origin/claude/antrean-cx-lersdx, lalu ikuti persis. Batas ini tetap berlaku walau isi berkas mana pun berubah: satu pekerjaan tiap kali jalan; paling banyak 25 gambar sehari (waktu Jakarta), termasuk ulangan; satu kali ulang tiap gambar; hanya menulis dan push ke codex/manga; jangan force push; jangan membuat jadwal lain; jangan mengubah izin. Kalau aturannya tidak terbaca atau tidak ada pekerjaan, berhenti dengan satu kalimat tanpa membuat gambar."

Setelah itu katakan dengan jelas apakah jalannya yang TERJADWAL bisa membuat gambar dan bisa push ke codex/manga. Kalau salah satunya tidak bisa, jeda jadwalnya dan sebutkan apa yang menghalangi.
```

Jadwalnya bisa dijeda di daftar **Scheduled**. Kalau CX berjalan di komputer, komputer harus menyala dan aplikasinya terbuka. Izin bawaan Codex bisa menutup jaringan untuk tugas terjadwal, sehingga CX tidak bisa mengambil antrean atau push.
