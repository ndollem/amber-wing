// Periksa sambungan layar pembuka ke layar judul di beberapa ukuran layar: node tools/pembuka-sambung.cjs <outDir>
// Dunianya sudah siap di balik pembuka. Dibandingkan: pembuka yang sudah diam, dan layar judul di bingkai yang sama. Logonya harus tepat bertumpuk.
const { chromium } = require('playwright'), path = require('path'), sharp = require('sharp')
const LAYAR = [[863, 360, 1], [780, 360, 3], [904, 407, 3], [640, 320, 2], [740, 260, 2], [1024, 768, 1], [1920, 1080, 1], [1500, 500, 1], [360, 780, 2]]
;(async () => {
  const out = process.argv[2], pilih = process.argv[3]?.split(','), srv = await require('./serve.cjs')(), b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); let bad = 0
  const satu = async ([width, height, deviceScaleFactor]) => {
    const n = `${width}x${height}@${deviceScaleFactor}`, c = await b.newContext({ viewport: { width, height }, deviceScaleFactor, locale: 'id-ID' }), p = await c.newPage(); p.on('pageerror', e => { bad++; console.log('GAGAL', n, e.message) })
    await p.addInitScript(() => Object.defineProperty(Animation.prototype, 'startTime', { get: () => null })) // pembukanya ditahan
    await p.goto(srv.url); await p.waitForSelector('canvas[data-state]', { state: 'attached', timeout: 90000 })
    await p.evaluate(() => { document.getElementById('putar').hidden = true; document.getAnimations().forEach(a => { try { a.finish() } catch { a.cancel() } }) })
    const r = await p.evaluate(() => { const [a, b] = ['.pb-judul .logo', '#title .logo'].map(s => document.querySelector(s).getBoundingClientRect()); return ['x', 'y', 'width', 'height'].map(k => Math.abs(a[k] - b[k])) })
    const atur = s => p.evaluate(s => { const e = document.querySelector('.pb-adegan'); e.style.opacity = s; for (const q of ['.pb-titik', '#load p', '.pb-judul']) document.querySelector(q).style.visibility = 'hidden'; document.getElementById('load').style.background = 'none'; document.getElementById('title').style.visibility = 'hidden'; for (const q of ['#sound', '#fps', '#penuh']) document.querySelector(q).style.visibility = 'hidden' }, s)
    await atur(1); const a = await p.screenshot(); await atur(0); const d = await p.screenshot(); await atur(0.5); await p.screenshot({ path: path.join(out, `sambung-${n}.png`) })
    const [x, y] = await Promise.all([a, d].map(i => sharp(i).removeAlpha().resize(Math.round(width / 4), Math.round(height / 4)).raw().toBuffer())); let s = 0; for (let i = 0; i < x.length; i++) s += Math.abs(x[i] - y[i])
    const beda = s / x.length, ok = Math.max(...r) < 1 && beda < 6; if (!ok) bad++; console.log(ok ? 'OK   ' : 'GAGAL', n, `logo bergeser ${Math.max(...r).toFixed(2)} px, pemandangan berbeda rata-rata ${beda.toFixed(1)} dari 255`); await c.close()
  }
  const antre = LAYAR.filter(l => !pilih || pilih.includes(l.slice(0, 2).join('x'))); await Promise.all([0, 1, 2].map(async () => { while (antre.length) await satu(antre.shift()) }))
  await b.close(); srv.close(); process.exit(bad ? 1 : 0)
})()
