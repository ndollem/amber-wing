# F6: game Fase 6, misi 6.1 sampai 6.5

Cabang `claude/busy-galileo-j4eild`, bercabang dari `claude/magical-fermat-294xt9`. Dikerjakan bersamaan dengan Fase 4 dan Fase 5 di sesi lain. Naskah: `docs/naskah/fase-6.md`.

## Cara menjalankan
- Uji tanpa browser, per misi: `node tools/uji-fase6.mjs 6.1` (kosong = semua). Pilot `diam`, `tinggi`, dan `gas` wajib gagal.
- Main sampai tamat di browser: `node tools/main6.cjs <folder> "6.1:pilot=rapi&cepat=12"`.
- Bidikan: `tools/lihat.sh <folder> <kolom> "nama:misi=6.1&langsung=1&dari=2&detik=12"`. Cutscene: `misi=6.1&cs=6.0-cermin&hal=12`.
- Halaman claude.ai: `npm run halaman:fase6` membuat `dist-fase6/`.

## Susunan kode
| Tempat | Isi |
|---|---|
| `src/langit.ts` | Langit biru sesudah perisai runtuh. Tema `siang` dan `fajar` di `glsl.ts`. Cincin matahari digambar di langit, dan jari-jarinya mengecil tiap misi |
| `src/i18n6.ts` | Semua teks layar Fase 6 |
| `src/story/f6/panggung.ts` | HUD "Diselamatkan", lima komponen, radar, lampu misil manusia, alur menang dan gagal |
| `src/story/f6/rudal.ts`, `angka.ts` | Misil tanpa cincin, dan angka per tingkat kesulitan |
| `src/story/f6/adegan.ts`, `halaman.ts`, `lukis.ts` | Cutscene teks dengan latar yang digambar. Halaman manga otomatis didahulukan begitu ada |
| `src/story/f6/rupa.ts` | **Tempat memasang desain pesawat.** Semua bentuk di sana masih sementara |
| `src/story/m61/` dst. | Tiap misi: aturan tanpa DOM, benda, dan `main.ts` |

## Untuk sesi Fase 5
- Simpan pilihan 5.2 dengan `pilih('5.2', { selamat: 'togar' })` (Tembok Besar) atau `'laras'` (Victoria Falls) dari `src/story/save.ts`. Selama belum ada, dianggap Togar.
- "Musuh jatuh" di 6.0 memakai `tambahJatuh()`. Panggil sekali tiap kapal musuh jatuh.
- Tema langit biru: `theme: 'siang', langit: LANGIT.banda` di `makeRig`.

## Usulan untuk sesi cerita
- 6.1: pesawat komando berisi 24 orang sebagai puncak, tidak ada di naskah.

## Hasil
### 6.1 KM Teratai: selesai
Alamat uji: `?misi=6.1&langsung=1&dari=0..3`. Gambar: `docs/misi/6.1.webp`.
- Latihan: satu pengejar mesinnya mati, bidik sampai ia menjawab "Boleh", lalu Misil. Tidak bisa gagal.
- Dua gelombang: pengejar menembak (Roll menurut lampu), pembom dipancing dengan mendekatinya, lalu badai matahari mematikan mesin mereka satu demi satu.
- Dasar laut diperlihatkan lewat Kamera Sekar di sudut layar selama percakapannya.
- Puncak: pesawat komando berisi 24 orang kehilangan keempat mesinnya, dan tiga titiknya harus dibungkus sebelum laut.
- Jet yang mesinnya masih hidup selalu menjawab "Tidak", dan misilnya berbelok.

Desain sementara: Amber Wing memakai Alap Mk II tanpa pelat, jet Direktorat memakai Alap abu, pesawat komando memakai pesawat angkut, kapal selam Sekar dari bentuk sederhana.
