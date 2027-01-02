# Isi buku Amber Wing, 14 x 20 cm

Membuat PDF isi buku dari berkas bab di `novel/bab/`. Kata-kata bab tidak diubah: hanya tanda kutip, elipsis, dan potongan suku kata yang dirapikan.

    pip install typst pypdf pillow numpy
    python3 buku.py FOLDER_KERJA KELUARAN.pdf            # untuk cetak, gambar 300 dpi
    python3 buku.py FOLDER_KERJA KELUARAN.pdf --ringan   # untuk dilihat di ponsel
    python3 contoh.py KELUARAN.pdf contoh.png 2 18 30    # gambar contoh bentangan

- **Ukuran:** 14 x 20 cm, lebihan 3 mm di setiap sisi (halaman PDF 146 x 206 mm, kotak potong sudah ada di dalamnya). Jumlah halaman selalu kelipatan 4.
- **Huruf:** isi Libertinus Serif 10,2 pt di jarak baris 13,7 pt, 34 baris; angka bab Saira Stencil One; kepala halaman Barlow.
- **`gambar.json`:** gambar mana berdiri sesudah kalimat mana. Gambar dengan `"berkas": null` belum ada dan tampil sebagai halaman penanda. Kalau gambarnya jadi, isi jalurnya lalu bangun lagi; jumlah halaman tidak berubah.
- **`setel.json`:** per bab, longgar (+) atau rapat (-), supaya lembar teknis dua halaman selalu mulai di halaman kiri dan tidak ada halaman yang isinya tinggal dua baris. Kalau teks bab berubah, periksa lagi; `setel.py` mencari angka baru.
- **Halaman berlambang kecil:** mengisi halaman kanan sebelum tiga lembar teknis (`angkut`, `rajawali`, `mesin-damar`).
- **Masih contoh:** nama penulis, halaman hak cipta, dan ISBN di `gaya.typ` (`depan`).
