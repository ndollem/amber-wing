# Cutscene manga dengan narator

Spoiler penuh. Cutscene digambar sebagai lembar manga berwarna bergaya pixel, sekitar 9 panel per gambar. Kamera berpindah dari panel ke panel lewat kode, tanpa mp4. Satu narator bercerita dan mengucapkan dialog semua tokoh.

## Giliranmu sekarang
1. ~~Desain tokoh~~ selesai: Raka, Bayu, Gilang, Togar, Sekar, Ibu, Anak, dan Pipit ada di `desain/`.
2. **Sekarang, satu gambar uji:** [`0-prolog/lembar-1`](fase-1/0-prolog/lembar-1-prompt.txt). Yang diuji: apakah CX sanggup menjaga 9 panel sekaligus.
3. Kalau bagus, lanjut berurutan sesuai tabel di bawah. `1.1/lembar-2` sudah jadi, lewati.
4. Rekam VO dari `VO.md` tiap adegan. Tidak perlu menunggu gambar. VO hanya untuk cutscene, radio saat terbang cukup teks.

Cara menyalin: buka berkas `.txt` di GitHub, tekan tombol salin, tempel utuh ke CX. Bisa juga cukup menulis ke CX: *"Baca dan kerjakan manga/fase-1/0-prolog/lembar-1-prompt.txt di branch claude/dazzling-ritchie-0w5tpo"*.

## Yang sudah siap

| Misi | Gambar | Panel | Prompt | VO |
|---|---|---|---|---|
| Prolog | 2 | 18 | [1](fase-1/0-prolog/lembar-1-prompt.txt) [2](fase-1/0-prolog/lembar-2-prompt.txt) | [VO](fase-1/0-prolog/VO.md) |
| 1.1 pembuka dan penutup | 5 | 40 | [1](fase-1/1.1/lembar-1-prompt.txt) [2](fase-1/1.1/lembar-2.png) ✓ [3](fase-1/1.1/lembar-3-prompt.txt) [4](fase-1/1.1/lembar-4-prompt.txt) [5](fase-1/1.1/lembar-5-prompt.txt) | [VO](fase-1/1.1/VO.md) |

7 gambar, satu sudah jadi (✓). 59 klip VO, sekitar 5 menit. Cincin yang menutup di akhir Prolog dibuat lewat kode.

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
| 3 | **Uji**: lembar pertama Prolog, 9 panel | Kamu di CX | Tokohnya konsisten, gayanya terasa pixel game, dan panelnya terasa dinamis |
| 4 | Gambar dan VO Prolog dan 1.1 | Kamu | 7 gambar dan 59 klip |
| 5 | Pemutar: kamera, masker panel, subtitle dua bahasa, tombol lewati | Claude | Prolog dan 1.1 bisa ditonton di HP dari awal sampai akhir |
| 6 | **Nilai hasil percobaan.** Yang perlu diubah masuk ke `gaya.json`, semua prompt dibangun ulang | Kamu dan Claude | Kamu bilang OK |
| 7 | Sisa Fase 1: satu lembar berisi Wulan dan Marsekal, lalu sekitar 13 gambar. Dokter tidak perlu lembar karena wajahnya terpotong, jet Alap memakai `docs/codex/acuan/jet-diperbesar-6x.png` | Claude menulis, kamu menjalankan | Fase 1 utuh |
| 8 | Fase 2 sampai 6, satu fase setiap kali, dengan urutan sama: desain tokoh baru, prompt, gambar, VO, pasang | Bergantian | Tamat |

Sisa Fase 1 sengaja belum ditulis prompt dan VO-nya sampai percobaan dinilai, supaya koreksimu berlaku sejak awal.

### Kebutuhan gambar

| Bagian | Panel | Gambar |
|---|---|---|
| Prolog dan 1.1 | 58 | 7 (satu sudah jadi) |
| Sisa Fase 1 (1.2 sampai 1.5) | sekitar 112 | 13 |
| Fase 2 | sekitar 180 | 20 |
| Fase 3 | sekitar 230 | 26 |
| Fase 4 | sekitar 200 | 22 |
| Fase 5 | sekitar 130 | 15 |
| Fase 6 | sekitar 270 | 30 |
| **Seluruh game** | **sekitar 1.180** | **sekitar 133** |

Prolog dan 1.1 sudah pasti. Sisanya perkiraan dari panjang naskah, dan dipastikan saat VO-nya ditulis. Belum termasuk sekitar 10 lembar tokoh baru. Kalau uji 9 panel gagal, pilihan mundurnya 6 panel per gambar, sekitar 200 gambar.

## Aturan narator
1. **Dialog naskah tidak diubah.** Narator hanya menambah kalimat penghubung. Alat akan menolak kalau ada kalimat yang hilang atau berubah.
2. **Tidak menerangkan yang sudah terlihat**, dan tidak menyebut perasaan yang bisa dibaca dari gambar.
3. **Tidak pernah bohong dan tidak membocorkan.** Kalau tokoh-tokohnya salah paham, narator hanya mengatakan apa yang terlihat atau apa kata mereka. Pemain yang mengulang harus merasa narator jujur sejak awal.
4. **Kata terakhir lagu tidak pernah diucapkan** sebelum baris `6.5-16`. Selalu berhenti di "angin membawanya".
5. Tahun tidak disebut sebelum Fase 6. "Siap" tetap "Siap" / "Ready".
6. **Satu klip VO, satu panel.** Kejadian baru atau dialog baru selalu mendapat gambar baru. Alat menolak panel yang memuat lebih dari satu klip.
7. Satu klip paling lama 14 detik, satu subtitle paling panjang 100 huruf.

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
      lembar-1-prompt.txt   dibuat otomatis, tinggal salin ke CX
      lembar-1.png          hasil CX
      VO.md                 dibuat otomatis, lembar rekaman
      vo/v01.mp3            rekamanmu, bernomor urut
```

Yang diedit hanya `gaya.json` dan `adegan.json`, lalu `python3 tools/manga.py`. Gambar masuk lewat branch `codex/manga` dan digabungkan di sini. Rekaman boleh WAV atau MP3, satu berkas per klip, dengan hening sekitar setengah detik di awal dan akhir.

## Untuk pemutar (tahap 5)
- **Peta panel.** Bentuk panel di `gaya.json` hanya rancangan. Setelah gambar masuk, tiap lembar mendapat `lembar-N-peta.png`: setiap pixel diberi nomor panel pemiliknya, mengikuti garis gambar yang sebenarnya, termasuk bagian tokoh yang keluar dari panel. Jadi panel miring, bundar, dan tokoh yang menembus garis dibuka dengan cara yang sama.
- Tokoh yang keluar hanya boleh masuk ke panel **sesudahnya** atau ke tepi halaman. Bagian itu ikut terbuka bersama panelnya dan tetap di depan saat panel berikutnya dibuka, sehingga tidak ada lubang atau bocoran.
- Halaman mulai tertutup. Panel dibuka satu per satu mengikuti VO. Panel yang belum dibuka gelap total, yang sudah lewat diredupkan. Lama panel = panjang klip + `hening`.
- Kamera membingkai kotak terluar panel beserta bagian tokoh yang keluar, dan boleh sedikit miring mengikuti garis panel. Untuk panel miring, `reveal` dan `geser` bergerak searah kemiringannya. Panel bundar dibuka dari tengah ke luar.
- **Jangan perlihatkan lembar utuh**, karena satu lembar bisa memuat adegan yang belum terjadi. Kamera paling jauh hanya mencakup panel yang sudah dibuka di adegan itu.
- `kamera` pertama = cara masuk, berikutnya = gerak selama panel. Masuk: `reveal`, `geser`, `potong`, `banting`, `zoom-cepat`. Gerak: `zoom-pelan`, `geser-kanan`, `geser-kiri`, `turun-pelan`, `naik-pelan`, `goyang-halus`, `goyang-kuat`, `diam`, `hitam`.
- Manusia boleh bergoyang. Panel dari pandangan Penjaga selalu `diam`.
- **Ketajaman.** Panel di lembar 9 lebarnya sekitar 350 sampai 700 pixel. Besarkan dengan tepi pixel tegas (*nearest neighbour*, `NearestFilter` atau `image-rendering: pixelated`), jangan dihaluskan. Sudah dicoba: potongan 490 pixel dari `1.1/lembar-2.png` tetap tajam pada 1920x1080. Batasi zoom sampai sekitar 1,3 kali dari bingkai panel, dan simpan sebagai PNG atau WebP lossless, bukan JPEG.
- Gambar AI hanya mirip pixel. Kalau pixelnya tampak bergetar saat kamera bergerak, ratakan dulu ke kotak pixel yang seragam.
- Judul, tulisan suara, dan subtitle ditambahkan lewat kode, bukan di gambar, supaya dua bahasa. Pengecualian: tulisan yang menjadi petunjuk cerita, seperti SAJAP NUSANTARA.
