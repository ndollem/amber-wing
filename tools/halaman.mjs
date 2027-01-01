// Bangun halaman game untuk claude.ai: node tools/halaman.mjs utama   (Fase 1 dan 2, ke dist/)
//                                      node tools/halaman.mjs fase3|fase4   (game yang sama dengan cutscene fase itu, ke dist-fase3-halaman/ atau dist-fase4-halaman/)
// Pengaturannya di docs/bahan/halaman.json. Bahan Fase 1 dan 2 dari padat/<versi>, bahan Fase 3 dan 4 dari bahan-fase3/ (tanpa pemadatan). public/manga (salinan asli) tidak disentuh.
// Tidak pernah memotong atau menurunkan mutu supaya muat: kalau melewati batas halaman, alat ini berhenti.
// Untuk uji: --dari <folder manga> --setujui 3.1-buka,3.1-tutup --ke <folder>
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
const root = new URL('..', import.meta.url).pathname, halaman = process.argv[2], opsi = n => { const i = process.argv.indexOf(`--${n}`); return i < 0 ? undefined : process.argv[i + 1] }, baca = f => JSON.parse(readFileSync(f))
const atur = baca(join(root, 'docs/bahan/halaman.json')); if (!['utama', 'fase3', 'fase4', 'fase5'].includes(halaman)) throw new Error('pilih: utama, fase3, fase4, atau fase5')
const tiga = halaman !== 'utama', nomor = halaman.slice(4), versi = atur[halaman].versi, dari = opsi('dari') ?? (tiga ? join(root, nomor === '5' ? 'bahan-fase5/manga' : 'bahan-fase3/manga') : join(root, 'padat', versi, 'manga')), ke = opsi('ke') ?? join(root, tiga ? `dist-${halaman}-halaman` : 'dist'), disetujui = (opsi('setujui')?.split(',') ?? atur.disetujui).filter(id => !tiga || id.startsWith(`${nomor}.`))
/** batas satu halaman claude.ai */
const BATAS = { berkas: 512, byte: 256 * 1024 * 1024, satu: 32 * 1024 * 1024 }
if (!existsSync(join(dari, 'daftar-cutscene.json'))) throw new Error(`buat dulu: ${tiga ? `npm run bahan:fase${nomor === '5' ? 5 : 3}` : `node tools/padatkan.mjs ${versi}`}`)

const r = spawnSync('npx', ['vite', 'build', '--outDir', ke, '--emptyOutDir', '--logLevel', 'warn'], { cwd: root, stdio: 'inherit', env: { ...process.env, VITE_HALAMAN: halaman, VITE_ALAMAT: JSON.stringify(Object.fromEntries((halaman === 'fase5' ? ['situs'] : ['utama', 'fase3', 'fase4', 'fase5', 'situs']).filter(h => atur[h]?.url).map(h => [h, atur[h].url]))) } }); if (r.status) process.exit(r.status)

// halaman Fase 5 punya judul dan keterangannya sendiri, dan berdiri sendiri tanpa tautan ke halaman lain
if (halaman === 'fase5') { const f = join(ke, 'index.html'), s = readFileSync(f, 'utf8').replace('<title>Amber Wing</title>', '<title>Amber Wing, Fase 5</title>').replace(/<meta name="claude:search" content="[^"]*">/, '<meta name="claude:search" content="A low-resolution pixel-art 3D flying game for a phone held sideways, opened at its fifth chapter. Missions: a race out of a collapsing ice canyon, a choice between defending a snowy wall or escorting a plane past a giant waterfall, a climb to the edge of space, and the final mission inside a mothership. Drag to steer, tap to roll, with radio dialogue in Indonesian and English and three difficulty levels. Test build with its own saved progress.">'); if (!s.includes('Fase 5</title>')) throw new Error('judul tidak terganti'); writeFileSync(f, s) }

// --- pilih cutscene untuk halaman ini, lalu hanya berkas yang dipakainya
const daftar = baca(join(dari, 'daftar-cutscene.json')), asli = join(root, 'public/manga/daftar-cutscene.json'), semua = Object.keys(daftar.cutscene), lanjut = id => /^[345]\./.test(id), ikut = semua.filter(id => (lanjut(id) ? tiga && disetujui.includes(id) : !tiga)), tanpa = p => JSON.stringify({ ...p, kotak: p.kotak.map(k => k.isi.map(x => x[0])) })
for (const id of tiga ? disetujui : []) if (!daftar.cutscene[id]) throw new Error(`${id} disetujui, tetapi bahannya belum ada di ${dari}`)
if (!opsi('dari') && !tiga) { const a = baca(asli).cutscene; for (const id of ikut) if (!a[id] || tanpa(baca(join(root, 'public', a[id].paket))) !== tanpa(baca(join(dari, '..', daftar.cutscene[id].paket)))) throw new Error(`${id} berbeda dari public/manga. Jalankan lagi: node tools/padatkan.mjs ${versi}`) }
const pakai = new Set(), suaraAsal = daftar.suara?.en && existsSync(join(dari, '..', daftar.suara.en)) ? baca(join(dari, '..', daftar.suara.en)) : {}, suara = {}
for (const id of ikut) { const { paket } = daftar.cutscene[id], p = baca(join(dari, '..', paket)); for (const f of [paket, p.mesin, ...p.kotak.map(k => k.berkas), ...p.audio.map(a => a.berkas)]) pakai.add(f); if (suaraAsal[paket]) { suara[paket] = suaraAsal[paket]; for (const a of suara[paket].audio) pakai.add(a.berkas) } }
const out = join(ke, 'manga'); rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true })
for (const f of pakai) { const t = join(ke, f); mkdirSync(dirname(t), { recursive: true }); cpSync(join(dari, '..', f), t) }
const baru = { ...daftar, cutscene: Object.fromEntries(ikut.map(id => [id, daftar.cutscene[id]])), bahan: Object.fromEntries(Object.entries(daftar.bahan).filter(([f]) => pakai.has(f))) }; delete baru.suara
// tidak ada yang dibuang: salin apa adanya, supaya HP pemain tidak mengunduh ulang isi yang sama
const utuh = ikut.length === semua.length && Object.keys(daftar.bahan).every(f => pakai.has(f) || f === daftar.suara?.en)
if (utuh) { if (daftar.suara?.en) cpSync(join(dari, '..', daftar.suara.en), join(ke, daftar.suara.en)); cpSync(join(dari, 'daftar-cutscene.json'), join(out, 'daftar-cutscene.json')) }
else if (Object.keys(suara).length) { const isi = JSON.stringify(suara); writeFileSync(join(ke, daftar.suara.en), isi); baru.suara = daftar.suara; baru.bahan[daftar.suara.en] = [createHash('sha256').update(isi).digest('hex'), Buffer.byteLength(isi)] }
if (!utuh) writeFileSync(join(out, 'daftar-cutscene.json'), JSON.stringify(baru))

const isi = (function jalan(f) { return readdirSync(f).flatMap(x => (statSync(join(f, x)).isDirectory() ? jalan(join(f, x)) : [join(f, x)])) })(ke), besar = isi.map(f => statSync(f).size), byte = besar.reduce((a, b) => a + b, 0)
console.log(`halaman ${halaman}: ${ikut.length} cutscene, ${isi.length} berkas, ${(byte / 1e6).toFixed(1)} MB dari ${(BATAS.byte / 1e6).toFixed(0)} MB`)
const lewat = semua.filter(id => !ikut.includes(id) && tiga && id.startsWith(`${nomor}.`)); if (lewat.length) console.log(`tidak ikut karena belum disetujui: ${lewat.join(', ')}`)
if (isi.length > BATAS.berkas || byte > BATAS.byte || besar.some(b => b > BATAS.satu)) { console.error('TIDAK MUAT. Jangan dipotong atau diturunkan mutunya: bagi lagi ke halaman lain.'); process.exit(1) }
