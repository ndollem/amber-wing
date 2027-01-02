// Mainkan situs dari layar judul sampai akhir Fase 6 dalam satu kali jalan: NODE_PATH=$(npm root -g) node tools/uji-situs.cjs <folder> [misi awal] [misi terakhir]
// PILOT=roll berakhir di "Penjaga", tanpa itu "Siap". FRONT=airterjun memilih front lain di 5.2. Pilot uji menerbangkan misinya, adegan dilewati sesudah terbukti terputar. Diperiksa: semua adegan di daftar-cutscene.json terputar (bukan teks), semua misi tamat, tidak ada berkas yang hilang.
process.env.AW_DIST ??= 'dist-situs'
const { chromium, devices } = require('playwright'), fs = require('fs'), [, , out, awal, akhir = '6.5'] = process.argv, salah = [], t0 = Date.now(), jam = () => `${Math.round((Date.now() - t0) / 1000)} dtk`.padStart(9)
const daftar = Object.keys(JSON.parse(fs.readFileSync(`${process.env.AW_DIST}/manga/daftar-cutscene.json`)).cutscene)
;(async () => {
  const srv = await require('./serve.cjs')(), b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ ...devices['Pixel 7 landscape'], deviceScaleFactor: 1, locale: 'id-ID' })
  p.on('pageerror', e => salah.push(e.message)); p.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) salah.push('hilang ' + r.url()) }); p.setDefaultTimeout(8000)
  await p.goto(`${srv.url}?pilot=${process.env.PILOT ?? 'rapi'}&cepat=5&front=${process.env.FRONT ?? 'tembok'}${awal ? `&misi=${awal}` : ''}`); if (!awal) { await p.waitForSelector('#to-story'); await p.screenshot({ path: `${out}/situs-judul.png` }); await p.tap('#to-story') }
  const diputar = new Map(), misi = () => p.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('amber-wing.cerita') ?? '{"m":{}}').m)), tap = s => p.locator(s).first().tap({ timeout: 2500 }).catch(() => {})
  let n = 0, jejak = '', sejak = Date.now(), lama = 0
  for (;;) {
    const s = await p.evaluate(() => { const ada = q => { const e = [...document.querySelectorAll(q)].find(e => e.checkVisibility?.()); return !!e }, r = document.querySelector('#ms-cut.on .cs-root'), c = document.querySelector('#ms-screen')?.className ?? ''
      return { adegan: r?.dataset.adegan ?? null, t: Number(r?.dataset.t ?? 0), kotak: !!r?.querySelector('.cs-box'), judul: ada('#to-story'), layar: c, pamit: ada('.f6-pamit'), siap: ada('.besar.siap'), tamu: ada('.f6-tamu'), lewati: ada('.ms-lewati'), go: ada('#ms-screen .go'), state: document.querySelector('canvas')?.dataset.state?.slice(0, 150) } }).catch(() => null)
    if (!s) { await p.waitForTimeout(300); continue }
    const kunci = `${s.adegan}|${s.layar}|${s.judul}|${s.state?.replace(/[\d.-]+/g, '')}`; if (kunci !== jejak) { jejak = kunci; sejak = Date.now() }
    const khusus = s.adegan && !s.kotak && !s.t && Date.now() - sejak > 3000 // adegan 3D buatan game (close-up, 6.0), tanpa penunjuk waktu
    if (s.adegan && (s.kotak || s.t > 1 || khusus)) { if (!diputar.has(s.adegan)) { diputar.set(s.adegan, !s.kotak); console.log(jam(), s.adegan, s.kotak ? 'teks' : khusus ? 'adegan game' : 'bergerak'); if (daftar.includes(s.adegan) && s.kotak) salah.push(`${s.adegan} tampil sebagai teks`); await p.screenshot({ path: `${out}/situs-${String(n++).padStart(3, '0')}-${s.adegan}.png` }) } await p.waitForTimeout(250); await tap('.cs-skip') }
    else if (s.siap) await tap('.besar.siap'); else if (s.tamu) await tap('.f6-tamu:visible'); else if (s.pamit) await p.touchscreen.tap(430, 330)
    else if (s.lewati) await tap('.ms-lewati'); else if (/done|bad/.test(s.layar)) { const m = await misi(); if (m.length !== lama) { lama = m.length; console.log(jam(), 'hasil', m.at(-1)); await p.screenshot({ path: `${out}/situs-${String(n++).padStart(3, '0')}-hasil.png` }) } if (m.includes(akhir)) break; if (/bad/.test(s.layar)) console.log(jam(), 'gagal, ulang'); await tap('#ms-screen .go') }
    else if (s.judul) { const m = await misi(); if (m.includes(akhir)) break; console.log(jam(), 'layar judul:', (await p.textContent('#to-story')).trim()); await p.screenshot({ path: `${out}/situs-${String(n++).padStart(3, '0')}-judul.png` }); await tap('#to-story'); await p.waitForTimeout(1500) }
    else if (s.go) await tap('#ms-screen .go')
    if (Date.now() - sejak > 240000) { salah.push(`macet ${JSON.stringify(s)}`); await p.screenshot({ path: `${out}/situs-macet.png` }); break }
    await p.waitForTimeout(300)
  }
  const m = await misi(), semua = daftar.filter(id => (!awal || id >= awal) && id.slice(0, 3) <= akhir && id !== (process.env.FRONT === 'airterjun' ? '5.2-tutup-tembok' : '5.2-tutup-terjun') && id !== (process.env.PILOT === 'roll' ? '6.5-siap' : '6.5-penjaga')), kurang = semua.filter(id => !diputar.get(id)); if (kurang.length) salah.push('tidak pernah terputar: ' + kurang.join(', '))
  console.log(jam(), 'misi tamat:', m.length, m.join(' ')); console.log(`adegan bergerak ${semua.length - kurang.length} dari ${semua.length}; teks: ${[...diputar].filter(x => !x[1]).map(x => x[0]).join(', ')}`); console.log('galat:', salah); await b.close(); srv.close(); process.exit(salah.length ? 1 : 0)
})()
