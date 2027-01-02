// Buat versi lebih padat dari bahan cutscene, untuk dinilai: node tools/padatkan.mjs <utuh|setia|halus|padat> [1.5-tutup ...]
// Membaca public/manga (atau --asal <folder>) dan menulis ke padat/<versi>/manga (atau --ke <folder>), folder terpisah yang tidak ikut ke git. Bahan aslinya tidak pernah disentuh.
//   utuh  : tetap tanpa kehilangan. Yang dibuang hanya warna di area yang sepenuhnya tembus pandang, yang diabaikan mesin gambarnya
//   setia : tiap warna berubah paling banyak 2 dari 255
//   halus : mutu 97. Warna garis tipis ikut berubah, karena warnanya disimpan pada separuh ukuran
//   padat : mutu 92, dengan kelemahan yang sama
// Peta data (peta-*) selalu dibiarkan utuh, karena berisi angka, bukan gambar.
import { createHash } from 'node:crypto'
import { cpus } from 'node:os'
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import sharp from 'sharp'
const CARA = { utuh: { lossless: true, effort: 6 }, setia: { nearLossless: true, quality: 60, effort: 6 }, halus: { quality: 97, alphaQuality: 100, smartSubsample: true, effort: 6 }, padat: { quality: 92, alphaQuality: 100, smartSubsample: true, effort: 6 } }
const opsi = n => { const i = process.argv.indexOf(`--${n}`); return i < 0 ? undefined : process.argv.splice(i, 2)[1] }, root = new URL('..', import.meta.url).pathname, asal = join(root, opsi('asal') ?? 'public'), tuju = opsi('ke'), [versi, ...hanya] = process.argv.slice(2), ke = tuju ? join(root, tuju) : join(root, 'padat', versi)
if (!CARA[versi]) throw new Error(`versi: ${Object.keys(CARA).join(', ')}`)
sharp.concurrency(1); rmSync(ke, { recursive: true, force: true })
const baca = f => JSON.parse(readFileSync(join(asal, f))), tulis = (f, isi) => { mkdirSync(dirname(join(ke, f)), { recursive: true }); writeFileSync(join(ke, f), isi) }, mb = n => (n / 1e6).toFixed(1).padStart(6)
const d = baca('manga/daftar-cutscene.json'); if (hanya.length) d.cutscene = Object.fromEntries(Object.entries(d.cutscene).filter(([k]) => hanya.includes(k)))
let lama = 0, baru = 0, beda = 0
for (const [nama, c] of Object.entries(d.cutscene)) {
  const p = baca(c.paket); let a = 0, b = 0
  for (const k of p.kotak) {
    const utuh = readFileSync(join(asal, k.berkas)), hasil = [], antre = k.isi.map((x, i) => [i, x])
    await Promise.all(cpus().map(async () => { while (antre.length) {
      const [i, [n, m, l]] = antre.shift(), isi = utuh.subarray(m, m + l); if (n.startsWith('peta-')) { hasil[i] = isi; continue }
      const x = await sharp(isi).webp(CARA[versi]).toBuffer(); hasil[i] = x.length < l ? x : isi
      if (CARA[versi].lossless || CARA[versi].nearLossless) { const [o, h] = await Promise.all([isi, hasil[i]].map(y => sharp(y).ensureAlpha().raw().toBuffer())); for (let q = 0; q < o.length; q += 4) { if (o[q + 3] !== h[q + 3]) throw new Error(`${n}: tembus pandangnya berubah`); if (o[q + 3]) for (let w = 0; w < 3; w++) beda = Math.max(beda, Math.abs(o[q + w] - h[q + w])) } }
    } }))
    let m = 0; k.isi.forEach((x, i) => { x[1] = m; x[2] = hasil[i].length; m += x[2] }); a += utuh.length; b += m; k.besar = m; tulis(k.berkas, Buffer.concat(hasil))
  }
  for (const x of p.audio) { mkdirSync(dirname(join(ke, x.berkas)), { recursive: true }); cpSync(join(asal, x.berkas), join(ke, x.berkas)) }
  tulis(c.paket, JSON.stringify(p)); lama += a; baru += b; console.log(nama.padEnd(11), mb(a), '->', mb(b), 'MB')
}
for (const f of Object.keys(d.bahan)) if (f.includes('/en/') || f === d.suara?.en) { mkdirSync(dirname(join(ke, f)), { recursive: true }); cpSync(join(asal, f), join(ke, f)) } // narator bahasa lain
mkdirSync(join(ke, 'manga/gerak'), { recursive: true }); cpSync(join(asal, 'manga/gerak/pemutar.js'), join(ke, 'manga/gerak/pemutar.js'))
const semua = f => readdirSync(f).flatMap(x => (statSync(join(f, x)).isDirectory() ? semua(join(f, x)) : [join(f, x)]))
d.bahan = Object.fromEntries(semua(ke).map(f => [relative(ke, f), [createHash('sha256').update(readFileSync(f)).digest('hex'), statSync(f).size]])); tulis('manga/daftar-cutscene.json', JSON.stringify(d))
console.log('gambar', mb(lama), '->', mb(baru), 'MB', CARA[versi].lossless || CARA[versi].nearLossless ? `| selisih warna terbesar ${beda} dari 255` : '')
