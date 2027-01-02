# Tata letak 3D untuk gambar novel

Menyusun setiap adegan dalam meter, dari model pesawat di game, lalu memotretnya. Hasilnya contoh susunan untuk CX, bukan gambar jadi.

```
export TATA_KERJA=/tmp/tata/ && mkdir -p $TATA_KERJA
gcc -O3 -march=native -ffast-math -fopenmp trace2.c -o ${TATA_KERJA}trace -lm
node ekspor.mjs alap alap2 cermin cole cole-orbit kaca-cole lumbung pipit selam teratai walet amber-wing
cd $TATA_KERJA
python3 <folder ini>/render.py 1024 40 p04 p06 p07 p09 p10 p11 p12 p13 p14
python3 <folder ini>/balkon_pojok.py 1024 60 plat-03 # gambar 3, dari pojok lantai balkon
python3 <folder ini>/balkon_kokpit.py 1024 22 1 # gambar 3 yang lama, dari atas
python3 <folder ini>/kokpit.py 1024 90 5 8 15    # gambar 5, 8, dan 15, orang di dalam kokpit
python3 <folder ini>/jet_acuan.py                # lembar jet Gilang tiga arah untuk gambar 3
python3 <folder ini>/akhir_balkon.py 1024 A B C # tiga sudut balkon yang ditawarkan
python3 <folder ini>/simpan.py                  # menulis manga/novel/tata-letak/
```

- `ruang.py`: orang, tangan, benda, kamera, dan cetakan lima tinta. `tata.py` dan `tata2.py`: satu fungsi untuk setiap gambar (p04 sampai p15). `balkon.py`: tiga sudut balkon pertama. `balkon_dekat.py` dan `balkon_kokpit.py`: gambar 3 yang lama, dari atas, dengan kokpit di balkon, damar bening, dan garis panel jet.
- Kamera ada di baris `return` setiap fungsi: `mata`, `ke`, `fov`, `miring`.

Gambar 13 ditulis oleh `persimpangan.py` (`python3 persimpangan.py 1024 90 plat-13`), karena Penjaga yang berlutut (`penjaga_lutut` di `tata2.py`) dan dua lingkarannya dicetak tegas. Jangan ditimpa dengan `simpan.py`.

Gambar 8 sekarang ditulis oleh `cermin_asli.py` (jet asli dari game, kokpit lengkap) dan `cermin_tinta.py` (warna tinta, kaca, langit, kepala Bayu dari panel cutscene 4.3):

```
python3 cermin_asli.py 1024 90 plat-08
PANEL_BAYU=<codex/manga>/manga/fase-4/4.3/lapisan/D5-L-latar.png python3 cermin_tinta.py plat-08 <repo>/manga/novel/tata-letak/plat-08.png
```

Jangan ditimpa dengan `kokpit.py 8`; hasil lamanya disimpan sebagai `plat-08-boneka.png`.

## Merapikan gambar jadi tanpa CX

`jet_tempel.py` menggambar jet asli dari game dalam warna tinta; `tambal.py` menutup bekas benda lama dengan isi di sekitarnya. `lukis()` memberi warna tanpa garis tepi (tepi krem di sisi terang, bayangan tinta di sisi gelap), `satukan()` menyamakan ketajaman dan butir kertasnya dengan gambar CX. Asli tetap disimpan, hasilnya berakhiran `-v2`.

```
node ekspor.mjs mateo hana zainab cole amber-wing
python3 rapikan_09.py ../../plat/plat-09-telapak-rosa.png ../../plat/plat-09-telapak-rosa-v2.png
python3 rapikan_10.py ../../plat/plat-10-lorong-jantung.png ../../plat/plat-10-lorong-jantung-v2.png
python3 rapikan_11.py ../../plat/plat-11-satu-lampu.png ../../plat/plat-11-satu-lampu-v2.png
```

Latar yang sudah ditambal disimpan di `TATA_KERJA` (`p09-latar.npy`, `p10-dinding.npy`); hapus kalau lubangnya diubah.

## Rancangan dari panel cutscene

`panel_tinta.py` memotong tokoh dari panel dan mengubahnya ke warna tinta. Gambar 3:

```
python3 balkon_asli.py 2048 60 bp
PANEL=<folder berisi mendekat.png, puncak.png, reaksi.png, v4.png> python3 balkon_susun.py bp <repo>/manga/novel/tata-letak/plat-03-cutscene.png
```

`mendekat.png`, `puncak.png`, dan `reaksi.png` = `manga/fase-2/2.1-tengah/halaman-*.png`, `v4.png` = `manga/novel/plat-03-balkon-v4-versi-1.png`, semuanya dari codex/manga.

Gambar 5 (`pinjaman.png` = `manga/fase-2/2.4/halaman-pinjaman-gabungan.png`, `v5.png` = `manga/novel/plat-05-menoleh.png`):

```
python3 menoleh_asli.py 2048 40 bm
PANEL=<folder> python3 menoleh_susun.py bm <repo>/manga/novel/tata-letak/plat-05-cutscene.png
```

`BADAN=1 python3 menoleh_asli.py 360 5 uji` menampilkan boneka lengkapnya, untuk memeriksa pose dan sudut kamera dengan cepat.

Gambar 13 (`desa.png` = `manga/fase-2/2.3-tengah/halaman-desa-gabungan.png`, `v1.png` = `manga/novel/plat-13-dua-lingkaran-versi-1.png`), tanpa render:

```
PANEL=<folder> python3 dua_lingkaran_susun.py <repo>/manga/novel/tata-letak/plat-13-cutscene.png
```
