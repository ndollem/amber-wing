# Panel manga dari model 3D
Cara campuran, disetujui pemilik game 2026-12-29: 3D untuk jet, tempat, benda, dan adegan lebar; tokoh dari dekat selalu dari CX. Diubah pemilik game di hari yang sama: 29 panel yang berisi orang, benda, atau ruangan juga dari CX (`manga/fase-4/benda/`). Yang tetap 3D: pesawat, langit, dan pemandangan luas. Panel 3D lamanya disimpan dan dipakai sampai gambar CX-nya datang.

- `gaya.py`: gaya CX untuk panel 3D. Dirender setengah ukuran, dither, garis luar satu piksel besar, lalu dibesarkan tepat dua kali. Ada juga pelukis langit dan awan.
- `orang.py`: tokoh kecil untuk adegan lebar.
- `adegan42b.py` dan `bingkai42.py`: panel 4.2 dan bingkai geraknya. `susun3d.py`: tata letak halamannya.

- `sinar.cpp`: perender kecil (bentuk jarak, SDF). Dibangun otomatis oleh `ruang.py` dengan g++. Tidak ada yang perlu dipasang.
- `ruang.py`: bentuk dasar, kamera, dan pewarnaan gaya halaman manga: nada datar, garis tepi biru tua, cahaya tepi hangat.
- `wajah.py`: mata, alis, dan mulut yang dilukis di permukaan kepala, jadi ekspresinya bebas.
- `tokoh.py`: kepala Mateo dan pilot termuda, badan, lengan, kaki, dan tangan berjari yang bisa diatur posenya.
- `adegan42.py`: adegan gua. `python3 adegan42.py 123` membuat contoh diam. `gerak42.py` membuat bingkai geraknya.
- `jet/`: pengambil gambar jet dari model yang sudah disetujui. Dijalankan di salinan branch `claude/peaceful-fermi-dek7kz`: `gua42.ts` di `src/`, sisanya di akar, lalu `npx vite build -c vite.gua42.ts`.

Folder kerja diatur lewat `KERJA3D`: harus berisi `fotogua.cjs`, folder `pw/` (salinan branch pesawat), `gerak3d/`, dan `vo42.mp3`.

## Cara membuat satu misi
1. `adegan4N.py`: semua adegan 3D satu misi. `python3 adegan4N.py nama` membuat contoh diam di folder kerja.
2. `bingkai4N.py`: bingkai dan potongan geraknya, ke folder `g4N` di folder kerja.
3. `manga/fase-4/4.N/gerak.py <folder g4N>`: hanya letak panel, urutan, dan gerak. Mesinnya di `campur.py`. Panel CX yang belum ada diisi kotak penanda; begitu `halaman-dekat-K.png` atau `halaman-dekat-K-gabungan.png` ada di folder misinya, gambarnya terpasang di tempat yang sama saat `gerak.py` dijalankan ulang.

## Fase 5 dan 6: `alam/`
Semua adegan 3D Fase 5 dan 6 dirender dengan satu alat, langsung dari daftar desain (`src/pesawat/fase4..6/daftar.ts` di branch `claude/peaceful-fermi-dek7kz`). Tiap benda yang bergerak menjadi lapisan sendiri, dan langitnya selalu lapisan sendiri.
- `gua56.ts`, `gua56.html`, `vite.gua56.ts`: salin ke salinan branch desain (`.ts` ke `src/`, sisanya ke akar), lalu `npx vite build -c vite.gua56.ts`. Bentang alam (retakan es, bukit tembok, pegunungan, laut, geladak, abu, dasar laut) dibuat di sini.
- `adegan5.py`, `adegan6.py`: kamera, benda, dan warna tiap adegan di kamus `ADEGAN` dan `A6`. `KERJA3D=... python3 adegan5.py 54-lorong` merender satu adegan; tanpa nama, semuanya (sekitar 15 detik).
- **Kalau sebuah desain diganti:** ambil salinan branch desain yang baru, bangun ulang, jalankan lagi. Nama bendanya tidak berubah.
- Lembar contohnya: `manga/fase-5/contoh-3d.png` dan `manga/fase-6/contoh-3d.png` (spoiler).
