// Lihat layar pembuka bingkai demi bingkai: node tools/pembuka-foto.cjs <outDir> [lebar x tinggi, ...] [--saat 0,300,...]
// Geraknya dihentikan di tiap saat, jadi hasilnya sama di komputer mana pun. Bingkai terakhir = layar judul sesungguhnya, untuk memeriksa sambungannya.
const { chromium } = require('playwright'), path = require('path')
;(async () => {
  const [out, ...sisa] = process.argv.slice(2), i = sisa.indexOf('--saat'), saat = (i < 0 ? '0,250,500,750,1000,1250,1500,1750,2000,2250,2600' : sisa.splice(i, 2)[1]).split(',').map(Number), ukuran = (sisa.length ? sisa : ['863x360']).map(s => s.split('x').map(Number))
  const srv = await require('./serve.cjs')(), b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
  await Promise.all(ukuran.map(async ([width, height]) => {
    const p = await b.newPage({ viewport: { width, height }, locale: 'id-ID' }); p.on('pageerror', e => console.log('GAGAL', e.message)); await p.addInitScript(() => { window.__raf = requestAnimationFrame.bind(window); window.requestAnimationFrame = f => { window.__tunda = f; return 0 } })
    await p.goto(srv.url); await p.evaluate(() => Promise.all([...document.images].map(i => i.decode())))
    for (const t of saat) { await p.evaluate(t => document.getAnimations().forEach(a => { a.pause(); a.currentTime = t }), t); await p.screenshot({ path: path.join(out, `pembuka-${width}x${height}-${String(t).padStart(4, '0')}.png`) }) }
    await p.close()
  }))
  await b.close(); srv.close()
})()
