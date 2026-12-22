// Uji kontrol sentuh di viewport HP: node tools/live.cjs <outDir> chase|top|dodge|suara
const { chromium, devices } = require('playwright')
;(async () => {
  const srv = await require('./serve.cjs')()
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'] })
  const p = await b.newPage({ ...devices['Pixel 7 landscape'] }), out = process.argv[2]
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => m.type() === 'error' && console.log('CONSOLE', m.text()))
  await p.goto(`${srv.url}${process.argv[3] === 'dodge' ? '?foe=1' : ''}`)
  await p.waitForSelector('#load', { state: 'detached', timeout: 40000 })
  const cdp = await p.context().newCDPSession(p), // pada touchEnd, daftar titik = jari yang DILEPAS
    touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts })
  const state = async l => { await p.waitForTimeout(1300); console.log(l, await p.getAttribute('canvas', 'data-state')) }
  const box = await p.locator('#fire').boundingBox(), F = { x: box.x + 40, y: box.y + 40, id: 2 }
  const S0 = { x: 200, y: 200, id: 1 }, S1 = { x: 250, y: 190, id: 1 }
  await state('awal'); await p.screenshot({ path: out + '/live-judul.png' })
  if (process.argv[3] === 'suara') {
    await touch('touchStart', [S0]); await touch('touchEnd', []); await state('mulai'); await state('lagu jalan?')
    await p.tap('#sound'); await p.waitForTimeout(700); await p.screenshot({ path: out + '/panel.png' })
    await p.tap('#track-next'); await p.waitForTimeout(1500); await state('lagu berikut: ' + await p.textContent('#track'))
    await p.tap('#music-on'); await state(await p.textContent('#music-on')); await p.tap('#music-on')
    await p.fill('#music-vol', '20'); await p.tap('#panel-close'); await state('panel tertutup: ' + await p.locator('#panel').isHidden())
    console.log('tersimpan:', await p.evaluate(() => localStorage.getItem('amber-wing.suara')))
  } else if (process.argv[3] === 'dodge') {
    // tekan Roll begitu tombolnya menyala, dan tahan: roll harus jalan saat ditekan, bukan saat dilepas
    await touch('touchStart', [S0]); await touch('touchEnd', [])
    for (let i = 0; i < 2; i++) {
      await p.waitForSelector('#fire.now', { timeout: 30000 })
      await touch('touchStart', [F]); await p.waitForTimeout(450)
      console.log('pesan saat masih ditekan:', await p.textContent('#msg')); await p.screenshot({ path: `${out}/dodge${i}.png` })
      await touch('touchEnd', []); await state('roll ' + (i + 1))
    }
  } else if (process.argv[3] === 'chase') {
  await touch('touchStart', [S0]); await touch('touchMove', [S1]); await state('geser kanan')
  await touch('touchStart', [S1, F]); await p.waitForTimeout(2500); await state('geser + tahan burner (2 jari)')
  await p.screenshot({ path: out + '/live1.png' })
  await touch('touchEnd', [F]); await p.waitForTimeout(3500); await state('burner dilepas, masih geser')
  await touch('touchEnd', []); await p.waitForTimeout(700); await state('semua dilepas')
  await touch('touchStart', [F]); await touch('touchEnd', []); await p.waitForTimeout(450)
  await p.screenshot({ path: out + '/live2.png' })
  for (let i = 0; i < 6; i++) { await p.tap('#missile'); await p.waitForTimeout(120) }
  await state('6x tap misil'); await p.waitForTimeout(5000); await state('6 detik kemudian')
  } else {
  await p.tap('#view'); await p.waitForTimeout(5000); await state('kokpit'); await p.screenshot({ path: out + '/live-kokpit.png' })
  await p.tap('#view'); await p.waitForTimeout(1500); await state('kamera atas')
  const D = { x: 300, y: 180, id: 3 }
  await touch('touchStart', [D]); await touch('touchMove', [{ ...D, x: 372 }]); await state('geser pointer 72px ke kanan')
  await touch('touchEnd', []); await state('dilepas: ax/ay harus tetap')
  await p.tap('#missile'); await p.waitForTimeout(400); await p.screenshot({ path: out + '/live3.png' })
  }
  await b.close(); srv.close()
})()
