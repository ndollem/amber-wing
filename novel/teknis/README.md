# Lembar teknis untuk novel

Lembar kerja bengkel untuk edisi cetak: pesawat dan mekanisme, digambar dengan kode dari model 3D game. Gaya ini dipilih Agus pada 1 Januari 2027 supaya buku dan game cocok. Nomor lembar mengikuti urutan bab. `pipit-potongan.png` dari CX tidak dipakai. Semua lembar sudah terpasang di babnya.

| Lembar | Bab | Berkas di `hasil/` (.pdf, .svg, .png) |
|---|---|---|
| 1. Pipit | akhir bab 1 | `pipit` |
| 2. Alap | akhir bab 3 | `alap` |
| 3. Angkut Kapten Laras | akhir bab 8 | `angkut` |
| 4. Walet | akhir bab 9 | `walet` |
| 5. Camar | akhir bab 13 | `camar` |
| 6. Alap Mk II | akhir bab 14 | `alap-mk2` |
| 7. Rajawali | akhir bab 15 | `rajawali` |
| 8. Lumbung | akhir bab 17 | `lumbung` |
| 9. Mesin Damar | akhir bab 18 | `mesin-damar` |
| 10. Kapal Cermin | akhir bab 20 | `cermin` |
| 11. Rajawali Damar | akhir bab 24 | `rajawali-damar` |
| 12. Camar Kutub | akhir bab 25 | `camar-kutub` |
| 13. Amber Wing | bab 27, sebelum apel di geladak | `amber-wing` |
| 14. KM Teratai | akhir bab 31 | `teratai` |
| 15. Payung | akhir bab 35 | `payung` |

`-kiri.pdf` dan `-kanan.pdf` adalah dua halaman yang sama, dipisah untuk penata letak.

## Ukuran cetak
Dua halaman bersebelahan, 2 x (14 x 20 cm), lebihan potong 3 mm. Semua vektor, huruf tertanam, teks terkecil 6,5 pt, garis terkecil 0,25 pt. Tidak ada keterangan atau angka dalam 8,5 mm dari lipatan, dan titik penunjuk paling dekat 5 mm, karena buku setebal 396 halaman menelan bagian tengahnya. Warnanya RGB; percetakan mengubahnya ke CMYK. Huruf: Barlow Condensed, Kalam, Saira Stencil One, lisensi OFL, boleh dipakai komersial (`huruf/`).

## Membuat ulang
`sh buat.sh` membuat semuanya (sekitar tiga menit), `sh buat.sh pipit` satu lembar. Perlu Node 22, Python dengan reportlab dan pypdf, dan pdftoppm. Skripnya mencetak `PERIKSA:` kalau ada penunjuk ke bagian yang salah, garis penunjuk bersilangan, teks bertumpuk, atau teks di lipatan.

- `model/`: angka bentuk dari kode game, cabang `claude/situs-gabungan`. Diambil ulang dengan `alat/model.mjs`.
- `pipit-model.mjs`, `mesin-damar-model.mjs`: bentuk 3D. `pipit.mjs`, `mesin-damar.mjs`: tata letak dan tulisan.
- Tiga belas lembar lain: satu berkas `.mjs` tiap lembar. Bentuk luarnya dibaca langsung dari `model/` lewat `alat/dari-game.mjs`; isi dalam yang dipakai berulang ada di `alat/isi.mjs`.
- `alat/`: juru gambar, penunjuk, bingkai, PDF. Dipakai semua lembar.

## Yang berasal dari sumber
- **Dari model game:** bentuk luar Pipit beserta kursi, kaca, roda, dan letak tambalannya; 14,4 x 14,3 x 6,3 m (tanpa roda); bentuk inti, delapan kelopak, cara membukanya, lidah api, rumah mesin, dan Alap. Bidang-bidang patah di model dihaluskan, tetapi tetap melewati semua titik aslinya.
- **Tiga belas lembar lain:** semua bentuk luar, ukuran, dan warna dari model akhir di game. Termasuk mesin Camar yang menengadah, sayap Mk II yang naik dan turun, mesin Rajawali Damar yang menunduk, cakar Camar kutub, jet Cole dengan kait, dan kapal selam Sekar.
- **Dari bab 1, 2, dan 36:** SAJAP NUSANTARA, tambalan di atas tambalan, kawat dan plester, ember oli, ban kiri kempis, jarum di angka nol, enam lampu misil, penutup kuning, sebelas langkah, kincir kecil, celah kaca. Catatan tangan soal baut dan tikungan ketiga diambil dari ucapan Sekar. "Embernya jangan dipindah" karangan. Karena catatan tikungan ketiga itu, lembarnya dipasang sesudah bab 1, bukan sebelumnya.
- **Dari bab 18:** dua belas jarum, tiga langkah, kabel, pipa, ikat pinggang, Islandia, bangkai Lumbung, kedua catatan tangan Sekar.

## Yang dikarang untuk lembar ini
- **Pipit:** semua isi dalam: susunan mesin (enam baris sudu, delapan ruang bakar), tangki, saluran udara, rusuk, tiang sayap, kabel, radio, aki, susunan panel, botol dan cincin api pendorong cadangan, irisan tambalan, garis bilah kemudi.
- **Mesin Damar:** bilah pengarah, ruang temu saluran, dudukan, baut, peraba, isi dan tebal dinding inti, gambar sel dari dekat, nama keadaan "Tidur" dan "Liar" (dari catatan desain, tidak ada di bab).
- **Tiga belas lembar lain:** semua isi dalam (mesin, tangki, rusuk, kabel, ruang awak, perabot), dan sebagian besar catatan tangan Sekar. Yang dari bab: "Kalau dia minta ke kanan, jangan dilawan. Dibujuk", "Dia bisa sampai ke atas", tiga silang, "Isinya apa?", hitungan 140 jiwa, 60 dan 70 orang.
- **Walet:** gambar sayap melipat ke belakang. Model Walet berpelampung di game tidak melipat.
- **Lumbung:** tidak ada isi yang digambar, hanya bayangan berderet seperti di bab 17.
- **Kapal Cermin:** hanya luarnya.
- **Payung:** bola bumi dan garis pantai digambar dengan tangan. Tinggi puncaknya tidak menurut skala.

## Yang belum cocok dengan novel
- **Bab 25:** inti tua disebut sebesar kelapa. Di game, garis tengahnya sekitar 3 m. Novel yang dipakai, karena inti itu harus muat di belakang kursi (bab 27, 31, 36). Lembar 12 hanya menggambar cakarnya, dan di lembar 13 intinya digambar sebesar kelapa. Badan amber besar di punggung, yang di game adalah inti tua, di lembar itu dinamai penyalur cahaya.
- Bab 14 sudah disesuaikan: pelat toska di tepi belakang sayap.
- Bab 18 sudah disesuaikan: intinya sepanjang mobil, dan kelopaknya disebut sekali.
- Bab 35 sudah disesuaikan: dua pendorong di punggung jet Cole, bukan satu di perutnya. Jet Cole biru laut di bab 12, 33, 35, dan 38.
