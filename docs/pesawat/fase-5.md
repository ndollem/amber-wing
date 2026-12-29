# Pesawat dan benda Fase 5

**Status, 2026-12-29: MENUNGGU PERSETUJUAN pemilik game.** Dibuat atas permintaan pemilik game untuk mempercepat game, tanpa menunggu penilaian satu per satu. Boleh dipasang sesi Fase 5; kalau pemilik game memberi catatan, bentuknya disesuaikan di sini. Sumber cerita: `docs/naskah/fase-5.md` (cabang orkestrator).

Halaman: `npm run fase5` lalu buka `dist-fase5/fase5.html`. Lembar acuan: `FASE=5 node tools/fase4.cjs <folder> [id]`, hasilnya di folder ini.

## Dibetulkan 2026-12-29 malam
Nama, ukuran, titik pusat, dan angka uniform tidak berubah, jadi cukup ambil berkasnya. Yang perlu diperhatikan sesi game:
- `src/pesawat/kayu.ts` baru: `dahan()` untuk akar dan batang, `KULIT_KAYU` untuk catnya.
- `HEWAN`: 12 ribu segitiga. Cukup satu di layar.
- `TEMBOK` 2.664 segitiga per ruas. Mulai jarak 250 m pakai `TEMBOK_JAUH` (468). `MENARA_TEMBOK` 7.676.
- Kelopak inti tua dipakai bersama lewat `kelopak()` di `antartika.ts`.

## Cara memasang
- Sama dengan Fase 3 dan 4: `rakit(uniforms, RANCANGAN)` untuk benda, `makeJet(scene, uniforms, RANCANGAN)` untuk pesawat pemain. 1 satuan = 1 meter, hidung ke -Z, benda tanah berdiri di y = 0.
- Angka yang bergerak ada di `root.userData.gerak`, misalnya `(root.userData.gerak as Record<string, { value: number }>).uCakar.value = 1`.
- Banyak benda yang sama: pakai geometri dari `bentukDari(r).g` sekali saja, lalu gambar berulang (instancing).
- Warna langit biru dilarang sampai Jantung hancur di 5.4. Es dan bayangan boleh biru gelap, langitnya tidak.

## 5.1 Di Bawah Es (`src/pesawat/fase5/antartika.ts`)

| Benda | Ekspor | Ketetapan | Acuan |
|---|---|---|---|
| Camar kutub | `CAMAR_KUTUB` | Rangka Camar yang sama. Bidang jingga besar, ski lebar, dua lampu sorot, cakar empat jari. `uCakar` 0 terbuka, 1 menggenggam; `uInti` 1 = inti tua terbawa; `uTua` = terang inti. `uTegak`, `uPutar`, `uKabur` dan `gerakCamar` sama dengan Camar. Titik genggam: `CAKAR` | `acuan-camar-kutub.png` |
| Inti tua | `INTI_TUA` | Telur amber 3 m, redup, dalam kulit yang membatu. `uTua` 0 tidur, 1 menyala | `acuan-inti-tua.png` |
| Hutan di dalam es | `HUTAN_ES[0..2]` | Panel 45 x 30 m, muka depannya -Z, ditempel berderet di dinding retakan. Hutannya hijau | `acuan-hutan-es.png` |
| Pakis dan capung lepas | `PAKIS` | Untuk dasar retakan. Bahan daun (`Ban`) tanpa garis tepi | tampilan kedua di `acuan-hewan.png` |
| Hewan kecil | `HEWAN` | 2 m kalau dibesarkan 1x; di game cukup skala 0,35. `uMata` 0 tidur, 1 terbuka. Buka dan tutup pelan, sekali saja | `acuan-hewan.png` |
| Bongkah es | `BONGKAH_ES` | 20 m, untuk dinding yang patah saat keluar | tampilan kedua di `acuan-pos-es.png` |
| Pos Direktorat | `POS_ES` | Tenda, peti, pagar, dan papan berlogo, di bibir retakan | `acuan-pos-es.png` |

Celah wajib miring, dinding, dan ngarainya memakai mode ngarai yang sudah ada dengan warna es (`ES()` di berkas yang sama).

Segitiga termasuk garis tepi: Camar kutub 13,7 ribu, inti tua 1,5, satu panel hutan 5,3, hewan 4,2, pos 3,1.

### Kalimat prompt gambar
- CAMAR KUTUB: `the same white flying boat with four tilting propeller engines and seagull nose, now with large orange panels, dark navy hull, wide orange skis folded under the hull, two searchlights at the wing roots, a four-fingered mechanical claw under the belly.`
- INTI TUA: `ancient egg-shaped amber core with dim honeycomb, wrapped in cracked stone-like grey-green petals, short broken roots underneath.`
- HUTAN DI DALAM ES: `inside a wall of dark blue ice, a window of clear amber holding a green prehistoric forest: tree ferns as tall as houses, thick trunks, giant dragonflies frozen mid-wingbeat.`
- HEWAN KECIL: `small round furry brown animal curled up asleep among roots, round ears, white muzzle, thick striped tail wrapped around it, no real-world species.`
- POS DIREKTORAT: `row of clean white arched tents with one dark band, orange crates, fence with small dark signs showing only the pale Directorate emblem.`

## 5.2 Dua Front (`src/pesawat/fase5/front.ts`)

| Benda | Ekspor | Ketetapan | Acuan |
|---|---|---|---|
| Ruas tembok | `TEMBOK` | 24 m (`RUAS_TEMBOK`), lebar 7,6 m, jalan di atasnya 8,2 m di atas titik nol. `uTanjak` = beda tinggi ujung +Z dan -Z dalam meter, jadi ruasnya bisa menaiki punggung gunung. Kakinya turun 14 m supaya tidak menggantung | `acuan-tembok.png` |
| Menara jaga | `MENARA_TEMBOK` | Dua lantai, atap bersalju, tiang merah, tungku sinyal menyala di sudut, tiga penjaga | tampilan kedua di `acuan-tembok.png` |
| Air Terjun Victoria | `TERJUN` | Ruas 90 m, tinggi 108 m, disambung ke samping. Airnya jatuh ke arah -Z. Kabut bertitik di kakinya | `acuan-terjun.png` |
| Pelangi | `PELANGI` | Busur jari-jari 60 m, dua sisi | tampilan kedua di `acuan-terjun.png` |
| Pesawat Kapten Laras | `ANGKUT_LARAS` | **Pakai ulang** pesawat angkut 2.2 dengan aksen jingga | `acuan-laras.png` |
| Laras bermisil (5.3) | `ANGKUT_MISIL` | Sama, dengan empat misil 11 m di bawah sayap | tampilan kedua di `acuan-laras.png` |

Jet Togar memakai ulang Alap dengan warna ekor `EKOR.togar`. Kapal musuh memakai yang sudah ada. Pesawat atau tembok yang terbungkus damar: `cat(u, USULAN.angkut, warna, wrap)` sudah punya angka bungkus 0..1.

## 5.3 Pintu Langit (`amberwing.ts`, `langit.ts`)

| Benda | Ekspor | Ketetapan | Acuan |
|---|---|---|---|
| **Amber Wing** | `AMBER_WING`, `AMBER_WING_PARKIR` | Jet tokoh utama sampai 6.4. 22,6 x 18 m, putih dan ungu, urat amber mengalir ke ujung sayap. Lencana lampu, dan tiga lukisan Sekar di bawahnya. Api dan mesinnya memakai angka damar yang sama dengan Fase 4 (`gerakDamar`), tetapi `uLiar` selalu 0: mesin ini sudah jinak | `acuan-amber-wing.png`, `nyala-amber-wing.png` |
| Lima teknologi damar | `KOMPONEN`, `LEPAS` | `uRadar` pangkal hidung, `uKunci` pangkal sayap, `uPerisai` belakang kanopi, `uMesin` ekor, `uJantung` punggung. 1 = terpasang, 0 = dilepas, tinggal dudukan gelap. Dipakai Fase 6; di Fase 5 semuanya 1 | lembar Fase 6 |
| Pelampung dan roda | | `uPelampung` 0..1 menggembung (6.1), `uRoda` 0 atau 1 | |
| Perisai | `PERISAI` | Selaput emas garis tengah 900 m. `uBuka` 0 utuh, 1 tersibak dengan lubang 240 m. `uRobek` 0..1 = terurai menjadi benang (akhir 5.4) | `acuan-perisai.png` |
| Lengkung bumi | `BUMI` | Kubah jari-jari 2000, puncaknya di titik nol. `uBiru` **harus 0** sampai Jantung hancur | |
| Matahari | `MATAHARI` | Bola jari-jari 100, letakkan jauh dan besarkan. `uMarah` 0..1. Tidak ada cincin sebelum adegan kredit | |

Armada gabungan memakai ulang jet yang ada: `SKUADRON`, `JET_KEDUA`, Alap, Walet.

## 5.4 Jantung (`kapalutama.ts`)

| Benda | Ekspor | Ketetapan | Acuan |
|---|---|---|---|
| Kapal utama dari luar | `KAPAL_UTAMA` | 3 km, mulut lorong di -Z, garis tengah 156 m | `acuan-kapal-utama.png` |
| Lorong | `LORONG_RUAS`, `LORONG` | Ruas 60 m, jari-jari 80 m, disambung ke -Z. Dinding hanya terlihat dari dalam. Empat balkon per ruas, letak lantainya di `LORONG.balkon`. Sel dinding sengaja tidak memperlihatkan isinya | |
| Penjaga | `PENJAGA`, `PENJAGA_JAUH`, `mohon(f, waktu, k)` | Sosok kaca laguna dengan tangan terangkat, telapak terbuka. `PENJAGA_JAUH` untuk digambar berulang; `mohon` untuk sosok bergerak di dekat kamera. Kakinya di y = 0, menghadap -Z. **Tidak pernah menyerang** | `acuan-penjaga.png` |
| Jantung | `JANTUNG` | Jari-jari 26 m. `uBuka` 0 terlindung, 1 kelopak membuka; `uRetak` 0..1 | `acuan-jantung.png` |
| Ruang Jantung | `RUANG` | Bola jari-jari 420 m, dilihat dari dalam | |

Cermin memakai `CERMIN` dari Fase 4.

Segitiga termasuk garis tepi, dalam ribuan: Amber Wing 14,1; ruas tembok 1; menara 2,1; air terjun 5,5; perisai 6,7; kapal utama 6,9; ruas lorong 3,6; Penjaga 7 (yang jauh kira-kira separuhnya); Jantung 4,2; ruangannya 19. Kelancaran di HP asli belum diuji.

### Kalimat prompt gambar
- AMBER WING: `sleek white and violet hybrid jet, long needle nose with a glowing amber honeycomb ring in teal bands at its base, honey canopy, long crescent wings with violet leading edges and glowing amber veins flowing to the tips, three overlapping teal scales behind the canopy, an oval amber core held by teal ribs on the spine, one large teal-petaled amber engine in the tail between two slanted white fins with violet tips, small round lamp emblem and three tiny painted icons under it (backwards cap, knitted cap, eagle wings).`
- TEMBOK BESAR: `Great Wall of China snaking along snowy mountain ridges, snow on every battlement, watchtowers with red-pillared roofs and signal fires burning from tower to tower, amber sky.`
- AIR TERJUN VICTORIA: `mile-wide waterfall plunging into a chasm, mist rising as high as clouds, golden-edged rainbows, islets with red trees on the lip, round four-propeller transport plane flying inside a rainbow.`
- PERISAI: `edge of space, a paper-thin golden honeycomb membrane curving around the whole earth, parting like a curtain with glowing white-gold edges, stars in daytime, amber sky below.`
- LORONG: `perfectly symmetrical colossal tunnel as tall as a mountain, no corners, walls made of millions of tiny glowing amber cells, teal ribs, tall faceless glass figures standing on thin balconies with raised open palms.`
- JANTUNG: `small amber sun hanging in a sky-sized spherical chamber, held in a cage of nine curved teal petals, glowing cell walls.`
