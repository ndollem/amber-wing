# Amber Wing · Identitas visual

![Amber Wing di atas pegunungan saat senja](paket/media/sampul.png)

[PNG asli yang disetujui](logo-final-mendatar.png) · [Vektor warna](paket/logo/warna.svg) · [PNG 6516 × 2172](paket/logo/warna-6516.png) · [Lambang transparan](logo-final-lambang.png)

PNG asli 2172 × 724 menjadi acuan visual. Versi vektor digambar ulang pada kisi piksel sehingga detail tepi dan tingkat warna bisa sedikit berbeda. Semua ekspor di paket memakai versi vektor.

## Pilih aset

| Kebutuhan | Berkas dalam paket |
|---|---|
| Menu dan HUD | logo/warna-768.png atau warna-1536.png. Pakai lambang di bawah lebar 160 px. |
| Cetak | logo/warna.svg atau logo/hitam.pdf. Konversi warna mengikuti profil percetakan. |
| Sablon, stempel dan watermark | logo/ dan lambang/ menyediakan hitam, putih, navy dan gold dalam SVG dan PNG transparan. |
| Google Play | ikon/aplikasi-512.png dan media/google-play.png (1024 × 500) |
| Android adaptif | ikon/android-foreground.png di atas #050D2E, android-monochrome.png untuk tema sistem. Keduanya 432 × 432 untuk xxxhdpi. |
| iOS | ikon/aplikasi-1024.png untuk toko dan aplikasi-180.png untuk Apple Touch |
| Web dan PWA | ikon/favicon.ico, favicon.svg, aplikasi dan maskable 192 serta 512 px |
| Layar pembuka | media/splash.png 1080p dan splash-4k.png UHD |
| Sosial | media/avatar.png, story.png, sosial.png dan sampul.png |
| Ilustrasi tanpa tulisan | senja.png |

<img src="paket/ikon/aplikasi-512.png" width="24%" alt="Ikon aplikasi"> <img src="paket/media/google-play.png" width="50%" alt="Grafik Google Play"> <img src="paket/media/story.png" width="14%" alt="Story vertikal">

## Warna dan ruang kosong

Gunakan krem #FFF1CB, emas #FFBC09 dan jingga #FF790B di atas biru malam #050D2E. Gunakan navy atau hitam pada latar terang dan putih pada latar gelap. Sisakan ruang kosong minimal setengah tinggi huruf A di semua sisi. Pertahankan proporsi, kemiringan huruf dan ruang transparan berbentuk jet.

## Ekspor ulang

Jalankan `node paket/ekspor.mjs` dengan Node.js 20+, Inkscape dan ImageMagick 6. Simpan senja.png bersama folder media agar tautan relatif SVG tetap berfungsi. PNG siap digunakan terpisah.
