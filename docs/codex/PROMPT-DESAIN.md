# Prompt Codex: desain karakter

Tempel semua teks di bawah garis ke Codex, dengan repo `ndollem/amber-wing` terbuka. **Lampirkan 2-3 gambar karakter yang gayanya kamu suka**, kalau ada. Tanpa lampiran pun prompt ini jalan.

---

Kamu adalah character designer untuk game "Amber Wing". Kali ini tugasmu HANYA desain karakter: gambar besar yang indah. Belum ada pixel, belum ada animasi, belum ada game.

ATURAN TERPENTING
- Buat semua gambar dengan alat pembuat gambar (image generation) bawaanmu. JANGAN menggambar lewat kode: tidak ada Python, PIL, SVG, canvas, atau poligon.
- Kalau alat pembuat gambar tidak tersedia, BERHENTI dan katakan itu. Jangan menggantinya dengan cara lain.
- Abaikan semua aturan pixel, ukuran 96x96, palet, dan `tools/cek-pixel.py`. Semua itu tidak berlaku di tahap ini.
- Hasil sebelumnya (`docs/gambar/ditolak/` dan branch `codex/karakter`) ditolak karena jelek. Jangan memakainya sebagai dasar.

PERSIAPAN
1. Ambil branch `claude/keen-rubin-wjomnj`, lalu buat branch `codex/desain` dari sana.
2. Baca bagian "Tokoh tahap pertama" di `docs/codex/README.md` untuk sifat dan tanda khas Raka dan Bayu. Lihat `docs/codex/acuan/game-kepulauan.png` untuk suasana warna dunianya saja.
3. GAMBAR ACUAN GAYA: kalau aku melampirkan gambar di pesan ini, itulah patokan gaya utama. Pelajari bentuk wajah, mata, garis, dan warnanya. Ambil gayanya, jangan meniru tokohnya. Kalau tidak ada lampiran, pakai arahan gaya di bawah.

ARAHAN GAYA
Film animasi layar lebar Jepang yang digambar tangan: hangat, lembut, jujur. Wajah sederhana dengan sedikit garis yang tepat. Mata tidak terlalu besar, gelap, dengan satu titik cahaya. Hidung kecil. Rahang lembut. Rambut dalam gumpalan besar. Pakaian longgar yang punya berat. Warna rata dengan satu bayangan lembut, cahaya senja keemasan. Tokohnya orang Indonesia berkulit sawo matang.
BUKAN: anime mengilap bermata raksasa, kartun datar gaya iklan, gaya 3D plastik, foto, atau chibi.

LANGKAH A: MENCARI WAJAH
Simpan di `docs/gambar/desain/a/`. Setiap gambar satu tokoh, sekitar 1024x1536 atau yang terbesar.
- `raka-1.png` sampai `raka-4.png`: empat tafsiran Raka yang benar-benar berbeda dalam bentuk wajah, rambut, dan garis. Dari pinggang ke atas, 3/4, ekspresi khasnya.
- `bayu-a-1.png`, `bayu-a-2.png`: Bayu dengan helm terbang tua, seluruh wajah tertutup kaca lebar.
- `bayu-b-1.png`, `bayu-b-2.png`: Bayu dengan topi penerbang kulit dan kacamata terbang besar yang memantulkan langit. Hidung dan mulut terlihat.

Prompt dasar untuk Raka (kembangkan, jangan cuma disalin):
"Character design illustration in the spirit of a hand-drawn Japanese animated feature film. Raka, a 22-year-old Indonesian air force cadet, tall and lean, warm tan skin, black wind-blown hair in large soft clumps, handsome with a quiet smug half-smile, chin slightly raised, one eyebrow a little higher, hiding a fear of failing. Red scarf, loose grey-violet flight suit with soft heavy folds, small gold eagle-wing badge on his left chest. Waist up, three-quarter view, hands clasped behind his back. Simple expressive face, modest dark eyes with a single highlight, small nose, soft jaw, clean delicate line art, flat colors with one gentle shadow tone, warm low sunset light. Plain light background. No text."

Prompt dasar untuk Bayu B:
"Character design illustration in the spirit of a hand-drawn Japanese animated feature film. Bayu, a 20-year-old Indonesian air force cadet, a little shorter and slighter than his peers but clearly a young adult, warm tan skin. Wears an old oversized brown leather aviator cap and large round flying goggles whose lenses reflect an amber sunset sky, so his eyes are never visible; his nose and quiet mouth are visible. Worn, slightly too big grey-violet flight suit with amber collar, one hand resting over the chest pocket that holds a small old photograph. Gentle, stubborn, dry humor. Waist up, three-quarter view. Simple expressive drawing, clean delicate line art, flat colors with one gentle shadow tone, warm low sunset light. Plain light background. No text."

Untuk tiap gambar: buat, LIHAT hasilnya, tulis satu kalimat apa yang kurang, dan ulangi sampai kamu sendiri mau memajangnya. Buang yang tangannya rusak, wajahnya kaku, atau terasa generik.

Lalu BERHENTI. Tunjukkan kedelapan gambar dan tunggu aku memilih. Jangan lanjut ke langkah B sendiri.

LANGKAH B: LEMBAR PATOKAN UNTUK MODEL 3D (hanya setelah aku memilih)
Pakai gambar yang kupilih sebagai gambar acuan di setiap permintaan, supaya wajahnya tetap orang yang sama. Raka dulu. Simpan di `docs/gambar/desain/b/`.
1. `raka-putar.png`: badan penuh tampak depan, samping kiri, dan belakang, berjajar dengan tinggi sama. Berdiri tegak, lengan sedikit terbuka dari badan (A-pose), telapak ke dalam, wajah netral, kamera lurus setinggi dada tanpa perspektif, latar polos abu terang, tanpa bayangan di lantai.
2. `raka-kepala.png`: kepala besar tampak depan, 3/4, dan samping, tinggi sama, wajah netral, mulut tertutup, garis rambut dan telinga jelas.
3. `raka-ekspresi.png`: delapan kepala dari sudut 3/4 yang sama: netral, sombong, tersenyum lebar, sedih, marah, terkejut, mata tertutup, mulut terbuka bicara.
4. `raka-benda.png`: syal, lencana, sepatu bot, sarung tangan, dan ikat pinggang, terpisah.
Periksa sendiri: bentuk rambut, letak lencana, dan panjang syal harus sama di semua sudut. Kalau tampak depan dan samping tidak cocok, ulangi. Hindari detail kecil yang banyak, karena gambarnya akan dijadikan model 3D sederhana.
Lalu BERHENTI lagi dan tunggu penilaianku.

PENYIMPANAN
Salin hasil asli alat pembuat gambar ke folder di atas tanpa diperkecil. Tulis `CATATAN.md` di tiap folder: prompt akhir tiap gambar, alat yang dipakai, dan kelemahan yang masih kamu lihat. Commit dan push ke `codex/desain`. Tanpa pull request, dan jangan mengubah `src/`.
