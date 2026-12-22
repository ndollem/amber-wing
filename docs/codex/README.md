# Paket Codex: karakter pixel Amber Wing

**Tahap sekarang: desain saja, gambar besar dengan model image** (`PROMPT-DESAIN.md`). Tiga hasil sebelumnya ditolak pemilik game: dua dari Claude, satu pixel art dari Codex. Penilai akhirnya adalah pemilik game.

**Aturan pixel di bawah tidak berlaku untuk tahap desain.** Tokoh nanti dijadikan model 3D di Blender, dan game yang mengubahnya menjadi pixel (`../JALUR-TOKOH.md`).

## Yang diminta, dengan kata-katanya sendiri
> "Harusnya style pixel seperti gaya game nya tetap mandatory, hanya style gibli diterapkan di karakter nya dengan format pixel juga."

Artinya: **pixel art sungguhan yang tampak berasal dari game ini**, dengan bentuk dan perasaan tokoh ala film animasi Studio Ghibli. Bukan ilustrasi halus, bukan vektor, bukan 3D.

## Gamenya
Game jet arcade untuk HP Android, landscape, berbentuk cerita 30 misi. Digambar pada **640 x 360 pixel**, lalu diperbesar bulat. Langit selalu jingga keemasan dan ungu, pohon memerah. Suasananya hangat, sendu, seperti senja yang tidak selesai.

| Acuan (`acuan/`) | Untuk melihat |
|---|---|
| `game-kepulauan.png`, `game-hutan.png`, `game-laut.png`, `game-ngarai.png` | Tampilan asli game, ukuran asli |
| `jet-diperbesar-6x.png` | **Acuan gaya terpenting.** Cara game menggambar benda: garis tepi gelap 1 pixel, 4 nada per bahan, dither hanya di peralihan |
| `palet.png`, `../palet.json` | Warna yang boleh dipakai |
| `latar-1.5.png` | Latar landasan saat hujan untuk uji adegan |

## Aturan pixel (untuk hasil akhir di game, bukan tahap desain)
1. Berkas dikirim dalam **ukuran asli**: 1 pixel gambar = 1 pixel game. Pratinjau yang diperbesar boleh, di berkas terpisah.
2. Tokoh hanya memakai warna di `palet.json`, paling banyak 32 warna per gambar. Kalau perlu warna baru, tambahkan ke palet sebagai ramp 4 nada dan jelaskan.
3. Tidak ada anti-alias, kabur, gradasi halus, atau pixel setengah tembus.
4. Garis tepi luar 1 pixel gelap (`#1c1e39` atau nada tergelap bahannya). Garis dalam lebih sedikit dan berwarna, bukan hitam.
5. Tiap bahan 3 sampai 4 nada dengan bidang yang jelas. Kulit wajah bersih, **tanpa dither**. Dither hanya untuk bidang besar seperti baju.
6. Setiap kelompok pixel disengaja. Tidak ada pixel yatim.
7. Cahaya dari kiri atas, hangat. Sisi teduh condong ungu, bukan abu.
8. Tokoh dan latar selalu dalam berkas terpisah (lapisan), karena nanti digerakkan.

Periksa: `pip install pillow && python3 tools/cek-pixel.py <berkas>`. Lolos alat berarti memenuhi syarat teknis, **belum** berarti bagus.

**Peringatan tentang pembuat gambar otomatis.** Hasilnya biasanya cuma mirip pixel: ukuran kotaknya tidak rata, warnanya ribuan, dan tepinya kabur. Itu tidak diterima. Pakai hasilnya sebagai acuan bentuk, lalu kecilkan ke ukuran asli, petakan ke palet, dan **rapikan per pixel**, terutama mata, mulut, tangan, dan garis tepi.

## Rasa Ghibli yang dimaksud
- Bentuk lembut dan sederhana, wajah yang jujur, sedikit garis tetapi tepat.
- Mata gelap sederhana dengan satu titik cahaya. Hidung cuma satu dua pixel bayangan. Mulut kecil yang bisa melebar.
- Rambut berupa gumpalan besar yang bergerak kena angin.
- Pakaian longgar yang menumpuk di siku, pinggang, dan sepatu bot.
- Berat badan terasa: berdiri di satu kaki, bahu miring, tangan yang sibuk.
- Emosi lewat gestur kecil, bukan ekspresi berlebihan.

Yang diambil adalah cara menyederhanakannya. Jangan meniru tokoh yang sudah ada.

## Tokoh tahap pertama

### Raka Adiwangsa, panggilan "Elang", 22 tahun, Indonesia
Senior yang membully Bayu, anak marsekal, lalu menjadi kakak baginya. Tampan, percaya diri, sedikit menyebalkan, dan diam-diam takut gagal.
- **Tubuh:** tinggi, ramping, bahu tegap, sekitar 6 kepala. Pemuda dewasa, bukan remaja.
- **Tanda tetap:** rambut hitam yang tertiup angin, **syal merah**, lencana sayap elang emas di dada kiri.
- **Kulit:** sawo matang. **Baju terbang:** ungu abu, ramp `jet_gelap`, pita lengan merah.
- **Gestur:** dagu naik, tangan di belakang punggung, senyum satu sisi.

### Bayu, panggilan "Karam", 20 tahun, Indonesia
Tokoh utama. Yatim piatu yang selamat dari kapal tenggelam. Tenang, humornya kering, keras kepala, menyimpan sedihnya sendiri.
- **Tubuh:** lebih pendek dan kecil dari Raka, sekitar 5,5 kepala. Tetap terbaca sebagai pemuda 20 tahun, **bukan anak kecil**.
- **Tanda tetap:** penutup kepala tua yang kebesaran, aksen **amber** di kerah dan pita lengan, **foto kecil lama di saku dada**.
- **Kulit:** sawo matang. **Baju terbang:** sama dengan Raka, tetapi bekas dan kebesaran.
- **Gestur:** tangan di saku dada, badan sedikit condong ke depan, menenteng tas tua.
- **Matanya tidak pernah terlihat** sampai akhir cerita.

**Penutup kepalanya belum diputuskan. Buat dua versi:**
- **A.** Helm terbang tua dengan kaca lebar yang memantulkan langit. Seluruh wajah tertutup.
- **B.** Topi penerbang kulit dan kacamata terbang besar yang memantulkan langit. Hidung dan mulut terlihat.

Tokoh lain ada di `../CHARACTERS.md`, tetapi **jangan dikerjakan dulu**.

## Yang sudah ditolak, dan sebabnya

| Contoh (`../gambar/ditolak/`) | Kata pemilik game | Yang salah |
|---|---|---|
| `lembar-raka.png`, `lembar-bayu.png`, `adegan-*.png` | "sangat jelek, aku tidak suka" | Model 3D kaku: kepala kotak, bahu menggembung, tangan seperti cakar, wajah pria dewasa yang datar |
| Branch `codex/karakter`, tahap 1 | "masih jelek" | Digambar langsung sebagai pixel, tampaknya lewat kode, sebelum desainnya bagus. Prompt kita ikut mendorong ke sana |
| `konsep/konsep-*.png` | "masih sangat jelek dan slop" | Bukan pixel. Ilustrasi vektor seperti stiker, badan boneka kertas, tokohnya tampak anak-anak |

Tidak ada dari gambar itu yang dipakai sebagai dasar, termasuk komposisi dan wajahnya.

## Tahapan
1. **Desain** (`PROMPT-DESAIN.md`): langkah A mencari wajah, langkah B lembar patokan untuk model 3D. Raka dulu.
2. **Model, mimik, dan gerak Raka** di Blender (`../JALUR-TOKOH.md`).
3. **Tokoh lain** setelah Raka disetujui di dalam game.
