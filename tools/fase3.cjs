// Lembar acuan Fase 3: npm run fase3, lalu node tools/fase3.cjs <folder> [id ...]. "skuadron" = kelima jet
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), [out, ...pilih] = process.argv.slice(2)
;(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'] }), p = await b.newPage({ viewport: { width: 400, height: 300 } }); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => m.type() === 'error' && console.log(m.text().slice(0, 1500)))
  await p.goto('file://' + path.join(__dirname, '../dist-fase3/fase3.html')); await p.waitForSelector('body[data-ready]', { timeout: 30000 }); console.log('Alap, Walet, Pipit, angkut:', await p.evaluate(() => window.banding())); const d = await p.evaluate(() => window.daftarFase3()); console.log(d.map(x => `${x.id} ${x.segitiga}`).join(', '))
  for (const n of ['skuadron', ...d.map(x => x.id)]) if (!pilih.length || pilih.includes(n)) fs.writeFileSync(`${out}/acuan-${n}.png`, Buffer.from((await p.evaluate(n => window.acuan(n), n)).split(',')[1], 'base64'))
  await b.close()
})()
