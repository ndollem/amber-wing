# Antrean gambar untuk CX

Tujuannya: CX mengerjakan gambar tanpa pemilik game menempel prompt satu per satu, dan tanpa dua pihak saling memicu tanpa henti.

## Dua berkas, dua penulis

| Berkas | Branch | Yang boleh menulis |
|---|---|---|
| `antrean-cx/antrean.json`, `ATURAN.md`, `cek.py` | `claude/antrean-cx-lersdx` | hanya Claude |
| `antrean-cx/status.json` | `codex/manga` | hanya CX |

CX tidak pernah mengubah antrean, menambah pekerjaan, atau mengubah teks prompt. Claude tidak pernah mengubah status. Kalau berkas lain di repo, termasuk berkas prompt, berbeda dengan aturan ini, aturan ini yang menang.

## Kapan CX jalan

Satu kali jalan dimulai saat pemilik game meminta di chat Codex, misalnya dengan menulis "lanjut antrean". Tugas terjadwal boleh dipakai kalau tersedia, tetapi tidak diperlukan. Aturannya sama untuk keduanya. Setiap kali jalan selalu mulai lagi dari langkah 1 dengan data terbaru, jangan memakai ingatan dari chat.

## Yang dilakukan CX setiap kali jalan

1. **Periksa.** Jalankan dari folder repo:

   ```
   git fetch origin "+refs/heads/*:refs/remotes/origin/*"
   git show origin/claude/antrean-cx-lersdx:antrean-cx/cek.py | python3 - --dari origin/claude/antrean-cx-lersdx
   ```

   Ikuti baris `KEPUTUSAN` yang terakhir. Kalau fetch atau pemeriksanya tidak bisa jalan, perlakukan sebagai `BERHENTI`. Jangan menebak keputusannya sendiri. Satu pengecualian: kalau pemeriksa bilang "klon tidak lengkap", jalankan `git fetch --unshallow origin`, lalu periksa sekali lagi.
   - `BERHENTI`: jangan mengubah apa pun. Jawab satu kalimat berisi alasannya, lalu selesai.
   - `TANDAI_GAGAL <id>`: ubah catatan id itu menjadi `gagal`, isi `selesai`, biarkan `gambar_dibuat` bernilai `null`, catatan "terputus". Push, lalu berhenti.
   - `KERJAKAN <id>`: lanjut ke langkah 2, hanya untuk id itu. Kalau ada keterangan "melanjutkan yang tertunda", id itu sudah punya catatan: ubah catatan itu menjadi `dikerjakan` dengan `mulai` dan `jalan` baru, jangan menambah catatan kedua.
2. **Kunci pekerjaannya dulu, sebelum membuat gambar.** Mulai dari `origin/codex/manga` terbaru, di folder kerja yang bersih. Tambahkan id itu ke `antrean-cx/status.json` sebagai `dikerjakan`, dengan `mulai` waktu sekarang dan `jalan` sebuah kode acak baru. Commit hanya berkas itu, lalu push ke `codex/manga`.
   - Push ditolak: kuncinya TIDAK dapat. Buang commit kunci itu, jangan digabungkan, lalu ulangi dari langkah 1 satu kali saja. Ditolak lagi: berhenti.
   - Push berhasil: fetch lagi dan pastikan `jalan` di `origin/codex/manga` adalah kodemu. Kalau bukan, berhenti.
3. **Ambil bahannya.** Gabungkan `commit` pekerjaan itu ke `codex/manga`: tepat commit itu, bukan ujung branch-nya, juga kalau berkas promptnya menyuruh mengambil perubahan terbaru. Kalau ada konflik, batalkan penggabungannya dan catat `gagal`. Lalu baca berkas di `baca` dan kerjakan persis seperti tertulis di sana.
4. **Sebelum SETIAP gambar, termasuk ulangan,** fetch lagi dan periksa tiga hal:
   - `jeda` masih `false`. Kalau `true`, berhenti dan catat `gagal` dengan catatan "dijeda".
   - Catatan id ini di `origin/codex/manga` masih `dikerjakan` dengan `jalan` milikmu. Kalau tidak, berhenti tanpa menulis apa pun lagi.
   - Berkas hasilnya belum ada di `origin/codex/manga`. Kalau sudah ada, lewati gambar itu. Untuk ulangan, yang diperiksa adalah versi lamanya (`-versi-1.png`).
   Kalau pekerjaannya punya `ganti`, hasil lamanya memang sudah ada karena ditolak, jadi jangan dilewati. Lihat "Mengganti gambar yang ditolak" di bawah.
5. **Buat gambarnya.** Satu kali tiap berkas di `hasil`. Cara memakai gambar acuan ditentukan berkas promptnya sendiri. Kalau di sana tertulis digambar bebas, atau acuannya hanya panduan, jangan menjiplak, menempel, atau mengikuti tata letak acuannya persis, dan jangan membawa cara kerja dari pekerjaan sebelumnya. Gambar lain yang disebut di berkas mana pun, misalnya di `KIRIM-KE-CX.txt`, bukan bagian pekerjaan ini: jangan dibuat. Boleh diulang satu kali saja, dengan syarat yang tertulis di berkas promptnya. Commit dan push setiap gambar begitu jadi. Kalau push gambar ditolak, gabungkan `origin/codex/manga` lalu push lagi, paling banyak tiga kali.
6. **Catat hasilnya,** setelah pemeriksaan kedua di langkah 4: `selesai` kalau semua berkas di `hasil` sudah ada, `gagal` beserta alasannya kalau tidak. Kalau batas pemakaian gambar milik akun Codex tercapai di tengah jalan, catat `tertunda` dengan catatan "batas akun Codex", bukan `gagal`: jangan mencari jalan lain, laporkan, lalu berhenti. Gambar yang sudah jadi tetap dipakai, dan sisanya dibuat pada "lanjut antrean" berikutnya. Isi juga waktu `selesai` dan `gambar_dibuat`, yaitu semua gambar yang benar-benar dibuat, termasuk ulangan dan yang dibuang. Commit dan push.
7. **Berhenti.** Jangan mengambil pekerjaan kedua, jangan mencoba lagi yang gagal, jangan membuat atau mengubah jadwal, dan jangan memicu proses lain.

## Mengganti gambar yang ditolak

Hanya untuk pekerjaan yang punya kolom `ganti`. Isinya pasangan nama: nama lama, lalu nama simpanannya. Hanya pasangan itu yang boleh diganti namanya.

- Di langkah 4, yang diperiksa adalah nama simpanannya. Kalau belum ada di `origin/codex/manga`, gambar barunya belum dibuat: kerjakan. Kalau sudah ada, lewati gambar itu.
- Buat dulu gambar barunya. Sesudah jadi, pindahkan semua berkas di `ganti` dengan `git mv`, lalu simpan gambar barunya dengan nama di `hasil`. Semuanya dalam SATU commit, lalu push. Dengan begitu gambar lama tidak pernah hilang dan tidak pernah tertimpa.
- Ulangan berlaku seperti biasa. Kalau promptnya menyebut nama sendiri untuk versi pertamanya, misalnya `-v3-versi-1.png`, pakai dan periksa nama itu, bukan `-versi-1.png` lama yang mungkin masih ada.
- Gambar yang ditolak jangan dipakai sebagai acuan.

## Bentuk `status.json`

Kalau berkasnya belum pernah ada, mulai dari `{"pekerjaan": []}`. Catatan lama tidak pernah dihapus atau diubah, selain catatan id yang sedang diurus.

```json
{
  "pekerjaan": [
    {
      "id": "contoh",
      "jalan": "k3f9x2",
      "status": "selesai",
      "mulai": "2026-12-30T09:00:00+07:00",
      "selesai": "2026-12-30T09:12:00+07:00",
      "gambar_dibuat": 2,
      "catatan": ""
    }
  ]
}
```

Nilai `status` hanya `dikerjakan`, `selesai`, `gagal`, `tertunda`. Waktu selalu waktu Jakarta dengan `+07:00`. Selama `dikerjakan`, `selesai` dan `gambar_dibuat` bernilai `null`.

## Yang membuat pemeriksa menjawab BERHENTI

- Dijeda, masa berlaku habis, fetch gagal, atau antrean maupun status tidak bisa dibaca.
- Berkas status pernah ada tetapi hilang.
- Ada pekerjaan yang mulai dikerjakan kurang dari 2 jam lalu.
- Ada pekerjaan `gagal` yang belum ditutup Claude. Satu kegagalan menghentikan seluruh antrean.
- Gambar acuan pekerjaan berikutnya belum ada di `codex/manga`. Urutan antrean tidak pernah dilompati.
- Pekerjaan berikutnya berstatus `menunggu`: pemilik game belum memilih atau belum selesai meninjaunya.
- Tidak ada pekerjaan baru.

## Pagar yang tidak boleh dilewati

- Satu pekerjaan tiap kali jalan, dan satu kali ulang tiap gambar.
- Tidak ada batas jumlah gambar per hari, atas permintaan pemilik game (30 Desember 2026). Ini menggantikan angka 12 atau 25 yang pernah disebut di chat atau catatan. Batas baru hanya berlaku kalau `gambar_per_hari` di antrean berisi angka.
- Setiap id hanya dikerjakan satu kali, kecuali melanjutkan yang `tertunda`. Perbaikan selalu memakai id baru dari Claude.
- Hanya push ke `codex/manga`. Berkas yang ditulis sendiri hanya yang ada di `hasil`, versi lamanya (`-versi-1.png`, atau nama yang disebut promptnya), nama simpanan di `ganti`, dan `antrean-cx/status.json`.
- Jangan force push, jangan membuat pull request, jangan mengubah `main`, `src/`, naskah, atau berkas prompt.
- Jangan membuang token untuk gambar yang sudah ada sumber atau acuannya.

## Yang dilakukan Claude

- Hanya memasukkan pekerjaan yang promptnya sudah diperiksa, dengan `commit` yang diperiksa itu. Perubahan prompt sesudahnya tidak ikut terpakai.
- Satu gambar memakai paling banyak lima gambar acuan, karena itu batas yang dicatat CX. Kalau perlu lebih, acuannya digabung dulu menjadi satu lembar.
- Nama di `hasil` selalu berkas yang belum ada, kecuali yang tercantum di `ganti`.
- Pekerjaan lama tidak dihapus dan isinya tidak diubah. Hanya `status`-nya yang boleh berubah: dari `menunggu` menjadi `siap` setelah pemilik game memilih, kembali menjadi `menunggu` selama belum mulai, atau menjadi `ditutup` untuk membatalkan atau setelah kegagalannya diperiksa. Satu pengecualian: selama antrean dijeda atau pekerjaannya `menunggu`, dan id-nya belum ada di status CX, `commit` boleh diganti dengan teks yang sudah direvisi.
- Menjalankan `python3 antrean-cx/cek.py` sebelum push.
- Setelah hasil masuk: memeriksa tiap panel, lalu menunjukkannya kepada pemilik game.
- Beberapa misi boleh antre sekaligus hanya selama CX dijalankan dari chat: setiap "lanjut antrean" dari pemilik game menjalankan satu pekerjaan, jadi ia yang menentukan kapan lanjut. Kalau tugas terjadwal dipakai, misi berikutnya baru dimasukkan setelah ia melihat gambar misi sebelumnya.
- Hasil baru tidak pernah otomatis menambah pekerjaan baru.
- Untuk menghentikan semuanya: ubah `jeda` menjadi `true`. Pemilik game juga bisa berhenti menulis "lanjut antrean", atau menjeda tugas terjadwalnya di Codex kalau dipakai.
