# 15 gambar dibandingkan dengan lembar desain (2 Januari)

Agus: "banyak sekali kondisi tidak proporsional dan tidak konsistem denagn bentuk pesawat maupun desigb karakter nya ... secara fisika banyak yg tidak natural cara memposisikannya". Tidak ada yang masuk CX sebelum cara baru (gambar 8) disetujui.

| No | Keputusan | Alasan terhadap lembar desain | Dasar dari cutscene |
|---|---|---|---|
| 1 Prolog | Pertahankan | Ibu, anak, satu sepatu, dan kapal cocok | |
| 2 Awan abu | Pertahankan | Bentuk Alap dari belakang cocok dengan model game: dua mesin bulat, dua sirip, sayap dan sayap ekor | |
| 3 Balkon | Ulang, digambar bebas (v6) | Kokpit seperti bak mandi, Gilang berbaring dan menjangkau dari dalamnya, badan jet bukan Alap, helmnya polos padahal bergaris merah berkaca bening | 2.1-tengah `halaman-mendekat`, panel besar bawah, dan `halaman-puncak`, panel besar |
| 4 Laguna | Pertahankan | Kepala lonjong, tubuh kaca, cahaya dada cocok. Catatan: Penjaga berdiri dengan kaki bersilang dan anak meringkuk; di cutscene Penjaga berlutut dan anak merentangkan tangan | 2.3-tengah `halaman-desa-gabungan`, panel kiri bawah, kalau ingin diulang |
| 5 Menoleh | Ulang, digambar bebas; angle A, B, atau C | Panel instrumen di dinding samping, dua batang di belakang kepala, badan Alap seperti kotak | 2.1-tengah `halaman-berangkat`, panel pertama (kokpit dari belakang bahu) |
| 6 Jalan layang | Pertahankan | Bayu, Togar, dan kain merah di tangan kiri cocok | |
| 7 Lumbung | Pertahankan | Piringan, perut berlubang, dan tiang patah cocok; jet hanya siluet | |
| 8 Cermin | Ulang, digambar bebas (v3) | Baju, helm, sarung tangan Raka tidak ikut lembar; kubah seharusnya madu; badan di luar kursi | 4.3 `halaman-dekat-1-gabungan`, panel kelima |
| 9 Telapak Rosa | Sudah dirapikan tanpa CX: `plat-09-telapak-rosa-v2.png` | Dulu jetnya ramping dan Mateo kurus. Sekarang jetnya model `mateo` dari game (gemuk, satu warna jingga, kerah putih, mulut mesin berbilah lurus), kanopinya terbuka dan kosong; Mateo 1,32 kali lebih lebar | `alat/tata/rapikan_09.py` |
| 10 Lorong jantung | Sudah dirapikan tanpa CX: `plat-10-lorong-jantung-v2.png` | Keempat jet diganti model game: Amber Wing (tanpa roda dan rumahnya, yang tidak ada di lembar terbang), Cole (mulut mesin berbilah lurus), Hana, Zainab. Penjaga dan lorongnya tidak berubah | `alat/tata/rapikan_10.py` |
| 11 Satu lampu | Sudah dirapikan tanpa CX: `plat-11-satu-lampu-v2.png` | Baju Raka kini sisik toska dengan garis cahaya di dada, sarung tangan, helm toska dengan visor retak (bab 30), mulutnya garis datar. Orang lain tidak berubah | `alat/tata/rapikan_11.py` |
| 12 Geladak Teratai | Pertahankan | Kapal dan kapal selam cocok | |
| 13 Dua lingkaran | FINAL (disetujui Agus 2 Jan), `cetak/plat-13-dua-lingkaran-cetak.png` | Leher Penjaga terputus | 2.3-tengah `halaman-desa-gabungan`, panel kiri bawah (Penjaga berlutut); 6.3 `persimpangan`, panel pertama |
| 14 Ibu | Pertahankan | Ibu dan Bayu cocok; kain polos dan tanpa kerudung mengikuti bab 37 | |
| 15 Tiga ketukan | Ulang, digambar bebas (v2) | Kokpit tanpa panel instrumen dan sabuk, kursi melenceng dari badan, Cole terlalu besar untuk kokpitnya, kubah ganda Pipit jadi satu gelembung | 6.5 `halaman-cahaya`, baris tengah |

Jumlah: 7 dipertahankan, 3 dirapikan tanpa CX, 5 diulang.

## Cara baru, diuji di gambar 8

- Kedua jet dari model game (`alap2`, `cermin`), bukan balok. Letaknya dihitung supaya tidak bertabrakan: jarak terdekat 0,39 m. Supaya sayapnya tidak bersentuhan, kapal Cermin 1,9 m lebih maju.
- Kokpit dibuat sekali dalam ukuran asli dan bisa dipakai ulang (`kokpit()` di `alat/tata/cermin_asli.py`): kursi, sandaran, panel di depan pilot, konsol samping, tongkat di antara lutut, sabuk.
- Kepala Bayu diambil langsung dari panel 4.3 yang disetujui. Pose Raka mengikuti panel itu, dengan jari ke bawah karena ia terbalik; syalnya jatuh ke arah Bayu.
- Lembar Raka memperlihatkan kaca helm yang retak. Itu baru terjadi di bab 30, jadi di gambar 8 kacanya utuh.
- Putaran kedua: kamera lebih dekat, kedua tubuh utuh dari pinggul sampai helm, kedua kubah satu gelembung madu tanpa bingkai, telapak kiri Raka sejajar dan menempel di kaca, matahari kecil di kiri. Hidung kedua jet terpotong tepi kanan.
- Prompt pendek: `manga/novel/plat-08-cermin-v2-prompt.txt`, lima acuan. Belum masuk antrean.
- Versi B dari panel cutscene 4.3 yang diperluas: `manga/novel/plat-08-cermin-b-prompt.txt`, acuan utama `acuan-gabungan/08-panel-43.png`. Belum masuk antrean; menunggu pilihan Agus antara A dan B.

## Gambar 3 dari panel cutscene

- `manga/novel/tata-letak/plat-03-cutscene.png`: ibu, pagar, pot, dan damar di kaki dari 2.1-tengah `halaman-mendekat`; kepala dan helm Gilang dari `halaman-puncak`; gedung dan ombak dari gambar CX yang lama; jet dari model `alap` dengan kokpit lengkap, berguling 35 derajat ke arah ibu. Dua sirip berujung kuning, mulut udara berbilah lurus.
- Putaran ketiga: gulingan jet 35 derajat dan dilihat dari depan samping, jadi kubahnya satu gelembung. Gilang duduk tegak di bawahnya (sebelumnya tampak berbaring di lubang panjang), kepala dari `halaman-puncak`, telapak kiri dari `halaman-reaksi`, di samping tangan ibunya. Damar menelan mulut udara bawah dan sayap dekat.
- Prompt: `manga/novel/plat-03-balkon-v5-prompt.txt`, empat acuan. Belum masuk antrean.

## Gambar 5 dari jet asli dan lembar desain

- `manga/novel/tata-letak/plat-05-cutscene.png`: jet, kokpit, dan boneka Bayu dari model, kamera di samping kiri kokpit; topi, tengkuk, kerah, dan lengan dari `bayu.png` tampak belakang; armada, asap, laut, dan feri dari gambar CX yang lama; jet Raka dari model `alap` dengan ujung sirip merah.
- Putaran kedua: dada hanya berputar 38 derajat dan sisanya di leher, pinggul menempel di bantalan, punggung di sandaran, lengan kiri satu utuh. Putaran pertama memakai punggung penuh dari panel 2.4, jadi pinggangnya terpuntir.
- Tangan kiri berbalut kain merah di tuas, tanpa spion, panel instrumen di depan pilot. Ujung sirip jet Bayu jingga amber.
- Prompt: `manga/novel/plat-05-menoleh-v2-prompt.txt`, empat acuan. Belum masuk antrean.

## Gambar 13 dari panel cutscene

- `manga/novel/tata-letak/plat-13-cutscene.png`: Penjaga yang berlutut dari 2.3-tengah `halaman-desa-gabungan`, leher dan bahunya utuh; hanya lengan kanannya (yang jauh) diturunkan di siku supaya satu jarinya menyentuh salju. Salju, warga, dan Bayu dari gambar CX versi pertama.
- Lingkaran Bayu tetap penyok; lingkaran Penjaga bulat sempurna dengan celah kecil di ujung jarinya.
- Prompt: `manga/novel/plat-13-dua-lingkaran-v2-prompt.txt`, empat acuan. Belum masuk antrean.

## Cara yang berlaku sejak 2 Januari 18:30 WIB

Agus menolak balkon v5: "Referensi terlalu memaksa menggunakan bahan yg ada, bukan sebagai panduan pose, gaya retro asli dan efek dramatis, cinematic epic nya jadi hilang sama sekali".

- Tata letak tempelan tidak lagi diberikan ke CX. Panel cutscene dan lembar desain hanya panduan pose dan identitas.
- Cover retro menjadi ukuran mutu. Prompt menulis momen, kamera, cahaya, dan gerak, lalu daftar pendek fakta yang harus benar.
- Prompt: `manga/novel/plat-08-cermin-v3-prompt.txt`, `plat-15-tiga-ketukan-v2-prompt.txt`, dan `plat-05-menoleh-v3-a|b|c-prompt.txt` (satu saja yang dipakai, sesudah Agus memilih angle dari `tata-letak/plat-05-tiga-sketsa.png`). Semuanya belum masuk antrean; menunggu penilaian Agus atas balkon v6.
