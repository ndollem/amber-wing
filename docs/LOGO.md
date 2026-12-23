# Logo: tempat dan ukuran

Sumbernya `src/logo.ts`. Setelah logo resmi dipilih, isi `logo()` diganti sekali dan semua tempat berlabel "sudah" ikut berubah. Ukuran memakai layar HP landscape 863 x 360 sebagai acuan.

| Tempat | Sekarang | Ukuran | Latar | Sumber |
|---|---|---|---|---|
| Layar judul | Teks AMBER WING | 480 x 76 di HP, 480 x 80 di komputer. Ada tombol tepat di bawahnya | Dunia game, terang dan ramai, jadi butuh garis tepi atau bayangan | sudah |
| Penutup Prolog | Teks, muncul pelan | 430 x 72 di HP, sampai 20% tinggi layar | Hitam kebiruan `#0d0c18` | sudah |
| Penutup Prolog format lembar lama | Teks | sama | Hitam | sudah |
| Judul tab dan halaman | Teks "Amber Wing" | teks saja | | `<title>` di `index.html`, tetap teks |

Belum ada logonya, bisa ditambah kalau pemilik game mau:

| Tempat | Sekarang | Ukuran yang cocok |
|---|---|---|
| Layar muat | Teks nama pulau atau misi | 300 x 60, di atas teksnya |
| Layar jeda | Judul "Jeda" | Lambang kecil 44 x 44 |
| Akhir fase dan kredit | Judul "Akhir Fase 1" | 300 x 60 |
| Ikon tab halaman | Tidak ada | 32 x 32 dan 180 x 180, lambang saja |
| Ikon aplikasi Android | Belum ada aplikasinya | 512 x 512, ditambah lapisan depan 432 x 432 dengan isi di tengah 264 x 264 |

**Yang dibutuhkan dari logo:** satu versi mendatar dan satu lambang persegi, keduanya SVG atau PNG transparan. Versi mendatar harus tetap terbaca setinggi 60 pixel di atas langit jingga maupun hitam. Lambangnya harus terbaca di 32 pixel.
