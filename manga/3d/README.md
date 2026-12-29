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
