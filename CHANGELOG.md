# Changelog

Yang terbaru di atas. Tulis apa yang berubah dan alasannya, bukan daftar berkas.

## Belum dirilis

### Tokoh
- Bentuk Raka dan Bayu yang pertama ditolak karena kaku dan kotak. Desain ulangnya dimulai dari gambar konsep 2D (`docs/gambar/konsep/`), modelnya belum diganti.
- Manusia pertama di game: Raka dan Bayu, dibuat dengan cara yang sama dengan jet supaya satu gaya. Rangkanya dipakai bersama oleh semua tokoh, dan semua angkanya ada di `src/people/cast.ts`.
- Enam ekspresi Raka, enam sikap tubuh Bayu (wajahnya tidak pernah dibuat), tujuh pose dasar, dan gerak patah 12 gambar per detik.
- Potret radio dirender dari model yang sama. Gambar lamanya ada di `docs/gambar/ditolak/`. Tokoh belum muncul di permainan.

### Tantangan ngarai dan tingkat kesulitan
- Tiga tingkat untuk seluruh game (Kadet, Pilot, Ace) dalam satu tabel, dipilih di menu dan diingat. Menggantikan tombol "Bantuan" di layar terbang, supaya pemain memilih sekali saja.
- Empat tantangan: Latihan, Longsor, Dikejar, Lawan Waktu, dengan rekor per tantangan dan tingkat. Rekor lama tidak dibawa karena jalurnya berubah.
- Miring punya tombol sendiri, dan tap Roll kembali menjadi barrel roll seperti di sandbox. Sebelumnya satu tombol punya dua arti.
- Celah wajib miring: lempeng batu dengan sela yang mustahil dilewati rata, menggantikan celah lama yang masih bisa dipaksa.
- Batu runtuh, longsor, dan pengejar bersenapan mesin. Semuanya memberi tanda dulu dan selalu menyisakan jalan aman.
- Teks layar pindah ke satu tempat dan tersedia dalam bahasa Indonesia dan Inggris, termasuk mode bebas. Bahasa diganti di panel Suara. Cara main mode bebas tidak berubah: gambar dan angkanya identik dengan build sebelumnya pada 7 situasi uji.

### Mode ngarai (prototipe rasa)
- Mode baru lewat tombol "Coba mode ngarai" di layar judul, atau `?mode=ngarai`: satu putaran 12 km di ngarai tertutup, untuk menilai apakah terbang di celah sempit seru dan adil dengan satu jempol. Aturan dan angka: `docs/GAMEPLAY.md`.
- Dinding bisa disenggol dan ditabrak. Menanjak otomatis diganti bantuan dinding tiga tingkat, karena yang lama mengangkat jet keluar dari ngarai.
- Tombol Rem, dan Roll yang menahan jet miring supaya muat di celah tersempit.
- Gerbang memakai rangka persegi, bukan cincin, karena cincin hanya milik misil Penjaga.
- Pindah mode tanpa memuat ulang halaman, supaya jalan juga dari berkas HTML lokal di HP.
- Ukuran petak dunia, jarak kabut, dan cahaya pantul sekarang bisa berbeda per mode. Sandbox tidak berubah: gambar dan angkanya identik dengan build sebelumnya pada 7 situasi uji.

### Cerita dan dokumen
- Narator sekarang menyebut bahwa musuh sudah menunggu di Kano (penutup 3.4), dan Cole menghubungkan Jepang, Kano, dan Amazon (penutup 4.2). Sebelumnya kecurigaannya di 4.2 terdengar tanpa alasan. Dialog tidak berubah. Pembuka 6.1 dan 6.3 menyebut "Bayu dan kawan-kawannya", sama dengan rekamannya.
- Tujuh lubang cerita ditutup dengan usulan dari novel: dari mana Direktorat mendapat pesannya, kenapa Bayu tetap menembak Cermin, kenapa Raka tidak menulis pesan, kenapa musuh selalu sudah menunggu, siapa yang menyelimuti dunia, bagaimana Cole bertahan empat abad, dan kenapa Sekar baru membaca kertas Fajar di pantai. Empat dialog baru (`5.1-00`, `6.0-07c`, `6.0-10b`, `6.4-01c`), satu cutscene penyambung baru, dan tidak ada dialog lama yang berubah.
- Pembuka 6.0 versi 2: Bayu sekarang punya alasan menemukan Raka (tiga ketukan di derau radio dan cincin kedua), regunya datang karena ia panggil, dan Marsekal karena mendengar suara anaknya di radio. Kokpit Cermin terlepas utuh sebelum kapalnya hancur. Dialog tidak berubah, dan hanya lima bagian narator yang perlu direkam.
- Teks narator final Fase 5 dan 6 dalam dua bahasa, termasuk pembuka "Cermin" dan kedua akhir cerita (`docs/naskah/vo/`). Dibetulkan menurut periksa silang: 40 temuan. Duel terakhir dengan Cermin, pengakuan Marsekal, dan pertolongan pertama Bayu sekarang diceritakan, supaya ceritanya bisa diikuti tanpa memainkan misinya. Dialog tidak berubah; `6.1-07` sampai `6.1-13`, `6.3-06` sampai `6.3-10`, dan `6.4-10` pindah dari radio ke cutscene.
- 4.6: armada Kolektor berkumpul di balik gunung, disebut di pembuka dan tampak di latar misi.
- Catatan adegan 4.1 disesuaikan dengan Alap Damar versi A: satu inti di tengah, bukan di tempat mesin kanan.
- Usulan teks narator Fase 4 dalam dua bahasa, 12 cutscene dari 4.1 sampai 4.6 (`docs/naskah/vo/`). Dialog tidak berubah. Dibetulkan menurut periksa silang: 24 temuan.
- Penutup 3.3 mendapat bagian baru di awal, "Lembah". Bagian lain tidak berubah.
- Cutscene penyambung Fase 2 ke Fase 3, "Surat Mayor Wulan" (`docs/naskah/vo/3.0-surat.md`), dengan dua dialog baru `3.0-01` dan `3.0-02`. Satu kalimat narator di pembuka 3.1 menyebut surat itu.
- Alap Mk II (3.3): sayap bergerak mengikuti laju, pelat alien yang menahan angin, dan kilatan sebelum Kolektor muncul. Close-up pesawat ditambahkan di 3.1 dan 3.3.
- `STORY.md`: alasan Alap Mk II punya bagian dari bahan alien, sebelum mesin damar di Fase 4.
- Teks narator final Fase 3 dalam dua bahasa, 13 cutscene dari 3.1 sampai 3.6 (`docs/naskah/vo/`). Dialog tidak berubah.
- `LOKALISASI.md`: narator sekarang dua bahasa, dan cara memperdengarkan pilot yang berbahasa asing.
- Teks narator untuk cutscene laguna di tengah misi 2.3 (`docs/naskah/vo/2.3-tengah.md`), termasuk pendaratan Walet di atas air. Dialog tidak berubah.
- Tampilan Kapten Laras di naskah 2.2 disamakan dengan gambar yang disetujui: baju terbang polos dan jepit jedai cokelat, tanpa batik.
- Teks narator final untuk delapan cutscene Fase 2, pembuka dan penutup 2.1 sampai 2.4 (`docs/naskah/vo/`). Dialog tidak berubah.
- Misi 2.4 dicatat sesuai versi game: satu tugas per babak, syarat gagal, dan bintang. Tombol Rem dan angka Kadet terbaru 2.3 ikut dicatat.
- Misi 2.3: tambahan dari versi game dicatat di naskah dan gameplay, yaitu lampu sorot, sulur damar, jembatan batu, tiga pengejar waktu pulang, dan bintang meter Terlihat.
- Misi 1.2: ucapan radio baru Mayor Wulan (`1.2-04b`) tentang terbang rendah dan sasaran bergerak.
- Misi 2.2: dua aturan dari versi game dicatat di naskah dan gameplay, yaitu Bayu bisa terbungkus dan uap kawah membuat musuh kehilangan jejak.
- Naskah narator untuk cutscene di tengah misi 2.1, 10 bagian dengan tempo mendesak (`docs/naskah/vo/2.1-tengah.md`): janji Gilang kepada ibunya, cahaya yang melompat antar lantai, reaksi Raka dan Bayu. Dialog baru `2.1-12b`, `2.1-12c`, `2.1-12d`, `2.1-13b`. `2.1-13` dan `2.1-14` pindah dari radio ke cutscene.
- Radio saat terbang memakai teks dua bahasa dengan bunyi pendek, tanpa rekaman suara. Di 4.4 kalimat Turki aslinya ditampilkan supaya petunjuknya tetap adil.
- Baca ulang keenam naskah (`docs/naskah/BACA-ULANG.md`): dua dialog dibetulkan (`1.5-28`, `6.4-04`), beberapa keterangan adegan disambungkan, dan enam penjelasan ditambahkan: `1.4-01`, `1.5-06`, `6.0-07b`, `6.1-14b`, `6.4-01b`, serta nasib orang yang menjawab "tidak" lewat gambar.
- Desain Raka dan Bayu dipilih. Naskah enam fase disesuaikan: helm Bayu menjadi topi penerbang dan kacamata. Lima baris dialog berubah: `1.1-04`, `2.2-17`, `2.3-16`, `3.1-02`, `6.5-14`.
- Cutscene diganti halaman panel manga bergaya pixel dengan satu narator. Jalur tokoh 3D lewat Blender dihentikan.
- Lagu keroncong di prolog kini benar-benar putus sebelum kata terakhir, sesuai `LOKALISASI.md`.
- Tokoh dibuat 3D di Blender dan ditampilkan game sebagai pixel (`docs/JALUR-TOKOH.md`). Jalurnya sudah diuji dengan boneka: rangka, mimik, dan gerak sampai di Three.js. Prompt desain baru untuk Codex: `docs/codex/PROMPT-DESAIN.md`.
- Naskah skenario Fase 6 (`docs/naskah/fase-6.md`): pembuka, lima misi, dan dua akhir cerita. Naskah semua fase kini lengkap.
- Naskah skenario Fase 5 (`docs/naskah/fase-5.md`): empat misi, langit biru, dan kredit palsu.
- Pembuatan karakter dipindahkan ke Codex setelah dua desain ditolak. Paket brief, acuan, palet, dan prompt di `docs/codex/`, pemeriksa pixel di `tools/cek-pixel.py`.
- Perbandingan cara membuat cutscene, dari kode atau Google Flow (`docs/PRODUKSI-CUTSCENE.md`).
- Arah desain tokoh diganti menjadi rasa Studio Ghibli, karena desain pertama ditolak pemilik game. Panduan bentuk baru di `docs/CHARACTERS.md`.
- Naskah skenario Fase 4 (`docs/naskah/fase-4.md`): enam misi, dari mesin damar sampai gugurnya Mateo.
- Naskah skenario Fase 3 (`docs/naskah/fase-3.md`): enam misi, sampai jatuhnya Lumbung. Tiap pilot bersuara dalam bahasanya sendiri dengan subtitle dua bahasa.
- Naskah skenario Fase 2 (`docs/naskah/fase-2.md`): empat misi, sampai gugurnya Raka.
- Aturan narator: tidak dipakai kecuali cutscene terbukti membingungkan. Peralihan prolog ke 1.1 diperjelas lewat foto dan lagu.
- Naskah Prolog dan Fase 1 diubah dari tabel menjadi skenario, dengan suasana, gerak, mimik, dan posisi tokoh di antara dialog. Isi dialognya tidak berubah.
- Dialog Prolog dan Fase 1 ditulis ulang supaya terdengar seperti orang mengobrol. Batas subtitle dilonggarkan, ucapan panjang dipecah ke beberapa subtitle, dan tiap tokoh punya panduan cara bicara.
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
