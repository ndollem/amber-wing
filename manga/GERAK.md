# Gerak panel

**Keputusan pemilik game, 2026-12-23.** Percobaan pertama, tokoh dan benda dipotong lalu digerakkan satu per satu, **ditolak**: langkah kaki, lampu dan tas yang melayang, radio yang tidak pas di dudukannya, selendang, dan tangan terlihat dipaksakan. Arah yang berlaku sekarang:

> "Aku maunya semuanya harus masuk akal, jangan dipaksa memasukkan animasi jika tampilan hasilnya justru aneh. Lebih baik gunakan image static dengan animasi zoom, slide, fade atau lainnya. Ornamen ... yg moderat muncul saat betul2 dibutuhkan saja."

Acuan rasa gerak yang disetujui: https://claude.ai/artifact/SXnjHrP19of2TjsyCCtfQ1 (privat, bahannya di `contoh-gerak/`).

**Tambahan pemilik game, 2026-12-23**, setelah melihat versi ilustrasi utuh: "sudah lebih baik, tp beberapa panel perlu di optimasi ulang agar kesan dramatisnya lebih terasa. misal efek hujan, petir, dan gelombang ... tapi ingat, harus masuk akal." Karena itu alam (air, hujan, petir, cahaya) boleh bergerak kuat. Tokoh dan benda tetap tidak ditekuk.

## Prinsip
1. **Satu panel, satu ilustrasi utuh.** Hubungan antara tokoh, benda, dan tempat sudah benar di dalam gambarnya. Kode tidak menempel, memutar, atau menekuk tokoh dan benda.
2. **Satu gerak kamera per panel, dan harus ada alasannya dari cerita.** Kalau alasannya tidak bisa disebutkan, pakai zoom pelan saja.
   Yang mengapung (kapal, atau ibu, anak, dan papan) naik turun dan miring sebagai **satu benda kaku**, mengikuti gelombang di titik itu.
3. **Ornamen hanya kalau adegannya memang memilikinya**: hujan di luar ruangan saat badai, kilat sekali. Kalau ragu, tidak dipakai.
4. **Ukuran ornamen proporsional** dengan jarak kamera (`unit_per_meter`), dan tidak menutupi wajah, tangan, atau benda yang diceritakan.
5. Kesan ruang seperti contoh foto boleh dipakai kalau satu benda jelas terpisah dari latarnya dan hasilnya wajar. Bukan keharusan.
6. Penjaga tenang: begitu cincin muncul, kamera diam.
7. Tetap pixel tanpa blur dan tanpa mp4. Suara narator tidak berubah.
8. **Sebelum ditunjukkan ke pemilik game**, tiap panel diperiksa dari rangkaian gambar putarannya dengan satu pertanyaan: apakah ini masuk akal secara fisik?

## Gerak kamera Prolog
| Panel | Kamera | Alasan | Ornamen |
|---|---|---|---|
| 1 Kapal di badai | Mundur, terayun seperti dilihat dari perahu lain | Lautnya ternyata sebesar itu | Laut bergelombang, kapal ikut terangkat, hujan dua lapis, petir sekali lalu guncangan |
| 2 Sepatu | Mendekat ke sepatu, lalu berhenti | Berhenti di "Cuma sebelah" | Tidak ada |
| 3 Radio | Mendekat sambil berputar 4,5 derajat sampai lurus | Badai terlupakan, tinggal lagunya | Cahaya dan kain speaker mengikuti keras suara; badan radio diam. Desis siaran bisa dinyalakan |
| 4 Ruang kosong | Mundur menyusuri lorong | Semua orang sudah pergi | Tidak ada |
| 5 Ibu mengikat | Mundur sedikit dari ibu dan anak | Terlihat betapa sempit sudut mereka | Hujan dua lapis di belakang mereka, kilat jauh sekali |
| 6 Simpul | Mendekat pelan, ketiga tangan tetap terlihat | Genggaman itu yang penting | Kedua tangan ibu dan simpulnya gemetar bersama, tangan anak gemetar lebih kecil, air menetes |
| 7 Kapal miring | Hampir datar, lalu tersentak miring di kata "miring" | Ikut terseret | Laut bergelombang, hujan, guncangan, percikan di sisi rendah |
| 8 Dinding laut | Mendongak dari ibu ke puncak ombak | Menunjukkan tingginya | Ombak naik dari balik pagar sampai menjulang, kilat di "seperti dinding", hujan |
| 9 Terapung | Terayun pelan, lalu mundur | Hanya ada mereka dan laut | Laut bergelombang, ibu dan papan ikut naik turun, hujan tipis di belakang |
| 10 Di bawah air | Mendekat pelan, terayun halus | Senyap di bawah air | Banyak gelembung bulat di depan dan di belakang tangan |
| 11 Muncul lagi | Masuk mendadak, lalu terayun | Badai kembali tiba-tiba | Hujan dua lapis, kilat dan guncangan di "menderu" |
| 12 Cahaya di bawah | Turun mendekat ke cahaya | Mata anak itu tertuju ke sana | Kaki melayang bergantian, berkas cahaya, butiran, gelembung. Paling gelap di bawah, lalu terang di "ada cahaya". Gambarnya dicerminkan supaya sepatunya di kaki kanan |
| 13 "Kok lautnya menyala?" | Bergeser dari kepala anak ke tangannya | Mengikuti pandangannya | Permukaan air bergerak halus, cahaya menguat |
| 14 Pelukan | Mendekat pelan, terayun halus | Dunia menyempit jadi mereka berdua | Cahaya dari bawah berdenyut pelan |
| 15 Lampu kapal padam | Diam | Kehilangan tempat terakhir | Lampu jendela padam satu per satu, lalu laut bergerak pelan |
| 16 Cincin | Diam | Penjaga tenang | Ibu dan anak naik turun mengikuti air, cincin mengikuti titik tengah mereka sambil mengecil |
| 17 Tangan tenang | Mendekat pelan | Gemetarnya berhenti | Tangan gemetar lalu tenang di "sekarang tenang", kemudian mengerat. Napas pelan, cahaya hangat berdenyut |
| 18 Bisikan | Mendekat pelan ke telinga anak | Ikut mendengar | Kepala anak bersandar ke ibu, napas pelan, air menetes |
| 19 Penutup | Diam | Radio makin jauh, lalu putus | Dari dalam cincin terlihat kapal menjauh dan tenggelam. Cincin menutup bersama desis radio yang hilang, lalu judul |

## Peralihan antar panel
Dipilih menurut artinya, tidak pernah satu jenis untuk semua. Tidak ada geser ke samping.

| Ke panel | Peralihan | Alasan |
|---|---|---|
| 1 | Terang dari gelap | Awal cerita |
| 2, 8 | Kilat putih | Masih di tengah badai |
| 3, 4, 6, 13, 14, 15, 16, 17, 18, 19 | Larut | Satu suasana mengalir ke suasana berikutnya |
| 5 | Lewat gelap | Pindah tempat |
| 7 | Potong langsung | Kejutan |
| 9 | Tertelan ombak | Dinding laut itu jatuh |
| 10 | Air naik menutup layar | Kepala anak itu tenggelam |
| 11 | Air turun cepat | Ia muncul lagi |
| 12 | Lewat gelap, lebih lama | Tempat yang seharusnya paling gelap |

## Bahan dari CX
Dua gambar, masing-masing 9 ilustrasi utuh (`utuh-1.png`, `utuh-2.png`). `latar-1.png` dan `potongan-1.png` yang sudah ada dipakai sebagai acuan tempat dan rupa benda, bukan ditempel. `latar-2` dan `potongan-2` dibatalkan.

## Perakitan
| Berkas | Isi |
|---|---|
| `gerak/potong.py` | Memotong gambar CX menjadi panel satu per satu |
| `gerak/topeng.py` | Dari `topeng.json`: peta gelombang (air, benda kaku, kain speaker) dan potongan depan supaya hujan atau ombak lewat di belakang tokoh |
| `gerak/pemutar.js` | Mesin gambar WebGL 2, tanpa pustaka. `PemutarGerak(kanvas, gambar)` lalu `gambar(panel, detik)` |
| `gerak/bangun.py` | Menyatukan panel, gerak, suara, dan subtitle menjadi satu halaman yang bisa diputar |
| `fase-1/0-prolog/gerak.json` | Gerak kamera panel 1 sampai 18 dan penutup |

```text
git merge origin/codex/manga
python3 manga/gerak/potong.py manga/fase-1/0-prolog
python3 manga/gerak/topeng.py manga/fase-1/0-prolog
python3 manga/fase-1/0-prolog/geladak.py
python3 manga/gerak/bangun.py fase-1/0-prolog keluar.html --judul="Prolog bergerak" --ket="..."
```

## Format gerak
Mesin ini bisa lebih banyak daripada yang dipakai. Prinsip di atas yang menentukan apa yang boleh dipakai. Untuk game: cutscene bergerak di `daftar-cutscene.json` punya `gerak` (jalur gerak.json), `gambar` berisi lapisannya, dan `siap` dihitung dari lapisan dan suara. `versi` tetap 1.

- Satuan 1 unit = 1 pixel gambar panel. Bingkai 480 x 270, titik (0,0) di tengah, y ke bawah. `t` dalam detik sejak panel mulai.
- **Panel:** `kode`, `unit_per_meter`, `masuk`, `bingkai` (`bentuk` dan `kunci` untuk memiringkan bingkai), `kamera` (`zoom`, `x`, `y`, `r`), `momen` (`kilat`, `guncang`, `hentak`), `gelap`, dan `isi` dari belakang ke depan.
- **Lapisan gambar:** `g` nama lapisan, `tinggi`, `x`, `y`, `r`, `s`, `a`, `pivot`, `dalam` (-1 paling jauh, 0 bidang panel, 1 paling dekat), `luar` (keluar bingkai), `ulang`, `alas`, `pudar`, `terang`, `warna`.
- **`hidup`:** `ayun`, `putar`, `napas`, `gemetar`, `angin`, `riak`, `ganti` (mulut dan mata).
- **`kunci`:** nilai pada detik tertentu, dengan `lengkung` `halus`, `cepat`, `jatuh`, `lurus`, atau `pegas`.
- **Buatan kode:** `hujan`, `tetes`, `percik`, `bara`, `gelembung`, `debu`, `gema`, `garis-kejut`, `air`, `cahaya`, `cincin`.
- **Gelombang:** `"peta": "peta-1", "alun": {"kuat", "panjang", "tempo", "titik": [x, y], "miring"}`. `titik` adalah tempat benda kaku mengapung, dalam pixel panel.
- **Petir:** `momen` jenis `kilat` dengan `jalur: [x0, y0, x1, y1]` menggambar batang petirnya. Tanpa `jalur` hanya cahayanya. `kilat` pada lapisan mengatur seberapa terang lapisan itu ikut tersinari.
- **Mengikuti suara:** `suara` (0 sampai 1) pada `cahaya`, dan `corong` pada lapisan untuk kain speaker. Keras suaranya dihitung `bangun.py`.
- **Hujan dua lapis:** `upm` pada hujan mengganti ukuran butirnya, `a` kepekatannya.
- **Peralihan:** `"transisi": {"jenis", "lama"}` pada panel yang datang. Jenisnya `larut`, `gelap`, `kilat`, `air-naik`, `air-turun`, `telan` (`air` = tekstur ombaknya). Tanpa `transisi` berarti potong langsung.
- **Benda kaku:** `"badan": [{"titik", "gemetar", "ayun", "miring", "kunci"}]`, paling banyak dua per lapisan. Yang pertama memakai warna hijau di peta, yang kedua biru.
- **Napas:** `corong` dengan `napas` (tarikan per detik) pada daerah biru.
- **Cincin:** `ikut` mengikuti benda yang mengapung di lapisan itu, `tutup` menggelapkan semua di luarnya.
- **Garis air:** `garis` pada lapisan menghilangkan bagian di bawah permukaan air, untuk kapal yang tenggelam.
- **Desis radio:** `desis` pada panel, kerasnya mengikuti `kunci`. `pilihan` berarti hanya terdengar kalau tombolnya dinyalakan.

## Halaman manga dinamis di layar HP
Untuk misi 2.1 tengah. Pemutarnya sudah jadi dan dicoba dengan sketsa, menunggu gambar aslinya. Panelnya miring dan beberapa tokoh keluar garis, jadi panel tidak dipotong satu per satu.

1. **Seluruh halaman tetap satu gambar.** Kamera terbang dari panel ke panel di atasnya. Tokoh yang keluar garis otomatis utuh.
2. **Tampilan jauh:** panel terlihat lengkap dengan garis miringnya. Di luar panel, halaman yang sama digelapkan, dan kamera ditahan di dalam halaman, jadi tidak pernah ada bidang kosong.
3. **Tampilan dekat:** kamera masuk sampai layar seluruhnya berada di dalam panel. `gerak/jalur.py` mencari layar terbesar yang muat (dihitung untuk 844 x 390), menggeser titik tujuan yang terlalu dekat ke tepi, dan menolak jalur yang keluar dari panel.
4. **Panel bulat** memakai bingkai bulat di tengah layar, dengan halaman yang digelapkan di sekelilingnya.
5. Guncangan, kilat, dan ornamen lain digambar di dalam panel seperti di Prolog, dan hanya kalau adegannya memang memilikinya.
6. **Peralihan** `terbang` memindahkan kamera ke panel berikutnya di halaman yang sama. Dipakai seperlunya. Sisanya larut, gelap, atau potong.

Format: `"halaman": {"bentuk": [[x, y]], "keluar": [[[x, y]]]}` pada panel, dalam pixel halaman dari titik tengah. `keluar` untuk bagian tokoh yang melewati garis. `isi[0]` adalah gambar halamannya dengan `"tinggi": 1024`. Kunci kamera: `x`, `y`, `r`, `lebar` (pixel halaman yang terlihat), dan `isi` (0 = panel utuh, 1 = memenuhi layar). `depan` berisi potongan tokoh yang keluar garis, digambar di atas segalanya. Dibuat lewat `gerak.py` di folder tiap misi (`fase-1/1.1`, `fase-2/2.1-tengah`), bukan ditulis tangan. `gerak/gabung.py` menyatukan pembuka dan penutup untuk halaman tonton.

## Lapisan di dalam panel
Permintaan pemilik game, 2026-12-24: cutscene tidak boleh hanya zoom dan geser. Acuannya contoh foto di tangan. Berlaku untuk misi berikutnya juga.

1. **Garis kasar** tiap tokoh ditulis di `potongan.py` folder misi. `gerak/lapis.py` mencari tepi persisnya, lalu mengisi lubang di latar dengan petak yang mirip. Butuh `pip install opencv-python-headless scipy`.
2. **Yang bergerak mengikuti isi panel dan kata narator**: rambut, syal, tali topi, tawa di belakang, laut, uap, asap, tangan yang datang. Tubuh dan wajah tetap utuh, hanya bernapas pelan.
3. **Kedalaman** `dalam` pada lapisan dihitung dari pusat panel, jadi saat panel terlihat utuh semuanya pas di tempat aslinya.
4. Unsur dari kode: `daun`, `kilau`, `uap`, `asap`, `titik` (tetes), `serpih`, `gelembung`. Sifat lapisan tambahan: `lengkung`, `condong_x`, `condong_y`, `basah`, `buka` (boleh keluar garis panel).
5. Kalau hasil potongannya tidak rapi atau geraknya aneh, panel itu memakai kamera saja.

### Gerak yang wajar (masukan pemilik game, 2026-12-24)
1. **Tokoh maju, latar menjauh** disukai dan dipakai sesering mungkin: `maju=1.05` sampai `1.09` pada semua lapisan tokoh, dan `mundur=(1.13, 1.02)` pada latar.
2. **Rambut dan kain** memakai `tiup(...)`: pangkalnya diam, ujungnya melentur ke arah angin dan sedikit terlambat. `kibar` hanya untuk syal dan kain. Gelombang lama (`alun` tanpa gaya) hanya untuk air dan damar.
3. **Orang tertawa** memakai `TAWA`: satu garis kasar per orang, tiap orang naik turun utuh dengan waktu berbeda dan jeda menarik napas.
4. **Angin** harus terlihat di luar ruangan: `garis(...)` (goresan angin) dan `daun(...)`, termasuk beberapa daun besar di depan tokoh. Arahnya sama dengan arah rambut (`arah=-1` ke kiri), dan semuanya mengikuti hembusan yang sama.
5. **Tangan dan lengan** dipotong menjadi lapisan sendiri dan berputar dari siku (`piv`). Selalu ada ancang-ancang, gerak utama, lalu diam. Tepukan dan sentuhan berhenti sebentar saat menyentuh. Kalau warna kulit mirip latar, tulis garisnya persis dan daftarkan di `PERSIS`.

### Memotong gambar supaya geraknya masuk akal (keputusan pemilik game, 2026-12-24)
Gerakan objek adalah inti cutscene. Kamera hanya pendamping. Kalau sebuah gerakan terlihat aneh, cari penyebabnya dan setel, jangan diganti dengan zoom.
1. **Porosnya di sendi:** `piv` di siku atau bahu, juga kalau sendinya di luar panel. Tangan yang digeser tanpa poros terlihat melayang.
2. **Ancang-ancang, gerak utama, diam.** Lengan yang datang sedikit kelewatan lalu kembali.
3. **Benda yang dipegang ikut tangannya**, dengan kunci waktu yang sama, dan baru berpisah saat dilepas.
4. **Pose lari atau lompat** datang dari luar panel melewati lengkungan, mendarat, lalu diam. Jangan meluncur datar.
5. **Bayangan di dinding** membesar dan naik dari balik benda di depannya, bukan bergeser dari samping.
6. **Latar di balik potongan** (`isi`): `halus` untuk uap, langit, dan latar kabur; `searah` dengan `alur` untuk dinding seng; `tetap` untuk damar yang bergerak di atas dirinya sendiri; `polos` untuk langit satu warna. `sambung` untuk tubuh yang tertutup tangan. Jarak geser disesuaikan dengan bersihnya latar.
7. **Gerak di tempat** tanpa memotong (`badan`, `TAWA`, `tiup`, `alun` pelan) dipakai bersama potongan, untuk gemetar, tawa, rambut, kain, dan uap.
8. **Wajah yang bicara harus utuh sampai mata.** Pakai bingkai bebas `(x, y, lebar)` di tabel kamera.
9. **Mengikuti kata narator:** kalau narator bilang "dua kali", harus terlihat dua kali.
10. Kalau gambarnya sendiri janggal, tulis permintaan CX.
11. **Skala paling banyak 8 persen** untuk tangan atau kepalan yang maju. Kesan maju didapat dari putaran dan jarak, bukan dari membesar.
12. **Sebab dulu, baru akibat:** asap muncul setelah jetnya lewat, handuk lepas saat hidung jet melintas, bayangan di lantai muncul saat orangnya mendarat.

## Panel pengganti dengan resolusi lebih tinggi
Dua panel Fase 3 memakai gambar pengganti dari CX, `manga/fase-3/tambalan-fase-3.png`: Mayor Wulan di mejanya (3.0) dan lima jet di geladak (3.0 dan 3.1). Pemasangannya di `manga/fase-3/tambalan.py`.
- Lapisan geraknya memakai resolusi asli gambar CX (1,5 dan 1,9 kali lebih rapat dari halaman), jadi tidak ada mutu yang hilang. Halaman di belakangnya memakai salinan yang diperkecil.
- Shader menghitung gelombang dan geseran badan dalam pixel lapisan. Karena itu `tambalan.rapatkan(out)` harus dipanggil sesudah `susun()`.
- Kelima jet parkir di geladak Meridian, jadi di latarnya hanya ada menara Meridian. Lambung yang tergambar di gambar CX dihapus lewat kode.
- Jet Cole tidak punya tanduk, hanya garis krem tipis yang dicat di badannya.

## Mulut di Fase 1 sampai 3
Sesudah `gerak.py` sebuah misi dijalankan, jalankan dulu `python3 manga/gerak/poles.py manga/fase-N/<misi>` kalau misi itu punya `poles.py` (pita lengan, lambang, tambalan), lalu `python3 manga/gerak/ucap.py manga/fase-N/<misi>`. Kalau terlewat, mulut tokohnya kembali diam.

## Bagian sisipan (TAMBAHAN-PLOT)
Bagian baru di tengah cutscene yang sudah jadi tidak membuat ulang panel lama. `manga/sisip.py <folder gT>` mengambil berkas gerak aslinya dari `<misi>/dasar/`, menggeser panel sesudah sisipan, lalu menaruh panel barunya: `W..` dari `manga/3d/alam/adegan_tambahan.py`, `V..` panel lama yang dipinjam. Waktu baris sebelum sisipan disimpan di `vo/waktu-baris-dasar.json` dan dibaca `gerak.py`. Sesudah `gerak.py`, `poles.py`, atau `ucap.py` sebuah misi bersisipan dijalankan lagi, jalankan `sisip.py` untuk misi itu. Bentuk goresan garam di 4.3 dan foto udara 6.0 berasal dari satu daftar garis, `goresan()`.
