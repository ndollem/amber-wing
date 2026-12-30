// Mainkan misi Fase 6 di viewport HP sampai layar hasil, dengan pilot uji yang dipercepat: node tools/main6.cjs <folder> <misi:query> ...
const { chromium, devices } = require('playwright')
;(async () => {
  const srv = await require('./serve.cjs')(), [out, ...daftar] = process.argv.slice(2), b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); let buruk = 0
  await Promise.all(daftar.map(async (d, n) => {
    const [misi, q = ''] = d.split(':'), p = await b.newPage({ ...devices['Pixel 7 landscape'], deviceScaleFactor: 1, locale: 'id-ID' }), salah = []; p.on('pageerror', e => salah.push(e.message)); p.on('console', m => m.type() === 'error' && !/404/.test(m.text()) && salah.push(m.text().slice(0, 300)))
    await p.goto(`${srv.url}?misi=${misi}&langsung=1&${q}`); const t0 = Date.now(); let s = '', akhir = ''
    while (Date.now() - t0 < 85000) { s = await p.getAttribute('canvas', 'data-state').catch(() => '') || s; akhir = await p.evaluate(() => { const c = document.getElementById('ms-screen').className, a = document.querySelector('#ms-cut.on .cs-root'); return a ? `adegan ${a.dataset.adegan}` : /bad|done/.test(c) ? c : '' }); if (akhir) break; await p.waitForTimeout(400) }
    await p.waitForTimeout(500); await p.screenshot({ path: `${out}/main-${misi}-${n}.png` }); console.log(akhir && !salah.length ? 'OK   ' : 'GAGAL', d, '->', akhir || 'waktu habis', `${((Date.now() - t0) / 1000).toFixed(0)} dtk`, s.slice(0, 260), [...new Set(salah)].join(' | ')); if (!akhir || salah.length) buruk++; await p.close()
  })); await b.close(); srv.close(); process.exit(buruk ? 1 : 0)
})()
