# Bentuk tetap pesawat, Fase 1 dan 2

**Status: usulan, menunggu persetujuan pemilik game.** Belum dipakai misi mana pun.

| Pesawat | Misi | Usulan | Lembar acuan |
|---|---|---|---|
| Alap | 1.1, 1.3, 1.4, 1.5, 2.1, 2.2, 2.4 | Bentuk tetap. Abu polos, ujung sirip merah untuk semua, tanda pribadi di ujung sayap: Raka merah, Gilang kuning, Togar biru, Bayu polos | `acuan-alap.png`, `acuan-empat-jet.png` |
| Pipit | 1.1, 1.2 | Dibuat ulang menurut `manga/desain/pipit.png` | `acuan-pipit.png` |
| Walet | 2.3 | Bentuk tetap. Bayu amber, Raka merah | `acuan-walet.png` |
| Pesawat angkut | 2.2 | Dirapikan, ukuran sama. Pita merah, kuning, biru | `acuan-angkut.png` |
| Kapal Penjaga | 2.1 sampai 2.4 | Tetap | |

Di `acuan-empat-jet.png` urutannya dari kiri: Bayu, Raka, Gilang, Togar.

Bentuk ada di `src/pesawat/bentuk.ts`, cat di `src/pesawat/cat.ts`. Halaman peninjauan: `npm run pesawat`, hasilnya `dist-pesawat/pesawat.html`. Lembar acuan dibuat ulang dengan `node tools/acuan.cjs docs/pesawat`.
