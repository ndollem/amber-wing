// Lembar acuan: npm run fase4, lalu node tools/fase4.cjs <folder> [id ...]. FASE=5 atau FASE=6 di depannya untuk fase lain. Hasilnya acuan-, sisi- (empat sisi berdampingan), dan nyala- (dari kamera belakang)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), F = process.env.FASE || 4, [out, ...pilih] = process.argv.slice(2)
;(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'] }), p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => m.type() === 'error' && console.log(m.text().slice(0, 1500)))
  await p.goto('file://' + path.join(__dirname, `../dist-fase${F}/fase${F}.html`)); await p.waitForSelector('body[data-ready]'); const d = await p.evaluate(() => window.daftarFase4()), simpan = (n, u) => fs.writeFileSync(`${out}/${n}.png`, Buffer.from(u.split(',')[1], 'base64')); console.log(d.map(x => `${x.id} ${x.segitiga.join('/')}`).join(', '))
  for (const { id, banding, nyala } of d) if (!pilih.length || pilih.includes(id)) { simpan('acuan-' + id, await p.evaluate(i => window.acuan(i), id)); for (let k = 0; k < banding; k++) simpan(`sisi-${id}-${k}`, await p.evaluate(([i, k]) => window.sisi(i, k), [id, k])); for (let k = 0; k < nyala; k++) simpan(`nyala-${id}-${k}`, await p.evaluate(([i, k]) => window.nyala(i, k), [id, k])) }
  await b.close()
})()
