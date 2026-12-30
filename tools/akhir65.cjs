// Uji 6.5 di viewport HP dengan sentuhan sungguhan: node tools/akhir65.cjs <folder> pamit|ulang|judul|siap|penjaga ...  (tiap keadaan satu halaman, bersamaan)
const { chromium, devices } = require('playwright')
;(async () => {
  const srv = await require('./serve.cjs')(), [out, ...daftar] = process.argv.slice(2), b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); let buruk = 0
  const tamat = JSON.stringify({ v: 1, m: { '6.4': { stars: 7, best: {} }, '6.5': { stars: 1, best: {} } }, seen: ['6.0-cermin', '6.5-buka@3', '6.5-buka'], akhir: ['siap'], selamat: { '6.1': 41, '6.2': 1 } })
  await Promise.all(daftar.map(async apa => {
    const c = await b.newContext({ ...devices['Pixel 7 landscape'], deviceScaleFactor: 1, locale: 'id-ID' }), p = await c.newPage(), salah = [], cat = [], foto = async n => p.screenshot({ path: `${out}/${apa}-${n}.png` }); p.setDefaultTimeout(30000); p.on('pageerror', e => salah.push(e.message)); p.on('console', m => m.type() === 'error' && !/404/.test(m.text()) && salah.push(m.text().slice(0, 300)))
    try {
      if (apa === 'pamit' || apa === 'ulang') { // urutan terbalik dan urutan biasa, disentuh satu per satu
        // sentuhan yang datang bersamaan dengan munculnya tombol harus diabaikan
        await p.addInitScript(() => new MutationObserver(l => { for (const m of l) for (const n of m.addedNodes) if (n.classList?.contains('siap') && n.tagName === 'BUTTON') { n.click(); setTimeout(() => { window.awal = (window.awal ?? 0) + (n.isConnected ? 0 : 1) }, 30) } }).observe(document, { childList: true, subtree: true }))
        await p.goto(`${srv.url}?misi=6.5&langsung=1`); await p.waitForSelector('.f6-pamit'); await p.waitForTimeout(600); await foto('0')
        for (let i = 0; i < 6; i++) { const t = p.locator('.f6-tamu:visible'), n = await t.count(); cat.push(n); const k = apa === 'pamit' ? 0 : n - 1; const kotak = await t.nth(k).boundingBox(); if (kotak.width < 48 || kotak.height < 48) throw Error('tombol terlalu kecil'); await t.nth(k).tap()
          for (let j = 0; j < 30 && !(await p.locator('.besar.siap').count()); j++) { await p.waitForTimeout(320); if (!(await p.locator('.besar.siap').count())) await p.touchscreen.tap(430, 330).catch(() => {}) }
          await p.waitForTimeout(120); await p.waitForTimeout(500); if (i < 2 || i > 3) await foto(`${i + 1}a`); await p.locator('.besar.siap').tap(); await p.waitForTimeout(350); if (i === 4) await foto('5b')
          for (let j = 0; j < 14 && !(await p.locator('.f6-tamu:visible').count()) && (await p.locator('.f6-pamit').count()); j++) { await p.touchscreen.tap(430, 330); await p.waitForTimeout(420) } }
        for (let j = 0; j < 20 && (await p.locator('.f6-pamit').count()); j++) { await p.touchscreen.tap(430, 330); await p.waitForTimeout(400); if (j === 1) await foto('7') }
        await p.waitForTimeout(1500); const s = JSON.parse(await p.getAttribute('canvas', 'data-state')); cat.push(s.phase, await p.evaluate(() => window.awal)); if (cat.at(-1)) throw Error('sentuhan terlalu cepat ikut menekan'); if (s.phase !== 'terbang') throw Error('tidak sampai terbang'); await foto('8')
      } else if (apa === 'judul') {
        await p.addInitScript(s => localStorage.getItem('amber-wing.cerita') || localStorage.setItem('amber-wing.cerita', s), tamat); await p.goto(srv.url); await p.waitForSelector('#pick-kapal button'); await p.waitForTimeout(2500); await foto('0'); await p.locator('#pick-kapal button').nth(1).tap(); await p.waitForTimeout(3500); await foto('1'); await p.locator('#to-free').tap(); await p.waitForTimeout(2500); await foto('2')
        await p.goto(`${srv.url}?mode=ngarai`); await p.waitForTimeout(3500); await foto('3')
      } else { // dari cincin sampai layar tamat
        await p.goto(`${srv.url}?misi=6.5&langsung=1&dari=8&cepat=24&pilot=${apa === 'siap' ? 'diam' : 'roll'}`); await p.waitForFunction(a => document.querySelector(`[data-adegan="6.5-${a}"]`), apa); await p.waitForTimeout(500); await foto('0'); await p.locator('.cs-skip').tap(); await p.waitForSelector('.f6-kredit'); await p.waitForTimeout(600); await foto('1'); await p.waitForSelector('#ms-screen.done'); await p.waitForTimeout(400); await foto('2'); cat.push(await p.evaluate(() => JSON.parse(localStorage.getItem('amber-wing.cerita')).akhir)); await p.locator('#ms-screen button').first().tap(); await p.waitForTimeout(400); await foto('3')
      }
    } catch (e) { salah.push(e.message.slice(0, 200)); await foto('gagal') }
    if (salah.length) buruk++; console.log(salah.length ? 'GAGAL' : 'OK   ', apa, JSON.stringify(cat), [...new Set(salah)].join(' | '))
  })); await b.close(); srv.close(); process.exit(buruk ? 1 : 0)
})()
