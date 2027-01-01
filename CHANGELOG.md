# Changelog

Yang terbaru di atas. Tulis apa yang berubah dan alasannya, bukan daftar berkas.

## Belum dirilis

### Cutscene manga
- Sebelas bagian narasi baru dari novel, dalam bahasa Indonesia dan Inggris, supaya tujuh celah cerita tertutup: butir damar (1.3, 6.0), goresan di garam (4.3, 6.0), kertas Fajar yang basah (4.5), umpan (5.1), sandi (6.0), malam jaga (6.4), dan cutscene penyambung "Persimpangan" antara 6.3 dan 6.4. Rekaman lama tidak berubah, hanya bergeser waktunya.
- Pembuka 6.0 disambung supaya tidak terasa kebetulan: Bayu dituntun ketukan di radio dan cincin ke kokpit Cermin, regunya datang karena dipanggil, dan Marsekal mendengar lewat radio yang masih menyala. Bagian 1a, 1b, 1c, 5a, dan 14b direkam dalam dua bahasa, sisanya memakai rekaman lama. Rekaman yang diganti disimpan di `lama/`. Kokpit kini terbuka sesudah bagian 1c.
- Narator Fase 5, Fase 6, dan kedua akhir dalam bahasa Indonesia dan Inggris, 140 rekaman per bahasa. Penutup 5.2 punya dua pembuka (1a dan 1b), dan bagian yang dipotong pilihan pemain di 6.0 dan 6.5 bisa diputar sendiri-sendiri. Dengan ini narator semua fase lengkap. Pembuka 6.1 dan 6.3 bagian 1 direkam ulang: "mereka" menjadi "Bayu dan kawan-kawannya", supaya jelas siapa yang dimaksud.
- Penutup 3.4 bagian 1 dan 4.2 bagian 2 direkam ulang dengan kalimat baru: nama Kano disebut di 3.4, dan 4.2 menjelaskan bahwa musuh sudah menunggu di Jepang, Kano, dan Amazon.
- Penutup 5.4 bagian 4 versi Inggris direkam ulang: anak yang mengintip langit biru adalah anak perempuan, jadi "his" menjadi "her".
- Nama "Leyla" versi Inggris di 4.4 dibetulkan.
- Narator Fase 4 (4.1 sampai 4.6, 12 cutscene) dalam bahasa Indonesia dan Inggris, dengan cara yang sama seperti Fase 3: emosi diarahkan per bagian, waktu tiap baris lengkap di kedua bahasa, dan titik bunyi alat penerjemah dicatat.
- Narator Fase 3 (3.1 sampai 3.6, 13 cutscene) dalam bahasa Indonesia dan Inggris. Kalimat mesin yang ngawur di tenda 3.1 direkam terpisah dengan suara datar. Bunyi alat penerjemah menjadi efek tersendiri, dengan titik mulainya dicatat, supaya bisa diatur saat animasi. Ditambah penyambung 3.0 "Surat Mayor Wulan", dan bagian 4 pembuka 3.1 direkam ulang dengan kalimat barunya. Penutup 3.3 mendapat satu bagian baru di awal: lembah nenek Hana yang menyala, supaya kesedihannya terbaca tanpa memainkan misinya.
- Narator bahasa Inggris untuk 21 cutscene, Prolog sampai 2.4, dengan suara, emosi, dan jeda yang sama seperti versi Indonesia. Teksnya sama dengan subtitle Inggris, nama dan istilah Indonesia diperiksa pelafalannya, dan waktu tiap baris dicatat supaya gambar bisa mengikuti audionya.
- Suara narator bisa dibuat lewat Gemini API per paragraf, supaya bagian yang kurang cocok diulang sendiri tanpa membuat ulang yang lain. Uji kedua tiga paragraf Prolog memakai model Flash-Lite, gaya pendek yang sama di semua paragraf supaya suaranya tidak berubah, dan dua versi suara. Suara rancangan "Narator Tenang" dipilih karena dalam dan berwibawa. Prolog lengkap: tujuh paragraf, 125 detik. Misi 1.1 sampai 1.5 menyusul dengan suara yang sama: 47 bagian, sekitar 16 menit, menunggu didengar. Cutscene tengah 2.1 (balkon lantai dua belas) juga sudah bersuara: 10 bagian, 73 detik. Versi sebelumnya (222 detik) ditolak karena terlalu lama dan lambat, jadi narasinya dipendekkan dan temponya mendesak. Pembuka dan penutup misi 2.1 sampai 2.4 bersuara: delapan adegan, 12,6 menit, dengan emosi yang diarahkan per bagian, menunggu didengar. Cutscene laguna di tengah 2.3 menyusul: tujuh bagian, berbisik dan menegang lalu pecah di akhir. Biaya tiap rekaman dicatat.
- Cutscene berganti bentuk: halaman manga bergaya pixel dengan satu narator, digerakkan kamera lewat kode. Rencana, prompt gambar per halaman, dan lembar rekaman VO ada di `manga/`. Prolog dan 1.1 siap sebagai percobaan, belum ada gambar maupun pemutarnya.
- `tools/manga.py` membangun prompt dan lembar VO dari satu sumber per adegan, dan menolak kalau dialog naskah berubah.
- Desain Raka dan Bayu dipilih. Bayu memakai topi penerbang kulit dan kacamata bundar, bukan helm, jadi hidung dan mulutnya terlihat. Semua prompt halaman disesuaikan. Umur ibunya 28, mengikuti naskah 6.1.
- Panel manga tidak lagi kotak-kotak: tiap halaman punya tata letak sendiri dengan panel miring, bundar, atau penuh sampai tepi, dan tokoh boleh keluar dari garis. Pandangan Penjaga sengaja tetap rata dan tertutup.
- Enam lembar tokoh pendukung dan Pipit masuk. Prompt manga sekarang hemat: satu gambar sekali buat, diulang hanya untuk kesalahan besar, gambar yang sudah ada tidak dibuat ulang.
- Prolog dan 1.1 dipetakan ulang: satu klip narator satu panel, supaya tidak ada gambar yang tampil berulang. Panelnya dipadatkan menjadi sekitar 9 per gambar, jadi cukup 7 gambar untuk 58 panel, dan sekitar 133 gambar untuk seluruh game.
- Prompt gambar dan teks narator lengkap untuk seluruh Fase 1, dikelompokkan per misi: satu perintah untuk Codex dan satu berkas teks TTS per cutscene, dengan tag jeda dan napas.
- Suara narator dibuat lewat Antigravity dalam potongan pendek per misi, lalu disambung `tools/vo.py` menjadi satu mp3 per cutscene beserta daftar waktunya.
- `manga/daftar-cutscene.json` menghubungkan gambar, suara, waktu, dan subtitle ke nama cutscene di game, dibuat oleh `tools/daftar.py`.
- Lima lembar manga misi 1.1 lengkap. Tas Bayu yang tergambar dua kali di lembar 3 dibersihkan tanpa membuat ulang gambarnya.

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
