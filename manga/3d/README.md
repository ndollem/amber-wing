# Panel manga dari model 3D (uji, 2026-12-29)
Belum disetujui. Dipakai baru untuk uji 4.2 di `manga/fase-4/4.2/uji-3d/`.

- `sinar.cpp`: perender kecil (bentuk jarak, SDF). Dibangun otomatis oleh `ruang.py` dengan g++. Tidak ada yang perlu dipasang.
- `ruang.py`: bentuk dasar, kamera, dan pewarnaan gaya halaman manga: nada datar, garis tepi biru tua, cahaya tepi hangat.
- `wajah.py`: mata, alis, dan mulut yang dilukis di permukaan kepala, jadi ekspresinya bebas.
- `tokoh.py`: kepala Mateo dan pilot termuda, badan, lengan, kaki, dan tangan berjari yang bisa diatur posenya.
- `adegan42.py`: adegan gua. `python3 adegan42.py 123` membuat contoh diam. `gerak42.py` membuat bingkai geraknya.
- `jet/`: pengambil gambar jet dari model yang sudah disetujui. Dijalankan di salinan branch `claude/peaceful-fermi-dek7kz`: `gua42.ts` di `src/`, sisanya di akar, lalu `npx vite build -c vite.gua42.ts`.

Folder kerja diatur lewat `KERJA3D`: harus berisi `fotogua.cjs`, folder `pw/` (salinan branch pesawat), `gerak3d/`, dan `vo42.mp3`.
