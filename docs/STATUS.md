# Status

Diperbarui oleh sesi orkestrator. Terakhir: 2026-12-22.

## Posisi sekarang
Pra-produksi. Plot disetujui. Prototipe ngarai (T1) sudah digabung dan menunggu dicoba di HP. Belum ada kode mode cerita.

## Tugas

| ID | Tugas | Model | Branch | Status |
|---|---|---|---|---|
| C1 | Plot utama | orkestrator | utama | Disetujui |
| C2 | Desain tokoh dan bahasa kamera | orkestrator | utama | Disetujui |
| C3 | Naskah dua bahasa dan lembar misi Prolog dan Fase 1 | orkestrator | utama | Menunggu review |
| C4 | Naskah dan storyboard Fase 2 | orkestrator | utama | Berikutnya |
| T1 | Prototipe terbang di ngarai | Opus | `claude/t1-ngarai` | Teknis selesai, digabung. Rasa belum dinilai |
| T2 | Tema warna, cahaya, dan medan per misi | Opus | | Siap dimulai |
| T3 | Rangka tokoh dan lembar tokoh: Raka, Bayu | Opus | | Siap dimulai |
| T4 | Pemutar cutscene dari data | Opus | | Menunggu T3 |
| T5 | Sistem misi, dialog radio dua bahasa, simpan progres | Opus | | Menunggu C3 |
| T6 | Menu, briefing, layar hasil | Sonnet | | Menunggu T5 |
| T7 | Daftar aset dan audio Fase 1 | Sonnet | | Menunggu C3 |

## Keputusan

| Tanggal | Keputusan |
|---|---|
| 2026-12-22 | Plot `STORY.md` disetujui, dengan usul bawaannya: twist gelap dipertahankan tanpa gambar eksplisit, negara asli dengan lembaga fiktif, nama tetap Bayu, 30 misi |
| 2026-12-22 | Cutscene ada di setiap misi, dirender langsung dengan style yang ada, dengan angle kamera ala sutradara |
| 2026-12-22 | Dokumen rinci ditulis per fase, sebelum fase itu di-build |
| 2026-12-22 | Sesi ini hanya cerita dan orkestrasi. Teknis lewat sub sesi: Sonnet untuk kecil, Opus untuk berat |
| 2026-12-22 | Sasaran pemain internasional: suara bahasa Indonesia, subtitle dan antarmuka Indonesia dan Inggris |
| 2026-12-22 | Usulan orkestrator, menunggu konfirmasi: Bayu tidak bersuara sampai kata terakhir game |

## Batasan rancangan dari T1
- Celah untuk misi awal (3.1): lebar 80 m ke atas. Di bawah 60 m hanya untuk klimaks.
- Satu celah roll per misi, dan ruas ngarai sekitar 100 detik.
- 2.3: batas ketinggian terbang dipakai sebagai batas radar musuh.

## Pertanyaan terbuka
- Bahasa skuadron internasional mulai Fase 3 (`LOKALISASI.md`).
- Cara mendapatkan pengisi suara dan lagu keroncong asli.
- Rasa mode ngarai: dinilai pemilik game di HP (3 pertanyaan di `tugas/T1-ngarai.md`), termasuk fps.
- 5.1: medan belum bisa beratap. Usul: retakan es terbuka, bukan gua. Diputuskan sebelum naskah Fase 5.
- 3.6: tap Roll di ngarai = terbang miring, di mode biasa = menghindari misil. Diputuskan sebelum naskah Fase 3.
