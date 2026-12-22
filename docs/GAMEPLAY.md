# Gameplay

Aturan main dan angka akhir per mode. Angka di sini adalah salinan; sumbernya kode.

## Mode ngarai

Prototipe rasa dari tugas T1. Semua angka ada di `src/canyon/tune.ts`.

### Aturan
- Satu putaran tertutup 12,05 km dengan 21 gerbang. Waktu berjalan terus, termasuk saat jatuh. Rekor disimpan per tingkat bantuan; mengganti bantuan di tengah putaran membatalkan rekor putaran itu.
- **Geser**: menikung, naik, turun. **Rem** (tahan): menikung lebih tajam. **Tahan Roll**: afterburner. **Tap Roll**: miring 90 derajat selama kira-kira 1,2 detik.
- **Senggolan samping**: HP berkurang 1, jet terpantul dan melambat. Sesudahnya kebal 0,8 detik.
- **Tabrakan frontal**, menukik ke dasar, atau HP habis: jatuh, lalu terbang lagi dari gerbang terakhir setelah 1,3 detik dengan HP penuh.
- Bibir ngarai 250 m, sedangkan jet didorong turun mulai ketinggian 125 m. Tidak ada jalan pintas di atas.
- Tidak ada musuh, misil, atau cincin roll.

### Penunjuk jalan
- Gerbang kuning = berikutnya. Panah di palangnya = arah tikungan berikutnya.
- Gerbang merah putih = celah tersempit di depan; tombol Roll menyala hijau.
- Tulisan "Tajam ke kiri: Rem" muncul 190 m sebelum tikungan yang radiusnya di bawah 98 m.

### Angka terbang

| | Rem | Jelajah | Burner | Sandbox (jelajah) |
|---|---|---|---|---|
| Kecepatan (m/detik) | 76 | 118 | 188 | 130 |
| Laju belok (rad/detik) | 1,6 | 1,1 | 0,8 | 0,72 |
| Radius belok (m) | 48 | 107 | 235 | 180 |

HP 4, pulih 1 setelah 9 detik tanpa senggolan. Tabrakan dianggap frontal kalau sudut datangnya lebih dari kira-kira 46 derajat dan jalan di depan jet memang buntu.

### Jalur

| Bagian | Jarak (km) | Lebar dasar (m) |
|---|---|---|
| Pemanasan | 0 - 2 | 120 - 148 |
| Tikungan S | 3 - 4,8 | 72 - 78 |
| Menyempit | 6 - 7,3 | 54 - 62 |
| Celah tersempit | 6,96 | 16 di dasar, sekitar 25 di ketinggian terbang (sayap 23) |
| Putar balik (radius 79 m) | 8,1 | 92 |
| Kembali ke garis mulai | 10 - 12 | 104 - 148 |

### Bantuan dinding
Peraba ke depan dan ke samping mengukur ruang kosong, lalu jet dibelokkan dan digeser ke sisi yang lebih lapang. Cara ini hanya membaca peta tinggi, jadi bisa dipakai juga di medan lain.

| | Kuat | Sedang | Mati |
|---|---|---|---|
| Batas belok otomatis (1 = stick penuh) | 0,32 | 0,20 | 0 |
| Geser samping (m/detik) | 9 | 5 | 0 |
| Angkat hidung di atas dasar (m) | 24 | 16 | 0 |

### Hasil pilot uji
Pilot "manusia" terlambat 0,2 detik dan jempolnya bergoyang; 40 putaran per baris. Ini perkiraan, bukan pengganti dicoba orang.

| Bantuan | Tanpa kendali | Pilot rapi | Kena di celah: Roll / rata (jempol tenang) | Kena di celah: Roll / rata (jempol goyah) |
|---|---|---|---|---|
| Kuat | 6 senggolan, tidak jatuh | 1:44,9, bersih | 0% / 68% | 73% / 100% |
| Sedang | jatuh di detik ke-30 | 1:45,0, bersih | 20% / 100% | 50% / 100% |
| Mati | jatuh di detik ke-18 | 1:45,3, bersih | 73% / 100% | 53% / 98% |

### Alamat uji
- `?mode=ngarai&uji=1`: semua tingkat bantuan diterbangkan tanpa gambar, hasil di `data-ready` pada `body`.
- `?mode=ngarai&s=6300&sim=3.6&pilot=1`: bekukan gambar 3,6 detik setelah jarak 6300 m. Tambahan: `bantuan=mati`, `sx`, `sy`, `ab=1`, `rem=1`, `roll=detik`, `stop=detik setelah benturan pertama`.
