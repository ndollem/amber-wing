# G1: game per misi

**Model:** Opus. **Branch:** `claude/magical-fermat-294xt9`, dari `claude/keen-rubin-wjomnj`. Mencakup T5 (sistem misi, radio, simpan progres) dan T6 (daftar misi, lembar misi, layar hasil).

## Tujuan
Membuat tiap misi bisa dimainkan sesuai alur cerita, kecuali isi cutscene. Satu misi selesai dan dicoba pemilik game dulu, baru misi berikutnya.

## Menambah misi
1. `node tools/naskah.mjs 1 2` mengambil dialog fase yang dibutuhkan ke `src/story/naskah.gen.ts`. Hanya masukkan fase yang misinya sudah dibuat, supaya spoiler tidak ikut di berkas game.
2. Buat folder `src/story/m<nomor>/`. Pisahkan aturan (tanpa DOM, seperti `m11/race.ts`) dari gambarnya, supaya bisa diterbangkan pilot uji di Node lewat `src/story/uji.ts`.
3. Ekspor `load(host)` yang mengembalikan `idle`, `start`, `retry`, `pause` (`missions.ts`). Lapor hasil lewat `host.win` dan `host.fail`.
4. Daftarkan di `MISSIONS`, dan tulis teks `m<nomor>.*` di `src/i18n.ts`.

Layar, cutscene, bintang, jeda, dan penyimpanan sudah ditangani `src/story/main.ts`.

## Untuk sesi manga: titik masuk cutscene
`src/story/cutscene.ts`. Pasang pemutar sekali saat mulai:

```ts
setCutscenePlayer(({ id, root, signal }) => {
  if (!adaHalaman(id)) return null   // dialog naskah tampil sebagai teks, seperti sekarang
  return putar(id, root, signal)     // janji yang selesai saat adegan habis
})
```

- `id` sama dengan nama folder di `manga/fase-N/`: `0-prolog`, `1.1-buka`, `1.1-tutup`, dan seterusnya.
- `root` adalah wadah kosong selayar penuh di atas permainan. Dibersihkan sendiri sesudahnya.
- Tombol Lewati dan tahan layar sudah disediakan. Saat dilewati, `signal` putus: hentikan suara dan animasi.
- Tiap adegan diputar otomatis sekali. Prolog dan pembuka bisa ditonton lagi lewat tombol. Penutup belum bisa.

## Hasil

### Fondasi dan 1.1 (2026-12-23)
**Yang dibuat.** Mode cerita dari layar judul sampai layar hasil, dan misi 1.1 utuh. Aturan dan angka di `../GAMEPLAY.md`.

**Diuji.**
- Build lolos. Mode bebas dan ngarai identik dengan build lama pada 7 situasi. Gambar kokpit tidak bisa dibandingkan karena build lama pun tidak tetap; angkanya sama.
- Pilot uji: 75 penerbangan di tiga tingkat, semuanya sampai finis.
- Sentuhan di viewport HP dari judul sampai hasil: 13 pemeriksaan lolos, termasuk jeda, waktu habis, ulang, dan ganti bahasa.
- Screenshot tiap tahap sudah dilihat, juga di layar 640 x 320.

**Keputusan kecil.**
- Pipit tidak bisa jatuh. Ini misi pertama, dan tantangannya waktu serta lawan.
- Burner punya batas panas, supaya ucapan Sekar "jangan lama-lama" benar-benar berarti.
- Dialog radio yang basi lebih dari 13 detik tidak diucapkan, dan radio menunggu selama pemain di dalam selat.
- Lencana radio berupa huruf, karena desain tokoh belum dipilih.
- Mengulang misi tidak mengulang obrolan, supaya cepat.

**Belum beres.**
- Fps di HP sungguhan belum diukur.
- Radio belum bersuara (masih pertanyaan terbuka di `STATUS.md`).
- Langit memakai senja yang sudah ada. "Siang" di naskah menunggu tema cahaya (T2).
- Tulisan SAJAP NUSANTARA di ekor tidak terlihat saat terbang, hanya di cutscene.
- Bunyi mesin Pipit masih sama dengan jet lain, padahal Gilang menyebutnya mesin jahit.

**Usulan untuk sesi orkestrator.**
- Catat G1 di `STATUS.md`, dan T5 serta T6 sebagai bagian darinya.
- Tidak ada baris untuk pemain yang mengalahkan ketiga senior sekaligus. Di Kadet itu mungkin terjadi. Satu baris pendek dari Raka akan pas.
