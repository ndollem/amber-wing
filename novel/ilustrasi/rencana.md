# Rencana gambar novel Amber Wing

Tujuan: novel dicetak sebagai buku yang kelihatan profesional. Semua gambar memakai satu gaya piksel dan satu ukuran piksel, supaya terasa satu buku.

Ringkas: 1 sampul, 6 gambar baru satu halaman penuh, dan 42 gambar yang diambil langsung dari manga. CX hanya membuat 7 gambar.

## Ukuran cetak

- Buku 14 x 20 cm, potongan lebih 3 mm di setiap sisi, 300 dpi. Kotak teks kira-kira 110 x 160 mm.
- CX hanya memberi 1024 x 1536 (tegak). Dipotong atas dan bawah sekitar 45 piksel menjadi 1024 x 1445, lalu diperbesar tepat dua kali tanpa dihaluskan: 2048 x 2890 piksel untuk halaman 146 x 206 mm. Hasilnya sekitar **356 dpi, cukup untuk satu halaman penuh dan untuk sampul**.
- Satu piksel seni tercetak sekitar 0,29 mm: kotaknya halus tetapi masih terlihat. Kalau kisi piksel CX tidak rata, dirapikan lewat kode sebelum diperbesar.
- Gambar manga dipakai dengan skala yang sama persis (1 piksel berkas = 0,143 mm). Karena itu satu panel cukup untuk gambar kecil sampai selebar halaman, bukan untuk satu halaman penuh.
- Wajah, tangan, dan benda penting: paling dekat 10 mm dari tepi potong, dan 15 mm dari sisi jilid. Sudah ditulis di setiap prompt.
- Berkas utama berwarna. Setiap gambar baru dirancang dengan beda terang dan gelap yang jelas, supaya tetap terbaca kalau isi buku dicetak hitam putih. Jingga, amber, dan ungu aman di cetak; biru dan hijau bab 29, 35, 37 perlu dilihat di contoh cetak.

## Sampul

Depan: Bayu dan Pipit di tepi laut waktu senja, dan jauh di bawah air ada cahaya warna teh yang belum ia lihat. Tidak ada Raka, Penjaga, kapal, atau langit biru, jadi tidak membocorkan apa pun.

- Sepertiga atas sengaja gelap dan kosong untuk logo resmi (`manga/logo/resmi/paket/logo/warna-6516.png`, dipasang lewat kode, lebar sekitar 112 mm). Logonya krem, kuning, dan jingga, jadi butuh ungu gelap di belakangnya.
- Bawah: tempat tenang untuk nama penulis.
- **Menyambung ke punggung dan belakang:** langit, garis cakrawala, dan laut berjalan terus ke kiri. Jalur kiri gambar depan hanya berisi itu. Punggung buku: langit dan laut yang sama, judul kecil, lambang sayap. Sampul belakang: laut kosong, cahaya teh yang sama jauh lebih kecil di bawah, tempat ringkasan cerita di langit, dan barcode di air gelap kanan bawah.
- Punggung dan belakang dibuat lewat kode dari warna dan pita langit gambar depan, sesudah gambar depan disetujui. CX hanya kalau sambungannya tidak bagus.
- Tebal punggung baru pasti sesudah jumlah halaman final (perkiraan 320 sampai 340 halaman, sekitar 20 mm, tergantung kertas).

## Gambar baru dari CX, kerjakan satu per satu

Sampul dulu sebagai contoh gaya. Yang lain menunggu sampul disetujui. Semuanya tegak, satu halaman penuh tanpa bingkai.

| No | Bab | Prompt | Kalimat | Kenapa |
|---|---|---|---|---|
| 1 | Sampul depan | `manga/novel/cover-prompt.txt` | sampul | gambaran seluruh buku tanpa membocorkan apa pun; cahaya teh di bawah air sudah ada sejak prolog |
| 2 | Prolog | `manga/novel/prolog-topi-prompt.txt` | Ia memasangkan topi itu ke kepala anak itu, menarik kedua telinganya ke bawah, dan mengancingkan talinya di dagu dengan jari yang cekatan sekali. | asal topi Bayu. Semua gambar prolog yang ada memperlihatkan anak itu tanpa topi, dan Pak Saleh belum pernah digambar |
| 3 | 11 | `manga/novel/bab-11-jalan-layang-prompt.txt` | berteriak ke arah kota yang diam, "Nggak apa-apa, Lang!" | adegan baru di novel, belum ada gambarnya; satu-satunya gambar Bayu dan Togar berdua |
| 4 | 23 | `manga/novel/bab-23-menyeberang-prompt.txt` | Di bawah sana, jauh di dalam air, dalam sekali, sesuatu yang sebesar kampung menyala dengan warna teh. | adegan baru di novel; titik balik, mereka sadar tidak takut |
| 5 | 34 | `manga/novel/bab-34-persimpangan-prompt.txt` | seperti anak yang meniru huruf pertama, ia menggambar sebuah lingkaran di sebelahnya. | manusia dan Penjaga pertama kali saling mengerti; belum ada gambar mereka berdua |
| 6 | 34 | `manga/novel/bab-34-tambang-garam-prompt.txt` | "Ini nggak rusak, Bu," katanya. "Ini lingkaran." | teka-teki seluruh buku terjawab lewat sebuah pola cahaya yang sulit dibayangkan dari kata saja |
| 7 | 38 | `manga/novel/bab-38-tiga-ketukan-prompt.txt` | Ia mengetuk kaca itu dengan buku jari. | akhir "Jaga Malam"; wajah Bayu tanpa kacamata, dan dua kokpit bersentuhan |

Letak: halaman kanan, menghadap teks adegannya. Gambar bab 37 dan 38 tidak boleh berhadapan atau tembus pandang satu sama lain: mulai setiap akhir cerita di halaman kanan.

Prompt dan hasilnya ada di `manga/novel/`, bukan di folder ini, karena antrean CX hanya menerima berkas di dalam `manga/`.

## Gambar yang diambil dari manga

Lihat semuanya sekaligus di `pilihan-manga.png`. Angka panel = baris.urutan. Garis panel yang miring dipertahankan sebagai ciri buku ini; sisa panel tetangga dibuang waktu tata letak. Gambar "selebar teks" dipotong di sisi yang kosong. Kalau gambarnya untuk adegan di tengah bab, ia tidak dipakai sebagai pembuka, supaya tidak mendahului cerita.

| Bab | Berkas di `manga/` (branch codex/manga) | Panel | Potongan x0,y0,x1,y1 | Ukuran cetak | Letak | Kalimat | Kenapa |
|---|---|---|---|---|---|---|---|
| Prolog | `fase-1/0-prolog/utuh-2.png` | 1.3 | 1027,6,1528,337 | kecil, 71 x 47 mm | di samping kalimat | Jauh di bawah kakinya, di tempat yang mestinya paling gelap, ada yang menyala. | pertanyaan besar novel ini, dilihat dari mata anak itu. Catatan: sepatunya bertali, di teks nanti disebut bergesper; talinya bisa dijadikan gesper lewat kode |
| 1 | `fase-1/1.1/lembar-5.png` | 3.2 | 470,706,1050,1004 | kecil, 83 x 43 mm | di samping kalimat | Mereka meminumnya menghadap laut. | awal persahabatan Bayu dan Sekar; kembar dengan gambar bab 31 |
| 2 | `fase-1/1.2/halaman-gudang.png` | 3.2 | 265,645,1139,1007 | selebar teks, 110 x 52 mm | di samping kalimat | Lalu satu yang amber, di paling bawah. | menjelaskan papan nilai dan arti amber. Catatan: lampu ambernya di ujung kanan, di teks paling bawah |
| 3 | `fase-1/1.3/halaman-langit.png` | 2.1 | 23,315,596,677 | kecil, 82 x 52 mm | di samping kalimat | "Tiga lawan satu, biar kamu cepat pintar." | memperlihatkan jarak satu jet dan tiga pengejarnya |
| 4 | `fase-1/1.4/halaman-malam.png` | 1.1 | 21,21,838,489 | selebar teks, 110 x 67 mm | pembuka bab | tidak ada bulan, tidak ada kaki langit, cuma dua baris lampu landasan dan bau hujan yang tidak jadi turun. | suasana seluruh bab |
| 5 | `fase-1/1.5/halaman-hujan.png` | 2.1 | 22,374,572,686 | kecil, 78 x 45 mm | di samping kalimat | yang terlihat cuma dua bayangan yang sama besar. | gambarnya persis kalimat itu |
| 6 | `fase-1/1.5/halaman-hormat.png` | 2.1 | 24,375,968,705 | selebar teks, 110 x 47 mm | di samping kalimat | Lalu sepuluh orang, lalu mereka semua. | puncak bab, dilihat dari belakang kepala Bayu |
| 7 | `fase-2/2.1/halaman-bayangan-gabungan.png` | 1.2 | 500,17,1518,452 | selebar halaman, 146 x 62 mm | pembuka bab | Benda itu memenuhi langit dari tepi ke tepi. | ukuran kapal itu sulit dibayangkan tanpa gambar |
| 8 | `fase-2/2.2/halaman-ikan-gabungan.png` | 1.1 | 22,21,1093,404 | selebar halaman, 146 x 55 mm | di samping kalimat | Pelan. Ikan itu keluar dari persembunyiannya yang payah dan datang melihat. | jeda yang hangat di tengah perang. Catatan: ikannya dekat sekali dengan kaca, jadi tampak besar |
| 9 | `fase-2/2.3-tengah/halaman-desa-gabungan.png` | 3.1 | 16,667,654,1008 | kecil, 91 x 49 mm | di samping kalimat | Lalu tubuhnya yang panjang itu menekuk, pelan, pelan sekali, sampai kepalanya sejajar dengan kepala anak itu. | pertama kali pembaca melihat Penjaga; kunci untuk bab 28 dan 34. Catatan: di teks tangan anak itu memegang hidung, di gambar terentang |
| 10 | `fase-2/2.4/halaman-pinjaman-gabungan.png` | 2.1 | 21,346,483,643 | kecil, 66 x 42 mm | di samping kalimat | Ia akan berhenti menunggu kalau sudah sebesar jarum. | perpisahan dengan pulau, tanpa memperlihatkan Raka |
| 11 | `fase-3/3.0/halaman-surat-gabungan.png` | 1.1 | 18,14,661,347 | kecil, 92 x 48 mm | pembuka bab | Kemudian ia meremas kertas itu dan menambahkannya ke gundukan di samping kakinya | wajah Mayor Wulan di malam surat itu |
| 12 | `fase-3/3.1/halaman-kapten-gabungan.png` | 1.1 | 21,18,855,355 | selebar teks, 110 x 48 mm | di samping kalimat | Tidak ada dua yang sama. | kelima jet skuadron dalam satu gambar. Catatan: WARNA BEDA: jet Cole di teks merah tua, di game dan semua gambar biru. Lihat bagian "Yang perlu dicocokkan" |
| 13 | `fase-3/3.2/halaman-fjord-gabungan.png` | 2.1 | 22,367,947,682 | selebar teks, 110 x 45 mm | pembuka bab | di dermaga itu mereka sudah melewatinya. | urutan orang dan jaraknya persis teks |
| 14 | `fase-3/3.3/halaman-lembah.png` | 2.1 | 17,417,1520,1012 | selebar halaman, 146 x 85 mm | di samping kalimat | Dan jauh di utara, di balik tirai hujan, sebuah lembah menyala. | satu gambar sunyi sesudah pertempuran |
| 15 | `fase-3/3.4/halaman-subuh-gabungan.png` | 2.4 | 1067,354,1521,655 | kecil, 65 x 43 mm | pembuka bab | berjalan ke ujung geladak dan duduk, agak ke belakang, di tempat orang duduk kalau ia tidak yakin diundang. | awal hubungan Zainab dan Bayu |
| 16 | `fase-3/3.5/halaman-tenda-gabungan.png` | 1.1 | 18,16,510,369 | kecil, 70 x 50 mm | pembuka bab | begitu tetesan itu memantul di meja ia memercik ke dua arah dengan adil. | benda kecil yang menjadi inti bab |
| 16 | `fase-3/3.5/halaman-api-gabungan.png` | 1.1 | 14,17,617,361 | kecil, 86 x 49 mm | di samping kalimat | Mereka duduk rapat, lutut bertemu lutut | satu-satunya gambar seluruh skuadron bersama. Catatan: Sekar di ujung, di luar gambar |
| 17 | `fase-3/3.6/halaman-ngarai-gabungan.png` | 1.1 | 13,12,856,347 | selebar teks, 110 x 48 mm | pembuka bab | Mereka berdiri berlima di bibir ngarai, dan tidak ada yang bisa berkata apa-apa selama kira-kira satu menit. | luasnya ngarai; kapalnya sengaja belum terlihat |
| 18 | `fase-4/4.1/halaman-senandung-gabungan.png` | 3.1 | 18,684,819,1010 | selebar teks, 110 x 47 mm | di samping kalimat | Di bawah telapak tangannya, logam itu berdenyut seperti punggung orang yang sedang tidur. | menjelaskan mesin yang bernapas |
| 19 | `fase-4/4.2/halaman-dekat-1-gabungan.png` | 1.1 | 12,10,869,365 | selebar teks, 110 x 51 mm | pembuka bab | Roti itu dibagi dua belas | enam pilot muda masih lengkap; tidak membocorkan akhir bab |
| 20 | `fase-4/4.3/halaman-dekat-1-gabungan.png` | 2.2 | 610,353,1521,661 | selebar teks, 110 x 44 mm | di samping kalimat | Ia menempelkan telapaknya ke kaca. Jari-jarinya terbuka, lima, jari orang. | posisi dua kokpit yang terbalik sulit dibayangkan. Catatan: wajahnya samar, tidak membocorkan siapa dia |
| 21 | `fase-4/benda/halaman-benda-2-gabungan.png` | 2.1 | 21,358,921,668 | selebar teks, 110 x 44 mm | di samping kalimat | Karena itu bayangan semua orang ada di dinding, raksasa, membungkuk mengikuti lengkung langit-langit. | letak semua orang di sidang itu |
| 22 | `fase-4/4.5/halaman-dekat-1-gabungan.png` | 1.2 | 555,17,1510,390 | selebar teks, 110 x 53 mm | pembuka bab | Yang masuk sebuah nampan. | lucu, sesudah bab yang berat |
| 24 | `fase-4/benda/halaman-benda-3-gabungan.png` | 3.3 | 949,675,1518,1010 | kecil, 81 x 48 mm | pembuka bab | Kosong. Di depannya sebuah mangkuk, sudah diisi, mengepul. | kursi kosong itu berarti dua kali di bab ini |
| 24 | `fase-4/benda/halaman-benda-4-gabungan.png` | 3.1 | 17,675,1519,1009 | selebar halaman, 146 x 48 mm | di samping kalimat | Semuanya rata, dan tidak bercahaya. | halaman hening sesudah kehilangan |
| 25 | `fase-5/5.1/halaman-hewan.png` | 1.1 | 3,7,604,325 | kecil, 86 x 45 mm | di samping kalimat | Ia meringkuk dengan ekor menutupi hidung, seperti binatang yang tidur siang di tempat yang aman. | petunjuk bahwa damar melindungi. Catatan: matanya terbuka; ditutup lewat kode memakai gambar tidur di manga/desain/fase-5.png |
| 26 | `fase-5/5.2/halaman-hujan.png` | 2.2 | 323,342,1131,676 | selebar teks, 110 x 48 mm | di samping kalimat | Topi putih itu tergeletak di sebelahnya, telungkup, mengumpulkan air. | Bayu kembali menjadi dirinya sendiri |
| 27 | `fase-5/5.3/halaman-kancing.png` | 1.1 | 14,12,631,342 | kecil, 88 x 47 mm | di samping kalimat | Marsekal membuka kancing itu lagi. Supaya tidak terlalu kencang. | gerak kecil yang paling penting di bab ini |
| 28 | `fase-5/5.4/halaman-luar.png` | 2.1 | 19,368,1001,665 | selebar teks, 110 x 42 mm | di samping kalimat | Waktu jet-jet itu lewat mereka mengangkat kedua tangan, pelan, dan membuka telapaknya. | bagian dalam kapal besar, dan pertanyaan yang tidak dimengerti |
| 29 | `fase-5/5.4/halaman-lampu.png` | 2.2 | 900,321,1522,658 | kecil, 89 x 48 mm | di samping kalimat | Laut itu biru. Betul-betul biru; ia menyala sampai ke dalam. | gambar biru pertama di buku |
| 30 | `fase-6/6.0/halaman-kokpit.png` | 3.3 | 944,687,1528,1016 | kecil, 83 x 47 mm | di samping kalimat | Ia terlepas dari kapalnya sebelum kapal itu hancur. | letak semua orang di sekeliling lampu. Catatan: taruh sesudah siapa pilotnya disebut |
| 31 | `fase-6/6.1/halaman-sayap.png` | 1.1 | 16,11,955,371 | selebar teks, 110 x 51 mm | di samping kalimat | Waktu sore mereka duduk di sayap. Kaki mereka di air. | kembar dengan gambar bab 1 |
| 31 | `fase-6/6.1/halaman-manifes.png` | 3.3 | 883,677,1516,1010 | kecil, 90 x 48 mm | di samping kalimat | "Tangannya kayak orang meluk. Erat banget. Tapi nggak ada apa-apa di situ, Yu. | gambar paling penting dari masa lalu Bayu, tanpa kain bermotif |
| 32 | `fase-6/6.2/halaman-mangga.png` | 2.1 | 8,333,694,699 | kecil, 98 x 52 mm | di samping kalimat | tepat di tempat, di sebelah dalam, ada pergelangan yang kecil. | janji Zainab di bab 15 terjawab |
| 33 | `fase-6/6.3/halaman-siaran.png` | 1.2 | 432,12,1192,389 | kecil, 108 x 54 mm | di samping kalimat | "Langit itu bukan abu gunung. Kami tahu sejak hari pertama. | dunia mendengar pengakuan itu |
| 34 | `fase-6/6.3/persimpangan.png` | 1.1 | 12,12,762,1012 | satu halaman berbingkai, 107 x 143 mm | di samping kalimat | Kapur habis di seluruh dunia. | lanjutan gambar Penjaga di bab yang sama. Catatan: memakai panel kiri saja; gambar baru yang disetujui 1 Januari |
| 35 | `fase-6/6.4/halaman-salam.png` | 3.1 | 12,693,1524,1012 | selebar halaman, 146 x 46 mm | di samping kalimat | Langit ada di atas dan langit ada di bawah, hijau, merah muda, emas | penutup bab yang hening |
| 36 | `fase-6/6.5/halaman-pipit.png` | 2.1 | 10,400,771,707 | kecil, 109 x 44 mm | di samping kalimat | Malam terakhir, lapangan upacara itu penuh lampu kecil. | semua orang berkumpul sekali lagi |
| 36 | `fase-6/6.5/halaman-siap.png` | 3.2 | 488,670,1035,1014 | kecil, 78 x 49 mm | di samping kalimat | Di punggung baju terbang itu, ia baru melihatnya, ada dua telapak tangan hitam yang lengkap dengan jari-jarinya. | perpisahan Sekar dan Bayu |
| 37 | `fase-6/6.5-akhir-siap/halaman-pulang.png` | 1.2 | 442,11,1122,356 | kecil, 97 x 49 mm | di samping kalimat | menutup, dan ternyata cukup. | akhir "Pagi"; jangan berhadapan dengan gambar bab 38. Catatan: di teks Bayu berlutut, di gambar membungkuk |
| 38 | `fase-6/6.5/halaman-cahaya.png` | 3.3 | 977,690,1526,1014 | kecil, 78 x 46 mm | di samping kalimat | Jadi ia mengulurkan tangannya lebih dulu. | gambar terakhir akhir "Jaga Malam". Catatan: butir di telapaknya bisa ditambah lewat kode |

## Irama

- Setiap bab punya paling sedikit satu gambar kecil, jadi jaraknya rata dari awal sampai akhir.
- Gambar satu halaman penuh: prolog, 11, 23, 34 (dua), 38. Bagian Satu, Dua, dan Tiga masih jarang, dan di situlah gambar teknis pesawat mengisi.
- Jumlah seluruhnya sekitar 60 gambar untuk 330 halaman.

## Gambar teknis pesawat

Dikerjakan terpisah lewat kode, bukan di sini. Usulan tempatnya:

| Bab | Gambar |
|---|---|
| 1 | Pipit, dengan semua tambalannya |
| 3 | Alap |
| 9 | Walet, sayap terlipat ke belakang |
| 13 | pesawat laut dengan empat kabel angkat |
| 14 | Alap dengan pelat toska |
| 17 | Lumbung dan tiga tiang penyangganya |
| 18 | mesin Alap yang bernapas |
| 23 | pesawat latih tua dengan kepingan inti di ruang bakarnya |
| 27 | Amber Wing |
| 31 | kapal selam kuning dari tangki air |
| 35 | tiga benang dan rangka payung |

## Yang perlu dicocokkan

- **Jet Cole.** Novel menulis merah (bab 12, 35, 38), game dan semua gambar biru. Saran: ubah katanya di novel menjadi biru tua. Gambar bab 38 dibuat supaya warnanya tidak terlihat.
- **Sepatu anak itu.** Novel: bergesper. Gambar manga: bertali. Gambar baru prolog memakai gesper. Karena itu gambar sepatu dari bab 17 tidak dipakai.
- Catatan kecil lain ada di kolom terakhir tabel; semuanya bisa dibereskan lewat kode.

## Sesudah ini

1. Sampul masuk antrean CX.
2. Sampul disetujui: enam gambar lain, satu per satu.
3. Punggung dan belakang sampul, logo, ringkasan cerita.
4. Tata letak dan PDF siap cetak.
