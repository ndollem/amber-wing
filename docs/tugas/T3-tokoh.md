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
Selesai di sisi teknis pada 2026-12-22. Yang belum: penilaian pemilik game atas gambarnya.

**Desain ini ditolak pemilik game**, lanjutannya di `T3b-tokoh-ulang.md`. Gambarnya dipindah ke `../gambar/ditolak/`.

**Gambar:** `lembar-raka.png`, `lembar-bayu.png`, `adegan-1.1.png`, `adegan-1.5.png`. Dibuat ulang dengan `npm run build && node tools/tokoh.cjs docs/gambar`.

**Yang dibuat.** Semua poin 1-8, di `src/people/`:
- `cast.ts`: semua angka tokoh dan enam ekspresi. `poses.ts`: pose dan sikap. `body.ts`: rangka. `actor.ts`: tokoh siap pakai dan kamera potret. `sheet.ts` dan `scenes.ts`: hanya untuk uji.
- Cara pakai: `makeActor(uniforms, 'raka', RES)`, lalu `pose('hormat', 0.6)`, `mood('sedih')`, `wind(1)`, `step(dt)`.
- Satu tokoh sekitar 2.400-2.600 segitiga dan 3 kali gambar (badan, garis tepi, bayangan).

**Diuji.**
- Build lolos. Sandbox: angka identik dengan build sebelumnya pada 7 situasi, gambar identik pada 6. Situasi kokpit berbeda gambarnya, tetapi gambar kokpit juga bisa berbeda antara dua kali jalan dari build yang sama, dan kodenya tidak disentuh.
- Mode ngarai: pilot uji Longsor dan Dikejar memberi hasil yang sama dengan T8.
- Ukuran unduhan bertambah dari 692 ke 735 KB (terkompresi 189 ke 205 KB).
- Tiga putaran melihat hasil sendiri. Yang diperbaiki: helm Bayu yang mirip astronot, rambut Raka yang bolong dan runcing, tangan hormat yang jauh dari pelipis, arah syal, wajah yang terlalu gelap saat membelakangi cahaya, dan komposisi kedua adegan.

**Keputusan kecil.**
- Tubuh satu kulit yang digerakkan 22 tulang, bukan potongan terpisah, supaya siku dan lutut melentur. Posenya tetap bebas.
- Pose ditulis sebagai titik tangan dan kaki, bukan sudut sendi. Pose yang sama otomatis pas untuk badan Raka dan Bayu.
- Mata, alis, dan mulut dilukis di shader, jadi tetap tajam di jarak mana pun.
- Garis mulut ikut berubah sedikit menurut ekspresi. `CHARACTERS.md` hanya menyebut alis dan kelopak, tetapi tanpa mulut, sedih dan netral sulit dibedakan di layar kecil.
- Kepala Raka 1,13 U dan bukan tepat 1 U, supaya ekspresinya terbaca.
- Pose tambahan untuk adegan 1.5: `ambruk` dan `rangkul`.
- Kerah Raka tertutup syal, jadi aksen kerahnya diwakili syal.

**Belum beres.**
- Matahari game tetap rendah di cakrawala. Dari kamera serendah lantai, ia berada di samping kaki kanan Raka, bukan tepat di belakang bahunya.
- Visor memantulkan langit, matahari, dan pohon buatan, bukan isi adegan. Pantulan sederet jet di 1.1 belum bisa.
- Pipit, Sekar, Gilang, dan Togar belum ada. Dua orang lain di gambar 1.1 adalah figuran.
- Aspal, hujan, dan langit badai di gambar uji hanya panggung sementara.
- Syal yang lepas separuh dan basah di 1.5 belum dibuat.
- Pose bersandar, menunjuk, berjalan, dan berlari belum dibuat karena tidak diminta tugas ini.
- Kinerja beberapa tokoh sekaligus di HP belum diukur.

**Usulan.**
- T2: beri tinggi matahari per adegan. Komposisi Raka dan Cermin (`CUTSCENES.md` 2B) membutuhkannya.
- T4: beri tiap adegan angka terang tokoh (`uKey`). Tanpa itu, wajah yang membelakangi matahari terlalu gelap.
- Bayu paling terbaca lewat tangan dan condongnya badan. Hindari adegan emosi Bayu yang hanya memperlihatkan helm.
- Tokoh berikutnya cukup menambah satu entri di `cast.ts` dan benda khasnya di `body.ts`. Sekar paling cepat, karena rangkanya sudah siap.

**Pertanyaan untuk pemilik game.**
1. Raka dan Bayu sudah terasa seperti orang yang kamu bayangkan? Kalau belum, apa yang paling mengganggu?
2. Helm Bayu: cukup tua dan kebesaran, atau masih terlalu rapi?
3. Di gambar hujan, perasaan keduanya terbaca?
