# Laguna, misi 2.3

**Disetujui pemilik game, 2026-12-27.** Berlaku untuk game dan gambar cutscene. Terpasang di misi 2.3: urutannya di `src/story/m23/sneak.ts` (`FILM`), kameranya di `film.ts`.

Penilaian atas usulan pertama: pelampung berkaki ditolak ("kurang canggih dan terlalu ringkih"), diminta pelampung seperti kendaraan amfibi yang menyatu dengan badan dan menggembung otomatis. Gubuk dan anak dari dekat "terlalu kaku" sebagai 3D, dan lebih cocok lewat cutscene. Konsepnya tetap pixel art.

Halaman yang bisa diputar: `npm run laguna`, lalu buka `dist-laguna/laguna.html`. Foto ulang: `node tools/laguna.cjs <folder>`.

## 1. Walet mendarat di air
Bentuk dan cat Walet saat terbang tidak berubah (`docs/pesawat/README.md`). Bantalan karet terlipat rata di perut, dan setelah mengembang membungkus kedua pelampung lama sampai menyatu dengan badan.

| Tahap | Yang terjadi | Laju | Gambar |
|---|---|---|---|
| 1. Terbang | Bantalan terlipat rata | 420 km/jam | `game-1-terbang` |
| 2. Mendekati air | Di ketinggian sekitar 8 m bantalan menggembung sendiri, dari tengah ke ujung. Pintu menutup saluran udara | 260 | `game-2-mendekat` |
| 3. Menyentuh | Udara keluar dari lubang kecil di dasarnya, Walet meluncur di atas lapisan udara | 200 | `game-3-menyentuh` |
| 4. Melambat | Aliran udara dikurangi, dasar bantalan mengerem di air | 70 | `game-4-melambat` |
| 5. Terapung | Lubang menutup, bantalan menjadi lambung perahu | 0 | `game-5-terapung` |

Acuan nyata: Air Cushion Landing System dari Bell (1960-an dan 1970-an). Berat 6,5 ton dan daya angkat lebih dari 25 ton adalah perkiraan.

Untuk gambar cutscene: bantalan beruas seperti kasur udara, abu muda di atas, biru tua di bawah garis air, dengan satu pita warna pilot (Bayu amber, Raka merah). Tidak ada kaki, roda, atau ski.

## 2. Sosok kaca
Mengikuti `CHARACTERS.md` bagian 4: sembilan kepala, ramping, tanpa wajah, kaca toska `#327d8f` / `#9fd0cb`, inti amber di dada, tanpa senjata. Ruasnya meruncing dan bertemu di manik kaca. Empat jari panjang beruas dua dan satu ibu jari; ujungnya menyala saat merapikan damar. Geraknya selalu pelan dan licin. Gambar: `sosok-*`.

## 3. Desa
Hanya untuk dilihat dari jauh: 10 rumah, titian, jemuran, perahu, dan damar bening tanpa bercak putih. Rumah dan anak dari dekat digambar di cutscene, tidak ada model 3D-nya.

## Urutan adegan
1. Di dalam misi: kedua Walet mendarat, kamera dekat dari samping.
2. Di dalam misi: desa dari jauh, dari bawah ceruk.
3. Cutscene `2.3-tengah`: rumah di dalam damar, anak yang melompat, sosok yang merapikan damar lalu menoleh.
4. Di dalam misi: armada naik dari laut.

## Catatan untuk pemasangan
- Kode di `src/laguna/`: `walet.ts` (`waletAir`, `sikap`), `sosok.ts` (`sosok`, `pose`; `jauh` = versi ringan), `desa.ts` (`desa`), `air.ts` (`ciprat`; `air` hanya untuk halaman).
- Letak rumah dan tinggi lantai sama dengan `src/story/m23/view.ts`.
- Gambar `game-*` dan `sesudah-*` berasal dari salinan game untuk uji: tinggi jet = `sikap().tinggi` kali 1,75, pendaratan mulai di detik 0,9 dan selesai sebelum detik 5, kamera 36 sampai 40 satuan di samping jet dan sedikit di depannya, setinggi 5,5 dari air.
- Percikan (`ciprat`) terdiri dari semburan, tetes, dan buih di permukaan, semuanya bidang datar dua segitiga. Beri skala yang sama dengan jet dan letakkan di permukaan air. Perbandingannya: `percikan-sebelum`, `percikan-sesudah`.
- Bayangan jet: panggil `jet.rapat(true)` selama jet di air, supaya bayangannya menempel di permukaan dan tertutup buih serta badan jet. Kembalikan ke `false` saat terbang.
- Berat adegan, sebelum dan sesudah: mendarat 269 dan 265 sampai 267 ribu segitiga, desa dari jauh 247 dan 264 ribu. Kali gambar 210 menjadi 183, dan 167 menjadi 160. Belum diuji di HP asli.
