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

Mode ngarai: tombol di layar judul atau `?mode=ngarai`. Tambahan kontrol: Rem (tombol, klik kanan, atau S). Aturan dan angka di `docs/GAMEPLAY.md`.

`src/`: `world` (peta), `terrain` `sea` `sky` (tampilan), `glsl` (palet, dither, haze), `flight` (model terbang),
`cockpit` (HUD + panel) `jet` `enemies` `threats` (serangan musuh) `missiles` `fx` `sound` `input`, `main` (perakitan). `stage` (renderer + panel suara, dipakai semua mode),
`canyon/` (mode ngarai: `tune` semua angka, `route` jalur dan ukiran medan, `flight`, `gates`, `pilot` uji, `main`). `tools/ngarai.cjs <dir>` menguji sentuhan di mode ngarai, `tools/halaman-ngarai.cjs <dir>` membuat halaman web yang langsung membuka mode ngarai, `tools/sheet.sh <dir>` membuat screenshot pembanding,
`tools/audio.mjs <file.wav>` merender suara untuk diukur.

Mode cerita sedang dirancang: lihat `docs/STATUS.md` dan `CLAUDE.md`.

Status: Tahap 1-5 (dengan rekaman efek dan musik) dan dogfight dua arah selesai. Berikutnya: 6 APK (Capacitor).
