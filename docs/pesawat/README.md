# Bentuk tetap pesawat, Fase 1 dan 2

Fase 3 ada di `fase-3.md`.

**Disetujui pemilik game, 2026-12-24.** Berlaku di game dan di semua gambar cutscene. Selalu sertakan lembar acuannya; jangan menggambar pesawat dari ingatan.

| Pesawat | Misi | Ketetapan | Lembar acuan |
|---|---|---|---|
| Alap | 1.1, 1.3, 1.4, 1.5, 2.1, 2.2, 2.4 | Bentuk asli di game. Keempat pilot memakai loreng abu yang sama; pembedanya hanya warna ujung ekor: Bayu amber `#f58220`, Raka merah `#e0341f`, Gilang kuning `#f2c230`, Togar biru `#3f93c9` | `acuan-alap.png` (Bayu), `acuan-empat-jet.png` |
| Pipit | 1.1, 1.2 | Mengikuti `manga/desain/pipit.png`. Kaca bening bernada ungu, kedua kursi terlihat. Roda hanya saat parkir | `acuan-pipit.png` |
| Walet | 2.3 | Cat bermotif burung walet: punggung biru gelap bergerigi, dagu berwarna, bulu di tepi belakang sayap. Warna aksennya: Bayu amber `#ffb03a`, Raka merah `#e0341f` | `acuan-walet.png` (Bayu) |
| Pesawat angkut | 2.2 | Pita badan dan ujung ekor: pertama merah `#cf4a3a` (Kapten Laras), kedua kuning `#e9a93b`, ketiga biru `#3f93c9` | `acuan-angkut.png` (pertama) |
| Kapal Penjaga | 2.1 sampai 2.4 | Tetap seperti di game | |

Di `acuan-empat-jet.png` urutannya dari kiri: Bayu, Raka, Gilang, Togar. Baris atas dari depan, baris bawah dari belakang.

## Kalimat untuk prompt gambar

- ALAP: `twin-engine light fighter, long pointed nose, amber bubble canopy, square side intakes, two outward-slanted tail fins with coloured tips, one slim white missile under each wing. All four jets wear the same light and dark grey camouflage. The only difference is the colour of the two fin tips: BAYU deep amber orange, RAKA red, GILANG lemon yellow, TOGAR blue.`
- PIPIT: pakai kalimat di `manga/gaya.json`.
- WALET: `slim long-nosed scout jet, one engine, amber canopy, swept wings, two white floats under the belly, no missiles. Swallow-bird paint: dark blue back with a zigzag lower edge, pale belly, coloured chin band, feather scallops along the trailing edge of the wings, striped floats. The accent colour is on outer wings, fin tips, chin and float noses: BAYU amber, RAKA red.`
- ANGKUT: `fat olive-khaki transport plane, high straight tapered wing with four propellers, violet cockpit glass, a row of small lit windows, upswept tail, one coloured band around the body and the same colour on the fin tip.`

Bentuk usulan yang dipakai ada di `src/pesawat/bentuk.ts`, catnya di `src/pesawat/cat.ts`. Alap tetap di `src/jet.ts`. Hanggar di game (`src/story/hanggar.ts`) dan halaman bentuk pesawat memakai model yang sama lewat `src/pesawat/panggung.ts`. Lembar acuan dibuat ulang dengan `npm run pesawat` lalu `node tools/acuan.cjs docs/pesawat`.

Warna ujung ekor Alap (`EKOR`) dan warna Walet (`WALET`) ada di satu tempat, `src/pesawat/bentuk.ts`. Semua misi, label nama, Hanggar, dan lembar acuan mengikutinya.
