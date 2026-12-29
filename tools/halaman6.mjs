// Bangun halaman game Fase 6 untuk claude.ai: node tools/halaman6.mjs   -> dist-fase6-halaman/
// Cutscene-nya masih teks dan adegan 3D, jadi folder manga hanya berisi daftar kosong. Kalau halaman manga Fase 6 sudah ada, pindahkan ke tools/halaman.mjs.
import { spawnSync } from 'node:child_process'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const root = new URL('..', import.meta.url).pathname, ke = join(root, 'dist-fase6-halaman')
const r = spawnSync('npx', ['vite', 'build', '--outDir', ke, '--emptyOutDir', '--logLevel', 'warn'], { cwd: root, stdio: 'inherit', env: { ...process.env, VITE_HALAMAN: 'fase6' } }); if (r.status) process.exit(r.status)
rmSync(join(ke, 'manga'), { recursive: true, force: true }); mkdirSync(join(ke, 'manga'))
writeFileSync(join(ke, 'manga/daftar-cutscene.json'), JSON.stringify({ versi: 1, cutscene: {}, bahan: {} }))
