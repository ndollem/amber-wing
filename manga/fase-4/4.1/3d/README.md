# Alap Damar dari model 3D untuk halaman 4.1
Modelnya `src/pesawat/fase4/alap.ts` dan `damar.ts` di branch `claude/peaceful-fermi-dek7kz` (commit aa8730b). Bentuk dan catnya tidak diubah.

Tiap panel punya tiga gambar: `-warna`, `-arah` (arah permukaan), dan `-bahan` (nomor bahan dan letaknya di jet). `perbaiki.py` memakainya untuk menyamakan warna, garis tepi, dan cahaya dengan halamannya. `sudut.json` berisi kamera tiap panel, `titik.json` letak kabel di Lencana 1.

| Nama | Panel | Kelopak |
|---|---|---|
| `s1`, `s3`, `s8` | Senandung 1, 3 (dibalik), 8 | terpasang |
| `i4`, `l1`, `l3`, `l5` | Inti 4, Lencana 1, 3, dan 5 | belum dipasang |

Membuat ulang, di salinan branch pesawat: taruh `manga41.ts` di `src/`, `manga41.html`, `vite.manga41.ts`, dan `foto41.cjs` di akar, jalankan `npx vite build -c vite.manga41.ts`, lalu `node foto41.cjs sudut.json <folder>`. Gambar `s3` dibalik atas bawah sesudahnya.
