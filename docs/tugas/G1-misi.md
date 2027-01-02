# G1: game per misi

**Model:** Opus. **Branch:** `claude/magical-fermat-294xt9`, dari `claude/keen-rubin-wjomnj`. Mencakup T5 (sistem misi, radio, simpan progres) dan T6 (daftar misi, lembar misi, layar hasil).

## Tujuan
Membuat tiap misi bisa dimainkan sesuai alur cerita, kecuali isi cutscene. Satu misi selesai dan dicoba pemilik game dulu, baru misi berikutnya.

## Menambah misi
1. `node tools/naskah.mjs 1 2` mengambil dialog fase yang dibutuhkan ke `src/story/naskah.gen.ts`. Hanya masukkan fase yang misinya sudah dibuat, supaya spoiler tidak ikut di berkas game.
2. Buat folder `src/story/m<nomor>/`. Pisahkan aturan (tanpa DOM, seperti `m11/race.ts`) dari gambarnya, supaya bisa diterbangkan pilot uji di Node lewat `src/story/uji.ts`.
3. Pakai `makeRig` (`rig.ts`) untuk dunia, kamera, HUD, dan loop, dan `PipitEngine` (`pipit.ts`) kalau pesawatnya Pipit. Ekspor `load(host)` yang mengembalikan `idle`, `start`, `retry`, `pause` (`missions.ts`). Lapor hasil lewat `host.win` dan `host.fail`.
4. Daftarkan di `MISSIONS`, dan tulis teks `m<nomor>.*` di `src/i18n.ts`.

Layar, cutscene, bintang, jeda, dan penyimpanan sudah ditangani `src/story/main.ts`.

## Untuk sesi manga: titik masuk cutscene
`src/story/cutscene.ts`. Pemutar halaman manga sudah terpasang (`manga.ts`, bagian di bawah). Kontraknya:

```ts
setCutscenePlayer(({ id, root, signal }) => {
  if (!adaHalaman(id)) return null   // dialog naskah tampil sebagai teks, seperti sekarang
  return putar(id, root, signal)     // janji yang selesai saat adegan habis
})
```

- `id` sama dengan nama folder di `manga/fase-N/`: `0-prolog`, `1.1-buka`, `1.1-tutup`, dan seterusnya.
- `root` adalah wadah kosong selayar penuh di atas permainan. Dibersihkan sendiri sesudahnya.
- Tombol Lewati dan tahan layar sudah disediakan. Saat dilewati, `signal` putus: hentikan suara dan animasi.
- Janji yang gagal (misalnya berkas tidak bisa dimuat) membuat adegan itu tampil sebagai teks.
- Tiap adegan diputar otomatis sekali. Prolog dan pembuka bisa ditonton lagi lewat tombol. Penutup belum bisa.

## Pemutar halaman manga
Sumbernya `manga/daftar-cutscene.json` di branch sesi manga. Formatnya dijelaskan di `manga/README.md` branch itu dan tidak diubah di sini.

| Langkah | Perintah |
|---|---|
| Ambil bahan yang `siap` ke `public/manga` (tidak ikut commit) | `git fetch origin claude/dazzling-ritchie-0w5tpo`, lalu `python3 tools/ambil-manga.py` |
| Build | `npm run build` |
| Bahan tiruan untuk uji, setelah build | `python3 tools/ambil-manga.py --uji 1.1-buka 0-prolog --ke dist/manga` |
| Uji sentuh dengan bahan tiruan | `node tools/misi.cjs <dir> manga` |
| Lihat satu adegan | `?mode=cerita&cs=1.1-buka`, tambah `&detik=N` untuk membekukan satu saat |

- Waktu mengikuti rekaman suara, bukan jam sendiri. Suara dimuat utuh dulu supaya lompat antar panel tetap jalan di server yang tidak mendukung permintaan sebagian.
- Panel yang belum tayang ditutup memakai `bentuk`-nya. Panel yang sudah lewat diredupkan.
- Bahan tiruan jangan ikut diterbitkan, dan pindahkan dari `dist/` sebelum menjalankan bagian `awal` di `tools/misi.cjs`, yang menunggu cutscene teks.
- Daftar dengan `versi` selain 1 diabaikan, dan semua adegan tampil sebagai teks.

## Panel bergerak
Bahannya dijelaskan di `manga/GERAK.md` branch sesi manga. `tools/ambil-manga.py` menyatukan `gerak.json`, waktu dan subtitle dari daftar, lapisan (WebP tanpa kehilangan mutu), suara, dan `manga/gerak/pemutar.js` menjadi satu `paket.json` per cutscene. `manga-gerak.ts` memanggil `PemutarGerak(kanvas, gambar, amplop)` lalu `gambar(panel, detik)`, dan tidak tahu apa pun tentang jenis gerak atau transisi.

| Keperluan | Cara |
|---|---|
| Dipakai otomatis | Di daftar: `"gerak": "manga/fase-N/<nama>/gerak.json"` dan `"siap": true` |
| Format lembar lama | Hanya ikut dengan `--lembar` |
| Uji Prolog asli | `node tools/misi.cjs <dir> prolog` |
| Mencoba yang belum ditandai | `python3 tools/ambil-manga.py --gerak 0-prolog --ke dist/manga` |
| Bahan tiruan adegan tengah misi | `python3 tools/ambil-manga.py --uji 2.1-tengah --ke dist/manga` |
| Uji | `node tools/misi.cjs <dir> tengah tengahUlang` |

**Adegan di tengah misi.** Nama: `<misi>-tengah`. Misi memeriksa `host.scene.ready(nama)`, memuat bahannya lebih dulu dengan `warm`, lalu `play` menghentikan permainan, memutar adegan, dan melanjutkan. Hasil `false` = gagal diputar, dan misi memakai penggantinya sendiri. Baris radio yang kalimatnya diucapkan di adegan itu dilewati otomatis (`host.scene.says`, dari subtitle di daftar); yang tidak ada di sana tetap di radio. Pertama kali ditonton tidak bisa dilewati atau dipercepat.

## Hasil

### 2.2 (2026-12-23)
**Yang dibuat.** Folder `m22/`, `src/story/toon.ts` (benda buatan tangan, dipakai bersama 2.1), lautan pasir dan abu di `terrain.ts`, uap pucat di `clouds.ts`. Radio 2.2-05 sampai 2.2-16 sesuai pemicu naskah.

**Diuji.** Pilot uji, sentuh (`udara`, `udaraTamat`), mouse dan papan tombol (`meja`). Fase 1 dan mode bebas tidak berubah.

**Yang diperbaiki sepanjang jalan.** Kabur sejauh mungkin semula paling aman. Musuh juga terlalu jarang berada di depan, sehingga pemain hampir tidak bisa menembak.

**Ditambahkan di luar naskah.** Bayu bisa terbungkus kalau kena beberapa kali, dan uap kawah yang membuat musuh kehilangan jejak. Naskah hanya menyebut memancing mereka ke kawah.

**Belum beres.** Memegang jarak saja tanpa memancing ke kawah sudah cukup untuk tamat; kawah hanya untuk bintang dan mengurangi pengejar.

### Prolog bergerak dan satu sumber logo (2026-12-23)
**Yang dibuat.** Prolog asli lewat `tools/ambil-manga.py` (6,3 MB, 43 berkas), desis radio (`hiss` di `sound.ts`; yang bertanda `pilihan` tidak dibunyikan), `src/logo.ts`, dan `docs/LOGO.md`. Di versi panel 2.1, baris radio yang diucapkan narator tidak diulang.

**Belum beres.** 1.1 menunggu jawaban pemilik game: lembar lama sekarang, atau panel bergerak nanti.

### Pemutar panel bergerak (2026-12-23)
**Yang dibuat.** `manga-gerak.ts`, `manga-jam.ts`, adegan di tengah misi, dan `--gerak` di `ambil-manga.py`.

**Diuji.** Prolog asli (19 panel, suara asli) di dalam game, `2.1-tengah` dengan bahan tiruan, gambar yang gagal dimuat, dan pemutar lembar lama.

**Belum beres.** Belum ada bahan `2.1-tengah`. Belum dicoba di HP: dua kanvas WebGL hidup bersamaan selama cutscene.

### 2.1, lebih sulit dan adegan Gilang (2026-12-23)
**Masukan pemilik game:** terlalu mudah, dan kejadian Gilang berlalu tanpa rasa. Kerusakan jet karena menabrak gedung dan cincin pertama tanpa petunjuk disetujui.

**Yang dibuat.** Semburan, sulur, dan benda beku (`m21/things.ts`), cincin di dalam celah, dan adegan Gilang di tengah misi (`m21/film.ts`). Hanya memakai kalimat naskah 2.1-11 sampai 2.1-14.

**Diuji.** Pilot uji baru yang melihat lebih dekat (`telat`, `lambat`), uji bahwa Raka, Togar, dan Gilang tidak menembus rintangan, dan bagian `gilang` di `tools/misi.cjs`.

**Usulan untuk orkestrator.** Naskah menyebut Gilang "melambai" lewat ibunya saja. Kemiringan jet Gilang dan Roll balasan pemain belum ada di naskah.

### 2.1 (2026-12-23)
**Yang dibuat.** Folder `m21/`, tema warna `petang`, `src/ring.ts`, dan tab fase di papan misi. Radio 2.1-06 sampai 2.1-20 muncul sesuai pemicu naskah. Angka lengkap di `../GAMEPLAY.md`.

**Diuji.** Pilot uji di semua tingkat, sentuh (`kota`, `kotaTamat`), dan mouse (`meja`). Pilot uji Fase 1 memberi hasil yang sama persis, dan mode bebas tidak berubah.

**Yang diperbaiki sepanjang jalan.** Cincin pertama semula muncul di tikungan, sehingga pemain yang berhenti mengemudi menabrak gedung.

**Belum beres.** Fps di HP sungguhan belum diketahui. Penjual balon dan orang yang membeku tidak digambar; dari ketinggian terbang tidak akan terlihat. Denyut cahaya di dada orang yang terbungkus menunggu cutscene.

**Dugaan yang perlu dinilai.** Menggores gedung mengurangi kondisi jet, padahal naskah hanya menyebut gagal karena kena atau tersentuh damar.

### 1.5, tanda batu pijar (2026-12-23)
**Masukan pemilik game:** 1.5 sudah OK. Revisi minor: garis peringatan batu turun dari atas ke bawah dengan cepat tiga kali sebelum batunya turun.

**Yang diubah.** Hanya gambar di `m15/view.ts` (`SWEEP`). Aturan di `exam.ts` tetap. Garisnya muncul 2,6 detik sebelum batu melintas, semula 2,3. Selama tiga sapuan (1,35 detik) batunya belum digambar.

### Masa uji: semua misi terbuka (2026-12-23)
**Yang dibuat.** `OPEN_ALL` di `missions.ts` membuka semua misi. Kemajuan tersimpan tidak disentuh. Kembalikan ke `false` sebelum rilis, dan pulihkan pemeriksaan "misi lain masih terkunci" di bagian `awal`.

**Diuji.** Bagian `meja` di `tools/misi.cjs` memainkan 1.5 dengan mouse dan papan tombol tanpa layar sentuh. Ini Chromium di Linux, bukan Mac sungguhan.

### Pemutar cutscene manga (2026-12-23)
**Yang dibuat.** `manga.ts`, `manga-kamera.ts`, `tools/ambil-manga.py`, dan bagian `manga` di `tools/misi.cjs`.

**Diuji dengan bahan tiruan.** Waktu sesuai jam, subtitle, sentuh ke panel berikutnya, panel terakhir, tahan untuk melewati, gambar rusak, dan adegan yang belum siap. Untuk 1.1-buka, lembar 1 sampai 3 memakai gambar asli; lembar 4 dan semua suara tiruan.

**Belum beres.** Belum ada adegan yang `siap`, jadi di game semuanya masih teks. Belum dicoba di HP.

### 1.5, rintangan tambahan (2026-12-23)
**Masukan pemilik game:** tantangannya kurang untuk misi final, perlu rintangan, asal tidak berhubungan dengan bahan bakar.

**Yang ditambah.** Lima rintangan yang makin berat dari babak ke babak, dan kondisi jet pemain. Tabelnya di `../GAMEPLAY.md`. Babak pilihan tidak diberi rintangan sama sekali.

**Diuji.** Pilot uji yang terbang lurus tanpa menghindar gagal terus di Pilot dan Ace, dan di Kadet mengulang tiga kali. Pilot yang membaca tandanya pulang di semua tingkat. Kelima jenis rintangan terbukti mengenai pilot lurus. Naskah dan dialog tidak diubah.

**Yang diperbaiki sepanjang jalan.** Aba-aba petir semula terlalu pendek untuk dihindari, dan petir sempat mulai di dalam awan putih sehingga garis tandanya tidak terlihat.

### 1.5 (2026-12-23)
**Yang dibuat.** Misi 1.5 utuh, tema badai, dan `clouds.ts`. Dengan ini Fase 1 lengkap.

**Diuji.** Pilot uji: 99 penerbangan di tiga tingkat. Angka 1.1 sampai 1.4 persis sama. Sentuhan di viewport HP lolos, termasuk Rem saat menuntun dan akhir "LULUS".

**Keputusan kecil.**
- Naskah menulis "gerbang di kanan, Raka di kiri". Gunungnya karena itu selalu di kiri, dan Raka jatuh ke arahnya.
- Lembar misi menyebut sekitar 6 menit. Terbangnya sekitar 3,5 menit; sisanya cutscene pembuka dan penutup.
- Jarak ideal 60-150 m di lembar misi dibulatkan menjadi 55-150 m di batang jarak.
- "Menembus puncak awan" tanpa mesin dijelaskan lewat lorong udara panas dari gunung.
- Bug yang ditemukan dan diperbaiki: mengulang saat menuntun bisa langsung gagal lagi karena letak Raka belum dipindahkan. Sekarang ada pemeriksaannya di pilot uji.
- Dua jet lain di formasi tidak diberi nama, karena Gilang ada di menara.
- Naskah menyebut satu bintang (Raka tanpa goresan). Dua lainnya: Raka pulang, dan tidak pernah kehilangan Raka.

**Belum beres.** Fps di HP sungguhan belum diketahui; 1.5 punya paling banyak gumpalan awan. Fase 2 belum dimulai.

### 1.4 (2026-12-23)
**Penilaian pemilik game:** "overall sudah OK", kecuali cahaya di laut yang kurang terlihat dari kamera belakang. Sudah diperbaiki.

**Penilaian pemilik game untuk 1.3:** "sudah OK".

**Yang dibuat.** Misi 1.4 utuh, tema malam (`setTheme`, `hot` di `glsl.ts`, bagian dari T2), dan `strait.ts` yang dipakai bersama 1.1.

**Diuji.** Pilot uji: 111 penerbangan di tiga tingkat. Angka 1.1 sampai 1.3 persis sama. Sentuhan di viewport HP lolos untuk keempat misi. Mode bebas dan ngarai identik.

**Keputusan kecil.**
- Naskah hanya menyebut satu bintang (tanpa salah arah). Dua lainnya: pulang, dan tanpa mengulang.
- Catatan jumlah kedip berbentuk secarik kertas, karena instrumennya memang mati.
- Karang dan lapisan abu ditambahkan supaya "terbang rendah" punya alasan dan risiko.
- Kalau pemain sudah sampai di mercusuar 2 sebelum Sekar selesai bicara, barisnya diurutkan, tidak dibuang.

**Belum beres.** Terang layar di HP pada siang hari belum dicoba; mungkin perlu setelan terang. Orang bersyal di kotak tuas sangat kecil, sengaja.

### 1.3 (2026-12-23)
**Penilaian pemilik game:** "misi 1.2 sudah cukup ok", dan radio "teks saja". Keduanya dianggap selesai.

**Yang dibuat.** Misi 1.3 utuh, dan kaca spion (`mirror.ts`) yang bisa dipakai misi lain.

**Diuji.** Pilot uji: 186 penerbangan di tiga tingkat, juga pada 60, 30, dan 20 fps. Sentuhan di viewport HP lolos untuk ketiga misi. Mode bebas dan ngarai tetap identik.

**Keputusan kecil.**
- Tiap baris radio hanya diucapkan pada kejadian pertamanya. Baris 1.3-06 (Togar) dan 1.3-07 (Gilang) bisa muncul dua-duanya.
- Setelah dikunci, Raka menembak lebih sering, supaya sisa menit kedua tidak kosong.
- Bug yang ditemukan dan diperbaiki: Raka bisa menembak saat masih di samping pemain, sehingga misil kena tanpa peringatan.

**Belum beres.** Pantulan matahari yang menyentuh laut di menit kedua belum ada; langitnya sama sepanjang misi. Rasa nada peringatan di pengeras suara HP belum dicoba.

### 1.2, tantangan tambahan (2026-12-23)
**Masukan pemilik game:** 1.2 sudah oke, tetapi terlalu cepat selesai dan perlu tantangan lain.

**Yang ditambah.** Lintasan rendah, rakit dan kereta sasaran yang bergerak, kabut pantai, dan jarak antar sasaran yang lebih jauh. Lima sasaran, empat misil, gudang tua, dan semua dialog tetap. Lama misi untuk pilot uji rapi: 84 / 92 / 123 detik di Kadet / Pilot / Ace, sebelumnya 27.

**Usulan untuk sesi orkestrator.** Lembar misi 1.2 di `naskah/fase-1.md` belum menyebut lintasan rendah dan sasaran bergerak. Kalau disetujui, satu baris Mayor Wulan saat lapangan dibuka akan pas; sekarang hanya tulisan di layar.

### 1.2 (2026-12-23)
**Penilaian pemilik game untuk 1.1:** "Kendali pipit sudah pas". Angka kendali Pipit dikunci. Selat cukup terlihat, tetapi pesawat sulit turun ke gerbang rendah karena pengaman ketinggian. Sudah diperbaiki: dengan turun penuh dari 200 m, ketinggian terendah di gerbang 5 dari 157 menjadi 46 m, dan di gerbang 6 dari 110 menjadi 46 m. Gerbang 6 diturunkan 14 m, karena jet yang menyusuri dasar selat bisa lewat di bawahnya. Gerbang lain dan 1.2 ikut diperiksa, dan pemeriksaannya sekarang bagian dari `tools/uji-misi.mjs`. Fps dan tingkat belum dijawab.

**Yang dibuat.** Misi 1.2 utuh, `rig.ts` dan `pipit.ts`, serta pergantian dunia antar misi.

**Diuji.** Pilot uji 1.1 memberi angka yang persis sama sesudah pemindahan. 1.2: 111 penerbangan di tiga tingkat. Sentuhan di viewport HP lolos untuk 1.1 dan 1.2, termasuk sambungan antar misi dan gagal karena misil habis.

**Keputusan kecil.**
- Baris 1.2-05 ("Coba lihat dari atas") diucapkan sebelum pemain ganti kamera, karena isinya ajakan.
- Baris 1.2-08 dilewati kalau gudang sudah meledak lebih dulu.
- Pantai dibuat lurus lewat bentuk tanah baru, di sebelah akademi yang sama dengan 1.1.

**Belum beres.** Topi Mayor Wulan yang terbang, dan misil yang tergantung di sayap belum ada. Rasa kamera atas dengan jempol belum dicoba di HP.

**Usulan untuk sesi orkestrator.** Mayor Wulan bilang "cuma boleh meleset sekali", tetapi dengan 4 misil dan gudang, pemain tidak punya cadangan sama sekali. Itu cocok dengan ceritanya, jadi tidak diubah.

### Fondasi dan 1.1 (2026-12-23)
**Yang dibuat.** Mode cerita dari layar judul sampai layar hasil, dan misi 1.1 utuh. Aturan dan angka di `../GAMEPLAY.md`.

**Diuji.**
- Build lolos. Mode bebas dan ngarai identik dengan build lama pada 7 situasi. Gambar kokpit tidak bisa dibandingkan karena build lama pun tidak tetap; angkanya sama.
- Pilot uji: 75 penerbangan di tiga tingkat, semuanya sampai finis.
- Sentuhan di viewport HP dari judul sampai hasil: 13 pemeriksaan lolos, termasuk jeda, waktu habis, ulang, dan ganti bahasa.
- Screenshot tiap tahap sudah dilihat, juga di layar 640 x 320.

**Keputusan kecil.**
- Pipit tidak bisa jatuh. Ini misi pertama, dan tantangannya waktu serta lawan.
- Burner punya batas panas, supaya ucapan Sekar "jangan lama-lama" benar-benar berarti.
- Dialog radio yang basi lebih dari 13 detik tidak diucapkan, dan radio menunggu selama pemain di dalam selat.
- Lencana radio berupa huruf, karena desain tokoh belum dipilih.
- Mengulang misi tidak mengulang obrolan, supaya cepat.

**Belum beres.**
- Fps di HP sungguhan belum diukur.
- Radio belum bersuara (masih pertanyaan terbuka di `STATUS.md`).
- Langit memakai senja yang sudah ada. "Siang" di naskah menunggu tema cahaya (T2).
- Tulisan SAJAP NUSANTARA di ekor tidak terlihat saat terbang, hanya di cutscene.
- Bunyi mesin Pipit masih sama dengan jet lain, padahal Gilang menyebutnya mesin jahit.

**Usulan untuk sesi orkestrator.**
- Catat G1 di `STATUS.md`, dan T5 serta T6 sebagai bagian darinya.
- Tidak ada baris untuk pemain yang mengalahkan ketiga senior sekaligus. Di Kadet itu mungkin terjadi. Satu baris pendek dari Raka akan pas.

### 2.3 (2026-12-24)
**Yang dibuat.** Misi 2.3 utuh sesuai naskah: labirin siang tanpa dialog, salam sayap di tiga persimpangan, celah miring, laguna, armada, dan lari pulang sampai malam. Aturan dan angka di `../GAMEPLAY.md`.

**Tambahan di luar naskah.** Lampu sorot, sulur damar, dan jembatan batu di jalur; kapal yang mengejar dan menembak waktu pulang; kondisi jet yang pulih kalau terbang bersih. Tanpa itu, batas ketinggian saja terlalu mudah.

**Bintang dua.** Naskah: "tidak pernah ketahuan". Dibuat menjadi meter Terlihat tidak pernah lewat separuh, karena ketahuan penuh berarti gagal.

**Belum beres.** Belum dicoba di HP atau Mac sungguhan. Belum ada bunyi burung dan air di labirin. Kaca spion menggambar tebing juga, jadi perlu dilihat fps-nya di HP.

**Usulan untuk sesi orkestrator.** Adegan laguna 3D bisa diganti panel manga ber-ID `2.3-tengah`, seperti `2.1-tengah`. Titik masuknya sudah ada.

### Cutscene 1.1 bergerak dan radio 1.2-04b (2026-12-24)
**Yang dibuat.** `1.1-buka` (168 detik) dan `1.1-tutup` (70 detik) dipasang dari sesi manga, commit ff98e72. Mayor Wulan mengucapkan 1.2-04b sesudah 1.2-04; keduanya selesai sebelum lapangan dibuka.

**Berat.** Bahannya 34 MB (Prolog 6 MB). Di mesin tanpa kartu grafis: 4 sampai 7 gambar per detik menurut sesi manga, menjadi 18 setelah kanvasnya mengecil sendiri. HP sungguhan belum diukur.

**Diuji.** `satu` di `tools/misi.cjs` memakai bahan asli: paket terpisah, waktu, Lewati, tahan layar, dan pengganti teks.

### 2.4 (2026-12-24)
**Yang dibuat.** Misi 2.4 utuh dalam tiga babak, dan adegan akhir 3D. Semua baris 2.4-05 sampai 2.4-24 ada di radio sesuai pemicunya. Pembuka dan penutup masih teks.

**Penyesuaian terhadap naskah.**
- Feri terakhir yang terbungkus juga berarti gagal, karena babak C membutuhkannya.
- Sekar, Togar, dan Wulan ada di tiga feri yang berbeda. Kalau satu feri terbungkus, penumpangnya sempat pindah, supaya penutupnya tetap benar.
- Bintangnya disembunyikan sampai tamat, seperti 1.5, karena menyebut salam sayap.
- Kalau feri pertama atau kedua terbungkus, baris keberangkatannya (2.4-08 atau 2.4-11) tidak terdengar.

**Yang ditemukan tes.** Terbang lurus menjauh sempat dibelokkan kembali ke Raka di tepi peta, sehingga salamnya tertunda. Petanya ternyata menyambung, jadi batasnya sekarang 8 km.

**Belum beres.** Belum dicoba di HP atau Mac sungguhan.

### 2.3 dimudahkan untuk Kadet, dan tombol Rem (2026-12-24)
**Alasan.** Pemilik game mencoba di HP Android, tingkat Kadet: terlalu sulit menghindari radar sambil menghindari tebing sempit, dan perlu cara mengerem atau miring.

**Hasil.** Pilot uji dengan jeda reaksi seperti jempol: dari 0/8 menjadi 8/8 di Kadet. Yang tidak pernah menjawab cincin tetap tidak lolos.

**Catatan.** Pilot dan Ace masih 0/8 untuk pilot yang bereaksi terlambat. Angkanya sengaja tidak diubah karena tidak diminta, tetapi perlu dinilai pemilik game. Misi lain juga belum diuji dengan pilot seperti ini.

### 2.4 diperjelas (2026-12-24)
**Alasan.** Pemilik game: tidak jelas harus melindungi kapal atau Raka, satu musuh yang lolos bisa membekukan kapal, dan penanda Raka tidak selalu tampil.

**Yang berubah dari catatan 2.4 di atas.**
- Hanya feri pertama yang bisa terbungkus, dan itu berarti mengulang babak A. Aturan "dua kapal terbungkus", "kapal terakhir terbungkus berarti gagal", dan "penumpangnya sempat pindah" tidak diperlukan lagi.
- Raka yang tertangkap di babak B berarti mengulang babak B. Ini tambahan di luar naskah.
- Bintang kedua menjadi "meter kapal dan Raka tidak lewat separuh", karena ketiga feri sekarang selalu selamat kalau misinya tamat.
- Dialog tidak berubah. Semua baris 2.4-05 sampai 2.4-24 terdengar di pemicu yang sama.

### Cutscene bergerak 1.2 dan adegan Gilang (2026-12-24)
**Yang dibuat.** Dipasang dari sesi manga, commit 1e45f4a: `1.2-buka` (47 detik, 4 MB), `1.2-tutup` (125 detik, 15 MB), dan `2.1-tengah` (73 detik, 27 MB). `TUNDA` di `tools/naskah.mjs` sudah dihapus. Bahan diambil paralel, sekitar 30 detik untuk semuanya.

**Diuji.** `tengah` dan `tengahUlang` di `tools/misi.cjs` sekarang memakai bahan asli: balasan Roll, tidak ada Lewati pertama kali, terbang lagi di titik ulang 2, radio tidak mengulang, dan adegan 3D kalau gambarnya gagal. `gilang` dan `gilangUlang` tetap menguji adegan 3D.

**Belum beres.** Belum dicoba di HP sungguhan. Semua bahan cutscene sekarang 91 MB.

### 2.4: macet di babak B, dan memilih babak (2026-12-25)
**Alasan.** Pemilik game: babak pertama 2.4 ok, babak kedua belum bisa dicoba.

**Yang ditemukan.** Jarak tembakan diukur sesudah jet maju tetapi sebelum tembakannya ikut maju. Tembakan yang tidak dijawab bisa berhenti beberapa meter di belakang jet. Selama itu Raka tidak memanggil "Kiri!", sehingga serangan "Kamu dikejar" tidak pernah selesai. Di 180 penerbangan uji, 27 macet, semuanya pada laju tetap 20 gambar per detik. Belum diketahui apakah ini yang dialami pemilik game.

**Diuji.** Tes permanen di `uji.ts` untuk lima misi di tiga laju gambar; gagal di kode lama. `elangHP` di `tools/misi.cjs`: pindah aplikasi, dan kartu grafis yang dilepas lalu kembali di awal babak B. `elangPilih`: memilih babak.

**Akibat.** Kesulitan Kadet praktis tetap. Untuk pemain yang sering terlambat menjawab, 1.3 di Ace menjadi lebih berat (pilot goyah 14 dari 20 menjadi 9 dari 20).

### Adegan menyatu dengan permainan (2026-12-25)
**Cara kerjanya.** `warmManga(id)` mengambil bahan; `warmManga(id, true)` juga menyiapkan kanvas dan mesin gambarnya (`prepareGerak`, satu pada satu waktu). `showGerak` menampilkan panggung dengan peleburan 0,6 detik. Saat selesai atau dilewati, gambar terakhirnya disalin ke `.mg-ghost` dan memudar 0,8 detik di atas permainan yang sudah berjalan. `stay` menahan gambar itu kalau adegan lain menyusul (Prolog ke 1.1).

**Per misi.** `seamless` di `missions.ts` (sekarang hanya 1.2) melewati lembar misi sesudah pembuka. `REMADE` di `story/main.ts` berisi adegan yang dihitung baru karena versinya diganti. `rig.ease = 1` memperlambat permainan sesaat; dipakai 2.1.

**Diuji.** `mulus` di `tools/misi.cjs`, dan rekaman bingkai ketiga peralihan di ukuran HP. Adegan Gilang mulai dalam 0,4 detik di mesin tanpa kartu grafis.

**Belum beres.** Belum dicoba di HP sungguhan: memori dua mesin gambar yang hidup bersama selama sekitar 24 detik sebelum adegan Gilang, dan halusnya peralihan suara.

### Yang masih kurang di sisi game untuk Fase 1 dan 2 (2026-12-25)
Semua sembilan misi bisa dimainkan dari awal sampai tamat. 2.4 dinilai ok oleh pemilik game.

**Menunggu bahan dari sesi manga.**
- Cutscene bergerak: 1.3, 1.4, 1.5 (suaranya sudah ada), dan 2.1 sampai 2.4 pembuka dan penutup (belum ada di daftar). Sampai saat itu dipakai teks.
- Logo resmi (`docs/LOGO.md`).

**Bisa dikerjakan di sesi game.**
1. Sambungan mulus dan lembar misi yang dilewati untuk 1.3 sampai 2.4, bersamaan dengan cutscene-nya. Sekarang hanya 1.2 (`seamless`).
2. Tombol "Tonton penutup" di lembar misi. Penutup sekarang hanya terputar sekali.
3. Tombol Lewati pertama kali untuk adegan laguna 2.3 dan adegan akhir 2.4, supaya sama dengan Gilang.
4. Uji dengan pilot yang bereaksi terlambat seperti jempol untuk 1.1 sampai 1.5, 2.1, dan 2.2. Baru 2.3 dan 2.4 yang diuji begitu, dan di 2.3 hasilnya mengubah kesulitan.
5. Bunyi: burung dan air di 2.3, dan mesin Pipit yang masih sama dengan jet lain.
6. Ukuran unduhan cutscene (93 MB sekarang, sebelum tujuh misi lainnya masuk).
7. Sebelum rilis: `OPEN_ALL` kembali ke false, dan uji urutan buka misi.

**Hanya bisa dinilai di HP.** Kelancaran gambar tiap misi, memori saat adegan Gilang disiapkan, dan halusnya peralihan suara.

### Empat pekerjaan Fase 1 dan 2: jempol lambat, Tonton penutup, Lewati, bunyi (2026-12-25)
**Yang dibuat.** Nomor 1 sampai 4 dari daftar kekurangan di atas. Bunyi baru dibuat dari nada dan desis (`setVoice`, `water`, `bird` di `sound.ts`), tanpa berkas tambahan. `tools/bunyi.mjs` merekam contohnya ke WAV.

**Hasil jempol lambat.** 12 penerbangan tiap kotak: berapa yang tamat, dan rata-rata gagal sebelum tamat. Jempol bereaksi 0,28 detik terlambat; kikuk 0,42 detik dan lebih goyah. 1.2 dan 1.3 diberi lima kali percobaan, yang lain delapan.

| Misi | Kadet jempol | Kadet kikuk | Pilot jempol | Pilot kikuk | Ace jempol | Ace kikuk |
|---|---|---|---|---|---|---|
| 1.1 | 12/12, 0,0 | 12/12, 0,0 | 12/12, 0,0 | 12/12, 0,0 | 12/12, 0,0 | 12/12, 0,0 |
| 1.2 | 12/12, 0,1 | 12/12, 0,3 | 12/12, 0,2 | 6/12, 3,3 | 2/12, 4,6 | 0/12, 5,0 |
| 1.3 | 12/12, 0,1 | 10/12, 1,8 | 12/12, 0,3 | 8/12, 3,3 | 12/12, 0,5 | 8/12, 3,1 |
| 1.4 | 12/12, 0,0 | 12/12, 0,0 | 12/12, 0,0 | 12/12, 0,2 | 12/12, 0,2 | 12/12, 0,8 |
| 1.5 | 12/12, 1,8 | 12/12, 0,3 | 11/12, 2,4 | 12/12, 1,7 | 11/12, 3,5 | 8/12, 4,6 |
| 2.1 | 12/12, 1,0 | 2/12, 7,3 | 12/12, 2,2 | 0/12, 8,0 | 9/12, 4,9 | 0/12, 8,0 |
| 2.2 | 12/12, 1,4 | 12/12, 1,8 | 12/12, 1,9 | 7/12, 6,2 | 11/12, 3,8 | 2/12, 7,5 |

**Batasnya.** Pilotnya tidak belajar dari kegagalan dan selalu menekan Roll di saat yang sama, jadi "kikuk" lebih buruk daripada orang sungguhan. Di 2.1 jaraknya memandang dibuat 160 m, karena dengan 95 m hasilnya bertentangan dengan penilaian pemilik game.

**Usul, belum dipasang.** Hanya 2.1 Kadet: celah gedung 27 menjadi 33 m, jendela roll 0,95 menjadi 1,15 detik, tembakan 2,9 menjadi 3,3 detik, jeda 4,4 menjadi 5,4 detik, kondisi jet 3 menjadi 4. Terukur: kikuk 2/12 menjadi 9/12, jempol tetap 12/12 dengan gagal 1,0 menjadi 0,1. Misi lain di Kadet tidak perlu diubah.

### Pesawat baru dan Hanggar digabungkan (2026-12-25)
**Yang dibuat.** Branch `claude/peaceful-fermi-dek7kz` (f60af86) digabungkan, dan bahan adegan Gilang diambil dari sesi manga 40f2521.

**Diuji.** Semua tes misi yang tersentuh, Hanggar, dan pemutar cutscene lolos. Hasil pilot uji semua misi sama persis dengan sebelumnya, jadi aturan dan kesulitannya tidak berubah. Mode bebas dan ngarai juga sama.

**Catatan untuk pengujian.**
- Pembanding mode bebas dengan `Math.random` terkunci akan beda kalau ada objek Three.js baru, karena Three.js memakai angka acak yang sama untuk menomori objek. Pisahkan penomorannya dulu sebelum menyimpulkan ada yang berubah.
- Langkah salam di tes `batu` gagal kalau mesinnya lambat, karena mengambil gambar di antara dua jentikan. Gambarnya sekarang diambil sesudah salam selesai.
- Tes `manga` butuh bahan tiruan. `ambil-manga.py --uji` tidak lagi membuatnya untuk adegan yang sudah siap, jadi perlu adegan contoh yang tetap tiruan.

### Loreng Alap, kaca bening Pipit, dan ekor amber Bayu (2026-12-25)
**Yang dibuat.** Commit d0ce1c9 dari `claude/peaceful-fermi-dek7kz` digabungkan, tepat commit itu. Ekor amber Bayu berlaku juga di mode bebas dan ngarai. Contoh bangunan pulau ikut di kode, tetapi hanya tampil dengan `?bangunan=1`.

**Diuji.** Tes sentuh kesembilan misi, Hanggar, dan cutscene lolos. Hasil pilot uji semua misi sama persis dengan sebelumnya. Di mode bebas dan ngarai angka terbangnya sama, hanya gambarnya yang beda karena warna ekor.

### Bangunan pulau, cat Walet, dan terbang rendah di mode bebas (2026-12-25)
**Yang dibuat.** Commit 416bb56 dari `claude/peaceful-fermi-dek7kz` digabungkan, tepat commit itu.

**Kesulitan, sebelum dan sesudah.** Pilot uji dan pilot jempol lambat: tidak ada misi yang jadi lebih sulit. Hanya 1.4 yang berbeda: pilot uji kadang menyenggol bangunan, dan terbangnya paling banyak 0,5 detik lebih lama. Jumlah yang tamat dan mengulang sama. Jempol lambat diukur di 1.1 sampai 1.5 dan 2.4.

**Beban gambar.** Segitiga naik 8 sampai 9% (1.1: 253 ribu menjadi 276 ribu) dan panggilan gambar naik sekitar 12. Kelancaran di browser uji hampir sama (mode bebas dan 2.4: 9,3 menjadi 9,0 gambar per detik; 1.1 dan 1.4 tetap). Belum diukur di HP.

**Tes.** Langkah Roll di tes `gilang` kadang gagal di mesin yang sibuk, karena ketukannya datang sesudah kesempatan membalas habis. Ketukannya dimajukan. Kode 2.1 tidak berubah.

### Hanggar satu lembar blueprint (2026-12-25)
**Yang dibuat.** Commit 8040384 dari `claude/peaceful-fermi-dek7kz` digabungkan. Hanya halaman Hanggar yang berubah, kode misi tidak.

**Diuji.** Hanggar (18 pemeriksaan, termasuk pesawat yang terbuka sesudah diterbangkan) dan awal semua misi, 1.1 sampai 2.4. Tata letaknya dilihat di 863x360, 667x330, 1440x860, dan layar tegak. Di layar kecil daftar pesawat di bawah digeser ke samping.

**Belum beres.** Isi spesifikasi dan keunggulan masih teks contoh, belum disetujui sebagai fakta cerita.

### Logo resmi (2026-12-25)
**Yang dibuat.** Logo dari `codex/manga` 90cbfc0 terpasang di semua tempat di `docs/LOGO.md`. PNG yang disetujui dipakai, karena versi vektornya terlihat berbeda.

**Diuji.** `tools/logo.cjs` di 863x360, 640x320, 1440x810, dan 1920x1080. Tes awal, prolog, cutscene, hasil 1.5 dan 2.4, serta Hanggar lolos.

**Belum beres.** Layar kredit belum ada, jadi logonya belum punya tempat di sana.

### Tombol ikon (2026-12-25)
**Yang dibuat.** Commit 8c4c34c dari `claude/peaceful-fermi-dek7kz` digabungkan. Logo resmi tidak berubah. Cutscene 1.3 sampai 1.5 belum dipasang.

**Diuji.** Tombol (11 pemeriksaan: area sentuh, nama yang hilang, cincin misil), semua misi, ngarai, cutscene dengan tombol Lewati, layar jeda, dan `tools/logo.cjs`. Semuanya lolos di browser komputer.

**Belum diuji.** Di HP sungguhan: apakah Rem dan Miring yang lebih kecil tetap enak dipakai di 2.3, dan apakah ikonnya dikenali setelah namanya hilang.

### Prolog sampai 1.5 tanpa putus, tahap 1 (2026-12-25)
Belum diterbitkan. Tahap 2 menunggu 1.3, 1.4, dan 1.5 bertanda `siap` di `claude/dazzling-ritchie-0w5tpo`.

**Kalimat berulang yang ditemukan.** Dibandingkan: 58 baris radio 1.1 sampai 1.5, lembar misi, versi teks cutscene, dan subtitle cutscene di 9f743c0 (termasuk 1.3 sampai 1.5 yang belum `siap`), dalam dua bahasa.

| Kalimat | Berulang dengan | Yang dilakukan |
|---|---|---|
| Radio 1.2-10, Wulan: "Lima sasaran, habis semua. Tapi nilaimu tetap amber." | 1.2-tutup: lampu amber di papan nilai, lalu Bayu "sasarannya kena semua... Kenapa masih amber?" | Tidak diucapkan kalau penutup bergeraknya terpasang. Tetap ada di versi teks, yang tidak menceritakan lampunya |
| Seluruh awal adegan, kalau cutscene bergerak gagal di tengah jalan | versi teks adegan yang sama | Versi teksnya melanjutkan sisanya saja |
| Radio 1.4-10, Bayu: "Sekar... kok lautnya menyala?" | Prolog, anak: "Bu... kok lautnya menyala?" | Dibiarkan. Gema yang disengaja: Bayu mengulang kata-katanya sendiri |
| Radio 1.5-08, Wulan: "nilaimu... hijau... tinggal dua gerbang lagi" | 1.5-tutup, Raka: "Kamu tinggal dua gerbang lagi, Karam. Kamu sudah hijau." | Dibiarkan. Yang pertama memberi tahu pemain nilainya, yang kedua Raka menyesalinya |
| Radio 1.5-15, Bayu: "Siap gugur, Mayor. Maaf." | 1.5-tutup, Raka: "Sekarang kamu gugur, dan itu gara-gara aku." | Dibiarkan. Yang pertama keputusan Bayu saat bermain, yang kedua akibatnya |
| Radio 1.5-22, Raka: "yang menyalakan itu aku" | 1.5-tutup, Raka: "ternyata aku yang menerbangkannya" | Dibiarkan. Isinya berbeda: lampu landasan di 1.4, dan pesawat yang dirusak |
| Radio 1.2-06, Bayu: "Misil saya kurang dua" | 1.2-tutup: "Dengan misil yang kurang dua" | Dibiarkan. Dibutuhkan saat bermain, supaya pemain tahu misilnya kurang |
| Radio 1.5-06, Wulan: "ujian terakhir... empat gerbang mengelilingi gunung" | Lembar misi 1.5 | Lembarnya tidak lagi tampil di alur pertama |

Tidak ada percakapan lain yang sama persis. Yang tersisa hanya potongan umum seperti "nggak apa-apa" dan "Siap, Mayor".

**Diuji.** `tools/putaran.cjs` memainkan Prolog sampai penutup 1.5 dalam bahasa Indonesia, Inggris, dan dengan bahasa diganti di tengah. Tidak ada kalimat yang terdengar dua kali, tidak ada teks bahasa lain, dan tidak ada lembar atau layar hasil di tengah jalan. 1.3 sampai 1.5 masih versi teks, jadi di sana layar muat masih muncul di antara misi.

**Untuk tahap 2.** Pasang bahannya, jalankan `node tools/ulang.mjs` dan `node tools/putaran.cjs` dalam dua bahasa, lalu perbarui halamannya. Angka `@3` di `story/main.ts` membuat semua adegan Prolog sampai 1.5 diputar lagi sekali.

### Prolog sampai 1.5 tanpa putus, tahap 2, dan pemain baru (2026-12-25)
**Yang dibuat.** Bahan cutscene dari sesi manga 2d5e323, semuanya bertanda `siap`. Layar judul baru, petunjuk di 1.1, kartu tujuan, dan jalan kembali di setiap layar.

**Jalan kembali.**

| Layar | Tombol di layar | Tombol kembali HP |
|---|---|---|
| Judul | layar paling depan | keluar dari game |
| Terbang bebas | Menu | menu awal |
| Ngarai, terbang dan hasil | Menu, Pilih tantangan | pilihan tantangan |
| Ngarai, pilihan tantangan | Menu awal | menu awal |
| Daftar misi | Menu awal | menu awal |
| Lembar misi, Hanggar | Kembali | daftar misi |
| Cutscene | Daftar misi, Lewati | daftar misi |
| Adegan di tengah misi 2.1 | Lewati | lanjut terbang |
| Terbang di misi | Jeda | jeda |
| Jeda | Lanjut terbang, Daftar misi, Menu awal | lanjut terbang |
| Gagal, hasil | Daftar misi | daftar misi |
| Panel Suara dan bahasa | Tutup | tutup panel |

**Diuji.** Tiga putaran penuh dari layar judul sampai Akhir Fase 1: Indonesia, Inggris, dan bahasa diganti di tengah. Tidak ada kalimat yang terdengar dua kali, tidak ada bahasa tercampur, dan tidak ada layar muat di antara misi. Tombol kembali HP juga dicoba di dalam bingkai terkunci seperti di claude.ai.

**Belum diuji di HP sungguhan.** Kelancaran cutscene baru, tombol dan geser kembali Android di aplikasi Claude, dan apakah orang yang belum pernah main benar-benar paham.

**Berkas cutscene.** Halaman game hanya boleh berisi 512 berkas, jadi `tools/ambil-manga.py` menggabungkan gambar tiap adegan ke `gambar-*.webp` sekitar 8 MB (beberapa WebP berurutan dalam satu berkas). Daftar isinya ada di `paket*.json` (`kotak`). Kalau halaman melarang alamat blob untuk gambar, pemutarnya memakai alamat data. Di halaman game masih ada berkas gambar satuan dari versi lama yang tidak dipakai lagi. Berkas itu tidak ikut diunduh pemain.

**Belum beres.** Bahan cutscene 162 MB, 135 MB di antaranya untuk Prolog sampai 1.5. Diunduh per adegan, jadi tidak sekaligus.

### Cutscene Fase 2 (2026-12-26)
**Yang dibuat.** Pembuka dan penutup 2.1 sampai 2.4 dari sesi manga f1d7e66, disambung seperti Fase 1.

**Ukuran unduhan (MB).**

| Misi | Pembuka | Tengah | Penutup |
|---|---|---|---|
| Prolog | 7,4 | | |
| 1.1 | 25,9 | | 11,6 |
| 1.2 | 4,3 | | 17,0 |
| 1.3 | 5,2 | | 7,8 |
| 1.4 | 6,3 | | 7,8 |
| 1.5 | 12,5 | | 29,2 |
| 2.1 | 10,1 | 27,2 | 4,3 |
| 2.2 | 9,5 | | 7,9 |
| 2.3 | 6,0 | | 6,6 |
| 2.4 | 8,8 | | 9,2 |

Totalnya 225 MB, 62 MB di antaranya delapan cutscene baru. Diunduh per adegan.

**Kalimat berulang.** Tidak ada dialog radio, lembar misi, atau cutscene Fase 2 yang sama. Satu narasi Inggris muncul di dua misi: "Then the smile was gone" di penutup 1.5 dan penutup 2.3. Kalimat Indonesianya berbeda. Itu urusan naskah, jadi tidak diubah di sini.

**Tumpang tindih.** Adegan danau 2.3 (3D) dan penutup 2.3 (pantai, malam) berbeda isinya. Adegan akhir 2.4 (3D, Raka) dan penutup 2.4 (geladak kapal induk) juga berbeda. Keduanya dipertahankan.

**Diuji.** Putaran penuh dari 1.5, lewat Akhir Fase 1, sampai Akhir Fase 2, dalam bahasa Indonesia dan Inggris. Semua tes misi 2.1 sampai 2.4 disesuaikan dengan alur baru.

**Belum diuji.** HP sungguhan, dan kecocokan suara narator dengan gambarnya di dalam game.

**Batas halaman.** Halaman game hanya boleh berisi 256 MiB (268 MB) dan 512 berkas. Game dengan Fase 1 dan 2 memakai 236 MB, jadi cutscene Fase 3 tidak akan muat tanpa memperkecil gambarnya atau memindahkannya. 65 gambar satuan versi lama sudah dibuang dari halaman; sisa sekitar 300 yang tidak terpakai boleh dibuang kapan saja.

### Bahan cutscene: alamat, simpanan di HP, jaringan, dan contoh pemadatan (2026-12-27)
**Yang dibuat.** `src/story/bahan.ts`, `tools/jaringan.cjs`, `tools/padatkan.mjs`, `tools/banding-padat.cjs`. Penjelasan dan tabel ukurannya di `docs/bahan/README.md`. Halaman game sudah diperbarui dengan versi setia (405 berkas, 183,1 MB dari batas 268,4 MB, termasuk 307 salinan gambar lama).

**Diuji.** 18 pemeriksaan jaringan dengan server bahan di alamat lain: tersimpan di HP, server mati, coba lagi, terpotong di tengah, lambat, versi berubah, dan unduhan di latar selama terbang. Prolog sampai Akhir Fase 2 diputar lagi dengan pemuat baru. Semua 20 cutscene versi setia diputar, dan kemajuan pemain lama sama persis sesudah pembaruan. Di bingkai tiruan claude.ai: pembuka 1.1, penutup 1.5, pembuka 2.1, dan penutup 2.4 jalan, simpanan HP diizinkan, dan pemutaran kedua tidak mengunduh gambar.

**Temuan.** Halaman claude.ai memblokir unduhan dari alamat luar. Versi "setia" (selisih warna paling banyak 2 dari 255) mengecilkan gambar dari 200 menjadi 118 MB, jadi Fase 3 bisa muat tanpa alamat luar.

**Belum diuji.** HP sungguhan: simpanan di aplikasi Claude, dan kelancaran terbang saat mengunduh di jaringan seluler.

### Laguna 2.3: pendaratan Walet, desa dari jauh, dan tempat cutscene tengah (2026-12-27)
**Yang dibuat.** Desain `docs/laguna/` (b633396) dipasang di misi 2.3. Urutan detiknya: mendarat 0 sampai 6, desa dari jauh sampai 18, armada naik sampai 25, lepas landas sampai 28. Tahap mendaratnya dipisah ke `src/laguna/sikap.ts`, supaya aturan misi tetap tanpa DOM.

**Cutscene `2.3-tengah` (terpasang, bdec770).** Diputar begitu fase laguna mulai (`film` 0), bukan lagi di detik 11, karena cutscenenya sendiri dibuka dengan pendaratan. Sesudahnya `Sneak.lepas()` melompat ke detik 25,4: lepas landas 3 detik, lalu pelarian. Detik 0 sampai 25 hanya tampil kalau cutscenenya gagal dimuat.

**Dibetulkan sesudahnya.** Bayangan jet melayang 1,5 satuan di atas air dan tampak di depan bantalan. Sekarang menempel di air selama adegan (`jet.rapat`).

**Diuji.** Pilot uji semua tingkat (hasilnya setara dengan sebelumnya), sentuh, Lewati, tamat, dan `laguna` di `tools/misi.cjs`, yang menguji cutscene aslinya, sambungan ke lepas landas, dan keadaan gagal dimuat.

**Belum diuji.** HP sungguhan.

### Bidikan 1.2 dan layar HP (2026-12-27)
**Diminta pemilik game.** Pointer 1.2 kurang terlihat, bidikan lepas karena jet bergerak, dan layar terpotong bilah Chrome.

**Yang dibuat.** `Range.sight()` dan `Range.steer()` di `m12/range.ts`, `buildSight()` di `jet.ts`, `src/layar.ts`, dan `makeThumb()` di `m12/pilot.ts`: pilot yang menggeser, melepas jari, melihat, lalu baru menembak. Penjelasan dan gambarnya di `docs/layar/`.

**Diuji.** Pilot jempol (biasa, lambat, kikuk), 12 kali tiap tingkat, dari lapangan tembak:

| | Sebelum | Sesudah |
|---|---|---|
| Kadet | 0 dari 36 | 36 dari 36 |
| Pilot | 0 dari 36 | 34 dari 36 |
| Ace | 0 dari 36 | 31 dari 36 |

Pilot lama yang menggeser terus-menerus hasilnya setara dengan sebelumnya, kecuali "gegabah" (menembak menembus kabut) yang di Pilot turun dari 9 menjadi 0 dari 12. Layar penuh, keluar, masuk lagi, ditolak, tegak, dan ukuran 800x280 serta 740x235 diuji otomatis. Di tiruan claude.ai layar penuh jalan, pengunci arah ditolak.

**Belum diuji.** HP sungguhan: layar penuh di Chrome Android dan di aplikasi Claude, poni kamera, dan rasa geseran jari.

### Narator bahasa Inggris (2026-12-27)
**Yang dibuat.** `tools/suara-en.py`, pemetaan jam di `manga-gerak.ts`, dan `tools/suara.cjs`. Cara kerja dan cara mengganti satu kalimat ada di `docs/bahan/README.md`. Rekamannya dari d6e64b6.

**Diuji.** Ke-21 cutscene diputar sampai habis dalam kedua bahasa: rekaman terdengar sampai ujung, subtitle di kalimatnya, gambar tidak mundur atau melompat, dan hanya suara satu bahasa yang diunduh. Halaman menjadi 433 berkas dan 220 MB.

**Tempo paling berbeda.** Panel G9 di penutup 1.2 ("The amber one was his.") bergerak 2,5 kali lebih cepat, karena kalimat Inggrisnya 2,3 detik dan aslinya 5,7. Panel N6 di tengah 2.1 dua kali lebih cepat.

**Belum.** Penilaian pemilik game atas rekamannya, dan uji di HP sungguhan.

### Fase 3, misi 3.1 Siap (2026-12-27)
**Yang dibuat.** `src/story/m31/` (`pass` aturan, `view` benda, `pilot`, `main`), `src/story/jalur.ts` (jalur untuk misi ngarai berikutnya), `src/story/skuadron.ts` (jet kawan, sementara), medan bersalju di `terrain.ts`. `tools/naskah.mjs` membaca naskah tiga lapis dan bisa mengambil satu misi saja: `node tools/naskah.mjs 1 2 3.1`. Gambar: `docs/misi/3.1.webp`.

**Tempat cutscene.** `3.1-buka`, `3.1-jet` lalu `3.1-tenda` (menyusul pembuka, `AFTER` di `missions.ts`), dan `3.1-tutup`. Selama belum ada bahannya, pembuka dan tenda tampil sebagai teks, masing-masing di tempatnya (`LANJUTAN` di `cutscene.ts`).

**Diuji.** Pilot uji delapan kebiasaan di tiga tingkat, 8 kali tiap pasang: Kadet selalu sampai; jempol di Pilot 8 dari 8 dan di Ace 7 dari 8. Sentuhan, menunggu tanpa menyentuh layar, tamat, dan layar 800x280 serta 740x235. Di browser uji 67 milidetik per gambar, sedangkan 2.3 83.

**Ukuran cutscene Fase 3.** 21 cutscene yang ada rata-rata 8,5 MB (gambar Setia 6,2, dua suara 2,3). Fase 3 butuh sedikitnya 13, jadi sekitar 110 MB. Sisa halaman 48 MB, atau 77 MB kalau salinan gambar lama dibuang. **Tidak muat** sebagai satu halaman.

**Perlu dipastikan.** Nama fase dalam bahasa Inggris, "Phase Three: Joint Wing", belum ada di dokumen. **Belum diuji:** HP sungguhan.

### Misi 3.2 Bangkai (2026-12-27)
**Yang dibuat.** `src/story/m32/` (`fjord` aturan dan bandul, `view`, `pilot`, `main`). `rig.ts` menerima `swing`, supaya tombol Roll bisa berarti lain di satu misi. Gambar: `docs/misi/3.2.webp`.

**Sementara, menunggu desain disetujui.** Badan Camar (`skin` dan `size` di `m32/main.ts`), Meridian (`meridian()` di `m32/view.ts`), dan jet kawan (`skuadron.ts`).

**Diuji.** Pilot uji tujuh kebiasaan, 8 kali tiap pasang: Kadet selalu sampai, juga yang tidak pernah menekan Ayun. Jempol sampai 8 dari 8 di ketiga tingkat. Yang tidak pernah menghindar gagal di Pilot dan Ace. Sentuhan dan tamat diuji otomatis. 67 milidetik per gambar di browser uji, 2.3 83.

**Belum diuji.** HP sungguhan.

### Walet Fase 3 dan jet Hana (2026-12-27)
**Yang dibuat.** `makeJet` dan `makeRig` menerima rancangan Fase 3 langsung (`skin: WALET_OBAT`), lengkap dengan api, kaca, lencana, dan muatannya. Untuk 3.6 cukup `skin: WALET_SERBU`. Cat rancangan dirakit saat berkas dimuat, jadi `ikutTema()` menggelapkannya di misi petang dan malam.

**Ukuran.** Walet ketinggian di 3.1 berskala 1,35 (rentang 32 m). Sayapnya lebih lebar daripada batas tabrakan, yang tidak diubah supaya kesulitannya tetap.

**Diuji.** 3.1 dan 3.2 67 milidetik per gambar di browser uji, 2.3 83. Hanggar, sentuhan, dan tamat lolos.

**Tes diperbarui.** `siapTamat` menunggu layar hasil 3.1, padahal sejak 3.2 ada, 3.1 langsung menyambung. Pemeriksaan layar pendek pindah ke `bangkaiTamat`.

**Belum diuji.** HP sungguhan.

### Alap Mk II dan close-up (2026-12-27)
**Yang dibuat.** `src/story/m33/topan.ts` (aturan sayap, angin, firasat, dan pilot uji), `m33/uji.ts` (tempat uji), `src/story/dekat.ts` (close-up `3.1-jet` dan `3.3-alap`). Tempat uji ada di `UJI` `missions.ts`, di luar urutan cerita.

**Cara menyambungkan close-up.** Keduanya terdaftar sebagai adegan biasa, jadi cukup diputar dengan `scene('3.1-jet')` sesudah pilot dikenalkan dan `scene('3.3-alap')` di awal 3.3. Rekaman MP4: `node tools/rekam-dekat.cjs <folder>`.

**Diuji.** Enam pilot uji, 6 kali tiap pasang, dengan dan tanpa pelat. Gerbang yang lolos dari 15: jempol di Pilot 13,2 dengan pelat dan 8,8 tanpa pelat; di Ace 11 dan 7,8. Menahan burner terus hanya lolos sekitar 9 di semua tingkat. Kilatan selalu mendahului musuh. 83 milidetik per gambar di browser uji, sama dengan 2.3.

**Yang belum.** HP sungguhan. Misi 3.3 utuh. Jet Zainab, Cole, dan Mateo di misi.

**Usulan untuk sesi cerita.** `STORY.md` bagian 6 menulis pelat ini mati. Sesuaikan: di 3.3 ia menyala toska saat berangin dan berkilat sekali sebelum musuh muncul, lalu dilepas sesudahnya.

### Pesawat Fase 3 di misi (2026-12-27)
**Yang dipasang.** Jet skuadron (`story/skuadron.ts`), truk (`m31/view.ts`, satu bentuk dipakai dua belas kali tanpa garis tepi), Camar dan Meridian (`m32/`). Hanggar: `pesawat/panggung.ts`.

**Meridian di 3.1.** Misi 3.1 berlangsung di celah Himalaya, jadi kapalnya tidak tampil di sana. Bentuk sementaranya memang hanya ada di 3.2, dan di situlah diganti.

**Diuji.** 3.1 dan 3.2 67 milidetik per gambar di browser uji, 2.3 83. Pilot uji 3.2, tujuh kebiasaan di tiga tingkat: angkanya sama persis dengan sebelum Camar dipasang.

**Bangkai.** `BANGKAI_GANTUNG` dipasang di kabel 3.2 sesudahnya. Jari-jari sentuhnya dari 12 menjadi 10 m, mengikuti bentuk barunya; semua pilot uji yang dulu sampai tetap sampai.

**Belum dipasang.** Feri, perahu nelayan, bom.

### Halaman kedua untuk cutscene Fase 3 (2026-12-27)
`tools/halaman.mjs` menggantikan `tools/pasang-padat.mjs` dan membangun kedua halaman; penjelasannya di `docs/bahan/README.md`. Belum ada cutscene Fase 3 yang disetujui, jadi halaman keduanya belum dibuat dan tombolnya belum tampil. Salinan gambar lama di halaman utama dan berkas asli tidak dihapus.

**Tes yang sudah usang.** `misi.cjs manga` menguji pemutar halaman diam (`.mg-page`), padahal semua cutscene sekarang memakai pemutar bergerak. Penggantinya `satu`, `mulus`, `tengah`, dan `narator`.

### Feri, perahu nelayan, bom, dan pembuka 3.2 (2026-12-28)
**Model.** `m33/armada.ts` menaruh kapal di laut: `makeArmada(scene, uniforms, daftar)`, lalu panggil hasilnya tiap bingkai dengan waktu dan letak kamera. Tempat uji 83 milidetik per gambar, sama dengan 2.3.

**Pembuka 3.2.** Disetujui pemilik game 2026-12-28. Sudah dicoba di game dengan `--gerak 3.2-buka`: gambar, suara, dan dua bahasanya cocok. Dipasang ke halaman kedua sesudah sesi manga menandainya `siap`.

**Rekaman Inggris Fase 3** menandai waktunya per halaman (B1, B2), bukan per panel. `tools/suara-en.py` sekarang mencocokkannya lewat kalimat.

**Halaman Fase 3 dibuat (2026-12-28).** Isinya tenda 3.1 dan pembuka 3.2, 26 MB. Keduanya diputar sampai habis dalam dua bahasa. Pembuka 3.1, penutup 3.1, dan penutup 3.2 menyusul sesudah disetujui; sampai saat itu tampil sebagai teks.

### Perbaikan 3.1 dan 3.2 dari percobaan di HP (2026-12-28)
**Longsor dari atas.** Batas terbangnya dulu 300 m, timbunannya 111 m. Sekarang ditutup badai puncak yang terlihat dan dijelaskan di layar. Pilot uji baru `tinggi` terbang setinggi mungkin: dulu lolos, sekarang tersenggol 2 sampai 4 kali di Kadet dan Pilot, dan tidak pernah sampai di Ace.

**Adil.** Pilot `rapi` lolos kedua misi tanpa satu senggolan di ketiga tingkat. Jempol: 3.1 8 dari 8 di Kadet dan Pilot, 5 dari 8 di Ace; 3.2 8 dari 8 di ketiganya.

**Lebar sayap Walet.** Yang terlihat 16 m ke tiap sisi, yang dihitung 9 m (Kadet 5,9). Bentuknya tidak diubah; menunggu usulan sayap melipat dari sesi desain. Sesudah dilipat, samakan `wing` di `walls()`.

**Diuji.** 3.1 dan 3.2 67 milidetik per gambar di browser uji, 2.3 83.

### Sayap Walet merapat (2026-12-28)
Dipasang sesuai keputusan pemilik game: ke belakang, tidak ke atas. `Pass.rapat` mengatur kapan, `Pass.wing` lebar tabrakannya. Pengali `wing` per tingkat tidak dipakai lagi di 3.1.

**Diuji.** Pilot `rapi` lolos tanpa senggolan di ketiga tingkat; `tegak` (tidak pernah miring) selalu tersenggol di celah miring. Jempol 8 dari 8 di Kadet dan Pilot, 6 dari 8 di Ace.

### Close-up jet di pembuka 3.1 (2026-12-28)
**Asap dan putaran (permintaan pemilik game).** Tiap jet 6,8 detik: bagian khasnya dari dekat, lalu kamera mengelilinginya satu putaran. Kuncinya `[derajat, jarak, tinggi]` di `BIDIKAN`. Asap sepanjang 340 m keluar dari `ujung` tiap model (`asap()` di `dekat.ts`). Lewat belakang dan samping selalu dari atas, supaya asapnya tidak menutupi badan. Lembar contoh: `docs/misi/3.1-putaran-jet.webp`, dari `tools/putaran-jet.cjs`.

Urutannya `3.1-buka`, `3.1-jet`, `3.1-tenda`, dari `pembuka()` di `src/story/main.ts`. Gambar terakhir tiap adegan ditahan (`tahan()` di `manga-gerak.ts`) sampai adegan berikutnya menutupinya. Kalau `3.1-buka` versi bergerak dipasang nanti, tidak ada yang perlu diubah.

**Diuji.** `tools/uji-skuadron.cjs` dalam tiga keadaan: halaman utama (teks), halaman Fase 3, dan pembuka bergerak tiruan. `3.3-alap` belum disambungkan.

### Deru mesin close-up skuadron (2026-12-28)
Gambar, asap, putaran, dan durasi close-up sudah disetujui pemilik game dan tidak diubah. Suaranya disintesis di `src/story/mesin.ts`, tanpa berkas.

| Jet | Ciri |
|---|---|
| Zainab | satu mesin tua yang besar: raungan pecah, letupan api, isapan melolong |
| Cole | dua mesin kipas: dengung berat yang berayun, siulan kipas |
| Mateo | dua mesin bertambal: letupan hangat yang tidak rata, dengung serak |
| Hana | dua mesin baru: siulan tinggi yang rapat, desis bersih |

`dengar()` di `dekat.ts` menghitung letak telinga dari jalur kamera. Musik diredupkan selama adegan. Ciri tiap mesin ada di atas 250 Hz, karena speaker HP hampir tidak mengeluarkan nada di bawahnya; kerasnya disamakan di sana, sekitar -17,5 LUFS. Contoh: `docs/misi/deru/`, dari `tools/deru.mjs`. Uji: `tools/uji-deru.cjs`.

### Empat cutscene Fase 3 (2026-12-28)
Dari cabang manga, commit aa4e01a: `3.0-surat`, `3.1-buka`, `3.1-tutup`, `3.2-tutup`. Surat diputar sebelum pembuka 3.1 lewat `BEFORE` di `missions.ts`. Naskah surat tidak punya versi teks, jadi di halaman utama ia dilewati (`adaAdegan()`).

Halaman Fase 3 sekarang 79 MB dari batas 268 MB, tanpa penurunan mutu. **Diuji** dengan `tools/uji-skuadron.cjs` (teks, fase3, ulang, tamat31, tamat32) dan `AW_DIST=dist-fase3-halaman node tools/suara.cjs id|en`, yang memutar tiap cutscene sampai habis.

### Misi 3.3 Topan (2026-12-28)
**Yang dibuat.** `src/story/m33/badai.ts`, `pantai.ts`, `pemandangan.ts`, `main.ts`. Tempat uji (`uji.ts`, `topan.ts`) tetap ada di kartu UJI.

**Pilihan yang tidak ada di naskah.** Kereta yang terbungkus penuh juga berarti gagal, dengan ulang dari kereta. Bintang ketiga: pelabuhan tidak pernah separuh terbungkus. Petir ditambahkan supaya babak pertama menantang di semua ketinggian.

**Cutscene.** `3.3-buka` dan `3.3-tutup` masih teks. Close-up `3.3-alap` ada di `AFTER` (`missions.ts`) dan tetap 3D: 3,4 detik di geladak, lalu 7,2 detik satu putaran di udara. Lembar contoh `docs/misi/3.3-putaran-alap.webp`, deru `docs/misi/deru/alap.mp3`.

**Diuji.** Pilot jempol: Kadet dan Pilot 8 dari 8, Ace sebagian kecil. Pilot `tinggi` tidak pernah tamat. Bagian `badai` dan `badaiTamat` di `tools/misi.cjs`. Di browser uji pelabuhannya sedikit lebih berat daripada 2.4.

### Misi 3.4 Ladang Damar (2026-12-28)
**Yang dibuat.** `src/story/m34/kano.ts`, `ladang.ts`, `pemandangan.ts`, `main.ts`; peta hasil di `src/story/main.ts`; `pilihan` di `save.ts`.

**Pilihan yang tidak ada di naskah.** Pembagian sektor 1, 2, 3, 5 (naskah hanya menyebut utara untuk Zainab dan nomor empat untuk Hana). Pasar dan pohon mangga digambar di sektor empat, sesuai catatan kesinambungan 6.2, dan tidak pernah disebut.

**Cutscene.** `3.4-buka` dan `3.4-tutup` masih teks.

**Diuji.** Bagian `ladang`, `ladangTamat`, `ladangUtuh` di `tools/misi.cjs`; pilot di tiga tingkat, termasuk yang sengaja membiarkan ladangnya.

### Misi 3.5 Hujan di Sungai Nil (2026-12-28)
**Yang dibuat.** `src/story/m35/nil.ts`, `delta.ts`, `pemandangan.ts`, `main.ts`. Bendungan, stasiun pompa, kebun, perahu layar, dan piramida digambar baru; bangunan lama tidak ada yang cocok.

**Pilihan yang tidak ada di naskah.** Sifat tiap kawan, kapal kecil yang bisa dipancing, kapal besar yang dibom, dan pesawat yang oleng saat kena.

**Cutscene.** `3.5-buka` dan `3.5-tutup` masih teks.

**Diuji.** Bagian `nil`, `nilTanya`, `nilTamat` di `tools/misi.cjs`. Pilot yang diam saja, dan yang hanya memberi perintah tanpa terbang, selalu kalah.

### Cutscene 3.3 dan 3.4, dan perapian (2026-12-29)
Dari cabang manga, commit 86d70fb. Pemutar baru membaca `self.bahasaCutscene` untuk lapisan yang hanya untuk satu bahasa; diisi `manga-gerak.ts`. Diuji: `tools/uji-skuadron.cjs` bagian `tiga` dan `empat`, dan `tools/suara.cjs` dua bahasa.

3.4 tidak langsung disambung ke 3.5, supaya peta hasilnya selalu terlihat (`won()` di `main.ts`).

### Misi 3.6 (2026-12-29)
Folder `src/story/m36/`: `ngarai.ts` (dunia dan jalur), `lumbung.ts` (aturan dan pilot uji), `pemandangan.ts` (benda), `main.ts` (kamera, HUD, bunyi). Batasan T1 dan T8 dipakai: celah wajib miring 17 / 15 / 13,5 m, pengejar menahan tembakan selama batu runtuh, jarak antar bahaya minimal 350 m.

Pilihan yang diambil, untuk ditinjau:
- "Tanpa bantuan" di bintang kedua: di Kadet jet miring sendiri kalau tombol Miring lupa ditahan, dan bintangnya hilang. Menyenggol dinding celah juga menghilangkannya.
- "Jatuh tiga kali": jatuh ke-1 dan ke-2 langsung lanjut dari titik ulang, jatuh ke-3 menampilkan layar gagal.
- Lumbung digambar 1,45 kali rancangannya (`SKALA`), supaya perutnya menutupi langit saat naik.
- Cahaya yang datang bersamaan (3, lalu 12) dijawab satu roll. Cincin tambahannya hanya garis.

Hasil pilot uji: Kadet dan Pilot tamat 8/8 dengan pilot jempol, Ace 8/8 dengan rata-rata 0,6 gagal. Terbang tinggi atau tidak menyentuh layar tidak pernah tamat.

Medan berlapis: `setLapis()` di `terrain.ts`, dipakai lewat `lapis` di `makeRig`.

### Cutscene 3.5 dan 3.6 (2026-12-29)
Dari cabang manga, commit 3b51dd9, dengan `pemutar.js` baru (`gelapSemua`).

Teks bawahnya di daftar sesi manga tidak berlanjut ke panel berikutnya, dan satu kalimat pembuka 3.5 ("Di kiri dan kanannya duduk dua delegasi...") tidak ada sama sekali. `ambil-manga.py` sekarang melengkapinya dari `vo/waktu-baris.json`, khusus Fase 3; yang sudah tertulis tidak diubah. Periksa dengan `python3 tools/cek-subtitle.py`. Usul: sesi manga membetulkan daftarnya juga.

Uji baru di `tools/uji-skuadron.cjs`: `utuh` (pemain baru dari 3.0 sampai akhir 3.6), `lima`, `enam`, dan `menu`.

### Jeda di akhir 3.4 (2026-12-29)
Pemilik game merasa jeda sesudah Zainab mengebom desanya terlalu lama. Penyebabnya waktu tunggu tetap, bukan pemuatan: hening 10 detik (sesuai naskah), radio, lalu 4,5 dan 2,2 detik. Sekarang hening 3 detik (`HENING` di `m34/ladang.ts`), dan cutscene menyusul begitu radio selesai. Penutupnya disiapkan sejak "Tidur yang nyenyak".

Usul untuk sesi orkestrator: ubah "Radio mati selama sepuluh detik" di naskah 3.4 menjadi tiga detik.

### 3.5 diperjelas (2026-12-29)
Pemilik game bingung dengan ikon, kata hulu dan hilir, dan sifat kawan. Aturan latihannya di `delta.ts` (bagian "latihan"), papannya di `main.ts`, gambar kecilnya di `gambar.ts`. Penanda selesai disimpan sebagai adegan `3.5-latihan`, jadi latihan tidak diulang.

Lembar misi: `latihan: true` di `missions.ts` menampilkan "Cara main" (kunci `m3.5.cara0` sampai `cara2`) dan tombol Latihan. Misi lain bisa memakainya juga.

Tingkat kesulitan tidak berubah; hasil pilot uji sama dengan sebelumnya. Tangkapan layar tiap langkah: `docs/misi/3.5-latihan.webp`. Uji: `tools/misi.cjs` bagian `nilLatihan` dan `nilLewati`.

### Babak akhir 3.6 dirombak (2026-12-29)
**Penanda yang tidak sinkron:** letak menyamping penanda memakai tanda terbalik terhadap bentuk Lumbung, jadi menembak titik kiri mematahkan penopang kanan. Sekarang gambar, sasaran misil, dan penanda memakai satu pose (`Serbu.pose()` dan `titik()` di `lumbung.ts`). `uji.ts` memeriksanya di semua keadaan.

**Jatuhnya:** `src/story/m36/jatuh.ts`. Gerak, debu, ledakan, menara batu, pecahan, dan parit. Paritnya mengubah peta tinggi tanah selagi diputar (`ubahTanah()` di `world.ts`) dan dipulihkan saat misi diulang. Batas naskah dipakai: ledakan hanya di tepi badan dan penopang, perutnya tidak terbakar, tidak ada rumah atau jalan, dan lentera naik sesudah kapalnya berhenti.

Tangkapan layar: `docs/misi/3.6-penopang.webp` dan `docs/misi/3.6-jatuh.webp`.

### Panel cutscene Fase 3 diperbaiki (2026-12-29)
Dari cabang manga, commit d32596e: 3.0, pembuka 3.1, pembuka 3.2, dan penutup 3.5. Cutscene lain, rekaman suara, dan pemutarnya tidak berubah. Bahan 4.1 tidak diambil.

### Misi 4.1 Mesin yang Berbisik (2026-12-29)
Desain Alap Damar versi A, gerbang uji, lava, uap, dan hanggar es diambil dari cabang desain (aa8730b); hanya berkas yang dipakai 4.1. Api bawaan `makeJet` dimatikan karena lidah apinya bagian dari model.

Pilot uji: Kadet dan Pilot tamat 8 dari 8 untuk semua kebiasaan wajar; Ace tamat 8 dari 8 untuk pemain rapi dan biasa, 4 dari 8 untuk pemain yang terlambat bereaksi. Melawan tarikan, tidak memakai burner, terbang tinggi, dan tidak menyentuh apa pun tidak pernah tamat. Lama uji sekitar 1 menit 45 detik, latihan 12 detik ke atas.

Uji: `tools/misi.cjs` bagian `damar`, `damarGagal`, `damarTamat`. Tangkapan layar: `docs/misi/4.1.webp`.

Belum beres: cutscene pembuka dan penutup masih teks, menunggu sesi manga dan persetujuan. Halaman Fase 3 juga memuat Fase 4 (`diSini()` di `missions.ts`) selama ukurannya cukup. Belum diuji di HP sungguhan.

Usul untuk sesi orkestrator: naskah menulis "siang", tetapi langitnya tetap amber sesuai aturan sampai 5.4; radio 4.1-09 dibunyikan di gerbang pertama babak uap.

### Misi 4.2 Tamu Tak Diundang (2026-12-29)
Pilot uji: semua kebiasaan wajar tamat di ketiga tingkat, sekitar 3,5 menit. Diam, tidak menembak, dan terbang setinggi mungkin tidak pernah tamat. Uji: `tepui`, `tepuiGagal`, `tepuiTamat`. Tangkapan layar: `docs/misi/4.2.webp`.

Keputusan sendiri: kawan yang terbungkus di penyergapan lepas lagi sesudah musuh menyingkir, karena di penutup keempatnya hidup. Kena Cermin tidak pernah menggagalkan misi, sesuai "ia punya sepuluh kesempatan dan tidak mengambil satu pun".

Untuk sesi Fase 5 dan 6: angka gerak rancangan ada di `grup.userData.gerak` sesudah `rakit()`, bukan di uniform yang dikirim.

### Misi 4.3 Cermin (2026-12-29)
Pilot uji di ketiga tingkat: yang memancing selalu mengenai sayapnya, yang menembak biasa tidak pernah, dan yang diam tetap sampai ke penutup. Lama 1,5 sampai 2,5 menit. Uji: `cermin` dan `cerminTamat`. Tangkapan layar: `docs/misi/4.3.webp`.

Keputusan sendiri: kain merah di leher pilotnya digambar di game sebagai benda terpisah, hanya selama kokpit berhadapan; model Cermin tidak diubah. Tidak ada tulisan yang menyebutnya.

### Misi 4.4 Konferensi (2026-12-29)
Pilot uji: semua kebiasaan wajar tamat di Kadet dan Pilot, dan 3 sampai 8 dari 8 di Ace. Diam, terbang tinggi, dan menghalangi tanpa Roll tidak pernah tamat. Sekitar 2 menit. Uji: `konferensi`, `konferensiGagal`, `konferensiTamat`. Tangkapan layar: `docs/misi/4.4.webp`.

Keputusan sendiri: Camar tetap tanpa senjata, jadi cara mengawalnya dengan badan pesawat. Baris 4.4-05 punya teks Turki di `ASLI` (`radio.ts`); baris lain yang perlu bahasa asli bisa ditambahkan di sana.

### Misi 4.5 Tanpa Cincin (2026-12-29)
Pilot uji: semua kebiasaan wajar tamat 8 dari 8 (yang paling kikuk 5 dari 8 di Ace), sekitar 2 menit. Diam, terbang tinggi, tidak pernah Roll, dan hanya lari lurus tidak pernah tamat. Uji: `lari`, `lariGagal`, `lariTamat`. Tangkapan layar: `docs/misi/4.5.webp`.

Keputusan sendiri: naskah menyebut "gagal kalau seorang pengejar menabrak". Di game tidak ada pengejar yang bisa menabrak; akibatnya menjadi sayap Mateo tergores dan bintang kedua hilang, hanya kalau pemain masuk celah dengan burner.

### Misi 4.6 Fajar, dan Fase 4 lengkap (2026-12-29)
Pilot uji: semua kebiasaan wajar tamat 6 dari 6 di ketiga tingkat, sekitar 3 menit. Terbang tanpa burner cukup di Kadet, tidak cukup di Pilot dan Ace. Diam dan terbang setinggi mungkin tidak pernah tamat. Uji: `fajar`, `fajarGagal`, `fajarTamat`. Tangkapan layar: `docs/misi/4.6.webp`.

Keputusan sendiri: terbang pulang ke kota tidak dimainkan, supaya empat perjalanan tidak terasa mengulang; waktunya tetap dihitung. Perjalanan keempat sekaligus babak C, karena di naskah Rajawali keluar dari lembah dengan beban penuh.

Yang belum untuk Fase 4: semua cutscene masih teks, suara dan kelancaran belum dicoba di HP sungguhan, dan 4.4 sampai 4.6 belum diulas penguji.

### Ulasan 4.4 sampai 4.6 ditangani (2026-12-29)
Dua temuan wajib dan semua yang "Sebaiknya" dibetulkan. `uji.ts` sekarang memeriksa jarak tiap pengejar 4.5 ke batu: paling dekat 14 m di semua percobaan, termasuk ujung sayapnya.

Yang tidak diubah: di Kadet, melepas kendali di antara balon 4.4 hanya menyenggol satu balon (bintangnya tetap hilang), dan sayap Mateo di 4.5 memang hanya tergores kalau burner dipakai. Di Kadet, 4.5 babak Zainab masih bisa dilalui hanya dengan Roll, dan 4.6 bisa keluar tanpa burner, karena bantuan jalurnya sengaja lebih kuat.

### Cutscene 4.1 (2026-12-29)
Dari cabang manga, commit 2070e3b, sesudah ditandai `siap`. Halaman Fase 3 sekarang juga memuat cutscene Fase 4 yang ada di `disetujui` (`docs/bahan/halaman.json`); `ambil-manga.py --hanya` menerima beberapa awalan (`3.,4.`). Ukuran: 98 berkas, 186,8 dari 268 MB. Uji baru: `tools/uji-skuadron.cjs <dir> damar`.

### 3.4: kapal yang menunggu (2026-12-30)
Diminta pemilik game supaya cocok dengan narator penutup 3.4 yang baru. Lima kapal diam memakai bentuk kapal penyerang misi ini, sepertiga lebih besar supaya terbaca di HP. `ladang.ts` (aturan serangan) tidak disentuh. Pembanding: `docs/misi/3.4-musuh-sebelum.webp` dan `docs/misi/3.4-musuh-sesudah.webp`. Cutscene penutup 3.4 dengan suara baru belum dipasang.

### Sepuluh cutscene dan halaman Fase 4 (2026-12-30)
Dari cabang manga, commit 05d7aee. Terpasang: 3.4 penutup (baru), 4.2 sampai 4.5 lengkap, 4.6 pembuka. 4.6 penutup menunggu perbaikan sesi manga, jadi masih teks.

**Ukuran.** Semuanya di satu halaman sekitar 319 MB, melewati batas 268 MB. Tanpa menurunkan mutu, Fase 4 pindah ke halamannya sendiri: Fase 3 166,8 MB, Fase 4 151,8 MB.

**Suara Inggris.** Rekaman 4.2 penutup memakai kode halaman B1 sampai B4, yang juga nama panel di adegan itu. `suara-en.py` sekarang membedakannya. Kata yang harus pas dengan gambar bisa dikunci di tabel `KATA`.

**Uji.** `tools/suara.cjs` untuk kesepuluh adegan dalam dua bahasa, `tools/cek-subtitle.py`, `tools/uji-skuadron.cjs` (`utuh4`, `empat`, `enam`), dan `tools/uji-pindah.cjs`.

### Penutup 4.6 (2026-12-30)
Dari cabang manga, commit 385b7685. Halaman Fase 4: 85 berkas, 171,5 dari 268 MB. Cutscene Fase 5 di cabang yang sama belum disetujui, jadi tidak ikut.

### Sepatu di penutup 4.5 (2026-12-30)
Dari cabang manga, commit 45c05001. Hanya gambarnya yang berubah; panel, waktu, dan suaranya sama. Lembar gambar yang sama juga dipakai pembuka 4.5 sebagai latar, jadi dua berkasnya ikut baru; delapan titik di panel yang memakainya dibandingkan dan sama persis.


### Daftar misi terpotong di layar pendek (2027-01-01)
Dua penyebab: `justify-content: center` memotong isi yang lebih tinggi dari layar, dan semua tombol memakai `touch-action: none` sehingga kartu tidak bisa dipakai menggulir. Uji: `node tools/uji-layar.cjs <folder>` (empat ukuran, dua bahasa).

### Hidung searah gerak (2027-01-01)
Temuan pemilik game di 1.1. Penyebabnya: posisi jet digerakkan lewat garis, formasi, atau lingkaran patroli, sedangkan arah hidungnya dipasang dari garis itu, bukan dari gerak sebenarnya. `src/story/searah.ts` membetulkannya di tahap gambar, jadi aturan misi tidak tersentuh.

`node tools/uji-hidung.cjs <folder>` mengukur sudut antara hidung dan arah gerak. Bagian waktu dengan selisih di atas 12 derajat, sebelum dan sesudah:

| Misi | Sebelum | Sesudah |
|---|---|---|
| 1.1 Raka, Togar, Gilang | 48 sampai 56% | 0 sampai 1% |
| 1.5 Raka dan dua kawan | 23% | 0% |
| 3.3 empat kawan | 57 sampai 61% | 0 sampai 5% |
| 4.2 enam pilot muda | 26 sampai 32% | 0 sampai 2% |
| 4.3 Cermin | 21% | 5% |
| 5.2 tiga kawan | 98 sampai 100% (terbang mundur) | 0% |

Belum diubah: kapal Kolektor di 5.3 yang memang bergeser menyamping sambil menghadap pemain. Pembanding gambar: `docs/misi/1.1-hidung-sebelum.webp` dan `-sesudah.webp`.

### Layar pembuka di situs (2027-01-01)
Dari `b96de0d` di branch `claude/project-thread-mguq4o`, tanpa folder Android. Disetujui pemilik game. Diuji: sambungan ke layar judul di sembilan ukuran layar (`tools/pembuka-sambung.cjs`), dilewati dengan sentuhan, terbang bebas, ngarai, daftar misi, kembali ke judul, langit biru sesudah 5.4, dan 1.1 sampai 1.5.

### Semua cutscene bergerak sampai kedua akhir (2027-01-02)
Diminta pemilik game ("Tambahan cutscene juga pasang"). Dari cabang manga, commit `171a10e`; naskah dari `d8d3758`. 72 cutscene, mutu tidak diturunkan. `pemutar.js` tidak berubah.

**Yang menunggu pemain** (`src/story/henti.ts`, angka di `docs/GAMEPLAY.md`). Gambar dan suara berhenti bersama, di dua bahasa. Letaknya dicari dari kalimat naratornya; kalau kalimatnya diganti di naskah, `henti.ts` dan `hitungan.ts` harus ikut diganti.

**Yang digambar game** (`src/story/hitungan.ts`): hitungan di 6.0 dan jawaban "siap" di 6.3, karena naskah memintanya dan gambarnya tidak memuatnya. Hening amber di akhir "Siap" diperpanjang dari sekitar satu detik menjadi delapan dengan memperlambat panelnya.

**Bug yang ditemukan.** Suara yang sedang dipelankan bisa berhenti lagi sesudah dilanjutkan, sehingga adegan macet di HP yang sibuk. Dibetulkan di `manga-jam.ts`; terulang dan terbukti beres dengan `BERAT=1 node tools/uji-henti.cjs <folder>`.

**Waktu subtitle 1.3 penutup** disusun ulang dari rekamannya, karena daftar cutscene memakai perkiraan yang sampai tiga detik terlalu awal.

**Uji.** Prolog sampai akhir "Siap" (30 misi), 6.1 sampai akhir "Penjaga", suara dan teks bawah adegan yang baru atau berubah dalam dua bahasa, dan simulasi aturan misi.

**Belum.** Kata "siap" dalam bahasa lain belum diperiksa penutur asli. Belum dimainkan di HP.

**Usulan.** Dua puluh adegan masih bertanda `siap: false` di daftar sesi manga, padahal sudah disetujui; kalau ditandai, `--gerak` tidak diperlukan lagi.
