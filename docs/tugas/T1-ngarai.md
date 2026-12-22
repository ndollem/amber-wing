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
_(diisi sub sesi)_
