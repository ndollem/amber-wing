// Screenshot pembanding: node tools/shot.cjs <outDir> "nama:x=..&z=.." ...
const { chromium } = require('playwright')
const [out, ...shots] = process.argv.slice(2)
;(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'] })
  await Promise.all(shots.map(async s => {
    const i = s.indexOf(':'), p = await b.newPage({ viewport: { width: 1280, height: 720 } })
    p.on('console', m => ['error', 'warning'].includes(m.type()) && console.log(s.slice(0, i), m.text().slice(0, 1500)))
    p.on('pageerror', e => console.log('ERR', e.message))
    const t = Date.now()
    await p.goto(`file://${process.cwd()}/dist/index.html?${s.slice(i + 1)}`)
    await p.waitForSelector('body[data-ready]', { timeout: 50000 })
    await p.screenshot({ path: `${out}/${s.slice(0, i)}.png` })
    console.log(s.slice(0, i), Date.now() - t, 'ms', await p.getAttribute('body', 'data-ready'))
  }))
  await b.close()
})()
