// Kumpulkan bahan cutscene jadi untuk situs sendiri: npm run situs:bahan   -> situs-bahan/ (tidak ikut ke git di branch kode)
// Fase 1 dan 2 dari padat/setia-baru, Fase 3 ke atas dari bahan-baru (asli). Cara membuat keduanya di docs/SITUS.md. Hanya adegan di `disetujui` (docs/bahan/halaman.json) dan semua adegan Fase 1 dan 2. Tidak ada yang dikecilkan di sini.
// Hasilnya disimpan di branch `bahan-situs`, supaya build situs tinggal mengambilnya tanpa mengolah gambar (tools/situs.mjs).
import { createHash } from 'node:crypto'
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
const root = new URL('..', import.meta.url).pathname, ke = join(root, 'situs-bahan'), atur = JSON.parse(readFileSync(join(root, 'docs/bahan/halaman.json'))), baca = f => JSON.parse(readFileSync(f)), sidik = b => createHash('sha256').update(b).digest('hex')
const sumber = [[join(root, 'padat/setia-baru'), id => /^[012][.-]/.test(id)], [join(root, 'bahan-baru'), id => /^[3-6]\./.test(id) && atur.disetujui.includes(id)]]
/** nama adegan di game yang berbeda dari nama di sesi manga */
const NAMA = { '6.0-buka': '6.0-cermin', '6.5-babak': '6.5-pamit', '6.5-akhir-siap-akhir': '6.5-siap', '6.5-akhir-penjaga-akhir': '6.5-penjaga' }
rmSync(ke, { recursive: true, force: true }); const hasil = { cutscene: {}, bahan: {}, suara: { en: 'manga/suara-en.json' } }, suara = {}
const salin = (dari, f, tercatat) => { const isi = readFileSync(join(dari, f)), s = sidik(isi); if (tercatat && tercatat[0] !== s) throw new Error(`${f}: isinya tidak sama dengan daftarnya`); mkdirSync(dirname(join(ke, f)), { recursive: true }); cpSync(join(dari, f), join(ke, f)); hasil.bahan[f] = [s, isi.length] }
for (const [dari, boleh] of sumber) {
  if (!existsSync(join(dari, 'manga/daftar-cutscene.json'))) throw new Error(`belum ada: ${dari}. Cara membuatnya di docs/SITUS.md`)
  const d = baca(join(dari, 'manga/daftar-cutscene.json')), en = baca(join(dari, d.suara.en)); hasil.versi = d.versi; hasil.satuan = d.satuan
  for (const [id, c] of Object.entries(d.cutscene)) { if (!boleh(id)) continue; if (!c.siap) throw new Error(`${id} belum ditandai siap`)
    const p = baca(join(dari, c.paket)); hasil.cutscene[NAMA[id] ?? id] = c; suara[c.paket] = en[c.paket]; if (!en[c.paket]) throw new Error(`${id}: suara Inggris belum ada`)
    for (const f of [c.paket, ...p.kotak.map(k => k.berkas), ...p.audio.map(a => a.berkas), ...en[c.paket].audio.map(a => a.berkas)]) salin(dari, f, d.bahan[f]) }
  salin(dari, 'manga/gerak/pemutar.js') // mesin gambar terbaru (terakhir) dipakai semua fase; ia tetap bisa memutar paket lama
}
for (const id of atur.disetujui) if (!hasil.cutscene[NAMA[id] ?? id]) throw new Error(`${id} disetujui, tetapi bahannya belum diambil`)
const isi = JSON.stringify(suara); writeFileSync(join(ke, 'manga/suara-en.json'), isi); hasil.bahan['manga/suara-en.json'] = [sidik(isi), Buffer.byteLength(isi)]
writeFileSync(join(ke, 'manga/daftar-cutscene.json'), JSON.stringify(hasil)); const besar = Object.values(hasil.bahan).map(x => x[1])
console.log(`situs-bahan: ${Object.keys(hasil.cutscene).length} cutscene, ${besar.length + 1} berkas, ${(besar.reduce((a, b) => a + b, 0) / 1e6).toFixed(1)} MB, terbesar ${(Math.max(...besar) / 1048576).toFixed(1)} MiB`)
