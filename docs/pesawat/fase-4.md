# Pesawat Fase 4: usulan

**Status, 2026-12-29: usulan, menunggu penilaian pemilik game. Jangan dipasang di game sebelum disetujui.** Dasarnya pesawat Fase 3 yang sudah disetujui (`fase-3.md`). Sumber cerita: `docs/naskah/fase-4.md` dan `docs/STORY.md`.

Halaman: `npm run fase4` membuat `dist-fase4/fase4.html`. Lembar acuan: `node tools/fase4.cjs <folder>`. Kode: `src/pesawat/fase4/`.

## Teknologi damar
Sama di ketiga pesawat, supaya terbaca sebagai satu teknologi musuh:
- **Inti**: sarang amber yang hidup, terlihat dari celah antarkelopak. Di Fase 3 amber hanya cat; di sini amber menyala.
- **Kelopak**: pelat toska yang membungkus inti dan menjadi bibir semburan. Membuka saat nyalanya liar.
- **Kulit dan urat**: kulit toska bersisik di sekitar inti, lalu urat amber tipis yang menjalar di cat pesawat.
- **Nyala yang berubah tanpa tulisan**: tidur (inti redup, urat pendek), burner (lidah api keemasan panjang, urat menjalar), liar (kelopak membuka, api meliuk, urat sampai ke seluruh pesawat dan memutih). Lihat `nyala-damar.png`.
- **Jangan dibuat berdenyut pelan.** Denyut pelan hanya milik orang di dalam damar (rahasia Fase 6). Nyala yang liar berkedip cepat dan tidak teratur; saat tidur cahayanya tetap.

## Ketetapan yang diusulkan
| Misi | Pesawat | Ciri | Lembar |
|---|---|---|---|
| 4.1, 4.3 | Alap Damar | Alap Mk II tanpa pelat toska di sayap (dilepas sesudah 3.3). **Hanya mesin kanan** yang diganti inti damar, lebih besar dan lebih panjang dari mesin kiri yang tetap biasa; itu sebabnya jetnya tertarik ke satu sisi. Mulut udara kanan tertutup insang toska bercelah amber. Sirip kecil tambahan di perut kiri melawan tarikan. Sayap yang naik turun, lipatan, dan roda tetap | `acuan-alap-damar.png` |
| 4.2 | Walet Damar | Walet serbu dengan inti memanjang di punggung, menggantikan mulut udara dan nosel lama. Sayap luar merapat ke belakang 36 derajat saat burner menyala, sambungannya selaput toska bersisik yang ikut meregang. Ujung batang ekor berselubung toska. Hidung, misil, kaca, dan motif burung walet tetap | `acuan-walet-damar.png` |
| 4.6 | Rajawali Damar | Rajawali dengan dua mesin dalam diganti inti damar di garpu toska, di depan tepi sayap. Keduanya menunduk 84 derajat untuk turun tegak; dua semburan kecil di bawah ekor menyeimbangkan. Ruang bom ditutup menjadi kabin berjendela, landasan berengsel di bawah ekor turun sampai tanah, roda besar berpasangan. Paruh, kepala putih, sisik bulu, dua mesin luar, dan ekor kipas tetap | `acuan-rajawali-damar.png` |

Berdampingan dengan versi Fase 3: `banding-fase4.png` (kiri Fase 3, kanan Fase 4 dengan burner menyala).

**Catatan untuk cutscene 4.1:** di naskah, inti baru dipasang dan masih "dipeluk kabel dan pipa seadanya" dengan perut jet terbuka. Desain ini adalah keadaan siap terbang. Untuk adegan hanggar, pakai bentuk yang sama dengan panel perut terbuka dan kabel sementara di sekeliling kelopaknya.

## Kalimat prompt
- ALAP DAMAR: `the same charcoal interceptor with cream nose, amber canopy, wide amber-orange bands and two slanted fins with orange tips, no teal plates on the wings; its RIGHT engine is replaced by a larger alien engine: a glowing amber honeycomb core wrapped in six smooth dark teal petal plates, amber light in the gaps between them; the left engine is an ordinary metal petal nozzle; thin glowing amber veins spread from the alien engine over the hull.` Burner: `long golden flame from the right engine only.` Liar: `petals flared open, golden flame whipping sideways, white-gold veins across the whole jet.`
- WALET DAMAR: `the same swallow-painted scout jet with crescent wings and amber canopy, with a long glowing amber core along its spine wrapped in dark teal petal plates, dark teal scales over the wing joints, two pointed teal tail booms.` Burner: `outer wings swept back, golden flame.`
- RAJAWALI DAMAR: `the same white-headed brown kite bomber with a yellow hooked beak, with two inner engines replaced by alien engines: maroon nose cone, amber ring, dark teal petal plates around a glowing amber core, each held between two dark teal fork plates in front of the wing; a row of warm lit round cabin windows.` Mendarat: `inner engines pointing straight down with golden flames, big paired wheels lowered.` Memuat: `ramp under the tail lowered to the ground, highland villagers with bundles and two alpacas walking up.`

## Untuk pemasangan nanti
- `ALAP_DAMAR`, `ALAP_DAMAR_PARKIR` (`alap.ts`), `WALET_DAMAR` (`walet.ts`), `RAJAWALI_DAMAR`, `RAJAWALI_DAMAR_MUAT` (`rajawali.ts`). Dipasang dengan `rakit(uniforms, rancangan)` atau `makeJet`, sama seperti Fase 3.
- `const d = gerakDamar(grup.userData.gerak)`, lalu tiap bingkai `d.ikuti(burnerMenyala, dt)`. Nyala liarnya naik sendiri dalam 7 detik burner dan turun dalam 3,5 detik. `d.angka.uLiar.value` (0 sampai 1) bisa dipakai langsung untuk jumlah titik musuh di radar dan kuatnya tarikan ke kanan di 4.1.
- Alap: `uSayap`, `uLipat`, `uRoda` sama dengan Alap Mk II. Walet: `uSayapLuar`. Rajawali: `uTegak` (mesin menunduk), `uRoda`, `uPintu` (landasan). Tanah di y = `TANAH` (-4,6 m) saat roda turun.
- Lidah apinya bagian dari model, jadi api bawaan `makeJet` perlu dimatikan untuk mesin damar.
- Semua gerak dan api dihitung di shader: satu geometri, jumlah gambar tidak bertambah.
- Segitiga termasuk garis tepi, dalam ribuan: Alap Damar 10; Walet Damar 9,3; Rajawali Damar 21,8 (dengan penduduk 26,8). Lebih berat dari Fase 3 (5,5; 4; 6,8). Kelancaran di HP asli belum diuji.

## Benda Fase 4 yang belum punya desain
Daftar saja, belum dibuat:
- **4.1**: gerbang uji terbang; hanggar di atas es; sungai lava dan semburan uap.
- **4.2**: kapal Cermin (juga dipakai di 4.3, paling penting); pos pengintai di puncak tepui; jet skuadron kedua, enam buah; jet yang membeku di dalam damar.
- **4.4**: pesawat Dr. Leyla Aksoy; balon udara dan keranjangnya; misil manusia tanpa cincin.
- **4.5**: Pipit tua sekolah terbang yang catnya mengelupas; jet pengejar Direktorat; penjara gurun, menara, dan lampu sorot.
- **4.6**: kota batu dan teras tempat mendarat; senapan penjaga lembah; senjata Fajar dan pesawat pembawanya.
