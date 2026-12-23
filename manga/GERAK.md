# Gerak panel

**Keputusan pemilik game, 2026-12-23.** Percobaan pertama, tokoh dan benda dipotong lalu digerakkan satu per satu, **ditolak**: langkah kaki, lampu dan tas yang melayang, radio yang tidak pas di dudukannya, selendang, dan tangan terlihat dipaksakan. Arah yang berlaku sekarang:

> "Aku maunya semuanya harus masuk akal, jangan dipaksa memasukkan animasi jika tampilan hasilnya justru aneh. Lebih baik gunakan image static dengan animasi zoom, slide, fade atau lainnya. Ornamen ... yg moderat muncul saat betul2 dibutuhkan saja."

Acuan rasa gerak yang disetujui: https://claude.ai/artifact/SXnjHrP19of2TjsyCCtfQ1 (privat, bahannya di `contoh-gerak/`).

## Prinsip
1. **Satu panel, satu ilustrasi utuh.** Hubungan antara tokoh, benda, dan tempat sudah benar di dalam gambarnya. Kode tidak menempel, memutar, atau menekuk tokoh dan benda.
2. **Satu gerak kamera per panel, dan harus ada alasannya dari cerita.** Kalau alasannya tidak bisa disebutkan, pakai zoom pelan saja.
3. **Ornamen hanya kalau adegannya memang memilikinya**: hujan di luar ruangan saat badai, kilat sekali. Kalau ragu, tidak dipakai.
4. **Ukuran ornamen proporsional** dengan jarak kamera (`unit_per_meter`), dan tidak menutupi wajah, tangan, atau benda yang diceritakan.
5. Kesan ruang seperti contoh foto boleh dipakai kalau satu benda jelas terpisah dari latarnya dan hasilnya wajar. Bukan keharusan.
6. Penjaga tenang: begitu cincin muncul, kamera diam.
7. Tetap pixel tanpa blur dan tanpa mp4. Suara narator tidak berubah.
8. **Sebelum ditunjukkan ke pemilik game**, tiap panel diperiksa dari rangkaian gambar putarannya dengan satu pertanyaan: apakah ini masuk akal secara fisik?

## Gerak kamera Prolog
| Panel | Kamera | Alasan | Ornamen |
|---|---|---|---|
| 1 Kapal di badai | Mundur dari kapal ke seluruh laut | Lautnya ternyata sebesar itu | Hujan, kilat sekali di "mengamuk" |
| 2 Sepatu | Mendekat ke sepatu, lalu berhenti | Berhenti di "Cuma sebelah" | Tidak ada |
| 3 Radio | Mendekat pelan sekali | Badai terlupakan, tinggal lagunya | Cahaya lampu radio berdenyut tipis |
| 4 Ruang kosong | Mundur menyusuri lorong | Semua orang sudah pergi | Tidak ada |
| 5 Ibu mengikat | Mundur sedikit dari ibu dan anak | Terlihat betapa sempit sudut mereka | Tidak ada, hujannya sudah di gambar |
| 6 Simpul | Mendekat pelan, ketiga tangan tetap terlihat | Genggaman itu yang penting | Tidak ada |
| 7 Kapal miring | Bergeser mengikuti arah miringnya | Ikut terseret | Hujan, satu guncangan pendek |
| 8 Dinding laut | Naik dari ibu sampai ke puncak ombak | Menunjukkan tingginya | Hujan |
| 9 Terapung | Diam di ibu dan anak, lalu mundur | Hanya ada mereka dan laut | Tidak ada |
| 10 Di bawah air | Mendekat sangat pelan, tepi menggelap | Senyap | Tidak ada |
| 11 Muncul lagi | Masuk cepat, lalu diam | Suara badai kembali mendadak | Satu guncangan pendek |
| 12 Cahaya di bawah | Mendekat ke cahaya | Mata anak itu tertuju ke sana | Tidak ada |
| 13 "Kok lautnya menyala?" | Bergeser dari kepala anak ke tangannya | Mengikuti pandangannya | Tidak ada |
| 14 Pelukan | Mendekat pelan | Dunia menyempit jadi mereka berdua | Tidak ada |
| 15 Lampu kapal padam | Diam, gambar meredup sebentar | Kehilangan tempat terakhir | Tidak ada |
| 16 Cincin | Diam | Penjaga tenang | Cincin, dibuat kode karena harus mengecil |
| 17 Tangan tenang | Hampir diam, mendekat sedikit | Gemetarnya berhenti | Tidak ada |
| 18 Bisikan | Mendekat pelan ke telinga anak | Ikut mendengar | Tidak ada |

Antar panel: bergeser atau memudar. Potong langsung hanya untuk panel 7.

## Bahan dari CX
Dua gambar, masing-masing 9 ilustrasi utuh (`utuh-1.png`, `utuh-2.png`). `latar-1.png` dan `potongan-1.png` yang sudah ada dipakai sebagai acuan tempat dan rupa benda, bukan ditempel. `latar-2` dan `potongan-2` dibatalkan.

## Perakitan
| Berkas | Isi |
|---|---|
| `gerak/potong.py` | Memotong gambar CX menjadi panel satu per satu |
| `gerak/pemutar.js` | Mesin gambar WebGL 2, tanpa pustaka. `PemutarGerak(kanvas, gambar)` lalu `gambar(panel, detik)` |
| `gerak/bangun.py` | Menyatukan panel, gerak, suara, dan subtitle menjadi satu halaman yang bisa diputar |
| `fase-1/0-prolog/gerak.json` | Gerak kamera panel 1 sampai 9 |

```text
git merge origin/codex/manga
python3 manga/gerak/potong.py manga/fase-1/0-prolog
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
