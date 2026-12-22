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
Selesai di sisi teknis pada 2026-12-22. Yang belum: penilaian rasa oleh pemilik game di HP.

**Yang dibuat.** Semua poin 1-7. Aturan dan angka akhir di `../GAMEPLAY.md`, tabel tingkat di `src/difficulty.ts`, kode di `src/canyon/`.

**Diuji.**
- Build lolos. Sandbox: gambar dan angka identik dengan build lama pada 7 situasi (acak dikunci, bahasa Indonesia).
- Semua tantangan bisa ditamatkan pilot rapi di ketiga tingkat tanpa jatuh. Celah wajib miring: 0% lolos kalau rata, 100% kalau miring rapi.
- Pilot "jempol goyah" menamatkan semua tantangan Kadet tanpa sekali pun jatuh atau kena.
- Sentuhan dua jari di viewport HP dari berkas lokal: Miring, Rem, burner, barrel roll, jatuh, waktu habis, Ulangi, ganti bahasa, kembali ke sandbox.
- Screenshot celah, batu, longsor, garis bidik, tembakan, menu, dan layar hasil sudah dilihat, juga di layar 640 x 320.

**Keputusan kecil.**
- Bawaan pertama kali: Kadet.
- Jatuh tidak menggagalkan tantangan, hanya membuang waktu. Yang bisa gagal cuma Lawan Waktu.
- Ace masih mendapat sedikit tarikan ke tengah celah (0,3). Tanpa itu pilot goyah hanya lolos 5-35%. Bantuan dinding di Ace tetap mati.
- Pengejar selalu di belakang kamera, jadi dibuatkan layar kecil BELAKANG. Kalau pemain jatuh, pengejar terlihat melesat lewat di depan.
- Teks mode bebas ikut dibuat dua bahasa, supaya tombol bahasa tidak berlaku separuh. Tulisan instrumen kokpit tetap.
- Bongkah batu tidak jatuh bebas murni; jatuhnya dibuat lebih rata supaya terlihat turun sebelum jet tiba.

**Belum beres.**
- Fps di HP sungguhan belum diukur. Jumlah segitiga setara sandbox (260-290 ribu).
- Tingkat kesulitan belum memengaruhi sandbox; angkanya belum ada.
- Ace Longsor berat untuk manusia: pilot goyah jatuh 6 kali per putaran. Mungkin memang pantas untuk Ace, perlu dicoba orang.
- Kadet mungkin terlalu mudah bagi yang sudah terbiasa: pilot goyah pun tidak pernah kena.
- Suara batu dan senapan memakai bunyi yang sudah ada dan sintesis, belum rekaman khusus.

**Usulan untuk rancangan misi.**
- Bahaya bisa dicampur per misi lewat `Rules`, misalnya 3.6 = pengejar + longsor. Pengejar belum menahan tembakan saat batu runtuh, jadi untuk campuran itu perlu jeda supaya dua bahaya tidak menuntut arah berlawanan.
- Beri jarak minimal 350 m antar bahaya untuk Kadet dan Pilot. Pasangan batu berjarak 220 m hanya untuk Ace.
- Batu dan longsor butuh jalan lurus sekitar 400 m supaya tandanya terlihat. Jangan tepat setelah tikungan S.
- 4.5 (dikejar pesawat manusia): garis bidik ini sudah sesuai aturan "lampu dan nada", tanpa cincin.
- 5.1: lempeng celah bisa menjadi retakan es dengan mengganti warna. Batas waktunya sebaiknya mengikuti pola "tiap gerbang menambah waktu".
- Lebar celah miring untuk misi: 17 / 15 / 13,5 m. Jangan di bawah 13 m.

**Pertanyaan untuk pemilik game.**
1. Tahan Miring di celah: terasa pas, atau masih terlambat miringnya?
2. Batu, longsor, dan garis merah pengejar: tandanya cukup jelas sebelum bahayanya datang?
3. Tingkat mana yang terasa pas buatmu, dan apakah Kadet terlalu mudah?
