# Cutscene manga dengan narator

Spoiler penuh. Cutscene digambar sebagai lembar manga berwarna bergaya pixel, sekitar 9 panel per gambar. Kamera berpindah dari panel ke panel lewat kode, tanpa mp4. Satu narator bercerita dan mengucapkan dialog semua tokoh.

> **Arah yang berlaku, 2026-12-23:** satu panel satu ilustrasi utuh, digerakkan dengan zoom, geser, dan pudar. Ornamen hanya seperlunya. Dimulai dari Prolog, rinciannya di [`GERAK.md`](GERAK.md). Misi 1.2 sampai 1.5 dan gambar tambalan 1.1 ditunda dulu.

## Cara kerja per misi
Tiap misi punya satu folder berisi tiga berkas yang kamu pakai:
- **`KIRIM-KE-CX.txt`**: satu perintah untuk semua gambar misi itu.
- **`VO.md`**: teks narator per cutscene untuk TTS. Ada dua kotak yang tinggal disalin: **Gaya** dan **Teks**.

- **`KIRIM-KE-ANTIGRAVITY.txt`**: satu perintah untuk membuat suara narator misi itu, dipecah jadi potongan pendek.

Kirim ini ke CX, ganti `fase-1/1.2` dengan misi yang dikerjakan:

```text
Ambil perubahan terbaru dari branch claude/dazzling-ritchie-0w5tpo. Baca manga/fase-1/1.2/KIRIM-KE-CX.txt di branch itu, lalu kerjakan semuanya.
```

Kirim ini ke Antigravity, dengan cara ganti yang sama:

```text
Ambil perubahan terbaru dari branch claude/dazzling-ritchie-0w5tpo. Baca manga/fase-1/0-prolog/KIRIM-KE-ANTIGRAVITY.txt di branch itu, lalu ikuti langkahnya.
```

### Urutan sekarang
1. ~~Uji 9 panel dan misi 1.1~~ selesai: lima lembar sudah masuk dan lolos pemeriksaan.
2. **Sekarang:** Prolog sudah dirakit utuh. Berikutnya cutscene tengah misi 2.1.
3. Sebelum 1.2, buat satu lembar tokoh: [`desain/3-wulan-marsekal-prompt.txt`](desain/3-wulan-marsekal-prompt.txt).
4. Kirim 1.2 sampai 1.5.
5. VO bisa dibuat kapan saja, tidak menunggu gambar.

| Misi | Gambar | Panel | CX | VO |
|---|---|---|---|---|
| Prolog | 2 (utuh) ✓ | 18 | [kirim](fase-1/0-prolog/KIRIM-KE-CX.txt) | [suara](fase-1/0-prolog/KIRIM-KE-ANTIGRAVITY.txt) · [teks](fase-1/0-prolog/VO.md) |
| 1.1 Sayap Pinjaman | 5 ✓ | 40 | [kirim](fase-1/1.1/KIRIM-KE-CX.txt) | [suara](fase-1/1.1/KIRIM-KE-ANTIGRAVITY.txt) · [teks](fase-1/1.1/VO.md) |
| 1.2 Nilai Amber | 3 halaman dinamis | 25 | [kirim](fase-1/1.2/KIRIM-KE-CX.txt) | [suara](fase-1/1.2/KIRIM-KE-ANTIGRAVITY.txt) · [teks](fase-1/1.2/VO.md) |
| 1.3 Tiga Lawan Satu | 3 | 24 | [kirim](fase-1/1.3/KIRIM-KE-CX.txt) | [suara](fase-1/1.3/KIRIM-KE-ANTIGRAVITY.txt) · [teks](fase-1/1.3/VO.md) |
| 1.4 Malam Tanpa Lampu | 2 | 18 | [kirim](fase-1/1.4/KIRIM-KE-CX.txt) | [suara](fase-1/1.4/KIRIM-KE-ANTIGRAVITY.txt) · [teks](fase-1/1.4/VO.md) |
| 1.5 Ujian Akhir | 6 | 56 | [kirim](fase-1/1.5/KIRIM-KE-CX.txt) | [suara](fase-1/1.5/KIRIM-KE-ANTIGRAVITY.txt) · [teks](fase-1/1.5/VO.md) |
| 2.1 Balkon lantai dua belas | 4 halaman dinamis | 24 | [kirim](fase-2/2.1-tengah/KIRIM-KE-CX.txt) | direkam ulang, versi pendek |

**Fase 1 lengkap: 21 gambar, 185 panel, sekitar 16 menit.** Fase 2 sampai 6 menyusul dengan bentuk yang sama.

### Tentang teks TTS
- Tag di dalam teks memakai format Gemini 3.8 TTS: `<short pause>`, `<long pause>`, `<breath>`, `<sigh>`, `<laugh>`. Tag tetap bahasa Inggris walau teksnya Indonesia. Gaya bicara ditaruh di kolom gaya, karena isi kolom teks dibacakan apa adanya.
- **Suara:** Enzo, nada rendah, tegas dan bersemangat. Kalau Enzo tidak ditemukan, Antigravity berhenti dan melapor.
- **Potongan pendek.** Tiap cutscene dipecah menjadi potongan 3 sampai 20 detik, hanya di pergantian panel. Nama berkasnya memuat urutan dan panelnya: `pembuka-02_L1P3-L1P5` = lembar 1 panel 3 sampai 5. Daftarnya di `vo-potongan.json`.
- **Penyambungan** lewat `tools/vo.py`: hening di ujung dirapikan, jeda antar potongan diatur, lalu keluar mp3 per potongan, mp3 per cutscene, dan `waktu.json` untuk memasangkan suara ke panel. WAV aslinya tidak masuk repo.
- **Per paragraf lewat Gemini API** dengan `tools/vo-gemini.py` (kunci dari `GEMINI_API_KEY`): satu berkas per paragraf `VO.md` (paragraf di atas 27 detik dipecah di pergantian panel), yang sudah ada dilewati, dan satu paragraf bisa diulang sendiri, misalnya `python3 tools/vo-gemini.py fase-1/0-prolog 2 --versi=a --ulang`. Model, gaya, dan suara tiap versi ada di `manga/vo-suara.json`. Hasilnya di `vo/<versi>/`, dengan token dan biaya tiap rekaman di `catatan.json`. Versi yang dipilih diekspor ke `vo/` lewat `tools/vo.py fase-1/0-prolog --versi=b`. Pilihan sekarang: `b`, Narator Tenang. **Bahasa Inggris** (versi `en`) ada di `<misi>/en/vo/`: mp3 per cutscene, `waktu.json`, dan `waktu-baris.json` (mulai tiap panel dan tiap baris; `perkiraan` berarti beberapa panel berbagi satu baris). Alatnya di `tools/vo-inggris/`, dan daftar pelafalan nama di `lafal-inggris.json`. **Fase 3** direkam dari naskah sebelum gambarnya ada: `tools/vo-gemini.py --arahan`, `vo-inggris/siapNaskah.py`, rekam, `vo.py --rata`, lalu `vo-inggris/waktuNaskah.py`. `waktu-baris.json`-nya ada di kedua bahasa, dengan `alat`: kapan bunyi penerjemah (`efek/penerjemah.wav`, 0,3 detik) mulai dan kapan ucapannya. Kode panelnya masih per bagian naskah (`B1`, `B2`). Cutscene yang naskahnya di `docs/naskah/vo/` (misalnya `fase-2/2.1-tengah`) diambil dengan `--naskah=<berkas.md>`, dengan gaya per bagian (naskah yang direvisi memakai `--revisi=v3` supaya rekaman lama tidak tertimpa); kalau satu naskah berisi beberapa adegan, tambahkan `--arahan=manga/fase-2/arahan-vo.json`, yang mengatur emosi, gaya, jeda, dan titik pecah tiap bagian; kode panelnya `B1`, `B2`, dan seterusnya sampai gambarnya dirancang. Pembagiannya ditulis ke `vo-paragraf.json`, dan `tools/vo.py` memakainya kalau berkas itu ada. `tools/daftar.py` masih membaca `vo-potongan.json`.
- **Uji dulu:** Prolog berhenti setelah tiga potongan untuk kamu dengarkan. Misi lain baru bisa jalan setelah `manga/vo-suara.json` ada.
- Kalau teks potongan berubah setelah suaranya jadi, hapus WAV potongan itu supaya dibuat ulang.

## Hemat token CX
1. **Yang sudah ada tidak dibuat ulang.** Lembar di `desain/` sudah final. Prompt berhenti sendiri kalau gambarnya sudah ada.
2. **Satu lembar, satu kali buat.** Tanpa variasi. Diulang paling banyak sekali, dan hanya untuk kesalahan besar yang tertulis di prompt.
3. **Kekurangan kecil dibetulkan di sini**, tanpa CX: warna, noda, potongan, tulisan salah eja, garis panel, nyala lampu, gelap, hujan, kilat.
4. **Sekitar 9 panel per gambar.** Satu lembar boleh memuat akhir satu adegan dan awal adegan berikutnya. Yang dikurangi jumlah gambarnya, bukan momennya: setiap dialog dan kejadian tetap punya panel sendiri.
5. **Lembar tokoh baru hanya untuk tokoh yang muncul berulang dan wajahnya terlihat**, dan beberapa tokoh digabung dalam satu gambar. Yang lewat sekali cukup ditulis di prompt halaman.
6. **Tidak ada lagi tahap calon atau variasi** untuk tokoh baru, kecuali kamu memintanya.
7. Acuan yang dilampirkan hanya yang dipakai di lembar itu.

## Tahapan

| # | Tahap | Siapa | Selesai kalau |
|---|---|---|---|
| 1 | Desain Raka dan Bayu | Kamu di CX | **Selesai**, disetujui 2026-12-23 |
| 2 | Desain pendukung: Gilang, Togar, Sekar, Ibu, Anak, Pipit | Kamu di CX | **Selesai**, enam lembar diperiksa dan layak dipakai |
| 3 | **Uji** 9 panel per gambar | Kamu di CX | **Selesai**, terbukti di misi 1.1 |
| 4 | Gambar dan VO Fase 1, misi demi misi | Kamu | 21 gambar dan 12 rekaman |
| 5 | Pemutar: kamera, masker panel, subtitle dua bahasa, tombol lewati | Claude | Prolog dan 1.1 bisa ditonton di HP dari awal sampai akhir |
| 6 | **Nilai hasil percobaan.** Yang perlu diubah masuk ke `gaya.json`, semua prompt dibangun ulang | Kamu dan Claude | Kamu bilang OK |
| 7 | Fase 2 sampai 6: prompt dan teks VO per misi | Claude | Satu fase setiap kali |
| 8 | Gambar, VO, dan pemasangan Fase 2 sampai 6 | Bergantian | Tamat |

### Lembar tokoh baru
Dibuat sebelum misi pertama yang memakainya. Dua tokoh per gambar.

| Fase | Sebelum misi | Lembar |
|---|---|---|
| 1 | 1.2 | Mayor Wulan dan Marsekal |
| 2 | 2.1 | Kapal Penjaga, orang terbungkus damar |
| 2 | 2.2 | Kapten Laras dan Penjaga |
| 3 | 3.1 | Zainab dan Cole / Hana dan Mateo / Solheim dan seragam baru Bayu dan Sekar |
| 4 | 4.2 | Cermin dan Dr. Leyla |
| 5 | 5.1 | Bayu dengan topi putih |
| 6 | Pembuka | Raka setelah menjadi Cermin / wajah Ibu dan wajah Bayu, hanya untuk akhir cerita |

Tidak perlu lembar: Dokter (wajahnya selalu terpotong), pesawat (lihat **Bentuk tetap pesawat** di bawah), dan tokoh yang cuma lewat.

### Bentuk tetap pesawat
Ditetapkan pemilik game 24 Desember 2026, catnya diperbarui hari yang sama. Berlaku di game dan di semua cutscene. Setiap teks CX yang memuat pesawat wajib melampirkan lembarnya dari `manga/acuan/pesawat/` dan menyebut catnya. Jangan menggambar pesawat dari ingatan.

| Pesawat | Misi | Ketetapan | Lembar |
|---|---|---|---|
| Alap | 1.1, 1.3, 1.4, 1.5, 2.1, 2.2, 2.4 | Alap asli di game. **Keempat pilot memakai loreng abu yang sama.** Pembedanya hanya warna ujung sirip: Bayu amber `#f58220`, Raka merah `#e0341f`, Gilang kuning `#f2c230`, Togar biru `#3f93c9` | `alap.png` untuk loreng dan bentuk (jet Bayu). `empat-jet.png` untuk keempat jet sekaligus, dari kiri Bayu, Raka, Gilang, Togar (diganti 26 Desember 2026 dengan lembar terbaru dari game: loreng sama, ujung sirip sesuai tabel ini) |
| Pipit | 1.1, 1.2 | Mengikuti `manga/desain/pipit.png`, roda hanya saat parkir. Kaca kokpit bening, kedua kursi terlihat | `manga/desain/pipit.png` dan `pipit.png` |
| Walet | 2.3 | Cat bermotif burung walet: punggung biru gelap bergerigi, dagu berwarna, bulu di tepi belakang sayap. Warna aksen: Bayu amber, Raka merah | `walet.png` (Bayu) |
| Pesawat angkut | 2.2 | Pita badan dan ujung ekor: pertama merah, kedua kuning, ketiga biru | `angkut.png` (pertama) |

Kalimat Inggris untuk prompt:
- ALAP: `twin-engine light fighter, long pointed nose, amber bubble canopy, square side intakes, two outward-slanted tail fins with coloured tips, one slim white missile under each wing. All four wear exactly the same grey camouflage as the attached sheet; only the fin tips differ. BAYU: amber orange. RAKA: red. GILANG: lemon yellow. TOGAR: blue.`
- PIPIT: `very old, small, stubby two-seat trainer jet, clear transparent double bubble canopy with both seats visible inside, faded cream paint, violet nose tip, rust and riveted patches.`
- WALET: `slim long-nosed scout jet, one engine, amber canopy, swept wings, two white floats under the belly, no missiles. Swallow-bird paint: dark blue back with a zigzag lower edge, pale belly, coloured chin band, feather scallops along the trailing edge of the wings, striped floats. Accent colour on outer wings, fin tips, chin and float noses: BAYU amber, RAKA red.`
- ANGKUT: `fat olive-khaki transport plane, high straight tapered wing with four propellers, violet cockpit glass, a row of small lit windows, upswept tail, one coloured band around the body and the same colour on the fin tip.`

Kalau di gambar jadi hanya catnya yang salah, betulkan lewat `manga/gerak/cat.py`, tanpa gambar baru dan tanpa mengubah gerakan.

### Kebutuhan gambar

| Bagian | Panel | Gambar |
|---|---|---|
| Fase 1 | 185 | 21 |
| Fase 2 | sekitar 180 | 20 |
| Fase 3 | sekitar 230 | 26 |
| Fase 4 | sekitar 200 | 22 |
| Fase 5 | sekitar 130 | 15 |
| Fase 6 | sekitar 270 | 30 |
| **Seluruh game** | **sekitar 1.200** | **sekitar 134**, ditambah sekitar 10 lembar tokoh |

Fase 1 sudah pasti, sisanya perkiraan. Kalau uji 9 panel gagal, pilihan mundurnya 6 panel per gambar, sekitar 200 gambar.

## Halaman tinjauan untuk pemilik game
https://claude.ai/artifact/E5tCsvYL1mGfN6vUcWHs3t (privat). Semua panel satu per satu, sebelum dan sesudah perbaikan, narasi, dan pilihan Sesuai atau Perlu diperbaiki. **Yang menyatakan panel sudah benar adalah pemilik game, bukan sesi ini.**

Setiap ada gambar baru atau perbaikan: catat di `manga/tinjauan/perubahan.json`, jalankan `python3 tools/daftar.py`, lalu `python3 tools/tinjauan.py <folder>`, periksa halamannya, dan terbitkan ke tautan yang sama.

## Aturan narator
1. **Dialog naskah tidak diubah.** Narator hanya menambah kalimat penghubung. Alat akan menolak kalau ada kalimat yang hilang atau berubah.
2. **Tidak menerangkan yang sudah terlihat**, dan tidak menyebut perasaan yang bisa dibaca dari gambar.
3. **Tidak pernah bohong dan tidak membocorkan.** Kalau tokoh-tokohnya salah paham, narator hanya mengatakan apa yang terlihat atau apa kata mereka. Pemain yang mengulang harus merasa narator jujur sejak awal.
4. **Kata terakhir lagu tidak pernah diucapkan** sebelum baris `6.5-16`. Selalu berhenti di "angin membawanya".
5. Tahun tidak disebut sebelum Fase 6. "Siap" tetap "Siap" / "Ready".
6. **Satu ucapan, satu panel.** Kejadian baru atau dialog baru selalu mendapat gambar baru.
7. Satu ucapan paling lama 14 detik, satu subtitle paling panjang 100 huruf.

## Aturan panel
1. **Bentuk panel mengikuti perasaan adegan.** Tegang atau mengejek: miring dan pecah. Tenang: lebar dan rata. Bundar untuk hal yang dilihat lewat lensa, atau cincin.
2. **Tiap lembar punya tata letak sendiri**: baris dan sekat miring dengan sudut berbeda.
3. **Satu atau dua tokoh per lembar boleh keluar dari garis**, dan harus ada artinya: Raka melangkah keluar panel karena merasa memiliki tempat itu.
4. **Panel dari pandangan Penjaga selalu rata, penuh sampai tepi, dan tidak ditembus apa pun.** Manusia miring dan berantakan, Penjaga tenang. Ini petunjuk cerita.

## Struktur

```
manga/
  gaya.json                 gaya, tata letak, dan deskripsi tokoh untuk semua prompt
  desain/                   prompt desain, lembar tokoh yang disetujui, pilihan/, calon/
  tata-letak/               gambar acuan bentuk panel, satu per lembar
  fase-1/
    1.1/                    satu folder per misi, pembuka dan penutup digabung
      adegan.json           SUMBER: panel, kamera, VO Indonesia dan Inggris
      KIRIM-KE-CX.txt       dibuat otomatis, satu perintah untuk satu misi
      lembar-1-prompt.txt   dibuat otomatis, dibaca CX
      lembar-1.png          hasil CX
      VO.md                 dibuat otomatis, teks TTS utuh per cutscene
      KIRIM-KE-ANTIGRAVITY.txt, vo-potongan.json   dibuat otomatis, untuk membuat suara
      vo/                   mp3 per cutscene, potongan/, dan waktu.json
```

Yang diedit hanya `gaya.json` dan `adegan.json`, lalu `python3 tools/manga.py`. Gambar masuk lewat branch `codex/manga` dan digabungkan di sini. Suara masuk lewat branch `antigravity/vo`.

## Daftar cutscene untuk game
`manga/daftar-cutscene.json` menghubungkan gambar, suara, dan waktu. Kuncinya sama dengan nama cutscene di game: `0-prolog`, `1.1-buka`, `1.1-tutup`, sampai `1.5-tutup`. Dibuat otomatis, jangan diedit.

| Isi | Arti |
|---|---|
| `siap` | Semua gambar dan suaranya sudah ada. Selama `false`, game memakai cutscene lama |
| `gambar_lengkap`, `audio_lengkap` | Status terpisah. `ada` di tiap berkas untuk rinciannya |
| `gambar` | Daftar lembar. Panel menunjuk ke sini lewat nomor urut (mulai 0) |
| `audio` | Diputar berurutan mulai detik `mulai`. `1.5-tutup` punya dua rekaman |
| `audio[].potongan` | Waktu tiap potongan dan panel yang dicakupnya |
| `panel` | Urutan tayang: `mulai`, `selesai`, `bentuk` (sudut panel), `kotak` (x, y, lebar, tinggi untuk bingkai kamera), `masuk`, `gerak`, `subtitle` dua bahasa beserta waktunya |
| `panel[].layar_hitam` | Panel tanpa gambar, dibuat lewat kode |
| `waktu_dari_suara` | `false` berarti waktunya masih perkiraan dari banyaknya kata |
| `catatan` | Hal yang perlu diperiksa mata, misalnya jeda yang tidak jelas |

- Bentuk panel diukur dari gambar jadi kalau sudah ada, dan memakai rancangan kalau belum.
- Untuk tokoh yang keluar garis: biarkan sela krem terlihat, dan tutup hanya panel yang belum tayang memakai `bentuk`-nya. Bagian tokoh yang masuk ke panel berikutnya baru tampak saat panel itu dibuka.

### Memperbarui saat gambar atau suara baru masuk
Branch ini menjadi tempat berkumpul. CX dan Antigravity tetap bekerja di branch masing-masing, dan game cukup mengambil dari sini.

```text
git fetch origin
git merge origin/codex/manga          (gambar baru)
git merge origin/antigravity/vo       (suara baru, kalau branch-nya sudah ada)
python3 tools/daftar.py
```

Berat gambar Fase 1 untuk game kira-kira 48 MB sebagai WebP lossless, atau 11 MB sebagai WebP kualitas 92. Dihitung dari tiga lembar pertama. Gambar dan suara sebaiknya menjadi berkas terpisah di `public/`, tidak ditanam ke dalam satu HTML.

## Untuk pemutar (tahap 5)
- **Peta panel.** Bentuk panel di `gaya.json` hanya rancangan. Setelah gambar masuk, tiap lembar mendapat `lembar-N-peta.png`: setiap pixel diberi nomor panel pemiliknya, mengikuti garis gambar yang sebenarnya, termasuk bagian tokoh yang keluar dari panel. Jadi panel miring, bundar, dan tokoh yang menembus garis dibuka dengan cara yang sama.
- Tokoh yang keluar hanya boleh masuk ke panel **sesudahnya** atau ke tepi halaman. Bagian itu ikut terbuka bersama panelnya dan tetap di depan saat panel berikutnya dibuka, sehingga tidak ada lubang atau bocoran.
- Halaman mulai tertutup. Panel dibuka satu per satu mengikuti VO. Panel yang belum dibuka gelap total, yang sudah lewat diredupkan. Awal dan akhir tiap potongan sudah pasti dari `vo/waktu.json`. Pergantian panel di dalam potongan dicari dari jeda di suaranya.
- Kamera membingkai kotak terluar panel beserta bagian tokoh yang keluar, dan boleh sedikit miring mengikuti garis panel. Untuk panel miring, `reveal` dan `geser` bergerak searah kemiringannya. Panel bundar dibuka dari tengah ke luar.
- **Jangan perlihatkan lembar utuh**, karena satu lembar bisa memuat adegan yang belum terjadi. Kamera paling jauh hanya mencakup panel yang sudah dibuka di adegan itu.
- `kamera` pertama = cara masuk, berikutnya = gerak selama panel. Masuk: `reveal`, `geser`, `potong`, `banting`, `zoom-cepat`. Gerak: `zoom-pelan`, `geser-kanan`, `geser-kiri`, `turun-pelan`, `naik-pelan`, `goyang-halus`, `goyang-kuat`, `diam`, `hitam`.
- Manusia boleh bergoyang. Panel dari pandangan Penjaga selalu `diam`.
- **Ketajaman.** Panel di lembar 9 lebarnya sekitar 350 sampai 700 pixel. Besarkan dengan tepi pixel tegas (*nearest neighbour*, `NearestFilter` atau `image-rendering: pixelated`), jangan dihaluskan. Sudah dicoba: potongan 490 pixel dari `1.1/lembar-2.png` tetap tajam pada 1920x1080. Batasi zoom sampai sekitar 1,3 kali dari bingkai panel, dan simpan sebagai PNG atau WebP lossless, bukan JPEG.
- Gambar AI hanya mirip pixel. Kalau pixelnya tampak bergetar saat kamera bergerak, ratakan dulu ke kotak pixel yang seragam.
- Judul, tulisan suara, dan subtitle ditambahkan lewat kode, bukan di gambar, supaya dua bahasa. Pengecualian: tulisan yang menjadi petunjuk cerita, seperti SAJAP NUSANTARA.
