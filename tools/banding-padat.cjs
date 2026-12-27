// Foto panel yang sama dari bahan asli dan versi padat, di dalam game: node tools/banding-padat.cjs <outDir> <utuh,setia,halus,padat>
// Butuh dist/ dan padat/<versi>/ (tools/padatkan.mjs)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), akar = path.join(__dirname, '..')
/** [nama, adegan, panel, bagian panel yang difoto] : wajah dekat, garis halus, gradasi gelap */
const PANEL = [['wajah-raka', '1.5-tutup', 'J5', .6], ['wajah-wulan', '1.5-tutup', 'H7', .6], ['wajah-bayu', '1.2-tutup', 'G9', .6], ['mata-visor', '1.3-buka', 'L1', .6], ['garis-peta', '2.2-tutup', null, .75], ['garis-hujan', '1.5-tutup', 'J1', .6], ['gelap-kota', '2.1-tutup', null, .3], ['gelap-topi', '1.5-tutup', 'C7', .6], ['gelap-api', '2.3-tutup', null, .3], ['halaman-hormat', '1.5-tutup', 'S2', .6]]
;(async () => {
  const out = process.argv[2], versi = ['asli', ...(process.argv[3] ?? 'utuh,setia,halus,padat').split(',')], b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
  const daftar = JSON.parse(fs.readFileSync(`${akar}/dist/manga/daftar-cutscene.json`)).cutscene
  for (const v of versi) { const s = http.createServer((q, r) => { const u = decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html'), f = u.startsWith('/manga/') && v !== 'asli' ? `${akar}/padat/${v}${u}` : `${akar}/dist${u}`; fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': f.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); r.end(d) }) }); await new Promise(k => s.listen(0, k))
    const antre = [...PANEL]; await Promise.all([0, 1, 2].map(async () => { while (antre.length) { const [n, id, kode, k] = antre.shift(), c = daftar[id], q = kode && c.panel.find(x => x.kode === kode), t = q ? q.mulai + (q.selesai - q.mulai) * k : c.lama * k, p = await b.newPage({ viewport: { width: 863, height: 360 }, deviceScaleFactor: 2 }); await p.goto(`http://localhost:${s.address().port}/?mode=cerita&cs=${id}&detik=${t.toFixed(2)}`); await p.waitForSelector('body[data-ready]', { timeout: 60000 }); await p.addStyleTag({ content: '.cs-skip,.cs-lang,.cs-back,.mg-text{display:none!important}' }); await p.waitForTimeout(500); await p.screenshot({ path: `${out}/${n}-${v}.png` }); await p.close() } })); s.close() }
  await b.close(); process.exit(0)
})()
