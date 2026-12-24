// Screenshot pembanding: node tools/shot.cjs <outDir> "nama:x=..&z=.." ...
const { chromium } = require('playwright')
const [out, ...shots] = process.argv.slice(2)
;(async () => {
  const srv = await require('./serve.cjs')()
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'] })
  const one = async s => {
    const i = s.indexOf(':'), [w, h] = (process.env.SIZE || '1280x720').split('x').map(Number), p = await b.newPage({ viewport: { width: w, height: h } })
    p.on('console', m => ['error', 'warning'].includes(m.type()) && console.log(s.slice(0, i), m.text().slice(0, 1500)))
    p.on('pageerror', e => console.log('ERR', e.message))
    const t = Date.now()
    await p.goto(`${srv.url}?${s.slice(i + 1)}`)
    await p.waitForSelector('body[data-ready]', { timeout: 50000 })
    if (/hangar=/.test(s)) await p.waitForTimeout(400)
    await p.screenshot({ path: `${out}/${s.slice(0, i)}.png` })
    console.log(s.slice(0, i), Date.now() - t, 'ms', await p.getAttribute('body', 'data-ready'))
    await p.close()
  }
  // 4 halaman sekaligus: lebih banyak dari itu CPU berebut dan malah timeout
  await Promise.all([0, 1, 2, 3].map(async () => { while (shots.length) await one(shots.shift()) }))
  await b.close(); srv.close()
})()
