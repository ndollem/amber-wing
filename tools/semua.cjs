// Halaman semua desain: bangun dulu dengan `npm run semua`, atau node tools/semua.cjs [id ...] memotret gambar kecil tiap benda ke dist-semua/gambar/.
// --periksa <folder> : foto semua tampilan tiap benda ke folder itu, dengan jumlah segitiganya
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), sharp = require('sharp')
const root = path.join(__dirname, '..'), out = path.join(root, 'dist-semua'), arg = process.argv.slice(2), i = arg.indexOf('--periksa'), periksa = i >= 0 ? arg.splice(i, 2)[1] : null;
(async () => {
  if (fs.existsSync(path.join(out, 'semua.html'))) fs.renameSync(path.join(out, 'semua.html'), path.join(out, 'index.html'))
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'] }), p = await b.newPage({ viewport: { width: 448, height: 700 }, deviceScaleFactor: periksa ? 2 : 1 }); let galat = 0
  p.on('pageerror', e => { galat++; console.log('GALAT', e.message.slice(0, 300)) }); p.on('console', m => { if (m.type() === 'error' && !/ERR_FILE/.test(m.text())) { galat++; console.log('KONSOL', m.text().slice(0, 600)) } })
  await p.goto('file://' + path.join(out, 'index.html')); await p.waitForSelector('body[data-ready]'); await p.addStyleTag({ content: '#lihat{display:block!important}#lihat .stage{width:448px;height:308px}.isi,.atas{display:none!important}' })
  fs.mkdirSync(path.join(out, 'gambar'), { recursive: true }); const daftar = (await p.evaluate(() => window.daftarDesain())).filter(d => !arg.length || arg.includes(d.id))
  for (const d of daftar) for (let k = 0; k < (periksa ? d.tampak : 1); k++) { const t = Date.now(); let r; try { r = await p.evaluate(([id, k]) => window.potret(id, k), [d.id, k]) } catch (e) { galat++; console.log('GAGAL', d.id, k, e.message.slice(0, 300)); continue } const png = Buffer.from(r.url.split(',')[1], 'base64'); if (periksa) { fs.mkdirSync(periksa, { recursive: true }); fs.writeFileSync(path.join(periksa, `${d.id}-${k}.png`), png) } else await sharp(png).webp({ quality: 82, smartSubsample: true }).toFile(path.join(out, 'gambar', `${d.id}.webp`)); if (periksa || Date.now() - t > 4000) console.log(`${d.id}:${k}`, r.segitiga, `geometri ${r.memori.geometries}, tekstur ${r.memori.textures}, ${Date.now() - t} ms`) }
  await b.close(); console.log(`${daftar.length} benda, galat ${galat}`); process.exit(galat ? 1 : 0)
})()
