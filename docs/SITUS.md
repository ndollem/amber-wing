# Situs sendiri: seluruh game di satu alamat

Status: **terbit di https://amber-wing-8lg.pages.dev/** (Cloudflare Pages, dihubungkan oleh pemilik game). Setiap push ke `claude/situs-gabungan` membangun ulang situsnya; branch lain tidak.

`npm run situs` membuat `dist-situs/`: satu game dari prolog sampai akhir Fase 6, dengan semua cutscene yang disetujui. Cutscene tetap diunduh per adegan.

| Angka (2027-01-01) | |
|---|---|
| Berkas | 378 (batas Cloudflare Pages gratis: 20.000) |
| Berkas terbesar | 7,6 MiB (batas: 25 MiB) |
| Ukuran total | 882 MB (tanpa batas yang tertulis) |
| Muatan awal | 3,0 MB, menjadi 1,2 MB sesudah dimampatkan server |
| Lama build dari Git | di bawah satu menit, hampir semuanya mengambil bahan (batas: 20 menit) |

## Cara kerjanya
- **Kode** di branch situs. **Bahan jadi** di branch `bahan-situs`, yang hanya berisi folder `manga/`. Saat build, `tools/situs.mjs` mengambil branch itu tanpa riwayatnya, lalu memeriksa sidik jari setiap berkas.
- Repo ini publik, jadi pengambilannya tidak memerlukan kunci. Kalau repo dijadikan pribadi, build dari Git perlu cara lain.
- Bahan tidak diolah saat build. Gambar mentah di branch manga berukuran 1,5 GB dan pengolahannya memerlukan Python, numpy, dan ffmpeg, yang tidak dipastikan ada di server build. Branch bahan juga menjamin yang terpasang sama persis dengan yang sudah diuji.
- Mutu tidak berubah: Fase 1 dan 2 versi setia, Fase 3 sampai 6 asli.
- `/manga/*` boleh diambil dari alamat lain (`Access-Control-Allow-Origin: *`), untuk aplikasi Android nanti.
- `noindex` dipasang di halaman dan di `_headers`. Tidak ada `robots.txt`, karena larangan membaca halaman justru membuat `noindex` tidak terbaca. Siapa pun yang tahu alamatnya tetap bisa membuka situsnya.

## Menambah atau mengganti cutscene
1. Isi `disetujui` di `docs/bahan/halaman.json`. Tanda `siap` di cabang manga saja tidak cukup: selalu pakai `--dari <commit>` yang disetujui. Semua fase sekarang dari **`171a10e`**. Adegan yang `siap`-nya masih false disebut satu per satu sesudah `--gerak`.
   ```bash
   C=171a10e
   python3 tools/ambil-manga.py --dari $C --hanya 0-,1.,2. --gerak 1.3-tutup --ke bahan-asli12/manga
   python3 tools/suara-en.py --dari $C --ke bahan-asli12
   node tools/padatkan.mjs setia --asal bahan-asli12 --ke padat/setia-baru
   python3 tools/ambil-manga.py --dari $C --hanya 3.,4.,5.,6. --gerak <id yang belum siap> --ke bahan-baru/manga
   python3 tools/suara-en.py --dari $C --ke bahan-baru
   python3 tools/cek-subtitle.py --dari $C --ke bahan-baru
   ```
   Lembar asli ada di cabang manga; `bahan-asli12/` memuat versi sebelum dipadatkan.
2. `npm run situs:bahan` membuat `situs-bahan/`. Nama adegan 6.0 dan 6.5 yang berbeda antara game dan sesi manga dicocokkan di `NAMA` dalam `tools/situs-bahan.mjs`. Salin isinya ke branch `bahan-situs`, lalu push. **Selalu `bahan-situs` dulu**, karena build mengambilnya saat itu juga.
3. Push `claude/situs-gabungan`; Cloudflare membangun sendiri.

## Memindahkan progres
`situs.url` di `docs/bahan/halaman.json` berisi alamat situsnya. Di halaman uji utama, Fase 3, dan Fase 4, tombol **Pindah ke game lengkap ↗** muncul di daftar misi. Halaman uji Fase 5 dan 6 dibuat dari branch lain dan belum punya tombol ini. Tautannya membawa bintang, waktu terbaik, tingkat, bahasa, pilihan 3.4, 5.2, dan 5.4, jumlah musuh jatuh, dan akhir cerita yang ditemukan. Tekan sekali dari tiap halaman uji; hasilnya digabung dan tidak ada yang dikurangi.

## Pengaturan di Cloudflare
Production branch `claude/situs-gabungan`, build command `npm run situs`, output `dist-situs`, tanpa variabel atau kunci.

## Uji
`node tools/uji-situs.cjs <folder>` memainkan semuanya dari layar judul sampai akhir "Siap"; `PILOT=roll` berakhir di "Penjaga", dan `FRONT=airterjun` memilih front lain di 5.2. `tools/uji-henti.cjs` memeriksa cutscene yang menunggu pemain, `tools/uji-hening.cjs` hening di akhir "Siap", dan `tools/suara.cjs` suara serta teks bawah tiap adegan.
