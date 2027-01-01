// Lembar 3: Alap, jet akademi (bab 3)
import { campur, deret } from './alat/lukis.mjs'
import { BAHAN, badan, dariGame, garisSayap, jendela, model, sambungan, sayapBuka } from './alat/dari-game.mjs'
import * as I from './alat/isi.mjs'
import { daftarBagian, gambar, hanya, judulKecil, kotakJudul, lembarBaru, nomori, pandang, pasang, penunjukCari, tangan, tigaPandangan } from './alat/susunan.mjs'
const C = { badan: '#c3c5c8', loreng: '#969ba5', ekor: '#f58220', aksen: '#f58220', lampu: '#e8a23a', logam: '#8b88a0', putih: '#f2eef2' }
const D = model('alap'), BD = badan(D, 0), ML = badan(D, 2, 0.8), loreng = p => Math.sin(p[0] * 1.15 + p[2] * 0.62 + 1.3 * Math.sin(p[2] * 0.55 - p[0] * 0.4) + p[1] * 0.9) + 0.5 * Math.sin(p[2] * 1.7 + p[0]) > 0.52
function alap({ buka = true, kaca = true, loreng_ = true } = {}) {
  const JB = jendela(BD, [[[98, -8.75], [150, -8.8], [195, -8.7], [195, -7.2], [150, -7.1], [98, -7.25]], [[128, -6.55], [200, -6.6], [200, -4.0], [170, -3.85], [128, -3.95]], [[84, -1.5], [126, -1.55], [128, 1.9], [104, 2.0], [84, 1.9]]]), JM = jendela(ML, [[[95, -2.95], [150, -3.0], [205, -2.9], [205, -1.75], [150, -1.6], [95, -1.7]], [[70, 0.1], [215, 0.0], [215, 5.0], [170, 5.25], [70, 5.1]]]), dalamMulut = p => p[0] < 0 && ML.jauh(p) < 0.97 && p[2] > -3.55 && p[2] < 6.5, S = sayapBuka(D.potongan[4], [[[0.02, 0.1], [0.24, 0.1], [0.3, 0.45], [0.26, 0.86], [0.02, 0.86]], [[0.42, 0.16], [0.86, 0.18], [0.85, 0.68], [0.42, 0.68]]], { rusuk: [0.3, 0.44, 0.54, 0.64, 0.74, 0.84], tangki: [[0.46, 0.62, 0.24, 0.6]], tembus: true })
  const o = dariGame(D, (r, i) => ({ id: { 0: 'badan', 1: 'kaca', 2: 'mulut', 9: 'mulut', 3: 'nosel', 10: 'nosel', 4: 'sayap', 11: 'sayap', 5: 'ekorDatar', 12: 'ekorDatar', 6: 'sirip', 13: 'sirip', 7: 'ujungEkor', 14: 'ujungEkor' }[i] ?? 'misil', warna: C[BAHAN[r.mat]], warnaDalam: I.W.dalam, kaca: kaca && i === 1, siluet: kaca && i === 1 ? 0.24 : 0,
    jepit: !buka ? undefined : i === 0 ? p => JB.di(p) || (p[2] > -6.3 && p[2] < -2.2 && p[1] > 0.6 && KC.jauh(p) < 1) : i === 2 ? p => JM.di(p) || BD.jauh(p) < 0.97 : i === 4 ? p => S.di(p) || dalamMulut(p) : i === 5 ? dalamMulut : undefined,
    zona: r.mat === 0 && loreng_ ? [['loreng' + i, C.loreng, loreng]] : undefined }))
  for (const b of o) if (b.id.startsWith('loreng')) { b.satu = undefined; b.tepiHalus = true; b.id = { 0: 'badan', 2: 'mulut', 9: 'mulut', 4: 'sayap', 11: 'sayap', 5: 'ekorDatar', 12: 'ekorDatar' }[b.id.slice(6)] ?? 'sirip' }
  for (const b of o) { if (b.id === 'badan') sambungan(b, BD, [-7, -5.0, -2, 0.6, 3.4], [20, 62, 118, 160, 205, 335], { arsir: 0.085 }); if (b.id === 'mulut') for (const s of [b]) sambungan(s, s.S.pusat[0][0] < 0 ? ML : badan(D, 9, 0.8), [-1.3, 1.4, 4.2], [60, 120, 240, 300], { arsir: 0.085 }) }
  for (const b of o) if (b.P && b.id === 'sayap') garisSayap(b, b.P(0, 0, 0)[0] < 0 ? D.potongan[4] : D.potongan[11], { s: [0.36, 0.68], c: [0.1], bilah: [[0.08, 0.5, 0.74], [0.54, 0.95, 0.72]] })
  if (!buka) return o
  o.push(JB.bibir, JM.bibir, ...S.bagian, I.rusuk(BD, [-7.0, -6.6, -5.9, -5.0, -4.1], { dalam: 0.15, jepit: p => p[1] > 0.55 && p[2] > -6.5 }), I.rusuk(BD, [-1.0, 0.2, 1.4], { dalam: 0.16 }), I.rusuk(ML, [-2.5, 0.8, 2.3, 3.8], { dalam: 0.1, luar: 0.04, tebal: 0.05, jepit: p => p[2] > 0 && p[1] > 0.1 && ML.sudut(p) < 168 && p[2] !== 2.3 && false }), I.senta(ML, [188, 205], 0, 5.1, { luar: 0.03, dalam: 0.09 }), I.sekat(BD, -7.05), I.sekat(BD, -3.6))
  // radar di hidung
  o.push(I.putar('radar', I.W.putih, [0, -0.06, 0], [0, 0, 1], [[-8.1, 0.36], [-8.02, 0.3], [-7.95, 0.16], [-7.9, 0.05]], { n: 30 }), I.putar('radar', I.W.baja, [0, -0.05, 0], [0, 0, 1], [[-7.95, 0.14], [-7.55, 0.14], [-7.55, 0.3], [-7.15, 0.3]], { n: 24 }))
  // kokpit
  o.push(I.kotak('lantai', I.W.dalam, [0, 0.1, -5.0], [1.4, 0.05, 2.6]), I.kursi(-4.3, 0.55, 0.78), I.panel(-5.35, 0.95, 0.8, { lebar: 1.0 }), I.tuas(-4.95, 0.13, 0.75), I.kotak('gas', I.W.gelap, [-0.5, 0.6, -4.75], [0.14, 0.22, 0.7]), I.kotak('kotakRadio', I.W.tangki, [-0.3, -0.25, -6.2], [0.55, 0.5, 0.5]), I.kotak('kotakRadio', I.W.gelap, [-0.34, -0.3, -4.9], [0.6, 0.45, 1.3]), I.kabel([[-0.5, 0.0, -6.0], [-0.62, 0.05, -5.6], [-0.7, -0.05, -5.0], [-0.72, 0.0, -4.0]], 0.025, I.W.merah))
  o.push(I.tangki([0, 0.5, 0.2], [1.2, 0.8, 3.1], { id: 'tangki' }))
  // saluran, mesin kiri
  { const s = I.pipa('saluran', I.W.saluran, [[-1.5, 0.05, -3.5], [-1.48, 0, -2.2], [-1.36, 0, -0.8], [-1.2, 0, 0.4]], t => campur(0.5, 0.66, t), { n: 36, halus: 10 }); for (let i = 0; i < 7; i++) { const t = i / 6, z = campur(-3.3, 0.2, t), x = z < -2.2 ? -1.49 : campur(-1.49, -1.21, (z + 2.2) / 2.4), r = campur(0.51, 0.665, t); s.g(deret(41, k => [x + Math.cos(k / 40 * 6.2832) * r, 0.02 + Math.sin(k / 40 * 6.2832) * r, z]), 0.13) } o.push(s) }
  o.push(...I.mesinJet(-1.17, 0, 0.35, 6.1, 0.66)); return o
}
const KC = badan(D, 1)
const l = lembarBaru('Alap'), v = pandang({ maju: 33, atas: 24, skala: 11.6 }), G = gambar(alap(), v, { batas: {} }), O = pasang(l, G, 14, 60, { larang: false })
const isi = nomori(['Badan dan kokpit', ['radar', [0, 0, -8], 'Radar'], ['kotakRadio', [-0.5, -0.2, -6.2], 'Kotak radio'], ['panel', [0, 1, -5.3], 'Panel dan kaca bidik'], ['kaca', [0, 1.6, -5], 'Kaca amber'], ['kursi', [0, 1.2, -4], 'Kursi lontar'], ['kabel', null, 'Kabel listrik'], ['tangki', [-0.5, 0.8, 0.2], 'Tangki badan'], ['badan', [0, 1, 3], 'Loreng abu-abu'],
  'Mesin, dua buah', ['mulut', [-2, 0, -3.3], 'Mulut udara'], ['saluran', [-1.9, 0, -2.3], 'Saluran udara'], ['kipas', null, 'Kipas'], ['kompresor', null, 'Kompresor'], ['ruangBakar', null, 'Ruang bakar'], ['turbin', null, 'Turbin'], ['pipaBahanBakar', null, 'Pipa bahan bakar'], ['nosel', [-1.6, 0, 7.5], 'Nosel'],
  'Sayap dan ekor', ['tiangSayap', null, 'Tiang sayap'], ['rusukSayap', [-5.2, 0.3, 2.8], 'Rusuk sayap'], ['tangkiSayap', null, 'Tangki sayap'], ['misil', [-4.2, -0.2, 1.5], 'Misil latihan, gambar B'], ['ekorDatar', [-3.6, 0, 7.8], 'Ekor datar'], ['sirip', [-2, 2, 6], 'Sirip tegak, dua buah'], ['ujungEkor', [-2.7, 3.8, 7], 'Warna ekor, gambar A']])
tigaPandangan(l, alap({ buka: false, kaca: false, loreng_: false }), 2.55, [12, 14])
// A: empat ekor
judulKecil(l, 'A', 'Yang membedakan hanya ujung ekornya', 148, 14.5)
;[['Raka', '#e0341f'], ['Gilang', '#f2c230'], ['Togar', '#3f93c9'], ['Bayu', '#f58220']].forEach(([n, w], i) => { const g = gambar(alap({ buka: false }).filter(b => ['sirip', 'ujungEkor'].includes(b.id) && b.pos[0] < 0).map(b => { b.warna = b.id === 'ujungEkor' ? w : b.warna; return b }), pandang({ maju: 0, atas: 0, skala: 3.6 }), { px: 30, tipis: 0.7, arsir: false, gelapkan: 0, batas: {} }); pasang(l, g, 148 + i * 18.5, 18); l.teks(n, 155.5 + i * 18.5, 35.5, 7, { rata: 'tengah', f: n === 'Bayu' ? 'tebal' : 'biasa' }) })
// B: misil latihan
{ judulKecil(l, 'B', 'Misil latihan, dibelah', 13, 168); const B = [I.putar('a', C.putih, [0, 0, 0], [0, 0, 1], [[0, 0.02], [0.25, 0.1], [0.6, 0.15], [3.6, 0.15], [3.7, 0.11]], { n: 40, cincin: [[1.5, 0.152], [1.58, 0.152], [2.9, 0.152]], b: { warnaDalam: '#d9d2c2', jepit: p => p[1] > 0.02 && p[2] > 0.35 && p[2] < 3.45 && p[0] < 0.2 && Math.atan2(p[1], -p[0]) > 0.15 && Math.atan2(p[1], -p[0]) < 1.75 } }), I.putar('cat', '#f2c230', [0, 0, 0], [0, 0, 1], [[0.38, 0.09], [0.55, 0.125], [1.45, 0.125]], { n: 30 }), I.putar('pendorong', I.W.panas, [0, 0, 0], [0, 0, 1], [[1.65, 0.12], [3.4, 0.12]], { n: 30, cincin: [[2.1, 0.121], [2.6, 0.121], [3.0, 0.121]] })]; for (const a of [0, 1, 2, 3]) { const q = a * Math.PI / 2 + 0.785, c = Math.cos(q), s = Math.sin(q), f = [[c * 0.14, s * 0.14, 2.95], [c * 0.42, s * 0.42, 3.3], [c * 0.42, s * 0.42, 3.62], [c * 0.14, s * 0.14, 3.6]], w = new (B[0].constructor)('sirip', C.ekor, { siluet: 0 }); w.bidang(f); w.g([...f, f[0]], 0.14); B.push(w) } const g = gambar(B, pandang({ maju: 18, atas: 22, skala: 15 }), { px: 22, batas: {} }); pasang(l, g, 14, 172); l.teks('Hidungnya berisi cat, warnanya warna ekor penembaknya.', 13, 190.8, 6.8) }
tangan(l, 'Yang jingga. Jangan ketukar lagi.', 172, 44, 50)
tangan(l, 'Baru dicuci. Cat kuningnya belum mau hilang.', 76, 184, 50)
penunjukCari(l, G, O, hanya(isi)); daftarBagian(l, isi)
kotakJudul(l, 150, 174, 121, { nama: 'ALAP', sub: 'Jet latih lanjut akademi. Semua orang punya satu.', isi: [['Bengkel', 'Akademi Udara Wirasakti', 2.2], ['Montir', 'Sekar', 1], ['Lembar', '3', 0.7]] })
l.simpan('alap')
