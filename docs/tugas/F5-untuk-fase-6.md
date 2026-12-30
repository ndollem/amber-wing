# Yang disiapkan Fase 5 untuk Fase 6

- **Pilihan 5.2**: `pilihan()['5.2'] = { front: 'tembok' | 'airterjun', utuh }`. Tembok = Togar selamat, airterjun = Kapten Laras.
- **Akhir 5.4**: `pilihan()['5.4'] = { biru: true, lembut }`. `lembut` = tidak menembak satu pun penjaga di lorong.
- **Langit biru**: `theme: 'biru'` di `makeRig`, lalu `uniforms.uClear.value = 1`. Warna pasangannya di `src/warna-baru.ts`. Birunya bisa menyebar dari arah `uTinta` kalau `uClear` naik dari 0 ke 1.
- **Saat cabang Fase 5 dan 6 digabung, ambil versi Fase 5 untuk tema sesudah 5.4.** Cabang Fase 6 selalu memasang `setTheme('senja')` di `src/main.ts`, dan tipe `Pilihan` di `save.ts` belum punya `'5.4'`. Yang benar:
  - `src/main.ts`: `setTheme(!canyon && !story && pilihan()['5.4']?.biru ? 'biru' : 'senja')`, lalu `uniforms.uClear.value = 1` kalau temanya `biru`, dan `makeCincinJudul` untuk pemain yang melewati kredit.
  - `save.ts`: `Pilihan` memuat `'5.4'?: { biru: true; lembut: boolean }`.
  - Sesudah digabung, periksa: tamatkan 5.4, lalu layar judul harus tetap biru sesudah halaman dimuat ulang.
- **Musuh jatuh**: `tambahJatuh()` di `save.ts` sama dengan yang di cabang Fase 6, dan sudah dipanggil di 5.2 dan 5.3.
- **Kredit**: adegan `5.4-kredit` memutar sendiri sesudah `5.4-tutup`, lalu kembali ke layar judul. Kejadian cincin di matahari ditandai `seen('5.4-cincin')`.
- **Bisa dipakai ulang**: `m54/orang.ts` (orang kecil), `m54/langit-biru.ts` (geladak siang), `m54/bunyi.ts` (dengung, napas, senandung).

## Usulan untuk sesi orkestrator
- Lelucon Togar dan hitungan Laras di peta 5.2 (`m52.s0` sampai `s4`, `m52.l0` sampai `l5`) ditulis di sesi ini, belum ada di naskah.
- Jabatan dan nama di kredit 5.4 (`m54/kredit.ts`) juga ditulis di sesi ini.
- Bagian "Untuk mengenang" di kredit menyebut Raka dan Amina, tetapi tidak Mateo. Penguji menanyakannya; sesi naskah yang memutuskan.

## Untuk semua sesi yang menulis shader
`smoothstep(a, b, x)` dengan a lebih besar dari b hasilnya tidak dijamin GLSL. Di 5.1 warna tanahnya jadi berganti-ganti antar percobaan. Tulis `1.0 - smoothstep(b, a, x)`. Yang dipakai 5.1, perisai, matahari, dan Tembok sudah dibetulkan; yang lama masih ada di `sky.ts`, `terrain.ts`, `story/clouds.ts`, `story/terjun.ts`, `m12`, `m21`, `m44`, dan beberapa desain Fase 4 dan 6.
