// Uji sentuh mode ngarai di viewport HP, dibuka dari berkas lokal seperti di HP pemilik: node tools/ngarai.cjs <outDir>
const { chromium, devices } = require('playwright'), path = require('path')
;(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'] })
  const p = await b.newPage({ ...devices['Pixel 7 landscape'] }), out = process.argv[2], bad = []
  p.on('pageerror', e => bad.push(e.message))
  const cdp = await p.context().newCDPSession(p), touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts })
  const state = async (l, wait = 1300) => { await p.waitForTimeout(wait); console.log(l, await p.getAttribute('canvas', 'data-state')) }
  const mid = async id => { const r = await p.locator(id).boundingBox(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, id: 2 } }
  await p.goto('file://' + path.join(__dirname, '../dist/index.html'))
  await p.waitForSelector('#load', { state: 'detached', timeout: 40000 }); await p.screenshot({ path: out + '/judul-bebas.png' })
  await p.tap('#to-canyon'); await p.waitForSelector('#load', { state: 'detached', timeout: 40000 })
  await state('layar judul ngarai (terbang sendiri)'); await p.screenshot({ path: out + '/judul-ngarai.png' })
  const S0 = { x: 200, y: 200, id: 1 }
  await touch('touchStart', [S0]); await state('mulai')
  const B = await mid('#brake'); await touch('touchStart', [S0, B]); await state('rem ditahan'); await touch('touchEnd', [B])
  const F = await mid('#fire'); await touch('touchStart', [S0, F]); await state('burner ditahan', 1800); await touch('touchEnd', [F])
  await p.tap('#assist'); await p.tap('#assist'); console.log(await p.textContent('#assist'))
  await touch('touchEnd', [])
  // belok penuh ke dinding: harus jatuh, lalu terbang lagi dari gerbang terakhir
  await touch('touchStart', [S0]); await touch('touchMove', [{ ...S0, x: 290 }])
  const t = await p.evaluate(() => new Promise(ok => { const m = document.getElementById('msg'); let t0 = 0; const f = () => { if (!t0 && m.textContent === 'Jatuh!') t0 = performance.now(); if (t0 && m.textContent !== 'Jatuh!') return ok(Math.round(performance.now() - t0)); requestAnimationFrame(f) }; f() }))
  await touch('touchEnd', []); console.log('jatuh sampai terbang lagi (ms):', t); await state('sesudah jatuh')
  await p.tap('#menu'); await p.waitForSelector('#load', { state: 'detached', timeout: 40000 }); await state('kembali ke mode bebas'); await p.screenshot({ path: out + '/kembali.png' })
  await touch('touchStart', [S0]); await touch('touchEnd', []); await state('main bebas'); console.log('kanvas:', await p.locator('canvas').count(), 'HP:', await p.locator('#hp i').count(), 'galat:', bad)
  await b.close()
})()
