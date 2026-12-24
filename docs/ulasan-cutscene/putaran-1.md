# Ulasan cutscene, putaran 1

> **24 Des 19.44: versi 6959591 ditolak pemilik game.** Ia mau gerak objek versi f96691b dikembalikan dan ditala, bukan diganti gerak kamera. Bagian "Supaya tidak terlalu diam" di bawah ditarik. Pakai `arahan-gerak-objek.md`.

Diulas: commit `6959591` (Misi 1.2 bergerak versi 1798114848-affa, Adegan Gilang versi 1798114850-3dba), layar 844 x 390, 5 gambar per detik, 52 panel dilihat semua.
Temuan dari versi lama (`f96691b`) yang sudah hilang di versi ini tidak dicantumkan lagi: dinding berantakan di hanggar, tangan Wulan melayang, foto dan tangan meluncur, bercak di serah terima foto, saku luntur, gedung kacau di "menyembur dari jalanan", kepalan, telapak Raka, jejak jet, tepi bawah damar.
Kode panel = kode di gerak.py. Detik = detik di halaman tonton. Berat: PARAH / SEDANG / RINGAN.

## Misi 1.2
| No | Panel, detik | Yang salah | Berat | Supaya benar |
|---|---|---|---|---|
| B1 | K5, 156,8-158,3 | Kepala Raka keluar layar tepat saat ia bilang "Kembalikan". Yang terlihat celana, keran, dan jari terpotong | PARAH | Akhir kamera ke wajah dan telapaknya (kira-kira x 980-1330, y 385-660), bukan ke celana. Periksa titik yang digeser jalur.py |
| B2 | K3, 138,7-142 | Gambar: sepatu bukan di kaki Raka, tidak ada jari yang memegang tali | PARAH, gambar | Gambar baru, lihat bagian CX |
| B3 | A2, 72,5-79,5 | Mata Wulan terpotong tepi atas selama 7 detik ia bicara. Yang mengisi layar pipi dan telinga | SEDANG | Titik akhir naik sampai kedua mata masuk, atau zoom lebih longgar |
| B4 | K4, 152,5-154,9 | Sama: alis dan bagian atas mata Gilang terpotong saat ia gugup | SEDANG | Titik akhir naik, zoom lebih longgar |
| B5 | A3, 84-86,5 | Narator: "lalu masuk kembali ke saku", tetapi tangannya tetap diam di atas bahu | SEDANG | Di kata "lalu masuk kembali" pindah ke A4: di gambar itu Wulan berjalan dengan tangan di saku. Tidak perlu gambar baru |
| B6 | A6, 97,2-97,8 | Panel dibuka dengan foto melayang tanpa tangan | SEDANG | Buka langsung di tangan yang menyambar, baru turun ke wajah Bayu |
| B7 | K7, 162,8-167,4 | "Menekan saku itu. Dua kali." tetapi tangannya diam | SEDANG | Dua tekanan kecil di tempat (warp memakai peta, tanpa memotong) |
| B8 | K2, 126-131 | "Terulur, terbuka, dan sedikit gemetar" tetapi tangannya diam | SEDANG | Gemetar di tempat seperti tangan di Prolog panel 6, 10, 17 (`badan` + `peta`), tanpa memotong |
| B9 | G5 dan G5b, 26,2-35,7 | Siluet membeku di tengah langkah 9,5 detik, padahal narator bilang "berhenti" lalu tertawa. Saat didekatkan, kaki dan misilnya terpotong dan lipatan bajunya terbaca seperti dada perempuan | SEDANG | Jangan mendekat ke badan: tetap terlihat utuh dari topi sampai kaki. Hentakan kecil di "berhenti", lalu badan terkikik di tempat |
| B10 | G2, 5,8-11 | Narator: "ada dua bayangan", yang terlihat satu bayangan dan sepotong cakar | RINGAN | Mulai dari panel utuh sekitar 1,5 detik, baru ke yang kurus, lalu ke yang besar |
| B11 | G7 44,2; A7 101-104; A6 99,6-100,6; K2 128-132 | Sisa tepi: sabit putih di kiri kanan lingkaran, garis titik putih di tepi kanan, garis gelap memotong lengan di garis panel, serpih terang di samping jari yang keluar panel | RINGAN | Rapikan topeng tepinya |
| B12 | K6, 159-161 | Ada bekas luka silang di pipi Raka. Di panel lain dan di lembar tokohnya tidak ada | RINGAN, gambar | Hapus beberapa pixel lewat kode |
| B13 | Seluruh 1.2 | Terlalu diam. 21 dari 26 panel (133 dari 172 detik) tidak punya tokoh atau benda yang bergerak, hanya kamera dan paling banyak kedip lampu. Di 1.1 yang disetujui: tidak ada panel seperti itu | SEDANG | Lihat bagian "Supaya tidak terlalu diam" |

## Adegan Gilang
| No | Panel, detik | Yang salah | Berat | Supaya benar |
|---|---|---|---|---|
| C1 | N5, 53,9-57,9 | Gambar: tangan Gilang menembus kaca. Dua jari di luar, telapak di dalam, terbaca seperti dua tangan. Ini puncak adegannya, 4 detik | PARAH, gambar | Coba dulu lewat kode: geser garis tepi kaca ke kiri sampai seluruh tangan ada di dalam, di antara dua tangan itu. Kalau tidak bersih, gambar baru |
| C2 | N3, 46,9-48,7 | Gambar: lengan Gilang keluar dari kokpit yang kacanya tertutup | SEDANG, gambar | Tanpa gambar baru: baris "Tepat di depan balkon" memakai awal N4 (jet persis di depan balkon, ibunya terulur), N3 dilepas. Atau ikut gambar baru C1 |
| C3 | A5, 16,9-17,9 | Kepalan diperbesar sampai tidak terbaca sebagai tangan. Sebelumnya panel diam 1,4 detik dengan dua pertiga layar gelap | SEDANG | Bingkai yang memuat gigi terkatup dan kepalan sekaligus, dengan getaran kecil |
| C4 | A7 19,9-21,4; M1 28,5-29,4 | Tepi kiri panel bergaris luntur kuning ungu. Penyebabnya `-L-latar` hasil perluasan tepi menutupi garis panel aslinya | SEDANG | Potong lapisan latar persis di bentuk panel. Periksa semua panel yang masih memakai `-L-latar` |
| C5 | M3, 32,8-34,7 | Sisa jet lama di langit: ujung sayap di kiri, sepotong sayap menempel di kusen, gumpalan abu-abu. Kaca juga tidak bergetar padahal diceritakan | SEDANG | Bersihkan tiga sisa itu. Getarkan daerah kacanya di tempat |
| C6 | N4, 49,6-50,2 | Di luar garis kiri panel, sulur damar membawa sepotong langit biru dengan bintang | RINGAN | Buang langit dari bagian yang keluar garis |
| C7 | A2, 6-8,1 | Zoom memotong mata ibunya saat Gilang berjanji kepadanya | RINGAN | Berhenti selagi kedua wajah masih utuh |

Bersih, tidak perlu disentuh: 1.2 G1, G3, G4, G6, G8, G9, A1, A4, A5, A8, A9, K1; Gilang A1, A3, A4, A6, A8, A9, M2, M4, M5, M6, N1, N2, N6, R1, R2, R3, R4, R4b.

## Supaya tidak terlalu diam (B13)
Jangan mengembalikan potongan yang menambal latar: di versi lama hasilnya memang berantakan. Yang aman, dan sudah pernah disetujui pemilik game:
1. Gerak di tempat memakai peta, tanpa memotong gambar: gemetar tangan (Prolog 6, 10, 17), napas, tawa per orang (1.1). Cocok untuk G4 (gemetar memeluk misil), A9 dan K1 (tawa), K2, K7.
2. Alam yang memang ada di gambarnya: uap kamar mandi bergerak pelan di A7, A9, K1, K2, K5, K7; rumput tertiup di G1; bayangan ikut redup saat neon berkedip di G2 dan G4.
3. "Tokoh maju, latar menjauh" yang ia sukai, hanya di panel yang latarnya polos atau uap dan hasil potongnya bersih, seperti A2, A5, G9, K4 sekarang.
Kalau hasilnya aneh, biarkan kamera saja. Tidak perlu semua panel.

## Gambar yang benar-benar butuh CX: satu gambar
Usul: SATU gambar berisi 2 sampai 4 panel, supaya Agus menjalankan CX sekali.
- Panel 1 dan 2: Raka (B2). Wajib.
- Panel 3 dan 4: N5 dan N3 (C1, C2). Hanya kalau perbaikan lewat kode tidak bersih.
Tidak ada temuan lain yang butuh gambar baru.

### Penilaian panel-sepatu-prompt.txt
Isinya benar soal tangan, tali, dan kaki yang tersambung. Yang perlu diubah sebelum dikirim:
1. **Bentuknya.** Layar 2,16 : 1 memotong gambar 1536x1024 menjadi kira-kira 1536x710. Susunan sepatu di bawah, tangan di tengah, wajah di atas akan terpotong lagi. Minta dua panel lebar dalam satu gambar.
2. **Dua keadaan.** Narasinya 10,6 detik: "sedang mengikat tali sepatu. Tangannya berhenti." lalu ia bicara. Panel 1: dekat tangan dan sepatu, kedua tali terjepit jari, sepatu jelas di kakinya sendiri. Panel 2: wajahnya terangkat menatap ke kanan, tangan masih memegang tali di bawah.
3. Tambahkan aturan hemat token dari pemilik game seperti di prompt lain, dan "pakai acuan, jangan membuat ulang".
4. Tambahkan: tidak ada bekas luka di wajahnya.

## Bingkai bukti
- bingkai/1.2-A2-K4-mata-terpotong.jpg
- bingkai/1.2-A3-A4-tangan-wulan.jpg
- bingkai/1.2-A6-foto-melayang.jpg
- bingkai/1.2-G5-siluet-diam.jpg
- bingkai/1.2-K3-tali-sepatu.jpg
- bingkai/1.2-K5-kepala-raka-hilang.jpg
- bingkai/1.2-tepi-dan-noda.jpg
- bingkai/gilang-A5-kepalan.jpg
- bingkai/gilang-A7-M3-N4-sisa-potongan.jpg
- bingkai/gilang-N5-N3-tangan-menembus-kaca.jpg
