# Status

Diperbarui oleh sesi orkestrator. Terakhir: 2026-12-23.

## Posisi sekarang
Naskah keenam fase lengkap dan disetujui. Mode ngarai (T1) disetujui, tantangan dan tingkat kesulitannya (T8) sudah disetujui. Belum ada kode mode cerita.

## Tugas

| ID | Tugas | Model | Branch | Status |
|---|---|---|---|---|
| C1 | Plot utama | orkestrator | utama | Disetujui |
| C2 | Desain tokoh dan bahasa kamera | orkestrator | utama | Disetujui |
| C3 | Naskah dua bahasa dan lembar misi Prolog dan Fase 1 | orkestrator | utama | Disetujui |
| C4 | Naskah skenario Fase 2 | orkestrator | utama | Disetujui |
| C5 | Naskah skenario Fase 3 | orkestrator | utama | Disetujui |
| C6 | Naskah skenario Fase 4 | orkestrator | utama | Disetujui |
| C7 | Naskah skenario Fase 5 | orkestrator | utama | Disetujui |
| C8 | Naskah skenario Fase 6 dan dua akhir | orkestrator | utama | Disetujui |
| C9 | Baca ulang seluruh naskah: kesinambungan dan petunjuk | orkestrator | utama | Selesai, enam usulan diterapkan (`naskah/BACA-ULANG.md`). **Naskah lengkap dan disetujui** |
| T1 | Prototipe terbang di ngarai | Opus | `claude/t1-ngarai` | Selesai |
| T8 | Tantangan dan tingkat kesulitan ngarai | Opus | `claude/t8-ngarai-tantangan` | Selesai |
| T2 | Tema warna, cahaya, dan medan per misi | Opus | | Siap dimulai |
| T3 | Rangka tokoh dan lembar tokoh: Raka, Bayu | Opus | dikerjakan sesi T8 | Desain **ditolak**. Sistem posenya dipakai ulang |
| T3b | Desain ulang Raka dan Bayu | Opus | dikerjakan sesi T8 | **Ditolak dan dihentikan** |
| X1 | Gaya karakter pixel, tahap 1 | Codex | `codex/karakter` | **Ditolak** |
| X2 | Desain Raka dan Bayu, delapan gambar | Codex | `codex/desain` | **Terpilih: Raka 1 (`raka-1.png`) dan Bayu 3 (`bayu-b-1.png`)**. Disalin ke `gambar/desain/`. Berikutnya lembar acuan |
| M1 | Cutscene manga: rencana, prompt halaman, teks narator | Sesi manga, dibuka pemilik game | `claude/dazzling-ritchie-0w5tpo` | Berjalan. Pembuka dan penutup 2.1 sampai 2.4 diterima pemilik game, sedang dipasang sesi game |
| G1 | Game per misi, di luar cutscene | Sesi terpisah, dibuka pemilik game | `claude/magical-fermat-294xt9` | Berjalan. Misi 1.1, 1.2, 1.5, dan 2.2 sampai 2.4 diterima pemilik game. Sedang memasang cutscene Fase 2 |
| B1 | Raka di Blender | | | **Dihentikan** |
| T4 | Pemutar halaman manga: kamera, panel, subtitle, suara | Bagian dari M1 | | Setelah gambar uji disetujui |
| T9 | Desain tokoh Fase 1 lain dan Pipit | Codex, prompt dari M1 | | Setelah X2 dipilih |
| T5 | Sistem misi, dialog radio dua bahasa, simpan progres | Opus | | Siap dimulai |
| T6 | Menu, briefing, layar hasil | Sonnet | | Menunggu T5 |
| T7 | Daftar aset dan audio Fase 1 | Sonnet | | Siap dimulai |

## Keputusan

| Tanggal | Keputusan |
|---|---|
| 2026-12-22 | Plot `STORY.md` disetujui, dengan usul bawaannya: twist gelap dipertahankan tanpa gambar eksplisit, negara asli dengan lembaga fiktif, nama tetap Bayu, 30 misi |
| 2026-12-22 | Cutscene ada di setiap misi, dirender langsung dengan style yang ada, dengan angle kamera ala sutradara |
| 2026-12-22 | Dokumen rinci ditulis per fase, sebelum fase itu di-build |
| 2026-12-22 | Sesi ini hanya cerita dan orkestrasi. Teknis lewat sub sesi: Sonnet untuk kecil, Opus untuk berat |
| 2026-12-22 | Sasaran pemain internasional: suara bahasa Indonesia, subtitle dan antarmuka Indonesia dan Inggris |
| 2026-12-22 | Bayu bersuara seperti tokoh lain, laki-laki. Tidak ada penyembunyian gender |
| 2026-12-22 | Mode ngarai dinilai OK oleh pemilik game. Ditambah tingkat kesulitan, celah wajib miring, longsor, pengejar, dan batas waktu |
| 2026-12-22 | Miring punya tombol sendiri. Tap Roll selalu berarti menghindar, di semua mode |
| 2026-12-22 | Tingkat kesulitan berlaku untuk seluruh game dan dipilih di menu: Kadet, Pilot, Ace |
| 2026-12-22 | Misi 5.1 memakai retakan es terbuka, bukan gua |
| 2026-12-22 | Naskah Fase 1 disetujui. Dialog harus natural dan humanis, tidak terpotong-potong. Gaya bicara tiap tokoh di `CHARACTERS.md` |
| 2026-12-22 | Gaya dialog Fase 1 OK. Naskah harus berbentuk skenario: suasana, mimik, dan posisi tokoh menyatu dengan dialog |
| 2026-12-22 | Tantangan ngarai (T8) OK. Bentuk skenario OK untuk semua fase |
| 2026-12-22 | Narator hanya kalau diperlukan. Cutscene harus menjelaskan sendiri (`CUTSCENES.md`) |
| 2026-12-22 | Mulai Fase 3 tiap pilot bersuara dalam bahasanya sendiri, dengan subtitle Indonesia dan Inggris |
| 2026-12-22 | Naskah Fase 2 dan 3 disetujui |
| 2026-12-22 | Bentuk tokoh harus berasa Studio Ghibli. Kalau T3b masih kurang, desain diminta ke model Codex, dan sesi ini meninjau |
| 2026-12-22 | Naskah Fase 4 dan 5 disetujui |
| 2026-12-22 | Konsep T3b ditolak. Gaya pixel game wajib, rasa Ghibli hanya untuk karakter dan juga dalam pixel. Gaya dan karakter dibuat lewat Codex, dinilai pemilik game |
| 2026-12-22 | Hasil Codex tahap 1 ditolak. Tokoh dibuat 3D di Blender dan digerakkan di Three.js, berpatokan pada gambar desain dari Codex. Raka dulu |
| 2026-12-23 | Cutscene diganti halaman panel manga bergaya pixel. Kamera lewat kode, tanpa mp4. Satu narator, direkam pemilik game. Jalur Blender berhenti |
| 2026-12-23 | Desain terpilih: Raka 1 dan Bayu 3. Bayu memakai topi penerbang kulit dan kacamata, mulutnya terlihat, matanya tidak. Naskah disesuaikan, dan lima dialog yang berubah disetujui |
| 2026-12-23 | Naskah Fase 6 dan kedua akhir ceritanya disetujui |
| 2026-12-23 | Radio saat terbang: teks dua bahasa dengan bunyi pendek, tanpa rekaman suara. Menggantikan keputusan "tiap pilot bersuara dalam bahasanya sendiri" untuk hal yang terdengar |
| 2026-12-23 | Misi 2.1: kejadian Gilang di tengah misi menjadi panel manga dengan narator, bukan adegan 3D |
| 2026-12-24 | Naskah cutscene tengah 2.1 final, versi pendek 10 bagian dengan tempo mendesak (`naskah/vo/2.1-tengah.md`). Gilang menepati janji kepada ibunya. Versi 12 bagian dinilai terlalu lama dan lambat |
| 2026-12-24 | Misi 2.2 disetujui, termasuk dua tambahan sesi game: Bayu bisa terbungkus, dan uap kawah membuat musuh kehilangan jejak |
| 2026-12-24 | Misi 1.1 dan 1.5 serta Prolog di game disetujui |
| 2026-12-24 | Ucapan baru Mayor Wulan di 1.2 (`1.2-04b`) disetujui, teks radio saja |
| 2026-12-24 | Misi 2.3 disetujui seperti di game: rintangan di jalur, tiga pengejar waktu pulang, bintang meter Terlihat. Adegan laguna tetap 3D |
| 2026-12-24 | Cutscene bergerak 1.1 disetujui dan terpasang di game |
| 2026-12-25 | Misi 2.4 disetujui seperti di game: satu tugas per babak, dan adegan akhir Raka tetap 3D |
| 2026-12-25 | Fase 1 dan 2 diselesaikan dulu, dari cutscene sampai game, sebelum Fase 3 |
| 2026-12-26 | Kedelapan cutscene Fase 2 (pembuka dan penutup 2.1 sampai 2.4) diterima, teks naratornya final |
| 2026-12-27 | Adegan laguna 2.3 juga dibuat sebagai cutscene. Menggantikan catatan "tetap 3D" tanggal 2026-12-24 |
| 2026-12-27 | Narasi cutscene laguna 2.3 disetujui. Pendaratan Walet di atas air diperlihatkan dengan mekanisme yang masuk akal. Tampilan sosok kaca dan rumah panggung diperbaiki di cutscene dan di game |
| 2026-12-27 | Pelampung Walet menyatu dengan badan tanpa kaki dan menggembung otomatis. Desain sosok kaca disetujui. Di laguna, 3D hanya pendaratan dan desa dari jauh; bagian dekatnya di cutscene. Arah gambar tetap pixel art |
| 2026-12-27 | Fase 1 dan 2 diterima di game, termasuk narator bahasa Inggris. Fase 3 dimulai, game dan cutscene dikerjakan paralel |
| 2026-12-27 | Teks narator Fase 3 final (`naskah/vo/3.1.md` sampai `3.6.md`) |
| 2026-12-27 | Alap Mk II memakai beberapa potong kulit bangkai dari 3.2 sebagai percobaan pertama, dan bagian itu harus terlihat asing. Inti amber yang hidup baru ada di Alap Damar 4.1 (`STORY.md` bagian 6) |
| 2026-12-27 | Desain Zainab dan Cole disetujui. Walet tinggi, Walet serbu, Alap Mk II, dan Meridian dibuat lebih canggih. Jet Hana bermesin ganda, Meridian berpeluncur ganda, dan kepala truk obat lebih rinci |
| 2026-12-28 | Alap Mk II: moncong tetap, sayap naik turun mengikuti laju, pelat menyala toska dan menahan angin, satu kilatan sebelum Kolektor muncul. Pelat dilepas sesudah 3.3 |
| 2026-12-28 | Close-up pesawat tanpa narasi dan bisa dilewati: 3.1 (empat jet, 3 detik masing-masing) dan awal 3.3 (Alap Mk II, 8 detik) |
| 2026-12-28 | Cutscene penyambung "Surat Mayor Wulan" (3.0) dan kalimat baru Kapten Zainab di pembuka 3.1 disetujui |
| 2026-12-28 | Penutup 3.3 dibuka dengan adegan lembah yang menyala, supaya cutscene-nya dipahami tanpa memainkan misinya |
| 2026-12-29 | Narasi dan desain pesawat Fase 4 mulai dikerjakan, sebelum cutscene 3.5 dan 3.6 selesai |
| 2026-12-29 | Alap Damar versi A: satu mesin damar besar di tengah menggantikan kedua mesin lama |
| 2026-12-29 | 4.6: armada Kolektor terlihat berkumpul di balik gunung, di pembuka dan di latar misi, tanpa menyerang. Ini alasan Fajar dijatuhkan di sana |
| 2026-12-29 | Desain dan audio Fase 4 final, dan teks naratornya final (`naskah/vo/4.1.md` sampai `4.6.md`) |
| 2026-12-29 | Pemilik game meminta game, narasi, dan rekaman semua fase dikerjakan paralel tanpa menunggu konfirmasinya. Pemeriksaan dilakukan sesi lain. Yang ditanyakan hanya hal krusial |
| 2026-12-29 | Teks narator Fase 5 dan 6 final sesudah periksa silang 40 temuan (`naskah/vo/FINAL-5-6.md`). Siap direkam |
| 2026-12-29 | Orang di dalam kapal utama masih tidur sesudah Jantung hancur (temuan 21) |
| 2026-12-29 | `6.1-07` sampai `6.1-13`, `6.3-06` sampai `6.3-10`, dan `6.4-10` pindah dari radio ke cutscene. Babak B dan C di 6.5 tidak bisa dilewati (`naskah/fase-6.md`) |
| 2026-12-31 | Pembuka 6.0 versi 2: kokpit Cermin terlepas utuh, tiga ketukan di radio dan cincin kedua menuntun Bayu, regunya dipanggil lewat radio, dan Marsekal mendengar suara anaknya dari radio itu. Lima bagian direkam, sisanya tetap (`naskah/vo/6.0.md`) |
| 2027-01-01 | Tujuh perbaikan cerita dari novel masuk ke game: butir damar, goresan di garam, kebohongan soal umpan, sandi Marsekal, waktu Cole, persimpangan, dan kertas Fajar yang basah. Daftar rekaman dan gambarnya di `naskah/vo/TAMBAHAN-PLOT.md` |

## Tantangan ngarai di misi cerita
| Misi | Tantangan |
|---|---|
| 1.5 | Batu gunung api berjatuhan |
| 2.3 | Terbang di bawah batas radar |
| 3.1 | Celah wajib miring pertama, longsor salju |
| 3.6 | Dikejar dan ditembak dari belakang, tebing runtuh |
| 4.5 | Dikejar pesawat manusia |
| 5.1 | Dinding es runtuh, batas waktu |

## Catatan untuk tugas berikutnya (dari T3)
- T2: tinggi matahari harus bisa diatur per adegan, supaya matahari bisa berada di belakang bahu Raka dan Cermin.
- T4: tiap adegan punya angka terang tokoh, karena wajah yang membelakangi matahari terlalu gelap. Pose berjalan, berlari, bersandar, dan menunjuk belum ada.

## Batasan rancangan dari T1 dan T8
- Celah untuk misi awal (3.1): lebar 80 m ke atas. Di bawah 60 m hanya untuk klimaks.
- Satu celah miring wajib per misi (bisa lebih di tingkat Ace), dan ruas ngarai sekitar 100 detik.
- Jarak antar bahaya minimal 350 m, dan batu atau longsor butuh jalan lurus sekitar 400 m (T8).
- Celah wajib miring selebar 17 / 15 / 13,5 m untuk Kadet / Pilot / Ace.
- 3.6: pengejar harus menahan tembakan saat batu runtuh. Belum dibuat.
- 2.3: batas ketinggian terbang dipakai sebagai batas radar musuh.

## Pertanyaan terbuka
- 4.3: desain Kapal Cermin melarang warna merah, sedangkan naskah final memperlihatkan kain merah kusam di leher pilotnya. Usul: ikuti naskah, terlihat hanya dari dekat di akhir 4.3.
- 4.1 menyatakan mesin damar hanya stabil untuk Bayu, tetapi 4.2 memakai Walet Damar. Usul: hanya jet Bayu yang bermesin damar, kawan-kawannya memakai Walet biasa. Berlaku juga untuk desain pesawat.
- Apakah pelepasan pelat Alap Mk II perlu terlihat pemain. Usul: cukup di halaman koleksi pesawat, tempat pelatnya digambar kosong dengan catatan "Dilepas Direktorat sesudah misi 3.3".
- Desain Walet dengan pelampung yang menggembung otomatis, untuk game dan cutscene laguna 2.3.
- Dua prompt desain karakter beredar (`codex/PROMPT-KARAKTER-MANGA.md`).
- Pemeriksaan penutur asli, hanya untuk ucapan asing yang ditampilkan (4.4 dan 6.3).
- Cara mendapatkan pengisi suara dan lagu keroncong asli.
- Fps mode ngarai di HP sungguhan.
