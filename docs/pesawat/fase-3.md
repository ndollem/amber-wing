# Bentuk pesawat dan benda besar, Fase 3

**Usulan, menunggu penilaian pemilik game (2026-12-27).** Belum dipasang di game. Bentuk Fase 1 dan 2 tidak berubah (`README.md`).

Halaman yang bisa diputar: `npm run fase3`, lalu buka `dist-fase3/fase3.html`. Lembar acuan dibuat ulang dengan `node tools/fase3.cjs docs/pesawat`. Urutan di `acuan-skuadron.png` dari kiri: Zainab, Cole, Bayu, Hana, Mateo; baris atas dari depan, baris bawah dari belakang.

"Lima jet dengan lima bentuk berbeda" di 3.1 dibaca sebagai jet empat pilot ditambah Walet ketinggian yang menunggu Bayu.

## Misi 3.1

| Benda | Ketetapan | Lembar acuan |
|---|---|---|
| Lencana skuadron | Lampu minyak amber di cakram nila bertepi emas, di kedua sisi badan setiap jet | semua jet |
| Walet ketinggian (Bayu) | Walet 2.3 tanpa pelampung; sayap luar disambung panjang dan ramping dengan ujung naik; rak perut berisi enam peti obat. Cat burung walet, aksen amber `#ffb03a` | `acuan-walet-tinggi.png` |
| Jet Zainab | Sayap segitiga, mulut udara di hidung dengan kerucut, satu sirip tinggi. Pasir, punggung nila, emas `#ffd766`, motif simpul berlian di sirip | `acuan-zainab.png` |
| Jet Cole | Gempal, sayap lurus, dua mesin di punggung, senapan enam laras di hidung. Dua biru laut `#2f6f94`, hidung dan tanduk krem, ujung sayap merah | `acuan-cole.png` |
| Jet Hana | Ramping, sayap menyapu ke depan, sayap kecil di dekat kokpit, hidung jarum. Putih gading, nila `#3c4a86`, motif ombak | `acuan-hana.png` |
| Jet Mateo | Bulat, sayap lebar di atas badan, ujungnya empat jari bulu, ekor V, dua mesin di bawah sayap. Tambalan cokelat, jingga `#ff8a3c`, kerah putih, pita tenun | `acuan-mateo.png` |
| Meridian | Kapal induk 312 m, pelat abu berbeda-beda, geladak miring, menara di kanan, lampu suar amber di puncak tiang, satu tali bendera | `acuan-meridian.png` |
| Truk konvoi | Enam roda, kabin hijau laut, papan mahkota merah bermotif bunga, terpal krem dengan tanda tambah hijau | `acuan-truk.png` |
| Peti obat | Kotak krem berbingkai kayu, tanda tambah hijau, payung amber terlipat di atasnya | `acuan-peti.png` |

## Misi 3.2 sampai 3.6

Lembar bertampilan ganda punya baris ketiga: bentuk lain dari benda yang sama.

| Misi | Benda | Ketetapan | Lembar acuan |
|---|---|---|---|
| 3.2 | Camar | Perahu terbang 34 m, rentang 38 m. Sayap melengkung seperti camar dengan ujung hitam, paruh kuning bertitik merah, badan putih, perut biru tua. Empat mesin yang bisa menengadah: menengadah untuk mengangkat beban, mendatar untuk terbang. Kabel turun dari kerekan di titik berat. Dua belas tabung suar di tiap sisi | `acuan-camar.png` |
| 3.2 | Bangkai kapal | Satu sayap "Kapal mereka" yang patah, melengkung seperti taring setinggi sekitar 25 m. Toska licin tanpa baut dan las, sarang amber dan sisa inti di patahannya. Di fjord diikat jala; saat diangkat dibelit sabuk ke satu cincin | `acuan-bangkai.png` |
| 3.3 | Alap Mk II | Alap asli utuh dengan loreng yang sama, ditambah sayap depan kecil amber, tangki punggung, misil di ujung sayap, batang penangkal petir, dan dua pita amber di sayap | `acuan-alap2.png` |
| 3.3 | Kereta evakuasi | Putih, hidung panjang, garis amber dan nila, setiap jendela berisi wajah | `acuan-kereta.png` |
| 3.3 | Kapal pengungsi | Feri 94 m: putih, hijau laut, garis amber, dua cerobong jingga, geladak penuh orang, pintu muat di buritan. Perahu nelayan kecil ikut mengangkut | `acuan-feri.png` |
| 3.4, 3.5 | Rajawali | Pengebom 44 m, rentang 52 m, empat mesin. Berwatak elang bondol: kepala putih, badan cokelat merah, paruh kuning di atas hidung kaca, ekor kipas lima bulu, dua sirip. Ruang bom di perut | `acuan-rajawali.png` |
| 3.4 | Bom pembakar | 2,4 m, merah tua, satu pita amber, empat sirip | `acuan-bom.png` |
| 3.6 | Walet serbu | Walet tanpa pelampung: empat misil amber, sepasang senapan perut, sirip kecil di hidung dan perut, pelat pelindung di pipi. Sayap dan catnya tetap | `acuan-walet-serbu.png` |
| 3.6 | Lumbung | Kapal induk mereka, 1,2 km. Toska licin tanpa sudut, perut amber menggembung berisi sarang rapi dengan ribuan bayangan kecil, tiga penopang melingkari perut dengan simpul amber di bawahnya | `acuan-lumbung.png` |

### Kalimat untuk prompt gambar

- LENCANA: `on both sides of the fuselage a round dark indigo badge with a thin gold rim and a glowing amber oil lamp in the middle.`
- WALET KETINGGIAN: `the same slim swallow-painted scout jet (dark blue back with zigzag lower edge, amber canopy, amber accents), no floats, long thin outer wings with upturned amber tips, an open rack under the belly holding six cream medicine crates with green plus signs.`
- ZAINAB: `old delta-wing interceptor, round nose air intake with a dark cone in the centre, one tall swept tail fin, clear canopy; sand-coloured body, indigo spine and tail, gold trims, a gold interlaced diamond motif on the fin, one indigo belly tank with two gold rings.`
- COLE: `stocky ground-attack jet, straight wings with drooped red tips, two big round engines on top of the rear body, twin square tail fins with cream tops, a six-barrel gun sticking out of the nose, clear bubble canopy; two tones of navy blue, cream nose with two cream curved bull horns sweeping back along the sides.`
- HANA: `needle-nosed slim jet with forward-swept wings, small foreplanes beside the cockpit, chin intake, one fin, clear canopy; clean ivory white with a thin indigo line along the body and indigo wave pattern on the wing trailing edges and fin.`
- MATEO: `chubby round jet with broad high wings ending in four finger-like black and white feathers, V-shaped tail, two orange engines under the wings, big clear bubble canopy; warm patchwork of tan and brown panels, orange nose, a white fluffy-looking collar ring behind the cockpit, a woven zigzag band in maroon, orange and teal around the rear body.`
- MERIDIAN: `long aircraft carrier assembled from hull plates of different greys, dark red below the waterline, angled flight deck with white and yellow lines, square island tower on the right side with an amber striped funnel, a big glowing amber beacon on top of the mast, one long rope of many small plain colourful flags from the tower to the stern.` Benderanya polos, jangan meniru bendera negara.
- TRUK: `six-wheeled mountain truck, teal cab, red crown board painted with cream flowers above the windscreen, red flower-painted side boards, ribbed cream canvas cover with a green plus sign, amber headlights.`
- PETI: `cream insulated crate with wooden corner frame, green plus sign on the long sides, an amber parachute pack strapped on top with two dark belts.`

- CAMAR: `large white flying boat with gull-shaped wings and black wingtips, yellow beak-like nose with a small red spot, dark blue boat hull with an amber waterline, round lit windows, clear cockpit, twin tail fins with black tips, two amber wing floats, four engines with big dark propellers that can tilt from forward to straight up.` Tambahkan `propellers tilted up, two cables hanging from the belly` kalau sedang mengangkat.
- BANGKAI: `a broken-off curved fang of smooth teal alien hull, 25 metres tall, no bolts or seams, brown stains, the broken end shows glowing amber honeycomb between teal ribs, wrapped in a cream rope net with small lit floats.`
- ALAP MK II: kalimat ALAP di `README.md`, ditambah `small amber foreplanes beside the intakes, a raised spine, a slim missile on each wingtip, two amber stripes across each wing.`
- KERETA: `white high-speed train with a long smooth nose, one amber stripe and one thin indigo line, warm lit windows full of faces.`
- KAPAL PENGUNGSI: `white and teal ferry with an amber stripe, two orange funnels, orange lifeboats, decks crowded with people; beside it a small teal fishing boat with an orange roof.`
- RAJAWALI: `heavy four-engine bomber painted like a white-headed brown kite: white head with ragged feather edge, red-brown body and wings with feather scallops, yellow hooked beak above a clear glass nose, clear two-seat cockpit, white wing tips, two tail fins with white tips and a five-feather fan tail.`
- BOM: `short fat dark red bomb with one amber band and four grey fins.`
- WALET SERBU: `the same slim swallow-painted scout jet (dark blue back with zigzag lower edge, amber canopy, amber accents), no floats, four slim amber missiles under the wings, twin gun barrels under the belly, small amber fins on the nose.`
- LUMBUNG: `city-sized smooth curved teal alien ship with no windows, a huge bulging translucent amber belly full of neat honeycomb cells with tiny dark shapes inside, held by three giant curved teal ribs that wrap under the belly, a glowing amber knot at the lowest point of each rib.`

## Untuk pemasangan di game
- `src/pesawat/fase3/`: `skuadron.ts`, `walet3.ts`, `benda31.ts`, `besar.ts` (Camar, bangkai, Rajawali), `lain3.ts` (Alap Mk II, kereta, feri, Lumbung). `rakit(uniforms, rancangan)` di `alat.ts` memberi satu grup berisi badan, garis tepi, lencana, dan kaca. Tiap rancangan juga memuat letak mulut mesin (`mesin`) dan ujung sayap (`ujung`) untuk api dan jejak.
- `RAK` di `walet3.ts` adalah letak enam peti; sembunyikan satu per satu saat dijatuhkan, lalu munculkan `PETI_TURUN`.
- Camar: `ENGSEL` adalah letak empat mesin dan `KILI` pangkal kabel. `CAMAR_BADAN` tanpa bilah kalau baling-balingnya mau diputar. `KABEL(panjang)` dan `BANGKAI_GANTUNG` berpangkal di titik nol, jadi tinggal diayun dari pangkalnya.
- Rajawali: `RUANG_BOM` adalah letak delapan bom. Lumbung: `PENOPANG` adalah titik lemah ketiga penopang, dalam meter.
- Kereta: sambung `GERBONG` berulang, jaraknya 25,2 m.
- Segitiga termasuk garis tepi: Zainab 2,3 ribu, Cole 3,8 ribu, Hana 1,7 ribu, Mateo 2,9 ribu, Walet ketinggian dengan peti 4,3 ribu, Meridian 3,2 ribu, truk 2,4 ribu, peti 0,4 ribu, Camar 4,1 ribu, bangkai 4,6 ribu, Alap Mk II 2,3 ribu, kereta tiga gerbong 2,2 ribu, feri 4,1 ribu, Rajawali 4,5 ribu, Walet serbu 2 ribu, Lumbung 11,7 ribu. Pembanding yang sekarang: Alap 1,2 ribu, Pipit 2,1 ribu, pesawat angkut 2,7 ribu. Satu adegan game sekitar 250 ribu.
- Dua belas truk sebaiknya digambar berulang dari satu bentuk (instancing), tanpa garis tepi kalau jauh.
