// Buat ulang gambar layar pembuka dari dunia layar judul: node tools/pembuka.cjs
// Memotret lewat src/pembuka/rekam.ts di server pengembang, lalu tools/pembuka.py menyusun lapisan, Pipit, jejak, kilau, dan gerak CSS-nya ke src/pembuka/. Jalankan lagi kalau titik awal atau dunia layar judul berubah.
const { chromium } = require('playwright'), { spawn, spawnSync } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path')
;(async () => {
  const akar = path.join(__dirname, '..'), ke = fs.mkdtempSync(path.join(os.tmpdir(), 'pembuka-')), port = 5198, srv = spawn('npx', ['vite', '--port', port, '--strictPort'], { cwd: akar, stdio: 'ignore', detached: true }), b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); let kode = 1
  try {
    const p = await b.newPage({ viewport: { width: 1152, height: 360 } }); p.on('pageerror', e => console.log('GAGAL', e.message))
    for (let i = 0; ; i++) try { await p.goto(`http://localhost:${port}/?rekam=1`); break } catch (e) { if (i > 40) throw e; await new Promise(r => setTimeout(r, 250)) }
    await p.waitForSelector('body[data-rekam]', { timeout: 60000, state: 'attached' })
    const simpan = (n, d) => fs.writeFileSync(path.join(ke, `${n}.png`), Buffer.from(d.split(',')[1], 'base64'))
    for (const n of ['langit', 'jauh', 'dekat', 'utuh']) simpan(n, await p.evaluate(n => window.rekam.lapis(n), n))
    const jalur = []; for (let i = 0, n = await p.evaluate(() => window.rekam.BINGKAI); i < n; i++) { const { terang, gelap, ...r } = await p.evaluate(i => window.rekam.pipit(i), i); simpan(`terang-${i}`, terang); simpan(`gelap-${i}`, gelap); jalur.push(r) }
    fs.writeFileSync(path.join(ke, 'jalur.json'), JSON.stringify(jalur))
    kode = spawnSync('python3', [path.join(__dirname, 'pembuka.py'), ke], { cwd: akar, stdio: 'inherit' }).status
  } finally { await b.close(); process.kill(-srv.pid); if (!process.env.SIMPAN) fs.rmSync(ke, { recursive: true, force: true }); else console.log(ke) }
  process.exit(kode)
})()
