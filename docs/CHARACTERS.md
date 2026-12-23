# Desain tokoh

Spoiler penuh. **Arah visual (2026-12-22):** pixel art sungguhan seperti gamenya, wajib. Bentuk dan rasa tokohnya ala Studio Ghibli. Tiga desain sudah ditolak. Sekarang gambarnya dibuat Codex dengan model image, sebagai acuan halaman manga (`CUTSCENES.md` bagian 1). Bagian rangka 3D di bawah tidak lagi berlaku. **Kalau dokumen ini berbeda soal cara menggambar, `codex/README.md` yang berlaku.** Sifat, tanda khas, dan gestur tokoh di sini tetap berlaku.

**Desain terpilih, 2026-12-23** (pilihan pemilik game): `gambar/desain/raka.png` (Raka 1) dan `gambar/desain/bayu.png` (Bayu 3).

Tujuan: setiap tokoh langsung dikenali di layar HP dengan tinggi gambar hanya sekitar 360 pixel, dan selalu tampak sama di semua adegan.

## 1. Prinsip

1. **Hangat dan sederhana.** Rasa Ghibli datang dari bentuk lembut, wajah muda, pakaian longgar, dan gestur kecil yang jujur. Bukan dari detail.
2. **Satu sumber.** Potret radio dan cutscene memakai model yang sama, supaya tokoh tidak berubah antar adegan.
3. **Siluet dulu, baru warna, baru wajah.** Uji: isi hitam seluruh model pada tinggi 60 pixel. Kalau masih bisa ditebak siapa, desainnya lolos.
4. **Tiga tanda per tokoh**: satu bentuk kepala dan rambut, satu warna aksen, satu benda. Ketiganya tidak pernah berubah tanpa alasan cerita.
5. Terinspirasi cara menyederhanakannya, **bukan meniru tokoh Ghibli yang sudah ada**.

### Panduan bentuk

| Bagian | Seperti ini | Jangan |
|---|---|---|
| Proporsi | 5,5 sampai 6 kepala, tungkai wajar, badan ramping | Badan panjang seperti maneken |
| Kepala | Bulat telur, tengkorak penuh, dagu kecil lembut, pipi sedikit berisi | Kotak, dahi tinggi |
| Mata | Di tengah tinggi kepala, agak berjauhan, besar tetapi tidak berlebihan. Iris gelap besar, satu titik cahaya, garis bulu mata atas tebal | Mata kecil, putih mata di sekeliling iris |
| Hidung dan mulut | Hidung cuma bayangan kecil. Mulut garis pendek yang bisa melebar saat tertawa | Bibir, lubang hidung |
| Rambut | Gumpalan besar yang mengalir, beberapa helai lepas, bergerak kena angin | Tempurung rapi |
| Badan | Bahu turun alami, leher ramping, tangan bulat sederhana | Bahu menggembung, jari seperti cakar |
| Pakaian | Longgar, menumpuk di siku, pinggang, dan sepatu bot. Lipatan besar dan sedikit | Baju terbang ketat, banyak saku |
| Warna | Bidang rata dua nada: dasar dan bayangan hangat. **Tanpa dither di kulit** | Tekstur atau bintik di wajah |
| Garis tepi | 1 pixel gelap di luar, garis dalam sedikit dan berwarna | Garis halus, hitam tebal |

Tokoh digambar dengan pixel yang sama dengan dunianya: ukuran pixel sama, palet sama, garis tepi 1 pixel.

## 2. Rangka bersama

Semua manusia memakai satu rangka: kepala, leher, dada, pinggul, lengan atas dan bawah, tangan, paha, betis, sepatu bot. Yang berbeda hanya angka dan tambahan.

- **Parameter**: tinggi, lebar bahu, berat badan, bungkuk, bentuk kepala, warna kulit, rambut atau penutup kepala.
- **Seragam dasar**: baju terbang ungu abu `#37364f` / `#55536d` / `#6f6d88`, warna yang sama dengan jet. Aksen tokoh hanya di tempat tetap: kerah dan pita lengan kiri.
- **Ekspresi**: netral, tegang, marah, sedih, terkejut, tersenyum tipis. Menggeser alis dan kelopak mata, dan sedikit garis mulut. Tanpa mulut, sedih dan netral sulit dibedakan di layar kecil.
- **Pose**: berdiri tegap, santai, bersandar, duduk di kokpit, memberi hormat, berlutut, menunduk, menunjuk, berjalan, berlari. Pose dipakai ulang, dan gerak antar pose sengaja patah-patah sekitar 12 gambar per detik supaya terasa pixel art.

## 3. Tokoh

| Tokoh | Siluet | Aksen | Benda khas | Postur dan gestur |
|---|---|---|---|---|
| **Bayu** | Topi penerbang kulit yang kebesaran dengan telinga terkulai, kacamata bulat besar, badan ramping | Amber `#ffb03a` | Foto lama di saku dada | Menunduk, tangan di saku dada. Makin tegak tiap fase |
| **Raka** | Tinggi, bahu lebar, syal pendek | Merah `#e0341f` | Lencana sayap elang | Dagu naik, tangan di belakang. Menggoyang dua jari tiga kali, sama dengan salam sayapnya |
| **Sekar** | Kacamata bulat besar, rambut dikuncir tinggi, celemek alat | Hijau `#5fe39a` | Obeng di belakang telinga | Condong ke depan, bicara sambil bekerja |
| **Zainab** | Jangkung, penutup kepala terikat rapi, mantel panjang | Emas `#ffd766` | Dua gelang kecil milik anaknya | Diam total. Memutar gelang saat ragu |
| **Cole** | Kekar, topi baret miring, lengan digulung | Biru laut `#2f6f94` | Patch longhorn di bahu | Bersandar, melipat tangan, kaki terbuka |
| **Hana** | Ramping, rambut bob lurus, kerah tinggi | Putih `#f6e7d8` | Jam saku yang selalu dicek | Tegak lurus, gerak minimum. Menunduk sedikit alih-alih bicara |
| **Mateo** | Bulat, topi rajut dengan penutup telinga, tas selempang | Jingga `#ff8a3c` | Seruling kecil | Tangan terbuka, sering menyentuh bahu orang |
| **Marsekal Adiwangsa** | Siluet Raka yang menua, topi pet, tongkat | Merah tua `#8f2540` | Cincin nikah dan foto anaknya yang ditelungkupkan | Dagu naik seperti Raka. Bungkuk mulai Fase 5 |
| **Direktur Solheim** | Jas panjang lurus, rambut pendek perak | Abu `#a5a1b5` | Gelas air yang tak pernah diminum | Selalu duduk atau di ujung ruangan |
| **Ibu Bayu, Siti Aminah** | Kebaya, selendang | Amber lembut `#fbd9a8` | Selendang | Memeluk. Wajahnya terhalang sampai 6.1 |

### Mata Bayu tidak pernah terlihat
Ia selalu memakai topi penerbang kulit dan kacamata terbang bulat yang memantulkan langit atau apa yang sedang ia lihat. **Hidung dan mulutnya terlihat**, jadi ia bisa tersenyum, menggigit bibir, atau menangis: air matanya turun dari bawah tepi kacamata. Fotonya pun luntur kena air laut.

Alasan di dalam cerita: ia merasa aman di baliknya. *"Aku takut terus, kok. Makanya aku pakai kacamata ini."* (2.3)

**Satu-satunya pengecualian**: akhir "Siap", saat damar retak dan ia mendorong kacamatanya ke atas. Di akhir "Penjaga", kacanya hanya memantulkan cahaya amber.

### Tokoh pendukung Fase 1
Memakai rangka figuran dengan satu tanda saja. **Gilang**: kurus, topi terbalik. **Togar**: paling besar, leher pendek. **Mayor Wulan**: rambut disanggul rapat, papan catatan. **Dokter**: jas putih, wajah terpotong bingkai.

### Cara bicara
Dialog harus terdengar seperti orang sungguhan mengobrol, bukan slogan. Baca keras-keras: kalau tidak akan diucapkan begitu, tulis ulang. Orang ragu, menyela, bercanda saat takut, dan jarang mengatakan perasaannya langsung. Kalimat sangat pendek hanya untuk keadaan genting.

- **Sesama kadet**: santai, pakai "aku", "kamu", "nggak", "kok", "sih". **Ke atasan**: "saya", "Mayor", tetap luwes.
- **Bayu**: tenang, humornya kering, jarang mengeluh. Jujur kalau ditanya langsung.
- **Raka**: percaya diri dan menyindir. Kalau tulus, kalimatnya jadi tersendat.
- **Sekar**: cerewet, bercanda saat panik, suka memberi informasi seolah cuma iseng.
- **Gilang**: ramai, selalu ingin orang tertawa. **Togar**: pelan, paling sering ragu.
- **Mayor Wulan**: baku tetapi hidup, sindirannya halus, pedulinya disembunyikan.
- **Zainab**: hemat kata, tidak pernah mengulang, hangatnya terlihat dari tindakan.
- **Cole**: cepat, penuh kiasan, menyembunyikan rasa bersalah di balik ejekan. Mulai 3.5 ia belajar bicara jelas.
- **Hana**: sopan dan sangat pendek. Yang penting justru yang tidak ia ucapkan.
- **Mateo**: hangat, suka bercanda dan memberi makan orang, serius cuma kalau menolak sesuatu.
- **Dr. Leyla**: cepat dan gugup, seperti orang yang takut kehabisan waktu.
- **Solheim**: ramah seperti dokter, tidak pernah mengancam langsung.
- **Marsekal**: tenang dan dingin, tidak pernah menaikkan suara.

### Perubahan per fase
| Fase | Yang berubah |
|---|---|
| 1 | Bayu: topi dan kacamata tua, seragam bertambal. Raka: rapi sempurna |
| 2 | Raka merobek syalnya jadi dua: separuh membalut tangan kiri Bayu, separuh tetap ia pakai (yang nanti terlihat di leher Cermin). Bayu memakai lencana elang mulai akhir fase |
| 3 | Seragam gabungan. Tiap orang tetap memakai satu benda dari negaranya |
| 4 | Garis damar amber mulai tampak di sarung tangan Bayu. Mateo gugur, topi rajutnya disimpan Cole |
| 5 | Bayu tegak penuh, topi putih dan kacamata baru. Ia tampak seperti Raka di Fase 1 |
| 6 | Kembali memakai topi dan kacamata tua. Semua kelelahan, seragam sobek |

## 4. Penjaga dan Cermin

- **Penjaga**: tinggi 9 kepala, ramping, tanpa wajah, tubuh kaca toska `#327d8f` / `#9fd0cb` dengan **inti amber** di dada. Gerak lambat dan mulus, 60 gambar per detik, berlawanan dengan manusia yang patah-patah. Awalnya terasa mengerikan. Setelah twist, gerak yang sama terasa seperti orang yang berhati-hati agar tidak membangunkan anak kecil.
- **Kapal**: lengkung, tanpa sudut, tanpa jendela, warna toska musuh yang sudah ada.
- **Cermin**: helm Penjaga dengan visor amber pekat. **Tinggi, lebar bahu, dan postur dagunya persis angka milik Raka**, dan sepotong kain merah kusam terlihat di lehernya sejak Uyuni. Petunjuk yang adil bagi pemain yang jeli.
- **Orang di dalam damar**: pose tetap, warna diganti ramp amber, garis tepi lebih tebal. Mata tertutup. Setelah twist, dari dekat tampak denyut cahaya pelan di dada: mereka hidup. Denyut itu **sudah ada sejak misi 2.1**, tetapi baru disorot kamera di Fase 6.

## 5. Potret radio

- Kotak kecil berbingkai panel HUD, model dari dada ke atas, latar satu warna aksen gelap.
- Bayu ditampilkan dengan pantulan pemandangan di kacamatanya.
- Suara: bahasa Indonesia, subtitle dua bahasa (`LOKALISASI.md`). Bayu bersuara seperti tokoh lain. Sebelum rekaman ada, semua tokoh memakai bunyi ketik pendek dengan nada berbeda.
- Cermin: potret kosong berderau. Mulai 4.3 deraunya berdenyut tiga kali.

## 6. Cara menjaga konsistensi saat produksi

1. Semua angka tokoh ada di **satu berkas data**. Adegan memanggil nama tokoh, tidak boleh mengatur bentuk atau warna sendiri.
2. Alat **lembar tokoh** merender semua tokoh: depan, samping, 3/4, siluet hitam, enam ekspresi, dan potret. Dirender ulang setiap ada perubahan, lalu dibandingkan.
3. Urutan pembuatan: Raka dulu (paling lengkap), lalu Bayu, Sekar, Marsekal, Ibu. Tokoh Amber Wing baru dibuat di Tahap 3.
4. Figuran: rangka yang sama, tanpa benda khas, tanpa warna aksen.
