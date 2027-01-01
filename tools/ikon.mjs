// Ikon aplikasi berlatar senja: node tools/ikon.mjs [--uji <folder>]
// Lambangnya ikon resmi (android/ikon/android-foreground.svg, disalin tools/logo.py), bentuk dan warnanya tidak diubah; yang ditambahkan garis tepi biru malam seperti logo di dalam game, dan latar gradasi senja bergaya pixel.
// Hasil: ikon tab dan iPhone di src/logo/, ikon toko dan maskable di android/ikon/, ikon dan gambar pembuka Android di android/app/src/main/res/.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import sharp from 'sharp'
const akar = new URL('..', import.meta.url).pathname, uji = process.argv.indexOf('--uji'), baca = f => readFileSync(join(akar, f), 'utf8')
const N = 108, MALAM = [5, 13, 46]
/** dari atas ke cakrawala: biru malam, ungu, lalu bara senja di bawah lambang. Warna dari palet langit game */
const SENJA = ['#14133a', '#241a4d', '#3a2260', '#55296b', '#74306c', '#953a66', '#b54a5b', '#d1614d'], BATAS = [0, 16, 30, 42, 53, 62, 70, 77]
const MATAHARI = [54, 82, 17]
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
/** satu kisi 108 x 108, sama dengan satuan ikon Android. Dibesarkan tanpa dihaluskan */
function latar() {
  const a = Buffer.alloc(N * N * 3)
  // punggung bukit dan pucuk cemara di kaki ikon, hanya siluet
  const bukit = x => 88 - Math.round(5 * Math.sin((x - 8) / 17) + 3 * Math.sin(x / 7 + 2)), cemara = x => { let t = 0; for (const [c, h] of [[22, 7], [29, 10], [35, 6], [74, 8], [81, 11], [87, 7]]) t = Math.max(t, h - Math.abs(x - c) * 2.4); return Math.max(0, Math.round(t)) }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let i = BATAS.findLastIndex(b => y >= b); const lanjut = BATAS[i + 1] ?? N, k = (y - BATAS[i]) / (lanjut - BATAS[i]); if (i < SENJA.length - 1 && k > 0.35 && (k - 0.35) / 0.65 > (bayer[(y % 4) * 4 + (x % 4)] + 0.5) / 16) i++
    let c = rgb(SENJA[i]); const r = Math.hypot(x + 0.5 - MATAHARI[0], y + 0.5 - MATAHARI[1]) / MATAHARI[2]
    if (r < 1) c = rgb(y > 77 && (y - 77) % 4 < 1 + (y > 82 ? 1 : 0) ? '#d4683f' : '#f5a04e'); else if (r < 1.35 && (1.35 - r) / 0.35 > (bayer[(y % 4) * 4 + (x % 4)] + 0.5) / 16) c = rgb('#e57f4e')
    const g = bukit(x) - cemara(x); if (y >= g) c = rgb(y > g + 9 ? '#14133a' : '#2a1740')
    a.set(c, (y * N + x) * 3)
  }
  return sharp(a, { raw: { width: N, height: N, channels: 3 } }).png().toBuffer()
}
/** lambang resmi + garis tepi biru malam di belakangnya; sisi = ukuran akhir */
async function lambang(sisi, { skala = 1, tepi = 0.9 } = {}) {
  const S = 1024, g = await sharp(Buffer.from(baca('android/ikon/android-foreground.svg'))).resize(S, S).ensureAlpha().raw().toBuffer(), o = Buffer.alloc(S * S * 4), r = Math.round((tepi * S) / N), isi = new Uint8Array(S * S)
  for (let i = 0; i < S * S; i++) isi[i] = g[i * 4 + 3] > 110 ? 1 : 0
  // pelebaran kotak, dua arah bergantian, ditambah bayangan pendek ke bawah
  const mendatar = new Uint8Array(S * S); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (isi[y * S + x]) for (let d = Math.max(0, x - r); d <= Math.min(S - 1, x + r); d++) mendatar[y * S + d] = 1
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (mendatar[y * S + x]) for (let d = Math.max(0, y - r); d <= Math.min(S - 1, y + r * 2); d++) o.set([...MALAM, 255], (d * S + x) * 4)
  const dasar = sharp(o, { raw: { width: S, height: S, channels: 4 } }).composite([{ input: g, raw: { width: S, height: S, channels: 4 } }]), penuh = await dasar.png().toBuffer(), ke = Math.round(sisi * skala)
  const kecil = await sharp(penuh).resize(ke, ke, { kernel: 'lanczos3' }).png().toBuffer(); if (ke === sisi) return kecil
  return ke > sisi ? sharp(kecil).extract({ left: (ke - sisi) >> 1, top: (ke - sisi) >> 1, width: sisi, height: sisi }).png().toBuffer() : sharp({ create: { width: sisi, height: sisi, channels: 4, background: '#0000' } }).composite([{ input: kecil, left: (sisi - ke) >> 1, top: (sisi - ke) >> 1 }]).png().toBuffer()
}
const L = await latar(), besar = async (sisi, buang = 0) => sharp(await sharp(L).extract({ left: buang, top: buang, width: N - buang * 2, height: N - buang * 2 }).png().toBuffer()).resize(sisi, sisi, { kernel: 'nearest' }).png().toBuffer()
/** ikon utuh. Ikon yang tidak dipotong HP memakai bagian tengah latarnya, jadi lambangnya tampak lebih besar */
const utuh = async (sisi, { buang = 0, skala, tepi } = {}) => sharp(await besar(sisi, buang)).composite([{ input: await lambang(sisi, { skala, tepi }) }]).removeAlpha().png({ compressionLevel: 9 }).toBuffer()
const tulis = (f, b) => { const t = uji > 0 ? join(process.argv[uji + 1], f.replaceAll('/', '_')) : join(akar, f); mkdirSync(join(t, '..'), { recursive: true }); writeFileSync(t, b); console.log(f, (b.length / 1024).toFixed(1), 'KB') }
const RES = 'android/app/src/main/res'
tulis(`${RES}/drawable-xxxhdpi/ikon_latar.png`, await sharp(await besar(432)).png({ palette: true }).toBuffer()); tulis(`${RES}/drawable-xxxhdpi/ikon_depan.png`, await lambang(432))
tulis(`${RES}/drawable-nodpi/pembuka_lambang.png`, await sharp(await lambang(1152)).png({ palette: true }).toBuffer())
tulis('android/ikon/aplikasi-512.png', await utuh(512, { buang: 12, skala: 1.22 })); for (const s of [192, 512]) tulis(`android/ikon/maskable-${s}.png`, await utuh(s, { buang: 10, skala: 1.2 }))
tulis('src/logo/ikon-180.png', await utuh(180, { buang: 12, skala: 1.24 })); tulis('src/logo/ikon-32.png', await utuh(32, { buang: 14, skala: 1.36, tepi: 1.6 })); tulis('src/logo/ikon-64.png', await utuh(64, { buang: 14, skala: 1.34, tepi: 1.2 }))
