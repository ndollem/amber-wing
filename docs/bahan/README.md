# Bahan cutscene: alamat, simpanan di HP, dan jaringan

Kodenya di `src/story/bahan.ts`. Isi cutscenenya tetap gambar, gerak, dan suara, bukan video.

## Alamat
- Satu pengaturan: `VITE_BAHAN` saat build. Kosong (bawaan) = folder `manga/` di samping halaman game.
- Memakai alamat luar: `VITE_BAHAN=https://alamat npm run build`, lalu taruh isi `public/manga` di `https://alamat/manga/`. Folder `manga` di hasil build boleh dibuang, kecuali `manga/gerak/pemutar.js`.
- Mesin gambarnya (`pemutar.js`) selalu diambil dari samping halaman, karena ia dijalankan sebagai kode. Yang boleh dari luar hanya gambar, suara, dan data.
- Server luarnya harus mengirim `Access-Control-Allow-Origin`. Permintaan sebagian (`Range`) sebaiknya didukung, supaya unduhan yang putus diteruskan.
- **Halaman claude.ai memblokir unduhan dari alamat luar.** Jadi alamat luar baru bisa dipakai kalau gamenya sendiri dibuka dari luar claude.ai, misalnya situs sendiri atau aplikasi Android.

## Tiga halaman selama masa uji
Satu halaman claude.ai dibatasi 268 MB dan 512 berkas. Halaman itu juga tidak boleh mengunduh dari halaman lain, jadi halaman lain memuat **game yang sama** dengan cutscene fase lain di dalamnya.

| Halaman | Perintah | Hasil | Cutscene | Mutu gambar |
|---|---|---|---|---|
| Utama | `npm run halaman` | `dist/` | Fase 1 dan 2 | setia |
| Fase 3 | `npm run halaman:fase3` | `dist-fase3-halaman/` | Fase 3 yang sudah disetujui | asli, tanpa pemadatan |
| Fase 4 | `npm run halaman:fase4` | `dist-fase4-halaman/` | Fase 4 yang sudah disetujui | asli, tanpa pemadatan |

- Pengaturannya di `halaman.json`. Cutscene Fase 3 dan 4 hanya ikut kalau namanya ada di `disetujui`. **Isi daftar itu hanya sesudah pemilik game menyetujui adegannya.**
- Alatnya (`tools/halaman.mjs`) tidak pernah memotong atau menurunkan mutu. Kalau melewati batas, ia berhenti dengan pesan TIDAK MUAT, lalu bahannya dibagi ke halaman lain.
- Menambah cutscene: isi `disetujui`, `git fetch` cabang manga, `npm run bahan:fase3` (hanya mengambil yang ditandai `siap`), `npm run halaman:fase3` atau `halaman:fase4`, lalu perbarui halamannya (alamatnya di `halaman.json`).
- Menambah halaman: tambahkan namanya di `KHUSUS` (`src/halaman.ts`), di `tools/halaman.mjs`, dan di `halaman.json`. Halaman yang alamatnya kosong tidak ditautkan.
- Halaman Fase 3 mulai dari Fase 3 dan punya tombol ke halaman utama. Misi 3.x tetap bisa dimainkan di halaman utama, dengan adegan teks.
- Progres, bintang, dan simpanan bahan terpisah di tiap halaman. Tautan antarhalaman membawa bintang, waktu terbaik, tingkat, bahasa, dan pilihan 3.4 (`src/story/pindah.ts`), lalu digabung tanpa mengurangi yang sudah ada. Adegan yang sudah ditonton tidak dibawa. Uji: `node tools/uji-pindah.cjs`.
- Perkiraan 13 adegan Fase 3: sekitar 140 MB dengan mutu utuh, jadi muat di satu halaman.
- Uji: `node tools/uji-halaman.cjs <folder kosong>` memakai cutscene tiruan.
- Solusi akhirnya (situs sendiri atau aplikasi) dibicarakan nanti.

## Urutan unduhan
- Yang sedang ditunggu pemain didahulukan, tiga berkas sekaligus.
- Selama terbang: adegan tengah misi, penutup misi, lalu pembuka misi berikutnya. Satu berkas pada satu waktu, dan gambarnya dibongkar satu per satu supaya terbangnya tidak tersendat.

## Simpanan di HP
- Disimpan di IndexedDB `amber-wing.bahan`. Kalau browser tidak mengizinkan, game mengunduh seperti biasa.
- `tools/ambil-manga.py` menulis sidik jari tiap berkas ke `daftar-cutscene.json` (`bahan`). Yang sidik jarinya sama tidak diunduh lagi. Yang versinya lama diganti, dan yang tidak dipakai lagi dibuang dari HP.
- Daftarnya selalu dicek ke server dulu. Tanpa jaringan, daftar terakhir dipakai, jadi adegan yang sudah tersimpan tetap bisa diputar.

## Kalau jaringannya bermasalah
- Kemajuan tampil dalam persen dan MB.
- Lebih dari 10 detik: pilihan "Baca teksnya" dan "Lewati".
- Putus: ditambah "Coba lagi". Yang sudah terunduh tidak diulang, dan unduhan yang terpotong diteruskan. Saat jaringan kembali, game mencoba lagi sendiri.
- Adegan Gilang di tengah 2.1 tidak menahan pemain: versi 3D-nya langsung dipakai.

## Uji
`tools/jaringan.cjs` menjalankan server bahan di alamat lain, lalu memperlambat, memutus, dan mengganti versinya. Cara menyiapkannya ada di awal berkas itu.

## Pemadatan
**Halaman game memakai versi setia**, dipilih pemilik game pada 2026-12-27. Cara membuatnya: `node tools/padatkan.mjs setia`, lalu `npm run halaman`. `node tools/padatkan.mjs <utuh|setia|halus|padat>` menulis ke `padat/<versi>/`, folder terpisah yang tidak ikut ke git. File asli di cabang manga (commit bdec770) tidak disentuh. `public/manga` hanya salinannya, tidak ikut ke git, dan dibuat lagi dengan `tools/ambil-manga.py`.

| Gambar (MB) | Asli | Utuh | Setia | Halus | Padat |
|---|---|---|---|---|---|
| 0-prolog | 5,8 | 4,4 | 3,1 | 1,7 | 1,3 |
| 1.1-buka | 23,8 | 19,3 | 12,9 | 7,6 | 5,7 |
| 1.1-tutup | 10,7 | 9,1 | 6,1 | 3,7 | 2,9 |
| 1.2-buka | 3,8 | 3,0 | 2,1 | 1,1 | 0,7 |
| 1.2-tutup | 15,4 | 13,2 | 8,8 | 4,7 | 3,4 |
| 1.3-buka | 4,6 | 3,8 | 2,8 | 1,3 | 1,0 |
| 1.3-tutup | 6,8 | 6,2 | 4,3 | 2,1 | 1,5 |
| 1.4-buka | 5,6 | 5,2 | 3,8 | 1,5 | 1,1 |
| 1.4-tutup | 7,1 | 6,3 | 4,3 | 2,1 | 1,5 |
| 1.5-buka | 11,2 | 10,3 | 6,9 | 3,4 | 2,5 |
| 1.5-tutup | 26,4 | 24,3 | 16,9 | 8,1 | 6,0 |
| 2.1-tengah | 26,3 | 20,7 | 14,6 | 7,8 | 6,1 |
| 2.1-buka | 8,9 | 7,1 | 5,1 | 2,5 | 1,8 |
| 2.1-tutup | 3,6 | 3,2 | 2,3 | 1,0 | 0,7 |
| 2.2-buka | 8,2 | 7,3 | 4,9 | 2,4 | 1,8 |
| 2.2-tutup | 7,0 | 6,5 | 4,4 | 2,2 | 1,6 |
| 2.3-buka | 5,0 | 4,1 | 2,8 | 1,5 | 1,1 |
| 2.3-tutup | 4,8 | 4,2 | 2,8 | 1,5 | 1,1 |
| 2.4-buka | 7,9 | 6,8 | 4,6 | 2,4 | 1,8 |
| 2.4-tutup | 7,4 | 6,6 | 4,5 | 2,2 | 1,6 |
| **Semua** | 200,2 | 171,7 | 118,0 | 60,7 | 45,3 |

| Diukur di dalam game | Utuh | Setia | Halus | Padat |
|---|---|---|---|---|
| Selisih warna terbesar (dari 255) | 0 | 2 | 100 | 97 |

Suara dan data tidak ikut dipadatkan (24 MB). Diukur pada 10 panel yang paling rawan.

Contoh: `banding-wajah.webp`, `banding-garis.webp`, dan `banding-gelap.webp`, diambil di dalam game (`tools/banding-padat.cjs`) lalu diperbesar dua kali. Kolomnya asli, setia, halus.

Kenapa **setia**: warna garis tipis tetap sama, dan tempatnya cukup untuk Fase 3. Pada **halus** dan **padat**, garis tepi biru tua menjadi kecokelatan dan garis jingga tipis memudar, karena WebP bermutu biasa menyimpan warna pada separuh ukuran gambar.

## Narator bahasa Inggris
- Rekamannya di cabang `claude/keen-heisenberg-2cgkxw` (d6e64b6), folder `en/vo` tiap misi. Belum dinilai pemilik game.
- `python3 tools/suara-en.py --dari <branch>` dijalankan sesudah `tools/ambil-manga.py`. Hasilnya 22 mp3 dan satu `manga/suara-en.json`: rekaman, panjang, keras suara, waktu tiap kalimat, dan `waktu`, yaitu pasangan detik suara dan detik gambar.
- Pemutarnya (`petakan()` di `src/story/manga-gerak.ts`) memutar jam Inggris dan mencari detik gambarnya. Panel mulai tepat di kalimatnya. Titik kalimat yang membuat gambar bergerak di bawah 0,6 atau di atas 1,7 kali laju asli dibuang; subtitle tetap memakai waktu rekamannya.
- **Mengganti satu kalimat:** perbarui mp3 dan `waktu-baris.json` di cabang rekaman, jalankan `python3 tools/suara-en.py --dari <branch> 1.2-buka`, lalu `node tools/padatkan.mjs setia` dan `npm run halaman`. Yang berubah di HP pemain hanya mp3 itu dan `suara-en.json`. Alatnya menolak kalau kalimat rekaman tidak sama dengan subtitle.
- Uji: `node tools/suara.cjs en` dan `node tools/suara.cjs id` memutar semua cutscene sampai habis. `node tools/misi.cjs <dir> narator` menguji ganti bahasa, lompat, dan jeda.
