# T8: tantangan dan tingkat kesulitan ngarai

**Model:** Opus. **Branch:** `claude/t8-ngarai-tantangan`, dari `claude/keen-rubin-wjomnj`. Lanjutan T1; baca `T1-ngarai.md` dan `../GAMEPLAY.md`.

## Tujuan
Pemilik game sudah mencoba T1 dan menilainya OK. Yang ia minta: tingkat kesulitan berbeda, celah sempit yang **hanya** bisa dilewati dengan terbang miring, batu runtuh atau longsor, dikejar dan ditembak dari belakang, dan batas waktu. Semuanya nanti dipakai di misi cerita dan dipilih lewat menu utama.

## Yang dibuat

### 1. Terbang miring sebagai kendali sendiri
Sekarang tap Roll menahan miring sekitar 1,2 detik, sehingga satu tombol punya dua arti. Pisahkan:
- **Tombol Miring (tahan)**: jet miring 90 derajat selama ditahan, kembali rata saat dilepas. Arah miring mengikuti jempol, atau arah belokan jalur kalau jempol di tengah.
- Saat miring, bentang mendatar menjadi tipis, belokan mendatar melemah, dan jet perlahan turun. Jadi miring itu keputusan sesaat, bukan cara terbang terus-menerus.
- **Tap Roll** kembali menjadi barrel roll untuk menghindar, sama dengan sandbox. **Tahan Roll** tetap afterburner.
- Tombol tetap terjangkau jempol kanan di HP landscape. Sediakan juga tombol keyboard.

### 2. Celah wajib miring
Celah yang secara ukuran tidak bisa dilewati dengan posisi rata, sekalipun dengan bantuan kuat, tetapi longgar kalau miring. Terlihat dari jauh, dan ada satu celah latihan yang ramah sebelum yang sulit. Tiap jalur cukup punya satu sampai tiga.

### 3. Batu runtuh dan longsor
- **Batu runtuh**: debu dan kerikil dulu sebagai tanda, lalu bongkahan jatuh melintasi jalur. Selalu ada sisi yang aman.
- **Longsor**: dinding runtuh bertahap dari satu sisi dan menyempitkan jalan, memaksa pindah sisi atau naik.
- Tanda peringatan harus terbaca minimal 1 detik sebelum bahaya pada kecepatan jelajah. Mati karena batu yang tak terlihat = gagal rancangan.
- Pemicunya letak di jalur, bukan acak murni, supaya bisa dipelajari dan diuji.

### 4. Dikejar dari belakang
Satu jet pengejar menembak senapan mesin. Garis bidik atau peluru jejak lebih dulu menunjukkan sisi yang akan ditembak, lalu tembakan datang. Dihindari dengan pindah sisi atau barrel roll. **Tanpa cincin roll**, karena cincin hanya milik misil Penjaga. Pengejar tidak menembus dinding dan tidak menutupi pandangan.

### 5. Batas waktu
Hitung mundur yang bertambah di tiap gerbang. Waktu habis = gagal, dengan tombol ulang langsung.

### 6. Tingkat kesulitan
Tiga tingkat, dirancang untuk **seluruh game**, dipilih di menu dan disimpan: **Kadet / Pilot / Ace** (Inggris: Cadet / Pilot / Ace). Satu tabel angka di satu berkas yang bisa dipakai mode lain nanti.

| | Kadet | Pilot | Ace |
|---|---|---|---|
| Bantuan dinding | kuat | sedang | mati |
| Celah miring | longgar, jet dibantu ke tengah | pas | sempit, beruntun |
| Batu dan longsor | jarang, tanda panjang | sedang | rapat, tanda pendek |
| Pengejar | jarang menembak | sedang | agresif |
| Batas waktu | longgar | sedang | ketat |

Pemula harus bisa menamatkan Kadet. Angka awal di atas boleh disesuaikan dari hasil uji.

### 7. Menu tantangan
Layar pilih sederhana dari layar judul: tingkat kesulitan, lalu tantangan **Latihan** (tanpa bahaya), **Longsor**, **Dikejar**, **Lawan Waktu**. Rekor disimpan per tantangan dan tingkat. Teksnya dua bahasa (`../LOKALISASI.md`), semua dari satu tempat. Menu utama cerita bukan bagian tugas ini.

## Pengujian
- Build lolos. Sandbox tidak berubah.
- Pilot uji: tiap tantangan bisa ditamatkan di ketiga tingkat. Celah wajib miring 0% lolos kalau rata, dan mendekati 100% kalau miring oleh pilot rapi.
- Kadet bisa ditamatkan oleh pilot uji "jempol goyah".
- Screenshot terbang miring di celah, batu runtuh, longsor, pengejar menembak, dan menu, benar-benar dilihat.

## Penyerahan
Selain syarat di `CLAUDE.md`: perbarui `../GAMEPLAY.md`, dan kirim HTML yang bisa dibuka di HP kepada pemilik game di sesi itu, dengan paling banyak 3 pertanyaan singkat.

## Hasil
_(diisi sub sesi)_
