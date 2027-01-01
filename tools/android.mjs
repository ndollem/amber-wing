// Siapkan isi game untuk aplikasi Android: npm run android -> android/app/src/main/assets/game/. Sesudah itu: cd android && ./gradlew assembleDebug
// Isinya game yang sama dengan situsnya, tanpa cutscene. Cutscene diunduh per adegan dari situs (VITE_BAHAN), kecuali mesin gambarnya: itu kode, jadi dibawa di dalam APK.
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
const root = new URL('..', import.meta.url).pathname, ke = join(root, 'android/app/src/main/assets/game'), BRANCH = process.env.BAHAN_BRANCH ?? 'bahan-situs', REPO = process.env.BAHAN_REPO ?? 'https://github.com/ndollem/amber-wing.git'
const SITUS = process.env.VITE_BAHAN || JSON.parse(readFileSync(join(root, 'docs/bahan/halaman.json'))).situs.url.replace(/\/+$/, '')
const jalan = (p, a, o = {}) => { const r = spawnSync(p, a, { cwd: root, stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 1 << 28, ...o }); if (r.status) { console.error(`gagal: ${p} ${a.slice(0, 3).join(' ')}`); process.exit(1) } return r.stdout }
jalan('npx', ['vite', 'build', '--outDir', ke, '--emptyOutDir', '--logLevel', 'warn'], { env: { ...process.env, VITE_HALAMAN: '', VITE_BAHAN: SITUS }, stdio: 'inherit' })
rmSync(join(ke, 'manga'), { recursive: true, force: true }) // public/manga hanya ada di komputer pengembang
const f = join(ke, 'index.html'), html = readFileSync(f, 'utf8').replace(/<meta name="claude:search"[^>]*>\n?/, ''); if (!html.includes(SITUS)) throw new Error('alamat cutscene tidak terpasang'); writeFileSync(f, html)
// mesin gambarnya dari branch bahan, dicocokkan dengan sidik jari di daftarnya. Hanya dua berkas yang diunduh
const lokal = join(root, 'situs-bahan'), ada = existsSync(join(lokal, 'manga/daftar-cutscene.json')), tmp = ada ? null : mkdtempSync(join(tmpdir(), 'bahan-android-'))
if (tmp) jalan('git', ['clone', '--quiet', '--depth', '1', '--single-branch', '--no-checkout', '--filter=blob:none', '--branch', BRANCH, REPO, tmp])
const ambil = p => (tmp ? jalan('git', ['-C', tmp, 'show', `HEAD:${p}`]) : readFileSync(join(lokal, p))), daftar = JSON.parse(ambil('manga/daftar-cutscene.json')), kode = Object.keys(daftar.bahan).filter(p => p.endsWith('.js'))
if (!kode.length) throw new Error('mesin gambar tidak ada di daftar')
for (const p of kode) { const b = ambil(p); if (createHash('sha256').update(b).digest('hex') !== daftar.bahan[p][0]) throw new Error(`rusak: ${p}`); mkdirSync(join(ke, p, '..'), { recursive: true }); writeFileSync(join(ke, p), b) }
if (tmp) rmSync(tmp, { recursive: true, force: true })
console.log(`isi APK: ${readdirSync(ke, { recursive: true }).join(', ')}. index.html ${(html.length / 1e6).toFixed(1)} MB. Cutscene dari ${SITUS}`)
