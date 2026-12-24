// Uji sentuh mode ngarai di viewport HP, dibuka dari berkas lokal seperti di HP pemilik: node tools/ngarai.cjs <outDir>
const { chromium, devices } = require('playwright'), path = require('path')
;(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'] })
  const p = await b.newPage({ ...devices['Pixel 7 landscape'], locale: 'id-ID' }), out = process.argv[2], bad = []
  p.on('pageerror', e => bad.push(e.message))
  const cdp = await p.context().newCDPSession(p), touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts })
  const read = async () => JSON.parse(await p.getAttribute('canvas', 'data-state')), state = async (l, wait = 1300) => { await p.waitForTimeout(wait); const s = await read(); console.log(l, JSON.stringify(s)); return s }
  /** data-state diperbarui sedetik sekali, jadi ditunggu sampai syaratnya terpenuhi */
  const until = async (l, ok) => { let s; for (let i = 0; i < 24; i++) { s = await read(); if (ok(s)) break; await p.waitForTimeout(300) } console.log('     ', JSON.stringify(s)); check(l, ok(s)) }
  const mid = async id => { const r = await p.locator(id).boundingBox(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, id: 2 } }, shot = n => p.screenshot({ path: `${out}/${n}.png` })
  const check = (l, ok) => { console.log(ok ? 'OK   ' : 'GAGAL', l); if (!ok) bad.push(l) }, S0 = { x: 200, y: 200, id: 1 }, loaded = () => p.waitForSelector('#load', { state: 'detached', timeout: 40000 })
  await p.goto('file://' + path.join(__dirname, '../dist/index.html')); await loaded(); await shot('judul-bebas')
  await p.tap('#to-canyon'); await loaded(); await p.waitForTimeout(1300); await shot('menu')
  await p.tap('#levels button:nth-child(3)'); await p.waitForTimeout(300); await shot('menu-ace'); await p.tap('#levels button:nth-child(2)')
  await p.tap('#cards button:nth-child(1)'); await touch('touchStart', [S0]); await until('latihan mulai di tingkat Pilot', s => s.state === 'main' && s.level === 'pilot')
  const M = await mid('#bank'); await touch('touchStart', [S0, M]); await until('Miring ditahan', s => s.tilt > 0.9); await shot('miring'); await touch('touchEnd', [M]); await until('Miring dilepas', s => s.tilt < 0.1)
  const B = await mid('#brake'); await touch('touchStart', [S0, B]); await until('Rem', s => s.speed < 95); await touch('touchEnd', [B])
  const F = await mid('#fire'); await touch('touchStart', [S0, F]); await until('tahan Roll = burner', s => s.burn > 0.8 && !s.rolling); await touch('touchEnd', [F])
  await p.tap('#fire'); check('tap Roll = barrel roll', await p.waitForSelector('#fire.wait', { timeout: 3000 }).then(() => true, () => false)); await touch('touchEnd', [])
  // belok penuh ke dinding: harus jatuh, lalu terbang lagi dari gerbang terakhir
  await touch('touchStart', [S0]); await touch('touchMove', [{ ...S0, x: 290 }])
  const t = await p.evaluate(() => new Promise(ok => { const m = document.getElementById('msg'); let t0 = 0; const f = () => { if (!t0 && m.textContent === 'Jatuh!') t0 = performance.now(); if (t0 && m.textContent !== 'Jatuh!') return ok(Math.round(performance.now() - t0)); requestAnimationFrame(f) }; f() }))
  await touch('touchEnd', []); console.log('jatuh sampai terbang lagi (ms):', t)
  await p.tap('#menu'); await p.waitForTimeout(300); check('Menu kembali ke pilihan', await p.locator('#board.on').isVisible())
  // lawan waktu: berputar di tempat sampai waktu habis, lalu Ulangi
  await p.tap('#levels button:nth-child(3)'); await p.tap('#cards button:nth-child(4)'); await touch('touchStart', [S0]); await touch('touchMove', [{ ...S0, x: 290 }])
  await p.waitForSelector('#result.on', { timeout: 90000 }); await touch('touchEnd', []); await shot('waktu-habis'); console.log(await p.textContent('#result-t'), '|', await p.textContent('#result-d'))
  await p.tap('#again'); await until('Ulangi langsung main', s => s.state === 'main' && s.left > 3)
  await p.tap('#sound'); await p.tap('#lang'); await p.waitForTimeout(200); await shot('panel'); await p.tap('#panel-close'); await p.waitForTimeout(200); check('ganti bahasa', (await p.textContent('#bank')).startsWith('Bank')); await shot('waktu-inggris')
  await p.tap('#menu'); await p.waitForTimeout(400); await shot('menu-inggris')
  await p.tap('#exit'); await loaded(); await state('kembali ke mode bebas'); await shot('kembali')
  await touch('touchStart', [S0]); await touch('touchEnd', []); await state('main bebas'); console.log('kanvas:', await p.locator('canvas').count(), 'HP:', await p.locator('#hp i').count(), 'galat:', bad)
  await b.close()
})()
