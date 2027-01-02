# Gameplay

Aturan main dan angka akhir per mode. Angka di sini adalah salinan; sumbernya kode.

## Tingkat kesulitan (seluruh game)
Kadet / Pilot / Ace (Inggris: Cadet / Pilot / Ace). Semua angka yang berbeda per tingkat ada di satu tabel, `src/difficulty.ts`; mode lain tinggal menambah kolom. Pilihan diingat di perangkat, bawaannya Kadet. Sandbox belum memakainya.

| | Kadet | Pilot | Ace |
|---|---|---|---|
| Bantuan dinding: belok otomatis / geser samping (m/detik) / jarak dari dasar (m) | 0,32 / 9 / 24 | 0,20 / 5 / 16 | mati |
| Celah wajib miring: lebar (m) | 17 | 15 | 13,5 |
| Tarikan ke tengah celah | penuh | setengah | sepertiga |
| Jumlah celah | 2 | 3 | 4 (dua di antaranya beruntun) |
| Batu runtuh: tempat x bongkah | 3 x 6 | 5 x 9 | 8 x 12 |
| Longsor: tempat, sisa jalan (m) | 2, 62 | 3, 54 | 4, 48 |
| Tanda sebelum batu lepas atau dinding runtuh (detik) | 2,1 | 1,5 | 1,05 |
| Petunjuk sisi aman di layar | ya | ya | tidak, baca debunya |
| Pengejar: jeda tembakan / lama garis bidik (detik) | 6 / 1,7 | 4 / 1,3 | 2,4 / 1,0 |
| Batas waktu: modal (detik), tambahan per gerbang (x waktu jelajah) | 14, x1,25 | 10, x1,08 | 7, x0,92 |

## Mode cerita

Membentur bangunan (1.1 sampai 1.5 dan 2.4): laju tinggal 72%, jet terdorong menyusuri dinding, paling sering sekali tiap 0,9 detik. 1.4: bahan bakar berkurang 2. 1.5: kondisi jet berkurang 1. Mode bebas: sama dengan kena misil.

Dibuka lewat tombol "Cerita" di layar judul. Alurnya: daftar misi, cutscene pembuka, lembar misi, terbang, cutscene penutup, hasil. Bintang dikumpulkan dari semua percobaan, waktu terbaik disimpan per tingkat. Jeda otomatis saat pindah aplikasi. Cara menambah misi: `tugas/G1-misi.md`.

### 1.1 Sayap Pinjaman
Balapan 15,4 km, 8 gerbang, sekitar 2 menit. Angka di `src/story/m11/`, bagian per tingkat di kolom `race` `src/difficulty.ts`.

| | Pipit | Jet senior |
|---|---|---|
| Jelajah / burner (m/detik) | 112 / 166 | lurus 134-146, tikungan 80-104 |
| Laju belok (rad/detik) | 0,98 (radius 114 m) | melebar sampai 105 m di tikungan |

| | Kadet | Pilot | Ace |
|---|---|---|---|
| Waktu per ruas (x waktu jelajah) / sisa yang terbawa (detik) | 1,45 / 9 | 1,24 / 6 | 1,1 / 4 |
| Burner sampai mesin kepanasan (detik) | 5,5 | 4,5 | 4 |
| Denda gerbang terlewat (detik) | 2 | 4 | 5 |
| Laju para senior | 0,95 | 1,02 | 1,055 |
| Bantuan tetap di tengah selat | penuh | setengah | seperlima |

- **Burner memanaskan mesin.** Kepanasan = batuk 2,6 detik dan melambat. Cincin merah di tombol Roll adalah panasnya.
- **Gerbang terlewat** kurang dari 460 m tetap dihitung, dengan denda. Tidak perlu berputar balik.
- **Selat** di kiri setelah gerbang 5 lebih pendek sekitar 550 m. Tercatat kalau disusuri di bawah bibir tebing.
- **Menekan turun didahulukan.** Pengaman ketinggian melihat medan sampai 1.100 m di depan. Selama stick ditekan turun, bukit yang jauh diabaikan sampai lereng yang dibutuhkan securam 0,5 (`brave` di `flight.ts`), jadi jet bisa turun sampai 46 m di depan tebing. Tanpa menekan turun, dan di mode bebas, perilakunya tidak berubah.
- **Selat** juga bisa dimasuki dengan menukik dari atas. Tepi bawah gerbang 6 (40 m) lebih rendah daripada ketinggian terbang terendah, supaya jet yang keluar selat serendah mungkin tetap masuk gerbang.
- **Tidak ada jatuh.** Menyenggol tebing hanya memantulkan dan memperlambat.
- Waktu habis: ulang dari gerbang terakhir, letak lawan ikut dikembalikan.
- Gilang paling lambat di antara senior, jadi kalah darinya selalu berarti finis terakhir, sesuai baris 1.1-18.

Hasil `node tools/uji-misi.mjs` (waktu, dan berapa kali mengalahkan Gilang):

| Pilot uji | Kadet | Pilot | Ace |
|---|---|---|---|
| Rapi, burner, lewat selat | 109 detik, 1/1 | 111, 1/1 | 112, 1/1 |
| Biasa, burner, jalan biasa | 113, 6/6 | 115, 6/6 | 116, 0/6 |
| Goyah, burner, lewat selat | 114, 6/6 | 117, 6/6 | 119, 0/6 |
| Pelan, tanpa burner | 135, 0/6 | 135, 0/6 | 135, 0/6 |
| Ngawur, burner ditahan terus | 123, 4/6 | 127, 0/6 | 132, 0/6 |

Semuanya sampai finis tanpa mengulang. Alamat uji: `?misi=1.1`, tambah `&langsung=1` untuk langsung terbang, `&pilot=rapi&cepat=6` untuk pilot uji, `&sim=6&gerbang=5` untuk membekukan gambar 6 detik setelah gerbang 5.

### 1.2 Nilai Amber
Dua babak: **lintasan rendah**, lalu **lapangan tembak** di pantai selatan akademi. Lima sasaran, dijanjikan 6 misil, terisi 4, tanpa isi ulang. Angka di `src/story/m12/range.ts`, bagian per tingkat di kolom `range` `src/difficulty.ts`.

| (meter) | Kadet | Pilot | Ace |
|---|---|---|---|
| Bidikan ditarik ke sasaran | 26 | 15 | tidak ada |
| Sasaran roboh oleh ledakan di sebelahnya | 32 | 25 | 18 |
| Ledakan yang ikut menyulut gudang | 62 | 62 | tidak ada, harus kena gudangnya |
| Setengah lebar gumpalan kabut | 85 | 105 | 120 |
| Titik bidik di depan sasaran bergerak | ditunjukkan | ditunjukkan | tidak |

- **Lintasan rendah**: empat gerbang berkelok di atas laut, bukaan 26-86 m. Terlewat = tambah 5 detik. Sasaran di pantai terlihat sekilas dari samping.
- **Sasaran bergerak**: 2 adalah rakit yang ditarik berputar di laut (20 m/detik), 5 adalah kereta di rel pantai timur (paling cepat 22 m/detik). Misil butuh 0,6-1,4 detik, jadi bidikan harus mendahului sekitar 20 m.
- **Kabut pantai** hanyut ke timur 17 m/detik dengan jarak antar gumpalan 440 m. Sasaran yang tertutup tidak bisa dikunci. Boleh ditembak dengan mengira-ngira, kecuali di Kadet: tombolnya menolak supaya jatah tidak terbuang.
- **Misil hanya dari kamera atas.** Dari kamera belakang tombolnya menolak, supaya jatah tidak terbuang. Kamera kokpit dilewati.
- **Gudang tua** merobohkan sasaran 3 dan 4 sekaligus, jadi 4 misil pas untuk 5 sasaran. Ditandai setelah Sekar menyebutnya, dan langsung ditandai saat mengulang. Di Kadet dan Pilot, menembak sasaran 3 atau 4 juga menyulutnya, supaya pemain yang belum tahu tidak terjebak.
- Setelah gudang kena: hening 0,55 detik, lalu meledak. Kamera menoleh ke sana.
- **Tanpa meleset** berarti semua misil kena telak (13 m) atau kena gudang. Roboh karena pinggiran ledakan dihitung meleset.
- Gagal hanya kalau misil habis. Mengulang dimulai dari lapangan tembak, tanpa lintasan rendah.
- Bintang 90 detik dihitung sejak lapangan dibuka.

Hasil pilot uji (selesai, lalu lama seluruh misi). Pilot uji tidak pernah salah jalan, jadi orang akan lebih lama:

| Pilot uji | Kadet | Pilot | Ace |
|---|---|---|---|
| Rapi | 1/1, 84 detik | 1/1, 92 | 1/1, 123 |
| Biasa, menunggu petunjuk Sekar | 12/12, 84 | 12/12, 93 | 11/12, 136 |
| Goyah | 12/12, 85 | 12/12, 86 | 0/12 |
| Polos, tidak pernah mengincar gudang | 12/12, 84 | 12/12, 106 | 0/12 |
| Gegabah, menembus kabut dan tidak mendahului | 9/12, 146 | 9/12, 82 | 1/12, 109 |

Alamat uji: `?misi=1.2`, dengan tambahan yang sama. `&lapangan=1` melewati lintasan rendah, `&sim=90&ledak=0.4` membekukan gambar 0,4 detik setelah gudang meledak.
- **Bidikan menempel ke tanah.** Pointer tinggal di tempatnya saat jari dilepas dan mengikuti sasaran yang terkunci, sampai pemain menggesernya. Kadet dan Pilot juga ditarik ke tengah sasaran, Ace tidak. Kalau sasarannya keluar layar, pointer menunggu di tepi dan jet berbalik ke sana.

### 1.3 Tiga Lawan Satu
Bertahan 2 menit dari misil latihan dengan Alap. Kendalinya sama dengan mode bebas. Kena 3 kali = gagal. Angka di `src/story/m13/duel.ts`, bagian per tingkat di kolom `duel` `src/difficulty.ts`.

| | Kadet | Pilot | Ace |
|---|---|---|---|
| Roll berhasil kalau misil tiba dalam (detik) | 0,1-1,25 | 0,12-1,05 | 0,15-0,9 |
| Tombol Roll menyala saat waktunya | ya | ya | tidak, dengarkan nadanya |
| Flare / isi ulang (detik) | 3 / 14 | 2 / 16 | 2 / 18 |
| Lama misil sampai, dikali | 1,15 | 1 | 0,85 |
| Mengunci Raka (detik) / sudut (rad) | 1,5 / 0,2 | 2 / 0,15 | 2,6 / 0,12 |

- **Tanpa cincin**, karena ini misil manusia. Penandanya lampu MISIL di bawah layar dan nada yang makin rapat. Mode bebas: jendela roll 0,18-0,85 detik.
- **Kaca spion** di kiri atas menunjukkan siapa yang membuntuti. Hanya jet, misil, langit, dan laut yang digambar di sana.
- **Menit pertama**: tiga senior bergantian, jadwalnya tetap. Misil pertama sengaja lambat (10 detik) untuk belajar.
- **Dua misil** berselang 1,35 detik: terlalu lama untuk satu roll, terlalu singkat untuk roll kedua. Satu flare menipu semuanya.
- **Menit kedua**: tinggal Raka. Tiap 14,5 detik ia menembak dari belakang, melesat ke depan, dan bisa dikunci selama sekitar 7 detik. Setelah terkunci ia tidak mau di depan lagi dan menembak lebih sering.
- Burner memperlambat misil 30%, tidak bisa lari darinya. Misil bisa menabrak bukit.
- Gagal di menit kedua mengulang dari menit kedua, dengan 3 nyawa. Bintang "tidak kena" tetap menghitung yang sebelumnya.

| Pilot uji | Kadet | Pilot | Ace |
|---|---|---|---|
| Rapi | 1/1 | 1/1 | 1/1 |
| Biasa | 20/20 | 20/20 | 20/20 |
| Goyah | 20/20 | 16/20 | 14/20 |
| Tanpa flare | 19/20 | 2/20 | 0/20 |
| Diam | gagal di detik 45 | 34 | 34 |

Alamat uji: `?misi=1.3`. `&sim=40&kena=1` membekukan gambar sesudah kena, `&sim=110&depan=1` saat Raka sedang dikunci.

### 1.4 Malam Tanpa Lampu
Terbang ke mercusuar pertama dengan instrumen lengkap, lalu semuanya padam dan pemain pulang dengan menghitung kilat. Petanya sama dengan 1.1, dalam gelap; selat jalan pintasnya menjadi jalan pulang. Angka di `src/story/m14/night.ts`, bagian per tingkat di kolom `night` `src/difficulty.ts`.

| | Kadet | Pilot | Ace |
|---|---|---|---|
| Bahan bakar tiap ruas, dikali waktu jelajah | 2,3 | 1,7 | 1,35 |
| Jarak yang dianggap sampai (m) | 300 | 240 | 190 |
| Bantuan menjauhi karang (m/detik) | 18 | 9 | tidak ada |
| Catatan "Cari: 3 kedip" di layar | ya | ya | tidak |

- **Kilat**: menyala 0,24 detik tiap 0,62 detik, lalu gelap 2,3 detik. Yang sudah dilewati meredup.
- **Mercusuar palsu**: satu berkedip 5 di dekat jalan ke mercusuar 3, satu berkedip 2 di dekat jalan ke mercusuar 4. Letaknya paling sedikit 730 m dari garis yang benar. Mendekat sampai 430 m ke mercusuar yang salah = salah arah.
- **Kilat di luar pandangan** memantul di tepi kaca, supaya mercusuar di belakang tidak luput.
- **Abu** mulai 165 m dan menutup pandangan di 225 m, jadi harus terbang rendah. **Karang** (27 buah, tinggi 90-210 m) menghalangi di bawahnya. Lampu hidung menyorot sampai 720 m.
- **Cahaya di bawah laut** muncul setelah mercusuar 4, berenang 430 m di depan jet (lebih dekat kalau di depannya darat), ikut membelok, dan condong ke selat. Tebing dan karang tersinari dari bawah, dan kamera menunduk sedikit, supaya jelas terlihat dari belakang. Terbang di bawah 100 m di atasnya membuat mesin halus dan bahan bakar berhenti berkurang. Tidak dijelaskan di layar.
- **Landasan** gelap sampai pemain mendekat, lalu menyala. Masuk dari barat di bawah 120 m di atas landasan, sisanya mendarat sendiri.
- Gagal: menabrak karang atau bahan bakar habis. Mengulang dari mercusuar terakhir.

| Pilot uji (pulang, detik terbang) | Kadet | Pilot | Ace |
|---|---|---|---|
| Rapi | 1/1, 99 | 1/1, 102 | 1/1, 103 |
| Biasa, seperempat kemungkinan tertipu | 12/12, 113 | 12/12, 117 | 12/12, 116 |
| Goyah | 12/12, 152 | 12/12, 148 | 12/12, 147 |
| Buta, tidak menghindari karang | 12/12 | 0/12 | 0/12 |

**Tema malam** ada di `glsl.ts`: `setTheme('malam')` sebelum dunia dibuat menggelapkan semua warna palet. Warna yang menyala sendiri ditulis dengan `hot()`, bukan `c()`.

Alamat uji: `?misi=1.4`. `&sim=7&kilat=4` membekukan gambar 7 detik setelah mercusuar 4, `&nyala=1` menunggu sampai mercusuar berikutnya menyala.

### 1.5 Ujian Akhir
Sekitar 3,5 sampai 4 menit terbang, dengan titik ulang di tiap babak. Angka di `src/story/m15/exam.ts`, bagian per tingkat di kolom `lead` `src/difficulty.ts`.

| Babak | Isi | Titik ulang |
|---|---|---|
| A. Ujian | Garis lurus 2,9 km dengan gunung di kiri depan, lalu gerbang di lingkaran 2.250 m. Nilai menjadi hijau di gerbang 2 | awal |
| B. Pilihan | Mesin Raka mati 8 detik setelah gerbang 2. Tidak ada tulisan atau penunjuk. Masuk 210 m ke arah gunung = keluar jalur, nilai merah. 46 detik di jalur = "LULUS. Raka Adiwangsa tidak kembali." | gerbang 2 |
| C. Menuntun | Raka ditemukan dalam jarak 190 m, lalu 200 derajat mengitari gunung melewati kolom abu, tiang basal, dan semburan lava, celah abu, lorong udara panas, menembus awan di 455 m | tempat Raka ditemukan, lalu di atas awan |
| D. Mendarat | Masuk dari barat di bawah 330 m. Sisanya berjalan sendiri: Raka dulu, lalu pemain | |

| | Kadet | Pilot | Ace |
|---|---|---|---|
| Laju layang Raka saat datar (m/detik) | 110 | 108 | 106 |
| Angin yang mengubah lajunya (m/detik) | 6 | 10 | 14 |
| Jarak yang dianggap hilang (m), gagal setelah 6 detik | 260 | 220 | 190 |
| Turun yang terlalu curam untuk Raka (m/detik) | 34 | 28 | 23 |
| Jeda antar batu pijar (detik), di babak ujian dikali 0,62 | 4,4 | 3,2 | 2,3 |
| Kondisi jet pemain (kali kena) | 5 | 4 | 3 |
| Setengah lebar celah tiang basal (m) | 52 | 42 | 34 |
| Geseran kolom abu ke kiri dan kanan (m) | 26 | 42 | 58 |
| Jumlah semburan lava | 4 | 5 | 6 |
| Jeda antar petir (detik) | 2,9 | 2,1 | 1,5 |

**Rintangan**, makin berat dari babak ke babak. Semuanya memberi tanda dulu, dan tidak ada yang berhubungan dengan bahan bakar:

| Tempat | Rintangan | Tanda |
|---|---|---|
| Ujian, sesudah gerbang 1 | Batu pijar | Garis kuning putus-putus di tempat batu akan melintas: menyapu turun cepat 3 kali (1,35 detik), lalu menyala utuh sementara batunya turun (1,25 detik) |
| Pilihan | **Tidak ada**, supaya pilihannya tidak tertutup. Batu berhenti 4,5 detik sebelumnya | |
| Mencari Raka | Batu pijar | sama |
| Menuntun, 24-80 derajat | Lima kolom abu yang bergeser, dan batu pijar | Kolomnya terlihat dari jauh |
| Menuntun, 96-126 derajat | Tiga pagar tiang basal dengan satu celah | Tepi celah berurat lava |
| Menuntun, 142-172 derajat | Semburan lava dari laut: mendidih 1 detik, menyembur 1,7, reda 1,7 | Lingkaran menyala dan buih |
| Udara panas dan turun dari awan | Guncangan | |
| Turun, di bawah awan | Petir | Garis putih berkedip 1,8 detik sebelumnya |

Raka menempuh jejak pemain persis, jadi jalan yang aman bagi pemain aman juga baginya. Jet rusak = mengulang dari babak terakhir. Kondisi jet pulih penuh di tiap titik ulang.

- **Menuntun**: Alap melaju 112 m/detik, Rem 85, burner 150. Raka menempuh jejak pemain persis. Lajunya bertambah kalau jejaknya menurun, berkurang kalau menanjak. Kaca spion dan batang jarak menunjukkan letaknya; hijau = 55-150 m.
- **Goresan**: jejak pemain masuk kolom abu, batu mengenai Raka, atau turun terlalu curam. Rintangan lain yang mengenai Raka juga dihitung.
- **Bintang disembunyikan** di lembar misi sampai tamat, karena akan membocorkan pilihannya.
- Jalan pulang disusun dari tempat Raka ditemukan, jadi membelok cepat atau lambat sama panjangnya.

| Pilot uji (pulang, rata-rata mengulang) | Kadet | Pilot | Ace |
|---|---|---|---|
| Rapi | 1/1, 0 | 1/1, 0 | 1/1, 1 |
| Biasa, ragu 14 detik | 10/10, 0 | 10/10, 0 | 10/10, 0,2 |
| Goyah, ragu 30 detik | 10/10, 0 | 10/10, 0 | 10/10, 0,1 |
| Tidak pernah mengatur jarak | 10/10, 0 | 10/10, 1 | 0/10 |
| Lurus, tidak pernah menghindar | 1/1, 3 | 0/1 | 0/1 |
| Taat, tidak pernah membelok | selalu "LULUS" | selalu | selalu |

**Tema badai** (`setTheme('badai')`): kelabu di bawah awan, kembali ke warna asli lewat `uClear` saat menembusnya. `clouds.ts` berisi kepulan, lapisan awan, dan hujan untuk misi lain.

Alamat uji: `?misi=1.5&babak=cari&sim=6` membekukan gambar 6 detik setelah babak itu dimulai (ujian, pilih, cari, tuntun, atas, landas, mendarat). `&dari=2` mulai dari menuntun.

### 2.1 Upacara
Sekitar 2 menit terbang, ditambah adegan Gilang 27 detik. Letak di `src/story/m21/capital.ts`, aturan di `m21/escape.ts`, kamera adegan di `m21/film.ts`, bagian per tingkat di kolom `city` `src/difficulty.ts`. Jalurnya berbentuk U sepanjang 14,9 km. Alap melaju 124 m/detik, burner 158.

| Babak | Isi | Titik ulang |
|---|---|---|
| A. Kota senja | Laut, dua jembatan layang (dasarnya 74 dan 70 m), derek menara. Kapal raksasa berhenti di atas pusat kota | awal |
| B. Kota diam | Damar naik sampai 92 m, dengan semua rintangan di bawah. Gilang keluar dari barisan dan selalu tetap di depan | 4.040 m |
| Adegan Gilang | Mulai di 8.050 m, kendali kembali di 9.020 m | 9.020 m |
| C. Cincin | Cincin pertama di 10,0 km, di jalan lurus. Celah antargedung yang menutup, damar naik sampai 142 m | cincin pertama, sesudahnya, dan 12.560 m |

| Rintangan | Tanda | Akibat |
|---|---|---|
| Semburan setengah jalan | Mendidih dan bayangan bentuknya menyala 380-460 m di depan | Tersentuh = terbungkus tiga kali lebih cepat |
| Semburan selebar jalan | sama, harus dilewati dari atas | sama |
| Sulur naik turun | Terlihat dari jauh; lewat atas atau bawah | Menambah bagian yang terbungkus |
| Titik cahaya | Terlihat dari jauh | sama |
| Gedung, titian, derek menara, helikopter, balon udara | Terlihat dari jauh | Kondisi jet berkurang satu |

Semua rintangan muncul di semua tingkat. "Dulu" = versi pertama, yang dinilai terlalu mudah di Kadet.

| | Kadet (dulu) | Pilot (dulu) | Ace (dulu) |
|---|---|---|---|
| Kondisi jet (kali menabrak) | 3 (5) | 3 (4) | 3 (3) |
| Detik tersentuh damar sampai terbungkus | 1,7 (2,2) | 1,2 (1,5) | 0,9 (1) |
| Bagian yang terbungkus tiap kena titik cahaya | 0,34 (0,3) | 0,4 (0,4) | 0,4 (0,5) |
| Bagian yang terbungkus tiap kena sulur | 0,5 (-) | 0,6 (-) | 0,7 (-) |
| Jarak antar titik cahaya (m) | 64 (115) | 52 (82) | 46 (60) |
| Jumlah semburan, sulur | 8, 8 (0) | 8, 8 (0) | 8, 8 (0) |
| Semburan mulai mendidih (m di depan) | 460 (-) | 415 (-) | 380 (-) |
| Sulur sekali naik turun (detik) | 6,2 (-) | 5,2 (-) | 4,5 (-) |
| Jumlah celah | 4 (3) | 5 (4) | 5 (5) |
| Setengah lebar celah akhir (m) | 27 (34) | 22 (27) | 18 (21) |
| Jendela roll, sisa waktu (detik) | 0,14-0,95 (0,12-1) | 0,18-0,82 (0,18-0,85) | 0,2-0,68 (0,2-0,7) |
| Lama misil sampai (detik) | 2,9 (3,1) | 2,5 (2,6) | 2,1 (2,2) |
| Jeda setelah dijawab (detik) | 4,4 (6,5) | 3,4 (6) | 3,2 (4,6) |
| Laju jet, burner (m/detik) | 124, 158 (112, 146) | sama | sama |

- **Adegan Gilang** (`SCENE`): mengikuti Gilang, dari belakang bahu ibunya, lewat di depan balkon, damar menutup keduanya, lalu sunyi. Potongan pertama menunggu kalimat terakhirnya selesai. Tombol Roll menyala selama pemain bisa membalas; kalau tidak dibalas, adegan tetap berjalan.
- Gilang **tidak** menggoyangkan sayap tiga kali. Itu salam milik Raka yang baru diajarkan di 2.3. Ia memiringkan jetnya sekali ke arah jendela.
- **Cincin pertama**: waktu berjalan 0,45 kali, tanpa nada, tulisan, atau tombol menyala. Mulai celah kedua, cincin datang tepat saat pemain masuk celah.
- **Cincin tidak dijawab** = terbungkus, langsung mengulang.
- Tinggi damar hanya bergantung pada letak pemain, jadi titik ulang mana pun sama adilnya. Batas atas terbang 222 m.

| Pilot uji (keluar, rata-rata gagal, rata-rata menabrak) | Kadet | Pilot | Ace |
|---|---|---|---|
| Biasa | 10/10, 0, 0,3 | 10/10, 0, 0,1 | 9/10, 3,7, 2,6 |
| Telat, melihat separuh jarak | 10/10, 0, 0,1 | 10/10, 0, 1,2 | 9/10, 3,4, 3,4 |
| Lambat, melihat sepertiga jarak | 10/10, 0,2, 3,2 | 10/10, 3,4, 5,9 | 2/10, 7,4, 7,5 |
| Lurus, rendah, atau tanpa roll | tidak lolos | tidak lolos | tidak lolos |

Alamat uji: `?mode=cerita&misi=2.1`. `&sim=0.1&di=6000` membekukan gambar di titik 6.000 m, `&dari=1&adegan=12` detik ke-12 adegan Gilang, `&dari=3&cincin=1` saat cincin muncul, `&bungkus=1` saat terbungkus, `&mundur=1` melihat ke belakang.

### 2.2 Jembatan Udara
Sekitar 2,5 menit terbang. Medan di `src/story/m22/caldera.ts`, aturan di `m22/airlift.ts`, bagian per tingkat di kolom `haul` `src/difficulty.ts`. Rombongan menempuh 7 km dengan laju 47 m/detik.

**Satu aturan yang tidak ditulis di layar:** mereka mengejar Bayu, bukan pengungsi. Musuh yang mengejar Bayu dalam jarak 270 m dari pesawat angkut ikut membungkusnya.

| Yang dilakukan pemain | Akibat |
|---|---|
| Menempel di rombongan | Pesawat angkut cepat terbungkus. Pilot uji yang begini selalu gagal |
| Menjauh 700-1.400 m | Musuh ikut menjauh, rombongan aman |
| Kabur lebih dari 1.750 m | Mereka kehilangan Bayu dan mencarinya di sekitar rombongan. Selalu gagal beberapa kali |
| Lewat uap kawah saat menyembur | Semua pengejar di dalam uap kehilangan jejak dan pergi. Lima sekaligus = bintang |
| Dikejar lama tanpa menembak atau memancing | Tembakan makin rapat, sampai dua kali lipat setelah 24 detik |
| Menjawab cincin dekat rombongan | Tembakannya terus melayang dan bisa mengenai pesawat angkut |

Kerusakan selalu ditanggung pesawat ketiga dulu, lalu kedua. Laras dan Sekar di pesawat pertama. Tiap gelombang menjadi titik ulang, dan kerusakan yang lebih dari setengah dikembalikan ke setengah.

| | Kadet | Pilot | Ace |
|---|---|---|---|
| Kena berapa kali | 4 | 3 | 3 |
| Musuh tiap gelombang | 3, 4, 6, 7 | 3, 5, 7, 8 | 4, 5, 7, 8 |
| Pesawat angkut terbungkus per detik tiap musuh | 1,7% | 2,3% | 2,6% |
| Tembakan nyasar | 20% | 27% | 30% |
| Sudut dan lama mengunci | 0,29 rad, 0,6 detik | 0,25, 0,7 | 0,21, 0,75 |
| Isi ulang satu misil (detik) | 5 | 6,5 | 8 |
| Uap menyembur, reda (detik) | 7, 6 | 5,5, 7,5 | 4,5, 8,5 |
| Jendela roll, sisa waktu (detik) | 0,14-0,95 | 0,18-0,82 | 0,2-0,68 |

| Pilot uji (sampai, rata-rata gagal) | Kadet | Pilot | Ace |
|---|---|---|---|
| Biasa: menjauh setelah 6 detik, lalu ke kawah | 8/8, 0,5 | 8/8, 1,1 | 6/8, 3,6 |
| Goyah: menjauh setelah 11 detik | 8/8, 0,5 | 1/8, 5,4 | 0/8 |
| Hanya menjauh | 8/8, 0 | 8/8, 0 | 8/8, 0 |
| Menempel di rombongan | 0/8 | 0/8 | 0/8 |

Alamat uji: `?mode=cerita&misi=2.2`. `&sim=60` membekukan detik ke-60, `&sim=50&uap=1` di dekat kawah saat menyembur, `&hilang=1&pilot=dekat&lagi=4` setelah satu pesawat terbungkus, `&lihat=0&sudut=0.6` memandang pesawat angkut dari dekat.

### 2.3 Labirin Batu
Sekitar 4 menit: 16 km pergi, adegan laguna 33 detik, 9 km pulang. Medan di `src/story/m23/karst.ts`, aturan di `m23/sneak.ts`, bagian per tingkat di kolom `sneak` `src/difficulty.ts`.

- **Terlihat.** Meter terisi di atas batas radar atau di dalam lampu sorot, dan turun pelan kalau aman. Lima detik berarti ketahuan. Menyentuh sulur menambah 1,1 sampai 2 detik.
- **Persimpangan (3).** Raka memberi salam, lalu memilih sisi. Sisi yang tidak ia pilih dijaga lampu sorot yang diam.
- **Salam sayap.** Kiri, kanan, kiri, belokannya tegas dan jarak antarayunan paling lama 1,5 detik. Belokan biasa tidak dihitung.
- **Celah.** Tahan Miring. Tanpa miring sayap pasti menggores dan kondisi jet turun dua.
- **Rem.** Ditahan: laju turun 42%, belokan 22% lebih tajam, meter Terlihat terisi 35% lebih lambat, dan tembakan pengejar lebih jarang. Di Kadet dan Pilot tombolnya menyala hijau saat dibutuhkan.
- **Pulang.** Tiga kapal mengejar dan menembak; Roll menjawab cincin. Tidak ada tembakan di dekat celah.
- Kondisi jet pulih satu setelah terbang bersih beberapa detik. Ada lima titik ulang.

| | Kadet | Pilot | Ace |
|---|---|---|---|
| Kondisi jet, detik sampai pulih satu | 4, 8 | 3, 10 | 3, 14 |
| Laju jelajah, dan saat Rem (m/detik) | 106, 61 | 122, 71 | 122, 71 |
| Lebar sayap untuk tabrakan | 65% | penuh | penuh |
| Bantuan: menjauhi tebing, melambat sendiri, hidung lurus | ada | tidak | tidak |
| Batas radar (m) | 82 | 54 | 47 |
| Laju terlihat di lampu sorot | 1x | 2,1x | 2,6x |
| Jeda tembakan (detik) | 3,2 | 3,3 | 2,6 |
| Jendela roll, sisa waktu (detik) | 0,14-0,95 | 0,18-0,82 | 0,2-0,68 |

| Pilot uji (pulang, rata-rata gagal) | Kadet | Pilot | Ace |
|---|---|---|---|
| Biasa | 8/8, 0 | 8/8, 1,1 | 8/8, 2,5 |
| Lambat, melihat separuh jarak | 8/8, 0 | 8/8, 1,4 | 7/8, 4,9 |
| Jempol: bereaksi 0,28 detik terlambat | 8/8, 0 (dulu 0/8) | 0/8 | 0/8 |
| Kikuk: 0,42 detik terlambat dan goyah | 8/8, 0,1 (dulu 0/8) | 0/8 | 0/8 |
| Burner terus | 8/8 | 1/8 | 0/8 |
| Tanpa roll, atau terbang tinggi | tidak lolos | tidak lolos | tidak lolos |

Alamat uji: `?mode=cerita&misi=2.3&langsung=1`. `&jarak=2300` membekukan jalur pergi, `&pulang=11500&cincin=1` jalur pulang saat cincin tampil, `&adegan=16` detik ke-16 di laguna, `&dari=3` mulai dari jalan pulang.

### 2.4 Elang
Sekitar 4 menit. Medannya pulau akademi dari Fase 1, aturan di `src/story/m24/hold.ts`, bagian per tingkat di kolom `hold` `src/difficulty.ts`. Tiap babak menjadi titik ulang.

**Satu tujuan pada satu waktu**, selalu tertulis di kiri atas dengan satu meter. Serangan berikutnya baru datang sesudah yang sekarang habis.

| Babak | Tujuan | Isi |
|---|---|---|
| A | Lindungi kapal | Empat serangan. Kapal besar menuju feri dari arah yang diumumkan, dengan garis putus-putus dan sisa jaraknya. Raka tidak terancam |
| B | Lindungi Raka | Lima serangan bergantian: Raka dikejar, lalu Bayu dikejar dan Raka memanggil "Kiri!". Kapal tidak terancam |
| B, akhir | tidak ada | Percakapan Marsekal, tanpa serangan |
| C | Pergi | Tidak ada tembakan. Kaca spion membesar setelah 1.500 m dari Raka, lalu adegan akhir 33 detik |

- **Kapal besar** butuh dua misil. Dalam 250 m dari feri ia membungkusnya sedikit demi sedikit. Kalau semuanya jatuh, serangan itu selesai, pengejar kecil ikut mundur, dan feri pulih pelan-pelan.
- **Raka dikejar:** meternya naik selama ada pengejar dan turun kalau tidak ada. Nama dan panahnya selalu tampil selama babak B.
- **"Kiri!":** belok kiri tegas 0,7 detik, lalu Raka menembak dua pengejar terdekat. Ajakannya berulang sampai berhasil.
- **Gagal:** meter kapal penuh, meter Raka penuh, atau jet pemain terbungkus.
- **Bintang kedua:** kedua meter tidak pernah lewat separuh.

| | Kadet | Pilot | Ace |
|---|---|---|---|
| Kena berapa kali | 5 | 4 | 4 |
| Kapal besar tiap serangan | 1, 1, 2, 2 | 1, 2, 2, 3 | 2, 2, 3, 3 |
| Detik satu kapal besar membungkus feri penuh | 71 | 56 | 45 |
| Detik dikejar sampai Raka tertangkap | 38 | 28 | 20 |
| Isi ulang satu misil (detik) | 3 | 3,6 | 4 |
| Jendela roll, sisa waktu (detik) | 0,14-0,95 | 0,18-0,82 | 0,2-0,68 |

| Pilot uji (selesai, rata-rata gagal) | Kadet | Pilot | Ace |
|---|---|---|---|
| Biasa | 8/8, 0 | 8/8, 0 | 8/8, 0,4 |
| Jempol: bereaksi 0,28 detik terlambat | 8/8, 0 | 8/8, 0 | 8/8, 2,6 |
| Kikuk: 0,42 detik terlambat dan goyah | 8/8, 0 | 8/8, 0 | 2/8, 6,9 |
| Tidak menembak | tidak lolos | tidak lolos | tidak lolos |

**Mulai dari babak.** Lembar misi 2.4 bisa memulai dari babak 1, 2, atau 3 (`parts` di `missions.ts`). Selama masa uji semuanya terbuka; sesudah rilis hanya yang pernah dicapai. Bintang kedua hanya dari babak 1.

Alamat uji: `?mode=cerita&misi=2.4&langsung=1`. `&dari=2` mulai dari babak C, `&dari=1&sim=5&tunggu=raka` membekukan gambar saat Raka dikejar (juga `kapal`, `datang`, `kiri`, `cincin`, `salam`, `balik`), `&dari=2&sim=1&adegan=15` detik ke-15 adegan akhir.

## Mode ngarai

Angka rasa ada di `src/canyon/tune.ts`. Dibuka lewat tombol "Tantangan ngarai" di layar judul, atau `?mode=ngarai`.

### Tantangan
Satu putaran 12,05 km dengan 21 gerbang, sekitar 105 detik. Celah wajib miring ada di semua tantangan.

| Tantangan | Bahaya | Berakhir |
|---|---|---|
| Latihan | tidak ada | berputar terus |
| Longsor | batu runtuh dan longsor | garis finis |
| Dikejar | pengejar bersenapan mesin | garis finis |
| Lawan Waktu | hitung mundur | garis finis, atau waktu habis (langsung ada tombol Ulangi) |

Rekor disimpan per tantangan dan tingkat. Jatuh tidak mengakhiri tantangan: terbang lagi dari gerbang terakhir, waktu berjalan terus, dan bahaya di depannya dipasang lagi. Bahaya bisa dicampur bebas lewat `Rules` di `tune.ts`, untuk misi cerita.

### Kendali
| | HP | Desktop |
|---|---|---|
| Arah, naik, turun | geser | mouse |
| **Miring**: sayap tegak selama ditahan | tahan Miring | tahan spasi atau A |
| **Barrel roll**: kebal peluru 0,8 detik, jeda 2 detik | tap Roll | klik |
| Afterburner | tahan Roll | tahan klik |
| Rem: menikung lebih tajam | tahan Rem | S atau klik kanan |

**Miring** ikut arah jempol, atau arah tikungan berikutnya kalau jempol di tengah. Selama miring, belokan tinggal 35% dan jet turun 13 m/detik setelah 0,45 detik. Tombolnya hijau saat celah sudah dekat.

### Benturan
- **Senggolan samping**: HP berkurang 1, jet terpantul dan melambat, kebal 0,8 detik.
- **Tabrakan frontal**, menukik ke dasar, badan jet kena bongkah batu, sayap menghantam muka celah, atau HP habis: jatuh, lalu terbang lagi setelah 1,3 detik dengan HP penuh. Bongkah yang hanya kena sayap mengurangi 1 HP.
- HP 4, pulih 1 setelah 9 detik tanpa senggolan.
- Bibir ngarai 250 m, sedangkan jet didorong turun mulai 125 m. Tidak ada jalan pintas di atas.

### Bahaya
- **Celah wajib miring**: dua lempeng batu setinggi 185 m dengan tepi sela merah putih. Bentang sayap 22 m, tebal jet 7 m. Celah pertama (km 1,65) untuk latihan: di jalan lurus, 1,5 m lebih lebar, dan lebih tipis. Gerbang merah putih berdiri 230 m sebelumnya.
- **Batu runtuh**: debu dan kerikil di undakan, lalu bongkah jatuh tepat saat jet jelajah tiba. Menutup satu sisi dan bagian tengah; sisi lain selalu bebas, paling sedikit 50 m. Mengerem juga cara yang sah untuk membiarkannya lewat.
- **Longsor**: debu sepanjang tebing, lalu dinding runtuh berurutan searah terbang dan timbunannya tinggal di sana. Tinggi timbunan 98 m, jadi masih bisa dilewati dari atas di dekat batas terbang.
- **Pengejar**: menempuh jejak pemain 0,95 detik di belakang, jadi tidak bisa menembus dinding. Terlihat di layar kecil BELAKANG. Garis merah putus-putus muncul di tempat jet berada, menyala penuh 0,35 detik terakhir (tombol Roll hijau), lalu peluru lewat 0,5 detik di garis itu. Hindari dengan keluar dari garis (sekitar 10 m) atau barrel roll. Satu rentetan paling banyak mengurangi 1 HP. Ia tidak menembak di tikungan tajam, di dekat celah, atau kalau tertinggal lebih dari 165 m karena burner.
- **Tanpa cincin** di semua bahaya ini, karena cincin hanya milik misil Penjaga.
- Batu dan longsor dipicu letak di jalur, jadi selalu di tempat yang sama. Warna cokelat keemasan = batu yang bergerak.

### Penunjuk jalan
- Gerbang kuning = berikutnya. Panah di palangnya = arah tikungan berikutnya. Merah putih = celah wajib miring di depan.
- Tulisan "Tajam ke kiri: Rem" muncul 190 m sebelum tikungan yang radiusnya di bawah 98 m.

### Angka terbang

| | Rem | Jelajah | Burner | Sandbox (jelajah) |
|---|---|---|---|---|
| Kecepatan (m/detik) | 76 | 118 | 188 | 130 |
| Laju belok (rad/detik) | 1,6 | 1,1 | 0,8 | 0,72 |
| Radius belok (m) | 48 | 107 | 235 | 180 |

Tabrakan dianggap frontal kalau sudut datangnya lebih dari kira-kira 46 derajat dan jalan di depan jet memang buntu.

### Jalur

| Bagian | Jarak (km) | Lebar dasar (m) |
|---|---|---|
| Pemanasan | 0 - 2 | 120 - 148 |
| Tikungan S | 3 - 4,8 | 72 - 78 |
| Menyempit | 6 - 7,3 | 54 - 62 |
| Celah wajib miring (dinding menyempit ke 40 m di sekitarnya) | 1,65, 6,96, 7,17 (Ace), 10,5 | 13,5 - 18,5 |
| Putar balik (radius 79 m) | 8,1 | 92 |
| Kembali ke garis mulai | 10 - 12 | 104 - 148 |

### Bantuan dinding
Peraba ke depan dan ke samping mengukur ruang kosong, lalu jet dibelokkan dan digeser ke sisi yang lebih lapang. Peraba membaca `src/canyon/ground.ts` (peta tinggi + lempeng + longsor), jadi halangan baru langsung dipahami bantuan, benturan, dan kamera.

### Hasil pilot uji
`node tools/uji-ngarai.cjs`, sekitar setengah menit. "Rapi" tidak pernah salah. "Tenang" dan "goyah" terlambat 0,2 detik, dengan jempol bergoyang sedikit atau banyak. Ini perkiraan, bukan pengganti dicoba orang.

Celah wajib miring, persen yang selamat (20 percobaan per celah, dari celah pertama sampai terakhir):

| | Kadet | Pilot | Ace |
|---|---|---|---|
| Terbang rata, rapi maupun goyah | 0 | 0 | 0 |
| Miring, rapi | 100 | 100 | 100 |
| Miring, tenang | 100 | 100 | 100, 95, 100, 85 |
| Miring, goyah | 100 | 100, 100, 95 | 35, 30, 55, 35 |

Satu putaran penuh, rata-rata waktu dan jumlah jatuh:

| Pilot | Tantangan | Kadet | Pilot | Ace |
|---|---|---|---|---|
| Rapi | Longsor | 1:45,0, 0 jatuh | 1:45,5, 0 | 1:46,1, 0 |
| Rapi | Dikejar | 1:44,8, 0 | 1:44,9, 0 | 1:45,2, 0 |
| Rapi | Lawan Waktu (sisa waktu paling tipis) | 15,2 detik | 10,4 detik | 8,2 detik, dengan burner |
| Goyah | Longsor | 1:46,9, 0 | 1:48,1, 0 | 2:12,7, 6 |
| Goyah | Dikejar | 1:46,4, 0 | 1:46,7, 0 | 1:56,0, 2,3 |
| Goyah | Lawan Waktu | selesai 6 dari 6 | 6 dari 6 | 4 dari 6 |

Kalau sengaja tidak menghindar: semua rentetan kena di semua tingkat. Terbang di sisi yang runtuh selalu kena batu, sedangkan di sisi aman 0% (di Ace ada pasangan batu berlawanan sisi, jadi harus pindah dua kali). Undakan yang runtuh terlihat kamera paling sedikit 3,1 / 1,8 / 1,6 detik sebelum batunya melintang.

### Alamat uji
- `?mode=ngarai&uji=bagian`: pilot uji tanpa gambar, hasil di `data-ready` pada `body`. Bagiannya tercantum di `tools/uji-ngarai.cjs`.
- `?mode=ngarai&tantangan=longsor&tingkat=ace`: langsung main. Tambah `&bahasa=en` untuk memaksa bahasa.
- `...&s=6300&sim=3.6&pilot=1`: bekukan gambar 3,6 detik setelah jarak 6300 m. Tambahan: `sx`, `sy`, `ab=1`, `rem=1`, `roll=detik`, `miring=detik`, `lalai=1` (tidak menghindar), `stop=aim` atau `stop=fire` dengan `lewat=detik` (berhenti di fase tembak pengejar).

## Aturan misi cerita yang disetujui
Rincian dan angka lengkap misi yang sudah dibuat ada di dokumen gameplay branch game, dan ikut masuk ke sini saat digabung.

### 2.2 Jembatan Udara, dua aturan tambahan (disetujui 2026-12-24)
| | Kadet | Pilot | Ace |
|---|---|---|---|
| Bayu terbungkus setelah kena (kali) | 4 | 3 | 3 |
| Uap kawah menyembur, reda (detik) | 7, 6 | 5,5, 7,5 | 4,5, 8,5 |

- **Bayu bisa terbungkus.** Kalau terjadi, misi mengulang dari gelombang terakhir.
- **Uap kawah menyembunyikan Bayu.** Pengejar yang masuk ke uap saat menyembur kehilangan jejak dan pergi. Lima sekaligus memberi bintang.

### 2.3 Labirin Batu, tambahan di luar naskah (disetujui 2026-12-24)
Angka dari branch game sesudah Kadet dimudahkan.

| | Kadet | Pilot | Ace |
|---|---|---|---|
| Laju jelajah, dan saat Rem (m/detik) | 106, 61 | 122, 71 | 122, 71 |
| Batas radar (m) | 82 | 54 | 47 |
| Meter Terlihat di lampu sorot, dibanding terbang terlalu tinggi | 1x | 2,1x | 2,6x |
| Menyentuh sulur menambah meter Terlihat (detik) | 0,6 | 1,5 | 2 |
| Jeda tembakan pengejar (detik) | 3,2 | 3,3 | 2,6 |
| Kondisi jet, terbang bersih sampai pulih satu (detik) | 4, 8 | 3, 10 | 3, 14 |

- **Lampu sorot, sulur damar, dan jembatan batu** ada di jalur pergi dan pulang. Sebagian hanya muncul di salah satunya.
- **Rem** ditahan: laju turun 42%, belokan 22% lebih tajam, meter Terlihat terisi 35% lebih lambat, dan tembakan pengejar lebih jarang. Di Kadet dan Pilot tombolnya menyala saat dibutuhkan.
- **Tiga kapal** mengejar dan menembak, hanya waktu pulang.
- **Meter Terlihat** penuh setelah lima detik, dan itu berarti gagal. Bintang kedua: tidak pernah lewat separuh.

### 3.1 Siap
Tiga babak: **beriringan**, **menunggu**, lalu **celah**. Angka di `src/story/m31/pass.ts`, bagian per tingkat di kolom `pass` `src/difficulty.ts`.

| | Kadet | Pilot | Ace |
|---|---|---|---|
| Kotak obat (senggolan sampai gagal) | 6 | 5 | 4 |
| Lebar jalan di samping longsor (m) | 72 | 68 | 68 |
| Hidung lurus ke jalur sendiri | 0,8 | 0,4 | 0,2 |
| Dorongan menjauhi dinding (m/detik) | 24 | 12 | 9 |
| Es mengincar letak jet (0 sampai 1) | 0,35 | 0,7 | 0,9 |
| Tebal debu salju | 0,45 | 0,65 | 0,75 |

- **Menunggu 34 detik** (12 detik saat mengulang). Jet berputar sendiri di cekungan; pemain boleh mengemudi. Bunyi di radio terdengar seperti siulan, lalu penanda hijau menyala. Masuk celah sebelum bunyi itu juga boleh, dan akibatnya sama.
- Kalau tidak masuk juga, bunyinya berulang tiap 8 detik, dan sesudah tiga kali jet diarahkan ke celah.
- **Badai puncak** (`STORM`): mulai 112 m jet ditekan turun, paling tinggi tercapai sekitar 128 m. Timbunan longsor setinggi 160 m.
- **Longsor** selalu terjadi dan bukan kegagalan. Yang pertama menimpa tiga dari dua belas truk. Yang ketiga susulan: runtuh dari seberang sesudah jet memasuki longsor kedua.
- **Es** (`ICE`): retak dan serpihnya terlihat 2,6 detik sebelumnya, bayangannya membesar di dasar celah. Letaknya dikunci saat retak, jadi berpindah selalu menolong.
- **Jembatan salju** (`BRIDGE`) 84 sampai 112 m: dilewati dari bawah, sambil menghindari dua bongkahan yang rontok darinya.
- **Celah miring** melewati batas kalau jetnya tidak dimiringkan: satu senggolan, dan bintang ketiga hilang.
- Titik ulang: tempat menunggu, mulut celah, sebelum celah miring.
- **Sayap** (`rapat`): terbentang sampai mulut celah, merapat ke belakang selama di dalamnya (sekitar 1,5 detik), terbentang lagi sesudah celah miring. Lebar tabrakannya selalu sama dengan yang terlihat (`wing`): 16 m ke tiap sisi terbentang, 7,5 m rapat, 3,4 m saat miring.
- Alamat uji: `?misi=3.1&langsung=1&dari=1`, `&jarak=5200` atau `&tunggu=12` membekukan gambar.

### 3.2 Bangkai
Tiga babak: **fjord berkarang**, **musuh**, lalu **jalan ke Meridian**. Angka di `src/story/m32/fjord.ts`, bagian per tingkat di kolom `tow` `src/difficulty.ts`.

| | Kadet | Pilot | Ace |
|---|---|---|---|
| Kabel (benturan sampai putus) | 6 | 4 | 3 |
| Pulih satu setelah (detik) | 9 | 12 | 16 |
| Kuatnya belokan mengayun beban | 0,3 | 0,38 | 0,45 |
| Redaman ayunan | 0,42 | 0,3 | 0,22 |
| Angin pada bangkai (m/detik²) | 8 | 12 | 15 |
| Pola tembakan | depan, samping, dua | depan, samping, dua, samping | depan, dua, samping, tiga, samping |
| Jendela Ayun (detik sisa) | 0,95 sampai 0,24 | 0,82 sampai 0,26 | 0,72 sampai 0,28 |

- Camar berskala 1,15 (rentang 44 m); batas tabrakan sayapnya 21 m ke tiap sisi. Kabelnya 44 m; bangkainya bersentuhan dalam jari-jari 10 m.
- **Rintangan** (`BATU`): karang tunggal di satu sisi; karang berpasangan dengan sela 46 m; lengkungan batu berpilar setinggi 170 m. Karang setinggi 66 m: pesawatnya lewat di atasnya, bebannya tidak.
- **Angin** (`ANGIN`): empat tempat. Salju melintang terlihat sebelum terasa.
- **Ayun** menggantikan Roll. Camar bergeser 24 m dalam 0,95 detik (`DASH`), dan percepatannya yang mengayun bangkai. Arahnya menjauhi dinding terdekat. Ditekan di luar cincin, pesawatnya hanya bergeser.
- Tembakan beruntun berjarak 1,7 detik; Ayun bisa dipakai lagi sesudah 1 detik. Terlambat atau tidak ditekan = kena satu.
- Kapal pertama ditembak Hana, kapal kedua menyusul. Kapal terakhir melambat, memandangi bangkai temannya, lalu pergi. Tidak bisa ditembak pemain.
- **Akhir** (`darat.ts`): 16 detik, tombol Lewati di kanan atas.
- Titik ulang: kedatangan musuh, dan jalan ke Meridian.
- Alamat uji: `?misi=3.2&langsung=1&dari=1`, `&jarak=2900`, `&tembak=0.6`, `&ayun=0.8`, atau `&akhir=3` membekukan gambar. Rekaman: `tools/rekam-misi.cjs`.

### 3.3 Topan
Empat bagian: **tembus badai**, **di atas awan**, **pelabuhan**, lalu **kereta**. Aturan di `src/story/m33/badai.ts`, dunia di `pantai.ts`, angka per tingkat di kolom `badai` `src/difficulty.ts` (di atas nilai `haul` dan `topan`).

| | Kadet | Pilot | Ace |
|---|---|---|---|
| Kena sampai terbungkus | 5 | 5 | 5 |
| Angin (m/detik) | 34 | 48 | 62 |
| Jeda petir (detik) | 4 | 2,7 | 2,1 |
| Kapal per serangan di pelabuhan | 1 sampai 3 | 2 sampai 4 | 3 sampai 4 |
| Kapal per serangan di kereta | 1 sampai 3 | 2 sampai 3 | 3 sampai 4 |
| Bagian terbungkus tiap detik per kapal | 1,3% | 1,25% | 1,15% |
| Satu misil kembali setelah (detik) | 3,2 | 3,4 | 3,4 |
| Jeda bantuan Hana (detik) | 11 | 12 | 13 |

- **Petir** (`SAMBAR`): lingkaran di air dan tiang cahaya 1,7 detik lebih dulu, lalu menyambar dari awan sampai ke laut. Tingginya tidak menolong; membelok menolong. Ada di awal dan saat kereta menyeberangi teluk.
- **Naik**: sesudah 17 detik jet dibantu naik menembus awan. Tanpa disentuh pun ceritanya jalan terus.
- **Mata topan** (`MATA`): lingkaran 560 m tanpa angin yang bergeser mengitari pelabuhan. Di luarnya angin berputar, makin jauh makin kencang. Selama menjaga, awan menekan jet turun di atas 330 m.
- **Kapal pembungkus** menurunkan sulur 3 detik sebelum mulai membungkus. **Kapal pengejar** menembak pemain dengan cincin.
- **Firasat**: satu kilatan di sayap, 1,5 detik sebelum tiap serangan.
- **Pelabuhan**: lima feri, satu tiap 17 detik. Penuh terbungkus = gagal.
- **Desa**: penandanya muncul di tengah babak. Terbang ke sana membuat Hana meminta pemain kembali, dan jet dibelokkan pulang.
- **Kereta** 78 m/detik; angin dari laut paling kencang di dua jembatan. Penuh terbungkus = ulang dari kereta. Di 1,1 km terakhir lembah di utara menyala.
- **Bintang**: kereta tidak tersentuh, dan pelabuhan tidak pernah separuh terbungkus.
- Alamat uji: `?misi=3.3&langsung=1&dari=1` (2 = kereta). `&sejak=20`, `&petir=1`, `&atas=3`, `&kilat=0.5`, `&tembak=0.6`, atau `&akhir=1` membekukan gambar.

### 3.4 Ladang Damar
Pengebom berat Rajawali di atas enam ladang damar. Aturan di `src/story/m34/ladang.ts`, dunia di `kano.ts`, angka per tingkat di kolom `ladang` `src/difficulty.ts`.

| | Kadet | Pilot | Ace |
|---|---|---|---|
| Kena sampai jatuh | 6 | 5 | 4 |
| Geseran bom oleh angin (m/detik) | 12 | 20 | 28 |
| Bagian angin yang sudah dihitung bidikan | semua | 55% | tidak ada |
| Jari-jari bom (m) | 72 | 56 | 46 |
| Detik di atas satu ladang | 46 | 44 | 42 |
| Kapal pengejar per serangan | 1, 2, 2 | 2, 2, 3 | 2, 3, 3 |
| Peluang tembakan ganda | 15% | 35% | 50% |

- **Sektor**: pemain 1, 2, 5; Cole 3 (milik Mateo yang menolak); Hana 4; Zainab 6. Tiap ladang punya lima simpul.
- **Kamera** turun ke pandangan dari atas saat mendekati ladang pemain. Bidikan menunjukkan titik jatuh bom, sekitar 190 m di depan pesawat.
- **Kapal yang menunggu**: lima kapal diam di antara titik mulai dan sektor 1 (`MENUNGGU` di `kano.ts`). Pemandangan saja, tidak menembak dan tidak ditandai. Mereka mundur ke dalam pasir sesudah sektor 1.
- **Elak** menggantikan Roll: badannya rebah dan meluncur 34 m ke samping dalam 1,25 detik. Rajawali tidak bisa membalas; Mateo menjatuhkan pengejar satu per satu.
- **Tinggi** dijaga sendiri sekitar 215 m, jadi terbang tinggi bukan jalan keluar.
- **Gagal** hanya kalau jatuh. Titik ulang: sebelum sektor 2, dan sebelum sektor 5.
- **Bintang** tidak ada. Layar hasilnya peta enam sektor: warnanya keadaan sebenarnya, angkanya yang dilaporkan.
- Alamat uji: `?misi=3.4&langsung=1&dari=1` (2 = sektor 5). `&sektor=6`, `&lewat=5`, `&tembak=0.6`, atau `&ibu=0.5` membekukan gambar. `&pilot=sengaja` membiarkan ladangnya.

**Spoiler, pilihan tersembunyi.** Ladang pemain dianggap dibiarkan kalau tidak ada bom sama sekali, atau semuanya jatuh di luar ladang. Bom yang jatuh di dalam ladang tanpa mengenai simpul dihitung mencoba, dan sisanya dituntaskan Cole. Nomor sektornya disimpan di `pilihan['3.4'].dibiarkan` (`save.ts`) untuk 6.2 dan epilog, menurut permainan terakhir. Tidak ada tulisan di game yang menyebutnya; Bayu hanya berbisik `3.4-09`.

### 3.5 Hujan di Sungai Nil
Rajawali memimpin Cole, Hana, dan Mateo menjaga dua tempat yang berjarak 3,5 km. Aturan di `src/story/m35/delta.ts`, dunia di `nil.ts`, angka per tingkat di kolom `delta` `src/difficulty.ts`.

**Latihan** (pertama kali dimainkan, atau tombol Latihan di lembar misi): jam misi berhenti dan tidak ada kerusakan. Langkah berikutnya baru muncul sesudah yang sebelumnya dilakukan: (1) melihat Bendungan dan Pompa, (2) mengetuk kawan, (3) memancing kapal kecil ke kawan, (4) mengebom kapal besar. Kalau pemain diam 7 detik, jet dibantu ke arah tujuannya. Pilot uji menyelesaikannya dalam sekitar 40 detik.

Di layar selalu Bendungan dan Pompa; hulu dan hilir hanya ada di dialog.

| | Kadet | Pilot | Ace |
|---|---|---|---|
| Kapal kecil per serangan | 2 sampai 6 | 2 sampai 6 | 2 sampai 8 |
| Kapal besar selama misi | 3 | 4 | 4 |
| Kerusakan tiap detik per kapal kecil | 0,68% | 0,68% | 0,72% |
| Kapal kecil yang tergoda sekaligus, dari jarak (m) | 2, 360 | 2, 330 | 1, 300 |
| Bom untuk satu kapal besar | 1 | 2 | 2 |
| Oleng sesudah kena (detik) | 2,4 | 3 | 3,6 |

- **Kawan**: satu ketukan memindahkannya ke tempat yang satu lagi, 6 detik di jalan. Hana menembak tiap 5,2 detik, Cole tiap 8,5 detik dan menjatuhkan dua sekaligus, Mateo tiap 9,5 detik dan membuat tempat itu terbungkus 45% lebih lambat.
- **Pemain** tidak menembak. Kapal kecil mengejarnya kalau ia lewat di dekatnya, dan selama mengejar mereka lebih mudah ditembak kawan. **Kapal besar** berlabuh di sungai dan hanya bisa dibom; kameranya turun ke pandangan dari atas.
- **Kena tembakan** membuat pesawat oleng dan yang mengejar kembali ke sasarannya. Tidak pernah membuat gagal.
- **Aba-aba Cole** di detik 74: empat sampai enam kapal yang hanya bisa ditembak selama mengejar pemain. Tombol **Ulangi** tampil 14 detik. Kalau ditekan, tempat Cole menunggu ditandai dan ia menembak 3,5 kali lebih cepat di sana. Di pilot uji, gelombang itu habis dalam sekitar 17 detik kalau bertanya, dan 32 sampai 51 detik kalau tidak.
- **Pengalih** di detik 128: serangan besar ke hulu yang hampir tidak merusak. Bayu memindahkan semuanya ke hilir.
- **Gagal**: salah satunya terbungkus penuh. Titik ulang: menjelang aba-aba, dan menjelang serangan pengalih.
- **Bintang**: kerusakan baru terlihat, dan baru dihitung, di atas 25% terbungkus.
- Alamat uji: `?misi=3.5&langsung=1&dari=1`. `&latih=3.1` (langkah 3, bagian 1; `.2` = sesudah berhasil), `&sejak=30`, `&aba=4`, `&botol=6`, `&sauh=1`, `&tembak=0.6`, atau `&akhir=3` membekukan gambar.

### Alap Mk II (tempat uji berangin, dipakai misi 3.3 nanti)
Angka rasanya di `ALAP2_RASA` `src/story/m33/topan.ts`, anginnya di kolom `topan` `src/difficulty.ts`.

| | Sayap naik (tanpa burner) | Sayap rata (burner) |
|---|---|---|
| Kecepatan (m/detik) | 112 | 218 |
| Laju belok (rad/detik) | 1,12 | 0,46 |

| | Kadet | Pilot | Ace |
|---|---|---|---|
| Dorongan angin (m/detik) | 34 | 48 | 62 |
| Setengah lebar gerbang (m) | 46 | 38 | 32 |
| Tembakan | 2 | 3 | 4 |

- Sayap mulai turun di 126 m/detik dan rata di 196.
- Pelat menahan 55% angin saat menyala penuh. Nyalanya terang tetap: denyut pelan adalah tanda di cerita.
- Firasat: satu kilatan 0,6 detik, 1,5 detik sebelum musuh muncul. Tidak pernah beruntun.
- Tahan angin dan firasat hanya ada di 3.3. Sesudahnya pelat dilepas (`ALAP2_POLOS`).
- Alamat uji: `?misi=3.3-uji&langsung=1`, dengan `&jarak=1750`, `&kilat=0.55`, atau `&tembak=0.6` membekukan gambar.
### 2.4 Elang (disetujui 2026-12-25)
| | Kadet | Pilot | Ace |
|---|---|---|---|
| Jet pemain terbungkus setelah kena (kali) | 5 | 4 | 4 |
| Detik satu kapal besar membungkus feri penuh | 71 | 56 | 45 |
| Detik dikejar sampai Raka tertangkap | 38 | 28 | 20 |

- **Satu tugas per babak:** A melindungi kapal, B melindungi Raka, C pergi. Tugas dan satu meternya selalu tertulis di layar. Tiap babak adalah titik ulang.
- **Raka tertangkap** berarti babak B diulang. **Feri terbungkus** berarti babak A diulang.
- **Bintang kedua:** meter kapal dan meter Raka tidak pernah lewat separuh.
- **Adegan akhir Raka** tetap 3D.

### 3.6 Lumbung
Pesawat Walet serbu, sekitar 95 detik ditambah 18 detik Lumbung jatuh.

| | Kadet | Pilot | Ace |
|---|---|---|---|
| Benturan sampai jatuh | 5 | 4 | 3 |
| Lebar celah wajib miring | 17 m | 15 m | 13,5 m |
| Miring sendiri kalau lupa | ya | tidak | tidak |
| Detik di dalam sorotan sampai ketahuan | 2,6 | 1,7 | 1,1 |
| Ketinggian yang terlihat musuh | 150 m | 135 m | 120 m |
| Batu yang jatuh bersamaan | 1 | 2 | 3 |
| Misil untuk satu penopang | 2 | 2 | 3 |

- **Babak A, menyusup:** tiga kapal pengawas menyorot dasar ngarai. Meter Terlihat penuh = ketahuan, ulang dari awal. Lubang Jarum wajib miring.
- **Babak B, dikejar:** tiga tembakan bercincin bergantian dengan batu jatuh, dua longsor, dan dua pilar tumbang (naik melewatinya). Terlalu tinggi ditembaki dari bibir ngarai. Mateo meledakkan dinding yang menutup, lalu celah kedua wajib miring.
- **Babak C, naik:** jempol kiri menggeser jet dan bidikan, Misil saat terkunci. Penopang pertama terbuka. Dua berikutnya menutup pelindungnya bergantian (terbuka 2,8 / 2,2 / 1,9 detik; tertutup 1,5 / 1,8 / 1,9 detik). Lampu penopang terakhir bergerak di sepanjang lengkungnya, butuh satu misil lebih banyak, dan puing jatuh tiap 1,6 / 1,3 / 0,95 detik. Cahaya datang satu, lalu tiga, lalu dua belas sekaligus. Kalau belum habis, jet berputar dan naik lagi; yang sudah patah tetap patah.
- **Jatuhnya (25 detik, bisa dilewati):** miring 3 detik, turun, menyentuh gurun di detik 9, terseret sampai detik 17, lalu lentera.
- **Jatuh tiga kali** = gagal. Titik ulang: saat dikejar, tengah kejaran, bawah Lumbung.
- Alamat uji: `?misi=3.6&langsung=1&dari=1` (2 = tengah kejaran, 3 = naik). `&jarak=5000`, `&tembak=1.2&ke=2`, `&naik=4`, `&patah=1`, atau `&akhir=9` membekukan gambar.

### 4.1 Mesin yang Berbisik

Islandia, sungai lava di antara es, siang berawan amber. Pesawat: Alap Damar, tanpa senjata. Kode di `src/story/m41/`: `damar.ts` (aturan dan pilot uji), `es.ts` (jalur, gerbang, medan), `pemandangan.ts`, `main.ts`.

**Tujuan:** lewati gerbang uji sambil burnernya menyala. Gerbang hanya membaca jet yang damarnya menyala, dan lampunya padam kalau terlalu lama. Terbang pelan, terbang di atas gerbang, atau melepas burner di gerbang tidak dihitung.

**Tarikan:** selama burner menyala, mesinnya menarik jet ke kiri atau kanan. Condong sedikit ke arah yang sama (kotak hijau di meter) sampai penuh, lalu bawa pulang. Dibiarkan atau dilawan, Kendali habis dan jet berputar. Melepas burner menghentikan tarikan, tetapi memotong Kendali (Kadet 0,2, Pilot 0,44, Ace 0,52) dan tarikan berikutnya lebih cepat dan kuat. Tiga kali hilang kendali: gagal.

| Babak | Isi |
|---|---|
| 1 | Lava lurus, 8 gerbang |
| 2 | Semburan uap bergiliran, gerbang selang-seling kiri dan kanan |
| 3 | Celah es sempit, tarikannya datang berpasangan |
| 4 | Lari terakhir, mesinnya selalu hampir liar |

| | Kadet | Pilot | Ace |
|---|---|---|---|
| Gerbang yang harus terbaca tiap babak | 60% | 66% | 66% |
| Lebar kotak hijau | 0,12 sampai 0,85 | 0,15 sampai 0,72 | 0,2 sampai 0,6 |
| Tahan sampai tenang (detik) | 0,75 | 0,85 | 0,9 |
| Jeda antar tarikan, jinak lalu liar (detik) | 4,6 lalu 3 | 3,8 lalu 2,2 | 3,2 lalu 1,9 |

**Bintang:** uji selesai; tidak pernah hilang kendali; tidak pernah melepas burner (jeda di bawah 0,7 detik dimaafkan, dan latihan tidak dihitung).

**Radar:** satu titik tiap 5,2 detik burner, paling banyak 12. Tidak ada teks yang menjelaskannya; hanya Hana yang menghitung (4.1-10).

Alamat uji: `?misi=4.1&langsung=1&dari=1` (2 = celah es, 3 = lari terakhir). Bekukan gambar: `&jarak=9000`, `&tarikan=0.7&sesudah=4000`, `&latih=2&detik=1`, `&hilang=1&pilot=lawan`, `&akhir=2`.

## Fase 5
Angka per tingkat ada di `src/story/fase5/tingkat.ts`, bukan di `difficulty.ts`, supaya tidak berebut baris dengan sesi lain. Pilot ujinya terpisah: `node tools/uji-fase5.mjs [5.1 ...]`. Teks layarnya di `src/story/fase5/teks.ts`, papan dan tombol bersamanya di `src/story/fase5/alat.ts`.

### 5.1 Di Bawah Es
Retakan es 7,2 km yang dipakai dua kali: turun pelan, lalu keluar melawan waktu. Pesawat: Camar kutub. Aturan di `src/story/m51/es.ts`, dunia di `retakan.ts`.

| | Kadet | Pilot | Ace |
|---|---|---|---|
| Senggolan sampai jatuh, detik sampai pulih satu | 5, 10 | 4, 11 | 3, 15 |
| Laju turun, keluar (m/detik) | 98, 118 | 104, 130 | 106, 134 |
| Waktu keluar: modal, tambahan tiap suar (detik) | 32, 9,2 | 25, 9,2 | 19, 8,8 |
| Lebar celah wajib miring (m) | 23, miring sendiri kalau lupa | 21 | 18,5 |
| Tanda sebelum runtuh (detik) | 2,4 | 1,9 | 1,55 |
| Lingkaran di atas inti: jari-jari (m), lama ditahan (detik) | 17, 4,6 | 15, 5 | 12, 5,4 |
| Bayangan bongkah es di ruang inti sebelum jatuh (detik) | 1,9 | 1,6 | 1,45 |

- **Latihan** tiga langkah: berbelok, Miring, dan memasang suar pertama. Bisa dilewati, dan bisa diulang dari lembar misi.
- **Suar** (tombol Flare): lima tiang di jalan turun. Yang terpasang menambah waktu saat dilewati lagi waktu keluar, dan menjadi titik ulang sesudah jatuh. Terlewat bukan kegagalan.
- **Hewan kecil** membuka mata sekali, detik 2,1 sampai 5,1 adegannya. Bisa dilewati.
- **Mengangkat inti**: geser pesawat ke dalam lingkaran dan tahan, sambil didorong angin yang berputar.
- **Runtuhan** (`RUNTUH`), sembilan buah: es jatuh (pilih sisi), pilar tumbang (lewat atas), lengkung es melorot (lewat bawah), dinding runtuh (sisi yang tersisa). Penandanya menempel di bendanya; Ace tanpa penunjuk sisi aman.
- **Mulut retakan** menutup di ujung dan hanya muat kalau miring. Di Pilot dan Ace, tidak miring berarti jatuh.
- **Terbang tinggi** tidak bisa: di atas 98 m angin kutub menekan turun dan merusak, dan es yang jatuh lebih tinggi dari itu.
- **Gagal**: waktu habis, atau jatuh tiga kali. Tiap kali kehabisan waktu, percobaan berikutnya mendapat 6 detik lagi (paling banyak 24).
- **Bintang**: sisa waktu lebih dari 15 detik; semua suar terpasang tanpa jatuh.

| Pilot uji (tamat, rata-rata gagal) | Kadet | Pilot | Ace |
|---|---|---|---|
| Rapi | 8/8, 0 | 8/8, 0 | 8/8, 0 |
| Biasa: 0,14 detik terlambat | 8/8, 0 | 8/8, 0 | 8/8, 0,3 |
| Jempol: 0,28 detik terlambat | 8/8, 0,1 | 6/8, 1,8 | 0/8 |
| Kikuk: 0,42 detik terlambat | 6/8, 2 | 0/8 | 0/8 |
| Tidak miring | 8/8, tanpa bintang bersih | 0/8 | 0/8 |
| Terbang tinggi, atau diam | 0/8 | 0/8 | 0/8 |

Alamat uji: `?misi=5.1&langsung=1&dari=1` (1 = ruang inti, 2 = keluar). `&turun=3500`, `&hewan=3`, `&angkat=2`, `&keluar=1500`, `&runtuh=pilar&rt=1.5`, `&latih=2`, atau `&akhir=1` membekukan gambar.

### 5.2 Dua Front
Pemain memilih front di peta dunia, tanpa hitungan mundur, lalu pesawatnya. Tiap front misi utuh dengan dunianya sendiri; dunia yang tidak dipilih tidak dimuat. Mesin pertempurannya di `src/story/fase5/tempur.ts`, aturan tiap front di `m52/tembok.ts` dan `m52/terjun.ts`.

| Pesawat | Jelajah, burner (m/detik) | Belok (rad/detik) | Misil | Kondisi |
|---|---|---|---|---|
| Alap Mk II | 128, 205 | 0,98 | 4 | biasa |
| Walet serbu | 138, 222 | 1,12 | 3 | kurang 1 |
| Alap Damar | 126, 246 | 0,9 | 5 | biasa |

**Pilihan disimpan** di `pilihan()['5.2']` (`save.ts`) saat misinya tamat, menurut permainan terakhir: `{ front: 'tembok' \| 'airterjun', utuh }`. `tembok` = Togar selamat, `airterjun` = Kapten Laras selamat. Yang selamat ikut terbang di 5.3, dan untuk dibaca Fase 6. `utuh` = tidak ada kawan yang hilang di front itu.

| | Kadet | Pilot | Ace |
|---|---|---|---|
| Kena sampai terbungkus | 5 | 5 | 4 |
| Jeda tembakan (detik), peluang ganda | 3,6, 35% | 3,2, 50% | 3, 65% |
| Jeda terjangan pengejar, lama garisnya menyala (detik) | 8,5, 1,35 | 7, 1,15 | 6, 1 |
| **Tembok**: detik damar sampai gerbang kalau ketiga akarnya hidup | 105 | 96 | 88 |
| Detik kapal besar sampai di gerbang | 92 | 86 | 74 |
| Jarak menaruh suar (m) | 130 | 105 | 85 |
| Detik di dekat menara sampai regu menembak pengejar | 1,4 | 1,9 | 2,4 |
| **Air Terjun**: penjaga dan pengejar tiap celah | 2+1, 3+1, 5+1, 2+2 | 3+1, 4+1, 5+2, 2+2 | 3+1, 4+1, 6+2, 2+2 |
| Detik sampai kabutnya habis | 60 | 48 | 38 |

**Tembok Besar.** Latihan (terbang rendah, misil, dilindungi regu), lalu tiga babak yang masing-masing menjadi titik ulang:
- **Menara**: tiga gelombang. Asap merah dan penanda menunjukkan menara yang diserang dan berapa persen terbungkus. Terbang rendah di atas tembok dekat menara membuat regu Togar menembak pengejar.
- **Akar**: damar merambat dari ujung timur. Tiga akarnya ada di lereng di kaki tembok; makin sedikit akar, makin pelan rambatannya.
- **Kapal besar**: menuju gerbang. Terbang di atas punggungnya dan tekan Suar di tiga lubang nyala; tiap suar membuat semua menara menembak.
- **Gagal**: tiga menara terbungkus, atau gerbangnya. Paling tinggi 215 m di atas tembok (300 di babak akhir).

**Air Terjun.** Latihan (dekati Laras, bersihkan jalan, tekan Maju), lalu:
- Laras menunggu di dalam kabut dan hanya terbang kalau disuruh dengan tombol **Maju**. Di luar kabut, penjaga yang masih hidup membungkusnya. Kabut tempatnya menunggu menipis.
- **Celah panjang** dijaga terlalu banyak kapal: menembak tebing yang retak menumpahkan air dan membuat kabut baru.
- **Kapal besar** menutup mulut ngarai: tiga batu penahan sungai di atasnya dihancurkan, dan sungainya jatuh menimpanya.
- **Gagal**: pesawat Laras terbungkus penuh. Tiap sepertiga = satu kabin, dan satu kabin yang terbungkus menghilangkan bintang kedua. Dari atas bibir ngarai (268 m) kabut menutup semuanya, jadi tidak bisa menembak dari sana.

Akhirnya: suara front yang selamat, lalu suara front yang jatuh, sekitar 13 detik dan bisa dilewati.

| Pilot uji (tamat, rata-rata gagal) | Tembok: Kadet, Pilot, Ace | Air Terjun: Kadet, Pilot, Ace |
|---|---|---|
| Rapi | 8/8, 8/8, 8/8 | 8/8, 8/8, 8/8 |
| Biasa | 8/8, 8/8, 8/8 (0,3) | 8/8, 8/8, 8/8 (0,3) |
| Jempol: 0,28 detik terlambat | 8/8, 8/8, 3/8 (3,3) | 8/8, 8/8 (0,1), 2/8 (3,3) |
| Kikuk: 0,42 detik terlambat | 8/8 (0,1), 6/8 (2), 1/8 | 8/8 (0,5), 5/8 (2,9), 0/8 |
| Terbang tinggi, atau diam | 0/8 | 0/8 |

Alamat uji: `?misi=5.2&langsung=1&front=airterjun&pesawat=walet&dari=1`. Tanpa `front`, petanya terbuka. `&sejak=20`, `&tembak=0.6`, `&tanda=1`, `&tumpah=1.5`, `&latih=2`, atau `&film=2` membekukan gambar.
### 4.2 Tamu Tak Diundang

Amazon, fajar, di atas awan. Pesawat: Walet Damar. Kode di `src/story/m42/`: `sergap.ts` (aturan dan pilot uji), `tepui.ts`, `pemandangan.ts`, `main.ts`. Mengunci, misil, cincin, pengejar, dan gerak Cermin ada di `src/story/tempur.ts` dan `tempur-layar.ts`; misi tempur berikutnya memakai yang sama (kelas CSS `ms-lawan`).

1. **Pos:** tiga pos di puncak tepui, satu per satu. Yang ketiga membuka sendiri dan ternyata kosong.
2. **Penyergapan** (sesudah adegan 15 detik, bisa dilewati): tiga serangan, masing-masing mengejar kawan yang berbeda. Meter kawan naik selama ada pengejarnya. Meter penuh: ia tersangkut damar sebagian, mundur, dan kembali sesudah serangannya habis. Dua kawan: gagal.
3. **Cermin, 90 detik:** bergantian di belakang (menembak), di depan (bisa ditembak, selalu menghindar), dan terbang sejajar. Kena tidak menggagalkan misi, tetapi hitungannya mundur 8 detik dan bintang ketiga hilang.
4. **Keluar:** celah di balik air terjun terbesar, bertanda.

| | Kadet | Pilot | Ace |
|---|---|---|---|
| Misil untuk satu pos | 1 | 2 | 2 |
| Detik sampai kawan tersangkut | 42 | 29 | 27 |
| Cincin Cermin lebih lambat | 2 kali | 1,7 kali | 1,45 kali |

**Bintang:** selesai; tidak ada kawan yang terbungkus; tidak pernah kena Cermin.

Alamat uji: `?misi=4.2&langsung=1&dari=1` (penyergapan) atau `dari=2` (Cermin). Bekukan: `&sim=20`, atau `&tunggu=jebakan|balut|datang|cincin|depan|jajar|celah|selesai&lagi=2`.

### 4.3 Cermin

Salar de Uyuni, senja. Pesawat: Alap Damar. Kode di `src/story/m43/`: `duel.ts` (aturan dan pilot uji), `pemandangan.ts` (langit terbalik dan kembaran jet), `main.ts`. Tidak ada gagal, titik ulang, atau musik.

| Babak | Lama | Isi |
|---|---|---|
| Datang | 5 detik | Komposisi yang sama dengan kemunculannya di 4.2 |
| Saling mengukur | 34 detik | Bergantian di belakang dan di depan; ia selalu membuka ke kiri dulu |
| Meniru | 30 sampai 80 detik | Empat misil. Ia menirukan belokan, tanjakan, dan roll dengan jeda 0,5 detik; selama ikut roll ia tidak bisa menghindar |
| Misil habis | 13 detik | Kendali makin lurus ke matahari |
| Kokpit | 11 detik | Ia terbalik tepat di atas. Cincin paling lambat, dan berhenti sendiri. Roll boleh, tidak juga boleh |
| Salam | 11 detik | Ia menggoyangkan sayap; pemain bisa membalas |

**Bintang:** duel selesai; mengenai sayapnya sekali; membalas salam. Petunjuk memancing muncul di detik ke-5, 13, dan 32 (Kadet), makin lambat di tingkat lain. Kena tembakan hanya melambatkan jet.

Alamat uji: `?misi=4.3&langsung=1&dari=ukur` (juga `tiru`, `habis`, `atas`, `pergi`, `salam`). `&sim=3` membekukan gambar; `&sampai=tiru&sim=4` memainkannya sampai babak itu dulu.

### 5.3 Pintu Langit
Amber Wing naik bersama armada gabungan. Aturan di `src/story/m53/naik.ts`, angka di `NAIK` (`src/story/fase5/tingkat.ts`), gambar di `gambar-langit.ts`. Jet terbang di dalam koridor yang naik sendiri; pemain mengatur letaknya. Jadi menepi atau terbang tinggi bukan jalan keluar.

Tiap lapis menjalankan urutan gelombang di `NASKAH`, dengan jeda napas pendek di antaranya. Lapis selesai kalau urutannya habis, bukan karena waktunya lewat.

| Lapis | Gelombang | Bahayanya sendiri |
|---|---|---|
| Badai | formasi V, Zainab dikejar, penyerbu, formasi silang | petir, dan angin sesudah gelombang kedua |
| Lautan awan | pemintal, Hana dikejar, jepitan, yang selamat dari 5.2 dikejar, pemintal | tirai damar dengan satu celah |
| Batas udara | penyerbu, Cole dikejar, jepitan, penyerbu | kendali licin dan pecahan es |
| Simpul perisai | formasi dan penyerbu bergantian | meternya turun kalau jet keluar dari simpul |

| | Kadet | Pilot | Ace |
|---|---|---|---|
| Kena sampai inti tua lepas | 5 | 5 | 4 |
| Kapal per formasi di tiga lapis | 3, 3, 3 | 4, 4, 4 | 4, 5, 5 |
| Pengejar di empat kejaran | 2, 2, 2, 3 | 2, 2, 3, 3 | 2, 3, 3, 3 |
| Detik garis penyerbu menyala | 1,3 | 1,05 | 0,9 |
| Misil untuk pemintal, lebar celah tirainya (m) | 6, 78 | 8, 66 | 9, 60 |
| Jeda napas antar gelombang (detik) | 1,8 | 1,3 | 1 |
| Simpul perisai: jari-jari (m), lama ditahan (detik) | 30, 8 | 26, 9 | 23, 10 |

- **Penyerbu** tidak bisa dihindari dengan Roll: menepi dari garisnya, atau tembak selagi masih menandai.
- **Kawan yang tidak ditolong** tertinggal, bintangnya hilang, lalu menyusul di depan perisai.
- **Titik ulang** di tiap lapis dan di depan perisai. Dua kondisi inti kembali di tiap lapis di Kadet, satu di Pilot dan Ace.

### 5.4 Jantung
Amber Wing di dalam kapal utama. Babak A dan C di `src/story/m54/jantung.ts`, duelnya di `duel.ts`, angka di `DUEL54` (`src/story/fase5/tingkat.ts`), gambar di `gambar-jantung.ts` dan `langit-biru.ts`, kredit cadangan di `kredit.ts`.

- **Babak A, lorong** (sekitar 50 detik): tanpa hati dan tanpa bahaya. Penjaga bisa ditembak, tetapi permainan tidak menyuruh.
- **Babak B, duel** di dalam bola berjari-jari 1.176 m. Jantung dikurung sembilan kelopak; tiap putaran tiga kelopak, terpisah 120 derajat, harus dipecahkan. Satu daur biasanya:
  1. **Ia di ekor pemain** (kaca spion): cincin dari belakang, jawab dengan Roll. Belok tajam sampai ia terlepas. Putaran 2 dan 3 harus berganti arah satu dan dua kali. Kalau dibiarkan terlalu lama, ia menerjang.
  2. **Kejar**: ia berbelok-belok dan membalas tembakan. Sekali Roll, sebentar ia tidak bisa Roll lagi, jadi misil pertama memancing dan misil kedua mengenai. Di putaran 2 ia juga menirukan Roll pemain, jadi Roll pun bisa memancingnya.
  3. **Goyah**: selama beberapa detik kelopak tidak dijaga. Jantung membalas dengan cakram cahaya setinggi pemain: naik atau turun.
  4. Kalau tidak kena juga, ia menutupi kelopak (misil ke sana ditepis), atau di putaran 3 menyeberang ke balik Jantung dan menerjang lewat celahnya.
- **Latihan** empat langkah di awal putaran pertama: Roll, belok tajam, dua misil, kelopak. Tidak merusak apa pun.
- **Babak C**: cincin yang tidak mengecil, salam kiri, kanan, kiri, dan tombol Misil. Tombolnya baru bisa ditekan sesudah satu salam penuh (4,4 detik). Tidak ada batas waktu.
- **Akhir**: `pilih('5.4', { biru: true, lembut })`; `lembut` = tidak menembak satu pun penjaga. Dari situ layar judul memakai tema `biru`. Kalau halaman manganya ada, penutup dan kreditnya versi bergerak, dan adegan langit 3D hanya tampil saat misinya diulang.

| | Kadet | Pilot | Ace |
|---|---|---|---|
| Kena sampai gugur, yang kembali tiap putaran | 5, 2 | 5, 1 | 5, 1 |
| Cincin tiap serangan di putaran 1, 2, 3 | 1, 2, 2 | 2, 2, 3 | 2, 3, 3 |
| Seberapa tajam belokannya (0 sampai 1), detik per ruas | 0,42, 1,3 | 0,5, 1,7 | 0,6, 1,85 |
| Detik ia menempel sebelum menerjang | 6 | 5,2 | 4,1 |
| Detik ia dikejar sebelum berganti siasat | 10,5 | 9 | 7 |
| Tajam belokannya, detik antar belokan | 0,78, 1,95 | 1, 1,5 | 1,25, 1,05 |
| Detik sampai ia bisa Roll lagi | 2,8 | 2,05 | 1,65 |
| Detik goyahnya di putaran 1, 2, 3 | 8,8, 7,8, 7,3 | 6,8, 6, 5,6 | 6,4, 6, 5,7 |
| Detik tanda terjangan, tanda cakram | 1,3, 1,2 | 1,2, 0,95 | 0,98, 0,82 |
| Tinggi cakram (m), cakram sesudah tiap kelopak di putaran 1, 2, 3 | 60, 1, 1, 2 | 72, 1, 2, 2 | 80, 2, 2, 3 |
| Detik antar cakram selagi ia goyah | 2,1 | 2 | 1,3 |

- **Titik ulang** di tiap putaran. **Bintang** (disembunyikan sampai tamat): tamat, tidak menembak siapa pun di lorong, kena paling banyak lima kali.

#### Sebelum dan sesudah dibuat lebih sulit
Pilot uji, rata-rata 8 permainan. Sepi = bagian waktu tanpa apa pun yang harus dikerjakan. Biasa = pemain wajar, jempol = 0,45 detik terlambat.

| | Kena | Gugur | Lama (detik) | Sepi | Musuh jatuh |
|---|---|---|---|---|---|
| 5.3 Kadet, biasa | 0 jadi 0,8 | 0 jadi 0 | 146 jadi 143 | 36% jadi 8% | 6 jadi 43 |
| 5.3 Kadet, jempol | 0 jadi 3 | 0 jadi 0 | 146 jadi 148 | 36% jadi 7% | 6 jadi 44 |
| 5.3 Pilot, jempol | 1,6 jadi 5,9 | 0 jadi 0,3 | 150 jadi 209 | 29% jadi 4% | 8 jadi 54 |
| 5.3 Ace, biasa | 1,3 jadi 4,9 | 0 jadi 0,3 | 155 jadi 217 | 24% jadi 3% | 10 jadi 56 |

Duel 5.4 disetel dua kali: pertama dibuat lebih sulit dan ramai, lalu sesudah dimainkan pemiliknya, Kadet dilonggarkan sedikit dan Ace dipersulit. Rata-rata 16 permainan, gugur / kena. "Manusia" dan "pemula" meniru jempol di HP: geserannya tidak penuh, bidikannya lambat dan goyang, bingung sebentar tiap keadaan berganti, dan kadang salah arah.

| Pilot uji | Kadet lama, sekarang | Pilot (tetap) | Ace lama, sekarang |
|---|---|---|---|
| Biasa | 0 / 0,7, jadi 0 / 0,3 | 0 / 2,1 | 0,3 / 4,4, jadi 1 / 9,9 |
| Jempol | 0 / 2,1, jadi 0 / 0,3 | 0,4 / 4,9 | 1,3 / 11, jadi 2,7 / 18,6 |
| Manusia | 0,2 / 6,4, jadi 0 / 2,9 | 2,3 / 17 | 6 / 34, jadi 7,6 / 40 |
| Pemula | 5,4 / 33,6, jadi 1,2 / 12,6 | 8 / 41 | 8 / 40, jadi 8 / 41 |

Di Kadet, dua pertiga kenanya datang dari cakram cahaya, jadi itu yang paling dilonggarkan: lebih tipis, lebih jarang, dan tandanya lebih awal.

Uji: `node tools/uji-fase5.mjs 5.3 5.4`. Gambar beku: `?misi=5.4&langsung=1&dari=0..4&fase=duel&pola=depan&lagi=1`, `?misi=5.3&langsung=1&dari=0..3&sejak=4&jenis=baris`.

## Cutscene yang menunggu pemain
Diatur di `src/story/henti.ts`, letaknya dicari dari kalimat narator.

| Cutscene | Berhenti | Tombol |
|---|---|---|
| 6.0 | sesudah "Radionya ia biarkan menyala." | Buka kokpit |
| 6.5 berpamitan | sesudah Zainab, Hana, Mayor Wulan, Marsekal, dan Sekar | Siap? (lima kali) |
| 6.5 akhir "Penjaga" | di ujung | Siap? |
| 6.5 akhir "Siap" | amber tanpa suara, 8 detik | tanpa tombol, jalan sendiri; sentuhan mempercepat |

Sentuhan di layar tetap melompat ke panel berikutnya, tetapi tidak melewati tombol. **Lewati** tetap melewati seluruh cutscene. Tulisan yang digambar game di atas panel (hitungan 6.0, jawaban 6.3) ada di `src/story/hitungan.ts`.
