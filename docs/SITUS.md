# Situs sendiri: seluruh game di satu alamat

Status: **disiapkan, belum dipasang di mana pun** (2026-12-30). Tidak ada akun, kunci, atau layanan yang dibuat.

`npm run situs` membuat `dist-situs/`: satu game dari prolog sampai akhir Fase 6, dengan semua cutscene yang disetujui. Cutscene tetap diunduh per adegan.

| Angka (2026-12-30) | |
|---|---|
| Berkas | 246 (batas Cloudflare Pages gratis: 20.000) |
| Berkas terbesar | 7,6 MiB (batas: 25 MiB) |
| Ukuran total | 486 MB (tanpa batas yang tertulis) |
| Muatan awal | 2,6 MB, menjadi 0,9 MB sesudah dimampatkan server |
| Lama build dari Git | sekitar 30 detik, 26 di antaranya mengambil bahan (batas: 20 menit) |

## Cara kerjanya
- **Kode** di branch situs. **Bahan jadi** di branch `bahan-situs`, yang hanya berisi folder `manga/`. Saat build, `tools/situs.mjs` mengambil branch itu tanpa riwayatnya, lalu memeriksa sidik jari setiap berkas.
- Repo ini publik, jadi pengambilannya tidak memerlukan kunci. Kalau repo dijadikan pribadi, build dari Git perlu cara lain.
- Bahan tidak diolah saat build. Gambar mentah di branch manga berukuran 1,5 GB dan pengolahannya memerlukan Python, numpy, dan ffmpeg, yang tidak dipastikan ada di server build. Branch bahan juga menjamin yang terpasang sama persis dengan yang sudah diuji.
- Mutu tidak berubah: Fase 1 dan 2 versi setia, Fase 3 dan 4 asli.
- `noindex` dipasang di halaman dan di `_headers`. Tidak ada `robots.txt`, karena larangan membaca halaman justru membuat `noindex` tidak terbaca. Siapa pun yang tahu alamatnya tetap bisa membuka situsnya.

## Menambah atau mengganti cutscene
1. Isi `disetujui` di `docs/bahan/halaman.json`, lalu `npm run bahan:fase3`.
2. `npm run situs:bahan` membuat `situs-bahan/`. Salin isinya ke branch `bahan-situs`, lalu push.
3. Jalankan ulang build situsnya.

## Memindahkan progres
Isi `situs.url` di `docs/bahan/halaman.json`, lalu bangun ulang halaman uji. Tombol **Pindah ke game lengkap ↗** muncul di daftar misi. Tautannya membawa bintang, waktu terbaik, tingkat, bahasa, pilihan 3.4, 5.2, dan 5.4, jumlah musuh jatuh, dan akhir cerita yang ditemukan. Tekan sekali dari tiap halaman uji; hasilnya digabung dan tidak ada yang dikurangi.

## Langkah pemilik game (Cloudflare Pages)
1. Buat akun gratis di dash.cloudflare.com.
2. **Workers & Pages**, **Create**, tab **Pages**, **Connect to Git**. Izinkan hanya repo `amber-wing`.
3. Production branch: branch situs. Build command: `npm run situs`. Build output directory: `dist-situs`. Variabel dan kunci dibiarkan kosong.
4. **Save and Deploy**, lalu kirim alamat `...pages.dev` yang muncul ke sesi ini.

Nama menu bisa sedikit berbeda. Kalau yang ditawarkan hanya **Workers**, berhenti dulu di situ dan tanyakan.

## Uji
`node tools/uji-situs.cjs <folder>` memainkan semuanya dari layar judul sampai 6.5.
