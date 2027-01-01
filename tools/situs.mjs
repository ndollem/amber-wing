// Bangun situs sendiri: SATU game, prolog sampai akhir Fase 6, dengan semua cutscene yang disetujui. npm run situs -> dist-situs/
// Bahan cutscene diambil dari situs-bahan/ kalau ada; kalau tidak, dari branch `bahan-situs` di repo ini (publik, tanpa kunci). Bahannya diunduh pemain per adegan, bukan di awal.
// Batas di bawah milik Cloudflare Pages gratis. Ukuran total tidak dibatasi.
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative } from 'node:path'
import { gzipSync } from 'node:zlib'
const root = new URL('..', import.meta.url).pathname, ke = join(root, 'dist-situs'), BRANCH = process.env.BAHAN_BRANCH ?? 'bahan-situs', REPO = process.env.BAHAN_REPO ?? 'https://github.com/ndollem/amber-wing.git', BATAS = { berkas: 20000, satu: 25 * 1024 * 1024 }, t0 = Date.now(), detik = () => `${((Date.now() - t0) / 1000).toFixed(0)} dtk`
const jalan = (p, a, o = {}) => { const r = spawnSync(p, a, { cwd: root, stdio: 'inherit', ...o }); if (r.status) { console.error(`gagal: ${p} ${a.slice(0, 3).join(' ')}`); process.exit(1) } }
let bahan = join(root, 'situs-bahan'), sementara = null
if (!existsSync(join(bahan, 'manga/daftar-cutscene.json'))) { sementara = mkdtempSync(join(tmpdir(), 'bahan-situs-')); bahan = sementara; jalan('git', ['clone', '--quiet', '--depth', '1', '--single-branch', '--branch', BRANCH, REPO, sementara]); console.log(`bahan diambil dari ${BRANCH}: ${detik()}`) }
jalan('npx', ['vite', 'build', '--outDir', ke, '--emptyOutDir', '--logLevel', 'warn'], { env: { ...process.env, VITE_HALAMAN: '', VITE_BAHAN: '' } })
rmSync(join(ke, 'manga'), { recursive: true, force: true }) // public/manga hanya ada di komputer pengembang
const daftar = JSON.parse(readFileSync(join(bahan, 'manga/daftar-cutscene.json')))
for (const [f, [sha, n]] of Object.entries(daftar.bahan)) { const b = readFileSync(join(bahan, f)); if (b.length !== n || createHash('sha256').update(b).digest('hex') !== sha) { console.error(`rusak: ${f}`); process.exit(1) } }
cpSync(join(bahan, 'manga'), join(ke, 'manga'), { recursive: true }); if (sementara) rmSync(sementara, { recursive: true, force: true })
// jangan diindeks mesin pencari. Tidak memakai robots.txt: kalau halamannya dilarang dibaca, larangan mengindeksnya tidak pernah terbaca
const f = join(ke, 'index.html'), html = readFileSync(f, 'utf8').replace('<title>', '<meta name="robots" content="noindex, nofollow">\n<title>').replace(/<meta name="claude:search"[^>]*>\n?/, ''); if (!html.includes('noindex')) throw new Error('noindex tidak terpasang'); writeFileSync(f, html)
writeFileSync(join(ke, '_headers'), '/*\n  X-Robots-Tag: noindex, nofollow\n  X-Content-Type-Options: nosniff\n/manga/*\n  Access-Control-Allow-Origin: *\n') // bahan cutscene boleh diambil dari aplikasi Android; isinya memang publik dan tidak memakai kuki
const semua = (function lihat(d) { return readdirSync(d).flatMap(x => (statSync(join(d, x)).isDirectory() ? lihat(join(d, x)) : [join(d, x)])) })(ke), ukur = semua.map(x => [statSync(x).size, relative(ke, x)]).sort((a, b) => b[0] - a[0]), total = ukur.reduce((a, x) => a + x[0], 0)
console.log(`situs: ${Object.keys(daftar.cutscene).length} cutscene, ${semua.length} berkas, ${(total / 1e6).toFixed(1)} MB. Terbesar ${ukur[0][1]} ${(ukur[0][0] / 1048576).toFixed(1)} MiB. Muatan awal index.html ${(html.length / 1e6).toFixed(1)} MB, ${(gzipSync(html).length / 1e6).toFixed(1)} MB sesudah dimampatkan. ${detik()}`)
if (semua.length > BATAS.berkas || ukur[0][0] > BATAS.satu) { console.error('Melewati batas Cloudflare Pages gratis (20.000 berkas, 25 MiB per berkas).'); process.exit(1) }
