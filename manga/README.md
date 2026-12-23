# Cutscene manga dengan narator

Spoiler penuh. Setiap cutscene menjadi beberapa halaman manga berwarna bergaya pixel. Kamera berpindah dari panel ke panel lewat kode, tanpa mp4. Satu narator bercerita dan mengucapkan dialog semua tokoh.

## Giliranmu sekarang
1. ~~Desain tokoh~~ selesai: Raka, Bayu, Gilang, Togar, Sekar, Ibu, Anak, dan Pipit ada di `desain/`.
2. **Sekarang, satu gambar saja:** [`1.1-buka/hal-2`](fase-1/1.1-buka/hal-2-prompt.txt). Ini halaman sungguhan sekaligus ujian, jadi kalau bagus langsung dipakai.
3. Setelah dinilai, lanjut delapan halaman lainnya, berurutan.
4. Rekam VO dari `VO.md` tiap adegan. Tidak perlu menunggu gambar. VO hanya untuk cutscene, radio saat terbang cukup teks.

Cara menyalin: buka berkas `.txt` di GitHub, tekan tombol salin, tempel utuh ke CX. Bisa juga cukup menulis ke CX: *"Baca dan kerjakan manga/fase-1/1.1-buka/hal-1-prompt.txt di branch claude/dazzling-ritchie-0w5tpo"*.

## Yang sudah siap

| Adegan | Halaman | Prompt | VO |
|---|---|---|---|
| Prolog | 3 | [1](fase-1/0-prolog/hal-1-prompt.txt) [2](fase-1/0-prolog/hal-2-prompt.txt) [3](fase-1/0-prolog/hal-3-prompt.txt) | [VO](fase-1/0-prolog/VO.md) |
| 1.1 pembuka | 4 | [1](fase-1/1.1-buka/hal-1-prompt.txt) [2](fase-1/1.1-buka/hal-2-prompt.txt) [3](fase-1/1.1-buka/hal-3-prompt.txt) [4](fase-1/1.1-buka/hal-4-prompt.txt) | [VO](fase-1/1.1-buka/VO.md) |
| 1.1 penutup | 2 | [1](fase-1/1.1-tutup/hal-1-prompt.txt) [2](fase-1/1.1-tutup/hal-2-prompt.txt) | [VO](fase-1/1.1-tutup/VO.md) |

9 halaman, 47 klip VO, perkiraan hampir 5 menit.

## Hemat token CX
1. **Yang sudah ada tidak dibuat ulang.** Lembar di `desain/` sudah final. Prompt berhenti sendiri kalau halamannya sudah ada.
2. **Satu halaman, satu kali buat.** Tanpa variasi. Diulang paling banyak sekali, dan hanya untuk kesalahan besar yang tertulis di prompt.
3. **Kekurangan kecil dibetulkan di sini**, tanpa CX: warna, noda, potongan, tulisan salah eja, garis panel, nyala lampu, gelap, hujan, kilat.
4. **Panel dipakai lagi antar adegan** kalau isinya sama: kilas balik, benda diam, pandangan Penjaga. Pemutar mengambilnya dari halaman lama, dengan warna berbeda kalau perlu.
5. **Lembar tokoh baru hanya untuk tokoh yang muncul berulang dan wajahnya terlihat**, dan beberapa tokoh digabung dalam satu gambar. Yang lewat sekali cukup ditulis di prompt halaman.
6. **Tidak ada lagi tahap calon atau variasi** untuk tokoh baru, kecuali kamu memintanya.
7. Acuan yang dilampirkan hanya yang dipakai di halaman itu.

## Tahapan

| # | Tahap | Siapa | Selesai kalau |
|---|---|---|---|
| 1 | Desain Raka dan Bayu | Kamu di CX | **Selesai**, disetujui 2026-12-23 |
| 2 | Desain pendukung: Gilang, Togar, Sekar, Ibu, Anak, Pipit | Kamu di CX | **Selesai**, enam lembar diperiksa dan layak dipakai |
| 3 | **Uji**: 1.1 pembuka halaman 2 | Kamu di CX | Tokohnya konsisten, gayanya terasa pixel game, dan panelnya terasa dinamis |
| 4 | Gambar dan VO Prolog dan 1.1 | Kamu | 9 halaman dan 47 klip |
| 5 | Pemutar: kamera, masker panel, subtitle dua bahasa, tombol lewati | Claude | Prolog dan 1.1 bisa ditonton di HP dari awal sampai akhir |
| 6 | **Nilai hasil percobaan.** Yang perlu diubah masuk ke `gaya.json`, semua prompt dibangun ulang | Kamu dan Claude | Kamu bilang OK |
| 7 | Sisa Fase 1: satu lembar berisi Wulan dan Marsekal, lalu 15 halaman di bawah. Dokter tidak perlu lembar karena wajahnya terpotong, jet Alap memakai `docs/codex/acuan/jet-diperbesar-6x.png` | Claude menulis, kamu menjalankan | Fase 1 utuh |
| 8 | Fase 2 sampai 6, satu fase setiap kali, dengan urutan sama: desain tokoh baru, prompt, gambar, VO, pasang | Bergantian | Tamat |

Sisa Fase 1 sengaja belum ditulis prompt dan VO-nya sampai percobaan dinilai, supaya koreksimu berlaku sejak awal.

### Pembagian halaman Fase 1 yang tersisa

| Adegan | Halaman | Isi per halaman |
|---|---|---|
| 1.2 pembuka | 1 | Bayangan dua orang mencuri misil |
| 1.2 penutup | 3 | Papan nilai dan Wulan / foto dirampas, tangan Bayu / Raka berhenti mengikat sepatu, foto dikembalikan |
| 1.3 pembuka | 1 | Tiga pasang mata, laut luas, visor Raka ditutup |
| 1.3 penutup | 2 | Ruang periksa dan pertanyaan tentang cincin / marsekal di balik cermin |
| 1.4 pembuka | 1 | Wulan memeriksa sabuk, lepas landas ke gelap |
| 1.4 penutup | 1 | Rekaman kosong, "ini dihapus" |
| 1.5 pembuka | 2 | Kerah Raka dan ayahnya / pesawat yang tertukar |
| 1.5 penutup | 4 | Landasan hujan dan syal / mimbar dan "nggak bisa, Yah" / hormat untuk Karam / semua mendongak |

Turun dari 22 menjadi 15 halaman: sebagian halaman memuat lima panel, dan bayangan yang menutup lapangan di akhir 1.5 dibuat lewat kode. Tiga gambar benda diam di 1.5 mengambil ulang papan nilai dari 1.2 (lampunya diubah merah) dan ember dari 1.1. Topi Bayu di bangku masuk sebagai panel kecil di halaman hujan.

### Perkiraan seluruh game
Fase 1: 24 halaman, dari 31. Kalau fase lain bisa dihemat sebanding, totalnya turun dari sekitar 210 menjadi **sekitar 165 halaman**. Angka tiap fase dipastikan saat dirinci.

## Aturan narator
1. **Dialog naskah tidak diubah.** Narator hanya menambah kalimat penghubung. Alat akan menolak kalau ada kalimat yang hilang atau berubah.
2. **Tidak menerangkan yang sudah terlihat**, dan tidak menyebut perasaan yang bisa dibaca dari gambar.
3. **Tidak pernah bohong dan tidak membocorkan.** Kalau tokoh-tokohnya salah paham, narator hanya mengatakan apa yang terlihat atau apa kata mereka. Pemain yang mengulang harus merasa narator jujur sejak awal.
4. **Kata terakhir lagu tidak pernah diucapkan** sebelum baris `6.5-16`. Selalu berhenti di "angin membawanya".
5. Tahun tidak disebut sebelum Fase 6. "Siap" tetap "Siap" / "Ready".
6. Satu klip paling lama 14 detik, satu subtitle paling panjang 100 huruf.

## Aturan panel
1. **Bentuk panel mengikuti perasaan adegan.** Tegang atau mengejek: miring dan pecah. Tenang: lebar dan rata. Bundar untuk hal yang dilihat lewat lensa, atau cincin.
2. **Tiap halaman punya tata letak sendiri**, tidak ada kotak 2x2 yang diulang.
3. **Satu atau dua tokoh per halaman boleh keluar dari garis**, dan harus ada artinya: Raka melangkah keluar panel karena merasa memiliki tempat itu.
4. **Panel dari pandangan Penjaga selalu rata, penuh sampai tepi, dan tidak ditembus apa pun.** Manusia miring dan berantakan, Penjaga tenang. Ini petunjuk cerita.

## Struktur

```
manga/
  gaya.json                 gaya, tata letak, dan deskripsi tokoh untuk semua prompt
  desain/                   prompt desain, lembar tokoh yang disetujui, pilihan/, calon/
  tata-letak/               gambar acuan bentuk panel, satu per halaman
  fase-1/
    1.1-buka/
      adegan.json           SUMBER: panel, kamera, VO Indonesia dan Inggris
      hal-1-prompt.txt      dibuat otomatis, tinggal salin ke CX
      hal-1.png             hasil CX
      VO.md                 dibuat otomatis, lembar rekaman
      vo/h1-01.mp3          rekamanmu: halaman 1, klip 1
```

Yang diedit hanya `gaya.json` dan `adegan.json`, lalu `python3 tools/manga.py`. Gambar masuk lewat branch `codex/manga` dan digabungkan di sini. Rekaman boleh WAV atau MP3, satu berkas per klip, dengan hening sekitar setengah detik di awal dan akhir.

## Untuk pemutar (tahap 5)
- **Peta panel.** Bentuk panel di `gaya.json` hanya rancangan. Setelah gambar masuk, tiap halaman mendapat `hal-N-peta.png`: setiap pixel diberi nomor panel pemiliknya, mengikuti garis gambar yang sebenarnya, termasuk bagian tokoh yang keluar dari panel. Jadi panel miring, bundar, dan tokoh yang menembus garis dibuka dengan cara yang sama.
- Tokoh yang keluar hanya boleh masuk ke panel **sesudahnya** atau ke tepi halaman. Bagian itu ikut terbuka bersama panelnya dan tetap di depan saat panel berikutnya dibuka, sehingga tidak ada lubang atau bocoran.
- Halaman mulai tertutup. Panel dibuka satu per satu mengikuti VO. Panel yang belum dibuka gelap total, yang sudah lewat diredupkan. Lama panel = panjang klip + `hening`.
- Kamera membingkai kotak terluar panel beserta bagian tokoh yang keluar, dan boleh sedikit miring mengikuti garis panel. Untuk panel miring, `reveal` dan `geser` bergerak searah kemiringannya. Panel bundar dibuka dari tengah ke luar.
- Di akhir halaman kamera mundur sebentar memperlihatkan halaman utuh.
- `kamera` pertama = cara masuk, berikutnya = gerak selama panel. Masuk: `reveal`, `geser`, `potong`, `banting`, `zoom-cepat`. Gerak: `zoom-pelan`, `geser-kanan`, `geser-kiri`, `turun-pelan`, `naik-pelan`, `goyang-halus`, `goyang-kuat`, `diam`, `hitam`.
- Manusia boleh bergoyang. Panel dari pandangan Penjaga selalu `diam`.
- Gambar AI hanya mirip pixel. Sebelum masuk game, tiap halaman diratakan ke kotak pixel yang seragam dan warna yang terbatas.
- Judul, tulisan suara, dan subtitle ditambahkan lewat kode, bukan di gambar, supaya dua bahasa. Pengecualian: tulisan yang menjadi petunjuk cerita, seperti SAJAP NUSANTARA.
