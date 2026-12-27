# Layar HP: penuh, mendatar, dan pendek

Kodenya di `src/layar.ts`, gayanya di akhir `index.html` dan `src/story/story.css`.

- **Layar penuh.** Sentuhan pertama di HP memintanya, sekali. Kalau pemain keluar sendiri, ia masuk lagi lewat tombol "Penuh". Kalau browser menolak, tombolnya bertuliskan "Ditolak" dan game tetap jalan.
- **Pengunci arah.** Dicoba sesudah layar penuh. Bingkai claude.ai menolaknya, jadi di sana HP mengikuti putar otomatis.
- **Ajakan memutar HP.** Tampil di HP tegak. `tertahan()` menghentikan permainan dan cutscene selama ajakan itu tampil.
- **Ukuran.** Tinggi memakai `dvh` dan `innerHeight`, jadi mengikuti bagian layar yang benar-benar terlihat. Halaman tidak memakai `viewport-fit=cover`, sehingga browser sendiri yang menjauhkan game dari poni kamera.
- **Layar pendek.** Aturan khusus di bawah tinggi 330, 300, dan 250 piksel. Diuji sampai 740 x 235.

Gambar: `bidikan-1.2.webp`, `mendatar-pendek.webp`, `tegak.webp`. Uji: `node tools/misi.cjs <dir> layar bidik`.
