# Cutscene: bahasa kamera dan storyboard

Spoiler penuh. Cutscene berupa halaman panel manga bergaya pixel yang kameranya digerakkan game. Tidak ada video.

## 1. Tingkatan

| Tingkat | Durasi | Dipakai |
|---|---|---|
| Radio | Sambil terbang | Semua misi |
| Pendek | 10–20 detik | Pembuka dan penutup **setiap** misi |
| Besar | 45–90 detik | Momen puncak: Prolog, 1.5, 2.1, 2.4, 3.4, 4.3, 4.6, 5.4 dan kredit, pembuka Fase 6, 6.2, 6.5 |

Aturan: bisa dilewati dengan tahan layar, adegan pendek mulai kurang dari satu detik setelah misi, dialog maksimal dua baris dengan subtitle dua bahasa (`LOKALISASI.md`), dan **setiap penutup meninggalkan satu pertanyaan**.

### Bentuk cutscene: halaman manga dengan narator
**Keputusan pemilik game, 2026-12-23.** Animasi tokoh diganti halaman panel manga berwarna bergaya pixel.
- Kamera berpindah dari panel ke panel lewat kode: zoom, reveal, geser, goyang. Tanpa mp4.
- **Satu narator** bercerita dan mengucapkan dialog semua tokoh. Suaranya direkam pemilik game dari teks yang disiapkan.
- Gambar halaman dibuat Codex. Rencana, prompt, dan teks narator dikerjakan di sesi manga (branch `claude/dazzling-ritchie-0w5tpo`, folder `manga/`).

Aturan kamera dan storyboard di bawah tetap berlaku, sekarang sebagai komposisi panel dan gerak kamera di atasnya. "Potong" berarti pindah panel.

Cutscene biasanya membuka dan menutup misi. Kejadian besar di tengah misi juga boleh memakai panel manga, lalu permainan berlanjut. Yang pertama: 2.1, balkon lantai dua belas (`naskah/vo/2.1-tengah.md`). Saat mengulang dari titik ulang sesudahnya, cutscene ini tidak diputar lagi.

Pergantian fase boleh punya cutscene penyambung sendiri. Yang pertama: 3.0, "Surat Mayor Wulan" (`naskah/vo/3.0-surat.md`), sekitar 80 detik, sebelum pembuka 3.1.

Narator tidak mengubah dialog naskah, tidak menerangkan yang sudah terlihat, dan **tidak pernah berbohong atau membocorkan twist**. Kalau tokoh salah paham, narator hanya mengatakan apa yang terlihat atau apa kata mereka.

## 2. Tiga aturan kamera

Teknik kamera selalu punya arti. Kalau tidak bisa dijelaskan artinya, pakai kamera biasa.

**A. Tinggi kamera = harga diri.** Garis visual seluruh cerita Bayu:

| Bagian | Kamera ke Bayu | Artinya |
|---|---|---|
| Fase 1 | Dari atas, ia kecil. Pembully dari bawah (low angle) | Tertindas |
| Akhir 1.5 | Sejajar mata, untuk pertama kali | Dihormati |
| Fase 3 | Sejajar, tetapi sering terdorong ke tepi bingkai | Belum diterima |
| Fase 5 | Low angle penuh, ia menjulang | Pahlawan |
| Pembuka Fase 6 | Tepat dari atas kepala | Runtuh |
| 6.5 | Sejajar mata, diam | Damai |

**B. Kamera ikut menyimpan petunjuk.**
- *Pengamat amber*: sejak Fase 1, sesekali ada gambar Bayu dari kejauhan, sangat tenang, bernuansa amber. Terasa seperti pengintai jahat. Sebenarnya itu pandangan Penjaga yang menjaga utusannya.
- *Raka dan Cermin memakai komposisi yang sama*: low angle, di kiri bingkai, matahari di belakang bahu kanan. Diulang persis di 4.3.
- *Manusia = kamera goyang, Penjaga = kamera tenang*, bahkan saat menyerang. Setelah twist, pemain sadar mana yang sebenarnya kekerasan.
- Setiap adegan orang terbungkus damar mendapat satu detik lebih lama dari yang wajar.

**Perasaan Bayu dibaca dari tubuh.** Matanya tidak terlihat, jadi adegan emosinya harus memperlihatkan mulut, tangan, dan condong badannya.

**C. Satu gambar khas per misi.** Satu gambar yang layak dijadikan wallpaper dan melekat di ingatan.

## 3. Kosakata gaya

Meminjam teknik, bukan meniru adegan film tertentu.

| Teknik | Terinspirasi | Dipakai untuk |
|---|---|---|
| Low angle ekstrem dari lantai, langit-langit ikut terlihat | Orson Welles | Kuasa: pembully, Direktorat |
| Kamera rendah dan diam, jeda gambar benda kosong | Yasujiro Ozu | Rumah, kehilangan, kalimat ibu |
| Cuaca sebagai emosi, kerumunan bergerak, potongan maju bertahap | Akira Kurosawa | Badai 1.5, gugurnya Raka |
| Simetri satu titik, dorongan maju sangat pelan | Stanley Kubrick | Direktorat, bagian dalam Jantung |
| Mata sangat dekat, lalu bentangan sangat luas | Sergio Leone | Duel Cermin di Uyuni, Bayu lawan Zainab |
| Manusia titik kecil di gurun atau langit raksasa | David Lean, Denis Villeneuve | Kano, kapal Penjaga |
| Wajah menatap ke atas sebelum kita melihat apa yang ditatap | Steven Spielberg | Langit terbuka, langit biru |
| Latar menjauh saat tokoh diam (dolly zoom) | Alfred Hitchcock | Sadar akan kebenaran. **Hanya dua kali**: 3.2 dan pembuka Fase 6 |
| Satu pengambilan panjang tanpa potongan | Alfonso Cuarón | Kota jatuh 2.1 |
| Gambar patah dan berbayang, bingkai dalam bingkai | Wong Kar-wai | Kesepian, istirahat di hanggar, kenangan Mateo |
| Kamera terikat di badan pesawat | Christopher Nolan | Lepas landas, gugurnya Raka |
| Air, api, dan waktu yang lambat | Andrei Tarkovsky | Dasar laut 6.1 |
| Jeda hening, angin, awan | Hayao Miyazaki | Setelah pertempuran, 6.5 |

Tiap fase punya gaya dominan supaya tidak jadi tempelan: **1** Welles dan Ozu, **2** Kurosawa dan Cuarón, **3** Lean dan Leone, **4** Hitchcock dan Wong Kar-wai, **5** Kubrick dan Spielberg, **6** Tarkovsky dan Miyazaki. Ozu kembali tepat di adegan terakhir.

## 4. Yang harus bisa dilakukan pemutar cutscene
Membuka panel satu per satu mengikuti suara narator, menggerakkan kamera di atas panel, subtitle dua bahasa, musik dan jeda hening, dan tombol lewati. Panel berikutnya tidak pernah terlihat lebih dulu. Rinciannya di `manga/README.md` pada branch sesi manga.

## 5. Storyboard: Prolog dan Fase 1

Adegan dan dialog lengkap ada di `naskah/fase-1.md`. Bagian ini cuma ringkasan kameranya. Kalau berbeda, naskah yang berlaku.

**Bentuk naskah untuk semua fase:** skenario. Tiap adegan dibuka dengan tempat, cahaya, cuaca, dan suara. Di antara dialog ditulis gerak, mimik, dan posisi tokoh, dan posisi itu harus menyambung dari adegan sebelumnya. Dialog saat terbang menyebut apa yang terlihat di layar.

### Prolog: Laut Banda (besar, bisa dimainkan sedikit)
1. **Hitam.** Radio keroncong, ombak. Tidak ada teks lokasi atau tahun.
2. **Setinggi lantai geladak**, diam. Air masuk pelan ke bingkai. Sebuah sepatu anak hanyut. *(Ozu)*
3. Dari belakang bahu ibu: ia memeluk anaknya. Wajah keduanya tertutup selendang.
4. Kapal miring, tetapi **kamera ikut miring**, sehingga lautlah yang tampak berdiri tegak.
5. Sudut pandang anak, di dalam air. Pemain bisa menoleh. Cahaya amber naik dari bawah.
6. Sebuah cincin mengecil, tenang. IBU: *"Diam saja, Nak."* Radio masih terdengar, makin jauh.
7. Potong ke hitam sebelum cincinnya tertutup. **Judul: AMBER WING.**

### 1.1 Sayap Pinjaman
- **Buka.** Low angle dari aspal: sepatu bot para senior berjajar seperti pilar, dan Bayu terlihat kecil di sela-selanya. Raka di kiri bingkai, matahari di bahu kanannya. RAKA: *"Yang itu pesawatmu, Karam. Hati-hati, sudah tua. Seperti kapalmu."*
- **Khas:** kacamata Bayu memantulkan sederet jet baru, dan di ujungnya satu Pipit berkarat.
- **Tutup.** Bayu finis, tetapi tak seorang pun menonton, kecuali Sekar dari kolong pesawat. SEKAR: *"Mesin itu harusnya mati di tikungan ketiga."* Lalu gambar dari jauh, sangat tenang, bernuansa amber. **Siapa yang melihat?**

### 1.2 Nilai Amber
- **Buka.** Hanggar malam. Tangan yang tak dikenal mencabut dua misil. Hanya bayangan di dinding yang terlihat.
- **Khas:** papan nilai raksasa menyala hijau sebaris penuh, dengan satu lampu amber. Bayu berdiri tepat di bawahnya, kamera dari atas.
- **Tutup.** Di loker, foto kecil Bayu dirampas dan dibalik. KADET: *"'Baju, enam tahun.' Kamu dibuang bareng label pakaian?"* Tawa. Raka tidak ikut tertawa. **Kenapa ia diam?**

### 1.3 Tiga Lawan Satu
- **Buka.** Mata sangat dekat dalam tiga visor bergantian, lalu laut senja yang sangat luas dengan empat titik kecil. *(Leone)*
- **Khas:** Bayu terbalik di puncak roll, laut menjadi langit.
- **Tutup.** Ruang periksa, simetris, dingin. DOKTER: *"Di berkasmu tertulis kamu pernah melihat cincin cahaya."* BAYU: *"Waktu kecil. Di laut."* Di balik kaca, seorang marsekal mencatat. **Kenapa marsekal peduli pada kadet gagal?**

### 1.4 Malam Tanpa Lampu
- **Buka.** Kamera terikat di hidung pesawat. Lampu instrumen mati satu per satu sampai gelap total, tersisa kilat mercusuar.
- **Khas:** jet hitam kecil di atas laut hitam, dan cahaya amber raksasa menyala jauh di bawah air, mengikuti jalurnya.
- **Tutup.** Pagi. Sekar membuka catatan terbang: kosong. SEKAR: *"Bukan rusak, Yu. Dihapus."* **Oleh siapa?**

### 1.5 Ujian Akhir (besar)
1. Upacara persiapan. Ayah Raka merapikan kerah anaknya, terlalu kencang. MARSEKAL: *"Jangan bikin malu."* Low angle ke sang ayah: untuk pertama kalinya **Raka yang tampak kecil**.
2. *Misi berjalan.* Badai. Radio Raka terputus-putus. Pilihan dibuat pemain dengan menerbangkan jetnya keluar jalur ujian.
3. Mendarat dalam hujan. Dua siluet, kilat, hujan miring. Raka jatuh berlutut. Kamera turun **sampai sejajar mata keduanya**. *(Kurosawa)*
4. Hening. Ozu: topi penerbang di bangku kosong, tetes air, papan nilai dengan lampu amber.
5. Lapangan upacara, simetris. Raka di mimbar. RAKA: *"Pesawat Karam kami rusak. Tertukar dengan punyaku. Karam tahu. Dan tetap datang."* Ia melepas pita lulusan terbaik.
6. Satu orang meneriakkan "Karam!", lalu sepuluh, lalu seluruh lapangan. Kamera naik di belakang Bayu, **sejajar, pertama kalinya**.
7. Raka tersenyum, lalu senyumnya hilang. Ia menatap ke atas. Satu per satu semua orang menatap ke atas. Kita hanya melihat wajah mereka. *(Spielberg)*
8. Bayangan raksasa merayap menutupi lapangan. **Potong ke hitam. AKHIR FASE 1.**

> Di gambar 7 dan 8 langitnya sengaja tidak diperlihatkan. Itu hadiah untuk pembuka Fase 2.

## 6. Berikutnya
Storyboard Fase 2 sampai 6 ditulis setelah Fase 1 dimainkan, kecuali tiga adegan yang harus dikunci lebih awal karena petunjuknya ditanam sejak awal: 4.3 (Uyuni), 5.4 beserta kredit, dan 6.5.
