# Pesawat dan benda Fase 5

**Status, 2026-12-29.** Dibuat atas permintaan pemilik game untuk mempercepat game, tanpa menunggu penilaian satu per satu. Boleh dipasang sesi Fase 5; kalau pemilik game memberi catatan, bentuknya disesuaikan di sini. Sumber cerita: `docs/naskah/fase-5.md` (cabang orkestrator).

Halaman: `npm run fase5` lalu buka `dist-fase5/fase5.html`. Lembar acuan: `FASE=5 node tools/fase4.cjs <folder> [id]`, hasilnya di folder ini.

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
