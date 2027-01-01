# Tujuh perbaikan cerita di cutscene: hasil periksa putaran 1

1 Januari 2027. Versi 2a6f87d1 (branch claude/dazzling-ritchie-0w5tpo). Persimpangan diperiksa utuh, 12 gambar per detik. Enam cutscene lain: sisipan dan sambungannya 12 gambar per detik, panel lama sesudahnya dicek sampel. Hanya memeriksa, tidak ada yang diubah.

| Cutscene | Hasil | Wajib |
|---|---|---|
| 1.3 penutup | LOLOS | 0 |
| Persimpangan | BELUM | 5 |
| 4.3 penutup | BELUM | 3 |
| 4.5 penutup | BELUM | 2 |
| 5.1 pembuka | BELUM | 1 |
| 6.0 pembuka | BELUM | 1 |
| 6.4 pembuka | BELUM | 2 |

Semua 14 butir bisa lewat kode. Tidak perlu gambar CX baru.

## Wajib

### Persimpangan (bukti-persimpangan.jpg)
1. **0:00 sampai 0:08, W1, kaki di laut.** Kaki Penjaga berakhir rata di atas air, seperti dipotong. Sebab: tidak ada tanda air di tempat kaki masuk. Usul: di tiap bingkai, 2 atau 3 garis riak terang di pangkal kaki dan pantulan pendek di bawahnya, lalu 6 sampai 8 piksel terbawah kaki memudar ke warna air.
2. **0:16,8 sampai 0:21,7, W2b, telapak.** Kalimatnya "telapak tangan terbuka", tetapi telapaknya gumpalan hitam, seperti sarung tangan. Sebab: garis tepi hitam menutup jari yang kecil, dan gambar W2 hanya diperbesar. Usul: gambar W2b sendiri dari jarak dekat, garis tepi jari 1 piksel, isi telapak toska terang #9fd0cb. Di W2 dan W3 (0:08 sampai 0:16,7) cukup terangkan isi telapaknya.
3. **0:28 sampai 0:29,7, C1, tangan Bayu.** Saat tangan menggeser kapur, tepi saku dan lutut celananya terhapus, bayangannya terpotong tegak, dan garis lingkaran di belakang tangan putus. Sebab: lapisan lengan (`C1-L-lengan`) membawa potongan aspal di sekelilingnya. Usul: potong lapisan lengan tepat di garis tepinya, pakai latar yang celana dan garis lingkarannya utuh di bawah lengan.
4. **0:29,7 sampai 0:35,3, W4, lingkaran dari atas.** Empat hal: garis kapur putus di kanan dan punya bayangan abu dobel di kiri; cahaya "ya" jadi abu, bukan madu; lingkarannya kira-kira 6 meter, padahal di C1 hanya 2 sampai 3 meter, jadi orangnya kecil sekali; lantainya tidak terbaca jalan. Sebab cahaya: warna madu hanya ditaruh di separuh piksel dengan campuran 45% di atas aspal biru (`g_kapur`). Usul: garis kapur digambar 2D di atas hasil 3D, satu garis agak penyok tanpa celah; kamera turun atau lingkaran dikecilkan sampai orang setinggi kira-kira seperempat garis tengahnya; semua piksel di dalam diberi madu #ffce70 60%, lebih terang di kaki; tambah tekstur aspal seperti C1. Dua kotak putih yang terpotong di sudut kanan dibuang.
5. **0:35,3 sampai 0:39,5, W5, halaman dan dermaga.** Orang terbaca bintik hitam, seperti buah di piring, dan rumah terbaca kotak putih polos. Sebab: garis tepi hitam lebih besar dari badan orangnya; atap salju tanpa bayangan. Usul: orang tanpa garis hitam, badan 2 atau 3 warna baju ditambah kepala dan bayangan pendek; atap diberi bubungan, satu sisi biru salju, pinggir genteng cokelat, bayangan jatuh ke jalan.

### 4.3 penutup (bukti-4.3.jpg)
6. **0:19,5 sampai 0:23, W1, goresan.** Goresan pertama adalah huruf A utuh yang rebah, lengkap dengan palangnya. Naskah minta tidak terbaca sebagai huruf. Usul: geser kamera `g_goresan` supaya A terpotong bingkai, atau mulai dari kaki R dan M yang lewat bersilangan.
7. **0:19,5 sampai 0:30,9, W1 dan W2, padang garam.** Tanahnya terbaca bukit pasir jingga. Panel tepat sebelumnya (T6) berlantai pola segi garam yang jelas, jadi tempatnya seperti berganti. Usul: tebalkan pola segi garam sampai setengah jarak pandang, kurangi belang ungu yang melengkung.
8. **0:26,8 sampai 0:30,9, W2, kiri bawah.** Ujung goresan dekat kamera tampak seperti tulang putih yang tergeletak. Usul: geser kamera sedikit ke kanan atau hapus ruas itu dari bidikan ini saja.

### 4.5 penutup (bukti-4.5.jpg)
9. **0:34,8 sampai 0:37,4, W2, kertas.** Terbaca kulit binatang: cokelat, bergumpal, tebal. Kertas yang sama krem muda dengan noda kecil di panel sebelumnya (G4b) dan sesudahnya (E3). Usul: `kertas_gosong` memakai krem dan noda G4b, serat jauh lebih lemah, tepi hitam lebih tipis, dan cahaya lampu di kertas tidak dikalikan cokelat. Sisi kosong tetap boleh.
10. **0:34,8 sampai 0:35,3, W2, pelat.** Pelat terbuka sendiri dalam setengah detik, seperti tutup yang ditendang, tanpa tangan. Usul: buka pelan selama 1,3 sampai 1,5 detik dengan awal dan akhir yang halus. Lebih baik lagi: panel dimulai dengan pelat sudah terangkat sedikit di tepi bingkai, sehingga tangan di luar bingkai masuk akal.

### 5.1 pembuka (bukti-5.1.jpg)
11. **1:04 sampai 1:08,9, V2, mulut Bayu.** Lima detik benar-benar beku, dan tetes di pipinya menggantung di tengah jatuh. Sebab: panel lama E1 hanya bergerak 1,6 detik, dan lapisan `butir` dibuang saat dipinjam (`buang=('butir',)`). Usul: kunci gerak napas diteruskan sampai akhir panel, lalu tetesnya dihapus dari gambar atau dijalankan lagi sampai jatuh satu kali. Hapus juga sisa lengkung kecil di dagu.

### 6.0 pembuka (bukti-6.0-6.4.jpg, kiri)
12. **2:56 sampai 3:01, W1, foto udara.** Tulisannya jelas dan goresannya sama dengan 4.3, tetapi tanahnya terbaca papan kayu karena seratnya mendatar. Usul: ganti serat dengan pola segi garam yang samar dan genangan pucat, selaras dengan butir 7.

### 6.4 pembuka (bukti-6.0-6.4.jpg, tengah dan kanan)
13. **0:55,5 sampai 0:57, V1, bekas tangan Sekar.** Saat tangan bergeser, di aurora tertinggal bercak bintik hijau dan merah muda, lalu satu serpihan mengambang di bawah jari (0:56,2). Usul: tambal latar di bekas tangan dengan pita aurora yang menyambung.
14. **1:01 sampai 1:07,9, W1, cahaya penjaga.** Bentuknya bidikan senapan: titik, dua garis silang, dua cincin. Usul: di `g_jaga` buang garis silang dan cincin, ganti pendar madu bulat yang membesar mengecil pelan, atau satu cincin tipis seperti lingkaran Sekar.

## Jawaban untuk yang diminta dilihat khusus
- **Tinggi Penjaga di bidikan 2 dan 3:** kira-kira setinggi rumah tiga lantai dan lebih tinggi dari lampu jalan. Sama di bidikan 2, 3, 11, dan 12, jadi tidak ada yang berubah ukuran.
- **Bidikan 11 dan 12:** kaki menapak, pintu dan rumah wajar, menunduk ke arah rumah, lalu berjalan ke kanan. Baik.
- **Goresan 4.3 dan foto 6.0:** bentuknya sama.
- **Mulut:** Marsekal (5.1) dan Raka (6.0) baik. Garis tertutup hampir datar, tidak ada yang melompat.
- **Tangan dan atribut:** pita jingga dan benang merah Bayu di kiri, kapur di tangan kanan, banteng Cole di kanan, jam Cole di kiri. Benar semua.

## Suara dan subtitle
- 39 subtitle di panel baru sama dengan naskah, Indonesia dan Inggris.
- 498 kalimat di ketujuh rekaman, dua bahasa, cocok dengan waktunya: selisih awal paling besar 0,28 detik.
- Panel lama hanya bergeser. Isi, lama, dan subtitle-nya sama dengan sebelum sisipan. Hanya panel map di 1.3 yang dibagi dua dan diberi foto.
- Daftar cutscene cocok dengan berkas geraknya, tidak ada gambar yang hilang.
- Versi Inggris diperiksa dari waktu rekamannya, belum dari pemutar di game.

## Catatan kecil (boleh menyusul)
- Persimpangan 0:08 sampai 0:12,8: orang di tiang lampu kanan duduk tanpa bangku.
- Persimpangan: kontur tipis bekas posisi lama Penjaga dan orang (0:05, 0:39, 0:47, 0:50).
- Persimpangan: kaki Penjaga di jalan tanpa bayangan. Jalannya di laut 5 gambar per detik, kameranya halus.
- Persimpangan 0:51 sampai 0:59: lautnya terlalu biru terang untuk bumi malam.
- 1.3, 0:42: garis gelap tepi halaman terlihat di bawah tulisan tangan.
- 1.3, 0:42,5 sampai 0:45: mulut dokter sedikit terbuka dan diam.
- 4.3, 0:27: pantulan matahari di air terlalu lurus.
- 4.5, 0:37: tepi atas kertas yang terangkat terpotong lurus.
- 6.0, 4:56: tetes di dagu Bayu menggantung diam, sama dengan panel lamanya.
- 6.0, 6:20: bekas kotak gembok masih samar di layar.

## Yang tidak bisa diperiksa dari sini
Mutu suara, kelancaran di HP, dan tampilannya di dalam game.
