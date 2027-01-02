# Rencana gambar novel Amber Wing

Diubah 2 Januari 2027. Agus memilih gaya **retro** ("Pakai gaya Retro") untuk sampul dan semua gambar adegan.

## Gaya

Poster cetak sablon retro, seperti poster penerbangan dan ekspedisi pertengahan abad lalu. Contohnya `manga/novel/cover-v3-retro.png`, dan gambar itu jadi acuan gaya di setiap prompt.

- **Lima tinta rata:** plum hampir hitam, ungu redup, hijau laut gelap, amber teh, dan krem kertas. Tanpa gradasi halus: peralihan dibuat dari bidang besar, pita cahaya bertingkat, dan butir kasar.
- **Satu tinta tambahan:** merah bata, hanya untuk benda yang punya arti di cerita (syal Raka dan sisa benangnya, topi Gilang, lampu dan ujung ekor merah). Setiap prompt menyebut bendanya satu per satu.
- Tidak ada panel, bingkai, garis tepi komik, atau tulisan. **Tidak ada gambar manga yang masuk buku.** `pilihan-manga.json` hanya catatan siapa dan apa yang ada di sebuah adegan.
- **Pesawat mengikuti bentuk di game dan lembar teknisnya** (`novel/teknis/hasil/`), seperti Pipit di sampul. Hidung selalu searah terbang.
- Lembar tokoh dipakai untuk mengenali baju, bentuk, dan tanda, bukan untuk gayanya.
- Tetap berlaku: mata Bayu tidak pernah terlihat (kecuali akhir cerita, bab 37 dan 38), kiri dan kanan tangan benar, tanpa batik, mulut tanpa garis U, tidak ada gambar yang membocorkan akhir sebelum babnya.

## Ukuran cetak

- Buku 14 x 20 cm, lebihan 3 mm di setiap sisi.
- Alat gambar CX memberi 1024 x 1536. Sampul diperbesar lewat kode ke 300 dpi; tepi tinta ditajamkan dan butir kertas ditambahkan lagi supaya tetap bersih.
- Gambar di dalam buku dipasang 110 x 165 mm dengan tepi kertas putih, seperti halaman gambar di novel klasik. Ini sekitar 236 dpi asli, lalu dinaikkan ke 300 dpi dengan cara yang sama.
- Berkas utama berwarna, dan harus tetap kuat dalam hitam putih.
- Warna di kertas belum bisa dicek dari layar: minta satu contoh cetak sebelum mencetak banyak.

## Sampul

**Depan, sudah jadi:** `novel/ilustrasi/cover/`, dibuat oleh `novel/ilustrasi/alat/cover.py` dari gambar asli yang tidak diubah.

- `cover-depan-cetak.png` dan `.pdf`: 146 x 206 mm, 300 dpi, logo resmi di langit gelap dengan ruang bersih di sekelilingnya.
- `cover-depan-kecil.png`: pratinjau seukuran buku jadi.
- Nama penulis: **Khusnul Khotimah** (dari Agus, 2 Januari 2027), krem seperti judul, dengan tepi plum tipis supaya terbaca di atas pantulan amber. Gambar dan judulnya tidak berubah.
- `cover-depan-tanpa-nama.png`: cover yang sama sebelum diberi nama. `pratinjau-nama-penulis.png`: cover dan halaman judul berdampingan.

**Belakang dan punggung:** prompt `manga/novel/sampul-belakang-prompt.txt`. Ombak yang sama merendah ke kiri menjadi laut malam, tanpa orang dan pesawat. Langit kiri atas untuk ringkasan cerita, sudut kiri bawah untuk barcode. Tinggi puncak ombak dan garis beton sudah diukur dari tepi kiri sampul depan; sambungannya dirapikan lewat kode. Lebar punggung menunggu jumlah halaman dan jenis kertas.

## 15 gambar satu halaman penuh

Prompt: `manga/novel/<berkas>-prompt.txt`, hasil: `manga/novel/<berkas>.png`. Semua prompt ditulis oleh `novel/ilustrasi/alat/prompt_plat.py` (aturan bersama) dan `adegan_plat.py` (isi tiap adegan).

| No | Bab | Momen | Sudut | Cahaya | Berkas |
|---|---|---|---|---|---|
| 1 | Prolog | Ibu dan anaknya terapung, dan jauh di bawah kaki mereka laut menyala | dari dalam laut, melihat ke atas; kapal miring di permukaan | teh keemasan dari bawah, sisanya hitam | `plat-01-prolog` |
| 2 | 5 | Bayu menuntun jet Raka yang mati mesin keluar dari awan abu | dari belakang jet Raka yang gelap, dekat sekali | satu lampu ekor merah, dan petir di atas gunung api | `plat-02-awan-abu` |
| 3 | 7 | Jet Gilang berhenti di depan balkon ibunya, tangan mereka sama-sama terangkat | rendah di pojok lantai balkon, menengadah; dekat di belakang Ibu; jet berguling sampai punggung dan kokpitnya menghadap Ibu, hidungnya keluar di tepi kiri | damar naik dari bawah seperti ombak, langit malam | `plat-03-balkon` |
| 4 | 9 | Penjaga menunduk merapikan damar di tengkuk anak yang sedang melompat | nyaris menyentuh air, melihat ke atas; Penjaga melengkung seperti jembatan | matahari sore menembus tubuh kacanya | `plat-04-laguna` |
| 5 | 10 | Jet Raka, kecil sekali, sendirian di depan dinding cahaya | di udara di depan kiri kokpit Bayu, menunduk ke dalam kokpit dan jauh ke belakang; Bayu menoleh | celah paling terang di dinding toska, tepat di belakang jet Raka | `plat-05-menoleh` |
| 6 | 11 | Bayu berteriak ke kota yang diam, Togar di sebelahnya | di udara di samping jalan layang yang putus; dua orang kecil di ujung balok raksasa | seluruh kota menyala emas dari dalam | `plat-06-jalan-layang` |
| 7 | 17 | Lumbung, sebesar kota, miring dan jatuh ke gurun | dari dasar ngarai, menengadah tajam; kapal menggantung di atas kepala | ribuan titik amber terlepas ke langit senja | `plat-07-lumbung` |
| 8 | 20 | Dua kokpit berhadapan, satu terbalik, di antara langit dan pantulannya | di antara dua kokpit, sedikit menunduk ke Bayu dan sedikit menengadah ke kapal Cermin | matahari rendah di atas dan di bawah | `plat-08-cermin` |
| 9 | 24 | Mamá Rosa di pintu pesawat, telapak terangkat ke arah Mateo yang berlari | dari langit-langit kabin, menukik lewat tangan Rosa ke Mateo yang kecil di rumput | sore keemasan, sesaat sebelum semuanya berubah | `plat-09-telapak-rosa` |
| 10 | 28 | Empat jet melewati ratusan Penjaga yang membuka telapak | tinggi di birai, sepanjang lorong ke arah cahaya; Penjaga terakhir di depan | keemasan dari dinding, kabut tipis | `plat-10-lorong-jantung` |
| 11 | 30 | Marsekal di lantai dengan kepala anaknya di pangkuan, yang lain diam mengelilingi | dari dekat lampu, lurus ke bawah; satu lingkaran cahaya | satu lampu gantung | `plat-11-satu-lampu` |
| 12 | 31 | Kapal selam kecil Sekar menemukan geladak Teratai dan semua orang yang tidur | di atas haluan, menunduk ke geladak depan; kapal miring seperti paus tidur | satu sorot lampu, dan dada mereka yang berpendar | `plat-12-geladak-teratai` |
| 13 | 34 | Di persimpangan bersalju, Penjaga menggambar lingkaran di sebelah lingkaran Bayu | lima meter di atas salju, menunduk; dua lingkaran seperti gambar di kertas | matahari pagi yang terlalu putih, napas berembun | `plat-13-dua-lingkaran` |
| 14 | 37 | Ibu turun dari bangkai kapal, dan Bayu berdiri di depannya | nyaris di pasir basah, menengadah; haluan kapal seperti tebing, semuanya terpantul | pagi pertama yang lunak, hutan hijau | `plat-14-ibu` |
| 15 | 38 | Dua kokpit tua bersentuhan di puncak langit, satu kepalan mengetuk kaca | di antara dua hidung pesawat; keduanya miring saling bersandar | matahari putih yang keras dari satu sisi | `plat-15-tiga-ketukan` |

**Sudut dan skala (2 Januari).** Agus menolak gambar balkon yang pertama: "Angle pengambilan gambar terlalu datar, proporsi orang, balkon dan pesawat tidak masuk akal". Ini berlaku untuk semua gambar: kamera tidak pernah setinggi mata atau menyamping seperti panggung, orang kecil di sebelah mesin dan gedung, satu bentuk besar, satu cahaya kuat.

**Gambar 3 menurut Agus (2 Januari):** "Aku suka yg B, tp lebih perbesar pesawatnya dan dekatkan kokpit supaya bagian atasnya lebih mendekati balkon ... 2 org saling melambai seakan ingin berpegangan. Posisi pesawat dengan ekspose dan detail rumit yg terlihat tertelan oleh amber, bersamaan dengan bagian bawah balkon." Hanya di gambar ini kulit jetnya boleh penuh detail. Dari dua rancangan ia memilih yang lebih lebar: "Balkon nomor 1". Sesudah melihat hasil CX: "posisi sayap ekor dan sayap samping belum proporsional, termasuk kemiringan pilot di kokpit. Di 2 air intake juga seharusnya bukan berisi baling2 turbin ... tp bilar garis ventilasi masukan udara saja." Kameranya karena itu naik dan miring jetnya dikurangi dari 56 ke 40 derajat, supaya bentuk jet terbaca utuh. Mulut udara berisi bilah lurus sejajar berlaku untuk semua jet di buku ini. Gambar ketiga dari CX (codex/manga 02b7fe2) bagus, kecuali satu sayap berlebih; itu dihapus dengan `alat/rapi_balkon.py`. Agus lalu menulis: "Posisi ekor pesawat dan badan tidak lurus malah terlihat seperti melengkung". Badan dan ekornya diluruskan dengan `alat/luruskan_balkon.py`, lalu ujung ekornya dengan `alat/ekor_balkon.py`. Hasilnya `plat/plat-03-balkon.png`. Lalu Agus meminta sudut baru seperti panel cutscene, "angle diambil dr bawah pojok balkon", dan dari dua panel ia memilih: "Aku lebih suka A tp dengan perubahan posisi pesawat miring kokpit menghqdap ke balkon". Rancangannya `alat/tata/balkon_pojok.py`, menunggu persetujuannya sebelum masuk CX; rancangan dari atas disimpan sebagai `plat-03-dari-atas.png`, dan percobaan pertama dari pojok, dengan orang yang terlalu kecil, sebagai `plat-03-pojok-1.png`. Badan jet harus lurus di semua gambar. Kalimat jarak di bab 7 disesuaikan dengan gambarnya.

**Gambar 5, 8, dan 15 (2 Januari).** Tentang gambar 5 yang pertama (`plat-05-spion`, codex/manga 882d66b, tetap disimpan) Agus menulis: "adegan di dalam kokpit yg terasa kurang pas proporsinya. Dan pesawat tidak punya spion". Jadi tidak ada spion di semua gambar dan di teks (daftar kalimatnya di `novel/catatan/5-tanpa-spion.md`), dan orang di dalam kokpit disusun dalam ukuran asli lewat `alat/tata/kokpit.py`. Gambar 8 ikut disusun ulang: telapak di kaca sekarang seukuran tangan sungguhan. Gambar 15 juga: Bayu dan Cole duduk di kursinya masing-masing, kepala dan tangan seukuran asli. Untuk gambar 3 ia meminta angle baru, "disamakan seperti panel di cutscene ... dengan angle diambil dr bawah pojok balkon"; panelnya belum dipastikan, dan yang sekarang tetap disimpan.

**Calon gambar final (2 Januari):** gambar 9, 10, 11, 12, dan 14 ada di `plat/`, belum dipasang ke bab. Gambar 10 (`alat/rapi_lorong.py`), 11, dan 14 dirapikan lewat kode; hasil CX aslinya di `plat/sebelum/`.

Gambar 5 (versi akhir CX), 8 dan 15 (versi pertama CX) juga ada di `plat/` sebagai calon, menunggu persetujuan Agus dan belum dipasang. Sudah dicocokkan dengan bab 10, 20, dan 38:
- 5 cocok: kain merah di tangan kiri yang memegang tuas, satu jet kecil berekor merah di depan cahaya.
- 8 cocok: satu telapak, lima jari, helm tanpa wajah. Telapaknya terbaca sebagai tangan kiri; bab 20 hanya menulis "satu tangan".
- 15: bab 38 tidak menyebut tangan mana yang mengetuk. Di gambar Bayu mengetuk dengan tangan kanan, dan benang merahnya juga di kanan, padahal bab 11, 22, dan 23 menaruh kain itu di pergelangan kiri. Bab 38 hanya menulis "di pergelangannya".
- 15: dua pendorong di jet Cole digambar terbuka di depan. Di calon gambar 15 ujungnya sudah ditutup lewat kode (`alat/rapi_tutup_pendorong.py`); hasil CX aslinya di `plat/sebelum/`. Tangan dan benang Bayu dibiarkan.

**Peninjauan desain (2 Januari sore):** Agus menolak gambar kokpit dan jet dari dekat karena tidak konsisten dengan desain dan tidak masuk akal secara fisika. Keputusan per gambar dan cara barunya ada di `tinjauan-desain.md`; itu yang berlaku bila berbeda dengan catatan di sini.

**Gambar 13 menurut Agus (2 Januari):** "Gambar 2 lingkaran masih terlihat aneh. Perlu diperbaiki lagi pose nya krb kepala terlihat terputus". Pose barunya: Penjaga berlutut satu lutut, dengan leher utuh di depan salju (`alat/tata/persimpangan.py`). Rancangan pose lama disimpan sebagai `plat-13-lipat.png`. Bab 34 menulis "membungkuk"; punggungnya tetap membungkuk, jadi teksnya tidak diubah.

Gambar 3 sampai 15 karena itu punya **tata letak 3D dengan ukuran asli** (`manga/novel/tata-letak/plat-NN.png`), dibuat lewat kode dari model pesawat game. Di prompt tata letak ini mengikat untuk sudut, ukuran, letak, dan terang gelap; rupa abu-abunya tidak ditiru. Kodenya di `novel/ilustrasi/alat/tata/`. Gambar 1 dan 2 sudah jadi dan tidak ikut diubah.

Sebaran per babak: Satu 1 (ditambah prolog), Dua 3, Tiga 2, Empat 2, Lima 1, Enam 3, dan satu untuk setiap akhir cerita. Di babak Satu dan Lima, gambar teknis pesawat mengisi jaraknya.

- Setiap gambar dipasang SESUDAH kalimat yang digambarnya, bukan di awal bab.
- Gambar 14 dan 15 tidak boleh berhadapan atau tembus pandang: setiap akhir cerita mulai di halaman kanan.
- Gambar 11: Raka tidur, tanpa darah atau luka, dan tidak pernah disebut atau dibuat tampak lain.
- Baju di gambar mengikuti teks novel, juga saat lembar tokoh berbeda: selendang Ibu dililit di badan dengan rambut terlepas, Bayu memakai lagi topi lamanya di bab 30 dengan seragam baru, Mateo tanpa topi di bab 24.

## Urutan

1. Sampul depan: selesai, menunggu nama penulis.
2. Prompt 15 gambar dan sampul belakang: selesai ditulis, lalu masuk CX satu per satu. Satu gambar tiap adegan, paling banyak satu kali ulang.
3. Setiap hasil dicek: tangan, baju, jumlah orang, hitam putih, lalu dilihat Agus.
4. Diperbesar ke 300 dpi dan dipasang di babnya.
5. Punggung, ringkasan cerita, tata letak, dan PDF siap cetak, termasuk gambar teknis.
