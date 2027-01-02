// Cutscene yang berhenti menunggu pemain (src/story/henti.ts): NODE_PATH=$(npm root -g) node tools/uji-henti.cjs <folder>
// BERAT=1 meniru HP yang sibuk: tombol ditekan secepat mungkin selagi suaranya masih dipelankan.
// Diperiksa di dua bahasa: berhenti di tempatnya, sentuhan layar dan waktu tidak melompatinya, suaranya diam, tombolnya melanjutkan, dan adegannya selesai sendiri.
process.env.AW_DIST ??= 'dist-situs'
const { chromium, devices } = require('playwright'), [, , out] = process.argv, salah = [], ADEGAN = { '6.0-cermin': [1, 52], '6.5-pamit': [5, 0], '6.5-penjaga': [1, 100] }
;(async () => {
  const srv = await require('./serve.cjs')(), b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] })
  await Promise.all(Object.entries(ADEGAN).flatMap(([id, [n]]) => ['id', 'en'].map(l => [id, n, l])).map(async ([id, n, l]) => {
    const c = await b.newContext({ ...devices['Pixel 7 landscape'], deviceScaleFactor: 1 }), p = await c.newPage(), cek = (x, ok, y = '') => { console.log(ok ? 'OK   ' : 'GAGAL', id, l, x, y); if (!ok) salah.push(`${id} ${l} ${x}`) }; p.on('pageerror', e => salah.push(e.message))
    await p.addInitScript(l => { localStorage.setItem('amber-wing.bahasa', l); const A = window.Audio; window.__a = []; window.Audio = function (...x) { const a = new A(...x); window.__a.push(a); return a } }, l)
    if (process.env.BERAT) await p.addInitScript(() => { const s = window.setInterval; window.setInterval = (f, t, ...x) => s(f, t === 30 ? 200 : t, ...x); const k = () => { document.querySelector('.mg-tanya')?.click(); requestAnimationFrame(k) }; k() })
    await p.goto(`${srv.url}?mode=cerita&cs=${id}`); await p.waitForFunction(() => Number(document.querySelector('.cs-root.mg')?.dataset.t) > 0.5, null, { timeout: 120000 }); const t = () => p.evaluate(() => Number(document.querySelector('.cs-root')?.dataset.t ?? -1))
    if (process.env.BERAT) { await p.waitForTimeout(1000); for (let k = 0, a = await t(); k < 40 && a < 69 && id === '6.0-cermin'; k++) { await p.touchscreen.tap(420, 200); await p.waitForTimeout(250); a = await t() } const a = await t(); await p.waitForTimeout(6000); cek('tetap berjalan walau pewaktunya lambat', id !== '6.0-cermin' || (await t()) > Math.max(a, 69) + 2, `${a} ke ${await t()}`); return c.close() }
    for (let i = 1; i <= n; i++) {
      for (let k = 0; k < 120 && !(await p.locator('.mg-tanya').count()); k++) { await p.touchscreen.tap(420, 200); await p.waitForTimeout(120) } // panel demi panel dengan sentuhan
      const ada = await p.locator('.mg-tanya').count(); cek(`berhenti ke-${i}`, ada === 1, ada ? await p.textContent('.mg-tanya') : ''); if (!ada) break; await p.waitForTimeout(700); const a = await t(); await p.touchscreen.tap(420, 200); await p.waitForTimeout(1200); const d = await t(); cek('tidak bisa dilompati', d === a && (await p.locator('.mg-tanya').count()) === 1, `detik ${a}`)
      cek('suara diam', await p.evaluate(() => window.__a.every(x => x.paused))); if (i === 1) await p.screenshot({ path: `${out}/henti-${id}-${l}.png` }); await p.tap('.mg-tanya'); if (id === '6.5-pamit' && i === 2) { await p.waitForTimeout(1250); await p.screenshot({ path: `${out}/henti-${id}-${l}-cahaya.png` }) }
      if (id === '6.5-penjaga') break; await p.waitForFunction(a => Number(document.querySelector('.cs-root')?.dataset.t) > a + 0.6, a, { timeout: 15000 }); cek('berlanjut', !(await p.locator('.mg-tanya').count())); cek('suara jalan lagi', await p.evaluate(() => window.__a.some(x => !x.paused)))
    }
    if (id !== '6.0-cermin') { for (let k = 0; k < 60 && !(await p.evaluate(() => document.body.dataset.cs === 'selesai')); k++) { await p.touchscreen.tap(420, 200); await p.waitForTimeout(250) } cek('selesai', await p.evaluate(() => document.body.dataset.cs === 'selesai')) } await c.close()
  })); console.log('galat:', salah); process.exit(salah.length ? 1 : 0)
})()
