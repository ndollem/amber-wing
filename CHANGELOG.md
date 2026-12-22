# Changelog

Yang terbaru di atas. Tulis apa yang berubah dan alasannya, bukan daftar berkas.

## Belum dirilis

### Mode ngarai (prototipe rasa)
- Mode baru lewat tombol "Coba mode ngarai" di layar judul, atau `?mode=ngarai`: satu putaran 12 km di ngarai tertutup, untuk menilai apakah terbang di celah sempit seru dan adil dengan satu jempol. Aturan dan angka: `docs/GAMEPLAY.md`.
- Dinding bisa disenggol dan ditabrak. Menanjak otomatis diganti bantuan dinding tiga tingkat, karena yang lama mengangkat jet keluar dari ngarai.
- Tombol Rem, dan Roll yang menahan jet miring supaya muat di celah tersempit.
- Gerbang memakai rangka persegi, bukan cincin, karena cincin hanya milik misil Penjaga.
- Pindah mode tanpa memuat ulang halaman, supaya jalan juga dari berkas HTML lokal di HP.
- Ukuran petak dunia, jarak kabut, dan cahaya pantul sekarang bisa berbeda per mode. Sandbox tidak berubah: gambar dan angkanya identik dengan build sebelumnya pada 7 situasi uji.

### Cerita dan dokumen
- Bayu bersuara seperti tokoh lain, laki-laki. Aturan lama yang menyembunyikan suara dan gendernya dihapus karena tidak dibutuhkan cerita.
- Misi 5.1 memakai retakan es terbuka, bukan gua, karena medan game tidak bisa beratap.
- Naskah dua bahasa dan lembar misi Prolog dan Fase 1 (`docs/naskah/fase-1.md`).
- Aturan dua bahasa (`docs/LOKALISASI.md`): suara Indonesia, subtitle Indonesia dan Inggris, petunjuk ejaan lama ditanam di 1.1 supaya pemain asing punya peluang yang sama.
- Cara kerja orkestrator dan sub sesi (`CLAUDE.md`), papan status dan catatan keputusan (`docs/STATUS.md`).
- Desain tokoh (`docs/CHARACTERS.md`): satu rangka tubuh bersama, siluet dan warna khas tiap tokoh, potret radio dirender dari model yang sama supaya konsisten.
- Bahasa kamera dan aturan cutscene (`docs/CUTSCENES.md`), dengan storyboard prolog dan seluruh Fase 1.
- Plan cerita (`docs/STORY.md`): prolog, 6 fase, 30 misi, twist, dan tahap build.

## Sebelum mode cerita
- Sandbox: dunia kepulauan, jet, misil udara dan darat, tiga musuh, roll dan flare, kokpit, radar, suara dan musik.
