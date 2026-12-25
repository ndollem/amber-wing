# Logo: tempat dan ukuran

Logo resmi terpasang sejak 2026-12-25. Sumbernya `manga/logo/resmi/` di branch `codex/manga`, commit 90cbfc0.

| Tempat | Aturan tinggi | Di HP 863 x 360 | Foto |
|---|---|---|---|
| Layar judul | sisa tinggi sesudah teks dan dua tombol, 56 sampai 230 px | 425 x 124 | [HP](logo/judul-hp.webp), [kecil](logo/judul-kecil.webp), [lebar](logo/judul-lebar.webp) |
| Penutup Prolog | 38% tinggi layar atau 20% lebarnya | 468 x 137 | [HP](logo/prolog-hp.webp), [kecil](logo/prolog-kecil.webp), [lebar](logo/prolog-lebar.webp) |
| Penutup Prolog format lembar lama | sama | 468 x 137 | [HP](logo/lama-hp.webp), [kecil](logo/lama-kecil.webp), [lebar](logo/lama-lebar.webp) |
| Layar muat | 24% tinggi layar, 64 sampai 170 px | 296 x 86 | [HP](logo/muat-hp.webp), [kecil](logo/muat-kecil.webp), [lebar](logo/muat-lebar.webp) |
| Akhir Fase 1 (hasil 1.5) | 44 sampai 110 px | 226 x 66 | [HP](logo/fase1-hp.webp), [kecil](logo/fase1-kecil.webp), [lebar](logo/fase1-lebar.webp) |
| Akhir Fase 2 (hasil 2.4) | sama | 226 x 66 | [HP](logo/fase2-hp.webp), [kecil](logo/fase2-kecil.webp), [lebar](logo/fase2-lebar.webp) |
| Layar jeda, lambang saja | tetap | 124 x 44 | [HP](logo/jeda-hp.webp), [kecil](logo/jeda-kecil.webp), [lebar](logo/jeda-lebar.webp) |
| Ikon tab halaman | 32 x 32 dan SVG, ditambah 180 x 180 untuk layar utama iPhone | | [contoh](logo/ikon-tab.webp) |
| Kredit | Layarnya belum ada. Kalau dibuat, pakai `logo()` | | |
| Ikon aplikasi Android | Aplikasinya belum dibuat. Berkasnya disimpan di `android/ikon/` | | |

## Aturan
- Kode memakainya lewat `src/logo.ts`: `logo()` untuk yang mendatar, `emblem()` untuk lambang di tempat yang lebih sempit dari 160 px. Besarnya hanya diatur lewat tinggi di CSS, supaya proporsinya tetap.
- Gambarnya disiapkan `python3 tools/logo.py`: ruang kosong dipotong, lalu ditambah garis tepi dan bayangan biru malam `#050D2E` di belakangnya. Bentuk dan warna logonya tidak diubah. Jangan sunting `src/logo/` dengan tangan.
- Yang mendatar memakai **PNG yang disetujui**, bukan versi vektor. Vektornya terlihat berbeda: luas bentuknya beda sekitar 14%, dan bayangan hurufnya lebih datar. Lambang dan ikon memakai berkas resminya, yang memang dibuat dari versi vektor.
- Jangan pakai `logo-master.png`, itu versi lama.
- Di layar judul, tombol tidak boleh tertutup atau keluar layar. `node tools/logo.cjs <dir>` memeriksa semua tempat di tiga ukuran layar: proporsi, tidak keluar layar, dan tidak menindih teks atau tombol.
