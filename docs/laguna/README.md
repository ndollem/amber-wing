# Laguna, misi 2.3

**Usulan, menunggu penilaian pemilik game (2026-12-27).** Belum dipasang di game. Setelah disetujui, model yang sama dipakai di game dan menjadi acuan gambar cutscene.

Halaman yang bisa diputar: `npm run laguna`, lalu buka `dist-laguna/laguna.html`. Foto ulang: `node tools/laguna.cjs <folder>`.

## 1. Walet mendarat di air
Bentuk dan cat Walet tidak berubah (`docs/pesawat/README.md`). Saat terbang, semua mekanismenya tersimpan di dalam.

| Tahap | Yang terjadi | Laju | Gambar |
|---|---|---|---|
| 1. Terbang | Semua terlipat | 420 km/jam | `walet-1` |
| 2. Pelampung turun | Silinder hidrolik memanjang serong keluar. Pintu menutup saluran udara, mesin mengisap lewat kisi di atasnya | 270 | `walet-2` |
| 3. Sentuhan pertama | Ski di dasar pelampung menyentuh air lebih dulu, hidung naik 7 derajat | 205 | `walet-3`, `walet-kaki` |
| 4. Melambat | Ski mulai tenggelam, kantong apung mengembang, badan turun ke pelampung | 60 | `walet-4` |
| 5. Terapung | Ski terlipat, kemudi air turun, badan sekitar 2 m di atas air | 0 | `walet-5`, `walet-depan` |

Acuan nyata: Convair Sea Dart (ski air), MiG-29 (pintu dan kisi saluran udara), helikopter laut (kantong apung), pesawat apung (kemudi air). Berat 6,5 ton dan daya apung 15 ton adalah perkiraan.

## 2. Sosok kaca
Mengikuti `CHARACTERS.md` bagian 4: sembilan kepala, ramping, tanpa wajah, kaca toska `#327d8f` / `#9fd0cb`, inti amber di dada, tanpa senjata. Ruasnya meruncing dan bertemu di manik kaca. Empat jari panjang beruas dua dan satu ibu jari; ujungnya menyala saat merapikan damar. Geraknya selalu pelan dan licin. Gambar: `sosok-*`.

## 3. Desa di atas air
Rumah papan bertiang dengan atap rumbia atau seng, titian papan, jemuran, jala, ikan asin, perahu cadik. Damar bening menyelimuti tiap rumah dan menetes ke air; isinya tetap terlihat. Anak yang melompat memakai kaus biru bergaris krem dan celana pendek merah, bertelanjang kaki, mata terpejam. Gambar: `desa-*`.

## Sebelum dan sesudah
`sebelum-*` dan `sesudah-*` diambil dari kamera adegan yang sama. Yang sesudah berasal dari salinan game untuk uji.

## Catatan untuk pemasangan
- Kode di `src/laguna/`: `walet.ts` (`waletAir`, `sikap`), `sosok.ts` (`sosok`, `pose`), `desa.ts` (`desa`, `LUTUT`), `air.ts` (`ciprat`; `air` hanya untuk halaman).
- Letak rumah, titian, dan tinggi lantai sama dengan `src/story/m23/view.ts`, jadi kamera `film.ts` tidak perlu diubah. Sosok yang merapikan damar pindah ke `LUTUT` supaya tidak tertutup anak itu.
- Walet terapung setinggi 2,72 m kali skala 1,75, jadi 4,8 satuan. Sekarang 3,2.
- Belum dicoba di game: cipratan dan jejak buih, serta bayangan jet saat mekanismenya tampil.
- Kamera adegan sekarang memperlihatkan pendaratan dari jauh saja. Supaya mekanismenya terlihat, perlu satu sudut dekat dari samping di awal adegan.
- Beratnya di adegan: 242 ribu menjadi 326 ribu segitiga, 176 menjadi 214 kali gambar. Belum diuji di HP asli.
