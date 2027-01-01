# Lembar teknis untuk novel

Lembar kerja bengkel untuk edisi cetak: pesawat dan mekanisme, digambar dari model 3D game. Dua contoh pertama menunggu penilaian gaya.

| Lembar | Bab | Berkas |
|---|---|---|
| 1. Pipit | akhir bab 1 | `hasil/pipit.pdf`, `.svg`, `.png` |
| 2. Mesin Damar | akhir bab 18 | `hasil/mesin-damar.pdf`, `.svg`, `.png` |

`-kiri.pdf` dan `-kanan.pdf` adalah dua halaman yang sama, dipisah untuk penata letak.

## Ukuran cetak
Dua halaman bersebelahan, 2 x (14 x 20 cm), lebihan potong 3 mm. Semua vektor, huruf tertanam, teks terkecil 6,5 pt, garis terkecil 0,25 pt. Tidak ada keterangan dalam 6 mm dari lipatan. Warnanya RGB; percetakan mengubahnya ke CMYK. Huruf: Barlow Condensed, Kalam, Saira Stencil One, lisensi OFL, boleh dipakai komersial (`huruf/`).

## Membuat ulang
`sh buat.sh` membuat semuanya, `sh buat.sh pipit` satu lembar. Perlu Node 22, Python dengan reportlab dan pypdf, dan pdftoppm. Skripnya mencetak `PERIKSA:` kalau ada penunjuk ke bagian yang salah, garis penunjuk bersilangan, teks bertumpuk, atau teks di lipatan.

- `model/`: angka bentuk dari kode game, cabang `claude/situs-gabungan`. Diambil ulang dengan `alat/model.mjs`.
- `pipit-model.mjs`, `mesin-damar-model.mjs`: bentuk 3D. `pipit.mjs`, `mesin-damar.mjs`: tata letak dan tulisan.
- `alat/`: juru gambar, penunjuk, bingkai, PDF. Dipakai semua lembar.

## Yang berasal dari sumber
- **Dari model game:** bentuk luar Pipit beserta kursi, kaca, roda, dan letak tambalannya; 14,4 x 14,3 x 6,3 m (tanpa roda); bentuk inti, delapan kelopak, cara membukanya, lidah api, rumah mesin, dan Alap. Bidang-bidang patah di model dihaluskan, tetapi tetap melewati semua titik aslinya.
- **Dari bab 1, 2, dan 36:** SAJAP NUSANTARA, tambalan di atas tambalan, kawat dan plester, ember oli, ban kiri kempis, jarum di angka nol, enam lampu misil, penutup kuning, sebelas langkah, kincir kecil, celah kaca. Catatan tangan soal baut dan tikungan ketiga diambil dari ucapan Sekar. "Embernya jangan dipindah" karangan. Karena catatan tikungan ketiga itu, lembarnya dipasang sesudah bab 1, bukan sebelumnya.
- **Dari bab 18:** dua belas jarum, tiga langkah, kabel, pipa, ikat pinggang, Islandia, bangkai Lumbung, kedua catatan tangan Sekar.

## Yang dikarang untuk lembar ini
- **Pipit:** semua isi dalam: susunan mesin (enam baris sudu, delapan ruang bakar), tangki, saluran udara, rusuk, tiang sayap, kabel, radio, aki, susunan panel, botol dan cincin api pendorong cadangan, irisan tambalan, garis bilah kemudi.
- **Mesin Damar:** bilah pengarah, ruang temu saluran, dudukan, baut, peraba, isi dan tebal dinding inti, gambar sel dari dekat, nama keadaan "Tidur" dan "Liar" (dari catatan desain, tidak ada di bab).

## Yang belum cocok dengan novel
- Bab 18 menyebut benda "sebesar tong". Di model, inti itu 4,5 x 2,9 m, jadi lembar 2 sengaja tanpa skala.
- Kelopak toska ada di desain yang disetujui, tetapi belum disebut di bab 18.

## Usulan lembar lain
| Lembar | Bab | Isi |
|---|---|---|
| Alap | 3 | Potongan jet akademi |
| Pesawat angkut Kapten Laras | 8 | Kabin dan pintu muat |
| Walet | 9 | Pelampung, dan sayap yang melipat ke belakang |
| Camar | 13 | Mesin yang menengadah dan empat kabel pengangkat |
| Alap Mk II | 14 | Pelat toska dan sayap yang turun saat kencang |
| Rajawali | 15 | Ruang bom |
| Lumbung | 17 | Kapal dan perutnya, dari luar |
| Kapal Cermin | 20 | Hanya dari luar, isinya belum boleh terbuka |
| Rajawali Damar | 24 | Mesin menunduk dan kabin pengungsi |
| Camar kutub | 25 | Cakar dan lampu sorot |
| Amber Wing | 27 | Jet utama dan lima teknologi damarnya |
| KM Teratai | 31 | Feri di dasar laut |
| Payung | 35 | Lima benih, benang, dan titik di atas |
