// Bangun halaman Fase 6 untuk claude.ai: npm run halaman:fase6 -> dist-fase6/. Terpisah dari halaman utama dan Fase 3, dengan progres sendiri. Cutscene-nya teks, jadi tidak perlu bahan manga.
import { spawnSync } from 'node:child_process'
import { readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
const root = new URL('..', import.meta.url).pathname, ke = `${root}dist-fase6`
const r = spawnSync('npx', ['vite', 'build', '--outDir', ke, '--emptyOutDir', '--logLevel', 'warn'], { cwd: root, stdio: 'inherit', env: { ...process.env, VITE_HALAMAN: 'fase6' } }); if (r.status) process.exit(r.status)
rmSync(`${ke}/manga`, { recursive: true, force: true })
let s = readFileSync(`${ke}/index.html`, 'utf8'); s = s.replace('<title>Amber Wing</title>', '<title>Cerita Amber Wing, Fase 6</title>').replace(/<meta name="claude:search" content="[^"]*">/, '<meta name="claude:search" content="The final phase of Amber Wing, a low-resolution pixel-art 3D flying game for a phone held sideways. After the shield falls the sky is blue, and the missiles rescue falling pilots instead of shooting them down. Story missions with radio dialogue in Indonesian and English, three difficulty levels, and progress kept in the browser. Also has free flight and canyon challenges. A work-in-progress arcade jet flying game.">')
writeFileSync(`${ke}/index.html`, s); console.log(readdirSync(`${ke}/audio`).length + 1, 'berkas,', (statSync(`${ke}/index.html`).size / 1e6).toFixed(1), 'MB index')
