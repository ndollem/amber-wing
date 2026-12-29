# Aturan main Fase 6

Halaman gamenya: https://claude.ai/artifact/KVe3KbCm3AEr9tVYiDLSxG (pribadi pemilik game). Halaman desainnya: https://claude.ai/artifact/TTCgaUoKxkm5oG6Z2agu6g

**Catatan, 2026-12-29:** ada dua versi game Fase 6. Yang ini dibuat di `claude/peaceful-fermi-dek7kz`; versi satunya di `claude/busy-galileo-j4eild`, sesi yang sekarang memegang tugas game Fase 6. Jangan digabung dua-duanya: pemilik game memilih. Pengembangan versi ini berhenti di sini.

Berisi spoiler. Kodenya di `src/story/f6/`: tiap misi punya berkas aturan tanpa gambar (`teratai`, `harmattan`, `siaran`, `longhorn`) dan berkas gambar (`m61` sampai `m65`). Hanya ikut di halaman Fase 6 (`npm run halaman:fase6`), supaya ceritanya tidak bocor ke halaman utama.

## Yang berlaku di semua misi
- Tidak ada orang yang dibunuh. Pengejar yang jatuh diselamatkan dengan misil damar. Penghitungnya "Diselamatkan", terbawa dari misi ke misi.
- Misil manusia tidak punya cincin. Lampu dan nadanya memberi tahu kapan Roll.
- Langit biru. Pohon tetap merah sampai akhir "Siap".
- Tombol dan penanda sama dengan misi sebelumnya.

## 6.1 KM Teratai
Jaga kapal selam Sekar dari bom laut selama tiga gelombang pengejar. Jet yang mati mesin jatuh ke laut dan harus dibungkus damar sebelum menyentuh air.

| | Kadet | Pilot | Ace |
|---|---|---|---|
| Kena berapa kali | 5 | 4 | 3 |
| Detik jatuh sampai ke air | 19,5 | 17 | 14,5 |
| Kapal selam tahan berapa bom | 4 | 3 | 2 |
| Detik mengunci yang jatuh | 0,35 | 0,5 | 0,65 |
| Jendela roll (detik) | 0,95 | 0,75 | 0,58 |

Bintang: Sekar naik lagi, semua pengejar selamat, kapal selam tidak pernah kena.

## 6.2 Harmattan
Bertahan dari Zainab tiga putaran (42, 48, dan 30 detik) tanpa menjatuhkannya. Tiang jelaga membuat ia kehilangan jejak. Saat ia datang dari depan, belok tajam.

| | Kadet | Pilot | Ace |
|---|---|---|---|
| Kena berapa kali | 5 | 4 | 3 |
| Detik Zainab mengunci | 4,6 | 3,1 | 2,3 |
| Detik ia buta di jelaga | 3,2 | 2,4 | 1,8 |
| Jendela roll (detik) | 0,95 | 0,72 | 0,55 |

Bintang: Zainab berhenti, tidak menembak sama sekali, kena paling banyak sekali.

## 6.3 Suara Dunia
Jaga menara siaran sampai pesan terkirim 100 persen (142 detik). Dron datang dari empat lembah, diumumkan lebih dulu. Dua jet berawak mati mesin dan bisa diselamatkan.

| | Kadet | Pilot | Ace |
|---|---|---|---|
| Kena berapa kali | 5 | 4 | 3 |
| Menara tahan berapa kali | 6 | 5 | 4 |
| Laju dron (m/detik) | 92 | 108 | 124 |

Bintang: pesan terkirim, menara tidak tergores, kedua jet selamat.

## 6.4 Longhorn
Ikuti Cole ke orbit: tempel di sayapnya, lewati hujan pecahan, dibantu Togar atau Laras sesuai pilihan 5.2, tembus bangkai kapal, lalu lontarkan benih sampai payungnya mekar. Terbang tinggi tidak menghindarkan apa pun, karena jalurnya naik bersama Cole.

| | Kadet | Pilot | Ace |
|---|---|---|---|
| Lebar celah (m) | 54 | 42 | 33 |
| Jarak aman dari Cole (m) | 235 | 185 | 150 |
| Detik tanda sebelum pecahan lewat | 3,6 | 3 | 2,4 |
| Batas "tepat waktu" (detik) | 118 | 104 | 92 |

Bintang: Cole sampai, tepat waktu, benih tertangkap di lontaran pertama.

## 6.5 Siap?
Tanpa musuh, senjata, bintang, dan layar gagal.
1. **Berpamitan.** Sentuh sebuah nama, lalu tombol "Siap?". Urutannya bebas. Sekar muncul terakhir, sesudah semua orang dan Zainab di radio.
2. **Delapan gerbang** dari misi 1.1, dengan Pipit. Kalau jari dilepas, jet pelan-pelan mengarah sendiri ke gerbang. Melewatkan gerbang tidak menggagalkan.
3. **Cincin terakhir**, 15 detik. Tidak menekan apa pun: akhir "Siap" (140 detik termasuk kredit). Roll: akhir "Penjaga".

Sesudah tamat, tombol "Ke cincin terakhir" membuka jawaban satunya. Akhir "Penjaga" membuat Terbang bebas di halaman itu memakai kapal Cermin.

## Uji
- `node tools/uji-f6.mjs`: beberapa pilot uji di tiga tingkat. Tiap misi 6.1 sampai 6.4 bisa ditamatkan di semua tingkat, dan pilot yang diam saja selalu kalah.
- `?misi=6.4&langsung=1&dari=3` mulai dari babak 4. `&sampai=20` maju 20 detik lalu beku. `&film=8` detik ke-8 adegan akhir. `&bantuan=laras` memilih pembantu 6.4. `&akhir=siap` atau `&akhir=penjaga` langsung ke akhir cerita.
- Belum pernah diuji di HP asli.

## Untuk sesi Fase 5
- Simpan pilihan 5.2 dengan `pilih('5.2', { front: 'tembok' })` atau `'terjun'`. Tembok berarti Togar yang bangun, Air Terjun berarti Laras. Kalau kosong, dipakai Togar.
- Sesudah Jantung hancur, pakai tema `biru`.

## Belum dibuat
- Cutscene antar misi masih teks di atas gambar misi. Hanya kedua akhir yang sudah berupa adegan 3D.
- Cincin yang bertuliskan artinya di New Game+ (naskah akhir "Penjaga").
- Usulan cerita: 6.2 belum punya baris untuk sektor yang dibiarkan utuh di pilihan 3.4.
