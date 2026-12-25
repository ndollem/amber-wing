# Tombol terbang

Permintaan pemilik game, 2026-12-25: ikon yang lebih bagus, hemat area layar, mudah dipahami, dan jumlah misil beserta isi ulangnya cukup memakai lingkaran.

Tangkapan layar di folder ini: `sebelum-*` dan `sesudah-*` (HP mendatar 863x360), `misil-penuh`, `misil-terpakai`, `misil-dimuat`, dan `dari-dekat`.

| Tombol | Ikon | Letak |
|---|---|---|
| Roll (tahan: burner) | jet dengan dua panah berputar, api kecil di bawahnya | kanan bawah, paling besar |
| Misil | misil | di atas Roll |
| Flare | tiga percik yang jatuh | kiri atas Roll |
| Rem | lambang rem di dasbor mobil | di atas Roll |
| Miring | jet miring di antara dua dinding | kiri Roll |
| Kamera, Jeda, Menu, Suara, Lewati | kamera, dua garis, daftar, pengeras suara, maju ke ujung | kecil di tepi atas |

- **Cincin Misil dan Flare**: satu ruas untuk satu isi. Amber = siap, pudar = terpakai, jingga yang memutar = sedang dimuat. Di 1.2 ruas merah tua adalah misil yang dijanjikan tetapi tidak ada.
- **Cincin Roll**: di misi cerita = panas mesin. Di mode bebas dan ngarai = tenaga burner.
- **Hijau** = tekan sekarang. **Jingga** = sedang ditekan. **Ikon pudar** = belum bisa dipakai.
- **Nama tombol** tampil sampai tombol itu pernah dipakai di perangkat tersebut (`amber-wing.tombol` di penyimpanan browser). Roll dan burner dihitung sendiri-sendiri. Label pembaca layar selalu ada.
- Area sentuh minimal 48 px, dan kotak sentuh Roll sama persis dengan sebelumnya. Tombol papan ketik tidak berubah.

Ikon dan cincin ada di `src/tombol.ts`: ikonnya digambar dari huruf, jadi bisa diubah piksel demi piksel. Ukuran, letak, dan warna di `index.html`, letak khusus tiap misi di `src/story/story.css`. Ujinya: `node tools/misi.cjs <folder> tombol`.
