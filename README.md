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
| Musik nyala/mati, hangar | tombol Menu | M (musik) |

Hangar: layar judul selalu menuju halaman ini, dan pesawat ditetapkan di sini sebelum terbang (Amber, Camar, Pari, Walet; beda bentuk, sama performa).
Tiap aset punya model 3D yang bisa diputar dan blueprint tiga tampak berukuran, dihitung dari geometri yang sama dengan di game.
Jumlah penerbangan tiap pesawat disimpan di perangkat. Saat terbang, hangar dibuka lewat tombol Menu; ganti pesawat = penerbangan baru.

Misil: di kamera belakang mengunci musuh di dekat pointer, atau lurus kalau tidak ada (udara); di kamera atas jatuh tepat di titik pointer (darat).
Di kamera atas pointer bekerja seperti trackpad: geser untuk memindahkan, lepas dan pointer tetap di tempat.

Menghindar: barrel roll hanya berhasil kalau dimulai saat cincin yang mengecil masuk pita hijau (`WINDOW` di `threats.ts`).
Terlalu cepat atau terlambat tetap kena. Flare selalu berhasil, tetapi hanya 2 dan terisi lambat.

`src/`: `planes` (blueprint pesawat: tambah entri di `PLANES`), `props` (blueprint bangunan), `places` (letak bangunan), `shape` (pembentuk geometri), `hangar`, `world` (peta), `terrain` `sea` `sky` (tampilan), `glsl` (palet, dither, haze), `flight` (model terbang),
`cockpit` (HUD + panel) `jet` `enemies` `threats` (serangan musuh) `missiles` `fx` `sound` `input`, `main` (perakitan). `tools/sheet.sh <dir>` membuat screenshot pembanding,
`tools/live.cjs <dir> hangar` menguji alur hangar, `?hangar=<id>` membuka satu aset, `?plane=<id>` memilih pesawat saat `sim`,
`tools/audio.mjs <file.wav>` merender suara untuk diukur.

Status: Tahap 1-5 (dengan rekaman efek dan musik) dan dogfight dua arah selesai. Berikutnya: 6 APK (Capacitor).
