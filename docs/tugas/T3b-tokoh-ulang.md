# T3b: desain ulang Raka dan Bayu, rasa Studio Ghibli

**Model:** Opus. **Branch:** `claude/t8-ngarai-tantangan`, setelah menggabungkan `claude/keen-rubin-wjomnj`. **Acuan:** `../CHARACTERS.md` bagian 1 dan 2 (baru), dan gambar lama di `../gambar/` sebagai contoh yang **ditolak**.

## Kenapa diulang
Pemilik game menilai T3 "sangat jelek" dan meminta bentuk karakter seperti Studio Ghibli. Yang salah pada T3:
- Kepala kotak dan tinggi, dahi panjang, rambut seperti helm plastik.
- Mata kecil di wajah lebar. Raka terbaca sebagai pria dewasa, bukan pemuda 22 tahun.
- Badan panjang dan kaku, bahu menggembung seperti baju zirah, tangan besar seperti cakar.
- Dither dan bidang patah di kulit membuat wajah kotor.
- Raka dan figuran nyaris sama.

Jangan menambal model lama. Mulai lagi dari bentuk. Yang boleh dipakai ulang: sistem pose, data tokoh, kamera potret, dan alat lembar tokoh.

## Cara kerja: tiga gerbang
Jangan lanjut ke gerbang berikutnya sebelum yang sekarang benar-benar bagus.

1. **Gambar konsep 2D** (SVG atau kanvas, dirender ke PNG): wajah Raka dari depan dan 3/4, lalu badan penuh Raka dan Bayu. Ini tempat termurah untuk menemukan bentuk yang menarik. Buat minimal tiga variasi wajah Raka, pilih satu, dan tulis alasannya.
2. **Model** mengikuti gambar konsep itu, dibandingkan berdampingan pada sudut yang sama.
3. **Lembar tokoh dan dua adegan** (1.1 dan 1.5), sama seperti T3.

**Saran teknik.** Penampang bertumpuk (`loft`) cocok untuk jet, bukan untuk wajah. Coba bentuk organik dari SDF dengan gabungan halus, lalu dijadikan mesh saat start. Rambut dari beberapa gumpalan besar yang meruncing dan melengkung, bukan satu tempurung. Mata, alis, dan mulut tetap dilukis di shader, tetapi mengikuti lengkung wajah. Teknik lain boleh kalau hasilnya lebih baik.

## Dua versi Bayu
Buat keduanya, karena pemilik game yang akan memilih:
- **A. Helm bulat tua.** Kubah enamel penyok, cat mengelupas, tali dagu kulit, kaca besar yang memantulkan langit. Wajah tertutup penuh.
- **B. Topi penerbang kulit dan kacamata terbang besar.** Mata tertutup pantulan kaca, tetapi hidung, pipi, dan mulut terlihat, sehingga ia bisa tersenyum. Kebesaran, telinga topinya terkulai.

## Pemeriksaan
Nilai setiap putaran dengan melihat gambarnya, bukan membaca kodenya. Tolak sendiri kalau salah satu jawabannya "tidak":
- Kalau gambar ini poster film animasi keluarga, apakah orang ingin menontonnya?
- Apakah Raka tampan, muda, dan sedikit menyebalkan dari satu gambar saja?
- Apakah orang ingin melindungi Bayu?
- Apakah wajahnya bersih pada ukuran asli di layar HP?
- Apakah ekspresi sedih dan tersenyum terbaca tanpa label?
- Apakah Raka langsung bisa dibedakan dari figuran?

Uji juga cutscene pada resolusi internal sekitar 540 baris, bukan cuma 360, dan sertakan perbandingannya. Mungkin wajah butuh lebih banyak pixel daripada pesawat.

Terinspirasi rasa dan cara menyederhanakannya saja. Jangan meniru tokoh Ghibli yang sudah ada.

## Penyerahan
**Jangan kirim gambar ke pemilik game.** Kirim laporan ke sesi orkestrator lebih dulu, dengan commit dan letak gambar di `../gambar/`. Gambar baru ditunjukkan setelah lolos di sana. Gambar T3 yang lama dipindah ke `../gambar/ditolak/`.

Kalau setelah beberapa putaran hasilnya masih tidak memenuhi pemeriksaan, katakan terus terang. Pemilik game sudah menyiapkan jalan lain: meminta model lain membuat desainnya, dengan sesi ini sebagai peninjau.

## Hasil

### Gerbang 1: gambar konsep 2D (putaran kedua, menunggu pemeriksaan)
Gambar di `../gambar/konsep/`, dibuat ulang dengan `node tools/konsep/buat.cjs docs/gambar/konsep`.

| Berkas | Isi |
|---|---|
| `konsep-hujan.png` | Adegan 1.5: Raka dan Bayu B berlutut di hujan, di atas latar yang dirender game (`latar-1.5.png`) |
| `konsep-badan.png` | Raka, figuran, Bayu A, Bayu B, dengan skala yang sama |
| `konsep-ekspresi.png` | Tujuh ekspresi Raka |
| `konsep-bayu.png` | Kepala Bayu A dan B: depan, menoleh, sedih, netral |
| `konsep-wajah.png` | Tiga variasi wajah Raka (A, B, C) dan yang terpilih |
| `konsep-uji.png` | Siluet 60 pixel dan kepala sekitar 90 pixel, diperbesar dua kali |

**Wajah terpilih: B yang dirapikan.** Poni belah pinggir memberi wajah muda dan hangat, satu alis naik dan senyum miring memberi sombongnya. A dibuang karena mirip sanggul. C terlalu liar untuk orang yang "rapi sempurna", tetapi cocok untuk Gilang.

**Yang berubah di putaran kedua.**
- Raka: rahang bulat, mata gelap sederhana dengan satu titik cahaya, hidung satu goresan, garis tepi tipis yang mengikuti warna bidangnya, rambut terbagi menjadi beberapa gumpalan dengan sisi teduh.
- Badan: pinggul dan bahu miring berlawanan, baju menggembung di atas ikat pinggang dan sepatu bot, lengan tergulung, kerah lebar.
- Bayu: sekitar 4,7 kepala, lutut dan ujung kaki masuk, sarung tangan dan sepatu lebih besar.
- Bayu A: kubah lebih rendah, kaca lebar dan pendek, bagian bawah kulit, penyok, dan tambalan.

**Penilaian sendiri.**
- Adegan hujan paling mendekati rasa film. Tokoh bersih di atas latar pixel ternyata menyatu.
- Bayu B jauh lebih menyentuh daripada A. A sudah bukan astronot, tetapi agak mirip robot dan tidak punya ekspresi.
- Raka terlihat sekitar 16-18 tahun, sedikit lebih muda dari 22, akibat rahang yang dibulatkan.
- Yang masih lemah: kaki Raka agak cutbrai, dan badan di adegan hujan masih polos.

**Yang perlu diputuskan sebelum model.** Bayu B memperlihatkan hidung, pipi, dan mulut. Kalau pemilik game memilih B, aturan di `CHARACTERS.md` perlu menjadi "mata Bayu tidak pernah terlihat".
