// node tools/konsep/buat.cjs <outDir> [wajah|badan]: gambar konsep tokoh ke PNG
const { chromium } = require('playwright'), { g } = require('./gambar.cjs'), R = require('./raka.cjs')
const text = (s, x, y, k = 15, c = '#4a3340', a = 'start') => `<text x="${x}" y="${y}" font-family="DejaVu Sans, sans-serif" font-size="${k}" fill="${c}" text-anchor="${a}">${s}</text>`
const svg = (w, h, s, bg = '#f3dfc1') => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${bg}"/>${s}</svg>`
const pages = {
  wajah() { let s = ''; ['A', 'B', 'C', 'P'].forEach((v, i) => { const y = 190 + i * 460; s += g(R.front(v), 200, y) + g(R.quarter(v), 570, y) + g(R.front(v, 'senyum'), 880, y + 20, 0.72) + g(R.quarter(v, 'sedih'), 1130, y + 20, 0.72) + text(R.HAIR[v].name, 24, y - 158, 17) + `<rect x="0" y="${y + 262}" width="1280" height="8" fill="#fff7e8"/>` }); return svg(1280, 1840, s) },
}
;(async () => {
  const [out, ...want] = process.argv.slice(2), b = await chromium.launch()
  try { Object.assign(pages, require('./badan.cjs').pages(text, svg)) } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e }
  for (const n of want.length ? want : Object.keys(pages)) { const s = pages[n](), [, w, h] = s.match(/width="(\d+)" height="(\d+)"/), p = await b.newPage({ viewport: { width: +w, height: +h } }); await p.setContent(`<style>body{margin:0}</style>${s}`); const png = await p.screenshot(); if (n === 'uji') { await p.setViewportSize({ width: +w * 2, height: +h * 2 }); await p.setContent(`<style>body{margin:0}img{width:${w * 2}px;image-rendering:pixelated}</style><img src="data:image/png;base64,${png.toString('base64')}">`); await p.waitForTimeout(200) } await p.screenshot({ path: `${out}/konsep-${n}.png` }); await p.close(); console.log(n) }
  await b.close()
})()
