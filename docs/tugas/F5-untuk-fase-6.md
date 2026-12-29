# Yang disiapkan Fase 5 untuk Fase 6

- **Pilihan 5.2**: `pilihan()['5.2'] = { front: 'tembok' | 'airterjun', utuh }`. Tembok = Togar selamat, airterjun = Kapten Laras.
- **Akhir 5.4**: `pilihan()['5.4'] = { biru: true, lembut }`. `lembut` = tidak menembak satu pun penjaga di lorong.
- **Langit biru**: `theme: 'biru'` di `makeRig`, lalu `uniforms.uClear.value = 1`. Warna pasangannya di `src/warna-baru.ts`. Birunya bisa menyebar dari arah `uTinta` kalau `uClear` naik dari 0 ke 1.
- **Musuh jatuh**: `tambahJatuh()` di `save.ts` sama dengan yang di cabang Fase 6, dan sudah dipanggil di 5.2 dan 5.3.
- **Kredit**: adegan `5.4-kredit` memutar sendiri sesudah `5.4-tutup`, lalu kembali ke layar judul. Kejadian cincin di matahari ditandai `seen('5.4-cincin')`.
- **Bisa dipakai ulang**: `m54/orang.ts` (orang kecil), `m54/langit-biru.ts` (geladak siang), `m54/bunyi.ts` (dengung, napas, senandung).

## Usulan untuk sesi orkestrator
- Lelucon Togar dan hitungan Laras di peta 5.2 (`m52.s0` sampai `s4`, `m52.l0` sampai `l5`) ditulis di sesi ini, belum ada di naskah.
- Jabatan dan nama di kredit 5.4 (`m54/kredit.ts`) juga ditulis di sesi ini.
