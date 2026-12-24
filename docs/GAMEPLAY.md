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
