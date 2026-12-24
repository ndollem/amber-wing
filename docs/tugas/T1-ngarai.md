# T1: prototipe terbang di ngarai

**Model:** Opus. **Branch:** `claude/t1-ngarai`, dari `claude/keen-rubin-wjomnj`.

## Tujuan
Menjawab satu pertanyaan: apakah menerbangkan jet di celah sempit terasa seru dan adil dengan satu jempol di HP? Hasilnya menentukan rancangan misi 2.3, 3.1, 3.6, dan 5.1. Ini prototipe rasa: tanpa cerita, dialog, atau aset baru.

## Masalah di kode sekarang
- `terrainSlope()` di `src/flight.ts` melihat 1100 m ke depan dan memaksa jet menanjak, sehingga jet keluar sendiri dari ngarai.
- `Flight.step()` menahan jet minimal 40 m di atas tanah, jadi tidak ada tabrakan.
- Radius belok sekitar 180 m pada kecepatan jelajah (130 / 0,72).
- Peta tinggi di `src/world.ts` berukuran sel 12 m, tetap, dan dihitung saat start.

## Yang dibuat
Mode yang dibuka dengan `?mode=ngarai`. Tanpa parameter itu, sandbox harus berperilaku persis seperti sekarang.

1. **Medan**: satu ngarai berkelok, tertutup jadi satu putaran, dengan bagian lebar (pemanasan), sempit, tikungan S, dan satu celah sangat sempit. Dinding cukup tinggi supaya terbang di atasnya bukan jalan pintas. Style visual tetap.
2. **Terbang**: belok lebih tajam, tombol rem untuk menikung, afterburner untuk lurus, dan bisa turun naik di dalam celah.
3. **Bantuan dinding**: dorongan halus menjauhi dinding sebagai pengganti menanjak otomatis. Tiga tingkat (kuat, sedang, mati) yang bisa diganti di layar.
4. **Benturan**: senggolan samping menggores, memantulkan jet, mengurangi HP, dengan percikan, getar, dan guncangan. Tabrakan frontal berarti jatuh, lalu mulai lagi dari checkpoint terdekat dalam waktu kurang dari 2 detik.
5. **Kamera**: lebih dekat, melihat ke arah tikungan, dan tidak pernah menembus dinding.
6. **Ukuran keberhasilan**: gerbang sebagai penunjuk jalan, waktu putaran, jumlah senggolan.

Roll sebaiknya berguna juga di sini, misalnya untuk melewati celah tersempit dengan miring. Coba, dan buang kalau tidak enak.

Musuh dan misil dimatikan di mode ini. Semua angka yang memengaruhi rasa dikumpulkan di satu tempat dengan komentar.

## Pengujian
- `npm run build` lolos, dan sandbox tidak berubah (bandingkan `tools/sheet.sh` sebelum dan sesudah).
- Pilot uji otomatis bisa menyelesaikan satu putaran dengan bantuan kuat, dan tanpa kendali jet memang menabrak.
- Screenshot bagian lebar, sempit, dan saat menyenggol, benar-benar dilihat.

## Penyerahan
Selain syarat "selesai" di `CLAUDE.md`:
- Tulis `docs/GAMEPLAY.md` bagian "Mode ngarai": aturan dan angka akhir.
- Kirim `dist/index.html` ke pemilik game di sesi itu, dengan cara membukanya langsung di mode ngarai (`?mode=ngarai` tidak bisa ditambahkan ke berkas lokal di semua HP, jadi sediakan juga tombol di layar judul).
- Beri 3 pertanyaan singkat yang perlu ia jawab setelah mencoba.

## Hasil
Selesai di sisi teknis pada 2026-12-22. Yang belum: penilaian rasa oleh pemilik game di HP.

**Yang dibuat.** Semua poin 1-6, dengan tombol "Coba mode ngarai" di layar judul (jalan dari berkas lokal) dan `?mode=ngarai`. Kode di `src/canyon/`, angka di `src/canyon/tune.ts`, aturan di `docs/GAMEPLAY.md`.

**Diuji.**
- Build lolos. Sandbox: gambar dan angka identik dengan build lama pada 7 situasi (acak dikunci), termasuk kokpit, kamera atas, dogfight, dan terbang 40 detik.
- Pilot rapi menyelesaikan satu putaran bersih di ketiga tingkat bantuan, sekitar 1:45. Tanpa kendali: bantuan kuat menyenggol 6 kali, sedang dan mati jatuh.
- Kamera tidak pernah menembus batu selama 6 putaran uji.
- Sentuhan dua jari di viewport HP, jatuh, putaran selesai, dan kembali ke sandbox.

**Roll dipertahankan.** Tap Roll menahan jet miring. Dengan jempol tenang dan bantuan kuat, celah tersempit lolos bersih 100%, dibanding 32% kalau rata. Memilih tidak roll hanya berharga 1 HP, jadi tidak menghukum pemula.

**Belum beres.**
- Fps di HP sungguhan belum diukur. Jumlah segitiga setara sandbox (270-293 ribu).
- Bantuan kuat bisa membawa jet tanpa kendali satu putaran penuh (dengan 6 senggolan, tanpa jatuh). Cocok untuk pemula, tetapi mungkin terlalu aman; angkanya di `ASSIST`.
- Pohon di tepi sungai tidak bisa ditabrak.
- Medan masih peta tinggi: tidak bisa membuat gua, lengkungan batu, atau dinding menggantung.

**Usulan untuk rancangan misi.**
- 5.1 (gua es): perlu atap terpisah sebagai mesh dengan tabrakan sendiri. Kalau tidak, rancang sebagai retakan terbuka.
- 2.3 dan 3.6: model terbang dan bantuan bisa dipakai langsung. Untuk "jangan terdeteksi", langit-langit terbang (`CLIMB.ceiling`) bisa menjadi batas radar.
- 3.1: lebar aman untuk misi awal 80 m ke atas; di bawah 60 m simpan untuk klimaks. Satu celah roll per misi cukup.
- Jaga satu putaran atau ruas sekitar 100 detik, karena konsentrasi di bagian sempit melelahkan.
- Belum dicoba: musuh dan misil di dalam ngarai. Roll di sini menahan miring, sedangkan di sandbox untuk menghindar; satu tombol dengan dua arti perlu diputuskan sebelum 3.6.

**Pertanyaan untuk pemilik game.**
1. Waktu menyenggol atau jatuh, terasa salah sendiri atau salah game?
2. Bantuan mana yang paling enak: kuat, sedang, atau mati?
3. Celah merah putih dengan tap Roll: seru, atau merepotkan?
