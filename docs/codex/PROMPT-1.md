# Prompt Codex, tahap 1: kunci gaya

Tempel semua teks di bawah garis ke Codex, dengan repo `ndollem/amber-wing` terbuka.

---

Kamu adalah pixel artist utama untuk game "Amber Wing". Dua desain karakter sebelumnya ditolak pemilik game karena jelek dan terasa buatan mesin. Tugasmu menemukan gaya karakter yang benar, bukan menghasilkan banyak gambar.

PERSIAPAN
1. Ambil branch `claude/keen-rubin-wjomnj`, lalu buat branch `codex/karakter` dari sana.
2. Baca `docs/codex/README.md` sampai habis. Itu brief lengkapnya.
3. Buka dan lihat sungguh-sungguh gambar di `docs/codex/acuan/`, terutama `jet-diperbesar-6x.png`. Karaktermu harus tampak digambar oleh orang yang sama dengan jet itu.
4. Lihat `docs/gambar/ditolak/` supaya tahu apa yang tidak boleh terulang. Jangan memakainya sebagai dasar.

GAYA, dalam satu kalimat
Pixel art sungguhan pada resolusi 640x360 dengan palet senja game ini, dengan tokoh yang bentuk, wajah, dan gesturnya lembut dan hidup seperti film animasi tangan Jepang.

YANG DIBUAT (simpan di `docs/gambar/karakter/tahap-1/`)
A. Potret Raka, 96x96, latar tembus. Tiga pendekatan gaya yang benar-benar berbeda, bukan tiga gaya rambut: `raka-potret-1.png`, `-2.png`, `-3.png`. Bedakan misalnya tebal garis, jumlah nada, dan besar kepala terhadap bingkai.
B. Pilih satu pendekatan terbaik menurutmu. Dengan pendekatan itu:
   - `bayu-a-potret.png` dan `bayu-b-potret.png`, 96x96
   - `raka-badan.png`, `bayu-a-badan.png`, `bayu-b-badan.png`, kanvas 96x144, tampak 3/4, berdiri dengan gestur khas masing-masing, skala sama supaya beda tingginya terlihat
C. Satu uji adegan 640x360 dalam dua lapisan: tokoh `adegan-1.5-tokoh.png` (latar tembus) di atas `docs/codex/acuan/latar-1.5.png`, dan gabungannya `adegan-1.5.png`.
   Isi: hujan deras malam hari. Raka baru diselamatkan. Ia berlutut di genangan, menunduk, malu. Bayu ikut berlutut di depannya, sejajar mata, dan mengalungkan kembali syal merah basah ke lehernya. Kamera rendah, dari pinggang ke atas, tokoh mengisi sekitar dua pertiga tinggi gambar. Pakai Bayu versi B.
D. `lembar.png`: semua hasil diperbesar 4x dengan nearest neighbor, tertata rapi di latar `#1c1e39`, untuk dilihat di HP.

CARA KERJA
- Kalau memakai pembuat gambar, sertakan acuan game dan mintalah satu tokoh per gambar. Contoh prompt untuk bentuk awal Raka:
  "Pixel art character portrait for a 640x360 game, 96x96 sprite, three-quarter view. A 22-year-old Indonesian pilot cadet, handsome, smug half-smile, chin slightly raised, wind-blown black hair in large soft clumps, warm tan skin, red scarf, loose grey-violet flight suit with a small gold wing badge. Gentle, simple, expressive face in the spirit of hand-drawn Japanese animated films: small dark eyes with one highlight, tiny nose, soft jaw. Limited sunset palette of violet shadows and amber light from upper left. 1-pixel dark outline, 3-4 flat tones per material, no gradients, no anti-aliasing, no text, plain background."
- Hasil pembuat gambar bukan hasil akhir. Kecilkan ke ukuran asli, petakan ke `docs/codex/palet.json`, lalu gambar ulang per pixel: mata, mulut, tangan, garis tepi, dan tepi rambut.
- Lihat tiap gambar pada ukuran asli DAN diperbesar 4x sebelum menganggapnya selesai. Lakukan sedikitnya tiga putaran: lihat, tulis apa yang jelek, perbaiki.
- Jalankan `python3 tools/cek-pixel.py` pada semua berkas ukuran asli. Semuanya harus OK.

TOLAK SENDIRI KALAU
- Tampak seperti foto atau ilustrasi yang dikecilkan, bukan pixel yang ditempatkan.
- Raka tampak seperti anak SMP atau pria 40 tahun, atau Bayu tampak seperti anak kecil.
- Badannya tegak lurus seperti boneka, atau bajunya seperti tabung.
- Kalau diletakkan di samping jet, terlihat dari game lain.
- Senyum Raka atau sedihnya di adegan hujan tidak terbaca pada ukuran asli.

SELESAI
Commit dan push ke `codex/karakter`. Jangan membuat pull request dan jangan mengubah `src/`. Tulis `docs/gambar/karakter/tahap-1/CATATAN.md`: pendekatan yang kamu pilih dan alasannya, warna baru kalau ada, dan kelemahan yang masih kamu lihat dengan jujur. Lalu tunjukkan `lembar.png` dan `adegan-1.5.png`, dan BERHENTI. Jangan lanjut ke tokoh lain sebelum pemilik game menilai.
