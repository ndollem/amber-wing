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
| 6 Simpul | Mendekat pelan, ketiga tangan tetap terlihat | Genggaman itu yang penting | Tidak ada |
| 7 Kapal miring | Hampir datar, lalu tersentak miring di kata "miring" | Ikut terseret | Laut bergelombang, hujan, guncangan, percikan di sisi rendah |
| 8 Dinding laut | Mendongak dari ibu ke puncak ombak | Menunjukkan tingginya | Ombak naik dari balik pagar sampai menjulang, kilat di "seperti dinding", hujan |
| 9 Terapung | Terayun pelan, lalu mundur | Hanya ada mereka dan laut | Laut bergelombang, ibu dan papan ikut naik turun, hujan tipis di belakang |
| 10 Di bawah air | Mendekat pelan, terayun halus | Senyap di bawah air | Gelembung sedikit, tepi waktu meredup |
| 11 Muncul lagi | Masuk mendadak, lalu terayun | Badai kembali tiba-tiba | Hujan dua lapis, kilat dan guncangan di "menderu" |
| 12 Cahaya di bawah | Turun mendekat ke cahaya | Mata anak itu tertuju ke sana | Gelap dulu, terang di "ada cahaya". Gambarnya dicerminkan supaya sepatunya di kaki kanan |
| 13 "Kok lautnya menyala?" | Bergeser dari kepala anak ke tangannya | Mengikuti pandangannya | Permukaan air bergerak halus, cahaya menguat |
| 14 Pelukan | Mendekat pelan, terayun halus | Dunia menyempit jadi mereka berdua | Cahaya dari bawah berdenyut pelan |
| 15 Lampu kapal padam | Diam | Kehilangan tempat terakhir | Lampu jendela padam satu per satu, lalu laut bergerak pelan |
| 16 Cincin | Diam | Penjaga tenang | Cincin muncul lalu mengecil, air hampir diam |
| 17 Tangan tenang | Hampir diam, mendekat sedikit | Gemetarnya berhenti | Tidak ada |
| 18 Bisikan | Mendekat pelan ke telinga anak | Ikut mendengar | Tidak ada |
| 19 Penutup | Diam | Radio makin jauh, lalu putus | Layar hitam: cincin menutup, cahaya radio meredup, lalu judul |

Antar panel: bergeser atau memudar. Potong langsung hanya untuk panel 7.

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
python3 manga/gerak/bangun.py fase-1/0-prolog keluar.html --judul="Prolog bergerak" --ket="..."
```

## Format gerak
Mesin ini bisa lebih banyak daripada yang dipakai. Prinsip di atas yang menentukan apa yang boleh dipakai. Untuk game: usulnya `daftar-cutscene.json` menunjuk ke `gerak.json` per cutscene. Belum diterapkan, dan `versi` tetap 1.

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
