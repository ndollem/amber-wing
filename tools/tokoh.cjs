// Lembar tokoh dan gambar adegan: node tools/tokoh.cjs <outDir> [nama ...]   nama: raka, bayu, 1.1, 1.5
const { chromium } = require('playwright'), [out, ...want] = process.argv.slice(2), list = want.length ? want : ['raka', 'bayu', '1.1', '1.5']
;(async () => {
  const srv = await require('./serve.cjs')(), b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
  await Promise.all(list.map(async n => {
    const scene = /^\d/.test(n), p = await b.newPage({ viewport: scene ? { width: 1280, height: 720 } : { width: 1280, height: 1520 } })
    p.on('pageerror', e => console.log(n, 'GALAT', e.message)); p.on('console', m => m.type() === 'error' && console.log(n, m.text().slice(0, 1800)))
    await p.goto(`${srv.url}?mode=tokoh&${scene ? 'adegan' : 'siapa'}=${n}${process.env.Q ? '&' + process.env.Q : ''}`); await p.waitForSelector('body[data-ready]', { timeout: 60000 })
    const clip = await p.locator('canvas').last().boundingBox(); await p.screenshot({ clip, path: `${out}/${scene ? 'adegan-' + n : 'lembar-' + n}.png` }); console.log(n, await p.getAttribute('body', 'data-ready')); await p.close()
  }))
  await b.close(); srv.close()
})()
