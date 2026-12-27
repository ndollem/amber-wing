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

## Untuk pemasangan di game
- `src/pesawat/fase3/`: `skuadron.ts`, `walet3.ts`, `benda31.ts`. `rakit(uniforms, rancangan)` di `alat.ts` memberi satu grup berisi badan, garis tepi, lencana, dan kaca. Tiap rancangan juga memuat letak mulut mesin (`mesin`) dan ujung sayap (`ujung`) untuk api dan jejak.
- `RAK` di `walet3.ts` adalah letak enam peti; sembunyikan satu per satu saat dijatuhkan, lalu munculkan `PETI_TURUN`.
- Segitiga termasuk garis tepi: Zainab 2,3 ribu, Cole 3,8 ribu, Hana 1,7 ribu, Mateo 2,9 ribu, Walet ketinggian dengan peti 4,3 ribu, Meridian 3,2 ribu, truk 2,4 ribu, peti 0,4 ribu. Pembanding yang sekarang: Alap 1,2 ribu, Pipit 2,1 ribu, pesawat angkut 2,7 ribu. Satu adegan game sekitar 250 ribu.
- Dua belas truk sebaiknya digambar berulang dari satu bentuk (instancing), tanpa garis tepi kalau jauh.
