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
| Kamera | tombol Kamera | spasi |

Misil: di kamera belakang mengunci musuh di dekat pointer, atau lurus kalau tidak ada (udara); di kamera atas jatuh tepat di titik pointer (darat).
Di kamera atas pointer bekerja seperti trackpad: geser untuk memindahkan, lepas dan pointer tetap di tempat.

`src/`: `world` (peta), `terrain` `sea` `sky` (tampilan), `glsl` (palet, dither, haze), `flight` (model terbang),
`jet` `enemies` `missiles` `fx` `input`, `main` (perakitan). `tools/sheet.sh <dir>` membuat screenshot pembanding.

Status: Tahap 1-3 dan musuh (belum menembak balik) selesai. Berikutnya: 4 kokpit + HUD, 5 audio + polish, 6 APK (Capacitor).
