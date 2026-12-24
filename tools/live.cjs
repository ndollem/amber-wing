// Uji kontrol sentuh di viewport HP: node tools/live.cjs <outDir> chase|top|dodge|suara|hangar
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
  const S0 = { x: 200, y: 200, id: 1 }, S1 = { x: 250, y: 190, id: 1 }
  await state('awal'); await p.screenshot({ path: out + '/live-judul.png' })
  const tally = () => p.evaluate(() => [document.querySelector('#h-count').textContent, ...[...document.querySelectorAll('#strip button')].map(b => b.innerText.replace(/\s+/g, ' ')), document.querySelector('#fly').innerText.replace(/\s+/g, ' '), localStorage.getItem('amber-wing.hangar')].join(' | '))
  await p.tap('#title'); await p.waitForTimeout(600)
  if (process.argv[3] === 'hangar') {
    const calm = async () => p.evaluate(() => document.querySelector('canvas').dataset.state)
    console.log('hangar:', await tally())
    await p.keyboard.press('KeyF'); await p.keyboard.press('KeyG'); console.log('tombol diabaikan di hangar:', JSON.parse(await calm()).ammo === 4 && await p.locator('#hangar').isVisible())
    const G = { x: 150, y: 170, id: 5 }; await touch('touchStart', [G]); await touch('touchMove', [{ ...G, x: 260, y: 200 }]); await touch('touchEnd', []); await p.waitForTimeout(300)
    await p.tap('#strip [data-id=walet]'); await p.waitForTimeout(400); await p.screenshot({ path: out + '/hangar1.png' })
    if (!(await p.textContent('#fly')).includes('Walet')) console.log('GAGAL: ketukan kartu setelah memutar model hilang')
    await p.tap('#fly'); await p.waitForTimeout(2500); await state('terbang'); await p.screenshot({ path: out + '/hangar2.png' })
    await p.tap('#sound'); await p.waitForTimeout(300); await p.screenshot({ path: out + '/hangar-menu.png' }); await p.tap('#to-hangar'); await p.waitForTimeout(400); console.log('kembali:', await tally())
    await p.tap('#fly'); await p.waitForTimeout(500); console.log('lanjut, tidak dihitung lagi:', await p.evaluate(() => localStorage.getItem('amber-wing.hangar')))
    await p.tap('#sound'); await p.tap('#to-hangar'); await p.tap('#tab-thing'); await p.tap('#strip [data-id=gedung]'); console.log('objek:', await tally())
    await p.tap('#tab-plane'); await p.tap('#strip [data-id=pari]'); await p.tap('#fly'); await p.waitForTimeout(1500); await state('ganti pesawat'); await p.screenshot({ path: out + '/hangar3.png' })
    await p.reload(); await p.waitForSelector('#load', { state: 'detached', timeout: 40000 }); await p.tap('#title'); await p.waitForTimeout(600)
    console.log('setelah dimuat ulang:', await tally()); await p.screenshot({ path: out + '/hangar4.png' })
    await b.close(); return srv.close()
  }
  await p.tap('#fly'); await state('masuk permainan')
  const box = await p.locator('#fire').boundingBox(), F = { x: box.x + 40, y: box.y + 40, id: 2 }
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
