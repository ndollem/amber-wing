// Lembar 1: Pipit, pesawat latih tua Bayu (bab 1 dan 2)
import { Bagian, deret, gambar, pandang } from './alat/lukis.mjs'
import { Lembar } from './alat/lembar.mjs'
import { penunjuk } from './alat/penunjuk.mjs'
import { WARNA, bingkai, daftar, kotakJudul, skala, tangan, ukuran } from './alat/bingkai.mjs'
import { BADAN, KACA1, PIPI, SAYAP, W, ember, pipit } from './pipit-model.mjs'
const l = new Lembar(280, 200); l.lipat = 140; l.judul = 'Pipit'; bingkai(l)
// ---------- gambar utama ----------
const SK = 1000 / 70, v = pandang({ maju: 24, atas: 17, skala: SK }), G = gambar([...pipit(), ...ember()], v), O = [113.5, 99.5]
{ const t = q => { const a = v.ke(q); return [a[0] + O[0], a[1] + O[1]] }, tanah = (x, z, r) => { for (const [d, k] of [[0.02, 1], [0.35, 0.8], [0.7, 0.5]]) { const a = t([x - d, -3.35, z - r * k]), b = t([x - d, -3.35, z + r * k * 1.3]); l.garis([a, b], 0.2) } }; tanah(0, -4.5, 0.9); tanah(-2.65, 1.4, 1.2); tanah(0, 5.5, 0.6) }
l.taruh(G.isi, ...O)
const B = (a, z, d = 0) => BADAN.titik(a, z, d), S = (x, c) => SAYAP(-x, c, 1)
const P = [
  [1, 'hidung', B(150, -6.35), [24, 97], 'Kerucut hidung, cat ungu'],
  [2, 'aki', [-0.7, -0.1, -5.36], [33, 133], 'Aki'],
  [3, 'radio', [-0.6, 0.37, -4.9], [33, 90], 'Radio'],
  [4, 'kawat', B(198, -3.1, -0.14), [88, 135], 'Kawat penahan pelat'],
  [5, 'plester', B(194, -3.62, -0.06), [75, 136], 'Plester penahan kawat'],
  [6, 'tambalan', B(205, -3.3, -0.03), [81.5, 136], 'Tambalan di atas tambalan'],
  [7, 'kabel', [-1.25, 0.37, -2.6], [101, 134], 'Kabel listrik'],
  [8, 'tangkiDepan', [-0.96, -0.1, -2.5], [94.5, 135], 'Tangki bawah lantai'],
  [9, 'rusuk', B(160, -4.0, 0.17), [45, 82], 'Rusuk badan'],
  [10, 'busur', [-0.62, 2.1, -3.37], [58, 66], 'Bingkai kaca, tidak rapat'],
  [11, 'panel1', [-0.45, 1.75, -2.72], [67, 59], 'Panel depan, lihat gambar B'],
  [12, 'kaca1', KACA1.titik(100, -2.6), [78, 57], 'Kaca depan'],
  [13, 'kursi1', [-0.2, 2.1, -1.5], [97, 56], 'Kursi pilot, selalu berderit'],
  [14, 'gas', [-0.8, 1.52, -2.31], [87.5, 56], 'Tuas gas'],
  [15, 'kursi2', [-0.2, 2.1, 0.4], [118, 53], 'Kursi belakang'],
  [16, 'tangki', [-0.3, 1.33, 1.3], [128, 56], 'Tangki utama'],
  [17, 'bibirMulut', PIPI(-1).titik(140, -2.05, 0.06), [105, 140], 'Mulut udara kiri'],
  [18, 'saluran', [-2.1, 0.45, -0.9], [113, 141], 'Saluran udara ke mesin'],
  [19, 'sudu', [-0.5, 0.45, 2.5], [151.8, 62], 'Kompresor, enam baris sudu'],
  [20, 'ruangBakar', [-0.6, 0.55, 3.6], [156, 60], 'Ruang bakar, delapan buah'],
  [21, 'turbin', [-0.5, 0.65, 4.49], [162.5, 56], 'Turbin'],
  [22, 'cincinBakar', [-0.42, 0.42, 5.62], [221.5, 90], 'Cincin api pendorong cadangan'],
  [23, 'botol', [-1.09, 0.06, 5.1], [221, 100], 'Botol pendorong cadangan'],
  [24, 'pipaGas', [-0.4, 0.71, 6.0], [218, 64], 'Pipa gas panas'],
  [25, 'nosel', [-0.85, 0.5, 6.9], [221.5, 79], 'Nosel'],
  [26, 'senta', B(190, 4.0, 0.165), [212, 109], 'Senta, penguat memanjang'],
  [27, 'tangkiOli', [-1.05, -0.38, 2.5], [207, 115], 'Tangki oli'],
  [28, 'tetes', [0, -1.75, 5.5], [205, 122], 'Oli yang menetes'],
  [29, 'ember', [-0.28, -3.1, 5.5], [202, 133], 'Ember'],
  [30, 'sirip', [-0.2, 3.2, 5.6], [170, 38], 'Sirip tegak'],
  [31, 'sirip', [-0.1, 2.9, 6.55], [212, 42], 'Bilah kemudi'],
  [32, 'sirip', [-0.12, 1.98, 6.3], [212, 57], 'Nama pesawat, dalam ejaan lama'],
  [33, 'tiangDepan', S(2.95, 0.2), [128.4, 133.5], 'Tiang sayap'],
  [34, 'tangkiSayap', S(3.5, 0.4), [128.2, 140], 'Tangki sayap'],
  [35, 'rusukSayap', S(5.97, 0.35), [160.5, 145], 'Rusuk sayap'],
  [36, 'kabelKemudi', (p => [p[0], p[1] + 0.11, p[2]])(SAYAP(-5.75, 0.677, 0)), [173.5, 145], 'Kabel bilah guling'],
  [37, ['garisSayap', 'sayap'], S(6.1, 0.88), [181, 145], 'Bilah guling'],
  [38, ['lampuSayap', 'sayap'], [-7.05, -0.6, 1.16], [167, 145], 'Lampu ujung sayap'],
  [39, 'kincir', [-3.57, -1.06, -0.45], [121, 147], 'Kincir kecil'],
  [40, 'banKempis', [-2.96, -2.63, 1.95], [166, 153], 'Ban kiri, kempis'],
  [41, 'kaki', [-0.34, -2.5, -4.5], [38, 142], 'Kaki roda berperedam'],
]
if (process.argv[2] === 'titik') { for (const [n, id, q] of P) { const a = v.ke(q); console.log(n, id, (a[0] + O[0]).toFixed(1), (a[1] + O[1]).toFixed(1), G.siapa(q)) } process.exit() }

penunjuk(l, G, O, P.map(([no, id, di, ke]) => ({ no, id, di, ke })))
// ---------- tiga pandangan ----------
{ const utuh = pipit({ buka: false, dalam: false, roda: false }).filter(b => !['kawat', 'plester'].includes(b.id)), k = 2.55, putih = () => WARNA.kertas, buat = o => gambar(utuh, pandang({ ...o, skala: k }), { nada: putih, px: 30, tipis: 0.62, isi: false, arsir: false })
  const taruh = (g, x, y, nama, dx = 0) => { l.taruh(g.isi.filter(o => o.t !== 'garis' || true), x, y); l.teks(nama, x + dx, g.kotak[3] + y + 2.6, 6.5, { f: 'miring', rata: 'tengah' }) }
  const atas = buat({ arah: [0, 1, 0], atasan: [1, 0, 0] }), samping = buat({ maju: 0, atas: 0 }), depan = buat({ arah: [0, 0, -1] })
  const xa = 31, ya = 30.5; l.taruh(atas.isi, xa, ya); l.teks('Atas', xa - 17, 14.5, 6.5, { f: 'miring' }); ukuran(l, [xa - 7 * k, ya + 20.5], [xa + 7.4 * k, ya + 20.5], '14,4 m')
  const xs = 71, ys = 25; l.taruh(samping.isi, xs, ys); l.teks('Samping', xs - 17, 14.5, 6.5, { f: 'miring' }); ukuran(l, [xs + 21, ys + 1.57 * k], [xs + 21, ys - 4.72 * k], '6,3 m', { tegak: true })
  for (const [y0, y1] of [[ys - 2.95 * k - 2.6, ys - 2.95 * k], [ys + 1.75 * k, ys + 1.75 * k + 2.2]]) l.garis([[xs - 1.95 * k, y0], [xs - 1.95 * k, y1]], 0.3); l.teks('A', xs - 1.95 * k - 2.2, ys - 2.95 * k - 0.9, 6.5, { f: 'tebal' }); l.teks('A', xs - 1.95 * k - 2.2, ys + 1.75 * k + 2.4, 6.5, { f: 'tebal' })
  const xd = 71, yd = 44; l.taruh(depan.isi, xd, yd); l.teks('Depan', xd - 17, 36.5, 6.5, { f: 'miring' }); ukuran(l, [xd - 7.15 * k, yd + 7], [xd + 7.15 * k, yd + 7], '14,3 m'); l.teks('sebelas langkah', xd - 16, yd + 10.6, 7.5, { f: 'tangan', warna: WARNA.catatan }) }
// ---------- potongan A-A ----------
{ const z0 = -1.95, k = 9.6, g = gambar(pipit({ buka: false, dalam: true, roda: false }).filter(b => !['sirip', 'tambalan', 'tulisan', 'siripKecil', 'kawat', 'plester', 'kincir', 'lubangMulut', 'bibirMulut'].includes(b.id)), pandang({ arah: [0, 0, -1], skala: k }), { potong: p => p[2] < z0 || Math.abs(p[0]) > 2.95, px: 18, arsir: false }), x = 93, y = 172
  l.taruh(g.isi, x, y); const f = p => [x - p[0] * -1 * -1, y - p[1] * k], garis = (pts, w) => l.garis(pts.map(p => [x - p[0] * k, y - p[1] * k]), w)
  const badan = deret(181, i => BADAN.titik(i * 2, z0)).filter(p => KACA1.jauh([p[0], p[1], z0]) > 1), i0 = badan.findIndex(p => p[0] < 0), lama = [...badan.slice(i0), ...badan.slice(0, i0)]; garis(lama, 0.45); garis(lama.map(p => { const c = BADAN.di(z0); return [c.x + (p[0] - c.x) * 0.955, c.y + (p[1] - c.y) * 0.955] }), 0.18)
  const kc = deret(181, i => KACA1.titik(i, z0)).filter(p => BADAN.jauh(p) > 1); garis(kc, 0.4); for (const s of [-1, 1]) { garis(deret(181, i => PIPI(s).titik(i * 2, z0)).filter(p => BADAN.jauh(p) > 1).sort((a, b) => Math.atan2(a[1], s * a[0] - 1.2) - Math.atan2(b[1], s * b[0] - 1.2)), 0.45) }
  l.teks('A–A', x - 21.5, 149, 9, { f: 'tebal' }); l.alinea('Potongan di kursi pilot', x - 21.5, 152.4, 13, 6.5, { f: 'miring' }); penunjuk(l, g, [x, y], [[13, 'kursi1', [-0.3, 1.9, z0], [113, 151]], [18, 'saluran', [-1.5, 0.35, z0], [120, 161]], [8, 'tangkiDepan', [-0.6, -0.6, z0], [113, 186]]].map(([no, id, di, ke]) => ({ no, id, di, ke })), { pt: 6.8 }) }
// tanda letak potongan A-A di gambar utama
// ---------- B: panel depan ----------
{ const x = 96, y = 14, w = 32, h = 17; l.teks('B', x - 1, y + 2, 9, { f: 'tebal' }); l.teks('Panel depan', x + 3.2, y + 2, 6.5, { f: 'miring' }); const Y = y + 4; l.poligon([[x, Y + 3], [x + 2, Y], [x + w - 2, Y], [x + w, Y + 3], [x + w, Y + h], [x, Y + h]], '#4a4560', { garis: true, w: 0.3 })
  const jam = (cx, cy, r, sudut, o = {}) => { l.lingkar(cx, cy, r, { isi: '#f2ead6', garis: true, w: 0.28 }); for (let i = 0; i <= 10; i++) { const a = (135 + i * 27) * Math.PI / 180, r0 = r * (i % 5 ? 0.8 : 0.68); l.garis([[cx + Math.cos(a) * r0, cy + Math.sin(a) * r0], [cx + Math.cos(a) * r * 0.92, cy + Math.sin(a) * r * 0.92]], 0.1) } const a = (135 + sudut * 270) * Math.PI / 180; l.garis([[cx - Math.cos(a) * r * 0.2, cy - Math.sin(a) * r * 0.2], [cx + Math.cos(a) * r * 0.74, cy + Math.sin(a) * r * 0.74]], 0.28, { warna: o.warna ?? WARNA.tinta }); l.lingkar(cx, cy, 0.35, { isi: WARNA.tinta }) }
  const g = [[4.2, 4.2, 0.42], [10.2, 4.2, 0.61], [16.2, 4.2, 0], [4.2, 10.2, 0.3], [10.2, 10.2, 0.55], [16.2, 10.2, 0.16]]; for (const [a, b, s] of g) jam(x + a, Y + b, 2.55, s, s === 0 ? { warna: WARNA.catatan } : {}); jam(x + 24.4, Y + 5.2, 3.7, 0.5)
  for (let i = 0; i < 6; i++) { l.lingkar(x + 4 + i * 2.5, Y + 15, 0.78, { isi: '#eda13a', garis: true, w: 0.2 }) } l.poligon([[x + 21.5, Y + 11], [x + 28.5, Y + 11], [x + 28.5, Y + 15.4], [x + 21.5, Y + 15.4]], '#f0c64a', { garis: true, w: 0.25 }); for (let i = 0; i < 3; i++) l.garis([[x + 22.5 + i * 2, Y + 15.4], [x + 24.2 + i * 2, Y + 11]], 0.5); l.kotak(x + 23.5, Y + 15.4, 3, 0.7, { isi: '#a9795f', garis: true, tebal: 0.15 })
  const k = (a, b, X1, Y1) => { l.garis([a, b], 0.16); l.lingkar(...a, 0.34, { isi: WARNA.tinta }) }; let yy = Y + h + 3.4; for (const [h1, s] of [['a', 'Jarum yang menetap di nol'], ['b', 'Lampu misil latihan, enam'], ['c', 'Penutup kuning, pendorong cadangan']]) { l.teks(h1, x, yy, 6.7, { f: 'tebal' }); l.teks(s, x + 2.4, yy, 6.7); yy += 2.9 }
  for (const [h1, a, b] of [['a', x + 19.1, Y + 2.1], ['b', x + 2, Y + 15.9], ['c', x + 30, Y + 13.6]]) l.teks(h1, a, b, 7, { f: 'tebal', warna: '#f7f0de', rata: 'tengah' }) }
// ---------- C: tambalan ----------
{ const x = 13, y = 166; l.teks('C', x - 1, y - 4, 9, { f: 'tebal' }); l.teks('Irisan tambalan samping', x + 2.4, y - 4, 6.5, { f: 'miring' }); const lap = (x0, x1, y0, t, w, n) => { l.kotak(x0, y0, x1 - x0, t, { isi: w, garis: true, tebal: 0.25 }); for (let q = x0 + n; q < x1 - 0.2; q += n) l.garis([[q, y0 + t], [Math.min(q + t * 0.8, x1), y0]], 0.09) }
  lap(x, x + 46, y + 8, 2.2, W.badan, 1.2); lap(x + 7, x + 39, y + 5.8, 2.2, W.tambal, 0.9); lap(x + 14, x + 31, y + 3.6, 2.2, '#c9c5bf', 0.9)
  const paku = (px, y0, y1) => { l.poligon(deret(13, i => [px + Math.cos(Math.PI + i / 12 * Math.PI) * 1.3, y0 + Math.sin(Math.PI + i / 12 * Math.PI) * 1.1]), W.mesin, { garis: true, w: 0.2 }); l.kotak(px - 0.55, y0, 1.1, y1 - y0, { isi: W.mesin, garis: true, tebal: 0.2 }); l.poligon(deret(13, i => [px + Math.cos(i / 12 * Math.PI) * 1.2, y1 + Math.sin(i / 12 * Math.PI) * 0.9]), W.mesin, { garis: true, w: 0.2 }) }; for (const px of [10, 36]) paku(x + px, y + 5.8, y + 10.2); for (const px of [16.5, 28.5]) paku(x + px, y + 3.6, y + 10.2)
  const kw = deret(40, (_, t) => [x + 3 + t * 40, y + 8 - Math.sin(t * Math.PI) ** 0.5 * 6.2]); l.garis(kw, 0.75); l.garis(kw, 0.42, { warna: '#e9b679' }); l.poligon([[x + 18.5, y + 0.6], [x + 26.5, y + 0.6], [x + 26.5, y + 1.4], [x + 18.5, y + 1.4]], '#fffaf0', { garis: true, w: 0.2 })
  const tj = (a, b, s, r = 'kiri') => { l.garis([a, b], 0.14); l.lingkar(...a, 0.3, { isi: WARNA.tinta }); l.teks(s, b[0] + (r === 'kiri' ? 0.8 : 0), b[1] + 0.8, 6.7, { rata: r }) }
  tj([x + 24, y + 1], [x + 30, y - 1.2], 'plester'); tj([x + 40, y + 4.6], [x + 44, y + 1.6], 'kawat'); tj([x + 22.5, y + 4.7], [x + 22.5, y + 14.4], ''); l.teks('tambalan kedua', x + 22.5, y + 16.8, 6.7, { rata: 'tengah' }); tj([x + 37.8, y + 7], [x + 42, y + 14], ''); l.teks('tambalan', x + 43, y + 16.8, 6.7, { rata: 'tengah' }); tj([x + 2.4, y + 9], [x + 2.4, y + 14.4], ''); l.teks('kulit badan', x + 0, y + 16.8, 6.7) }
// ---------- daftar, catatan, kotak judul ----------
{ const u = Object.fromEntries(P.map(p => [p[0], [p[0], p[4]]])), ambil = (...n) => n.map(i => u[i]); daftar(l, 227, 11.2, 44.5, ['Badan dan kokpit', ...ambil(1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16), 'Mesin', ...ambil(17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29), 'Sayap, ekor, dan roda', ...ambil(30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41)], { batas: 168 }) }
tangan(l, 'Jangan ditahan lama-lama. Baut-bautnya nggak aku jamin.', 151, 17, 28, 9)
tangan(l, 'Embernya jangan dipindah.', 197, 143, 24, 8.5)
kotakJudul(l, 150, 174, 121, { nama: 'PIPIT', sub: 'Pesawat latih dua kursi. Tinggal satu di seluruh negeri.', isi: [['Bengkel', 'Akademi Udara Wirasakti', 2.2], ['Montir', 'Sekar', 1], ['Lembar', '1', 0.7]] })
skala(l, 13, 56, 2.55, 5); tangan(l, 'Hitunganku, mesin ini mati di tikungan ketiga.', 170, 163, 44, 8.6)
l.simpan('pipit')
