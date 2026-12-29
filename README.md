# Amber Wing

Game jet arcade 3D (Three.js, render resolusi rendah) bergaya pixel art musim gugur. Sandbox, dibuat untuk Android (landscape).

    npm install
    npm run dev      # buka alamat yang tampil di browser HP
    npm run build    # dist/index.html, satu file

| Aksi | HP | Desktop |
|---|---|---|
| Arah | geser jari | mouse |
| Roll / afterburner | tap / tahan tombol Roll | klik / tahan klik |
| Misil | tombol Misil | klik kanan atau F |
| Flare | tombol Flare | G |
| Kamera | tombol Kamera | spasi |
| Musik nyala/mati | tombol Suara | M |

Misil: di kamera belakang mengunci musuh di dekat pointer, atau lurus kalau tidak ada (udara); di kamera atas jatuh tepat di titik pointer (darat).
Di kamera atas pointer bekerja seperti trackpad: geser untuk memindahkan, lepas dan pointer tetap di tempat.

Menghindar: barrel roll hanya berhasil kalau dimulai saat cincin yang mengecil masuk pita hijau (`WINDOW` di `threats.ts`).
Terlalu cepat atau terlambat tetap kena. Flare selalu berhasil, tetapi hanya 2 dan terisi lambat.

Tombol di layar berupa ikon; namanya tampil sampai pernah dipakai. Cincin di tepi Misil dan Flare menunjukkan sisa dan isi ulangnya. Penjelasannya di `docs/tombol/`.

Mode cerita: tombol "Cerita" di layar judul. Fase 1 (misi 1.1 sampai 1.5) bisa dimainkan utuh, begitu juga Fase 2 (misi 2.1 sampai 2.4), Fase 3 (misi 3.1 sampai 3.6), dan Fase 4 (misi 4.1 sampai 4.6). Selama masa uji semua misinya terbuka (`OPEN_ALL` di `missions.ts`). Di komputer: kontrol seperti tabel di atas, ditambah S (tahan) untuk Rem di 1.5, A (tahan) untuk Miring dan S (tahan) untuk Rem di 2.3, dan Esc untuk jeda. Spasi (kamera) hanya berlaku di 1.2. Shift kiri sama dengan klik.

Cutscene manga: jalankan `python3 tools/ambil-manga.py` sebelum `npm run build`. Tanpa itu, cutscene tampil sebagai teks. Rinciannya di `docs/tugas/G1-misi.md`.

Bahan cutscene (alamat, simpanan di HP, jaringan, pemadatan): `docs/bahan/README.md`. Ujinya `node tools/jaringan.cjs <dir>`. Halaman game dibuat dengan `node tools/padatkan.mjs setia` (sekali, tiap kali bahannya berubah), lalu `npm run halaman`.

Narator bahasa Inggris: `tools/suara-en.py`, penjelasan di `docs/bahan/README.md`.

Layar penuh, ajakan memutar HP, dan layar pendek: `docs/layar/README.md`.

Tombol kembali HP: tiap mode mendaftarkan satu langkah mundurnya lewat `onBack` di `src/kembali.ts`. Ujinya `node tools/misi.cjs <dir> kembali baru`.

Alur cerita: `node tools/putaran.cjs <dir> <id|en> [ganti]` memainkan Prolog sampai penutup 1.5 sekali jalan (`FASE=2` = dari 1.5 sampai Akhir Fase 2) dan mencatat semua kalimatnya. `node tools/ulang.mjs [daftar-cutscene.json]` mencari kalimat yang berulang antara radio, lembar misi, dan cutscene.

Logo: `src/logo.ts`, daftar tempatnya di `docs/LOGO.md`.

Mode ngarai: tombol "Tantangan ngarai" di layar judul atau `?mode=ngarai`. Tambahan kontrol: Miring (tombol, spasi, atau A) dan Rem (tombol, klik kanan, atau S). Aturan, tingkat kesulitan, dan angka di `docs/GAMEPLAY.md`.

Bahasa Indonesia dan Inggris, mengikuti setelan HP; diganti di panel Suara.

`src/`: `world` (peta), `terrain` `sea` `sky` (tampilan), `glsl` (palet, dither, haze), `flight` (model terbang),
`cockpit` (HUD + panel) `jet` `enemies` `threats` (serangan musuh) `missiles` `fx` `sound` `input`, `main` (perakitan). `stage` (renderer + panel suara, dipakai semua mode), `difficulty` (tabel tingkat kesulitan seluruh game), `i18n` (semua teks layar),
`story/` (mode cerita: `main` alur layar, `missions` daftar misi, `radio`, `cutscene` titik masuk adegan, `manga` pemutar halaman manga dan `manga-kamera` gerak kameranya, `manga-gerak` pemutar panel bergerak, `manga-jam` waktu dan suara keduanya, `save`, `props` bangunan, `naskah.gen` dialog buatan `tools/naskah.mjs`, `rig` dan `pipit` perlengkapan bersama tiap misi, `mirror` kaca spion, `strait` terbang di selat, `clouds` awan dan hujan, `m11/` sampai `m15/` `m21/`, dan `m22/` misinya, `toon` benda buatan tangan). `ring` cincin misil Penjaga, dipakai mode bebas dan cerita. `node tools/uji-misi.mjs` menerbangkan pilot uji, `tools/misi.cjs <dir>` menguji sentuhan dari judul sampai hasil.
`canyon/` (mode ngarai: `tune` angka rasa, `route` jalur dan ukiran medan, `flight`, `run` aturan satu tantangan, `ground` `slots` `hazards` `chaser` halangan dan bahaya, `gates` `rubble` `hunter` gambarnya, `pilot` dan `uji` pengujian, `main` menu dan perakitan). `people/` (tokoh: `cast` semua angka, `poses`, `body` rangka, `actor` siap pakai; `sheet` dan `scenes` hanya uji). `tools/tokoh.cjs <dir>` membuat lembar tokoh dan gambar adegan, `tools/konsep/buat.cjs <dir>` membuat gambar konsep 2D, `tools/ngarai.cjs <dir>` menguji sentuhan di mode ngarai, `tools/uji-ngarai.cjs` menerbangkan pilot uji di semua tantangan, `tools/sheet.sh <dir>` membuat screenshot pembanding,
`tools/audio.mjs <file.wav>` merender suara untuk diukur.

Hanggar (tombol di daftar misi): model 3D, blueprint, dan jumlah penerbangan tiap pesawat. Bentuk Pipit, Walet, dan pesawat angkut ada di `src/pesawat/`, ketetapan dan lembar acuannya di `docs/pesawat/`. `npm run pesawat` membuat halaman peninjauannya, `?mode=cerita&hanggar=1` langsung membukanya di game, `tools/misi.cjs <dir> hanggar` mengujinya.

Usulan pesawat dan benda besar Fase 3: `npm run fase3`, ketetapan dan lembar acuannya di `docs/pesawat/fase-3.md`. Desain final Fase 4: `npm run fase4`, `docs/pesawat/fase-4.md`.

Halaman game Fase 6 (6.1 sampai 6.5, berisi spoiler): `npm run halaman:fase6` ke `dist-fase6-halaman/`, aturannya di `docs/GAMEPLAY-FASE6.md`. Desain Fase 5 dan 6: `npm run fase5`, `npm run fase6`.

Semua desain Fase 1 sampai 6 dalam satu halaman 3D (https://claude.ai/artifact/WgHLmmvsNzgkMzYvdHgNTP, pribadi pemilik game): `npm run semua` ke `dist-semua/` (butuh Playwright untuk gambar kecilnya). `node tools/semua.cjs --periksa <folder>` memotret semua tampilan.

Desain laguna misi 2.3 (Walet mendarat di air, sosok kaca, desa dari jauh): `npm run laguna`, penjelasan di `docs/laguna/`. Terpasang di misi 2.3.

Logo: `src/logo.ts`, disiapkan `python3 tools/logo.py`, diperiksa `node tools/logo.cjs <dir>`. Tempat dan ukurannya di `docs/LOGO.md`. Ikon aplikasi Android menunggu di `android/ikon/`.

Bangunan pulau dan tabrakannya: `src/bangunan/`, penjelasan di `docs/bangunan/README.md`.

Rencana dan status mode cerita: `docs/STATUS.md` dan `CLAUDE.md`.

Status: Tahap 1-5 (dengan rekaman efek dan musik) dan dogfight dua arah selesai. Berikutnya: 6 APK (Capacitor).
