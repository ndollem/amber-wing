// Rekam close-up pesawat ke MP4: node tools/rekam-dekat.cjs <outDir> [3.1-jet 3.3-alap]. Perlu dist/ dan ffmpeg
const { chromium } = require('playwright'), { spawnSync } = require('child_process'), fs = require('fs'), path = require('path')
;(async () => {
  const out = process.argv[2], srv = await require('./serve.cjs')(), b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), LAMA = { '3.1-jet': 27.2, '3.3-alap': 10.6 }, FPS = 20
  for (const id of process.argv.slice(3).length ? process.argv.slice(3) : Object.keys(LAMA)) {
    const p = await b.newPage({ viewport: { width: 854, height: 384 } }), dir = fs.mkdtempSync(path.join(out, 'bingkai-')); await p.goto(`${srv.url}?misi=3.3-uji&cs=${id}&detik=0`); await p.waitForSelector('body[data-ready]', { timeout: 60000 }); await p.addStyleTag({ content: '#ms-cut button, #penuh { display: none !important } .dk-nama { transition: none !important }' })
    const n = Math.floor(LAMA[id] * FPS); for (let i = 0; i < n; i++) { await p.evaluate(t => document.querySelector('.dk-gambar').dispatchEvent(new CustomEvent('detik', { detail: t })), i / FPS); await p.screenshot({ path: path.join(dir, `${String(i).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 92 }) }
    const f = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(dir, '%04d.jpg'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', path.join(out, `close-up-${id}.mp4`)]); console.log(id, n, 'gambar', f.status === 0 ? 'jadi' : String(f.stderr || f.error)); await p.close()
  }
  process.exit()
})()
