# Gerak panel

Arah dari pemilik game, 2026-12-23: panel tidak boleh terasa seperti komik yang digeser. **Setiap panel selalu punya sesuatu yang bergerak**, ada kesan ruang tiga dimensi, dan momen penting terasa kuat. Dikerjakan berurutan mulai dari Prolog.

Contoh teknik: https://claude.ai/artifact/SXnjHrP19of2TjsyCCtfQ1 (privat, bahannya di `contoh-gerak/`). Rasa geraknya **disetujui** 2026-12-23, dengan satu revisi: ukuran ornamen harus proporsional.

## Prinsip
1. **Tiga lapis gerak di tiap panel.** *Hidup*: halus dan terus berjalan (napas, kain, air). *Ruang*: lapisan depan dan belakang bergeser berbeda. *Momen*: satu gerak besar, tepat di kata yang penting.
2. **Satu momen besar per panel**, dan tidak ada efek yang sama di dua panel berurutan.
3. Hujan, percikan, gelembung, daun, debu, cahaya, garis kejut, dan bintang pusing dibuat kode.
4. **Manusia bergoyang, Penjaga tenang.** Begitu cincin muncul, hampir semuanya berhenti. Yang bergerak cuma cincin dan cahayanya.
5. Tetap pixel: tepi pixel tegas, tanpa blur, tanpa mp4. Sasaran 60 gambar per detik di HP Android, paling rendah 30.
6. **Ornamen harus proporsional dengan jarak kamera.** Ukuran daun, tetes, gelembung, dan bara dihitung dari ukuran aslinya dalam meter, dikali `unit_per_meter` panel itu. Tidak ada yang diberi ukuran asal pas.
   - Di close-up, benda kecil tidak melintas di depan wajah, tangan, atau benda yang sedang diceritakan. Daun hanya di belakangnya.
   - Ornamen di depan hanya yang memang ada di jarak itu: tetes air di jari, hujan di antara kamera dan tokoh.
7. Suara narator tidak berubah. Semua waktu mengikuti `vo/waktu.json`.

## Rencana Prolog
Waktu dalam detik sejak cutscene mulai.

| Panel | Waktu | Terus bergerak | Momen besar |
|---|---|---|---|
| 1 Kapal di badai | 0,0–2,9 | Kapal mengangguk, tiga lapis ombak berlawanan arah, hujan miring | 1,6 "mengamuk": kilat, ombak depan pecah melewati bingkai |
| 2 Sepatu | 2,9–9,9 | Air merayap ke arah kamera, kaki orang berlari lewat, cahaya lampu berayun | "Cuma sebelah": sepatu hanyut berputar, mendekat, lalu keluar bingkai |
| 3 Radio | 9,9–19,5 | Jarum dan lampu radio berdenyut mengikuti lagu, tetes air turun, bayangan lampu berayun | "seolah tidak ada badai": hujan memelan, kamera mendekat, suasana menghangat |
| 4 Ruang kosong | 19,5–24,8 | Ruangan oleng pelan, sangkar dan lampu berayun berlawanan, air beriak | Lorong memanjang: radio di ujung menjauh sementara bangku depan mendekat |
| 5 Ibu mengikat | 24,8–36,1 | Hujan di depan, ujung selendang berkibar, ibu dan anak bernapas, peti bergeser | "Dua lilitan": selendang menyabet dua kali melintasi bingkai |
| 6 Jari dan simpul | 36,1–43,5 | Jari gemetar, air menetes | "yang kuat": kedua tangan menarik, zoom menghentak. "Jangan lepas": tangan anak menggenggam |
| 7 Kapal miring | 43,5–46,5 | Semua benda meluncur, makin cepat | Seluruh bingkai panel ikut miring, lampu lepas, terbang keluar, pecah jadi bara |
| 8 Dinding laut | 46,5–51,9 | Buih turun, ibu dan anak bergoyang kecil | Dinding air naik sampai melewati bingkai, lalu semuanya melambat |
| 9 Terapung | 51,9–60,7 | Terayun ombak, kaki bergerak, gelembung | Kamera turun jauh dari permukaan ke air yang gelap |
| 10 Di bawah air | 60,7–67,3 | Pantulan cahaya bergerak, gambar beriak, gelembung | "Senyap": tepi menggelap, semua gerak jadi sangat pelan |
| 11 Muncul lagi | 67,3–72,3 | Ombak di belakang, hujan deras | Kepala menembus permukaan: percikan besar, garis kejut, guncangan pendek |
| 12 Cahaya di bawah | 72,3–80,1 | Dua kaki mengayuh bergantian | 77,7 "ada cahaya": satu titik tumbuh, dasar laut mendekat sementara kaki tetap |
| 13 "Kok lautnya menyala?" | 80,1–82,7 | Rambut basah bergerak, cahaya bermain di sela jari | Tangan anak terulur ke bawah, melewati bingkai |
| 14 Pelukan | 82,7–92,3 | Napas, cahaya amber di tepi badan, mulut ibu bergerak saat bicara | 83,5: kepala anak ditarik ke dada, kamera ikut merapat |
| 15 Lampu kapal padam | 92,3–96,9 | Kapal miring terayun, cahaya dari bawah berdenyut | Jendela kapal padam satu per satu, lalu tinggal amber |
| 16 Cincin | 96,9–107,6 | Laut mendadak tenang. Hanya cincin yang bergerak | Cincin muncul utuh, lalu mengecil pelan sekali. Kamera diam |
| 17 Tangan tenang | 107,6–113,8 | Cahaya cincin melintas di kulit | Gemetar jari mereda sampai benar-benar diam |
| 18 Bisikan | 113,8–118,0 | Mulut ibu bergerak kecil, sehelai rambut | "Ibu di sini": cahaya cincin mendekat dari kedua sisi |
| Layar hitam | 118,0–128,0 | Cincin mengecil, cahaya radio meredup | Lagu putus, judul |

### Pemeriksaan proporsi
| Panel | Jarak | unit per meter | Ornamen dan ukurannya |
|---|---|---|---|
| 1 Kapal | Sangat jauh | 6 | Hujan setipis satu pixel, buih satu pixel. Tidak ada butiran besar |
| 2 Sepatu | Dekat lantai | 430 | Percikan 2 sampai 7 pixel, hanya di dekat sepatu |
| 3 Radio | Dekat | 480 | Tetes kecil, gelombang suara tipis. Lampu di depan, di tepi panel, tidak menutupi radio |
| 4 Ruang kosong | Jauh | 70 | Debu satu pixel |
| 5 Ibu mengikat | Sedang | 150 | Hujan di depan dan belakang. Tanpa orang berlari: gambarnya hanya sebatas lutut, jadi tidak proporsional di jarak ini |
| 6 Jari | Sangat dekat | 1100 | Tetes air beberapa pixel. Tidak ada hujan atau daun |
| 7 Kapal miring | Sedang | 110 | Bara satu sampai dua pixel |
| 8 Dinding laut | Sangat jauh | 38 | Buih satu pixel, orang setinggi seperempat panel |
| 9 Terapung | Sedang | 95 | Gelembung satu sampai dua pixel |

## Bahan dari CX
Prolog perlu **4 gambar**: dua lembar latar kosong (9 per lembar) dan dua lembar potongan di atas hijau polos. Rencana lama 2 gambar, tetapi gambarnya menyatu dan tidak bisa dianimasikan dengan rapi. Kapal, lampu, kaki pelari, dan ombak dipakai ulang di beberapa panel. Garis panel, kemiringan, dan tokoh yang keluar bingkai dibuat kode, jadi tidak lagi bergantung pada ketepatan CX.

Dikerjakan dua tahap: panel 1 sampai 9 dulu, dianimasikan, dinilai, baru sisanya.

Untuk misi yang gambarnya sudah ada (1.1): dipisah lapisannya di sini seperti contoh, dan CX hanya dipakai kalau bagian yang tertutup memang perlu digambar.

## Perakitan
| Berkas | Isi |
|---|---|
| `gerak/potong.py` | Memotong lembar CX menjadi lapisan, dan melaporkan sel yang tidak cocok |
| `gerak/pemutar.js` | Mesin gambar WebGL 2, tanpa pustaka. `PemutarGerak(kanvas, gambar)` lalu `gambar(panel, detik)` |
| `gerak/bangun.py` | Menyatukan lapisan, gerak, suara, dan subtitle menjadi satu halaman yang bisa diputar |
| `fase-1/0-prolog/gerak.json` | Gerak panel 1 sampai 9 |
| `fase-1/0-prolog/potongan.json` | Nama benda di tiap sel lembar potongan |

Tahap 1 (panel 1 sampai 9) sudah terpasang dengan gambar CX asli dan menunggu penilaian: https://claude.ai/artifact/S3VuGtU2Pp3dwNhTNzNfry (privat). Membangun ulang:

```text
git merge origin/codex/manga
python3 manga/gerak/potong.py manga/fase-1/0-prolog
python3 manga/gerak/bangun.py fase-1/0-prolog keluar.html --judul="Prolog, panel 1 sampai 9" --ket="..."
```

Panel 9 memakai ibu yang terapung, dan gambarnya baru ada di lembar potongan tahap 2. Di tahap 1 dipakai pengganti sementara.

## Format gerak
Berlaku untuk `gerak.json`. **Untuk game:** usulnya `daftar-cutscene.json` menunjuk ke berkas ini per cutscene, dan game memakai `pemutar.js` yang sama. Belum diterapkan, dan `versi` tetap 1 sampai pemutar di game siap.

- Satuan 1 unit = 1 pixel gambar panel. Panel 480 x 270, titik (0,0) di tengah, y ke bawah. `t` dalam detik sejak panel mulai.
- **Panel:** `kode`, `unit_per_meter`, `masuk`, `bingkai` (`bentuk` dan `kunci` untuk memiringkan bingkai), `kamera` (`zoom`, `x`, `y`, `r`), `momen` (`kilat`, `guncang`, `hentak`), `gelap`, dan `isi` dari belakang ke depan.
- **Lapisan gambar:** `g` nama lapisan, `tinggi`, `x`, `y`, `r`, `s`, `a`, `pivot`, `dalam` (-1 paling jauh, 0 bidang panel, 1 paling dekat), `luar` (keluar bingkai), `ulang`, `alas`, `pudar`, `terang`, `warna`.
- **`hidup`:** `ayun`, `putar`, `napas`, `gemetar`, `angin`, `riak`, `ganti` (mulut dan mata).
- **`kunci`:** nilai pada detik tertentu, dengan `lengkung` `halus`, `cepat`, `jatuh`, `lurus`, atau `pegas`.
- **Buatan kode:** `hujan`, `tetes`, `percik`, `bara`, `gelembung`, `debu`, `gema`, `garis-kejut`, `air`, `cahaya`, `cincin`.
