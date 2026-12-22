# T3: rangka tokoh dan lembar tokoh Raka dan Bayu

**Model:** Opus. **Acuan:** `../CHARACTERS.md` (wajib dibaca utuh), `../CUTSCENES.md` bagian 2 dan 4, dan adegan 1.1 serta penutup 1.5 di `../naskah/fase-1.md`.

## Tujuan
Membuktikan bahwa manusia bisa tampil meyakinkan dan konsisten dengan style jet yang ada, sebelum cutscene dibangun. Hasil utamanya gambar yang bisa dinilai pemilik game.

## Yang dibuat
1. **Rangka bersama** di berkas baru (misalnya `src/people/`): manusia prosedural dari bidang datar, ramp 4 warna, dither, dan garis tepi 1 pixel, memakai cara yang sama dengan `src/jet.ts`. Bagian tubuh terpisah supaya bisa berpose.
2. **Data tokoh** di satu berkas: parameter tubuh, kepala, warna aksen, dan benda khas. Kode lain memanggil nama tokoh, tidak mengatur bentuk sendiri.
3. **Raka dan Bayu** sesuai `CHARACTERS.md`. Raka: tinggi, bahu lebar, syal merah, lencana elang, dagu naik. Bayu: helm tua kebesaran dengan visor memantulkan pemandangan, saku foto di dada. Wajah Bayu tidak dibuat.
4. **Enam ekspresi** untuk Raka (alis dan kelopak mata). Untuk Bayu, enam **sikap tubuh** yang menggantikan ekspresi.
5. **Pose**: tegap, tangan di belakang, menunduk, berlutut, mengulurkan tangan, memberi hormat, duduk. Gerak antarpose patah sekitar 12 gambar per detik.
6. **Potret radio** dirender dari model yang sama.
7. **Lembar tokoh** lewat alamat uji dan satu skrip di `tools/`: depan, samping, 3/4, siluet hitam setinggi 60 pixel, ekspresi atau sikap, dan potret.
8. **Dua gambar uji adegan** di dunia yang ada: low angle Raka di pembuka 1.1, dan keduanya berlutut sejajar mata di penutup 1.5.

Sandbox, mode ngarai, dan ukuran unduhan tidak boleh terganggu berarti.

## Penilaian
- Siluet Raka dan Bayu langsung bisa dibedakan pada tinggi 60 pixel.
- Terlihat dibuat oleh orang yang sama dengan jetnya.
- Emosi terbaca di layar HP. Kalau tidak, perbesar gestur, jangan menambah detail.
- Lihat hasil render sendiri, kritik, dan perbaiki beberapa putaran sebelum diserahkan.

## Penyerahan
Selain syarat di `CLAUDE.md`: kirim lembar tokoh dan dua gambar adegan sebagai gambar kepada pemilik game, dengan paling banyak 3 pertanyaan singkat. Simpan gambarnya juga di `docs/gambar/`.

## Hasil
_(diisi sub sesi)_
