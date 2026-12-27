// Foto model laguna dari halaman usulan: npm run laguna, lalu node tools/laguna.cjs <folder> [nama ...]
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), [out, ...pilih] = process.argv.slice(2)
const W = 640, H = 360, S = {
  'walet-1': ['walet', { t: 0, sudut: 0 }], 'walet-2': ['walet', { t: 1, sudut: 1 }], 'walet-3': ['walet', { t: 2, sudut: 2 }], 'walet-4': ['walet', { t: 3, sudut: 3 }], 'walet-5': ['walet', { t: 4, sudut: 4 }],
  'walet-depan': ['walet', { t: 4, sudut: 4, yaw: Math.PI, pitch: 0.02, jauh: 23 }], 'walet-kaki': ['walet', { t: 2, sudut: 2, yaw: 2.1, pitch: -0.02, jauh: 15, tuju: [1, 1.6, 0] }], 'walet-samping': ['walet', { t: 3, sudut: 3, yaw: Math.PI / 2, pitch: 0.03 }],
  'sosok-berdiri': ['sosok', { sudut: 0 }], 'sosok-berjalan': ['sosok', { sudut: 1, pose: { jalan: 1 }, waktu: 4.4 }], 'sosok-merapikan': ['sosok', { sudut: 2, pose: { bungkuk: 1 } }], 'sosok-menoleh': ['sosok', { sudut: 3, pose: { toleh: 0.9 } }], 'sosok-tangan': ['sosok', { sudut: 0, jauh: 5, tuju: [-1.2, 3.1, 0] }],
  'desa-semua': ['desa', { sudut: 0 }], 'desa-rumah': ['desa', { sudut: 1 }], 'desa-anak': ['desa', { sudut: 2 }], 'desa-titian': ['desa', { sudut: 3 }], 'desa-belakang': ['desa', { sudut: 0, yaw: 2.9, pitch: 0.1, jauh: 170 }],
}
;(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'] }), p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => m.type() === 'error' && console.log(m.text().slice(0, 1200)))
  await p.goto(`file://${path.join(__dirname, '../dist-laguna/laguna.html')}?foto=1`); await p.waitForSelector('body[data-ready]', { timeout: 60000 }); console.log(await p.textContent('#berat'))
  for (const [n, [s, o]] of Object.entries(S)) if (!pilih.length || pilih.some(x => n.startsWith(x))) fs.writeFileSync(`${out}/${n}.png`, Buffer.from((await p.evaluate(([s, w, h, o]) => window.potret(s, w, h, o), [s, W, H, o])).split(',')[1], 'base64'))
  await b.close()
})()
