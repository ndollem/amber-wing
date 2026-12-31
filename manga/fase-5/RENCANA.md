# Rencana cutscene Fase 5 dan 6

Aturan: orang, benda, dan ruangan dari CX; hanya jet, langit, dan bentang alam dari model 3D; tulisan, cincin, kilat, dan garis di layar lewat kode. Desain Fase 5 dan 6 belum semuanya dinilai pemilik game, jadi bidikan 3D dipisah per berkas supaya mudah dirender ulang.

**Urutan CX:** lembar acuan dulu, baru halaman misinya. Fase 5: `manga/desain/8-fase-5-prompt.txt`. Fase 6: `9-fase-6-raka-prompt.txt` dan `10-fase-6-ibu-prompt.txt`.

| Cutscene | Panel CX (gambar) | Panel 3D | Dipakai lagi atau lewat kode |
|---|---|---|---|
| 5.1 pembuka | 10 (`tepi`) | padang es, retakan dari tepinya, cahaya di kedalaman | gambar garis di layar Sekar: bumi, kapal, lingkaran putus-putus, inti, jet |
| 5.1 penutup | 11 (`hewan`) | inti tua terangkat, hutan hijau di dalam es | kedipan hewan |
| 5.2 pembuka | 9 (`peta`) | Tembok Besar malam, cahaya toska turun, air terjun dan bayangan pesawat angkut | dua titik berkedip, dua gelombang suara |
| 5.2 penutup | 10 (`hujan`), dua cabang | Tembok atau kabut berubah keemasan, pesawat keluar dari pelangi, laut hujan | lampu radio padam |
| 5.3 pembuka | 27 (`geladak`, `kancing`, `nama`) | geladak ratusan jet, Amber Wing dari bawah, lukisan di lambungnya | nama di papan |
| 5.4 pembuka | 5 (`luar` 1 sampai 5) | armada naik, kawan berbelok, empat jet, selaput bumi, inti di jet, tirai, mulut kapal, lorong | |
| 5.4 penutup | 16 (`luar` 6 sampai 8, `biru`, `lampu` 1 sampai 4) | ruang Jantung, duel, Cermin membentangkan sayap, goyangan sayap, misil, jatuh, Jantung retak, perisai robek, setitik biru, biru menyebar | |
| 5.4 kredit | 4 (`lampu` 5 sampai 8) | matahari putih | cincin yang mengecil |
| 6.0 pembuka | 55 (6 gambar) | bangkai Cermin di hanggar, kapal utama gelap di orbit, langit malam dari palka | kilasan Gilang (2.1), prolog, ibu kota, fjord, Lumbung, Leyla (4.4), cap merah, "Musuh jatuh", "Diselamatkan: 0" |
| 6.1 pembuka, tengah, penutup | 27 (3 gambar) | bumi, Laut Banda, kapal selam, Amber Wing, matahari, jet mati, tangkapan amber, KM Teratai, akar emas, benang | tulisan manifes, balik foto (1.2) |
| 6.2 pembuka, penutup | 20 (2 gambar) | tanah hangus, jet berdebu, bidikan mengunci, jet Hana, petak emas, sektor hitam | denyut di dada |
| 6.3 pembuka, tengah, penutup | 28 (3 gambar) | menara di Alpen, jet menyerang lalu menjaga, jet Bayu lewat, bumi, jendela lembah berkedip | rumah di bukit (2.3), Leyla (4.4) |
| 6.4 pembuka, penutup | 16 (2 gambar) | aurora, dua jet, tiga benang, benih dilempar, titik cahaya, jet di laut | hutan es dan hewan (5.1) |
| 6.5 pembuka dan babak | 20 (`pipit`, `siap`, `cahaya` 1 dan 2) | bumi malam, kepulauan berpendar, Amber Wing di pantai | |
| 6.5 akhir "Siap" | 25 (3 gambar) | Pipit di pohon raksasa, KM Teratai di pasir, naik ke orbit, pulau kecil | retakan amber |
| 6.5 akhir "Penjaga" | 6 (`cahaya` 3 sampai 8) | Pipit terangkat, payung, bumi berputar warna, dua titik pergi, dunia lain, perahu asing | cincin, tombol "Siap?" |

**Jumlah gambar CX:** Fase 5 = 10 halaman + 1 lembar acuan = **11**. Fase 6 = 22 halaman + 2 lembar acuan = **24**.

## Tampilan tokoh yang berubah
- **Bayu Fase 5**: seragam baru, topi putih, kacamata berbingkai perak (lembar baru). Di 5.2 penutup dan kredit ia memakai topi dan kacamata tuanya dengan seragam baru.
- **Bayu Fase 6**: malam di hanggar (6.0) seragam baru dengan topi tua; mulai 6.1 kembali ke lembar lama yang bertambal. Kain merahnya diberikan kepada Raka di akhir 6.0; sesudah itu hanya sehelai benang merah di pergelangan KIRI.
- **Cole**: mulai Fase 5 selalu memakai topi rajut Mateo, bukan baret.
- **Marsekal**: lebih bungkuk; mulai 6.0 tanpa topi, mulai 6.3 juga tanpa tongkat dan tanda pangkat.
- **Raka** (baju kaca), **Ibu Bayu** (wajahnya terlihat mulai 6.1), **mata Bayu** (hanya akhir "Siap"), **Amina dan Yusuf**: lembar baru.

## Letak yang tidak boleh berubah
- 5.2 pagar geladak: dilihat dari laut, Bayu di kiri gambar dan Cole di kanan.
- 5.3 barisan, dari kiri gambar: Zainab, Hana, Cole, tempat kosong, Bayu.
- 6.0: Raka setengah berbaring di kokpit, kepalanya di KIRI gambar. Bayu berlutut di sisi jauh, menghadap kita. Marsekal nanti di sisi dekat, membelakangi kita.

## Versi prompt yang berlaku
Berkas `.txt` di folder misi sama dengan commit 113b14e3 di `claude/antrean-cx-lersdx`, yaitu yang dipakai CX. `halaman.py` lebih tua: 16 koreksi (sisi ibu jari, kerah, letak benda) hanya ada di `.txt`. Saat menggerakkan, yang berlaku `.txt`.
- **Kerah Bayu:** di 5.3 `kancing` kancing paling atas dibuka Marsekal. Sesudah itu, di 5.3 `nama`, seluruh 5.4, dan 6.0, kancing itu tetap terbuka; dua kancing di bawahnya tertutup.
- 5.2 `hujan`: topi putih ada di KANAN Bayu kalau dilihat dari belakang; pagar di kirinya kosong.
- 5.4 `lampu`: lampu pesta ada di sisi kita, di sudut kanan atas, jauh dari Bayu.
- Lembar `manga/desain/fase-5.png` sudah final (30 Desember): patokan tampilan Bayu dan Cole di Fase 5.
- 5.2 `hujan` dan 5.3 `kancing`: pakai berkas `-gabungan.png` (dari `perbaiki5.py`), bukan gambar asli CX.

## Cara membangun cutscene Fase 5
- `manga/3d/lima.py` menyatukan halaman CX dan adegan 3D; `manga/3d/garis_panel.py` mencari sendiri garis tiap panel di halaman CX.
- Bingkai 3D: `KERJA3D=<folder kerja> python3 manga/3d/alam/adegan5.py --penuh`. Gerak: `python3 manga/fase-5/5.N/gerak.py <folder bingkai>`.
- 5.2 punya dua penutup. `5.2/cabang.py` memotong narasinya menjadi `tembok` dan `terjun`; game memutar `gerak-tutup-tembok.json` atau `gerak-tutup-terjun.json` sesuai pilihan pemain.
- 5.4 punya tiga bagian: pembuka, penutup (sesudah tembakan terakhir), dan kredit. Cincin di kredit digambar lewat kode. Langit biru baru muncul di penutup.
- Status: disetujui, siap dipasang.

## Aturan mulut yang bicara (Fase 5 dan 6)
- `Mulut((x, y, rx, ry, putar))` di `manga/3d/lima.py` cukup diberi perkiraan letak mulutnya. Bentuk dan sudutnya dibaca dari gambar CX.
- Mulut tertutup: garis hampir datar dari sudut ke sudut. Jangan menulis lengkungnya dengan tangan.
- Tokoh yang tertawa: `tawa=True`. Mulutnya tidak menutup penuh, senyum giginya cuma mengecil.
- Mulut yang kecil di layar: `mungil=True`, supaya setengah terbukanya tidak jadi gumpalan hitam. Senyum tipis saat diam: `senyum=.05`.
- `bentuk=[...]` hanya kalau letak perkiraannya ikut mengambil garis pipi atau bayangan bibir.

## Cara membangun cutscene Fase 6
- `manga/fase-6/perbaiki6.py` membuat halaman `-gabungan` dari gambar CX. Bingkai 3D: `KERJA3D=<folder kerja> python3 manga/3d/alam/adegan6.py --penuh`. Gerak: `python3 manga/fase-6/6.N/gerak.py <folder bingkai>`.
- Kilasan memakai halaman misi lama lewat kode `L1`, `L2`, dan seterusnya. Tulisan di manifes memakai huruf Caveat (`manga/3d/huruf`, lisensi terbuka).
- Status: 6.0 sampai 6.3 digerakkan, menunggu persetujuan. 6.4 dan 6.5 menunggu gambar CX.

## Benda utuh (Fase 6)
Benda yang berpindah selalu dipotong utuh sebagai lapisan sendiri (`Lapis((nama, poligon, dict(...)))`) dan latarnya diisi; `BD` hanya untuk gerak kecil di tempat seperti napas dan kain. Pilihan isian: `isi='baris'` atau `'kolom'` (pantulan dari samping atau atas-bawah), `polos=1` dengan `donor` (tekstur rata), `habis`/`sapu` (seluruh daerahnya dibersihkan), `sambung` (bagian yang diteruskan ke luar panel), dan `ratakan()` untuk menyamakan warna dasarnya. `cara='terang'` atau `'beda'` memotong benda terang di ruang gelap. Mulut bergerak sampai kalimatnya habis kalau `Lima.longgar = True`.
