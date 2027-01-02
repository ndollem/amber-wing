# Changelog

Yang terbaru di atas. Tulis apa yang berubah dan alasannya, bukan daftar berkas.

## Belum dirilis

### Semua cutscene bergerak, prolog sampai kedua akhir
- Fase 6 tidak lagi memakai cutscene teks: 6.0 sampai kedua akhir 6.5 sekarang bergerak, dengan narator, dalam dua bahasa. Versi teksnya tetap ada sebagai cadangan kalau unduhannya gagal.
- Cutscene baru di antara 6.3 dan 6.4, "Persimpangan".
- Prolog sampai Fase 3 memakai versi yang sudah dirapikan, termasuk bagian baru di penutup 1.3. Penutup 4.3 dan 4.5 serta pembuka 5.1 diperpanjang, dan gerak bibir di pembuka 4.5 dibetulkan.
- Cutscene yang menunggu pemain: **Buka kokpit** di 6.0, **Siap?** untuk Zainab, Hana, Mayor Wulan, Marsekal, dan Sekar di 6.5, serta satu **Siap?** terakhir di akhir "Penjaga". Gambar dan suaranya berhenti sampai tombolnya ditekan.
- 6.0: "Musuh jatuh" dengan angka milik pemain bergetar lalu rontok, dan di akhir muncul "Diselamatkan: 0".
- 6.3: jawaban "siap" muncul di layar dalam banyak bahasa. Akhir "Siap": amber memenuhi layar tanpa suara selama delapan detik.
- Radio 6.1 dan 6.4 tidak lagi mengulang kalimat yang sudah diucapkan cutscene.
- Siapa pun yang sudah menonton versi teks Fase 6 akan melihat versi bergeraknya saat misinya dimainkan lagi.

### Layar pembuka dan ikon senja
- Layar muat yang polos diganti layar pembuka: malam memudar menjadi langit senja dan hutan jingga, Pipit melintas dengan jejak emas lalu membelok menjauh, dan kilau emas menyapu logo. Pemandangannya bingkai pertama layar judul, jadi saat dunianya siap, gambarnya menyatu dengan dunia yang sama.
- Pembukanya tampil sebelum kode game selesai dibaca, dan geraknya tidak tersendat selama dunia disusun. Paling cepat 2,3 detik di HP yang memuat lebih cepat dari itu; sentuhan melewatinya. Kembali ke layar judul hanya menampilkan pemandangannya.
- Ikon aplikasi, iPhone, dan tab berlatar gradasi senja. Lambangnya tetap, ditambah garis tepi biru malam seperti logo di dalam game.
- Android 12 ke atas menampilkan lambang di atas warna malam yang sama sebelum layar pembuka.

### Aplikasi Android
- Game bisa dibungkus menjadi aplikasi Android: mendatar, layar penuh, layar tetap menyala, dan tombol Kembali mundur di dalam game. Cutscene diunduh dari situs, jadi APK-nya kecil. Cara membangun dan syarat Play Store di `docs/ANDROID.md`.
- Aplikasi memutar cutscene dengan mesin gambar yang dibawanya sendiri, jadi pembaruan mesin di situs tidak mematikan cutscene di aplikasi lama.

### Pesawat kawan dan lawan tidak lagi tampak terseret
- Hidung jet sekarang selalu searah geraknya, ke samping maupun naik-turun, dan badannya rebah sebanyak beloknya. Paling terasa di 1.1; juga 1.3, 1.5, 3.3, 3.6, 4.2, 4.3, 4.5, 5.1, 5.2, 6.1, dan 6.3.
- 1.1: Raka, Togar, dan Gilang pindah jalur dengan belokan yang landai, dan Gilang mendekat seperti pesawat yang berbelok saat mengejek.
- 5.1 dan 5.2: kawan yang berpatroli ternyata terbang mundur. Sudah dibalik.
- 1.3 dan 6.2: misil pengejar menghadap arah geraknya.
- Aturan, waktu, dan kesulitan misi tidak berubah.

### Daftar misi di layar pendek
- Baris atas daftar misi (Menu awal, Kadet, Pilot, Ace) tidak lagi terpotong di HP yang layarnya pendek. Layar yang lebih tinggi dari HP mulai dari atas.
- Daftar misi dan lembar misi bisa digulir dengan jari yang mulai di atas kartu atau tombol.

### Situs: cutscene terbaru
- Situs di https://amber-wing-8lg.pages.dev/ sekarang memuat penutup 4.6 yang bergerak, sepatu baru di penutup 4.5, sembilan cutscene Fase 5, dan misi Fase 5 yang lebih sulit.
- Progres dari halaman uji dibawa lewat tombol **Pindah ke game lengkap ↗**.

### Situs sendiri
- `npm run situs` membuat satu game utuh, prolog sampai akhir Fase 6, dengan semua cutscene yang disetujui. Fase 4, 5, dan 6 digabungkan. Penjelasannya di `docs/SITUS.md`.
- Tautan antarhalaman juga membawa pilihan 5.2 dan 5.4, jumlah musuh jatuh, dan akhir cerita.

### Cutscene Fase 4 dan halaman ketiga
- Terpasang: penutup 3.4 yang baru, serta semua cutscene 4.2 sampai 4.5 dan pembuka 4.6, dalam dua bahasa. Penutup 4.6 masih teks.
- Fase 4 pindah ke halamannya sendiri, karena bersama Fase 3 ukurannya melewati batas. Tombol antarhalaman membawa bintang, waktu terbaik, tingkat, bahasa, dan pilihan 3.4.
- Suara Inggris: kode halaman yang kebetulan sama dengan kode panel tidak lagi mengacaukan waktunya, dan ketiga lingkaran Cole di penutup 4.2 jatuh tepat di Jepang, Kano, dan Amazon.

### 3.4: musuh sudah menunggu di atas Kano
- Lima kapal musuh terlihat diam di balik pasir sejak awal misi, lalu masuk ke pasir saat serangan pertama datang. Hanya pemandangan: waktu, jumlah, dan kesulitan serangan tidak berubah.

### Cutscene 4.1 bergerak
- Pembuka dan penutup 4.1 terpasang di halaman Fase 3, dalam dua bahasa. Cutscene 4.2 sampai 4.6 masih teks.

### 4.4, 4.5, dan 4.6 sesudah ulasan
- 4.4: misil terakhir terbang 4,6 detik, jadi "BELOK!" terbaca lebih dari satu detik sebelum ledakan. Bar menunjukkan pesawat Dr. Leyla, dan hitungan tembakan terpisah. Bintang "tidak pernah kena" tidak bisa didapat lagi dengan mengulang.
- 4.5: tidak ada pengejar yang menembus tebing. Mereka melihat batu di depannya dan naik lebih dulu, juga sesudah menyerah. Kalimat Bayu tentang peringatan tidak terpotong lagi, dan babak Zainab harus dikemudikan.
- 4.6: Roll menghindari peluru penjaga; tiap kali kena, 30 detik hilang. Mendarat harus pelan, dan di Pilot dan Ace harus memakai burner untuk keluar. Pesan gagalnya menyebut burner.
- 4.6: orang-orang yang terbungkus damar terlihat di kaki gunung, dan hilang bersama cahayanya.

### Duel 5.4: Kadet lebih longgar, Ace lebih sulit
- Kadet: cakram cahaya lebih tipis, lebih jarang, dan tandanya lebih awal. Belokan untuk melepaskan diri lebih singkat, bidikan lebih lapang, dan Cermin lebih lama goyah dan lebih lama tidak bisa Roll. Urutan dan ramainya duel tetap.
- Ace: Cermin berbelok lebih tajam dan lebih sering, lebih cepat pulih dari Roll, lebih cepat menerjang, dan Jantung membalas dengan dua sampai tiga cakram.
- Pilot tidak berubah. Dua pilot uji baru meniru jempol manusia.

### Fase 5 lebih sulit dan lebih ramai
Pemilik game menilai semuanya terlalu mudah: 5.3 sepi, dan duel 5.4 hanya menembak Cermin.
- **5.3**: tiap lapis langit punya gelombang serangan sendiri. Formasi yang menembak, penyerbu yang menabrak di garis menyala, jepitan dari dua sisi, dan kapal pemintal yang menebar tirai damar bercelah. Armada di sekeliling ikut bertempur, dan simpul perisai harus ditahan sambil diserang.
- **5.4**: Jantung menjadi sasaran. Sembilan kelopak sangkarnya harus dipecahkan, tiga di tiap putaran. Cermin merebut ekor pemain, harus dilepaskan dengan belokan tajam, dikejar, dipancing sampai Roll, lalu digoyahkan. Jantung membalas dengan cakram cahaya. Tembakan terakhir tidak berubah.
- **5.1**: dua runtuhan tambahan, waktu lebih ketat, dan bongkah es yang jatuh ke ruang inti.
- **5.2**: gelombang lebih besar, serangan lebih rapat, dan pengejar yang menerjang.
- Gugur di duel 5.4 mengulang dari putarannya, dan jumlah kena tetap dihitung.

### Cutscene Fase 5 bergerak
- Terpasang di halaman Fase 5, dalam dua bahasa: pembuka dan penutup 5.1, pembuka 5.2 dan penutup untuk tiap front, pembuka 5.3, serta pembuka, penutup, dan kredit 5.4.
- Penutup 5.2 mengikuti front yang dibela.
- 5.4: langit biru pertama kali muncul di penutupnya. Adegan langit 3D tetap diputar kalau misinya diulang.
- Kredit bergambar 3D diganti versi manga. Sesudah cincin di matahari mengecil, layar hitam sebentar, lalu layar judul biru. Versi lama tinggal sebagai cadangan kalau bahannya gagal dimuat.

### Misi 5.4 Jantung, langit biru, dan kredit
- Lorong raksasa bersel cahaya. Penjaga di balkon mengangkat tangan, dan tidak ada yang menyerang. Menembak mereka bisa, tidak dibalas, dan menghilangkan satu bintang.
- Duel Cermin tiga putaran di dalam ruang bulat: ia menyerang dulu, lalu menirukan pemain, lalu memburu dari belakang dan menerjang. Tidak ada tempat terbang tinggi atau menjauh.
- Tembakan terakhir ditekan pemain sendiri. Selama pemain diam, permainan menunggu.
- Perisai robek dan langit biru menyebar seperti tinta. Sesudahnya layar judul dan terbang bebas berlangit biru.
- Kredit dengan lima gambar (yang selamat di 5.2 ikut tampil), geladak yang sepi, dan cincin yang mengelilingi matahari. Kalau kreditnya dilewati, kejadian itu berlangsung sekali di layar judul.

### Perbaikan Fase 5 dari ulasan kedua
- Desain baru dipasang: hewan berbulu, akar kayu, inti tua berkelopak, dan Tembok Besar yang rinci. Di kejauhan Tembok memakai versi ringan dari sesi desain, jadi jumlah segitiganya sekitar separuh.
- 5.4: awan ikut berubah saat birunya lewat, putih dengan bayangan biru muda. Tembakan terakhir baru bisa ditekan sesudah satu salam penuh. Putaran kedua lebih panjang. Kredit hanya menyebut yang diselamatkan di 5.2.
- 5.3: pintu perisai menunggu kalimat Cole selesai, dan kawan yang tertinggal menyusul sebelum mereka bicara lagi.
- 5.1: inti tua tidak pernah terangkat tanpa pemain menggeser pesawatnya. 5.2 di Kadet: kondisi jet pulih lebih lambat.

### Perbaikan 5.1 dan 5.2 dari ulasan penguji
- 5.1: percakapan Hana dan Zainab tidak lagi terpotong; kaitnya menunggu sampai selesai. Tiap kali kehabisan waktu selalu mendapat tambahan, jadi tidak ada jalan buntu, dan layar gagal mengingatkan burner.
- 5.1: Miring lepas kalau ditahan lebih dari 2,8 detik. Di Kadet inti tua tidak terangkat sendiri. Jatuh dan tambahan waktu dari mengulang ikut dihitung di bintangnya. Turun di Ace lebih tenang.
- 5.2: kedua titik merah terlihat di peta. Kabut Laras lebih cepat menipis di Pilot dan Ace. Menara yang pernah hilang tetap dihitung sesudah mengulang. Laras tidak berkata "lengkap" kalau ada kabin yang terbungkus.
- Kapal yang jatuh di 5.2 dan 5.3 ikut dihitung untuk 6.0.

### Misi 5.3 Pintu Langit
- Naik dari laut sampai batas udara dengan Amber Wing dan puluhan jet: menembus badai petir, lautan awan, lalu udara tipis yang membuat kendali licin dan suara hilang.
- Empat kawan dikejar bergantian dan harus ditolong. Yang selamat di 5.2 terbang di sebelah kanan.
- Perisai dibuka dengan menahan jet di simpulnya. Di luar, matahari putih dan terlalu besar.
- Lengkung bumi, bintang siang hari, dan perisai yang tersibak.

### Misi 5.2 Dua Front
- Peta dengan dua panggilan yang terus terdengar, tanpa hitungan mundur. Pemain memilih front dan pesawatnya, dan pilihannya disimpan untuk 5.3 dan Fase 6.
- **Tembok Besar**: menjaga lima menara regu Togar, memotong akar damar yang merambat di tembok, lalu menandai kapal besar supaya semua menara menembaknya.
- **Air Terjun Victoria**: mengawal Kapten Laras dari kabut ke kabut dengan tombol Maju, memecah tebing untuk membuat kabut baru, lalu menjatuhkan sungai ke kapal yang menghalangi.

### Misi 5.1 Di Bawah Es: Fase 5 dibuka
- Turun pelan ke retakan es di Antartika dengan Camar kutub sambil memasang lima suar, mengangkat inti tua dari ruang di dasarnya, lalu keluar melawan waktu lewat jalan yang sama yang sekarang runtuh.
- Empat jenis runtuhan dengan cara menghindar yang berbeda, dan mulut retakan yang menutup dan wajib miring.
- Hutan hijau di dalam es, dan hewan kecil yang membuka matanya.
- Tema warna baru: naik ke angkasa (5.3), dan langit biru yang menyebar seperti tinta (5.4). Birunya belum tampil di mana pun.

### Desain Fase 6
- Semua benda untuk misi 6.1 sampai 6.5 dan kedua akhir cerita (`docs/pesawat/fase-6.md`, `npm run fase6`). Berisi spoiler.

### Fase 6 dibetulkan sesudah ulasan 6.2 sampai 6.5
- 6.2: bar bertahan dan bar kuncian Zainab tidak lagi bernama mirip, penanda jelaga tidak menimpa kaca spion, dan Kadet tidak bisa lagi berputar terus tanpa pernah gagal.
- 6.3: bintang menara sekarang "masih di atas 80%", dan pilot yang jatuh sempat ditolong di semua tingkat karena kawan lebih sering menjaga menara. Angka jarak yang bertumpuk menjadi tanda kecil.
- 6.4: lingkaran di ruas terakhir tidak menutupi tombol Misil. Petunjuk "ikuti Cole" hanya untuk ruas bangkai, karena di hujan pecahan yang menentukan adalah tiang merahnya.
- 6.5: bisikan Ibu terdengar dua detik sebelum cincinnya hijau, dan tetap terbaca walaupun pemain langsung Roll.

### Misi 6.5 Siap?, kedua akhirnya, dan New Game+
- Berpamitan di lapangan akademi: pemain memilih siapa yang didatangi, dan menekan sendiri "Siap?" untuk tiap orang. Sekar selalu yang terakhir.
- Satu putaran dengan Pipit lewat delapan gerbang dari misi pertama, tanpa musuh dan tanpa gagal. Kalau jempolnya dilepas, Pipit hafal jalannya. Di gerbang kedelapan mesinnya mati, benih terakhir jatuh, dan akar emas menjalar di laut.
- Satu cincin, lebih lambat dari semua cincin sebelumnya. Diam saja berarti akhir "Siap". Roll di dalam pita hijau berarti akhir "Penjaga". Roll yang terlalu cepat tidak dihitung.
- Sesudah tamat: kedua akhir bisa ditonton lagi, kapal Penjaga bisa dipakai di mode bebas dan semua tantangan, dan cincinnya bertuliskan "Siap?".

### Desain pesawat Fase 4
- Alap Damar, Walet Damar, dan Rajawali Damar: pesawat Fase 3 yang disatukan dengan mesin musuh. Nyala ambernya makin liar kalau burner dipakai lama. Belum dipasang di game (`docs/pesawat/fase-4.md`, `npm run fase4`).
- Walet Damar dan Rajawali Damar disetujui. Alap Damar kini dua versi untuk dipilih: satu mesin besar di tengah, atau kedua mesinnya damar. Kapal Cermin dirancang.
- Sisa benda Fase 4 punya usulan desain: gerbang uji, hanggar es, lava dan uap, pos pengintai, jet skuadron kedua, jet di dalam damar, pesawat Dr. Leyla, balon udara, misil manusia, Pipit tua, penjara gurun, kota batu, senapan penjaga, Fajar, dan pembawanya. Pengejar 4.5 memakai ulang jet skuadron.
- Alap Damar versi A dipilih jadi yang resmi. Sisik sayap Walet Damar diperkecil. Pembawa Fajar lebih gelap dan lebih rinci. Logo Direktorat dirancang, dipakai di pembawa Fajar dan enam jet pilot muda. Desain semuanya disetujui pemilik game; belum dipasang di game.
- Semua desain Fase 4 disetujui dan final, termasuk kapal Cermin dan benda tiap misi. Catatan Cermin disesuaikan dengan naskah 4.3: badan kapal tanpa merah, kain merah kusam di leher pilotnya hanya terlihat saat kokpit berhadapan dengan kokpit.

### Misi 6.4 Longhorn
- Aurora di seluruh langit dan pantulannya di laut. Kota demi kota di bawah memadamkan lampunya, lalu berpendar keemasan.
- Satu kali kena berarti mengulang, dari titik ulang yang dekat. Tiang merah menandai tempat pecahan armada akan jatuh, di semua ketinggian.
- Yang selamat di 5.2 mengubah ruas tengahnya: Togar membuka lubang di dinding pecahan, atau Laras mengisi bahan bakar di udara.
- Di puncak, pemain melontarkan mesinnya sendiri kepada Cole.

### Penutup 4.5: sepatu anak
- Sepatu anak di antara barang-barang Bayu sekarang sepatu kulit cokelat, bukan sepatu merah.

### Penutup 4.6 bergerak
- Penutup 4.6 terpasang di halaman Fase 4, dalam dua bahasa. Semua cutscene Fase 4 sekarang bergerak.

### Misi 6.3 Suara Dunia
- Menjaga menara siaran di Alpen tanpa radar dan tanpa kunci misil: semua dibidik dengan tangan. Rudal tanpa awak datang dalam tiga lapis, dan yang terakhir harus kena beberapa kali.
- Seiring siaran Marsekal, jet Direktorat berhenti menembak satu per satu dan ikut menjaga.
- Di akhir, pemain sendiri yang bertanya "Siap?" kepada seluruh dunia.
- 6.0 dan 6.1 dibetulkan sesudah ulasan: pertanyaan "Boleh?" terbaca utuh, ibu Bayu terlihat dalam adegan penuh layar, dan pembuka Cermin punya bidikan dekat.

### Misi 6.2 Harmattan
- Zainab memburu Bayu di atas Kano yang hangus. Tidak ada cara menang: pemain bertahan tiga putaran, dari misil, senapan, lalu kunci yang dilepas dengan bersembunyi di kolom jelaga.
- Radar sudah tidak ada. Arahnya dibaca dari kaca spion.
- Menembak Zainab tidak dilarang, tetapi ia selalu menjawab "Tidak", dan misilnya berbelok.
- Sektor yang dulu sengaja dibiarkan di 3.4 masih keemasan, dan Hana menyebutkannya.
- Desain Fase 6 terpasang: Amber Wing, pengejar Direktorat, kapal selam Sekar, reruntuhan, dan pasar emas. Semua cutscene Fase 6 sekarang ada sebagai teks bergambar.

### Fase 6 dimulai: Pembuka Cermin dan misi 6.1 KM Teratai
- Langit biru untuk pertama kalinya, dengan cincin di sekeliling matahari yang mengecil di tiap misi. Pohonnya tetap merah.
- Pembuka 6.0 berupa cutscene teks bergambar: pemain sendiri yang membuka kokpit, angka "Musuh jatuh" miliknya rontok, dan "Diselamatkan: 0" muncul.
- Misi 6.1: misil sekarang menyelamatkan. Badai matahari mematikan mesin para pengejar, dan pemain membungkus mereka sebelum menghantam laut, sesudah bertanya "Boleh?".
- Misil manusia tanpa cincin: lampu dan nada saja. Lima komponen damar tampil di HUD, dan radar padam di akhir misi.
- Musuh yang dijatuhkan di Fase 2 dan 3 sekarang dihitung, untuk pembuka 6.0.

### Misi 4.6 Fajar: Fase 4 lengkap
- Lembah berteras di Andes. Pipit menembus tembakan penjaga untuk memberi peringatan, lalu Rajawali Damar mengantar penduduk.
- Tiga perjalanan yang berbeda: yang pertama tenang, yang kedua melawan angin lembah bersama Cole, yang ketiga bermuatan penuh ke tempat tinggi. Perjalanan keempat keluar dari lembah.
- Mendarat tegak: geser ke tengah lapangan dengan jempol kiri, ketinggiannya turun sendiri.
- Hitungan mundur besar di kiri atas. Cahaya putihnya datang tanpa suara; bunyinya menyusul.
- Rajawali Damar masuk Hanggar. Layar "Akhir Fase 4".

### Misi 4.5 Tanpa Cincin
- Lari malam dengan Pipit tua, lewat ngarai merah Australia sampai ke pantai. Tidak ada senjata dan tidak ada cincin: hanya lampu, nada, dan kaca spion.
- Tiap pengejar punya cara menyerah sendiri: Cole dibutakan debu, Mateo tidak muat di celah sempit, dan Zainab kehabisan bahan bakar.
- Tidak ada pengejar yang bisa jatuh. Masuk celah dengan burner membuat sayap Mateo tergores, dan bintang kedua hilang.
- Di garis pantai pemain menggoyangkan sayap. Kalau tidak pun, Zainab tetap melepaskannya sesudah 12 detik.
- Pipit tua masuk Hanggar.

### Misi 4.4 Konferensi
- Kapadokia di waktu fajar, dengan 360 balon udara. Pemain mengikuti pesawat Dr. Leyla di antaranya tanpa menyenggol satu pun.
- Camar tidak bersenjata. Tembakan ke pesawat Leyla dihalangi di tempat yang ditandai, lalu ditangkis dengan Roll tepat waktu.
- Satu misil tanpa cincin di akhir tidak bisa dihentikan. Ledakannya api dan asap, bunyinya terlambat setengah detik.
- Radio 4.4-05 menampilkan kalimat Turki aslinya di atas terjemahan alat penerjemah.
- 4.2 dan 4.3 disesuaikan lagi dengan saran penguji: bantuan sesudah empat kali kena, petunjuk yang muncul bertahap, dan kain merah yang lebih jelas.

### 4.1 dan 4.2 sesudah ulasan
- 4.1: melepas Damar saat jet menarik sekarang memotong Kendali, dan tarikan berikutnya datang lebih cepat dan lebih kuat. Dulu itu cara termudah menamatkan misi.
- 4.1: panel berlabel Kendali, Sisa, dan Terbaca. Tombolnya bergambar api, penanda gerbang turun ke tengah lubang, jeda tidak lagi menghapus bintang ketiga, dan misi berhenti begitu gerbang yang perlu tidak mungkin tercapai.
- 4.2: hitungan 90 detik mundur 8 detik tiap kena Cermin, jadi babaknya tidak bisa ditonton saja.
- 4.2: kawan yang meternya penuh tersangkut damar dan mundur, lalu kembali. Bintangnya disembunyikan sampai tamat supaya kejutannya utuh. Pilot dan Ace lebih berat.

### Misi 4.3 Cermin
- Duel satu lawan satu di padang garam. Langitnya terpantul utuh, dan kedua jet punya bayangan cermin di bawahnya.
- Ia menirukan gerakan pemain setengah detik kemudian. Roll dulu, lalu tembak saat ia ikut berputar, adalah satu-satunya cara mengenai sayapnya.
- Pemain selalu kalah, tetapi tidak ada layar gagal dan tidak ada musik. Cincin terakhir berhenti sendiri.
- Salam sayap di akhir bisa dibalas: kiri, kanan, kiri.

### Misi 4.2 Tamu Tak Diundang
- Amazon di atas lautan awan: tiga pos pengintai, penyergapan yang membekukan skuadron kedua, 90 detik melawan Cermin, lalu keluar menembus air terjun.
- Selama penyergapan tiap kawan punya meter sendiri. Dua kawan terbungkus berarti gagal.
- Cermin menghindari setiap misil dengan roll, dan cincinnya mengecil jauh lebih lambat.
- Walet Damar dan Cermin masuk Hanggar.
- 4.1: semburan uap sekarang benar-benar menyembur bergiliran, dan lampu gerbang padam sesudah dilewati.

### Misi 4.1 Mesin yang Berbisik: Fase 4 dibuka
- Uji terbang Alap Damar di Islandia, di atas sungai lava di antara es: 26 gerbang uji dalam empat babak (lava lurus, semburan uap, celah es, lari terakhir).
- Burner damar mengisi sendiri dan menarik jet ke samping. Tarikannya dibujuk dengan condong sedikit ke arahnya; melawan membuatnya hilang kendali. Tiga kali hilang kendali berarti gagal.
- Latihan tiga langkah saat pertama kali, cara main bergambar di lembar misi, dan titik ulang di tiap babak.
- Radar kecil dengan titik yang bertambah selama burner dipakai. Tidak dijelaskan, sesuai naskah.
- Tab Fase 4 di daftar misi, dan Alap Damar di Hanggar. Cutscene-nya masih teks.

### Desain Fase 5
- Amber Wing hibrida penuh dengan lima teknologi damar yang bisa dilepas satu per satu, Camar kutub, inti tua, hutan hijau di dalam es, Tembok Besar, Air Terjun Victoria, perisai, kapal utama, lorong, Penjaga di balkon, dan Jantung (`docs/pesawat/fase-5.md`, `npm run fase5`). Belum dipasang di game.

### Perbaikan panel cutscene Fase 3
- 3.0: Mayor Wulan di mejanya, kelima jet terlihat utuh, dan bola kertas di lantai ikut bergerak.
- Pembuka 3.1: kelima jet terlihat utuh. Pembuka 3.2: tetes air lebih kecil. Penutup 3.5: jet Cole tanpa tanduk.

### Babak akhir 3.6 dirombak
- Tiap penopang punya tantangan sendiri: yang pertama terbuka, dua berikutnya menutup pelindung bergantian, dan lampu yang terakhir bergerak sambil puing berjatuhan.
- Penanda penopang diperbaiki: dulu kiri dan kanan tertukar. Yang patah bertanda silang, dan papan di kiri atas menghitungnya.
- Lumbung makin miring tiap penopangnya patah. Jatuhnya terseret dua kilometer: sayapnya patah, tebing batu roboh, dan paritnya tertinggal di gurun, lalu lentera naik dalam sunyi.

### Misi 3.5 lebih jelas
- Latihan singkat saat pertama kali: dua tempat yang dijaga, memindahkan kawan, memancing kapal kecil, lalu mengebom kapal besar. Bisa dilewati, dan bisa diulang dari tombol Latihan di lembar misi.
- Hulu dan Hilir di layar menjadi Bendungan dan Pompa, dengan persen terbungkus dan jumlah kapal yang menyerang.
- Tombol kawan memuat nama lengkap, tempat yang dijaga, dan keahliannya. Pesan serangan menyebut tindakannya.
- Lembar misi memuat cara main tiga baris bergambar.

### Akhir misi 3.4 lebih singkat
- Jeda dari bom terakhir Zainab sampai cutscene penutup menjadi sekitar 8 detik, dari sekitar 19 detik. Heningnya 3 detik, dan radionya tetap terbaca.

### Cutscene 3.5 dan 3.6: Fase 3 lengkap
- Pembuka dan penutup 3.5 serta 3.6 bergerak, dalam dua bahasa. Semua cutscene Fase 3 sekarang terpasang.
- Teks bawah 3.5 dan 3.6 dilengkapi: 18 kalimat hilang atau terpotong saat panel berganti.

### Misi 3.6 Lumbung
- Penutup Fase 3 di Grand Canyon, dengan Walet serbu: menyusup di dasar ngarai, dikejar sambil tebingnya runtuh, lalu naik tegak lurus dan mematahkan tiga penopang.
- Mateo membuka celah terakhir dan mendarat di tepi sungai. Lumbung jatuh ke gurun, dan ribuan lentera naik dari bangkainya.
- Tiga kesempatan: jatuh pertama dan kedua langsung lanjut dari titik ulang.

### Cutscene 3.3 dan 3.4, dan perapian Fase 3
- Pembuka dan penutup 3.3 serta 3.4 bergerak, dalam dua bahasa. Tulisan di dalam gambarnya ikut bahasa yang dipilih.
- Peta hasil 3.4 selalu tampil sebelum lanjut ke 3.5.
- Penanda Maju di 3.1 tidak lagi tertutup radio atau pesan, dan aurora di 3.2 memantul di air fjord.

### Misi 3.5 Hujan di Sungai Nil
- Misi baru: memimpin Cole, Hana, dan Mateo menjaga bendungan dan stasiun pompa di delta Nil. Tiap kawan dipindahkan dengan satu ketukan.
- Kapal kecil dipancing ke dekat kawan, kapal besar dibom dari atas, dan tombol Ulangi untuk bertanya saat aba-aba Cole membingungkan.

### Misi 3.4 Ladang Damar
- Misi baru dengan pengebom Rajawali di atas Kano: kamera dari atas, bom yang digeser angin, gelombang pasir, dan kapal pengejar yang dihindari dengan Elak.
- Layar hasilnya berupa peta enam sektor, tanpa bintang.

### Misi 3.3 Topan
- Misi baru dengan Alap Mk II: menembus badai sambil menghindari petir, naik ke atas lautan awan, turun lewat mata topan untuk menjaga pelabuhan evakuasi, lalu mengawal kereta terakhir di tepi pantai.
- Mata topan yang bergeser adalah satu-satunya tempat tanpa angin. Di luarnya jet terdorong, dan pelat di sayapnya menyala.
- Close-up Alap Mk II diputar sesudah pembuka 3.3: sayapnya membuka di geladak, lalu kamera mengelilinginya di udara, dengan asap sayap, pelat yang menyala toska, dan deru mesinnya sendiri. Sesudah misi ini tamat, pelat asingnya tidak ada lagi di Hanggar.

### Empat cutscene Fase 3 terpasang
- **Surat Mayor Wulan** (penyambung dari Fase 2), **pembuka 3.1**, **penutup 3.1**, dan **penutup 3.2** diputar bergerak di halaman Fase 3, dalam dua bahasa.
- Urutan 3.1: surat, pembuka, close-up jet, tenda, terbang. Tombol Tonton pembuka memutar semuanya.
- Tombol Lewati milik adegan pendaratan 3.2 tidak lagi tertinggal di atas cutscene penutupnya.

### Close-up jet skuadron di pembuka 3.1
- Sesudah para pilot dikenalkan, jet Zainab, Cole, Mateo, dan Hana tampil dari dekat, masing-masing 7 detik, lalu cerita berlanjut ke tenda pengarahan. Tanpa narasi, dan bisa dilewati.
- Kamera mengelilingi tiap jet satu putaran, dan asap panjang keluar dari kedua ujung sayapnya.
- Tiap jet punya deru mesin sendiri, dan suaranya berubah mengikuti letak kamera: siulan dari depan, semburan dari belakang.
- Peralihannya melebur dari gambar ke gambar, tanpa layar hitam.
- Dialog tenda sekarang selalu diputar sesudah close-up, juga di halaman utama yang masih memakai teks.

### Sayap Walet merapat di celah 3.1
- Sayap luar Walet ketinggian terbentang di lembah dan saat menunggu, lalu merapat ke belakang ketika masuk celah, dan terbentang lagi sesudah keluar.
- **Lebar tabrakannya sekarang sama dengan yang terlihat** di semua tingkat: 16 m ke tiap sisi saat terbentang, 7,5 m saat rapat.
- Dinding celah tersempit lebih tegak, jadi jet dengan sayap rapat tetap harus dimiringkan.
- Di Hanggar sayapnya merapat dan terbentang bergantian.

### Misi 3.1 dan 3.2 sesudah dicoba pemilik game di HP
**3.1 Siap**
- **Longsor tidak bisa lagi dilewati dari atas.** Badai puncak meniup salju melintang di atas celah: di atas 112 m angin menekan jet turun, pandangan memutih, dan layar mengatakan kenapa. Timbunannya sekarang lebih tinggi daripada yang bisa dicapai.
- **Lebih bervariasi:** empat longsor, satu di antaranya susulan dari seberang; bongkahan es yang jatuh dari bibir tebing dengan bayangan sebagai tanda; jembatan salju yang rontok; dan debu salju yang menutup pandangan sebentar.
- Bantuan di Kadet dikurangi. Di Pilot dan Ace, es lebih mengincar letak jet.

**3.2 Bangkai**
- **Rintangannya beragam:** karang tunggal, karang berpasangan yang dilewati di tengah, lengkungan batu, dan angin fjord yang mendorong bangkai.
- **Tembakannya berpola:** satu dari depan, dari samping yang datang lebih cepat, dan rentetan dua atau tiga.
- **Ayunan dimulai dari pesawatnya.** Camar miring dan bergeser, kabelnya menegang, bangkai tertinggal oleh beratnya, menyusul lewat puncak, lalu mereda.
- **Akhir di Meridian dibuat utuh, 16 detik:** mendekat dari buritan sambil melambat, mesin menengadah, bangkai diturunkan sampai menyentuh, kabel lepas dan pesawat terangkat ringan, lalu Camar mendarat di dudukannya. Bisa dilewati.

### Halaman kedua: cutscene Fase 3
- Halaman "Cerita Amber Wing, Fase 3" dibuat, dengan cutscene pertama yang disetujui: tenda di misi 3.1 dan pembuka 3.2, dua bahasa, tanpa pemadatan.
- Tombol "Dengan cutscene" di Fase 3 halaman utama membukanya, dan tombol "Fase 1 dan 2" di sana kembali ke halaman utama.
- Pembuka 3.1 yang masih teks tidak lagi mengulang dialog tenda kalau cutscene tendanya sudah ada.

### Feri, perahu nelayan, dan bom
- Dua feri dan delapan perahu nelayan terombang-ambing di laut tempat uji berangin, tanpa mengubah jalur atau gerbangnya. Yang sama dipakai misi 3.3 nanti (`m33/armada.ts`).
- Perahu yang jauh memakai bentuk ringan, jadi kelancarannya tetap sama dengan misi 2.3.
- Bom pembakar siap dipakai misi 3.4 (`BOM` untuk dekat, `BOM_JAUH` untuk yang jatuh berderet), belum tampil di mana pun.
- Bahan cutscene Fase 3 diambil terpisah dari Fase 1 dan 2 (`npm run bahan:fase3`), tanpa pemadatan.

### Bangkai baru di 3.2, dan jalur halaman kedua untuk Fase 3
- Bangkai di kabel 3.2 memakai rancangan yang rinci: taring toska yang patah, dibelit sabuk ke satu cincin, dengan sarang amber di patahannya. Ia menggantung searah kabel, jadi ayunannya terbaca.
- Kamera 3.2 mundur sedikit supaya bangkainya selalu terlihat utuh. Batas sentuhnya disesuaikan dengan bentuk barunya.
- Cutscene Fase 3 akan berada di halaman kedua selama masa uji, supaya tidak dipotong atau diturunkan mutunya. Alatnya siap; halamannya dibuat saat cutscene pertama disetujui.

### Pesawat dan kendaraan Fase 3 dipasang
- Misi 3.1: jet Zainab, Cole, dan Mateo memakai bentuknya sendiri, dan konvoinya dua belas truk hias.
- Misi 3.2: Bayu menerbangkan Camar. Mesinnya menengadah saat mengangkat dan menurunkan beban, mendatar saat terbang, dan sedikit menengadah saat mengerem. Baling-balingnya berputar.
- Meridian yang sebenarnya menunggu di ujung 3.2. Akhir misinya baru: Camar melayang di atas geladak, menurunkan bangkai, melepas kabel, lalu naik.
- Kamera 3.2 sedikit lebih tinggi, supaya bentuk Camar terbaca. Batas tabrakannya disamakan dengan sayap barunya; hasil semua pilot uji tidak berubah.
- Hanggar memuat Camar, Rajawali, dan jet Zainab, Cole, serta Mateo. Rajawali masih siluet sampai misi 3.4 dibuat.
- Close-up skuadron memakai jet Zainab dan Mateo yang baru.
- Feri, perahu nelayan, dan bom belum dipasang karena masih diperhalus.

### Alap Mk II: tempat uji berangin dan close-up pesawat
- Daftar misi Fase 3 punya kartu **UJI**: Alap Mk II di tengah topan. Bukan misi cerita, dan hilang saat masa uji selesai.
- **Sayap mengikuti kecepatan.** Tanpa burner sayapnya naik dan belokannya tajam. Dengan burner sayapnya rata, jetnya melesat, dan beloknya lebar.
- **Tahan angin.** Saat angin kencang pelatnya menyala toska terang tetap, dan menahan 55% dorongan ke samping.
- **Firasat.** Satu kilatan lewat di sayap 1,5 detik sebelum musuh muncul. Tidak ada tulisan yang menjelaskannya.
- **Close-up pesawat** dari model game, bisa dilewati: empat jet skuadron (13 detik) dan Alap Mk II di geladak (8,6 detik). Ditonton dari kartu UJI; belum disambungkan ke misi 3.1 dan 3.3.
- Alap Mk II ada di Hanggar, terbuka sesudah diterbangkan di tempat uji.

### Walet Fase 3 dan jet Hana dipasang
- Misi 3.1: Bayu menerbangkan Walet ketinggian dengan enam peti obat di perutnya. Aturan dan tingkat kesulitannya tidak berubah.
- Jet Hana memakai bentuknya sendiri di 3.1 dan 3.2. Jet Zainab, Cole, dan Mateo masih pengganti.
- Hanggar memuat Walet ketinggian, Walet serbu, dan jet Hana. Walet serbu baru terbuka lewat misi 3.6 yang belum dibuat, jadi sekarang tampil sebagai siluet.
- Walet Fase 2 tidak berubah. Alap Mk II, truk, dan Meridian belum dipasang karena belum disetujui.

### Bentuk pesawat dan benda besar Fase 3 (usulan, belum dipasang di game)
- Misi 3.1: Walet ketinggian, jet Zainab, Cole, Hana, dan Mateo, kapal induk Meridian, truk konvoi, dan peti obat. Setiap jet skuadron memakai lencana lampu amber sesuai naskah.
- Misi 3.2 sampai 3.6: Camar bermesin menengadah, bangkai kapal, Alap Mk II, kereta evakuasi, kapal pengungsi, Rajawali, Walet serbu, dan Lumbung. Varian Alap dan Walet dibangun di atas bentuk aslinya, yang tidak diubah.
- Sesudah penilaian pemilik game: Walet ketinggian, Walet serbu, dan Meridian dibuat lebih hi-tech, Meridian mendapat peluncur ganda, jet Hana bermesin ganda, kepala truk lebih rinci, dan Alap Mk II dirancang ulang: badan arang, pita amber, siluet X, dan pelat mati dari bangkai kapal mereka. Kedua Walet dan jet Hana mendapat badan yang menyatu dengan sayap, tepi belakang bergerigi, dan nosel datar. Walet Fase 2 tidak berubah. Sayap Alap Mk II naik turun menurut kecepatan dan pelat aliennya bisa menyala toska, berkilat sekali sebagai firasat, atau dilepas (saat padam warnanya toska tua yang redup); sayap luarnya bisa membuka dari terlipat dan rodanya masuk (`gerakAlap2`). Jet Zainab, jet Mateo, dan Rajawali mendapat sentuhan modern sedikit. Mesin Camar kini berengsel di celah sayap dengan silinder pendorong, dan baling-balingnya berputar (`gerakCamar`). Feri, perahu nelayan, dan bom pembakar dibuat ulang lebih rinci, dengan bentuk ringan untuk yang jauh. Sayap Walet ketinggian merapat ke belakang untuk celah sempit 3.1 (`gerakWalet`), disetujui; gerakannya belum dipasang di misi. Lencana Alap Mk II, Zainab, dan Mateo digeser supaya tidak tertembus bagian lain. Belum dipasang di game. Jet Zainab dan Cole disetujui.
- Halaman yang bisa diputar: `npm run fase3`. Ketetapan, kalimat prompt, dan lembar acuannya di `docs/pesawat/fase-3.md`.

### Misi 3.2 Bangkai
- Membawa bangkai kapal musuh di ujung kabel lewat fjord Norwegia, di bawah aurora, sampai ke Meridian. Bebannya bandul sungguhan: belokan keras mengayunnya jauh, dan karang berlampu merah cukup tinggi untuk disenggolnya.
- Camar tidak bisa Roll. Tombolnya menjadi **Ayun**: di dalam cincin, beban dilempar ke samping dan cahayanya lewat di antara kabel dan pesawat.
- Meter kecil di kiri atas menunjukkan ayunan. Peringatan karang menyebut sisi yang aman di Kadet dan Pilot.
- Camar, Meridian, dan jet kawan masih pengganti sementara. Pembuka dan penutupnya masih teks.
- Bayangan jet tidak lagi memanjang naik di dinding tebing yang curam, di semua misi.

### Fase 3 dimulai: misi 3.1 Siap
- Misi baru di celah salju Himalaya: terbang beriringan dengan skuadron, menunggu aba-aba Cole yang tidak pernah jelas, longsor yang pasti terjadi, lalu celah miring. Layar hasilnya tetap "berhasil", seperti di naskah.
- Selama menunggu, jet berputar sendiri. Panel menulis apa yang ditunggu, sudah berapa lama, dan sisa bahan bakar, supaya pemain tidak mengira game-nya macet. Sesudah ada bunyi di radio, penanda hijau menunjuk celahnya. Kalau layar tidak disentuh, jet akhirnya masuk sendiri.
- Tiap senggolan merusak satu kotak obat: enam di Kadet, empat di Pilot, tiga di Ace. Longsor memberi tahu sisi yang aman.
- Medan bersalju, truk obat di jalan tebing, dan bendera doa. Jet Zainab, Cole, Mateo, dan Hana masih pengganti sementara (`src/story/skuadron.ts`).
- Pembuka, tenda pengarahan, dan penutupnya masih berupa teks sampai cutscenenya jadi. Tab Fase 3 ada di daftar misi, dan "Lanjut" sesudah 2.4 membuka 3.1.

### Narator bahasa Inggris (untuk dicoba, belum dinilai pemilik game)
- Kalau game memakai bahasa Inggris, ke-21 cutscene bersuara Inggris dengan subtitle Inggris. Bahasa Indonesia tidak berubah.
- Gambarnya sama persis. Jam suara Inggris dipetakan ke jam gambar di tiap panel dan kalimat, dan lajunya berubah halus, jadi gerak yang sudah disetujui tidak diubah.
- Hanya suara bahasa yang dipilih yang diunduh. Mengganti bahasa di tengah cutscene langsung mengubah teksnya; suaranya ikut mulai cutscene berikutnya.
- Satu adegan bisa diganti rekamannya tanpa menyentuh yang lain: `python3 tools/suara-en.py --dari <branch> 1.2-buka`.

### Bidikan 1.2 yang mudah dilihat dan tidak lepas, dan layar penuh di HP
- Pointer kamera atas di 1.2 digambar ulang: lebih besar, tebal, dan bergaris tepi gelap. Hijau dengan garis silang saat mengunci, jingga saat sasarannya tertutup kabut. Yang lama tidak kelihatan di pasir dan kabut.
- Bidikan menempel ke tanah, bukan ke layar. Saat jari diam atau dilepas ia tinggal di tempatnya, dan mengikuti sasaran yang terkunci (rakit dan kereta juga) sampai pemain menggesernya. Di Ace ia ikut bergerak tanpa ditarik ke tengah.
- Sesudah melewati sasaran yang dipegang, jet terbang lurus dulu lalu berbalik. Tadinya ia terus berputar mengejar pointer. Pointer menunggu di tepi layar, dan tidak lagi tertutup tombol, radio, atau pesan.
- HP: sentuhan pertama membuka layar penuh, dan ada tombol "Penuh" di layar judul, menu, jeda, dan cutscene untuk masuk lagi. Arah dikunci mendatar kalau browser mengizinkan.
- HP yang dipegang tegak mendapat ajakan memutar HP. Permainan dan cutscene menunggu selama ajakan itu tampil, dan pemain boleh tetap main tegak.
- Layar mendatar yang pendek karena bilah browser dirapikan: tombol Terbang di lembar misi tidak lagi di bawah layar, dan tombol terbang tidak saling menutupi.

### Cutscene tengah 2.3 Laguna
- Cutscene Laguna (28 panel, 1 menit 59 detik) terpasang di misi 2.3, diterima pemilik game (sesi manga, bdec770). Ia diputar begitu jet sampai di mulut laguna.
- Pendaratan, desa, dialog, dan naiknya armada sekarang hanya ada di cutscene. Sesudahnya cuma lepas landas sekitar 3 detik di 3D, lalu pelarian, jadi tidak ada yang tampil dua kali.
- Adegan 3D yang lengkap, dengan dialog radionya, tetap disimpan sebagai pengganti kalau cutscene gagal dimuat.
- Halaman game bertambah 13 MB menjadi 196 MB.

### Laguna 2.3 terpasang di game
- Kedua Walet mendarat dilihat dekat dari samping: bantalannya mengembang, menyentuh air, lalu terapung dengan mesin diredam. Setelah itu desa terlihat dari jauh, dari bawah ceruk.
- Sesudah armada naik, keduanya lepas landas dan bantalannya mengempis masuk ke badan. Kalau adegannya dilewati, bantalannya mengempis di awal pelarian.
- Bayangan kedua Walet jatuh di permukaan air selama adegan ini. Tadinya ia digambar sedikit di atas air, jadi menutupi bantalan dan buih seperti goresan hitam. Bayangan saat terbang tidak berubah.
- Gubuk, anak, dan sosok kaca dari dekat tidak lagi ada di adegan 3D. Dialognya tetap di radio, di atas desa dari jauh, sampai cutscene `2.3-tengah` jadi.
- Adegan laguna menjadi 28 detik, dari 33. Aturan dan kesulitan misi tidak berubah.

### Desain laguna 2.3
- Permintaan pemilik game: tunjukkan cara Walet mendarat di air dengan teknologi yang masuk akal, dan perbaiki bentuk alien serta desanya.
- Walet: bantalan karet di perut menggembung sendiri saat mendekati air dan menyatu dengan badan, seperti kendaraan amfibi. Usulan pertama dengan kaki dan ski ditolak. Bentuk saat terbang tidak berubah.
- Percikan air berupa semburan, tetes, dan buih piksel, menggantikan bongkahan yang mirip es. Lebih ringan dari sebelumnya.
- Desa dibuat ringan dan hanya untuk dilihat dari jauh; rumah dan anak dari dekat masuk cutscene.
- Halaman yang bisa diputar: `npm run laguna`. Penjelasan dan gambar di `docs/laguna/`.

### Bahan cutscene: disimpan di HP, dan tahan jaringan putus
- Cutscene yang sudah diunduh disimpan di HP. Diunduh lagi hanya kalau versinya berubah, dan bisa diputar tanpa jaringan.
- Selama misi, penutup misi itu dan pembuka misi berikutnya diunduh di latar, satu berkas pada satu waktu.
- Unduhan menampilkan persen dan MB. Kalau lambat atau putus, pemain bisa mencoba lagi, membaca teksnya, atau melewati. Unduhan yang terpotong diteruskan, tidak diulang dari awal.
- Alamat bahannya satu pengaturan (`VITE_BAHAN`). Bawaannya tetap di samping halaman game.
- Batas tunggu jaringan tidak berjalan saat HP sibuk menyusun dunia misi. Tadinya di HP lambat cutscene bisa jatuh ke teks walau berkasnya sudah datang.
- Halaman game memakai gambar versi Setia: 200 MB menjadi 118 MB, dengan selisih warna paling banyak 2 dari 255. File asli tetap di cabang manga (commit f1d7e66), dan disalin lagi dengan `tools/ambil-manga.py`. Perbandingannya di `docs/bahan/`.
- Kemajuan misi, bintang, dan bahasa pemain lama tidak berubah.

### Cutscene Fase 2
- Delapan cutscene bergerak Fase 2 terpasang: pembuka dan penutup 2.1 sampai 2.4, diterima pemilik game (sesi manga, f1d7e66).
- Fase 2 sekarang berjalan terus seperti Fase 1: pembuka langsung masuk ke penerbangan, dan penutup langsung disambung pembuka misi berikutnya. Tiap fase tetap berakhir di layarnya sendiri, jadi 1.5 ditutup layar "Akhir Fase 1" sebelum 2.1.
- Tujuan misi tampil di sudut layar saat mulai terbang, karena lembar misinya dilewati di alur pertama.
- "Ulangi cerita" juga ada di Fase 2.
- Adegan danau di 2.3 dan adegan akhir 2.4 tetap 3D. Isinya berbeda dari penutup barunya, jadi tidak ada yang tampil dua kali.

### Cutscene lengkap sampai 1.5, layar awal yang jelas, dan jalan kembali di mana-mana
- Cutscene bergerak Prolog sampai penutup 1.5 terpasang (sesi manga, 2d5e323), dan bersambung tanpa layar muat di antaranya. Prolog tidak lagi ditutup dengan logo, atas catatan pemilik game.
- Gambar tiap adegan digabung menjadi beberapa berkas sekitar 8 MB, dari 686 berkas menjadi 51. Halaman game hanya boleh berisi 512 berkas, dan HP tidak perlu lagi mengunduh puluhan berkas kecil per adegan.
- Layar judul sekarang hanya berisi pilihan. Satu tombol hijau selalu menunjuk langkah berikutnya: "Mulai cerita" untuk pemain baru, "Lanjutkan cerita" dengan nama misinya, lalu "Cerita" kalau semuanya tamat. Di bawahnya Daftar misi, Terbang bebas, dan Tantangan ngarai. Tombol terbang baru muncul sesudah memilih.
- Tujuan misi tampil di sudut layar saat mulai terbang di alur pertama, dan bisa dibaca lagi di layar jeda.
- Misi 1.1 mengajari satu per satu: geser jari (dengan contoh geraknya), ke penanda kuning, lalu tahan Roll bersamaan dengan saran Sekar. Tiap petunjuk hilang begitu dilakukan. Kesulitannya tidak berubah.
- Setiap layar punya jalan kembali: tombol Menu di terbang bebas, tombol Daftar misi di cutscene dan layar hasil, serta Menu awal di jeda, daftar misi, dan ngarai. Tombol kembali HP mundur satu langkah: menutup panel Suara, menjeda penerbangan, atau kembali ke layar sebelumnya.

### Cerita tanpa putus, dua bahasa, tanpa kalimat berulang
- Pertama kali dimainkan, cerita berjalan terus: Prolog, pembuka 1.1, terbang, penutup, pembuka 1.2, sampai penutup 1.5. Tidak ada lembar misi atau layar hasil di tengahnya. Bintang tiap misi tampil sebagai pita kecil, dan gambar terakhir penutup menutupi pergantian ke misi berikutnya. Lembar misi dan layar hasil tetap ada saat misi dipilih lagi dari daftar.
- Prolog sampai 1.5 dihitung sebagai adegan baru setelah versi bergeraknya terpasang, jadi diputar lagi walaupun versi lamanya pernah ditonton.
- Tombol "Ulangi cerita" di daftar misi Fase 1 mengulang dari Prolog. Bintang dan rekor tidak hilang.
- Bahasa awal selalu Indonesia, tidak lagi ikut setelan HP. Pilihan bahasa ada di layar judul, di panel Suara, dan di tiap cutscene. Satu pilihan berlaku untuk menu, tombol, radio, dan subtitle, dan langsung berganti di tengah kalimat. Suara narator tetap Indonesia.
- Ucapan Mayor Wulan di akhir 1.2 ("Lima sasaran, habis semua. Tapi nilaimu tetap amber.") tidak lagi terdengar di radio kalau penutup bergeraknya terpasang, karena isinya langsung diulang di sana.
- Cutscene yang gagal di tengah jalan melanjutkan sisanya sebagai teks, tidak lagi mengulang dari awal.

### Tombol terbang bergambar ikon
- Permintaan pemilik game: tombolnya terlalu standar dan memakan layar. Kotak bertulisan diganti cakram piksel dengan ikon. Kamera pindah ke tepi atas bersama Jeda dan Suara, jadi pandangan di sekitar jet lebih lega.
- Jumlah misil dan flare sekarang cincin di tepi tombolnya. Ruas yang terpakai terisi memutar saat dimuat ulang; sebelumnya lamanya tidak terlihat.
- Panas mesin di misi pindah dari isian tombol Roll ke cincinnya.
- Nama tombol tampil sampai tombolnya pernah dipakai. Fungsi, kotak sentuh Roll, dan tombol papan ketik tidak berubah.

### Logo resmi
- Logo resmi menggantikan tulisan AMBER WING sementara di layar judul, penutup Prolog, layar muat, serta akhir Fase 1 dan 2. Lambangnya ada di layar jeda dan di ikon tab halaman.
- Logonya bergaris tepi biru malam, karena WING yang jingga kurang menonjol di langit jingga.
- Hasil misi 2.4 sekarang berjudul "Akhir Fase 2", sama seperti 1.5 yang berjudul "Akhir Fase 1".
- Layar muat sekarang menutup semua yang lain. Tadinya teksnya bertumpuk dengan judul dan tombol.

### Hanggar menjadi satu lembar blueprint
- Permintaan pemilik game: halamannya terlalu kaku. Kertas blueprint sekarang menjadi latar seluruh layar, dan pesawat 3D berdiri langsung di bagian kertas yang kosong. Tidak ada lagi dua kotak berbingkai.
- Gambar tampak diperbesar dan ditata ulang supaya lembarnya terisi: tampak atas setinggi lembar, samping dan depan berjajar di atas pesawat 3D.
- Tampak atas semua pesawat berhidung ke atas, supaya seragam. Ruang yang kosong dipakai untuk membesarkan tampak samping, tampak depan, dan pesawat 3D.
- Kolom kanan berisi spesifikasi dan keunggulan tiap pesawat. Isinya masih teks contoh. Pesawat terkunci tidak menampilkannya.

### Bangunan pulau yang bisa ditabrak, cat Walet, Alap, dan kaca Pipit
- Pulau berisi kampung, kota, gudang, menara air, pos radar, kincir angin, kapal, dan (di mode bebas) mercusuar. Hanggar dan menara akademi dibentuk ulang. Berlaku di mode bebas, 1.1 sampai 1.4, dan 2.4; di 1.5 hanya bangunan akademinya. Lampunya padam di 1.4 dan 2.4.
- Jet membentur bangunan: terdorong menyusuri dinding, melambat, percikan dan getar. Tambahannya mengikuti misi: bahan bakar berkurang di 1.4, kondisi jet berkurang di 1.5 dan mode bebas. Bilah kincir tidak menabrak, dan bangunan tidak hancur oleh misil.
- Di mode bebas jet boleh terbang lebih rendah (45 m, tadinya 95 m dari tanah), supaya bangunan bisa tertabrak. Misi tidak berubah.
- Letaknya dijauhkan dari jalur balap, jalur malam, landasan, selat, dan lapangan tembak. Kesulitan misi diukur ulang dan tidak naik.
- Walet memakai cat berhias: punggung gelap bergerigi, dagu berwarna, bulu di tepi sayap. Bayu amber, Raka merah.
- Raka, Gilang, dan Togar memakai loreng yang sama dengan Bayu. Pembedanya hanya ujung ekor: Bayu amber, Raka merah, Gilang kuning, Togar biru.
- Kaca Pipit bening, kedua kursinya terlihat.

### Bentuk tetap pesawat dan Hanggar
- Bentuk pesawat Fase 1 dan 2 disetujui pemilik game. Pipit di 1.1 dan 1.2 sekarang sama dengan gambar manganya, dan rodanya keluar saat parkir. Walet Bayu berwarna amber supaya beda dari Raka. Pesawat angkut di 2.2 lebih utuh bentuknya. Alap tidak diubah. Cara terbang, ukuran tabrakan, dan kesulitan tidak berubah.
- Hanggar di daftar misi: model 3D yang bisa diputar, blueprint berukuran, dan jumlah penerbangan. Pesawat yang belum pernah diterbangkan atau ditemui hanya tampak sebagai siluet.
- Lembar acuan untuk gambar cutscene dan kalimat promptnya di `docs/pesawat/`.
- Adegan Gilang di 2.1 memakai warna jet yang sama dengan game: sirip Gilang kuning, Togar biru, Raka merah. Gerak dan suaranya tidak berubah.

### Tonton penutup, Lewati, dan bunyi baru
- Lembar misi yang sudah tamat punya tombol "Tonton penutup".
- Adegan laguna 2.3 dan adegan akhir 2.4 punya tombol Lewati sejak pertama kali, sama seperti adegan Gilang.
- Pipit punya suara mesin sendiri: ringan dan berdetak seperti mesin jahit, makin cepat saat burner, tersendat saat batuk. Jet lain dan mode bebas tidak berubah.
- Labirin 2.3 berbunyi air dan burung, seperti di naskah. Air terdengar makin jelas saat terbang rendah. Burung diam begitu sosok-sosok di laguna terlihat, dan jarang di malam hari.
- Alat ukur baru `tools/uji-jempol.mjs`: seberapa berat tiap misi untuk jempol yang bereaksi terlambat. Kesulitan misi tidak diubah.

### Adegan menyatu dengan permainan
- Permintaan pemilik game: adegan Gilang punya tombol Lewati sejak pertama kali ditonton. Sentuhan di layar baru melompati panel mulai kali kedua, karena jempol pemain masih di layar saat adegannya mulai.
- Cutscene 1.2 dan adegan Gilang memakai versi terakhir yang disetujui pemilik game (commit 1532fca), termasuk gambar baru Raka mengikat tali sepatu.
- Adegan bergerak sekarang melebur masuk dan keluar dari gambar permainan. Tidak ada lagi layar hitam: selama menunggu, yang terlihat adalah permainan yang berhenti.
- Bahan dan mesin gambarnya disiapkan selama terbang, jadi adegan Gilang mulai seketika.
- Pembuka 1.2 langsung menyambung ke terbang, dan penutupnya menyambung dari akhir misi. Penutup 1.2 diputar walaupun versi teksnya pernah ditonton.
- Sesudah adegan Gilang, permainan mulai pelan selama 1,6 detik, dan jempol yang masih menempel tidak membelokkan jet. Suara narator dan musik memudar.

### Macet karena tembakan yang tersangkut, dan memilih babak di 2.4
- Tembakan musuh yang tidak dijawab bisa menempel di belakang jet selamanya. Di 2.4 babak B itu membuat misi macet, terutama di HP yang gambarnya lambat. Dibetulkan juga di 1.3, 2.2, dan 2.3. Sekarang tembakan selalu sampai, dan lamanya sama di 60, 30, maupun 20 gambar per detik.
- Lembar misi 2.4 punya pilihan "Mulai dari babak". Babak terjauh yang pernah dicapai tersimpan di perangkat. Bintang kedua hanya bisa didapat kalau mulai dari babak 1.
- Penanda Raka dan pengejarnya tidak lagi tertutup kotak radio.

### Misi 2.3: Rem, dan Kadet dimudahkan
- Permintaan pemilik game: di Kadet, menghindari radar sambil melewati tebing sempit terlalu sulit, dan pemain butuh cara melambat. Tombol Rem ditambahkan di atas Roll (S di komputer), dan menyala hijau sebelum bagian sempit.
- Kadet: jet lebih pelan, batas radar lebih tinggi, lampu sorot lebih kecil dan lambat, sayap lebih sempit untuk tabrakan, dan ada bantuan halus menjauhi tebing. Angka Pilot dan Ace tidak diubah, tetapi keduanya juga mendapat Rem.
- Pilot uji sekarang ada yang bereaksi terlambat seperti jempol di layar. Pilot lama terlalu cekatan, sehingga kesulitan ini tidak terlihat.

### Mode cerita: misi 2.4, penutup Fase 2
- Misi 2.4 Elang: menahan musuh di atas akademi sampai tiga kapal evakuasi pergi, bersama Raka, lalu meninggalkannya. Fase 2 sekarang bisa dimainkan utuh.
- Babak A, lindungi kapal: empat serangan bergiliran. Menara, aula, dan hanggar akademi ikut terbungkus.
- Babak B, lindungi Raka: Raka dan Bayu bergantian dikejar. Kalau Bayu yang dikejar, Raka meminta belok kiri lalu mengurus pengejarnya.
- Babak C: tanpa tembakan. Pemain menjauh, Raka memberi salam sayap di kaca spion, dan pemain bisa membalas. Berbalik tidak bisa: jalannya ditutup.
- Disusun ulang atas masukan pemilik game: semula kapal dan Raka terancam bersamaan, musuh tersebar, dan satu yang lolos bisa menggagalkan. Sekarang satu tujuan pada satu waktu, tertulis di layar, dengan meter yang bisa pulih dan penanda yang selalu tampil.
- Adegan akhir 3D tanpa ledakan. Pertama kali tidak bisa dilewati.

### Mode cerita: misi 2.3
- Misi 2.3 Labirin Batu: Bayu dan Raka menyelinap berdua di antara pulau batu, tanpa radio. Batas tingginya adalah radar musuh, dan di bawahnya ada lampu sorot, sulur damar, jembatan batu, serta satu celah yang hanya muat kalau jet miring.
- Salam sayap: Raka menggoyang sayap di tiap persimpangan, pemain membalas kiri, kanan, kiri. Tidak ada hukuman kalau salah.
- Di laguna ada adegan 3D, lalu pemain lari pulang lewat jalan yang sama saat hari menggelap. Kalau nanti ada panel manga `2.3-tengah`, panel itu yang dipakai.
- Jet baru: Walet, pengintai ramping dengan pelampung. Kaca spion di misi ini ikut memperlihatkan tebing.

### Radio dan cutscene
- Cutscene bergerak misi 1.1, pembuka dan penutup, disetujui pemilik game dan sekarang dipasang. Pemutar baru dari sesi manga ikut dipakai.
- Di HP yang gambarnya tersendat (di bawah 24 gambar per detik), cutscene bergerak otomatis digambar lebih kecil lalu dibesarkan. Suara dan waktunya tetap. Di HP yang kuat tidak ada yang berubah.
- Cutscene bergerak menampilkan persen muatannya dan menunggu selama unduhannya maju. Bahan berikutnya diambil lebih awal: pembuka 1.1 selama Prolog, penutup selama terbang.
- Pembuka dan penutup satu misi boleh tinggal di satu folder. Sebelumnya bahan penutup menimpa pembuka.
- Ucapan radio baru Mayor Wulan di awal lintasan rendah 1.2 (1.2-04b).
- Cutscene bergerak 1.2 (pembuka dan penutup) dan adegan Gilang di tengah 2.1 dipasang, sesudah disetujui pemilik game. Adegan 3D Gilang tinggal menjadi pengganti kalau panelnya gagal dimuat.
- Bahan adegan Gilang diambil sejak misi dimulai, supaya sudah siap waktu adegannya tiba. Radio memakai kalimat baru 2.1-13, dan tidak mengulang yang diucapkan di adegan.
- Kalau cutscene tengah 2.1 sudah dipasang, baris radio yang diucapkan narator di sana tidak diulang di radio. Baris yang tidak ada di cutscene tetap terdengar.

### Mode cerita: misi 2.2
- Misi 2.2 Jembatan Udara: mengawal tiga pesawat pengungsi menyeberangi kaldera Bromo saat fajar. Musuh selalu membelok ke arah Bayu, jadi yang membahayakan pengungsi adalah tempat Bayu berada.
- Alap bersenjata: arahkan ke musuh sampai terkunci, lalu Misil. Musuh juga bisa dipancing lewat uap kawah yang menyembur berkala, dan mereka akan kehilangan jejak.
- Medan baru: kaldera dengan lautan pasir kelabu, kabut fajar, dan kawah yang mengepul.

### Prolog bergerak
- Prolog versi panel bergerak yang disetujui pemilik game sekarang ada di game, dengan suara narator, peralihan air, dan desis radio yang menghilang di penutup. 
- Nama Amber Wing di layar judul dan penutup Prolog memakai satu sumber (`src/logo.ts`), siap diganti logo resmi. Tampilannya belum berubah.
- Pemutar yang gagal di tengah jalan sekarang berhenti bersih dan menampilkan teks. Sebelumnya bisa macet di layar hitam.

### Misi 2.1: ukuran benda dan teks peringatan
- Permintaan pemilik game: baliho besar di gedung dihapus karena ukurannya tidak masuk akal. Gantinya derek menara dari gedung yang sedang dibangun, dengan muatan menggantung di atas jalan.
- Helikopter, balon, dan pangkal sulur diperkecil ke ukuran wajar dibanding jet. Balonnya menjadi balon udara yang terikat di jalan. Jala damar mengisi sisanya, jadi tempat yang harus dihindari hampir sama dan kesulitannya tetap.
- Peringatan pindah ke bawah tengah. Selama cincin tampil, peringatan dan nama jet disembunyikan. Nama jet yang berimpit disusun ke atas.

### Cutscene panel bergerak, juga di tengah misi
- Game bisa memutar panel bergerak buatan sesi manga (ilustrasi utuh dengan kamera, hujan, cahaya, dan transisi) mengikuti suara narator. Mesin gambarnya dipakai apa adanya, jadi gerak baru dari sesi itu langsung berlaku. Prolog mereka sudah dicoba utuh di dalam game.
- Permintaan pemilik game: adegan Gilang di tengah 2.1 akan menjadi panel manga dengan narator. Tempatnya sudah siap (`2.1-tengah`). Sampai bahannya ada, adegan 3D tetap dipakai, juga kalau panelnya gagal dimuat.
- Dengan versi panel, Gilang memberi salam sesaat sebelum adegan, dan pemain bisa membalas dengan Roll.

### Mode cerita: misi 2.1, pembuka Fase 2
- 2.1 dibuat lebih sulit karena pemilik game menilainya terlalu mudah: semburan damar, sulur yang naik turun di antara gedung, helikopter dan balon yang membeku, dan cincin yang datang tepat saat pemain masuk celah. Jet lebih cepat, celah lebih sempit, dan nyawa lebih sedikit. Penilaian itu di Kadet, jadi semua rintangan juga muncul di sana.
- Gilang terbungkus menjadi adegan di tengah misi (sekitar 27 detik): ibunya melambai di balkon, Gilang lewat sambil memiringkan jetnya, lalu damar menutup keduanya. Pemain bisa membalas dengan Roll. Adegan bisa dilewati kalau sudah pernah ditonton, dan ada titik ulang sesudahnya.
- Misi 2.1 Upacara: menyusuri ibu kota sampai pusatnya, damar yang naik dari jalanan, Gilang yang terbungkus di depan jendela ibunya, lalu keluar lewat celah antargedung sambil dikejar. Senja berubah menjadi malam selama terbang.
- Cincin pertama: waktu melambat dan semua suara hilang. Tidak ada teks atau tanda yang menjelaskannya. Kalau gagal, ulang dari situ, dan di Kadet serta Pilot tombol Roll menyala pada saatnya.
- Papan misi punya tab Fase 1 dan Fase 2. 2.2 sampai 2.4 tampil sebagai "Sedang dibuat".
- Cincin dipisah dari serangan musuh mode bebas supaya dipakai bersama. Mode bebas dan Fase 1 tidak berubah.

### Misi 1.5: tanda batu pijar
- Permintaan pemilik game: garis peringatannya sekarang garis putus-putus yang turun cepat dari atas ke bawah tiga kali, baru batunya terlihat turun. Waktu dan tempat jatuhnya tidak berubah.

### Mode cerita: masa uji
- Semua misi Fase 1 terbuka tanpa menamatkan misi sebelumnya, supaya bisa diuji di perangkat mana pun. Bintang dan waktu yang tersimpan tidak berubah. Matikan lewat `OPEN_ALL` di `src/story/missions.ts` sebelum rilis.
- Perbaikan di komputer: menekan spasi di misi tanpa kamera atas diam-diam mengganti cara kemudi. Sekarang spasi hanya berfungsi di misi yang punya kamera atas (1.2).

### Mode cerita: pemutar cutscene manga
- Game membaca daftar cutscene dari sesi manga. Adegan yang gambar dan suaranya sudah lengkap (`siap`) tampil sebagai halaman manga: panel terbuka mengikuti suara narator, dengan subtitle dua bahasa. Sentuh untuk ke panel berikutnya, tahan untuk melewati.
- Adegan yang belum siap, atau yang berkasnya gagal dimuat, tetap memakai dialog teks. Jadi adegan bisa masuk satu per satu. Saat ini belum ada yang siap.
- `tools/ambil-manga.py` mengambil bahan yang sudah siap dari branch sesi manga sebelum build.

### Mode cerita: misi 1.5, penutup Fase 1
- 1.5 ditambah rintangan karena pemilik game menilai tantangannya kurang untuk misi final: letusan batu pijar saat ujian, kolom abu yang bergeser, pagar tiang basal, semburan lava dari laut, guncangan, dan petir. Jet pemain sekarang bisa rusak. Babak pilihan sengaja tetap bersih.
- Misi 1.5 Ujian Akhir: ujian mengelilingi gunung api, pilihan yang tidak dijelaskan di layar, menuntun Raka yang tanpa mesin lewat kaca spion, menembus awan, dan mendarat berdua.
- Terus mengikuti ujian berakhir dengan layar hijau "LULUS. Raka Adiwangsa tidak kembali."
- Tema badai, hujan, petir, dan lapisan awan yang bisa ditembus. Mode lain tidak berubah.
- Fase 1 bisa dimainkan utuh dari prolog sampai akhir.

### Mode cerita: misi 1.4
- Perbaikan dari pemilik game: cahaya di bawah laut kurang terlihat dari kamera belakang. Sekarang lebih jauh di depan jet, lebih lebar, dan menyinari tebing selat.
- Misi 1.4 Malam Tanpa Lampu: instrumen padam satu per satu, pulang mengikuti lima mercusuar menurut jumlah kilatnya, dua mercusuar palsu, karang, abu, dan cahaya amber yang mengikuti dari bawah laut.
- Tema malam untuk seluruh dunia, dengan lampu hidung. Mode lain tidak berubah satu piksel pun.

### Mode cerita: misi 1.3
- Misi 1.3 Tiga Lawan Satu: bertahan dua menit dari misil latihan tiga senior, lalu duel dengan Raka. Peringatannya lampu dan nada, tanpa cincin.
- Kaca spion, flare, cat kuning yang muncrat ke kaca, dan penanda kunci.
- Radio diputuskan cukup teks dua bahasa dengan bunyi pendek, seperti yang sudah ada.

### Mode cerita: misi 1.2
- 1.2 ditambah tantangan karena pemilik game menilainya terlalu cepat selesai: lintasan rendah empat gerbang sebelum lapangan dibuka, dua sasaran bergerak (rakit di laut dan kereta di rel), kabut pantai yang hanyut, dan jarak antar sasaran yang lebih jauh. Pilot uji rapi di Kadet sekarang butuh 84 detik, sebelumnya 27.
- Misil habis mengulang dari lapangan tembak, tidak dari awal misi.
- Perbaikan 1.1 dari masukan pemilik game: pesawat sulit turun ke gerbang rendah di sekitar jalan pintas. Pengaman ketinggian mengangkat Pipit karena tebing di kejauhan, walaupun pemain menekan turun. Sekarang tekanan turun didahulukan.
- Misi 1.2 Nilai Amber: lima sasaran di pantai, kamera atas, dan misil yang diam-diam kurang dua. Gudang tua di tengah merobohkan dua sasaran sekaligus.
- Setelah misi selesai, "Lanjut" langsung membuka misi berikutnya. Dunia misi lama dilepas dulu supaya memori HP tidak dobel.
- Bagian yang dipakai semua misi (kamera, HUD, mesin Pipit) dipisah dari 1.1. Kendali Pipit tidak berubah, sesuai penilaian pemilik game.
- Radio: kalimat yang disela kejadian penting tidak lagi diteruskan sesudahnya.
- Dialog mengikuti naskah terbaru, dari helm menjadi topi dan kacamata.

### Mode cerita: fondasi dan misi 1.1
- Tombol "Cerita" di layar judul: daftar misi, lembar misi, terbang, hasil dengan tiga bintang, dan progres yang tersimpan. Misi yang belum dibuat tampil sebagai "Sedang dibuat".
- Misi 1.1 Sayap Pinjaman bisa dimainkan utuh: lepas landas dari landasan akademi, balapan melawan Raka, Gilang, dan Togar, jalan pintas lewat selat, dan garis finis di antara dua perahu nelayan.
- Pesawat baru: Pipit, jet latih tua yang lambat tetapi lincah, dengan mesin yang bisa kepanasan. Jet senior punya cat abu-abu dan warna ekor masing-masing.
- Radio saat terbang memakai dialog naskah, sesuai pemicunya. Teksnya diambil otomatis dari `docs/naskah/`, supaya naskah tetap satu-satunya sumber.
- Titik masuk cutscene di awal dan akhir misi. Selama halaman manga belum ada, dialognya tampil sebagai teks.
- Mode bebas dan ngarai tidak berubah: hasilnya identik dengan build sebelumnya pada 7 situasi uji. Gambar kokpit tidak bisa dibandingkan, karena build lama pun berbeda tiap kali dijalankan.

### Tokoh
- Bentuk Raka dan Bayu yang pertama ditolak karena kaku dan kotak. Desain ulangnya dimulai dari gambar konsep 2D (`docs/gambar/konsep/`), modelnya belum diganti.
- Manusia pertama di game: Raka dan Bayu, dibuat dengan cara yang sama dengan jet supaya satu gaya. Rangkanya dipakai bersama oleh semua tokoh, dan semua angkanya ada di `src/people/cast.ts`.
- Enam ekspresi Raka, enam sikap tubuh Bayu (wajahnya tidak pernah dibuat), tujuh pose dasar, dan gerak patah 12 gambar per detik.
- Potret radio dirender dari model yang sama. Gambar lamanya ada di `docs/gambar/ditolak/`. Tokoh belum muncul di permainan.

### Tantangan ngarai dan tingkat kesulitan
- Tiga tingkat untuk seluruh game (Kadet, Pilot, Ace) dalam satu tabel, dipilih di menu dan diingat. Menggantikan tombol "Bantuan" di layar terbang, supaya pemain memilih sekali saja.
- Empat tantangan: Latihan, Longsor, Dikejar, Lawan Waktu, dengan rekor per tantangan dan tingkat. Rekor lama tidak dibawa karena jalurnya berubah.
- Miring punya tombol sendiri, dan tap Roll kembali menjadi barrel roll seperti di sandbox. Sebelumnya satu tombol punya dua arti.
- Celah wajib miring: lempeng batu dengan sela yang mustahil dilewati rata, menggantikan celah lama yang masih bisa dipaksa.
- Batu runtuh, longsor, dan pengejar bersenapan mesin. Semuanya memberi tanda dulu dan selalu menyisakan jalan aman.
- Teks layar pindah ke satu tempat dan tersedia dalam bahasa Indonesia dan Inggris, termasuk mode bebas. Bahasa diganti di panel Suara. Cara main mode bebas tidak berubah: gambar dan angkanya identik dengan build sebelumnya pada 7 situasi uji.

### Mode ngarai (prototipe rasa)
- Mode baru lewat tombol "Coba mode ngarai" di layar judul, atau `?mode=ngarai`: satu putaran 12 km di ngarai tertutup, untuk menilai apakah terbang di celah sempit seru dan adil dengan satu jempol. Aturan dan angka: `docs/GAMEPLAY.md`.
- Dinding bisa disenggol dan ditabrak. Menanjak otomatis diganti bantuan dinding tiga tingkat, karena yang lama mengangkat jet keluar dari ngarai.
- Tombol Rem, dan Roll yang menahan jet miring supaya muat di celah tersempit.
- Gerbang memakai rangka persegi, bukan cincin, karena cincin hanya milik misil Penjaga.
- Pindah mode tanpa memuat ulang halaman, supaya jalan juga dari berkas HTML lokal di HP.
- Ukuran petak dunia, jarak kabut, dan cahaya pantul sekarang bisa berbeda per mode. Sandbox tidak berubah: gambar dan angkanya identik dengan build sebelumnya pada 7 situasi uji.

### Cerita dan dokumen
- 4.6: armada Kolektor berkumpul di balik gunung, disebut di pembuka dan tampak di latar misi.
- Catatan adegan 4.1 disesuaikan dengan Alap Damar versi A: satu inti di tengah, bukan di tempat mesin kanan.
- Usulan teks narator Fase 4 dalam dua bahasa, 12 cutscene dari 4.1 sampai 4.6 (`docs/naskah/vo/`). Dialog tidak berubah. Dibetulkan menurut periksa silang: 24 temuan.
- Penutup 3.3 mendapat bagian baru di awal, "Lembah". Bagian lain tidak berubah.
- Cutscene penyambung Fase 2 ke Fase 3, "Surat Mayor Wulan" (`docs/naskah/vo/3.0-surat.md`), dengan dua dialog baru `3.0-01` dan `3.0-02`. Satu kalimat narator di pembuka 3.1 menyebut surat itu.
- Alap Mk II (3.3): sayap bergerak mengikuti laju, pelat alien yang menahan angin, dan kilatan sebelum Kolektor muncul. Close-up pesawat ditambahkan di 3.1 dan 3.3.
- `STORY.md`: alasan Alap Mk II punya bagian dari bahan alien, sebelum mesin damar di Fase 4.
- Teks narator final Fase 3 dalam dua bahasa, 13 cutscene dari 3.1 sampai 3.6 (`docs/naskah/vo/`). Dialog tidak berubah.
- `LOKALISASI.md`: narator sekarang dua bahasa, dan cara memperdengarkan pilot yang berbahasa asing.
- Teks narator untuk cutscene laguna di tengah misi 2.3 (`docs/naskah/vo/2.3-tengah.md`), termasuk pendaratan Walet di atas air. Dialog tidak berubah.
- Tampilan Kapten Laras di naskah 2.2 disamakan dengan gambar yang disetujui: baju terbang polos dan jepit jedai cokelat, tanpa batik.
- Teks narator final untuk delapan cutscene Fase 2, pembuka dan penutup 2.1 sampai 2.4 (`docs/naskah/vo/`). Dialog tidak berubah.
- Misi 2.4 dicatat sesuai versi game: satu tugas per babak, syarat gagal, dan bintang. Tombol Rem dan angka Kadet terbaru 2.3 ikut dicatat.
- Misi 2.3: tambahan dari versi game dicatat di naskah dan gameplay, yaitu lampu sorot, sulur damar, jembatan batu, tiga pengejar waktu pulang, dan bintang meter Terlihat.
- Misi 1.2: ucapan radio baru Mayor Wulan (`1.2-04b`) tentang terbang rendah dan sasaran bergerak.
- Misi 2.2: dua aturan dari versi game dicatat di naskah dan gameplay, yaitu Bayu bisa terbungkus dan uap kawah membuat musuh kehilangan jejak.
- Naskah narator untuk cutscene di tengah misi 2.1, 10 bagian dengan tempo mendesak (`docs/naskah/vo/2.1-tengah.md`): janji Gilang kepada ibunya, cahaya yang melompat antar lantai, reaksi Raka dan Bayu. Dialog baru `2.1-12b`, `2.1-12c`, `2.1-12d`, `2.1-13b`. `2.1-13` dan `2.1-14` pindah dari radio ke cutscene.
- Radio saat terbang memakai teks dua bahasa dengan bunyi pendek, tanpa rekaman suara. Di 4.4 kalimat Turki aslinya ditampilkan supaya petunjuknya tetap adil.
- Baca ulang keenam naskah (`docs/naskah/BACA-ULANG.md`): dua dialog dibetulkan (`1.5-28`, `6.4-04`), beberapa keterangan adegan disambungkan, dan enam penjelasan ditambahkan: `1.4-01`, `1.5-06`, `6.0-07b`, `6.1-14b`, `6.4-01b`, serta nasib orang yang menjawab "tidak" lewat gambar.
- Desain Raka dan Bayu dipilih. Naskah enam fase disesuaikan: helm Bayu menjadi topi penerbang dan kacamata. Lima baris dialog berubah: `1.1-04`, `2.2-17`, `2.3-16`, `3.1-02`, `6.5-14`.
- Cutscene diganti halaman panel manga bergaya pixel dengan satu narator. Jalur tokoh 3D lewat Blender dihentikan.
- Lagu keroncong di prolog kini benar-benar putus sebelum kata terakhir, sesuai `LOKALISASI.md`.
- Tokoh dibuat 3D di Blender dan ditampilkan game sebagai pixel (`docs/JALUR-TOKOH.md`). Jalurnya sudah diuji dengan boneka: rangka, mimik, dan gerak sampai di Three.js. Prompt desain baru untuk Codex: `docs/codex/PROMPT-DESAIN.md`.
- Naskah skenario Fase 6 (`docs/naskah/fase-6.md`): pembuka, lima misi, dan dua akhir cerita. Naskah semua fase kini lengkap.
- Naskah skenario Fase 5 (`docs/naskah/fase-5.md`): empat misi, langit biru, dan kredit palsu.
- Pembuatan karakter dipindahkan ke Codex setelah dua desain ditolak. Paket brief, acuan, palet, dan prompt di `docs/codex/`, pemeriksa pixel di `tools/cek-pixel.py`.
- Perbandingan cara membuat cutscene, dari kode atau Google Flow (`docs/PRODUKSI-CUTSCENE.md`).
- Arah desain tokoh diganti menjadi rasa Studio Ghibli, karena desain pertama ditolak pemilik game. Panduan bentuk baru di `docs/CHARACTERS.md`.
- Naskah skenario Fase 4 (`docs/naskah/fase-4.md`): enam misi, dari mesin damar sampai gugurnya Mateo.
- Naskah skenario Fase 3 (`docs/naskah/fase-3.md`): enam misi, sampai jatuhnya Lumbung. Tiap pilot bersuara dalam bahasanya sendiri dengan subtitle dua bahasa.
- Naskah skenario Fase 2 (`docs/naskah/fase-2.md`): empat misi, sampai gugurnya Raka.
- Aturan narator: tidak dipakai kecuali cutscene terbukti membingungkan. Peralihan prolog ke 1.1 diperjelas lewat foto dan lagu.
- Naskah Prolog dan Fase 1 diubah dari tabel menjadi skenario, dengan suasana, gerak, mimik, dan posisi tokoh di antara dialog. Isi dialognya tidak berubah.
- Dialog Prolog dan Fase 1 ditulis ulang supaya terdengar seperti orang mengobrol. Batas subtitle dilonggarkan, ucapan panjang dipecah ke beberapa subtitle, dan tiap tokoh punya panduan cara bicara.
- Bayu bersuara seperti tokoh lain, laki-laki. Aturan lama yang menyembunyikan suara dan gendernya dihapus karena tidak dibutuhkan cerita.
- Misi 5.1 memakai retakan es terbuka, bukan gua, karena medan game tidak bisa beratap.
- Naskah dua bahasa dan lembar misi Prolog dan Fase 1 (`docs/naskah/fase-1.md`).
- Aturan dua bahasa (`docs/LOKALISASI.md`): suara Indonesia, subtitle Indonesia dan Inggris, petunjuk ejaan lama ditanam di 1.1 supaya pemain asing punya peluang yang sama.
- Cara kerja orkestrator dan sub sesi (`CLAUDE.md`), papan status dan catatan keputusan (`docs/STATUS.md`).
- Desain tokoh (`docs/CHARACTERS.md`): satu rangka tubuh bersama, siluet dan warna khas tiap tokoh, potret radio dirender dari model yang sama supaya konsisten.
- Bahasa kamera dan aturan cutscene (`docs/CUTSCENES.md`), dengan storyboard prolog dan seluruh Fase 1.
- Plan cerita (`docs/STORY.md`): prolog, 6 fase, 30 misi, twist, dan tahap build.

## Sebelum mode cerita
- Sandbox: dunia kepulauan, jet, misil udara dan darat, tiga musuh, roll dan flare, kokpit, radar, suara dan musik.
