# Pesawat dan benda Fase 6

**SPOILER TERBESAR.** Jangan tampilkan apa pun dari berkas ini di halaman atau materi Fase 1 sampai 5.

**Status, 2026-12-29: MENUNGGU PERSETUJUAN pemilik game.** Dibuat atas permintaan pemilik game untuk mempercepat game, tanpa menunggu penilaian satu per satu. Sumber cerita: `docs/naskah/fase-6.md` (cabang orkestrator). Halaman: `npm run fase6`, `dist-fase6/fase6.html`. Lembar acuan: `FASE=6 node tools/fase4.cjs <folder> [id]`. Cara memasang sama dengan `fase-5.md`.

| Misi | Benda | Ekspor | Ketetapan |
|---|---|---|---|
| 6.0 | Bangkai Cermin | `CERMIN_PATAH` (`fase6/hanggar.ts`) | Sayap kanan patah, kulit kusam. `uKubah` 0..1 membuka seperti kelopak. Di sini, dan hanya di sini, syal merahnya bagian dari model |
| 6.0 | Hanggar bawah | `HANGGAR_BAWAH` | Satu lampu berantai sakelar, `uTerang` 0 atau 1 (mati, nyala, tiga kali) |
| 6.1 | Amber Wing dipreteli | `AMBER_WING`, `LEPAS` (`fase5/amberwing.ts`) | Dilepas berurutan: `uRadar`, `uKunci`, `uPerisai`, `uMesin`, `uJantung` |
| 6.1 | Kapal selam Sekar | `SELAM` (`laut.ts`) | 7 m, kuning. `uLampu`, `uLengan`, `uPutar` |
| 6.1, 6.5 | KM Teratai | `TERATAI` | 62 m. `uLumut` 0 di dasar laut, 1 di pantai |
| 6.1 ke atas | Benih | `BENIH` | `uAkar` 0..1, akar emas sampai 74 m |
| 6.1, 6.3 | Pengejar Direktorat | `PENGEJAR`, `BOM_LAUT` | Sesudah diselamatkan memakai `JET_BEKU` (Fase 4) |
| 6.2 | Reruntuhan Kano | `RERUNTUHAN[0..3]` (`kano.ts`) | Petak 34 x 34 m, disebar dan diputar |
| 6.2 | Pasar yang utuh | `PASAR`, `POHON_MANGGA` | 74 x 56 m, semuanya emas. Cahaya di dada kedua anak berdenyut pelan: denyut orang di dalam damar |
| 6.3 | Menara siaran | `MENARA_SIARAN` (`alpen.ts`) | 128 m. `uSiaran`, `uRusak` |
| 6.3 | Markas, rumah lembah | `MARKAS`, `RUMAH_ALPEN` | `uJendela` 0 atau 1, berkedip tiga kali di akhir |
| 6.4 | Jet Cole | `COLE_ORBIT`, `KAIT` (`orbit.ts`) | Jet Cole yang sama, dua pendorong, kait di sayap kanan |
| 6.4 | Pecahan armada | `PECAHAN[0..3]` | `uBara` 0..1 sisi bawah membara |
| 6.4, 6.5 | Payung | `PAYUNG` | Jari-jari 1000, puncak 520. `uTumbuh`, `uJumlah` 0..5, `uKain` |
| 6.4 | Landasan es | `LANDASAN_ES` | 26 x 320 m |
| 6.3 | Dron | `DRON` (`alpen.ts`) | Penyerang tanpa awak |
| 6.4 | Bangkai kapal | `LAMBUNG_PECAH` (`orbit.ts`) | Dinding bercelah |
| 6.5 | Semua tokoh | `orang.ts` | Bentuk sederhana untuk adegan 3D. `uBungkus` 0..1 damar dari kaki ke kepala, `uRemang` 1 untuk malam |
| 6.5 | Lampu teras | `LAMPU_TERAS` (`akhir.ts`) | Gundukan dengan syal utuh, kursi, lampu. `uNyala` |
| 6.5 | Pohon yang memeluk Pipit | `POHON_PIPIT` | 46 m, hijau |
| 6.5 | Perahu di dunia lain | `PERAHU_ASING` | Akhir "Penjaga" |

Lembar acuannya `acuan-<nama>.png` di folder ini. Kelancaran di HP asli belum diuji.

### Kalimat prompt gambar
- BANGKAI CERMIN: `the wreck of a slender mirror-skinned teal alien craft under a single hanging lamp in a dark ship hangar, right wing snapped with ragged edges, dull cracked chrome, honey canopy opening like petals, half of a faded red scarf around the pilot's neck, sea water dripping.`
- KAPAL SELAM SEKAR: `small homemade yellow submarine from an old tank, big round bolted front window, mismatched patches, two old car headlights, orange ballast tanks, garden-pipe periscope, tiny robot arm, a hand-painted little amber lamp on its side.`
- KM TERATAI: `rusted 1960s passenger ferry resting on the dark sea floor, name TERATAI still readable on the bow, old red funnel, every window glowing amber, coral on the hull.`
- KANO HANGUS: `burned city, ragged black walls, old arched gate still standing, ash-grey ground, colourless near-white sky.` Pasar: `a small untouched market under a layer of gold: stalls with cloth frozen mid-flutter, walled courtyard, mango tree with golden fruit, two children curled up under it with a soft light in their chests.`
- MENARA SIARAN: `slim white 128-metre broadcasting tower on an alpine ridge, round glass studio, three pale rings, red light at the tip, beside a cold symmetrical crystal-glass headquarters with a huge pale emblem.`
- PAYUNG: `golden threads rising from the curved earth and meeting at one bright point, like the ribs of an umbrella, aurora below.`
- POHON PIPIT: `giant lush green jungle tree with branches grown around a small old mossy trainer plane, soft light blue sky.`

## Dibetulkan 2026-12-29 malam
Nama, ukuran, titik pusat, dan angka uniform tidak berubah, jadi cukup ambil berkasnya. Yang perlu diperhatikan sesi game:
- `RERUNTUHAN` 9 sampai 14 ribu segitiga per petak. Untuk disebar pakai `RERUNTUHAN_JAUH` (sekitar 4 ribu).
- `MARKAS` 8.408 segitiga. Logonya di tengah kedua bilah, sekitar 53 m dari dasar.
- `PECAHAN` 4 sampai 6 ribu segitiga. `uBara` sekarang hanya membakar sisi bawah dan tepi robekan.
- `POHON_PIPIT`: Pipitnya di (13, 17,4, -6), menghadap keluar. Bidikan terbaik dari yaw 1,45.
- `PAYUNG` punya simpul berkelopak di puncak (y 526), `BENIH` berkelopak lima. Susunan contohnya di `src/pesawat/suasana.ts`.
