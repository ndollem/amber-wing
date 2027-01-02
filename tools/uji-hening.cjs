// Hening amber di akhir "Siap" (naskah: minimal 8 detik): NODE_PATH=$(npm root -g) node tools/uji-hening.cjs <folder>
process.env.AW_DIST ??= 'dist-situs'
const { chromium, devices } = require('playwright'), [, , out] = process.argv; let buruk = 0
;(async () => {
  const srv = await require('./serve.cjs')(), b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] })
  for (const l of ['id', 'en']) { const p = await b.newPage({ ...devices['Pixel 7 landscape'], deviceScaleFactor: 1 }); p.on('pageerror', e => { buruk++; console.log(e.message) }); await p.addInitScript(l => { localStorage.setItem('amber-wing.bahasa', l); const A = window.Audio; window.__a = []; window.Audio = function (...x) { const a = new A(...x); window.__a.push(a); return a } }, l)
    await p.goto(`${srv.url}?mode=cerita&cs=6.5-siap`); const r = await p.evaluate(() => new Promise(ok => { let m = 0, bunyi = 0; const g = [], id = setInterval(() => { const r = document.querySelector('.cs-root'), t = Number(r?.dataset.t ?? 0), h = !!r?.dataset.diam, teks = r?.querySelector('.mg-text')?.textContent ?? ''; if (h && !m) m = performance.now(); if (m && !/412|Empat ratus|hundred/.test(teks)) { if (h && performance.now() - m > 700 && window.__a.some(a => !a.paused && !a.ended)) bunyi++; g.push(t) } else if (m) { clearInterval(id); ok({ detik: (performance.now() - m) / 1000, bunyi, teks, t, main: window.__a.some(a => !a.paused) }) } }, 50) })); await p.screenshot({ path: `${out}/hening-${l}.png` })
    const baik = r.detik >= 7.9 && r.detik < 11 && !r.bunyi && r.main; if (!baik) buruk++; console.log(baik ? 'OK   ' : 'GAGAL', l, JSON.stringify(r)); await p.close() }
  await b.close(); srv.close(); process.exit(buruk ? 1 : 0)
})()
