# Gerak panel

Arah dari pemilik game, 2026-12-23: panel tidak boleh terasa seperti komik yang digeser. **Setiap panel selalu punya sesuatu yang bergerak**, ada kesan ruang tiga dimensi, dan momen penting terasa kuat. Dikerjakan berurutan mulai dari Prolog.

Contoh teknik: https://claude.ai/artifact/SXnjHrP19of2TjsyCCtfQ1 (privat, bahannya di `contoh-gerak/`). **Belum disetujui.**

## Prinsip
1. **Tiga lapis gerak di tiap panel.** *Hidup*: halus dan terus berjalan (napas, kain, air). *Ruang*: lapisan depan dan belakang bergeser berbeda. *Momen*: satu gerak besar, tepat di kata yang penting.
2. **Satu momen besar per panel**, dan tidak ada efek yang sama di dua panel berurutan.
3. Hujan, percikan, gelembung, daun, debu, cahaya, garis kejut, dan bintang pusing dibuat kode.
4. **Manusia bergoyang, Penjaga tenang.** Begitu cincin muncul, hampir semuanya berhenti. Yang bergerak cuma cincin dan cahayanya.
5. Tetap pixel: tepi pixel tegas, tanpa blur, tanpa mp4. Sasaran 60 gambar per detik di HP Android, paling rendah 30.
6. Suara narator tidak berubah. Semua waktu mengikuti `vo/waktu.json`.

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

## Bahan dari CX
Prolog perlu **4 gambar**: dua lembar latar kosong (9 per lembar) dan dua lembar potongan di atas hijau polos. Rencana lama 2 gambar, tetapi gambarnya menyatu dan tidak bisa dianimasikan dengan rapi. Kapal, lampu, kaki pelari, dan ombak dipakai ulang di beberapa panel. Garis panel, kemiringan, dan tokoh yang keluar bingkai dibuat kode, jadi tidak lagi bergantung pada ketepatan CX.

Dikerjakan dua tahap: panel 1 sampai 9 dulu, dianimasikan, dinilai, baru sisanya.

Untuk misi yang gambarnya sudah ada (1.1): dipisah lapisannya di sini seperti contoh, dan CX hanya dipakai kalau bagian yang tertutup memang perlu digambar.

## Usul format di `daftar-cutscene.json`
Belum diterapkan. Tiap panel mendapat satu isian tambahan, `lapisan_gerak`. Panel tanpa isian itu diputar seperti sekarang.

```json
"lapisan_gerak": {
  "lapisan": [
    { "berkas": "manga/fase-1/0-prolog/lapisan/l1p1-laut.webp", "dalam": -0.6, "pusat": [50, 60],
      "hidup": [{ "jenis": "ayun", "sumbu": "y", "kuat": 1.2, "tempo": 0.4 }],
      "kunci": [{ "t": 0, "skala": 1.4 }, { "t": 2.9, "skala": 1.0, "lengkung": "halus" }] },
    { "berkas": "manga/fase-1/0-prolog/lapisan/l1p1-kapal.webp", "dalam": 0.3, "pusat": [48, 42], "keluar_garis": true,
      "hidup": [{ "jenis": "putar", "kuat": 5, "tempo": 0.35 }] }
  ],
  "partikel": [{ "jenis": "hujan", "letak": "depan", "kuat": 0.8, "arah": -20 }],
  "momen": [{ "t": 1.6, "jenis": "kilat" }, { "t": 1.65, "jenis": "guncang", "kuat": 1, "lama": 0.4 }]
}
```

- `t` dalam detik sejak panel mulai. Jarak dan `pusat` dalam persen panel. `dalam`: -1 paling jauh, 0 bidang panel, 1 paling dekat.
- `hidup`: `ayun`, `putar`, `napas`, `gemetar`, `angin` (ujung kain dan rambut), `ganti` (mulut dan mata: daftar gambar yang bergantian).
- `partikel`: `hujan`, `percik`, `gelembung`, `daun`, `debu`, `bara`, `bintang`, `garis-kejut`.
- `momen`: `kilat`, `guncang`, `hentak`, `riak`, `gelap`, `cincin`.
- Lapisan digambar berurutan dari belakang ke depan. Yang `keluar_garis` tidak dipotong bingkai panel.
- Pemutar memeriksa `versi === 1`, jadi angkanya baru dinaikkan ke 2 setelah pemutar di game siap membacanya.
