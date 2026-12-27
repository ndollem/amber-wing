// Ganti bahan cutscene di dist/ dengan versi padat, untuk halaman game: npm run halaman (= build, lalu node tools/pasang-padat.mjs setia)
// public/manga (asli) tidak disentuh. Berhenti kalau versi padatnya dibuat dari bahan yang berbeda dengan public/manga sekarang.
import { cpSync, existsSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs'
import { join } from 'node:path'
const root = new URL('..', import.meta.url).pathname, versi = process.argv[2] ?? 'setia', dari = join(root, 'padat', versi, 'manga'), ke = join(root, 'dist/manga'), baca = f => JSON.parse(readFileSync(f))
if (!existsSync(dari)) throw new Error(`buat dulu: node tools/padatkan.mjs ${versi}`)
const asli = baca(join(root, 'public/manga/daftar-cutscene.json')), padat = baca(join(dari, 'daftar-cutscene.json')), tanpa = p => JSON.stringify({ ...p, kotak: p.kotak.map(k => k.isi.map(x => x[0])) })
for (const [id, c] of Object.entries(asli.cutscene)) if (!padat.cutscene[id] || tanpa(baca(join(root, 'public', c.paket))) !== tanpa(baca(join(dari, '..', c.paket)))) throw new Error(`${id} berbeda dari public/manga. Jalankan lagi: node tools/padatkan.mjs ${versi}`)
rmSync(ke, { recursive: true, force: true }); cpSync(dari, ke, { recursive: true })
const semua = f => readdirSync(f).flatMap(x => (statSync(join(f, x)).isDirectory() ? semua(join(f, x)) : [join(f, x)])), isi = semua(join(root, 'dist')); console.log(`dist: ${isi.length} berkas, ${(isi.reduce((n, f) => n + statSync(f).size, 0) / 1e6).toFixed(1)} MB`)
