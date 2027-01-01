# Situs sendiri: seluruh game di satu alamat

Status: **terbit di https://amber-wing-8lg.pages.dev/** (Cloudflare Pages, dihubungkan oleh pemilik game). Setiap push ke `claude/situs-gabungan` membangun ulang situsnya; branch lain tidak.

`npm run situs` membuat `dist-situs/`: satu game dari prolog sampai akhir Fase 6, dengan semua cutscene yang disetujui. Cutscene tetap diunduh per adegan.

| Angka (2027-01-01) | |
|---|---|
| Berkas | 292 (batas Cloudflare Pages gratis: 20.000) |
| Berkas terbesar | 7,6 MiB (batas: 25 MiB) |
| Ukuran total | 601 MB (tanpa batas yang tertulis) |
| Muatan awal | 3,0 MB, menjadi 1,2 MB sesudah dimampatkan server |
| Lama build dari Git | sekitar 30 detik, 26 di antaranya mengambil bahan (batas: 20 menit) |

## Cara kerjanya
- **Kode** di branch situs. **Bahan jadi** di branch `bahan-situs`, yang hanya berisi folder `manga/`. Saat build, `tools/situs.mjs` mengambil branch itu tanpa riwayatnya, lalu memeriksa sidik jari setiap berkas.
- Repo ini publik, jadi pengambilannya tidak memerlukan kunci. Kalau repo dijadikan pribadi, build dari Git perlu cara lain.
- Bahan tidak diolah saat build. Gambar mentah di branch manga berukuran 1,5 GB dan pengolahannya memerlukan Python, numpy, dan ffmpeg, yang tidak dipastikan ada di server build. Branch bahan juga menjamin yang terpasang sama persis dengan yang sudah diuji.
- Mutu tidak berubah: Fase 1 dan 2 versi setia, Fase 3 sampai 5 asli.
- `/manga/*` boleh diambil dari alamat lain (`Access-Control-Allow-Origin: *`), untuk aplikasi Android nanti.
- `noindex` dipasang di halaman dan di `_headers`. Tidak ada `robots.txt`, karena larangan membaca halaman justru membuat `noindex` tidak terbaca. Siapa pun yang tahu alamatnya tetap bisa membuka situsnya.

## Menambah atau mengganti cutscene
1. Isi `disetujui` di `docs/bahan/halaman.json`, lalu `npm run bahan:fase3` atau `bahan:fase5`. Tanda `siap` di cabang manga saja tidak cukup: kalau ujung cabangnya memuat perubahan yang belum disetujui, pakai `--dari <commit>` yang disetujui. Fase 5 sekarang diambil dari `9d332ab`.
2. `npm run situs:bahan` membuat `situs-bahan/`. Salin isinya ke branch `bahan-situs`, lalu push. **Selalu `bahan-situs` dulu**, karena build mengambilnya saat itu juga.
3. Push `claude/situs-gabungan`; Cloudflare membangun sendiri.

## Memindahkan progres
`situs.url` di `docs/bahan/halaman.json` berisi alamat situsnya. Di halaman uji utama, Fase 3, dan Fase 4, tombol **Pindah ke game lengkap ↗** muncul di daftar misi. Halaman uji Fase 5 dan 6 dibuat dari branch lain dan belum punya tombol ini. Tautannya membawa bintang, waktu terbaik, tingkat, bahasa, pilihan 3.4, 5.2, dan 5.4, jumlah musuh jatuh, dan akhir cerita yang ditemukan. Tekan sekali dari tiap halaman uji; hasilnya digabung dan tidak ada yang dikurangi.

## Pengaturan di Cloudflare
Production branch `claude/situs-gabungan`, build command `npm run situs`, output `dist-situs`, tanpa variabel atau kunci.

## Uji
`node tools/uji-situs.cjs <folder>` memainkan semuanya dari layar judul sampai 6.5.
