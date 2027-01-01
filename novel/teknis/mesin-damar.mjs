// Lembar 9: Mesin Damar di ekor Alap (bab 18)
import { campur, deret, gambar, pandang } from './alat/lukis.mjs'
import { Lembar } from './alat/lembar.mjs'
import { penunjuk } from './alat/penunjuk.mjs'
import { WARNA, bingkai, daftar, kotakJudul, tangan } from './alat/bingkai.mjs'
import * as M from './mesin-damar-model.mjs'
const { C, Y0, Z0, PJ, R0 } = M, l = new Lembar(280, 200); l.lipat = 140; l.judul = 'Mesin Damar'; bingkai(l)
// ---------- gambar utama: semua bagian ditarik sepanjang sumbunya ----------
const MUNDUR = { dudukan: 1.75, inti: 3.25, kelopak: 9.3, mulut: 11.35 }, v = pandang({ maju: -26, atas: 20, skala: 11.3 })
const G = gambar([...M.rumah(), ...M.geser([...M.dudukan(), ...M.sabuk()], MUNDUR.dudukan), ...M.geser(M.inti(), MUNDUR.inti), ...M.geser(M.kelopak(), MUNDUR.kelopak), ...M.geser(M.mulut(), MUNDUR.mulut)], v), O = [10.5 - G.kotak[0], 82 - G.kotak[1]]
{ const t = q => { const a = v.ke(q); return [a[0] + O[0], a[1] + O[1]] }; l.garis([t([0, -0.3, 0.2]), t([0, Y0, 22])], 0.14, { putus: [3, 0.8, 0.5, 0.8] }) } // sumbu
l.taruh(G.isi, ...O)
const rad = Math.PI / 180, IN = (a, t, d = 0) => { const r = M.gendut(t) * R0 * 0.93 - d; return [Math.cos(a * rad) * r, Y0 + Math.sin(a * rad) * r, Z0 + t * PJ + MUNDUR.inti] }, RM = (a, z, d = 0) => { const q = M.diRumah(z); return [Math.cos(a * rad) * (q[2] - d), q[1] + Math.sin(a * rad) * (q[3] - d), z] }, KL = (i, u, t, d = false) => { const p = M.titikKelopak(i, u, t, d); return [p[0], p[1], p[2] + MUNDUR.kelopak] }
const r1 = M.jariKelopak(0.06) + 0.1, r2 = M.jariKelopak(0.3) + 0.13, DZ = Z0 + MUNDUR.dudukan, DD = (a, r, z) => [Math.cos(a) * r, Y0 + Math.sin(a) * r, DZ + z]
const TAU = Math.PI * 2, lengan = i => (i + 0.5) / 8 * TAU + 0.1
const P = [
  [1, 'rumah', RM(160, 5.0), [48, 76], 'Rumah mesin, di ekor Alap'],
  [2, 'saluran', [-1.3, -0.1, 2.4], [28, 76], 'Saluran dari mulut udara'],
  [3, 'ruangTemu', [-1.05, 0.15, 3.8], [38, 76], 'Ruang temu kedua saluran'],
  [4, 'bilah', [0.84, -0.46, 4.39], [61, 77], 'Bilah pengarah udara'],
  [5, 'rusuk', RM(165, 2.08, 0.19), [18, 77], 'Rusuk ekor'],
  [6, 'gelang', DD(1.75, r1 + 0.12, 0.06 * PJ + 0.1), [72, 77], 'Gelang penjepit, dua buah'],
  [7, 'lengan', DD(lengan(3), (r1 + r2) / 2 + 0.2, 0.18 * PJ + 0.1), [73, 133], 'Lengan dudukan'],
  [8, 'karet', DD(lengan(1), r2 - 0.02, 0.3 * PJ + 0.2), [91, 76], 'Bantalan karet'],
  [9, 'baut', DD(lengan(3), r1 + 0.1, 0.06 * PJ - 0.45), [59, 123], 'Baut dudukan'],
  [10, 'peraba', DD((5 + 0.2) / 12 * TAU, r2 + 0.1, 0.3 * PJ + 0.34), [80, 134], 'Peraba, dua belas buah'],
  [11, 'kabel', DD((6 + 0.2) / 12 * TAU + 0.08, r1 + 0.12, 0.06 * PJ - 0.35), [66, 129], 'Kabel ke panel uji'],
  [12, 'sabuk', DD(2.2, M.jariKelopak(0.46) + 0.09, 0.44 * PJ + 0.1), [100, 77.5], 'Ikat pinggang'],
  [13, 'inti', IN(150, 0.86), [128, 93], 'Inti damar'],
  [14, 'dinding', IN(150, 0.2, 0.15), [108.5, 78.5], 'Dinding sarang'],
  [15, 'madu', IN(150, 0.5, 0.3), [117, 82], 'Isi inti, berputar pelan'],
  [16, 'kelopak', KL(3, 0, 0.35), [161, 92], 'Kelopak, delapan lembar'],
  [17, 'kelopak', KL(4, 0, 0.62), [179, 144], 'Sisik kelopak'],
  [18, 'kelopak', KL(3, 0, 1.12), [198, 108], 'Ujung kelopak, bibir semburan'],
  [19, 'cincinMulut', [Math.cos(2.3) * R0 * 0.71, Y0 + Math.sin(2.3) * R0 * 0.71, Z0 + PJ - 0.15 + MUNDUR.mulut], [208.5, 103], 'Cincin mulut semburan'],
  [20, 'semburan', [-0.2, Y0, Z0 + PJ + 0.03 + MUNDUR.mulut], [221, 110], 'Semburan'],
]
if (process.argv[2] === 'titik') { console.log(G.kotak, O); for (const [n, id, q] of P) { const a = v.ke(q); console.log(n, id, (a[0] + O[0]).toFixed(1), (a[1] + O[1]).toFixed(1), G.siapa(q)) } process.exit() }

penunjuk(l, G, O, P.map(([no, id, di, ke]) => ({ no, id, di, ke })))
// ---------- letak di pesawat ----------
{ const vj = pandang({ maju: -32, atas: 24, skala: 4.5 }), g = gambar(M.garisJet(M.jet(), vj.C), vj, { px: 24 }), x = 18 - g.kotak[0], y = 15 - g.kotak[1]; l.taruh(g.isi, x, y); l.teks('Letak di Alap', 12, 14, 6.8, { f: 'miring' }) }
// ---------- B: tiga keadaan ----------
{ l.teks('B', 148, 14.5, 9, { f: 'tebal' }); l.teks('Kelopak dari belakang, dan lidah apinya', 151.4, 14.5, 6.8, { f: 'miring' }); const isi = [[0, 0, 'Tidur', 'Inti redup, kelopak rapat.'], [1, 0, 'Burner', 'Api emas, kelopak merenggang.'], [1, 1, 'Liar', 'Burner terlalu lama. Kelopak terbuka lebar.']]
  isi.forEach(([d, q, nama, ket], i) => { const y = 28.5 + i * 21.5, S = [...M.inti({ potong: false }), ...M.kelopak({ damar: d, liar: q, sisik: false }), ...M.mulut()], a = gambar(S, pandang({ arah: [0, 0, 1], skala: 5.4 }), { px: 24, tipis: 0.75 }), b = gambar([...M.inti({ potong: false, sarang: false }), ...M.kelopak({ damar: d, liar: q, sisik: false }), ...M.mulut(), ...(d ? M.api({ damar: d, liar: q }).slice(0, 1) : [])], pandang({ maju: 0, atas: 0, skala: 2.45 }), { px: 34, tipis: 0.65, batas: { w: 0.14, ws: 0.18, lompat: q ? 99 : undefined } }); l.taruh(a.isi, 158, y - 0.75); l.taruh(b.isi, 172 - b.kotak[0], y + 2.6); l.teks(nama, 172, y - 5.8, 7.6, { f: 'tebal' }); l.alinea(ket, 181.5, y - 5.8, 42, 6.7) }) }
// ---------- A: potongan memanjang ----------
{ const S = 9.9, x = z => 14 + (z - 1.2) * S, y = r => 170.5 - r * S, garis = (f, z0, z1, w, o) => l.garis(deret(60, (_, t) => { const z = campur(z0, z1, t); return [x(z), y(f(z))] }), w, o), pita = (f, g, z0, z1, warna, w = 0.24, rapat = 0) => { const a = deret(60, (_, t) => { const z = campur(z0, z1, t); return [x(z), y(f(z))] }), b = deret(60, (_, t) => { const z = campur(z1, z0, t); return [x(z), y(g(z))] }); l.poligon([...a, ...b], warna, { garis: true, w }); for (let z = z0 + rapat; rapat && z < z1; z += rapat) l.garis([[x(z), y(f(z))], [x(Math.min(z1, z + rapat * 0.6)), y(g(Math.min(z1, z + rapat * 0.6)))]], 0.1) }
  l.teks('A', 13, 147.5, 9, { f: 'tebal' }); l.teks('Potongan memanjang', 16.4, 147.5, 6.8, { f: 'miring' })
  const t = z => (z - Z0) / PJ, j = z => M.gendut(Math.min(0.97, t(z))) * R0 * 0.93
  l.poligon([...deret(50, (_, q) => [x(campur(1.2, 5.25, q)), y(M.diRumah(campur(1.2, 5.25, q))[3] + M.diRumah(campur(1.2, 5.25, q))[1] - Y0 - 0.07)]), ...deret(50, (_, q) => [x(campur(5.25, 1.2, q)), y(-M.diRumah(campur(5.25, 1.2, q))[3] + M.diRumah(campur(5.25, 1.2, q))[1] - Y0 + 0.07)])], '#dfe3e2')
  for (const s of [1, -1]) pita(z => { const q = M.diRumah(z); return q[1] - Y0 + s * q[3] }, z => { const q = M.diRumah(z); return q[1] - Y0 + s * (q[3] - 0.11) }, 1.2, 5.3, C.badan, 0.28, 0.16)
  // udara masuk
  for (const r of [-0.62, -0.2, 0.22]) { const p = deret(40, (_, q) => [x(campur(1.35, 3.7, q)), y(campur(r - 0.12, r * 1.5 + 0.12, q * q * (3 - 2 * q)))]); l.garis(p, 0.28, { warna: '#3c6f8c' }); const e = p.at(-1), d = p.at(-4), a = Math.atan2(e[1] - d[1], e[0] - d[0]); l.poligon([[e[0] + Math.cos(a) * 1.5, e[1] + Math.sin(a) * 1.5], [e[0] + Math.cos(a + 2.4) * 1, e[1] + Math.sin(a + 2.4) * 1], [e[0] + Math.cos(a - 2.4) * 1, e[1] + Math.sin(a - 2.4) * 1]], '#3c6f8c') }
  for (const s of [1, -1]) { { const q = z => { const h = M.diRumah(z); return s > 0 ? Math.min(1.14, h[1] - Y0 + h[3] - 0.13) : -Math.min(1.14, h[3] - h[1] + Y0 - 0.13) }; pita(q, z => q(z) - s * 0.06, 3.45, 4.72, '#c5cdd2', 0.2) }; l.poligon([[x(4.3), y(s * 0.28)], [x(4.6), y(s * 0.28)], [x(4.6), y(s * 1.02)], [x(4.3), y(s * 1.0)]], C.baja, { garis: true, w: 0.22 }); for (const q of [0.5, 0.75, 1]) l.garis([[x(4.3), y(s * q)], [x(4.6), y(s * (q - 0.1))]], 0.1) } l.poligon([[x(3.95), y(0)], [x(4.07), y(0.2)], [x(4.35), y(0.3)], [x(4.6), y(0.3)], [x(4.6), y(-0.3)], [x(4.35), y(-0.3)], [x(4.07), y(-0.2)]], C.baja, { garis: true, w: 0.22 })
  // inti: isi, lalu dinding sarang
  const z0 = Z0 + 0.02, z1 = Z0 + 0.97 * PJ, dlm = z => j(z) - 0.3; l.poligon([...deret(50, (_, q) => [x(campur(z0 + 0.25, z1 - 0.25, q)), y(dlm(campur(z0 + 0.25, z1 - 0.25, q)))]), ...deret(50, (_, q) => [x(campur(z1 - 0.25, z0 + 0.25, q)), y(-dlm(campur(z1 - 0.25, z0 + 0.25, q)))])], C.madu, { garis: true, w: 0.2 })
  for (let k = 0; k < 7; k++) { const a = (k - 3) / 3.6; l.garis(deret(70, (_, q) => { const z = campur(z0 + 0.45, z1 - 0.45, q); return [x(z), y(dlm(z) * (a * 0.8 + Math.sin(q * 7 + k * 0.9) * 0.13))] }), k % 2 ? 0.16 : 0.34, { warna: k % 2 ? '#b87424' : '#d08a2c' }) }
  for (const s of [1, -1]) { pita(z => s * j(z), z => s * dlm(z), z0, z1, C.damar, 0.26); for (let z = z0 + 0.3; z < z1 - 0.2; z += 0.312) l.garis([[x(z), y(s * j(z))], [x(z), y(s * dlm(z))]], 0.2) } for (const [a, b] of [[z0, z0 + 0.25], [z1 - 0.25, z1]]) { const h = Math.min(dlm(a), dlm(b)); l.poligon([[x(a), y(h)], [x(b), y(h)], [x(b), y(-h)], [x(a), y(-h)]], C.damar, { garis: true, w: 0.2 }); for (let q = -h + 0.3; q < h; q += 0.31) l.garis([[x(a), y(q)], [x(b), y(q)]], 0.18) }
  // lidah api saat tidur, lalu kelopak dan cincin mulut
  for (const [k, c] of [[1, C.api1], [0.55, C.api2]]) l.poligon([...deret(30, (_, q) => [x(Z0 + PJ + q * 2.1 * (0.5 + k / 2)), y(k * 0.56 * (1 + 0.3 * Math.sin(q * 3.1)) * (1 - q) ** 0.75)]), ...deret(30, (_, q) => [x(Z0 + PJ + (1 - q) * 2.1 * (0.5 + k / 2)), y(-k * 0.56 * (1 + 0.3 * Math.sin((1 - q) * 3.1)) * q ** 0.75)])], c, { garis: '#a8541c', w: 0.18 })
  for (const s of [1, -1]) pita(z => s * (M.jariKelopak(t(z)) + 0.045 * R0), z => s * (M.jariKelopak(t(z)) - 0.07 * R0), Z0 + 0.02 * PJ, Z0 + 1.22 * PJ, C.toska, 0.26, 0.2)
  const E = Z0 + PJ, R = R0 * 0.72; for (const s of [1, -1]) { l.poligon([[x(E - 0.36), y(s * R)], [x(E), y(s * R * 0.96)], [x(E), y(s * R * 0.8)], [x(E - 0.1), y(s * R * 0.8)], [x(E - 0.36), y(s * R * 0.9)]], C.gelap, { garis: true, w: 0.2 }) } l.poligon([[x(E - 0.05), y(R * 0.8)], [x(E + 0.04), y(R * 0.74)], [x(E + 0.04), y(-R * 0.74)], [x(E - 0.05), y(-R * 0.8)]], C.putih, { garis: true, w: 0.18 })
  // dudukan dan sabuk
  for (const s of [1, -1]) { const k = (z, r, w, h, warna) => l.poligon([[x(z), y(s * r)], [x(z + w), y(s * r)], [x(z + w), y(s * (r + h))], [x(z), y(s * (r + h))]], warna, { garis: true, w: 0.2 }), a = Z0 + 0.06 * PJ, b = Z0 + 0.3 * PJ; k(b - 0.05, r2 - 0.1, 0.29, 0.11, C.karet); k(a, r1, 0.16, 0.12, C.baja); k(b, r2, 0.16, 0.12, C.baja); l.poligon([[x(a + 0.05), y(s * (r1 + 0.12))], [x(a + 0.05), y(s * (r1 + 0.22))], [x(b + 0.1), y(s * (r2 + 0.22))], [x(b + 0.1), y(s * (r2 + 0.12))]], C.baja, { garis: true, w: 0.2 }); k(Z0 + 0.44 * PJ, M.jariKelopak(0.46) + 0.06, 0.24, 0.06, C.sabuk) }
  l.garis([[x(1.0), y(0)], [x(11.9), y(0)]], 0.13, { putus: [3, 0.8, 0.5, 0.8] })
  const tunjuk = (no, z, r, X, Yy) => { const A = [x(z), y(r)], B = [x(X), Yy], d = Math.hypot(B[0] - A[0], B[1] - A[1]), e = [B[0] - (B[0] - A[0]) / d * 1.9, B[1] - (B[1] - A[1]) / d * 1.9]; l.garis([A, e], 0.45, { warna: WARNA.kertas }); l.garis([A, e], 0.16); l.lingkar(...A, 0.5, { isi: WARNA.kertas }); l.lingkar(...A, 0.33, { isi: WARNA.tinta }); l.teks(no, B[0], B[1] + 0.9, 6.8, { f: 'tebal', rata: 'tengah' }) }
  tunjuk('1', 3.6, M.diRumah(3.6)[1] - Y0 + M.diRumah(3.6)[3] - 0.05, 3.4, 152.6); tunjuk('3', 3.75, 0.72, 4.15, 151.4); tunjuk('4', 4.45, 0.85, 4.95, 150.6); tunjuk('6', Z0 + 0.3 * PJ + 0.08, r2 + 0.06, 6.0, 150); tunjuk('12', Z0 + 0.44 * PJ + 0.12, M.jariKelopak(0.46) + 0.09, 7.0, 150); tunjuk('14', 7.9, j(7.9) - 0.15, 8.0, 150.6); tunjuk('15', 7.3, -0.35, 7.6, 190.2); tunjuk('16', 8.7, M.jariKelopak(t(8.7)) * 1, 9.1, 152); tunjuk('19', E - 0.2, -R * 0.95, 9.6, 187); tunjuk('20', E + 0.55, 0.25, 11.0, 158) }
// ---------- C: jarum panel uji ----------
{ const x = 151, y = 149; l.teks('C', x - 3, y + 0.6, 9, { f: 'tebal' }); l.teks('Dua belas jarum di panel uji', x + 0.4, y + 0.6, 6.8, { f: 'miring' }); const acak = [-52, 38, -20, 61, 12, -66, 30, -34, 55, -8, 44, -58]
  for (const [b, diam, ket] of [[0, false, 'Sejak pagi'], [1, true, 'Bayu tiga langkah dari mesin']]) { const Y = y + 5.6 + b * 10.6; for (let i = 0; i < 12; i++) { const X = x + 2.6 + i * 5.9; l.lingkar(X, Y, 2.45, { isi: '#fffaf0', garis: true, w: 0.24 }); for (let k = -3; k <= 3; k++) { const a = (-90 + k * 32) * Math.PI / 180; l.garis([[X + Math.cos(a) * 1.85, Y + Math.sin(a) * 1.85], [X + Math.cos(a) * 2.2, Y + Math.sin(a) * 2.2]], 0.1) } for (const [g, w, c] of diam ? [[0, 0.3, WARNA.tinta]] : [[-13, 0.1, '#b9a9a0'], [13, 0.1, '#b9a9a0'], [0, 0.28, WARNA.catatan]]) { const a = (-90 + (diam ? 0 : acak[i]) + g) * Math.PI / 180; l.garis([[X - Math.cos(a) * 0.5, Y + 0.5 - Math.sin(a) * 0.5], [X + Math.cos(a) * 2, Y + 0.5 + Math.sin(a) * 2]], w, { warna: c }) } l.lingkar(X, Y + 0.5, 0.3, { isi: WARNA.tinta }) } l.teks(ket, x + 0.2, Y + 5.2, 6.7) } }
// ---------- daftar, catatan, kotak judul ----------
{ const u = Object.fromEntries(P.map(p => [p[0], [p[0], p[4]]])), a = (...n) => n.map(i => u[i]); daftar(l, 227, 11.2, 44.5, ['Ekor pesawat', ...a(1, 2, 3, 4, 5), 'Dudukan, buatan bengkel', ...a(6, 7, 8, 9, 10, 11, 12), 'Inti dan kelopak', ...a(13, 14, 15, 16, 17, 18, 19, 20)], { batas: 90 }) }
tangan(l, 'Bunyinya kayak orang ramai ngobrol di rumah sebelah.', 104, 60, 29, 8.6); tangan(l, 'Jangan dilawan. Dibujuk.', 228, 94, 32, 9.5)
// ---------- D: sel sarang dari dekat ----------
{ const vs = pandang({ arah: [-0.55, 0.42, -1], skala: 6.3 }), g = gambar(M.sel(), vs, { px: 20 }), x = 249 - (g.kotak[0] + g.kotak[2]) / 2, y = 140 - (g.kotak[1] + g.kotak[3]) / 2; l.taruh(g.isi, x, y); l.teks('D', 228, 118, 9, { f: 'tebal' }); l.teks('Sel sarang dari dekat', 231.6, 118, 6.8, { f: 'miring' }); l.teks('Apa isinya, belum ada yang tahu.', 228, 161.5, 6.7) }
kotakJudul(l, 150, 174, 121, { nama: 'MESIN DAMAR', sub: 'Satu inti menggantikan kedua mesin lama Alap.', isi: [['Tempat', 'Hanggar uji, Islandia', 1.7], ['Asal inti', 'Bangkai Lumbung', 1.5], ['Montir', 'Sekar', 0.8], ['Skala', 'tanpa', 0.7], ['Lembar', '9', 0.6]] })
l.simpan('mesin-damar')
