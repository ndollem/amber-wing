// Lembar 9: Lumbung, kapal induk musuh dari foto udara (bab 17). Isinya sengaja tidak dijelaskan
import { deret, lengkung } from './alat/lukis.mjs'
import { dariGame } from './alat/dari-game.mjs'
import { WARNA, daftarBagian, gambar, hanya, judulKecil, kotakJudul, lembarBaru, nomori, pandang, pasang, penunjukCari, tangan, tigaPandangan } from './alat/susunan.mjs'
const K = 50, kecil = p => p.map(v => v / K), SIMPUL = [[0, -242, -250], [0, -275, 10], [0, -230, 270]].map(kecil)
// bayangan kecil berderet di dalam perut madu
const sarang = (p, r) => { const a = p[0] * K / 14, b = p[2] * K / 12, j = Math.round(b), i = Math.round(a - (j % 2) * 0.5) + (j % 2) * 0.5; return Math.hypot((a - i) * 1.5, b - j) < r }
function lumbung({ cat = true } = {}) {
  return dariGame('lumbung', (r, i) => ({ id: i === 0 ? 'badan' : i === 1 ? 'perut' : r.mat === 2 ? 'simpul' : 'penopang', warna: i === 0 ? '#2f8795' : i === 1 ? '#eda23c' : r.mat === 2 ? '#ffcf6a' : '#24606f', gerak: kecil, bulat: true,
    zona: !cat ? undefined : i === 1 ? [['bayangan', '#6b4030', p => p[1] < -1.35 && sarang(p, 0.31)], ['perut', '#f6bf5a', p => Math.hypot(p[0] / 4.9, (p[2] - 0.2) / 8) < 0.62]] : i === 0 ? [['alur', '#3f9ba3', p => { const a = Math.atan2(p[2], p[0]), f = Math.hypot(p[0], p[2] * 0.75) * K / 205 + 0.1 * Math.sin(a * 3); return f - Math.floor(f) < 0.5 }]] : undefined }))
}
const halus = B => { for (const b of B) { if (['bayangan', 'alur'].includes(b.id) || b.id === 'perut') b.tepiHalus = true; if (b.id === 'alur') b.id = 'badan' } return B }
const l = lembarBaru('Lumbung'), v = pandang({ maju: 28, atas: -27, skala: 7.7 }), G = gambar(halus(lumbung()), v, { gelapkan: 0.35, arsir: false, batas: {} }), O = pasang(l, G, 16, 68, { larang: false })
const isi = nomori(['Terlihat di foto', ['badan', [-8, 0.5, -5], 'Kulit toska'], ['perut', [-3, -3, -3], 'Perut, tembus cahaya'], ['bayangan', [-2, -4, 4], 'Bayangan berderet, ribuan'], ['penopang', [-4, -2, -5], 'Penopang melengkung, tiga'], ['simpul', SIMPUL[0], 'Simpul depan, silang 1'], ['simpul', SIMPUL[1], 'Simpul tengah, silang 2'], ['simpul', SIMPUL[2], 'Simpul belakang, silang 3']])
tigaPandangan(l, lumbung({ cat: false }), 2.05, [12, 14], { m: [1180, 1089, 417], satuan: 'm', faktor: K, bawah: true })
// silang merah Sekar
for (const s of SIMPUL) { const [x, y] = v.ke(s), X = x + O[0], Y = y + O[1]; for (const q of [[[-4.2, -3.6], [-0.6, 0.3], [4.4, 3.5]], [[3.9, -4.0], [0.4, -0.2], [-4.0, 3.9]]]) l.garis(lengkung(q.map(([a, b]) => [X + a, Y + b]), 8), 0.75, { warna: '#a8321f' }) }
// A: seberapa besar
{ judulKecil(l, 'A', 'Seberapa besar', 148, 14.5); const g = gambar(lumbung({ cat: false }), pandang({ maju: 0, atas: 0, skala: 3.0 }), { px: 30, tipis: 0.6, arsir: false, nada: () => '#d9e3dc', batas: { w: 0.15, ws: 0.24 } }), P = pasang(l, g, 150, 18); const y = 47, s = 3.0 / K; l.garis([[150, y], [150 + 1180 * s, y]], 0.16); for (const [x, L, n] of [[150, 44.4, 'Rajawali, 44 m'], [172, 33.9, 'Camar, 34 m'], [192, 10, 'Pipit, 10 m']]) { l.garis([[x, y + 3], [x + L * s, y + 3]], 0.7, { warna: '#a8321f' }); l.teks(n, x, y + 7.4, 6.5) } void P; l.teks('Satu kilometer lebih, dari ujung ke ujung', 150, y + 12.4, 6.8) }
tangan(l, 'Tiga kaki. Tiga silang. Gampang.', 20, 178, 50); tangan(l, 'Isinya apa?', 96, 178, 24)
penunjukCari(l, G, O, hanya(isi), { batas: [10, 10, 224, 170] }); daftarBagian(l, isi); l.teks('Tidak ketemu di foto mana pun', 227, 44, 7.5, { f: 'tebal' }); l.alinea('Mesin. Pintu. Jendela. Apa yang keluar masuk bersama kapal-kapal kecil itu.', 227, 48, 42, 7.2); void WARNA; void deret
kotakJudul(l, 150, 174, 121, { nama: 'LUMBUNG', sub: 'Digambar dari bawah. Semua ukuran perkiraan.', isi: [['Sumber', 'Foto udara dan kamera Bayu', 2.2], ['Gambar', 'Sekar', 1], ['Lembar', '9', 0.7]] }); l.simpan('lumbung')
