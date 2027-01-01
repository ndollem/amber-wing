# Logo: tempat dan ukuran

Logo resmi terpasang sejak 2026-12-25. Sumbernya `manga/logo/resmi/` di branch `codex/manga`, commit 90cbfc0.

| Tempat | Aturan tinggi | Di HP 863 x 360 | Foto |
|---|---|---|---|
| Layar judul | sisa tinggi sesudah tombol, 56 sampai 230 px | 512 x 150 | [HP](logo/judul-hp.webp), [kecil](logo/judul-kecil.webp), [lebar](logo/judul-lebar.webp) |
| Penutup Prolog format lembar lama | sama | 468 x 137 | [HP](logo/lama-hp.webp), [kecil](logo/lama-kecil.webp), [lebar](logo/lama-lebar.webp) |
| Layar pembuka | sama persis dengan layar judul, supaya sambungannya tidak terlihat | 512 x 150 | [HP](logo/muat-hp.webp), [kecil](logo/muat-kecil.webp), [lebar](logo/muat-lebar.webp) |
| Layar muat misi dan ngarai | 24% tinggi layar, 64 sampai 170 px | 296 x 86 | |
| Akhir Fase 1 (hasil 1.5) | 44 sampai 110 px | 226 x 66 | [HP](logo/fase1-hp.webp), [kecil](logo/fase1-kecil.webp), [lebar](logo/fase1-lebar.webp) |
| Akhir Fase 2 (hasil 2.4) | sama | 226 x 66 | [HP](logo/fase2-hp.webp), [kecil](logo/fase2-kecil.webp), [lebar](logo/fase2-lebar.webp) |
| Layar jeda, lambang saja | tetap | 124 x 44 | [HP](logo/jeda-hp.webp), [kecil](logo/jeda-kecil.webp), [lebar](logo/jeda-lebar.webp) |
| Ikon tab halaman | 32 x 32 dan 64 x 64, ditambah 180 x 180 untuk layar utama iPhone | | [contoh](logo/ikon-tab.webp) |
| Kredit | Layarnya belum ada. Kalau dibuat, pakai `logo()` | | |
| Ikon aplikasi Android | Terpasang. Lambang resmi di atas latar senja, dibuat `node tools/ikon.mjs` | | `android/ikon/` |

Penutup Prolog tidak lagi memakai logo sejak versi cutscene 2026-12-25, atas catatan pemilik game. Pemutar format lembar lama masih bisa menampilkannya.

## Aturan
- Kode memakainya lewat `src/logo.ts`: `logo()` untuk yang mendatar, `emblem()` untuk lambang di tempat yang lebih sempit dari 160 px. Besarnya hanya diatur lewat tinggi di CSS, supaya proporsinya tetap.
- Gambarnya disiapkan `python3 tools/logo.py`: ruang kosong dipotong, lalu ditambah garis tepi dan bayangan biru malam `#050D2E` di belakangnya. Bentuk dan warna logonya tidak diubah. Jangan sunting `src/logo/` dengan tangan.
- Yang mendatar memakai **PNG yang disetujui**, bukan versi vektor. Vektornya terlihat berbeda: luas bentuknya beda sekitar 14%, dan bayangan hurufnya lebih datar. Lambang dan ikon memakai berkas resminya, yang memang dibuat dari versi vektor.
- Jangan pakai `logo-master.png`, itu versi lama.
- Di layar judul, tombol tidak boleh tertutup atau keluar layar. `node tools/logo.cjs <dir>` memeriksa semua tempat di tiga ukuran layar: proporsi, tidak keluar layar, dan tidak menindih teks atau tombol.

## Layar pembuka
Isinya di `index.html` (`#load.pembuka`), geraknya di `src/pembuka/`. Hanya `transform` dan `opacity` yang bergerak, karena selama dunia disusun browser tidak bisa menggambar yang lain.

- Langit, hutan, dan Pipit dipotret dari dunia layar judul oleh `node tools/pembuka.cjs`. **Jalankan lagi kalau titik awal, kamera, atau dunia layar judul berubah**, kalau tidak sambungannya meloncat.
- `node tools/pembuka-foto.cjs <dir> 863x360` melihatnya bingkai demi bingkai. `node tools/pembuka-sambung.cjs <dir>` memeriksa sambungannya ke layar judul di sembilan ukuran layar.
- Dunia layar judul diam sampai pembukanya dibuka, jadi bingkai pertamanya sama dengan gambarnya.

## Ikon
`node tools/ikon.mjs` membuat semua ikon dari lambang resmi: latar senja di kisi 108 x 108 yang dibesarkan tanpa dihaluskan, dan garis tepi `#050D2E` di belakang lambang. Ikon satu warna Android (`ikon_satu_warna.png`) tidak berubah. `python3 tools/logo.py` hanya menyalin lambang resminya; jalankan `tools/ikon.mjs` sesudahnya.
