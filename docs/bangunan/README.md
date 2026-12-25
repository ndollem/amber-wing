# Bangunan pulau

**Disetujui pemilik game, 2026-12-25.** Terpasang di mode bebas, 1.1 sampai 1.4, dan 2.4. Peta 1.5 berbeda, jadi di sana hanya bangunan akademinya.

- `src/bangunan/gambar.ts`: bentuk dan penggambaran, sekali gambar per jenis. `letak.ts`: letaknya. `padat.ts`: kotak tabrakan. `index.ts`: merangkai semuanya untuk satu dunia (`rencana`).
- `src/story/m11/bangunan.ts`: aturan pulau akademi, termasuk jarak dari jalur tiap misi. Jalur misi baru yang rendah harus ditambahkan di sini.
- Tabrakan diurus `Flight.bump`, sama untuk semua misi. `flight.knocked` terisi pada langkah saat membentur; misi menambah akibatnya sendiri. Bilah kincir tidak menabrak, bangunan tidak hancur.
- Menambah jenis bangunan: `KINDS` dan `CLEAR` di `letak.ts`, bentuk di `gambar.ts`, kotak di `padat.ts`.
- `node tools/uji-misi.mjs --tabrakan` menguji tabrakan tiap jenis. `--tanpa-bangunan` dan `?bangunan=0` menghilangkan kampung untuk perbandingan.
- Foto `*-lama.webp` dan `*-baru.webp` diambil dari sudut yang sama.
- Di mode bebas, 1.1, 1.2, 1.4, dan 2.4 jet boleh terbang serendah atap, jadi benturan bisa terjadi. Di 1.3 hampir tidak: jet otomatis menjaga jarak 95 m dari tanah (`ALAP`). Keputusan pemilik game, 2026-12-25: batas rendah hanya diturunkan di mode bebas (`BEBAS` di `src/flight.ts`).
