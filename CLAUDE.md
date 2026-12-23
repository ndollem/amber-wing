# Amber Wing: panduan untuk setiap sesi

Game jet arcade 3D (Three.js, TypeScript, Vite) untuk HP Android landscape, sedang dikembangkan dari sandbox menjadi game cerita. Dokumen, komentar, dan commit memakai bahasa Indonesia. Teks game selalu dua bahasa (Indonesia dan Inggris), lihat `docs/LOKALISASI.md`.

## Baca sebelum bekerja
1. `docs/STATUS.md`: posisi sekarang, antrean tugas, keputusan. Selalu baca ini dulu.
2. Berkas tugasmu di `docs/tugas/`, kalau ada.
3. Dokumen yang disebut di berkas tugas.

| Dokumen | Isi |
|---|---|
| `docs/STORY.md` | Plot utama. **Sumber kebenaran cerita** |
| `docs/CHARACTERS.md` | Bentuk, warna, gestur tokoh, dan cara membuatnya |
| `docs/codex/README.md` | Brief gambar karakter untuk Codex |
| `docs/CUTSCENES.md` | Bahasa kamera, aturan cutscene, storyboard |
| `docs/LOKALISASI.md` | Aturan dua bahasa, kata kunci yang terjemahannya dikunci |
| `docs/GAMEPLAY.md` | Aturan main dan angka per mode |
| `docs/naskah/fase-N.md` | Dialog dua bahasa dan lembar misi per fase |
| `CHANGELOG.md` | Apa yang berubah |

## Pembagian peran
- **Sesi orkestrator** (branch `claude/keen-rubin-wjomnj`): cerita, dokumen kreatif, pembagian tugas, penggabungan hasil. Hanya sesi ini yang mengubah `STORY.md`, `CHARACTERS.md`, `CUTSCENES.md`, `LOKALISASI.md`, `naskah/`, dan `STATUS.md`.
- **Sub sesi teknis**: satu tugas, satu branch `claude/<id-tugas>-<nama>`, bercabang dari branch orkestrator. Sonnet untuk tugas kecil dan jelas, Opus untuk yang berat.
- **Codex** (branch `codex/...`): gambar karakter dan halaman manga, dijalankan pemilik game. Sesi orkestrator meninjau dan menggabungkan.
- **Sesi manga** (branch `claude/dazzling-ritchie-0w5tpo`): semua isi folder `manga/` dan `tools/manga.py`. Cutscene berupa halaman manga dengan narator.
- Kalau tugas teknis tampak perlu mengubah cerita, jangan diubah sendiri. Tulis usulannya di laporan.

## Tugas dianggap selesai kalau
1. `npm run build` lolos, dan hasilnya sudah dilihat lewat screenshot (`tools/shot.cjs`) atau dimainkan.
2. `CHANGELOG.md` ditambah, dan `README.md` serta dokumen teknis yang terkait diperbarui.
3. Bagian **Hasil** di berkas tugas diisi: yang dibuat, angka akhir, yang belum beres, usulan.
4. Commit dan push ke branch tugas. Tanpa pull request kecuali diminta.

## Aturan cerita yang mudah terlanggar di kode
- Cincin roll **hanya** untuk misil Penjaga (alien). Misil manusia cukup lampu dan nada.
- Tidak ada teks di game yang menjelaskan cincin sebagai HUD atau alat bantu.
- Langit amber dan pohon merah berlaku di semua lokasi sampai misi 5.4. Langit biru tidak boleh muncul sebelumnya, termasuk di menu dan materi promosi.
- Radio saat terbang: teks dua bahasa dan bunyi pendek, tanpa rekaman suara. Cutscene: satu narator.
- Bayu laki-laki. Matanya selalu tersembunyi di balik kacamata terbang sampai akhir cerita; hidung dan mulutnya terlihat.
- "Siap" selalu diterjemahkan "Ready".
- Tahun 1961 dan 2047 tidak boleh muncul sebelum Fase 6.
- Mode bebas (sandbox) yang ada sekarang harus tetap bisa dimainkan.
