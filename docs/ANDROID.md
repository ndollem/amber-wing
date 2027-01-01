# Aplikasi Android

Status (2027-01-01): **APK uji terbangun (11 MB) dan berjalan di HP tiruan Android 16**. Belum pernah dijalankan di HP sungguhan.

Aplikasinya game yang sama dengan [situsnya](SITUS.md), dibungkus satu layar WebView tanpa pustaka tambahan: `android/app/src/main/java/io/github/ndollem/amberwing/MainActivity.java`. Aturan main tetap di `src/`.

| | |
|---|---|
| Nama paket | `io.github.ndollem.amberwing`. Baru permanen sejak unggahan pertama ke Play Store |
| Android | 8 ke atas (minSdk 26), sasaran Android 16 (targetSdk 36) |
| Izin | internet (cutscene) dan getar. Tidak ada yang lain |
| Di dalam APK | seluruh game, musik, efek suara, dan mesin gambar cutscene (`pemutar.js`) |
| Di luar APK | cutscene sekitar 590 MB, diunduh per adegan dari situs (`situs.url` di `docs/bahan/halaman.json`) lalu disimpan di HP |

## Perilaku
- Mendatar saja, dua arah, penuh sampai area kamera depan. `appCategory="game"` membuat Android 16 tetap menghormatinya di tablet.
- Saat dibuka: lambang di atas warna malam (layar pembuka milik Android 12 ke atas, `values-v31/nilai.xml`), lalu layar pembuka game yang mulai dari warna yang sama. Lambangnya ditahan sampai halaman gamenya tergambar (`tahanPembuka`), paling lama 4 detik. Android 8 sampai 11 langsung dari warna malam.
- Layar tetap menyala selama game di depan.
- Pindah aplikasi: halamannya tersembunyi, lalu game menjeda misi dan mematikan suara sendiri.
- Kembali: satu langkah mundur di dalam game lewat `window.amberKembali` (`src/kembali.ts`). Di layar judul perlu dua kali, dan aplikasinya hanya disembunyikan.
- Progres tersimpan di dalam aplikasi, terpisah dari situs. Menghapus aplikasi menghapus progres dan cutscene. Alamat dalam `MainActivity.ASAL` jangan diganti, karena simpanan terikat pada nama itu.
- Kalau `pemutar.js` di situs diperbarui, aplikasi lama tetap memakai mesin bawaannya. Adegan yang memerlukan kemampuan baru butuh APK baru.
- Cutscene yang diganti di situs langsung terpakai di aplikasi. Perubahan pada misi atau kode butuh APK baru.

## Membangun APK uji
Perlu Android SDK (platform 36) dan Java 17:

    npm ci && npm run android
    cd android && ./gradlew assembleDebug

Hasil: `android/app/build/outputs/apk/debug/app-debug.apk`.

**Lewat GitHub.** Setiap push ke branch `claude/android-apk-*` menjalankan `.github/workflows/android.yml` (salinannya `android/resep/android.yml`): membangun APK, memeriksanya (`tools/periksa-apk.mjs`), lalu memainkannya di HP tiruan (`tools/uji-apk.mjs`). Uji itu juga memasang APK yang terakhir diserahkan (`android/resep/terakhir.txt`) lebih dulu, lalu menimpanya dengan yang baru: **perbarui berkas itu setiap kali menyerahkan APK**. Semuanya sekitar 15 menit. Hasilnya lampiran `apk-uji` dan `uji-hp-tiruan` di tab Actions, disimpan 90 hari. Repo ini publik, jadi siapa pun yang masuk ke GitHub bisa mengunduhnya. Tidak ada kunci rahasia dan tidak ada rilis.

Sesi Claude tidak bisa mengubah isi `.github/workflows/` dan tidak bisa mengunduh lampirannya; hasil uji dibaca dari log. Karena itu resepnya hanya memanggil `bangun.sh` dan `coba.sh`, yang bisa diubah seperti berkas lain.

`android/kunci-uji.keystore` adalah kunci uji yang sengaja terbuka, supaya APK uji baru bisa menimpa yang lama tanpa menghapus progres. Jangan dipakai untuk rilis.

## Memasang di HP
Buka berkas APK di HP, izinkan pemasangan dari aplikasi yang membukanya, lalu Instal. Play Protect bisa menampilkan peringatan karena pembuatnya belum dikenal.

Verifikasi pengembang Android berlaku di Indonesia sejak 30 September 2026. Menurut Google, tahap ini hanya untuk toko aplikasi yang ikut serta, dan [APK yang dipasang langsung belum terkena](https://developer.android.com/developer-verification/guides/faq). Cakupannya [diperluas ke semua sumber selama 2027](https://developer.android.com/blog/posts/android-developer-verification-2027). Kalau nanti terblokir:
- [Setelan > Sistem > Opsi pengembang > izinkan aplikasi dari pengembang yang belum diverifikasi](https://support.google.com/android/answer/17588095), dengan masa tunggu 24 jam, sekali saja.
- Atau lewat kabel dengan `adb install`, tanpa masa tunggu.
- Atau daftarkan gamenya di [akun distribusi terbatas](https://developer.android.com/developer-verification/guides/limited-distribution): gratis, tanpa KTP, sampai 50 perangkat.

## Yang belum ada untuk Play Store
Aturan di bawah dibaca di halaman Google pada 2027-01-01. Periksa lagi sebelum mengunggah.

| Hal | Keadaan |
|---|---|
| Kunci rilis | Belum dibuat. Dibuat dan disimpan pemilik game sendiri, di luar repo, dengan cadangan |
| AAB | [Wajib untuk aplikasi baru](https://developer.android.com/guide/app-bundle), bukan APK. `./gradlew bundleRelease`, lalu ditandatangani kunci rilis |
| Target Android | Android 16 (API 36) [wajib sejak 31 Agustus 2026](https://support.google.com/googleplay/android-developer/answer/11926878): sudah dipenuhi. Halaman itu belum menyebut syarat 2027 |
| Uji tertutup | Akun pribadi yang dibuat sesudah 13 November 2023 [wajib punya minimal 12 penguji yang ikut 14 hari berturut-turut](https://support.google.com/googleplay/android-developer/answer/14151465) sebelum boleh rilis umum |
| Data safety | [Wajib diisi](https://support.google.com/googleplay/android-developer/answer/10787469), termasuk untuk uji tertutup dan walau tidak mengumpulkan data. Hanya uji internal yang bebas |
| Kebijakan privasi | Wajib ada tautannya, walau tidak mengumpulkan data. Cutscene diambil dari Cloudflare, yang melihat alamat IP pemain: sebutkan di sana |
| Rating konten | [Kuesioner wajib](https://support.google.com/googleplay/android-developer/answer/9859655). Ada pertempuran udara |
| `OPEN_ALL` | Masih `true` di `src/story/missions.ts`: semua misi terbuka dan misi uji terlihat. Matikan sebelum rilis |
| Kredit | Belum ada layar kredit umum. Musik dan efek berlisensi CC0 (`public/audio/KREDIT.md`) |
| Logo | Kemiripan dengan merek lain belum diperiksa |
| Cutscene | Bergantung pada situs Cloudflare. Kalau alamatnya berubah, aplikasi lama kehilangan cutscene yang belum diunduh |
| Cadangan progres | Dimatikan (`allowBackup="false"`): simpanan cutscene jauh melewati batas cadangan Android |

## Yang hanya terlihat di HP
Kelancaran, mutu suara, getar, sentuhan dua jari, dan memori pada permainan panjang. Di HP tiruan gambarnya hanya sekitar 3 fps karena tanpa kartu grafis, jadi angka itu tidak berarti apa-apa untuk HP sungguhan.

Kamera di tengah tepi pendek tidak menindih tombol. Kamera di sudut bisa menindih tombol atau tulisan di pojok; putar HP ke arah mendatar yang lain.
