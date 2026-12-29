# F6: game Fase 6, misi 6.1 sampai 6.5

Cabang `claude/busy-galileo-j4eild`, bercabang dari `claude/magical-fermat-294xt9`. Dikerjakan bersamaan dengan Fase 4 dan Fase 5 di sesi lain. Naskah: `docs/naskah/fase-6.md`.

## Cara menjalankan
- Uji tanpa browser, per misi: `node tools/uji-fase6.mjs 6.1` (kosong = semua). Pilot `diam`, `tinggi`, dan `gas` wajib gagal.
- Main sampai tamat di browser: `node tools/main6.cjs <folder> "6.1:pilot=rapi&cepat=12"`.
- Bidikan: `tools/lihat.sh <folder> <kolom> "nama:misi=6.1&langsung=1&dari=2&detik=12"`. Cutscene: `misi=6.1&cs=6.0-cermin&hal=12`.
- Halaman claude.ai: `npm run halaman:fase6` membuat `dist-fase6/`.

## Susunan kode
| Tempat | Isi |
|---|---|
| `src/langit.ts` | Langit biru sesudah perisai runtuh. Tema `siang` dan `fajar` di `glsl.ts`. Cincin matahari digambar di langit, dan jari-jarinya mengecil tiap misi |
| `src/i18n6.ts` | Semua teks layar Fase 6 |
| `src/story/f6/panggung.ts` | HUD "Diselamatkan", lima komponen, radar, lampu misil manusia, alur menang dan gagal |
| `src/story/f6/rudal.ts`, `angka.ts` | Misil tanpa cincin, dan angka per tingkat kesulitan |
| `src/story/f6/adegan.ts`, `halaman.ts`, `lukis.ts` | Cutscene teks dengan latar yang digambar. Halaman manga otomatis didahulukan begitu ada |
| `src/story/f6/rupa.ts` | **Tempat memasang desain pesawat.** Semua bentuk di sana masih sementara |
| `src/story/m61/` dst. | Tiap misi: aturan tanpa DOM, benda, dan `main.ts` |

## Untuk sesi Fase 5
- Pilihan 5.2 dibaca dari `{ front: 'tembok' | 'airterjun' }`, sama dengan yang ditulis 5.2. Selama belum ada, dianggap Tembok Besar, jadi Togar yang selamat.
- "Musuh jatuh" di 6.0 memakai `tambahJatuh()`. Panggil sekali tiap kapal musuh jatuh.
- Tema langit biru: `theme: 'siang', langit: LANGIT.banda` di `makeRig`.

## Usulan untuk sesi cerita
- **Baris baru yang diperlukan, `6.2-08b`** (Hana, hanya kalau pemain sengaja meleset di 3.4): "Sektor Karam juga masih keemasan. // Dia juga tidak sanggup, Kapten." / "Karam's sectors are still golden, too. // He couldn't do it either, Captain." Naskah menyebut ucapan ini tanpa menuliskannya. Sementara ada di `src/story/f6/usulan.ts`.
- 6.1: pesawat komando berisi 24 orang sebagai puncak, tidak ada di naskah.

## Hasil
### 6.1 KM Teratai: selesai
Alamat uji: `?misi=6.1&langsung=1&dari=0..3`. Gambar: `docs/misi/6.1.webp`.
- Latihan: satu pengejar mesinnya mati, bidik sampai ia menjawab "Boleh", lalu Misil. Tidak bisa gagal.
- Dua gelombang: pengejar menembak (Roll menurut lampu), pembom dipancing dengan mendekatinya, lalu badai matahari mematikan mesin mereka satu demi satu.
- Dasar laut diperlihatkan lewat Kamera Sekar di sudut layar selama percakapannya.
- Puncak: pesawat komando berisi 24 orang kehilangan keempat mesinnya, dan tiga titiknya harus dibungkus sebelum laut.
- Jet yang mesinnya masih hidup selalu menjawab "Tidak", dan misilnya berbelok.

Desain sudah terpasang dari `docs/pesawat/fase-6.md`. Pesawat komando memakai ulang pesawat angkut 2.2.

### 6.2 Harmattan: selesai
Alamat uji: `?misi=6.2&langsung=1&dari=0..3`. Gambar: `docs/misi/6.2.webp`.
- Latihan: satu misil Zainab, Roll saat lampunya hijau. Diulang sampai berhasil.
- Tiga putaran dengan tiga cara menyerang: misil (Roll), senapan (tinggalkan garis merah; di Pilot dan Ace ia membaca belokanmu), dan mengunci (sembunyi di kolom jelaga, yang buyar sesudah dipakai).
- Tanpa radar: arah Zainab dibaca dari kaca spion, namanya di tepi layar, dan lampunya. Di atas jelaga ia mengunci dua kali lebih cepat.
- Misil damar ke Zainab boleh ditembakkan. Ia menjawab "Tidak", dan misilnya berbelok. Bintangnya hilang.
- Akhir: kunci terakhir tidak bisa dihindari, kamera pindah ke jet Zainab, lalu Hana bicara. Pasar yang masih utuh diperlihatkan sebelum penutup.
- Pilihan 3.4 dibaca: sektor yang dulu dibiarkan tetap keemasan di dunia, dan Hana menyebutkannya.

### 6.3 Suara Dunia: selesai
Alamat uji: `?misi=6.3&langsung=1&dari=0..3`. Gambar: `docs/misi/6.3.webp`.
- Latihan: dua sasaran pelan. Misil terbang lurus ke titik bidik; di Kadet dan Pilot sebuah lingkaran menunjukkan titik di depan sasaran, dan menjadi hijau kalau bidikannya pas.
- Yang ditembak hanya rudal tanpa awak, bukan orang (naskah: "ia tidak menembak orang yang masih bisa menjawab tidak"). Tiga lapis: rudal rendah dari lembah, ditambah yang menukik, lalu semuanya, dan satu rudal besar yang harus kena beberapa kali.
- Jet Direktorat menembaki pemain, lalu berhenti satu per satu karena siarannya, dan ikut menjaga menara. Satu mesinnya mati dan harus ditangkap dengan bidikan tangan.
- Sesudah rudal terakhir: adegan tengah dengan Solheim, dan pemain sendiri yang menekan "Siap?" kepada seluruh dunia.

### Dibetulkan sesudah ulasan 6.0 dan 6.1
- 6.1: pertanyaan "Boleh?" selalu selesai dibaca di latihan, ibu Bayu mendapat adegan penuh layar (`6.1-tengah`), jeda sesudah tiap titik pesawat komando, pembom harus dipancing dulu di gelombang pertama Kadet, dan kamera Sekar lebih kecil di layar pendek.
- 6.0: bidikan dekat Raka, cap RAHASIA, sepatu, dan rantai lampu; halaman "Roll" memperlihatkan cincinnya.
- Pilihan 5.2 dibaca dengan nama yang sama seperti ditulis Fase 5 (`front`).

### 6.4 Longhorn: selesai
Alamat uji: `?misi=6.4&langsung=1&dari=0..5`, dengan `&siapa=togar` atau `&siapa=laras`. Gambar: `docs/misi/6.4.webp`.
- Latihan: dua tiang merah; pecahan jatuh di sana di semua ketinggian, jadi terbang tinggi tidak membantu.
- Lima ruas dengan titik ulang masing-masing: hujan pecahan, bangkai dengan jalan yang ditunjukkan Cole, bantuan (Togar membuka lubang di dinding pecahan, atau Laras mengisi bahan bakar dari selangnya), pendakian di udara tipis, dan kait Cole.
- Pemain sendiri yang melontarkan mesinnya. Cole naik, satu titik menyala, dan tiga benang emas menemukannya.
- Bintang waktu memakai hitungan "Fajar". Waktu yang hilang karena mengulang tidak dihitung.

### 6.5 Siap?: selesai
Alamat uji: `?misi=6.5&langsung=1`, `&dari=5` (mulai dari gerbang keenam), `&dari=8` (langsung ke cincin), `&pilot=diam` atau `&pilot=roll`. Gambar: `docs/misi/6.5.webp`. Uji sentuhan: `node tools/akhir65.cjs <folder> pamit ulang judul siap penjaga`.
- Babak A, `src/story/m65/pamit.ts`: enam orang, urutannya bebas, Sekar terakhir. Tombol "Siap?" mengabaikan sentuhan dalam 0,45 detik pertama, dan hilang sesudah satu tekanan.
- Babak B, `pipit.ts`: delapan gerbang 1.1 dengan garis yang sama. Pipit dituntun kalau stik dilepas. Gerbang yang terlewat tidak pernah membuat macet: sesudah 48 detik gerbang berikutnya menyala.
- Babak C: cincinnya mengecil selama kira-kira 14 detik. Pita hijaunya terbuka 2,5 detik, dan suara Ibu terdengar begitu cincinnya masuk ke sana.
- Lembar misinya bisa mulai dari babak 1, 2, atau 3, supaya akhir yang lain mudah dicari.
- Kredit: `kredit.ts`. Tanpa nama orang; hanya sumber musik dan suara dari `public/audio/KREDIT.md`, jumlah yang diselamatkan, dan sektor Kano yang masih emas.
- New Game+: `src/plus.ts`. Kapalnya bentuk kapal Penjaga yang sudah ada sejak 2.1, bukan desain baru.

**Usulan untuk sesi cerita**: Togar atau Laras tidak punya dialog di 6.5. Sementara ini ia membagikan minuman dan mengangguk, dengan narasi pendek yang belum ada di naskah (`pamit.ts`, `id: 'kawan'`).

### Dibetulkan sesudah ulasan 6.2 sampai 6.5
Semua saran dikerjakan, kecuali satu: "Cole memilih sisi aman mulai dari letak pemain" (6.4) dicoba dan hasilnya lebih buruk. Pilot biasa di tingkat Pilot gagal 5,3 kali, sebelumnya 0,5 kali, karena Cole dan pemain saling mengikuti. Hukuman untuk sisi yang menyeberangi tiang juga tidak menolong. Jadi yang diubah petunjuknya.
Bintang 6.3 "Menara tidak tergores" di naskah menjadi "Menara masih di atas 80%". Sesi cerita perlu mencatatnya.
