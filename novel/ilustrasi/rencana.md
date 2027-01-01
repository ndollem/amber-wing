# Rencana gambar novel Amber Wing

Diubah 1 Januari 2027 sesudah penilaian Agus: gambar manga terlalu seperti komik, ia mau yang **epic dan dramatis**.

## Gaya

Lukisan sinematik untuk novel: satu sumber cahaya yang kuat, kontras dalam, manusia kecil di depan langit, laut, dan kapal yang besar sekali, hujan, asap, percikan air, sudut kamera berani, tubuh dan bahan yang terasa nyata.

- Tidak ada panel, garis tepi komik, warna datar, atau piksel. Ini hanya untuk novel; game tetap gaya piksel.
- **Tidak ada gambar manga yang masuk buku.** Panelnya boleh dipakai sebagai catatan siapa dan apa yang ada di sebuah adegan (`pilihan-manga.json`), bukan sebagai gaya.
- Lembar tokoh dan pesawat tetap acuan untuk mengenali: baju, warna, bentuk wajah, tanda, perbandingan ukuran. Setiap prompt menulis ini dengan jelas.
- **Semua pesawat:** bentuk ramping yang meyakinkan seperti pesawat sungguhan, bukan seperti mainan, dengan ukuran asli dibanding orang (Pipit kira-kira delapan kali tinggi Bayu) dan perspektif yang benar. Boleh terpotong tepi gambar. Lembar pesawat hanya untuk mengenali warna, tanda, dan bagian-bagiannya.
- Tetap berlaku: mata Bayu tidak pernah terlihat (kecuali akhir cerita, bab 37 dan 38), kiri dan kanan tangan benar, tanpa batik, tanpa tulisan, mulut tanpa garis U, tidak ada gambar yang membocorkan akhir sebelum babnya.

## Ukuran cetak

- Buku 14 x 20 cm, potongan lebih 3 mm di setiap sisi.
- Lukisan tidak bisa diperbesar setajam piksel. Kalau CX memberi 1024 x 1536, sampul satu halaman penuh tercetak sekitar **178 dpi asli**, di bawah patokan 300. Lukisan dengan sapuan kuas masih layak dilihat dari jarak baca, tetapi tidak setajam foto. Prompt meminta ukuran asli terbesar; kalau 2048 x 3072 bisa keluar, hasilnya 356 dpi.
- Gambar di dalam buku: dipasang 110 x 165 mm dengan tepi kertas putih, seperti halaman gambar di novel klasik. Ukuran ini memberi sekitar **236 dpi** dan membuat gambar terasa istimewa.
- Diperbesar ke 300 dpi lewat kode dengan penghalusan yang menjaga sapuan kuas. Coba cetak satu lembar sampul sebelum mencetak banyak.
- Berkas utama berwarna, dan harus tetap kuat dalam hitam putih.

## Sampul

Prompt: `manga/novel/cover-v2-prompt.txt`, hasil `manga/novel/cover-v2.png`. Ini contoh gaya untuk semua gambar lain.

Bayu, kecil dan dari belakang, berdiri di ujung landasan yang patah di tengah badai, satu tangan menahan topinya dan satu tangan menenangkan Pipit. Di depan mereka laut naik setinggi gedung sepuluh lantai dan menyala dari dalam, warna teh, oleh sesuatu yang sangat besar jauh di bawah.

- Sepertiga atas: awan gelap dan tenang untuk logo resmi, dipasang lewat kode. Bagian bawah: beton basah gelap untuk nama penulis.
- Ke kiri, awan dan gelombang yang menyala berjalan terus ke punggung dan sampul belakang. Di belakang, gelombang itu merendah menjadi laut malam, tempat ringkasan cerita dan barcode. Karena ini lukisan, bagian belakang perlu satu gambar CX lagi dengan sampul depan sebagai acuan, sesudah sampul depan disetujui.
- Tidak membocorkan apa pun: cahaya itu sudah ada di prolog, dan tidak ada tokoh lain, kapal, atau langit biru.

## 15 gambar satu halaman penuh

Promptnya BELUM ditulis, menunggu sampul disetujui.

| No | Bab | Momen | Sudut | Cahaya |
|---|---|---|---|---|
| 1 | Prolog | Ibu dan anaknya terapung, dan jauh di bawah kaki mereka laut menyala | dari dalam laut, melihat ke atas; kapal miring di permukaan | teh keemasan dari bawah, sisanya hitam |
| 2 | 5 | Bayu menuntun jet Raka yang mati mesin keluar dari awan abu | dari belakang jet Raka yang gelap, dekat sekali | satu lampu ekor merah, dan petir di atas gunung api |
| 3 | 7 | Jet Gilang berhenti di depan balkon ibunya, tangan mereka sama-sama terangkat | dari jalan, menengadah di antara gedung | damar naik dari bawah seperti ombak, langit malam |
| 4 | 9 | Penjaga menunduk merapikan damar di tengkuk anak yang sedang melompat | rendah di atas air laguna, makhluknya menjulang | matahari sore menembus tubuh kacanya |
| 5 | 10 | Jet Raka, kecil sekali, sendirian di depan dinding cahaya | dari kokpit Bayu yang menjauh, lewat kaca spion | dinding toska di antara tiang asap jingga |
| 6 | 11 | Bayu berteriak ke kota yang diam, Togar di sebelahnya | dari belakang, jalan layang yang putus di atas kota raksasa | seluruh kota menyala emas dari dalam |
| 7 | 17 | Lumbung, sebesar kota, miring dan jatuh ke gurun | dari dasar ngarai, dua jet sebesar titik | ribuan titik amber terlepas ke langit senja |
| 8 | 20 | Dua kokpit berhadapan, satu terbalik, di antara langit dan pantulannya | sejajar dan dekat sekali, padang garam jadi cermin | matahari rendah di atas dan di bawah |
| 9 | 24 | Mamá Rosa di pintu pesawat, telapak terangkat ke arah Mateo yang berlari | dari belakang Rosa, lembah Andes terbuka di depannya | sore keemasan, sesaat sebelum semuanya berubah |
| 10 | 28 | Empat jet melewati ratusan Penjaga yang membuka telapak | dari lantai lorong, tinggi seperti katedral | keemasan dari dinding, kabut tipis |
| 11 | 30 | Marsekal di lantai dengan kepala anaknya di pangkuan, yang lain diam mengelilingi | dari atas, ruang gelap yang luas dan basah | satu lampu gantung |
| 12 | 31 | Kapal selam kecil Sekar menemukan geladak Teratai dan semua orang yang tidur | dari samping, kapal memenuhi gambar | satu sorot lampu, dan dada mereka yang berpendar |
| 13 | 34 | Di persimpangan bersalju, Penjaga menggambar lingkaran di sebelah lingkaran Bayu | rendah di salju, orang desa berderet jauh di belakang | matahari pagi yang terlalu putih, napas berembun |
| 14 | 37 | Ibu turun dari bangkai kapal, dan Bayu berdiri di depannya | rendah di pasir basah, lambung berkarat menjulang | pagi pertama yang lunak, hutan hijau |
| 15 | 38 | Dua kokpit tua bersentuhan di puncak langit, satu kepalan mengetuk kaca | sejajar mata, lengkung bumi di bawah | matahari putih yang keras dari satu sisi |

Sebaran per babak: Satu 1 (ditambah prolog), Dua 3, Tiga 2, Empat 2, Lima 1, Enam 3, dan satu untuk setiap akhir cerita. Di babak Satu dan Lima, gambar teknis pesawat mengisi jaraknya.

- Gambar 14 dan 15 tidak boleh berhadapan atau tembus pandang: setiap akhir cerita mulai di halaman kanan.
- Gambar 11: Raka tidur, tidak pernah disebut atau dibuat tampak lain.
- Gambar 9 dan 12 memakai baju polos. Di gambar 14 kain Ibu juga polos.

## Urutan

1. Sampul v2 masuk CX, dilihat Agus.
2. Sampul disetujui: prompt 15 gambar ditulis dan dikerjakan satu per satu.
3. Sampul belakang dan punggung, logo, ringkasan cerita.
4. Tata letak dan PDF siap cetak, termasuk gambar teknis.

Jet Cole sudah disamakan menjadi biru laut di bab 12, 33, 35, dan 38.
