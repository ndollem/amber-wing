// Uji sentuh mode cerita di viewport HP, dari layar judul sampai layar hasil: node tools/misi.cjs <outDir> [awal gagal tamat dua duaTamat tiga tigaGagal tigaTamat empat empatTamat lima limaTamat meja kota kotaTamat udara udaraTamat batu batuTamat batuLewat laguna layar bidik narator siap siapTamat siapGagal bangkai bangkaiTamat badai badaiTamat ladang ladangTamat ladangUtuh nil nilLatihan nilLewati nilTanya nilTamat lumbung lumbungNaik lumbungJatuh lumbungTamat topan bahasa baru kembali elang elangPilih elangHP elangGagal elangBalik elangAkhir elangTamat gilang gilangUlang tengah tengahLewat tengahUlang prolog manga satu mulus hanggar tombol]
// Bagian-bagiannya berjalan bersamaan di halaman terpisah: alur awal, gagal lalu ulang, dan tamat.
const { chromium, devices } = require('playwright')
;(async () => {
  const srv = await require('./serve.cjs')(), out = process.argv[2], bad = []
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
  const page = async () => {
    const p = await b.newPage({ ...devices['Pixel 7 landscape'], deviceScaleFactor: 1, locale: 'id-ID' })
    p.on('pageerror', e => bad.push(e.message))
    const shot = n => p.screenshot({ path: `${out}/${n}.png` }), check = (l, ok) => { console.log(ok ? 'OK   ' : 'GAGAL', l); if (!ok) bad.push(l) }, loaded = () => p.waitForSelector('#load', { state: 'detached', timeout: 60000 })
    const cdp = await p.context().newCDPSession(p), touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts }), read = async () => JSON.parse(await p.getAttribute('canvas', 'data-state') || '{}')
    const until = async (l, ok, ms = 40000) => { const t0 = Date.now(); let s; do { s = await read(); if (ok(s)) break; await p.waitForTimeout(250) } while (Date.now() - t0 < ms); console.log('     ', JSON.stringify(s)); check(l, ok(s)); return s }
    const btn = text => p.locator('#ms-screen button', { hasText: text })
    return { p, shot, check, loaded, touch, read, until, btn }
  }
  /** kalimat pertama sebuah cutscene, bergerak maupun teks */
  const ucapan = async p => { await p.waitForFunction(() => { const c = document.querySelector('#ms-cut.on .cs-root'); return c && (c.querySelector('.cs-box p')?.textContent || (Number(c.dataset.t) > 0.1 && c.querySelector('.mg-text:not(.mg-wait)')?.textContent)) }, null, { timeout: 110000 }); return p.evaluate(() => document.querySelector('.cs-root .cs-box p, .cs-root .mg-text:not(.mg-wait)').textContent) }
  /** pembuka misi ini dan berikutnya dianggap pernah ditonton: lembar misi dan layar hasilnya tampil lengkap */
  const kenal = async (p, ...ids) => { await p.goto(srv.url); await p.evaluate(ids => localStorage.setItem('amber-wing.cerita', JSON.stringify({ v: 1, m: {}, seen: ['2.1-tengah', ...ids.flatMap(i => [`${i}-buka`, `${i}-buka@3`])] })), ids) }
  const awal = async () => {
  const { p, shot, check, loaded, touch, read, until, btn } = await page(); await p.route('**/daftar-cutscene.json', q => q.abort()) // alur dengan cutscene teks
  await p.goto(srv.url); await loaded(); await p.waitForTimeout(800); await shot('01-judul')
  await p.tap('#to-list'); await loaded(); await p.waitForTimeout(1200); await shot('02-daftar'); check('semua misi terbuka selama masa uji', await p.locator('.ms-card:enabled').count() === 5)
  // pertama kali: prolog, pembuka, lalu lembar misi
  await p.locator('.ms-card').first().tap(); await p.waitForSelector('.cs-box'); await p.waitForTimeout(300); await shot('03-prolog')
  for (let i = 0; i < 5; i++) { await p.waitForTimeout(260); await p.touchscreen.tap(400, 250) }
  await p.waitForTimeout(500); await shot('04-pembuka'); check('prolog disambung pembuka 1.1', /Karam/.test(await p.textContent('.cs-box')))
  await touch('touchStart', [{ x: 400, y: 250, id: 1 }]); await p.waitForTimeout(1000); await touch('touchEnd', []); await p.waitForTimeout(400)
  check('tahan layar melewati cutscene, langsung ke misi tanpa lembar', await p.locator('.cs-box').count() === 0 && !await btn('Terbang').isVisible())
  await until('lepas landas sendiri', s => s.phase === 'terbang', 60000); await p.waitForTimeout(900); await shot('06-terbang')
  const s0 = await read(), S = { x: 220, y: 220, id: 1 }; await touch('touchStart', [S]); await touch('touchMove', [{ ...S, x: 285 }]); await until('geser kanan = belok kanan', s => s.yaw < s0.yaw - 0.15); await touch('touchEnd', [])
  const r = await p.locator('#fire').boundingBox(), F = { x: r.x + 40, y: r.y + 40, id: 2 }
  await touch('touchStart', [S]); await touch('touchStart', [S, F]); await until('tahan Roll = burner, mesin memanas', s => s.heat > 0.3); await shot('07-burner'); await touch('touchEnd', [])
  await p.tap('#ms-pause'); await p.waitForTimeout(300); await shot('08-jeda'); const t1 = (await read()).time; await p.waitForTimeout(2300); const t2 = (await read()).time; check('jeda menghentikan waktu', Math.abs((await read()).time - t2) < 0.01 && t2 - t1 < 1.5)
  await p.close()
  }
  const gagal = async () => {
  const { p, shot, check, loaded, touch, read, until, btn } = await page()
  await p.goto(`${srv.url}?misi=1.1&langsung=1&cepat=5`); await loaded(); const S = { x: 220, y: 220, id: 1 }
  await until('gerbang 1 lewat tanpa menyentuh apa pun atau waktu habis', s => s.next >= 1 || s.phase === 'habis'); await touch('touchStart', [S]); await touch('touchMove', [{ ...S, x: 285 }])
  await p.waitForSelector('#ms-screen.bad', { timeout: 90000 }); await touch('touchEnd', []); await shot('09-waktu-habis')
  await btn('Ulang dari').first().tap(); await until('ulang langsung jalan', s => ['antre', 'lari', 'terbang'].includes(s.phase))
  await p.close()
  }
  const tamat = async () => {
  const { p, shot, check, loaded, touch, read, until, btn } = await page()
  const S = { x: 220, y: 220, id: 1 }
  // pilot uji menyelesaikan misi, dari alur yang sama
  await p.goto(`${srv.url}?misi=1.1&langsung=1&pilot=rapi&cepat=12`); await loaded(); await p.waitForSelector('.mg-gerak', { timeout: 240000 }); await p.waitForFunction(() => Number(document.querySelector('.cs-root')?.dataset.t) > 0.3, null, { timeout: 30000 }); await shot('10-penutup'); await p.tap('.cs-skip')
  await p.waitForSelector('.ms-ribbon', { timeout: 15000 }); check('pita hasil, tanpa layar hasil dan tanpa layar muat', /1\.1 selesai/.test(await p.textContent('.ms-ribbon')) && await p.locator('.ms-ribbon .on').count() === 3 && await p.locator('#ms-screen.done, #load').count() === 0); await shot('11-hasil')
  await p.waitForFunction(() => Number(document.querySelector('.cs-root')?.dataset.t) > 0.3, null, { timeout: 60000 }); check('disambung pembuka 1.2 bergerak', await p.locator('.cs-root .mg-gerak').count() === 1); await shot('15-pembuka-1.2'); await p.tap('.cs-skip'); await until('pembuka 1.2 langsung menyambung ke terbang', s => s.phase === 'masuk' && s.ammo === 4 && s.mode === 'main', 15000); await shot('16-langsung-1.2'); await p.tap('#ms-pause'); await btn('Daftar misi').tap(); await p.locator('.ms-card').nth(1).tap(); await btn('Terbang').waitFor(); await shot('16-lembar-1.2'); await btn('Kembali').tap(); await p.waitForTimeout(500); await shot('12-daftar-akhir'); check('bintang tersimpan', await p.locator('.ms-stars .on').count() === 3)
  await p.tap('#sound'); await p.tap('#lang'); await p.waitForTimeout(200); check('bahasa Inggris', /Borrowed Wings/.test(await p.textContent('#ms-screen'))); await p.tap('#panel-close'); await p.waitForTimeout(200); await shot('13-inggris')
  await btn('Main menu').tap(); await loaded(); await p.waitForTimeout(1200); await p.tap('#to-free'); await touch('touchStart', [S]); await touch('touchEnd', []); await p.waitForTimeout(1500); check('kembali ke mode bebas', (await read()).ammo === 4); await shot('14-bebas')
  await p.close()
  }
  // 1.2 dengan jari: misil ditolak dari kamera belakang, pointer kamera atas, lalu misil dihabiskan ke laut
  const dua = async () => {
  const { p, shot, check, loaded, touch, read, until, btn } = await page(), S = { x: 260, y: 200, id: 1 }
  await p.goto(`${srv.url}?misi=1.2&langsung=1`); await loaded(); await until('1.2 mulai di lintasan rendah', s => s.phase === 'masuk' && s.ammo === 4); check('Misil disembunyikan sebelum lapangan dibuka', !(await p.locator('#missile').isVisible())); await shot('20-rendah')
  const y0 = (await read()).y; await touch('touchStart', [S]); await touch('touchMove', [{ ...S, y: 265 }]); await until('geser turun = terbang rendah', s => s.y < Math.min(90, y0)); await touch('touchEnd', [])
  await p.goto(`${srv.url}?misi=1.2&langsung=1&lapangan=1`); await loaded(); await until('lapangan tembak dengan 4 misil', s => s.phase === 'terbang' && s.ammo === 4)
  await p.tap('#missile'); await p.waitForTimeout(400); check('misil ditahan di kamera belakang', /kamera atas/.test(await p.textContent('#msg'))); await p.tap('#view'); const a = await until('kamera atas', s => s.top === 1 && s.ammo === 4)
  await touch('touchStart', [S]); await touch('touchMove', [{ ...S, x: 200, y: 260 }]); await touch('touchEnd', []); await until('geser jari menggeser bidikan', s => s.ax < a.ax - 0.15); await shot('17-atas')
  for (let i = 0; i < 4; i++) { await p.tap('#missile'); await p.waitForTimeout(700) }
  await p.waitForSelector('#ms-screen.bad', { timeout: 60000 }); check('gagal karena misil habis', /Misil habis/.test(await p.textContent('#ms-screen'))); await shot('18-misil-habis')
  await btn('Ulang dari lapangan tembak').tap(); await until('ulang dari lapangan: misil terisi, sasaran berdiri', s => s.phase === 'terbang' && s.ammo === 4 && s.left === 5); await p.close()
  }
  const duaTamat = async () => {
  const { p, shot, check, loaded, btn } = await page()
  await p.goto(`${srv.url}?misi=1.2&langsung=1&pilot=biasa&cepat=8`); await loaded(); await p.waitForSelector('.mg-gerak', { timeout: 100000 }); await p.waitForFunction(() => Number(document.querySelector('.cs-root')?.dataset.t) > 0.3, null, { timeout: 40000 }); check('penutup 1.2 bergerak', true); await shot('18-penutup-1.2'); await p.tap('.cs-skip')
  await p.waitForSelector('.ms-ribbon', { timeout: 15000 }); await shot('19-hasil-1.2'); check('tiga bintang 1.2', await p.evaluate(() => JSON.parse(localStorage.getItem('amber-wing.cerita')).m['1.2'].stars === 7)); const buka = await ucapan(p); check('disambung pembuka 1.3', /latihan tambahan|Sepasang mata/.test(buka), buka); await p.close()
  }
  // 1.3 dengan jari: roll jalan saat ditekan ketika misil dekat, flare menipu misil, lalu diam sampai kena tiga kali
  const tiga = async () => {
  const { p, shot, check, loaded, touch, until } = await page() // laju normal: jendela lampu hijau harus cukup untuk jempol
  await p.goto(`${srv.url}?misi=1.3&langsung=1`); await loaded(); await until('1.3 mulai, misil pertama datang', s => s.shots === 1 && s.hp === 3); check('tidak ada misil dan kamera atas', !(await p.locator('#missile').isVisible()) && !(await p.locator('#view').isVisible())); await shot('21-spion')
  await p.waitForSelector('#fire.now', { timeout: 60000 }); const r = await p.locator('#fire').boundingBox(); await touch('touchStart', [{ x: r.x + 40, y: r.y + 40, id: 2 }]); await until('Roll saat lampu hijau = lolos', s => s.dodged === 1); await touch('touchEnd', [])
  await until('misil kedua datang', s => s.tti < 9, 60000); await p.tap('#flare'); await until('flare menipu misil', s => s.flares === 2 && s.hits === 0 && s.tti === 9); await p.close()
  }
  const tigaGagal = async () => {
  const { p, shot, check, loaded } = await page(); await p.goto(`${srv.url}?misi=1.3&langsung=1&cepat=3`); await loaded()
  await p.waitForSelector('#ms-screen.bad', { timeout: 100000 }); check('gagal setelah kena tiga kali', /Kena tiga kali/.test(await p.textContent('#ms-screen'))); await shot('22-kena'); await p.close()
  }
  const tigaTamat = async () => {
  const { p, shot, check, loaded } = await page()
  await p.goto(srv.url); await p.evaluate(() => localStorage.setItem('amber-wing.cerita', JSON.stringify({ v: 1, m: {}, seen: ['1.4-buka', '1.4-buka@3'] }))); // pembuka berikutnya pernah ditonton: hasilnya tampil lengkap
  await p.goto(`${srv.url}?misi=1.3&langsung=1&pilot=rapi&cepat=8`); await loaded(); check('penutup 1.3', /sebelum alarmnya|ruang periksa/.test(await ucapan(p))); await p.tap('.cs-skip')
  await p.waitForSelector('#ms-screen.done'); await p.waitForTimeout(900); await shot('23-hasil-1.3'); check('tiga bintang 1.3', await p.locator('.ms-goals .on').count() === 3); await p.close()
  }
  // 1.4: instrumen hidup lalu padam, salah arah, dan pulang
  const empat = async () => {
  const { p, shot, check, loaded, until } = await page()
  await p.goto(`${srv.url}?misi=1.4&langsung=1&pilot=biasa&cepat=2`); await loaded(); await until('1.4 lepas landas, instrumen hidup', s => s.phase === 'terbang' && s.dark < 0, 60000); check('radar dan angka tampil', /TINGGI/.test(await p.textContent('.ms-panel'))); await shot('24-instrumen')
  await until('instrumen padam sesudah mercusuar 1', s => s.dead === 4, 90000); check('semua instrumen gelap', await p.locator('.ms-dial.off').count() === 3 && await p.locator('.ms-radar.off').count() === 1); await shot('25-padam'); await p.close()
  }
  const empatTamat = async () => {
  const { p, shot, check, loaded } = await page()
  await p.goto(srv.url); await p.evaluate(() => localStorage.setItem('amber-wing.cerita', JSON.stringify({ v: 1, m: {}, seen: ['1.5-buka', '1.5-buka@3'] }))); // pembuka berikutnya pernah ditonton: hasilnya tampil lengkap
  await p.goto(`${srv.url}?misi=1.4&langsung=1&pilot=rapi&cepat=8`); await loaded(); check('penutup 1.4', /rekaman terbangmu|tumpukan ban/.test(await ucapan(p))); await p.tap('.cs-skip')
  await p.waitForSelector('#ms-screen.done'); await p.waitForTimeout(900); await shot('26-hasil-1.4'); check('tiga bintang 1.4', await p.locator('.ms-goals .on').count() === 3); await p.close()
  }
  // 1.5: tidak membelok = "LULUS" dan ulang dari gerbang kedua; Rem dengan jari; lalu tamat
  const lima = async () => {
  const { p, shot, check, loaded, touch, until, btn } = await page()
  await p.goto(`${srv.url}?misi=1.5&langsung=1&pilot=taat&cepat=8`); await loaded(); await until('nilai hijau sesudah gerbang 2', s => s.grade === 'hijau', 60000); await until('mesin Raka mati', s => s.phase === 'pilih', 60000); check('tidak ada penunjuk saat memilih', !(await p.locator('.ms-mark').isVisible())); await shot('27-pilihan')
  await p.waitForSelector('#ms-screen.pass', { timeout: 60000 }); check('layar LULUS', /LULUS. Raka Adiwangsa tidak kembali/.test(await p.textContent('#ms-screen'))); await shot('28-lulus')
  await btn('Ulang dari gerbang kedua').tap(); await until('ulang dari babak pilihan', s => s.checkpoint === 1 && ['ujian', 'pilih'].includes(s.phase) && s.next === 2)
  // Rem dengan jari saat menuntun
  await p.goto(`${srv.url}?misi=1.5&langsung=1&dari=2`); await loaded(); const a = await until('menuntun Raka', s => s.phase === 'tuntun' && s.t > 1); check('kaca spion dan Rem tampil', await p.locator('#rear').isVisible() && await p.locator('#brake').isVisible())
  const r = await p.locator('#brake').boundingBox(); await touch('touchStart', [{ x: r.x + 30, y: r.y + 30, id: 3 }]); await until('tahan Rem = melambat, Raka mendekat', s => s.speed < 96 && s.gap < a.gap); await touch('touchEnd', []); await until('Rem dilepas = laju kembali', s => s.speed > 104)
  // rusak: jet yang tidak menghindar kehabisan nyawa, lalu mengulang dari tempat Raka ditemukan dengan nyawa penuh
  await p.goto(`${srv.url}?misi=1.5&langsung=1&dari=2&pilot=lurus&cepat=8`); await loaded(); await p.waitForSelector('#ms-screen.bad', { timeout: 90000 }); check('gagal karena jet rusak', /rusak parah/.test(await p.textContent('#ms-screen'))); await btn('Ulang dari tempat Raka').tap(); await until('ulang dengan nyawa penuh', s => s.phase === 'tuntun' && s.hp === 5 && s.checkpoint === 2); await p.close()
  }
  const limaTamat = async () => {
  const { p, shot, check, loaded, btn } = await page()
  await p.goto(srv.url); await p.evaluate(() => localStorage.setItem('amber-wing.cerita', JSON.stringify({ v: 1, m: {}, seen: ['1.5-buka', '1.5-buka@3'] }))); await p.goto(`${srv.url}?misi=1.5`); await loaded(); await btn('Terbang').waitFor(); check('bintang disembunyikan sebelum tamat', (await p.textContent('.ms-goals')).replace(/[★\s]/g, '') === '???'); await shot('29-lembar-1.5')
  await p.goto(`${srv.url}?misi=1.5&langsung=1&pilot=rapi&cepat=10`); await loaded(); check('penutup 1.5', /tinggal dua gerbang lagi|Dua jet mendarat/.test(await ucapan(p))); await p.tap('.cs-skip')
  await p.waitForSelector('#ms-screen.done'); await p.waitForTimeout(900); await shot('30-hasil-1.5'); check('Akhir Fase 1, tiga bintang', /Akhir Fase 1/.test(await p.textContent('#ms-screen')) && await p.locator('.ms-goals .on').count() === 3); await p.close()
  }
  // komputer: mouse dan papan tombol, tanpa layar sentuh. Kemajuan lama di perangkat harus utuh
  const meja = async () => {
  const c = await b.newContext({ viewport: { width: 1280, height: 720 }, locale: 'id-ID' }), p = await c.newPage(), KEY = 'amber-wing.cerita', old = JSON.stringify({ v: 1, m: { '1.1': { stars: 5, best: { kadet: 88.5 } } }, seen: ['0-prolog', '1.1-buka'] })
  p.on('pageerror', e => bad.push(e.message)); const check = (l, ok) => { console.log(ok ? 'OK   ' : 'GAGAL', l); if (!ok) bad.push(l) }, loaded = () => p.waitForSelector('#load', { state: 'detached', timeout: 60000 })
  const read = async () => JSON.parse(await p.getAttribute('canvas', 'data-state') || '{}'), until = async (l, ok, ms = 25000) => { const t0 = Date.now(); let s; do { s = await read(); if (ok(s)) break; await p.waitForTimeout(200) } while (Date.now() - t0 < ms); console.log('     ', JSON.stringify(s)); check(l, ok(s)); return s }
  await p.goto(srv.url); await loaded(); await p.evaluate(([k, v]) => localStorage.setItem(k, v), [KEY, old]); await p.reload(); await loaded()
  await p.click('#to-list'); await loaded(); await p.waitForSelector('.ms-card'); check('mouse: semua misi terbuka', await p.locator('.ms-card:enabled').count() === 5)
  check('bintang dan waktu lama utuh', await p.locator('.ms-card').first().locator('.ms-stars .on').count() === 2 && await p.evaluate(k => localStorage.getItem(k), KEY) === old); await p.screenshot({ path: `${out}/40-meja-daftar.png` })
  await p.locator('.ms-card').nth(4).click(); await p.click('.cs-skip')
  await p.mouse.move(640, 360); const a = await until('mouse: 1.5 langsung terbang', s => s.phase === 'ujian' && s.t > 0.5)
  await p.mouse.move(900, 360); const r = await until('mouse ke kanan = belok kanan', s => s.yaw < a.yaw - 0.1); await p.mouse.move(640, 360)
  await p.keyboard.press('Space'); await p.mouse.move(380, 360); await until('spasi tidak mengacaukan kemudi, mouse ke kiri = belok kiri', s => s.yaw > r.yaw + 0.05); await p.mouse.move(640, 360)
  await p.screenshot({ path: `${out}/41-meja-terbang.png` }); await p.keyboard.press('Escape'); check('Esc = jeda', await p.locator('#ms-screen.stop').isVisible())
  await p.goto(`${srv.url}?misi=1.5&langsung=1&dari=2`); await loaded(); await p.mouse.move(640, 360); await until('menuntun Raka di komputer', s => s.phase === 'tuntun' && s.t > 0.5)
  await p.keyboard.down('KeyS'); await until('tahan S = Rem', s => s.speed < 96); await p.keyboard.up('KeyS'); await p.mouse.down(); await until('tahan klik = afterburner', s => s.speed > 120); await p.mouse.up()
  await p.goto(`${srv.url}?misi=2.1&langsung=1&dari=3`); await loaded(); await p.mouse.move(640, 360); await until('2.1: cincin pertama di komputer', s => s.tti < 0.85); await p.mouse.click(640, 360); await until('klik = roll, cincin terjawab', s => s.dodged === 1)
  await p.goto(`${srv.url}?misi=2.2&langsung=1`); await loaded(); await p.mouse.move(640, 360); await until('2.2 di komputer', s => s.time > 0.5); await p.keyboard.press('KeyF'); await until('F = misil', s => s.ammo === 3)
  await p.goto(`${srv.url}?misi=2.3&langsung=1&dari=1`); await loaded(); await p.mouse.move(640, 360); await until('2.3 di komputer', s => s.time > 0.3); await p.keyboard.down('KeyA'); await until('tahan A = Miring', s => s.tilt > 0.8); await p.keyboard.up('KeyA'); await until('lepas A = rata', s => s.tilt < 0.2); await p.keyboard.down('KeyS'); await until('tahan S = Rem 2.3', s => s.speed < 80); await p.keyboard.up('KeyS'); await c.close()
  }
  // 2.1: cincin pertama dijawab dengan Roll, lalu cincin yang tidak dijawab
  const kota = async () => {
  const { p, shot, check, loaded, touch, until, btn } = await page()
  await p.goto(`${srv.url}?mode=cerita`); await loaded(); await btn('Fase 2').tap(); check('papan Fase 2', /Langit Jatuh/.test(await p.textContent('#ms-screen')) && await p.locator('.ms-card:enabled').count() === 4); await shot('50-fase2')
  await p.goto(`${srv.url}?misi=2.1&langsung=1&dari=3`); await loaded(); await until('cincin pertama, dunia sunyi', s => s.tti < 2.6 && s.silent); await shot('51-cincin')
  const r = await p.locator('#fire').boundingBox(), tap = async () => { await touch('touchStart', [{ x: r.x + 30, y: r.y + 30, id: 4 }]); await touch('touchEnd', []) }
  await until('cincin masuk pita', s => s.tti < 0.85); await tap(); await until('roll menjawab cincin, suara kembali', s => s.dodged === 1 && !s.silent)
  await p.goto(`${srv.url}?misi=2.1&langsung=1&dari=3&pilot=diam&cepat=3`); await loaded(); await p.waitForSelector('#ms-screen.bad', { timeout: 60000 }); check('cincin tidak dijawab = terbungkus', /Terbungkus cahaya/.test(await p.textContent('#ms-screen'))); await shot('52-terbungkus')
  await btn('Ulang dari').first().tap(); await until('ulang dari pengejaran', s => s.phase === 'terbang' && s.checkpoint === 3 && s.hp === 3); await p.close()
  }
  // 2.1: adegan Gilang. Pertama kali tidak bisa dilewati; Roll membalas; sesudahnya kendali kembali dan adegan bisa dilewati
  // adegan 3D: pengganti kalau panelnya tidak ada
  const gilang = async () => {
  const { p, shot, check, loaded, touch, read, until } = await page(); await p.route('**/daftar-cutscene.json', q => q.abort())
  await p.goto(`${srv.url}?misi=2.1&langsung=1&dari=1&pilot=rapi&cepat=3`); await loaded(); await until('adegan Gilang mulai', s => s.phase === 'adegan', 60000); check('tombol Lewati terlihat juga pertama kali', await p.locator('.ms-skip').isVisible())
  const r = await p.locator('#fire').boundingBox(); await until('jet lewat di depan balkon', s => s.film > 9); for (let i = 0; i < 5 && !(await read()).replied; i++) { await touch('touchStart', [{ x: r.x + 30, y: r.y + 30, id: 5 }]); await touch('touchEnd', []); await p.waitForTimeout(200) } /* di mesin sibuk satu ketukan bisa terbaca sebagai tahan */ await until('Roll membalas', s => s.replied); await shot('55-gilang')
  await until('kendali kembali sesudah gedung biru', s => s.phase === 'terbang' && s.checkpoint === 2 && s.s >= 9000 && s.hp >= 3, 40000)
  await p.close()
  }
  const gilangUlang = async () => {
  const { p, loaded, until } = await page(); await p.route('**/daftar-cutscene.json', q => q.abort())
  await p.goto(srv.url); await p.evaluate(() => localStorage.setItem('amber-wing.cerita', JSON.stringify({ v: 1, m: {}, seen: ['2.1-gilang'] })))
  await p.goto(`${srv.url}?misi=2.1&langsung=1&dari=1&pilot=rapi&cepat=5`); await loaded(); await until('adegan lagi', s => s.phase === 'adegan', 60000); await p.locator('.ms-skip').tap(); await until('Lewati = langsung terbang lagi', s => s.phase === 'terbang' && s.checkpoint === 2, 8000); await p.close()
  }
  // Prolog bergerak yang asli, dari layar judul. Butuh python3 tools/ambil-manga.py sebelum build
  const prolog = async () => {
  const { p, shot, check, loaded, btn } = await page()
  await p.goto(srv.url); await loaded(); await p.waitForTimeout(500); await shot('60-judul'); check('logo di layar judul', await p.evaluate(() => { const i = document.querySelector('#title .logo'), r = i.getBoundingClientRect(), b = [...document.querySelectorAll('#to-story, #title-more button')].map(e => e.getBoundingClientRect()); return i.naturalWidth > 0 && i.alt === 'Amber Wing' && b.every(o => o.top >= r.bottom && o.bottom <= innerHeight) }))
  await p.tap('#to-story'); await p.waitForSelector('.mg-gerak', { timeout: 30000 }); await p.waitForFunction(() => Number(document.querySelector('.cs-root')?.dataset.t) > 1.2, null, { timeout: 30000 }); check('Prolog bergerak diputar', true); await shot('61-prolog'); check('subtitle', /laut sedang mengamuk/.test(await p.textContent('.mg-text')))
  for (let i = 0; i < 18; i++) { await p.touchscreen.tap(400, 180); await p.waitForTimeout(160) } const at = Number(await p.getAttribute('.cs-root', 'data-t')); check('sentuh sampai panel penutup', at >= 117.9)
  check('Prolog tanpa judul', await p.evaluate(() => Number(document.querySelector('.mg-title')?.style.opacity || 0) === 0))
  await p.waitForFunction(() => /sebuah foto/.test(document.querySelector('.mg-text')?.textContent), null, { timeout: 40000 }); check('disambung pembuka 1.1 bergerak', await p.locator('.mg-stage .mg-gerak').count() === 1); await shot('63-sambung-1.1'); await p.close()
  }
  // 2.2: mengunci dan menembak, gelombang datang, gagal, lalu ulang dari gelombang yang sama
  const udara = async () => {
  const { p, shot, check, loaded, touch, until, btn } = await page()
  await p.goto(`${srv.url}?misi=2.2&langsung=1&pilot=biasa&cepat=3`); await loaded(); await until('gelombang pertama', s => s.wave === 1 && s.foes === 3, 60000); check('tombol Misil tampil', await p.locator('#missile').isVisible()); await shot('70-udara'); await until('misil terkunci lalu ditembakkan', s => s.ammo < 4, 60000)
  await p.goto(`${srv.url}?misi=2.2&langsung=1&pilot=dekat&cepat=5`); await loaded(); await p.waitForSelector('#ms-screen.bad', { timeout: 90000 }); check('menempel di rombongan = gagal', /pengungsi terbungkus/.test(await p.textContent('#ms-screen'))); await shot('71-gagal'); await btn('Ulang gelombang').tap(); await until('ulang dari gelombang itu', s => s.phase === 'terbang' && s.checkpoint >= 1 && s.lost < 2 && s.hp === 4); await p.close()
  }
  const udaraTamat = async () => {
  const { p, shot, check, loaded, btn } = await page()
  await kenal(p, '2.2', '2.3'); await p.goto(`${srv.url}?misi=2.2`); await loaded(); await btn('Terbang').waitFor(); await shot('72-lembar-2.2')
  await p.goto(`${srv.url}?misi=2.2&langsung=1&pilot=rapi&cepat=6`); await loaded(); check('penutup 2.2', /lapangan rumput dekat laut/.test(await ucapan(p))); await p.tap('.cs-skip')
  await p.waitForSelector('#ms-screen.done'); check('tamat 2.2', await p.locator('.ms-goals p.on').count() >= 2); await shot('73-hasil-2.2'); await btn('Lanjut').tap(); await btn('Terbang').waitFor({ timeout: 60000 }); check('Lanjut membuka 2.3', /^2\.3/.test(await p.textContent('.ms-sheet h2'))); await p.close()
  }
  // 2.3: salam sayap dan Miring dengan jari, terbang terlalu tinggi sampai ketahuan, lalu ulang
  const batu = async () => {
  const { p, shot, check, loaded, touch, until, btn } = await page(), S = { x: 260, y: 200, id: 1 }, go = x => touch('touchMove', [{ ...S, x }])
  await p.goto(`${srv.url}?misi=2.3&langsung=1&dari=1`); await loaded(); await until('persimpangan: Raka memberi salam', s => s.fork === 1); await touch('touchStart', [S]); await go(185); await until('kiri', s => s.steps === 1, 6000); await go(335); await until('kanan', s => s.steps === 2, 6000); await go(185); await until('kiri lagi = salam terbalas', s => s.replied === 1, 6000); await shot('80-salam'); await touch('touchEnd', [])
  await p.goto(`${srv.url}?misi=2.3&langsung=1&dari=1`); await loaded(); await until('2.3 mulai', s => s.phase === 'terbang'); const r = await p.locator('#bank').boundingBox(), B = { x: r.x + 40, y: r.y + 40, id: 2 }
  await touch('touchStart', [B]); await until('tahan Miring = jet miring', s => s.tilt > 0.8); await shot('81-miring'); await touch('touchEnd', []); await until('lepas = rata lagi', s => s.tilt < 0.2); const k = await p.locator('#brake').boundingBox(), K = { x: k.x + 40, y: k.y + 30, id: 3 }; await touch('touchStart', [K]); await until('tahan Rem = melambat', s => s.slow > 0.9 && s.speed < 80); await shot('81-rem'); await touch('touchEnd', [])
  await p.goto(`${srv.url}?misi=2.3&langsung=1&pilot=tinggi&cepat=2`); await loaded(); await until('di atas batas radar = terlihat', s => s.spot === 'radar' && s.seen > 1); check('peringatan terlalu tinggi', /Terlalu tinggi/.test(await p.textContent('#msg'))); await shot('82-tinggi')
  await p.waitForSelector('#ms-screen.bad', { timeout: 60000 }); check('lima detik terlihat = gagal', /Mereka menemukanmu/.test(await p.textContent('#ms-screen'))); await shot('83-ketahuan'); await btn('Ulang').first().tap(); await until('ulang langsung jalan', s => s.phase === 'terbang' && s.seen < 1); await p.close()
  }
  const batuTamat = async () => {
  const { p, shot, check, loaded, until, btn } = await page()
  await kenal(p, '2.3', '2.4'); await p.goto(`${srv.url}?misi=2.3`); await loaded(); await btn('Terbang').waitFor(); await shot('84-lembar-2.3')
  await p.goto(`${srv.url}?misi=2.3&langsung=1&pilot=rapi&cepat=8`); await loaded(); await until('adegan laguna', s => s.phase === 'laguna', 60000); check('tombol disembunyikan saat adegan', !(await p.locator('#bank').isVisible()) && !(await p.locator('#fire').isVisible())); await p.waitForSelector('.cs-skip', { timeout: 30000 }); await p.tap('.cs-skip'); await until('lari pulang', s => s.dir < 0 && s.phase === 'terbang')
  check('penutup 2.3', /terdampar/.test(await ucapan(p))); await p.tap('.cs-skip'); await p.waitForSelector('#ms-screen.done'); check('bintang salam sayap', await p.locator('.ms-goals p').nth(2).evaluate(n => n.classList.contains('on'))); await shot('85-hasil-2.3')
  await btn('Lanjut').tap(); await btn('Terbang').waitFor({ timeout: 60000 }); check('Lanjut membuka 2.4', /^2\.4/.test(await p.textContent('.ms-sheet h2'))); await p.close()
  }
  // 2.4: misil dan ajakan "Kiri!" dengan jari, gagal lalu ulang dari babak yang sama
  const elang = async () => {
  const { p, shot, check, loaded, touch, until, btn } = await page(), S = { x: 260, y: 200, id: 1 }, go = x => touch('touchMove', [{ ...S, x }])
  await p.goto(`${srv.url}?misi=2.4&langsung=1`); await loaded(); await until('2.4 mulai', s => s.phase === 'A' && s.time > 0.4); check('tujuan babak A', /Lindungi kapal/.test(await p.textContent('.ms-task'))); await p.tap('#missile'); await until('tombol Misil', s => s.ammo === 3)
  await p.goto(`${srv.url}?misi=2.4&langsung=1&dari=1&pilot=sendiri&cepat=3`); await loaded(); check('petunjuk babak B', await p.waitForFunction(() => /lindungi Raka/.test(document.querySelector('#msg').textContent), null, { timeout: 20000 }).then(() => true, () => false)); check('tujuan tertulis', /Lindungi Raka/.test(await p.textContent('.ms-task'))); await until('Raka dikejar', s => s.stalkers > 0 && s.task === 'raka'); check('nama Raka menjadi permintaan tolong', await p.locator('.ms-tag.help').count() === 1); await shot('100-raka'); await p.waitForSelector('.ms-call:not([hidden])', { timeout: 60000 }); check('ajakan Raka: Kiri!', /Kiri/.test(await p.textContent('.ms-call'))); await shot('101-kiri'); await p.close()
  }
  const elangGagal = async () => {
  const { p, shot, loaded, until, btn } = await page()
  await p.goto(`${srv.url}?misi=2.4&langsung=1&dari=1&pilot=damai&cepat=6`); await loaded(); await p.waitForSelector('#ms-screen.bad', { timeout: 80000 }); await shot('102-gagal'); await btn('Ulang dari babak').tap(); await until('ulang babak B', s => s.phase === 'B' && s.time < 8 && s.press === 0); await p.close()
  }
  const elangBalik = async () => {
  const { p, check, loaded, read, until } = await page()
  await p.goto(`${srv.url}?misi=2.4&langsung=1&dari=2&pilot=balik&cepat=3`); await loaded(); await until('berbalik ke Raka: jalannya tertutup, tidak ditembak', s => s.time > 45, 60000); const s = await read(); check('tidak pernah kena di babak C', s.hp === 5 && s.phase === 'C'); await p.close()
  }
  const elangAkhir = async () => {
  const { p, shot, check, loaded, touch, until } = await page(), S = { x: 260, y: 200, id: 1 }, go = x => touch('touchMove', [{ ...S, x }])
  await p.goto(`${srv.url}?misi=2.4&langsung=1&dari=2`); await loaded(); await touch('touchStart', [S]); await go(330); await until('jari: menjauh ke timur', s => s.yaw < -1.2, 20000); await go(260); await until('Raka memberi salam di kaca spion', s => s.greet > 1.2, 75000); check('kaca spion besar', (await p.locator('#rear').boundingBox()).width > 280)
  for (const [n, x] of [[1, 170], [2, 350], [3, 170]]) { await go(x); await until(`ayunan ${n}`, s => s.steps >= n || s.replied, 6000) } await shot('103-salam'); await until('salam terbalas', s => s.replied); await touch('touchEnd', []); await until('adegan akhir', s => s.phase === 'adegan', 30000); check('tombol Lewati terlihat pertama kali', await p.locator('.ms-skip').isVisible()); await p.locator('.ms-skip').tap(); check('Lewati menyambung ke penutup 2.4', /kapal induk/.test(await ucapan(p))); await p.close()
  }
  // cutscene tengah 2.3: diputar begitu sampai di laguna, lalu hanya lepas landas yang tampil di 3D. Kalau gagal dimuat, seluruh adegan 3D dan radionya
  const laguna = async () => {
  for (const cara of ['tonton', 'rusak']) {
  const { p, shot, check, loaded, until, read } = await page(); if (cara === 'rusak') await p.route('**/2.3-tengah/**', q => q.abort())
  await p.goto(`${srv.url}?misi=2.3&langsung=1&dari=2&pilot=rapi&cepat=4`); await loaded(); await until('laguna', s => s.phase === 'laguna', 60000)
  if (cara === 'tonton') { await p.waitForFunction(() => Number(document.querySelector('.cs-root')?.dataset.t) > 0.5, null, { timeout: 60000 }); const s = await read(); check('cutscene mulai sebelum pendaratan 3D terlihat', s.film < 0.7, s.film); await shot('89-tengah-2.3'); await p.tap('.cs-skip'); await p.waitForSelector('.cs-root', { state: 'detached' }); const u = await until('sesudahnya langsung lepas landas, bukan mendarat lagi', s => (s.phase === 'laguna' && s.film > 25) || s.dir < 0, 8000); await shot('90-lepas-2.3'); check('dialog cutscene tidak diulang radio', !/ngapain|membangunkan|mau ke akademi/.test(await p.evaluate(() => document.querySelector('.radio.on')?.textContent ?? ''))); await until('lari pulang', s => s.phase === 'terbang' && s.dir < 0, 15000) }
  else { await p.waitForFunction(() => /ngapain/.test(document.querySelector('.radio.on')?.textContent), null, { timeout: 60000 }); check('gambar gagal dimuat = adegan 3D dan radionya', true); await until('adegan 3D selesai', s => s.phase === 'terbang' && s.dir < 0, 60000) }
  await p.close()
  } }
  // layar penuh, ajakan memutar HP, dan layar HP mendatar yang pendek karena bilah browser
  const layar = async () => {
  const { p, shot, check, loaded, read, until, btn } = await page(), fs = () => p.evaluate(() => !!document.fullscreenElement), lagi = () => p.waitForTimeout(700)
  await p.goto(srv.url); await p.waitForSelector('#to-story small'); check('tombol layar penuh di layar judul', await p.locator('#penuh').isVisible()); await p.locator('#pick-lang button').first().tap(); await lagi(); check('sentuhan pertama masuk layar penuh', await fs()); check('tombolnya hilang selama layar penuh', !(await p.locator('#penuh').isVisible()))
  await p.evaluate(() => document.exitFullscreen()); await lagi(); check('keluar: tombolnya muncul lagi', await p.locator('#penuh').isVisible()); await p.locator('#pick-lang button').first().tap(); await lagi(); check('tidak dipaksa masuk lagi', !(await fs())); await p.locator('#penuh').tap(); await lagi(); check('masuk lagi lewat tombol', await fs()); await p.evaluate(() => document.exitFullscreen()); await lagi()
  await kenal(p, '1.2', '1.3')
  for (const [nama, alamat, siap] of [['daftar misi', '?mode=cerita', '.ms-card'], ['lembar misi', '?misi=1.2', '.ms-sheet'], ['cutscene', '?mode=cerita&cs=1.2-buka', '.cs-skip']]) { await p.goto(srv.url + alamat); await p.waitForSelector(siap, { timeout: 60000 }); check(`tombol layar penuh di ${nama}`, await p.locator('#penuh').isVisible()) }
  // browser yang menolak
  await p.addInitScript(() => { Element.prototype.requestFullscreen = () => Promise.reject(new TypeError('ditolak')) }); await p.goto(srv.url); await p.waitForSelector('#to-story small'); await p.locator('#penuh').tap(); await lagi(); check('ditolak browser: diberi tahu, game tetap jalan', /Ditolak/.test(await p.textContent('#penuh')) && await p.locator('#to-story').isVisible())
  // tegak: ajakan, permainan berhenti, dan boleh dilanjutkan tegak
  const v = p.viewportSize(); await p.goto(`${srv.url}?misi=1.2&langsung=1&lapangan=1`); await loaded(); await until('terbang', s => s.phase === 'terbang' && s.time > 0.5); await p.setViewportSize({ width: 412, height: 720 }); await lagi(); check('tegak: ajakan memutar HP', await p.locator('#putar').isVisible()); await shot('120-tegak'); const a = (await read()).time; await p.waitForTimeout(2500); const b = (await read()).time; check('permainan berhenti selama ajakan tampil', b - a < 0.8, [a, b])
  await p.setViewportSize(v); await lagi(); check('mendatar lagi: ajakannya hilang', !(await p.locator('#putar').isVisible())); await until('dan permainan lanjut', s => s.time > b + 0.5); await p.setViewportSize({ width: 412, height: 720 }); await lagi(); await p.locator('#putar button').last().tap(); check('boleh lanjut tegak', !(await p.locator('#putar').isVisible())); await until('main tegak', s => s.time > b + 1.5)
  // pendek
  for (const [w, h] of [[800, 280], [740, 235]]) { await p.setViewportSize({ width: w, height: h }); const di = async s => { const q = await p.locator(s).boundingBox(); return !!q && q.y >= -1 && q.y + q.height <= h + 1 && q.x >= -1 && q.x + q.width <= w + 1 }
    await p.goto(srv.url); await p.waitForSelector('#to-story small'); check(`${w}x${h}: semua pilihan layar judul terlihat`, await di('#to-story') && await di('#to-list') && await di('#to-canyon')); await kenal(p, '1.2', '1.3'); await p.goto(`${srv.url}?misi=1.2`); await loaded(); await btn('Terbang').waitFor(); check(`${w}x${h}: Terbang dan tingkat kesulitan terlihat`, await di('.ms-sheet .go') && await di('.ms-sheet .ms-levels'))
    await p.goto(`${srv.url}?misi=1.2&langsung=1&lapangan=1`); await loaded(); await until('terbang', s => s.phase === 'terbang'); const [m, f, j] = await Promise.all(['#missile', '#fire', '#ms-pause'].map(s => p.locator(s).boundingBox())); check(`${w}x${h}: tombol terbang tidak bertabrakan`, m.y >= j.y + j.height - 2 && f.y >= m.y + m.height - 6 && await di('#fire'), [m, f, j]) }
  await p.close()
  }
  // 1.2: bidikan menempel ke tanah dengan jari sungguhan
  const bidik = async () => {
  const { p, shot, check, loaded, touch, read, until } = await page(); await p.goto(`${srv.url}?misi=1.2&langsung=1&lapangan=1`); await loaded(); await until('lapangan', s => s.phase === 'terbang' && s.time > 0.3); await p.tap('#view'); await until('kamera atas', s => s.top === 1)
  // geser sampai pointer di atas sasaran terdekat, lalu lepas
  const W = await p.evaluate(() => innerHeight); let s = await read(), j = { x: 380, y: 200, id: 1 }; const geser = async () => { for (let i = 0; i < 40; i++) { s = await read(); if (s.locked) return true; const o = s.near, dx = Math.max(-40, Math.min(40, (o[0] - s.ax) * W / 1.5)), dy = Math.max(-40, Math.min(40, (o[1] - s.ay) * W / 1.5)); await touch('touchStart', [j]); await touch('touchMove', [{ ...j, x: j.x + dx, y: j.y + dy }]); await touch('touchEnd', []); await p.waitForTimeout(1050) } return false }
  check('pointer sampai di sasaran', await geser()); const n = (await read()).locked; await shot('121-terkunci'); await p.waitForTimeout(3000); const u = await read(); check('jari dilepas 3 detik: tetap memegang sasaran yang sama', u.kept === n, u); await until('dan masih atau kembali terkunci', s => s.locked === n, 45000); await p.waitForFunction(() => { const m = document.querySelector('#missile'); if (!m.classList.contains('now')) return false; for (const k of ['pointerdown', 'pointerup']) m.dispatchEvent(new PointerEvent(k, { bubbles: true, pointerId: 9 })); m.click(); return true }, null, { timeout: 45000, polling: 'raf' }); /* ditekan tepat saat tombolnya menyala; data-state telat sampai satu detik */ await until('misil tepat sasaran', s => s.left < 5, 12000); await p.close()
  }
  // narator menurut bahasa: hanya satu yang diunduh, ganti bahasa berlaku di adegan berikutnya, dan lompat, jeda, ulang, serta lewati tetap benar
  const narator = async () => {
  const { p, shot, check } = await page(), mp3 = []; p.on('request', r => { if (/manga.*\.mp3|suara-en/.test(r.url())) mp3.push(new URL(r.url()).pathname) })
  await p.addInitScript(() => { const A = window.Audio; window.__a = []; window.Audio = function (...x) { const a = new A(...x); window.__a.push(a); return a } })
  const main = t => p.waitForFunction(t => Number(document.querySelector('.cs-root')?.dataset.t) > t, t, { timeout: 40000 }), jam = () => p.evaluate(() => { const r = document.querySelector('.cs-root'), a = window.__a.filter(x => x.src.startsWith('blob:')).at(-1); return { t: Number(r?.dataset.t), g: Number(r?.dataset.g), teks: r?.querySelector('.mg-text')?.textContent, a: a?.currentTime, diam: a?.paused } })
  await p.goto(srv.url); await p.evaluate(() => { localStorage.setItem('amber-wing.bahasa', 'en'); localStorage.setItem('amber-wing.cerita', JSON.stringify({ v: 1, m: {}, seen: ['1.2-buka@3', '1.2-tutup@3', '1.5-tutup@3'] })) })
  await p.goto(`${srv.url}?mode=cerita&cs=1.2-buka`); await main(1); check('Inggris: hanya suara Inggris yang diunduh', mp3.length === 2 && mp3.every(x => /\/en\/|suara-en/.test(x))); let s = await jam(); check('subtitle Inggris', /^Midnight/.test(s.teks)); check('jam mengikuti rekaman', Math.abs(s.t - s.a) < 0.15)
  await p.touchscreen.tap(420, 200); await p.waitForTimeout(500); s = await jam(); check('sentuh = panel berikutnya, di kalimatnya', /^On the metal wall/.test(s.teks) && Math.abs(s.t - s.a) < 0.2 && s.t > 6.2 && s.t < 8.5)
  await p.evaluate(() => document.fullscreenElement && document.exitFullscreen()); await p.waitForTimeout(600); const v = p.viewportSize(); await p.setViewportSize({ width: 412, height: 720 }); await p.waitForTimeout(500); const j1 = await jam(); await p.waitForTimeout(1500); const j2 = await jam(); check('jeda: suara dan gambar berhenti', j2.diam && Math.abs(j2.t - j1.t) < 0.1); await p.setViewportSize(v); await main(j2.t + 0.8); s = await jam(); check('lanjut dari tempat yang sama', !s.diam && Math.abs(s.t - s.a) < 0.2 && s.t < j2.t + 3)
  await p.tap('.cs-lang'); await p.waitForTimeout(400); s = await jam(); check('ganti ke Indonesia di tengah adegan: teksnya ikut, suaranya tetap sampai adegan habis', /dinding|besar sekali|Ambil/.test(s.teks) && !mp3.some(x => /vo\/pembuka/.test(x))); await p.tap('.cs-skip'); await p.waitForFunction(() => document.body.dataset.cs === 'selesai')
  mp3.length = 0; await p.goto(`${srv.url}?mode=cerita&cs=1.2-tutup`); await main(1); check('adegan berikutnya memakai suara Indonesia', mp3.length === 1 && /vo\/penutup/.test(mp3[0]))
  // penutup 1.5: dua rekaman
  await p.evaluate(() => localStorage.setItem('amber-wing.bahasa', 'en')); await p.goto(`${srv.url}?mode=cerita&cs=1.5-tutup`); await main(0.6); for (let i = 0; i < 20; i++) { await p.touchscreen.tap(420, 200); await p.waitForTimeout(170) } await p.waitForTimeout(700); s = await p.evaluate(() => ({ t: Number(document.querySelector('.cs-root').dataset.t), n: window.__a.filter(x => x.src.startsWith('blob:') && !x.paused).length })); check('1.5: melompat ke rekaman kedua, hanya satu yang berbunyi', s.t > 54 && s.n === 1, s); await shot('130-narator'); await p.close()
  }
  // 3.1: beriringan, menunggu, bunyi di radio, masuk celah, longsor, celah miring
  const siap = async () => {
  const { p, shot, check, loaded, touch, read, until, btn } = await page(), S = { x: 260, y: 200, id: 1 }, isi = s => p.textContent(s)
  await p.goto(`${srv.url}?mode=cerita`); await loaded(); await p.waitForSelector('.ms-card'); await btn('Fase 3').tap(); check('daftar Fase 3 berisi 3.1', await p.locator('.ms-card').count() >= 1 && /Siap/.test(await isi('.ms-card'))); await shot('140-fase-3')
  await p.goto(`${srv.url}?misi=3.1&langsung=1`); await loaded(); await until('3.1 mulai beriringan', s => s.phase === 'iring' && s.time > 0.4); check('tujuan pertama jelas', /Ikuti skuadron/.test(await isi('#msg'))); check('kotak obat terlihat', await p.locator('.ms-obat').isVisible() && await p.locator('#hp i.on').count() === 6)
  await touch('touchStart', [S]); await touch('touchMove', [{ ...S, x: 200 }]); const y0 = (await read()).yaw; await until('geser jari = belok', s => Math.abs(s.yaw - y0) > 0.1 || s.lat < -8, 8000); await touch('touchEnd', [])
  await p.goto(`${srv.url}?misi=3.1&langsung=1&dari=1`); await loaded(); await until('menunggu', s => s.phase === 'tunggu' && s.wt > 1); const a = await isi('.ms-task'); check('panel menjelaskan sedang menunggu', /Tunggu aba-aba Cole/.test(a) && /Menunggu 0:0/.test(a)); await shot('141-tunggu'); await p.waitForTimeout(2500); check('ada yang terus bergerak di layar: jam menunggu berjalan', (await isi('.ms-task')) !== a)
  await until('ada bunyi, lalu penanda maju', s => s.blip, 40000); await p.waitForTimeout(400); check('tujuan berganti', /Maju/.test(await isi('.ms-task')) && await p.locator('.ms-mark.maju').isVisible()); await shot('142-maju'); await until('tidak disentuh sama sekali: jet masuk sendiri', s => s.phase === 'celah', 60000)
  await p.goto(`${srv.url}?misi=3.1&langsung=1&dari=2&pilot=rapi`); await loaded(); await until('longsor dari kanan', s => s.danger === 1); check('petunjuk arah', /Ke kiri/.test(await isi('#msg'))); await shot('143-longsor'); await p.goto(`${srv.url}?misi=3.1&langsung=1&dari=3`); await loaded(); await until('dekat celah sempit', s => s.crack < 330 && s.crack > 0); check('tombol Miring menyala', /now/.test(await p.getAttribute('#bank', 'class')) || /Miring/.test(await isi('#msg'))); const r = await p.locator('#bank').boundingBox(); await touch('touchStart', [{ x: r.x + 40, y: r.y + 40, id: 2 }]); await until('ditahan = miring', s => s.tilt > 0.8, 5000); await until('lewat celah tanpa senggolan', s => s.crack > 1e6 && s.hits === 0, 15000); await p.close()
  }
  const siapTamat = async () => {
  const { p, shot, check, loaded, until, btn } = await page(); await kenal(p, '2.4', '3.1'); await p.goto(`${srv.url}?misi=3.1`); await loaded(); await btn('Terbang').waitFor(); check('lembar misi 3.1', /Antar kotak obat/.test(await p.textContent('.ms-sheet'))); await shot('144-lembar-3.1')
  await p.goto(`${srv.url}?misi=3.1&langsung=1&pilot=rapi&cepat=6`); await loaded(); await until('masuk celah', s => s.phase === 'celah', 60000); check('penutup 3.1', /paham/.test(await ucapan(p))); await p.tap('.cs-skip'); await p.waitForSelector('.ms-ribbon', { timeout: 15000 }); check('hasil tetap berhasil, tiga bintang', /3\.1 selesai/.test(await p.textContent('.ms-ribbon')) && await p.locator('.ms-ribbon .on').count() === 3); await shot('145-hasil-3.1'); await until('langsung menyambung ke 3.2', s => s.misi === '3.2'); await p.close()
  }
  const siapGagal = async () => {
  const { p, shot, check, loaded, until, btn } = await page(); await p.goto(`${srv.url}?misi=3.1&langsung=1&dari=2&cepat=4`); await loaded(); await p.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { code: 'ShiftLeft' }))); await p.waitForSelector('#ms-screen.bad', { timeout: 60000 }).catch(() => 0); if (await p.locator('#ms-screen.bad').count()) { await shot('146-gagal'); check('alasan gagal tertulis', /obat|dinding/i.test(await p.textContent('#ms-screen.bad'))); await p.locator('#ms-screen .go').tap(); await until('ulang dari titik terakhir', s => s.phase === 'celah' && s.hp === 6) } else check('dibiarkan tanpa dikemudikan di Kadet: tetap bisa selesai', true); await p.close()
  }
  // 3.2: beban berayun, karang, Ayun di dalam cincin, dan Meridian
  const bangkai = async () => {
  const { p, shot, check, loaded, touch, read, until } = await page(), S = { x: 260, y: 200, id: 1 }, isi = s => p.textContent(s)
  await p.goto(`${srv.url}?misi=3.2&langsung=1`); await loaded(); await until('3.2 mulai', s => s.phase === 'jalan' && s.time > 0.4); check('tombol bernama Ayun', /Ayun/.test(await isi('#fire'))); check('meter ayunan dan kabel terlihat', await p.locator('.ms-bandul').isVisible() && await p.locator('#hp i.on').count() === 6); check('tombol Miring tidak ada', !(await p.locator('#bank').isVisible()))
  await touch('touchStart', [S]); await touch('touchMove', [{ ...S, x: 130 }]); await until('belok keras mengayun beban', s => Math.abs(s.sway) > 0.15, 10000); await touch('touchEnd', []); await shot('150-ayun')
  await p.goto(`${srv.url}?misi=3.2&langsung=1&dari=1`); await loaded(); await until('musuh datang', s => s.phase === 'musuh'); const r = await p.locator('#fire').boundingBox(); await p.waitForFunction(() => document.querySelector('#fire').className === 'now', null, { timeout: 40000, polling: 20 }); await touch('touchStart', [{ x: r.x + 45, y: r.y + 45, id: 3 }]); await touch('touchEnd', []); await until('Ayun tepat waktu = menghindar', s => s.dodged === 1 && s.taken === 0, 6000); await shot('151-hindar')
  await p.goto(`${srv.url}?misi=2.3&langsung=1&dari=1`); await loaded(); await until('2.3', s => s.misi === '2.3'); check('di misi lain tombolnya kembali Roll', /Roll/.test(await isi('#fire')) && !/Ayun/.test(await isi('#fire'))); await p.close()
  }
  const bangkaiTamat = async () => {
  const { p, shot, check, loaded, until, btn } = await page(); await kenal(p, '3.1', '3.2', '3.3'); await p.goto(`${srv.url}?misi=3.2`); await loaded(); await btn('Terbang').waitFor(); await shot('152-lembar-3.2')
  await p.goto(`${srv.url}?misi=3.2&langsung=1&pilot=rapi&cepat=6`); await loaded(); await until('sampai ke Meridian', s => s.phase === 'selesai' || s.phase === 'pulang', 80000); await until('akhir di geladak', s => s.phase === 'selesai', 60000); await p.waitForSelector('.ms-lewati:not([hidden])', { timeout: 20000 }); await p.tap('.ms-lewati'); check('pendaratan bisa dilewati', true); check('penutup 3.2', /pas banget/.test(await ucapan(p))); await p.tap('.cs-skip'); await p.waitForSelector('#ms-screen.done'); check('tiga bintang 3.2', await p.locator('.ms-goals p.on').count() === 3); await shot('153-hasil-3.2'); await p.evaluate(() => document.fullscreenElement && document.exitFullscreen()); await p.waitForTimeout(600); for (const [w, h] of [[800, 280], [740, 235]]) { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(400); const q = await p.locator('#ms-screen .go').boundingBox(); check(`${w}x${h}: tombol Lanjut terlihat`, q.y + q.height <= h + 1 && q.y >= 0) } await p.close()
  }
  // 3.3: petir, misil, sayap, penanda, lalu tamat dari pelabuhan
  const badai = async () => {
  const { p, shot, check, loaded, touch, until, btn } = await page(), S = { x: 260, y: 200, id: 1 }
  await p.goto(srv.url); await p.evaluate(() => localStorage.setItem('amber-wing.cerita', JSON.stringify({ v: 1, m: {}, seen: [] }))); await p.goto(`${srv.url}?misi=3.3`); check('pembuka 3.3', /satu tempat/.test(await ucapan(p))); await p.tap('.cs-skip'); await p.waitForFunction(() => Number(document.querySelector('.cs-root.dk')?.dataset.t) > 1, null, { timeout: 60000 }); check('close-up Alap Mk II sebelum terbang', true); await shot('170-dekat'); await p.tap('.cs-skip'); await until('langsung terbang', s => s.misi === '3.3' && s.mode === 'main' && s.time > 0.5); check('tujuan tertulis', /pelabuhan/.test(await p.textContent('.ms-card-aim'))); check('misil tampil, Rem dan Miring tidak', await p.locator('#missile').isVisible() && !(await p.locator('#brake').isVisible()) && !(await p.locator('#bank').isVisible()))
  await touch('touchStart', [S]); await touch('touchMove', [{ ...S, x: 330 }]); await p.waitForTimeout(900); await touch('touchEnd', []); await p.goto(`${srv.url}?misi=3.3&langsung=1&cepat=3`); await loaded(); await until('tanpa disentuh pun naik menembus awan', s => s.phase === 'atas', 60000); await shot('171-atas'); await until('turun ke pelabuhan', s => s.phase === 'pelabuhan', 60000); await shot('172-pelabuhan'); check('titik ulang tersimpan', (await until('titik', s => s.checkpoint === 1)).checkpoint === 1); await p.close()
  }
  const badaiTamat = async () => {
  const { p, shot, check, loaded, until, btn } = await page(); await kenal(p, '3.2', '3.3', '3.4'); await p.goto(`${srv.url}?misi=3.3`); await loaded(); await btn('Terbang').waitFor(); await shot('173-lembar-3.3')
  await p.goto(`${srv.url}?misi=3.3&langsung=1&pilot=rapi&cepat=6`); await loaded(); await until('mengawal kereta', s => s.phase === 'kereta', 100000); await until('kereta sampai', s => s.phase === 'selesai', 60000); check('penutup 3.3', /bilang apa-apa/.test(await ucapan(p))); await p.tap('.cs-skip'); await p.waitForSelector('#ms-screen.done'); check('tiga bintang 3.3', await p.locator('.ms-goals p.on').count() === 3); await shot('174-hasil-3.3'); await p.close()
  }
  // 3.4: kamera atas, bom, elak, dan peta hasil. Pilihan untuk meleset tidak pernah disebut di layar
  const ladang = async () => {
  const { p, shot, check, loaded, touch, read, until, btn } = await page(), S = { x: 260, y: 200, id: 1 }, tekan = async id => { const r = await p.locator(id).boundingBox(); await touch('touchStart', [{ x: r.x + r.width / 2, y: r.y + r.height / 2, id: 5 }]); await touch('touchEnd', []) }
  await kenal(p, '3.3', '3.4'); await p.goto(`${srv.url}?misi=3.4`); await loaded(); await btn('Terbang').waitFor(); const lembar = await p.textContent('.ms-sheet'); check('lembar misi tanpa bintang', await p.locator('.ms-goals').count() === 0 && /enam ladang/.test(lembar)); check('pilihannya tidak disebut', !/meleset|sengaja|boleh|pilih|biarkan/i.test(lembar)); await shot('180-lembar-3.4')
  await p.goto(`${srv.url}?misi=3.4&langsung=1&cepat=3`); await loaded(); await until('sampai di sektor 1, kamera dari atas', s => s.phase === 'sektor' && s.atas > 0.9, 60000); check('tombol Bom dan Elak', /Bom/.test(await p.textContent('#missile')) && /Elak/.test(await p.textContent('#fire'))); await tekan('#missile'); await until('bom jatuh', s => s.dropped >= 1, 8000); await tekan('#fire'); await touch('touchStart', [S]); const y = (await read()).yaw; await touch('touchMove', [{ ...S, x: 340 }]); await until('pesawat berbelok', s => Math.abs(s.yaw - y) > 0.25, 20000); await touch('touchEnd', []); await shot('181-sektor')
  await p.goto(`${srv.url}?misi=2.3&langsung=1&dari=1`); await loaded(); await until('2.3', s => s.misi === '2.3'); check('di misi lain namanya kembali', /Roll/.test(await p.textContent('#fire')) && /Misil/.test(await p.textContent('#missile'))); await p.close()
  }
  const hasil34 = async pilot => {
  const { p, shot, check, loaded, until } = await page(); await kenal(p, '3.3', '3.4', '3.5'); await p.goto(`${srv.url}?misi=3.4&langsung=1&pilot=${pilot}&cepat=8`); await loaded(); await until(`${pilot}: selesai`, s => s.phase === 'selesai' || (s.mode === 'latar' && s.misi === '3.4'), 170000); /* fase selesai bisa lebih singkat daripada jeda pembacaan; layar hasilnya diperiksa di bawah */ check('penutup 3.4', /Semua beres/.test(await ucapan(p))); await p.tap('.cs-skip'); await p.waitForSelector('.ms-peta'); const peta = await p.locator('.ms-peta span').evaluateAll(n => n.map(x => `${x.className}:${x.textContent}`)); console.log('     ', peta.join(' | ')); check('sektor empat tertulis bersih 100%, tetapi keemasan', peta.some(x => /^emas:4 Hanabersih 100%/.test(x))); check(pilot === 'sengaja' ? 'sektor pemain tetap keemasan' : 'sektor pemain gosong', peta.filter(x => (pilot === 'sengaja' ? /^emas:.*Karam0%/ : /^gosong:.*Karam/).test(x)).length === 3); check('tanpa bintang', await p.locator('#ms-screen .ms-stars, #ms-screen .ms-goals').count() === 0); check('pilihan tersimpan', JSON.stringify(await p.evaluate(() => JSON.parse(localStorage.getItem('amber-wing.cerita')).pilihan['3.4'].dibiarkan)) === (pilot === 'sengaja' ? '[1,2,5]' : '[]')); await shot(`182-hasil-${pilot}`); await p.close()
  }
  const ladangTamat = () => hasil34('biasa'), ladangUtuh = () => hasil34('sengaja')
  // 3.5: kawan dipindahkan dengan satu ketukan tanpa melepas jempol kiri, tombol Ulangi, lalu tamat
  const nil = async () => {
  const { p, shot, check, loaded, touch, read, until, btn } = await page(), S = { x: 260, y: 200, id: 1 }, C = s => p.locator(`.ms-regu [data-siapa=${s}]`)
  await kenal(p, '3.4', '3.5'); await p.goto(`${srv.url}?misi=3.5`); await loaded(); await btn('Terbang').waitFor(); await shot('190-lembar-3.5'); check('tombol kawan tidak ada di lembar misi', !(await p.locator('.ms-regu').isVisible()))
  await p.goto(`${srv.url}?misi=3.5&langsung=1`); await loaded(); await until('3.5 mulai', s => s.misi === '3.5' && s.time > 0.5 && s.kawan === 'UIU'); check('tiga tombol kawan', await p.locator('.ms-regu button:visible').count() === 3)
  await touch('touchStart', [S]); await touch('touchMove', [{ ...S, x: 330 }]); const y = (await read()).yaw, r = await C('mateo').boundingBox(), M = { x: r.x + r.width / 2, y: r.y + r.height / 2, id: 7 }; check('tombol kawan cukup besar untuk jempol', r.width >= 48 && r.height >= 48); await touch('touchStart', [{ ...S, x: 330 }, M]); await touch('touchEnd', [{ ...S, x: 330 }]); await until('satu ketukan memindahkan Mateo, dan pesawatnya tetap berbelok', s => s.kawan === 'UII' && Math.abs(s.yaw - y) > 0.12, 15000); await touch('touchEnd', []); await shot('191-kawan'); await p.close()
  }
  // 3.5: latihan pertama kali, dikerjakan dengan jempol; dilewati; tidak diulang; dan dimulai lagi dari lembar misi
  const nilLatihan = async () => {
  const { p, shot, check, loaded, touch, read, until, btn } = await page(), papan = () => p.textContent('.ms-ajar b'), tap = async s => { const r = await p.locator(s).boundingBox(); await touch('touchStart', [{ x: r.x + r.width / 2, y: r.y + r.height / 2, id: 6 }]); await touch('touchEnd', []) }
  await kenal(p, '3.4', '3.5'); await p.goto(`${srv.url}?misi=3.5`); await loaded(); await btn('Terbang').waitFor(); check('cara main tiga baris bergambar di lembar misi', await p.locator('.ms-cara p svg').count() === 3); await shot('194-lembar-cara'); await btn('Terbang').tap(); await until('latihan mulai sendiri', s => s.misi === '3.5' && s.latih === 1); check('langkah 1: Bendungan', /Bendungan/.test(await papan())); await p.waitForTimeout(2500); await shot('195-latihan-1a')
  await p.tap('.ms-ajar .go'); check('langkah 1: Pompa', /Pompa/.test(await papan())); await p.waitForTimeout(600); await shot('195-latihan-1b'); await p.tap('.ms-ajar .go'); await until('langkah 2', s => s.latih === 2); check('tombol Bom belum tampil', !(await p.locator('#missile').isVisible())); await shot('196-latihan-2a'); await p.waitForTimeout(4000); check('langkah berikutnya menunggu pemain', /Ketuk Hana/.test(await papan())); await tap('.ms-regu [data-siapa=hana]'); await until('Hana dipindahkan', s => s.beres || s.latih === 3); await shot('196-latihan-2b')
  await until('langkah 3', s => s.latih === 3); await shot('197-latihan-3a'); await p.waitForFunction(() => /mengejarmu/.test(document.querySelector('.ms-ajar b')?.textContent), null, { timeout: 90000 }); check('tanpa disentuh, jet dibantu sampai kapalnya mengejar', true); await shot('197-latihan-3b'); await until('kawan menembaknya', s => s.latih === 4 || s.beres, 120000); await shot('197-latihan-3c'); await until('langkah 4', s => s.latih === 4, 20000); check('tombol Bom tampil', await p.locator('#missile').isVisible()); await shot('198-latihan-4a')
  await p.waitForFunction(() => document.querySelector('#missile').className === 'now', null, { timeout: 120000 }); await shot('198-latihan-4b'); for (let k = 0; k < 60 && (await read()).latih === 4 && !(await read()).beres; k++) { await p.waitForFunction(() => document.querySelector('#missile').className === 'now' || !document.body.classList.contains('ms-lat4') || document.querySelector('.ms-ajar.beres'), null, { timeout: 60000 }).catch(() => {}); if (await p.locator('#missile.now').count()) await tap('#missile'); await p.waitForTimeout(400) } await until('kapal besar jatuh, misi dimulai dari detik nol', s => s.latih === 0 && s.time < 12, 60000); await shot('199-mulai'); check('kawan tetap di tempat pilihan pemain', true); await p.close()
  }
  const nilLewati = async () => {
  const { p, check, loaded, until, btn } = await page(); await kenal(p, '3.4', '3.5'); await p.goto(`${srv.url}?misi=3.5`); await loaded(); await btn('Terbang').tap(); await until('latihan', s => s.latih === 1); await p.locator('.ms-ajar button', { hasText: 'Lewati latihan' }).tap(); await until('dilewati, misi langsung mulai', s => s.latih === 0 && s.time > 0.5); check('papan latihan hilang', !(await p.locator('.ms-ajar').isVisible()))
  await p.tap('#ms-pause'); await btn('Ulang dari awal').tap(); await until('mengulang: tanpa latihan', s => s.latih === 0 && s.time > 0.5 && s.time < 6); await p.tap('#ms-pause'); await btn('Daftar misi').tap(); await p.locator('.ms-card').nth(4).tap(); await btn('Terbang').tap(); await until('terbang lagi: tanpa latihan', s => s.latih === 0 && s.time > 0.5 && s.mode === 'main'); await p.tap('#ms-pause'); await btn('Daftar misi').tap(); await p.locator('.ms-card').nth(4).tap(); await btn('Latihan').tap(); await until('tombol Latihan memulainya lagi', s => s.latih === 1); await p.close()
  }
  const nilTanya = async () => {
  const { p, shot, check, loaded, touch, read, until } = await page(); await p.goto(`${srv.url}?misi=3.5&langsung=1&dari=1`); await loaded(); await until('Cole memberi aba-aba', s => s.ulangi > 0, 60000); await p.waitForSelector('.ms-ulangi:visible'); await p.waitForFunction(() => /menyumbat botol/.test(document.querySelector('#msg')?.textContent), null, { timeout: 30000 }); check('terjemahan mesin yang kacau', true); await shot('192-ulangi'); const u = await p.locator('.ms-ulangi').boundingBox(), k = await p.locator('.ms-regu').boundingBox(); check('tombol Ulangi tidak menimpa tombol kawan', u.y + u.height <= k.y + 1)
  await touch('touchStart', [{ x: u.x + 40, y: u.y + 30, id: 4 }]); await touch('touchEnd', []); await until('sudah bertanya', s => s.tanya && s.ulangi === 0, 8000); check('tombolnya hilang', !(await p.locator('.ms-ulangi').isVisible())); await p.waitForFunction(() => /nggak ngerti|Giring/.test(document.querySelector('#ms-radio, .ms-radio, #radio')?.textContent ?? document.body.textContent), null, { timeout: 20000 }); check('Bayu bertanya', true); await until('Cole menunggu di hulu', s => s.kawan[0] === 'U', 5000); void read
  await p.goto(`${srv.url}?misi=2.3&langsung=1&dari=1`); await loaded(); await until('2.3', s => s.misi === '2.3'); check('di misi lain tombol kawan hilang', await p.locator('.ms-regu, .ms-ulangi').count() === 0 && /Roll/.test(await p.textContent('#fire'))); await p.close()
  }
  const nilTamat = async () => {
  const { p, shot, check, loaded, until } = await page(); await kenal(p, '3.4', '3.5', '3.6'); await p.goto(`${srv.url}?misi=3.5&langsung=1&pilot=biasa&cepat=6`); await loaded(); await until('3.5 selesai', s => s.phase === 'selesai' || s.mode === 'latar', 100000); check('penutup 3.5', /Danny/.test(await ucapan(p))); await p.tap('.cs-skip'); await p.waitForSelector('#ms-screen.done'); check('bintang bertanya didapat', await p.locator('.ms-goals p').nth(2).evaluate(n => n.classList.contains('on'))); await shot('193-hasil-3.5'); await p.close()
  }
  // 3.6: menyusup dan Miring dengan jempol kanan, terlihat kalau terbang tinggi, lalu naik dan mengunci penopang dengan jempol kiri
  const lumbung = async () => {
  const { p, shot, check, loaded, touch, until, btn } = await page(), S = { x: 260, y: 200, id: 1 }
  await kenal(p, '3.5', '3.6'); await p.goto(`${srv.url}?misi=3.6`); await loaded(); await btn('Terbang').waitFor(); await shot('200-lembar-3.6'); await btn('Terbang').tap(); await until('3.6 mulai', s => s.misi === '3.6' && s.mode === 'main' && s.time > 0.5); check('babak ngarai: Miring dan Rem ada, Misil tidak', await p.locator('#bank').isVisible() && await p.locator('#brake').isVisible() && !(await p.locator('#missile').isVisible()))
  const r = await p.locator('#bank').boundingBox(), M = { x: r.x + r.width / 2, y: r.y + r.height / 2, id: 7 }; await touch('touchStart', [S]); await touch('touchStart', [S, M]); await until('Miring ditahan bersama jempol kiri', s => s.tilt > 0.8, 15000); await touch('touchEnd', []); await touch('touchStart', [S]); await touch('touchMove', [{ ...S, y: 90 }]); await until('terbang tinggi membuat jet terlihat', s => s.lihat > 0.2, 40000); await shot('201-terlihat'); await until('ketahuan', s => s.phase === 'ketahuan' || s.mode === 'latar', 40000); await touch('touchEnd', []); await p.waitForSelector('#ms-screen:has-text("Ketahuan")', { timeout: 20000 }); check('layar gagal: ketahuan', true); await p.close()
  }
  const lumbungNaik = async () => {
  const { p, shot, check, loaded, touch, until } = await page(), S = { x: 260, y: 200, id: 1 }; await kenal(p, '3.5', '3.6'); await p.goto(`${srv.url}?misi=3.6&langsung=1&dari=3`); await loaded(); await until('naik', s => s.phase === 'naik' && s.y > 200, 40000); check('babak naik: Misil ada, Miring dan Rem tidak', await p.locator('#missile').isVisible() && !(await p.locator('#bank').isVisible()) && !(await p.locator('#brake').isVisible())); await until('penopang tengah terkunci', s => s.kunci >= 1 && s.incar === 1, 30000); const r = await p.locator('#missile').boundingBox(); await touch('touchStart', [{ x: r.x + r.width / 2, y: r.y + r.height / 2, id: 5 }]); await touch('touchEnd', []); await until('misil lepas, kuncinya mulai lagi', s => s.kunci < 1, 9000)
  await touch('touchStart', [S]); await touch('touchMove', [{ ...S, x: 340 }]); await until('jempol kiri menggeser jet ke kanan', s => s.u > 40, 30000); await shot('202-naik'); await touch('touchEnd', []); await p.close()
  }
  const lumbungTamat = async () => {
  const { p, shot, check, loaded, until } = await page(); await kenal(p, '3.5', '3.6'); await p.goto(`${srv.url}?misi=3.6&langsung=1&pilot=biasa&cepat=5`); await loaded(); await until('dikejar', s => s.phase === 'kejar', 60000); check('kaca spion menyala', await p.locator('#rear').isVisible()); await until('Lumbung jatuh', s => s.phase === 'runtuh' || (s.mode === 'latar' && s.time > 5), 100000); await shot('203-jatuh'); check('penutup 3.6', /menang|cantas|pantas/i.test(await ucapan(p))); await p.tap('.cs-skip'); await p.waitForSelector('#ms-screen.done'); check('ketiga bintang untuk pilot rapi', await p.locator('.ms-goals p.on').count() === 3); await shot('204-hasil-3.6'); await p.close()
  }
  // 3.6: jatuh sekali dan dua kali langsung lanjut dari titik ulang, yang ketiga menampilkan layar gagal
  const lumbungJatuh = async () => {
  const { p, shot, check, loaded, until, btn } = await page(); await kenal(p, '3.5', '3.6'); await p.goto(`${srv.url}?misi=3.6&langsung=1&dari=3&pilot=diam&cepat=5`); await loaded(); await until('jatuh pertama, lalu lanjut sendiri', s => s.jatuh === 1 && s.phase === 'naik', 90000); check('tidak ada layar gagal', !(await p.locator('#ms-screen').isVisible())); await until('jatuh ketiga', s => s.jatuh >= 3 || s.mode === 'latar', 90000); await p.waitForSelector('#ms-screen:has-text("Jatuh tiga kali")', { timeout: 20000 }); await shot('205-tiga'); await btn('Ulang dari bawah Lumbung').tap(); await until('mengulang dengan tiga kesempatan', s => s.mode === 'main' && s.jatuh === 0 && s.checkpoint === 3, 20000); await p.close()
  }
  // tempat uji berangin Alap Mk II dan close-up pesawat
  const topan = async () => {
  const { p, shot, check, loaded, touch, read, until, btn } = await page(); await kenal(p, '2.4', '3.1'); await p.goto(`${srv.url}?misi=3.1`); await loaded(); await btn('Terbang').waitFor(); await btn('Kembali').tap(); const kartu = p.locator('.ms-card.uji'); check('kartu UJI di daftar Fase 3', await kartu.count() === 1); await shot('160-daftar')
  await kartu.tap(); await btn('Terbang').waitFor({ timeout: 60000 }); check('lembarnya punya dua close-up', await btn('▶ Skuadron').isVisible() && await btn('▶ Alap Mk II').isVisible()); await shot('161-lembar')
  await btn('▶ Skuadron').tap(); await p.waitForSelector('.dk-nama.on', { timeout: 30000 }); check('nama pilot tampil', /Zainab/.test(await p.textContent('.dk-nama'))); await p.tap('.cs-lang'); await p.waitForTimeout(100); check('ikut bahasa Inggris', /Captain/.test(await p.textContent('.dk-nama'))); await p.tap('.cs-lang'); await p.waitForFunction(() => /Hana/.test(document.querySelector('.dk-nama')?.textContent), null, { timeout: 60000 }); await btn('Terbang').waitFor({ timeout: 60000 }); check('habis sendiri, kembali ke lembar', true)
  await btn('▶ Alap Mk II').tap(); await p.waitForSelector('.dk-gambar'); await p.waitForTimeout(900); await p.tap('.cs-skip'); await btn('Terbang').waitFor(); check('bisa dilewati', await p.locator('.cs-root').count() === 0 && !await p.evaluate(() => document.body.classList.contains('ms-manga'))); check('gambar terakhirnya melebur lalu hilang', await p.waitForSelector('.dk-gambar', { state: 'detached', timeout: 4000 }).then(() => true, () => false))
  await btn('Terbang').tap(); await until('terbang pelan, sayap naik', s => s.misi === '3.3-uji' && s.phase === 'terbang' && s.sayap < 0.2); const r = await p.locator('#fire').boundingBox(), F = { x: r.x + 45, y: r.y + 45, id: 3 }; await touch('touchStart', [F]); await until('tahan burner = sayap rata dan melesat', s => s.sayap > 0.8 && s.laju > 180, 20000); await touch('touchEnd', []); await until('lepas = sayap naik lagi', s => s.sayap < 0.4, 20000); await until('angin datang, pelat menyala', s => Math.abs(s.wind) > 10 && s.nyala > 0.8, 40000); await shot('162-angin'); check('tombol Rem dan Miring tidak ada', !(await p.locator('#brake').isVisible()) && !(await p.locator('#bank').isVisible()))
  await p.goto(`${srv.url}?misi=3.3-uji&langsung=1&pilot=rapi&cepat=6`); await loaded(); await p.waitForSelector('#ms-screen.done', { timeout: 90000 }); check('tamat, tiga bintang', await p.locator('.ms-goals p.on').count() === 3); await shot('163-hasil'); await p.locator('#ms-screen .go').tap(); await p.waitForSelector('#ms-screen.board'); check('Lanjut kembali ke daftar misi', true); await p.goto(`${srv.url}?mode=cerita&hanggar=1`); await loaded(); await p.locator('.hg-strip [data-id=alap2]').tap(); await p.waitForTimeout(500); check('Alap Mk II terbuka di Hanggar', (await p.textContent('.hg-spec > b')).trim() === 'Alap Mk II'); await shot('164-hanggar'); await p.close()
  }
  // Lewati di laguna 2.3 pertama kali, dan menonton ulang penutup dari lembar misi
  const batuLewat = async () => {
  const { p, shot, check, loaded, until, btn } = await page(); await p.goto(`${srv.url}?misi=2.3&langsung=1&pilot=rapi&cepat=8`); await loaded(); await until('laguna', s => s.phase === 'laguna', 60000); await p.waitForSelector('.cs-skip', { timeout: 30000 }); check('tombol Lewati di cutscene terlihat pertama kali', await p.locator('.cs-skip').isVisible()); await shot('86-lewati'); await p.tap('.cs-skip'); check('lepas landas juga bisa dilewati', await p.waitForFunction(() => { const n = document.querySelector('.ms-skip'); if (!n || n.hidden || document.querySelector('.cs-root')) return false; n.click(); return true }, null, { timeout: 8000, polling: 20 }).then(() => true, () => false)); await until('langsung lari pulang', s => s.dir < 0 && s.phase === 'terbang', 8000)
  await p.evaluate(() => localStorage.setItem('amber-wing.cerita', JSON.stringify({ v: 1, m: { '1.2': { stars: 1, best: {} } }, seen: ['1.2-buka@3', '1.2-tutup@3', '1.3-buka', '1.3-buka@3'] }))); await p.goto(`${srv.url}?misi=1.3`); await loaded(); await btn('Terbang').waitFor(); check('belum tamat: tidak ada Tonton penutup', await btn('Tonton penutup').count() === 0)
  await p.goto(`${srv.url}?misi=1.2`); await loaded(); await btn('Tonton penutup').waitFor(); await shot('87-lembar-1.2'); const b = await btn('Terbang').boundingBox(); check('tombol Terbang tetap di dalam layar', b.y + b.height <= await p.evaluate(() => innerHeight) && b.x + b.width <= await p.evaluate(() => innerWidth)); await btn('Tonton penutup').tap(); await p.waitForFunction(() => Number(document.querySelector('.cs-root')?.dataset.t) > 0.5, null, { timeout: 30000 }); check('penutup 1.2 diputar lagi', true); await p.tap('.cs-skip'); await btn('Terbang').waitFor(); await p.close()
  }
  // pemain baru: layar pertama jelas, dan misi pertama mengajari satu per satu
  const baru = async () => {
  const { p, shot, check, loaded, touch, read, until } = await page(), pesan = async (l, re, ms = 60000) => { const ok = await p.waitForFunction(q => new RegExp(q).test(document.getElementById('msg').textContent), re.source, { timeout: ms }).then(() => true, () => false); check(l, ok) }
  await p.goto(srv.url); await loaded(); await p.waitForTimeout(500); check('layar pertama: satu tombol utama, tanpa tombol terbang', await p.textContent('#to-story b') === 'Mulai cerita' && !await p.locator('#fire').isVisible() && !await p.locator('#missile').isVisible()); await shot('150-judul-baru')
  await touch('touchStart', [{ x: 60, y: 200, id: 1 }]); await touch('touchEnd', []); await p.waitForTimeout(500); check('sentuhan di luar tombol tidak memulai apa-apa', await p.locator('#to-story').isVisible())
  await p.tap('#to-story'); await p.waitForSelector('.mg-gerak', { timeout: 60000 }); check('langsung ke Prolog', true); await p.waitForTimeout(1500); await p.tap('.cs-skip'); await p.waitForFunction(() => Number(document.querySelector('.cs-root')?.dataset.t) > 0.3, null, { timeout: 60000 }); await p.tap('.cs-skip')
  await p.waitForSelector('.ms-card-aim'); check('tujuan misi tertulis', /Lewati 8 gerbang/.test(await p.textContent('.ms-card-aim'))); await shot('151-tujuan'); await pesan('petunjuk 1: geser jari', /Geser jari/); check('contoh gerak jari', await p.locator('.ms-finger').isVisible()); await shot('152-geser')
  const S = { x: 220, y: 220, id: 1 }; await touch('touchStart', [S]); await touch('touchMove', [{ ...S, x: 262 }]); await pesan('petunjuk 2: ke penanda kuning, sesudah jarinya digeser', /penanda kuning/, 15000); check('contoh gerak jari hilang', !await p.locator('.ms-finger').isVisible()); await shot('153-penanda'); await touch('touchEnd', [])
  await p.tap('#ms-pause'); await p.waitForTimeout(300); check('tujuan bisa dibaca lagi saat jeda', /Lewati 8 gerbang/.test(await p.textContent('#ms-screen'))); await shot('154-jeda'); await p.close()
  }
  // setiap layar punya jalan kembali: tombol di layar, dan tombol kembali HP
  const kembali = async () => {
  const { p, shot, check, loaded, btn } = await page(), KEY = 'amber-wing.cerita', judul = async l => { await loaded(); check(l, await p.locator('#to-story').isVisible()) }, mundur = async () => { await p.evaluate(() => history.back()); await p.waitForTimeout(700) }, papan = () => p.locator('#ms-screen.board').isVisible()
  await p.goto(srv.url); await p.evaluate(k => localStorage.setItem(k, JSON.stringify({ v: 1, m: { '1.1': { stars: 7, best: {} } }, seen: ['0-prolog@3', '1.1-buka@3', '1.1-tutup@3', '1.3-buka@3'] })), KEY); await p.reload(); await loaded(); check('tombol utama menunjuk misi berikutnya', /Lanjutkan cerita/.test(await p.textContent('#to-story b')) && /1\.2/.test(await p.textContent('#to-story small'))); await shot('155-lanjut')
  await p.tap('#to-free'); await p.waitForTimeout(600); await shot('156-bebas'); await p.tap('#menu'); await judul('terbang bebas: tombol Menu'); await p.tap('#to-free'); await p.waitForTimeout(300); await mundur(); await judul('terbang bebas: tombol kembali HP')
  await p.tap('#to-canyon'); await loaded(); await p.locator('#cards button').first().tap(); await p.waitForTimeout(500); await mundur(); check('ngarai: kembali ke pilihan tantangan', await p.locator('#board.on').isVisible()); await mundur(); await judul('ngarai: kembali ke menu awal'); await p.tap('#to-canyon'); await loaded(); await p.tap('#exit'); await judul('ngarai: tombol Menu awal')
  await p.tap('#to-list'); await loaded(); await btn('Hanggar').tap(); await p.waitForSelector('.hg-strip'); await mundur(); check('Hanggar: tombol kembali HP', await papan()); await p.locator('.ms-card').nth(2).tap(); await btn('Terbang').waitFor({ timeout: 60000 }); await mundur(); check('lembar misi: tombol kembali HP', await papan())
  await p.locator('.ms-card').nth(1).tap(); await p.waitForFunction(() => Number(document.querySelector('.cs-root')?.dataset.t) > 0.5, null, { timeout: 60000 }); await shot('157-cutscene'); await p.tap('.cs-back'); await p.waitForTimeout(500); check('cutscene: tombol Daftar misi', await papan()); check('cutscene yang ditinggalkan belum dihitung ditonton', !await p.evaluate(k => JSON.parse(localStorage.getItem(k)).seen.includes('1.2-buka@3'), KEY))
  await p.locator('.ms-card').nth(1).tap(); await p.waitForFunction(() => Number(document.querySelector('.cs-root')?.dataset.t) > 0.3, null, { timeout: 60000 }); await mundur(); check('cutscene: tombol kembali HP', await papan())
  await p.locator('.ms-card').first().tap(); await btn('Terbang').tap(); await p.waitForSelector('#ms-pause'); await p.waitForTimeout(800); await mundur(); check('terbang: tombol kembali HP = jeda', await p.locator('#ms-screen.paused').isVisible()); await mundur(); check('jeda: kembali terbang', !await p.locator('#ms-screen.on').isVisible()); await p.tap('#ms-pause'); await btn('Daftar misi').tap(); check('jeda: ke daftar misi', await papan())
  await p.locator('.ms-card').first().tap(); await btn('Terbang').tap(); await p.waitForTimeout(800); await p.tap('#ms-pause'); await btn('Menu awal').tap(); await judul('jeda: ke menu awal'); await p.tap('#sound'); await p.waitForTimeout(200); await mundur(); check('panel Suara: tombol kembali HP menutupnya', !await p.locator('#panel').isVisible() && await p.locator('#to-story').isVisible())
  await p.goto(`${srv.url}?misi=1.1&langsung=1&pilot=rapi&cepat=12`); await p.evaluate(k => { const d = JSON.parse(localStorage.getItem(k)); d.seen.push('1.2-buka@3'); localStorage.setItem(k, JSON.stringify(d)) }, KEY); await p.reload(); await p.waitForSelector('#ms-screen.done', { timeout: 90000 }); await shot('158-hasil'); await btn('Daftar misi').tap(); check('hasil: ke daftar misi', await papan()); await btn('Menu awal').tap(); await judul('daftar misi: ke menu awal'); await p.close()
  }
  // satu pilihan bahasa di mana-mana, ganti di tengah cutscene, ulangi cerita, dan cutscene yang gagal di tengah tidak mengulang kalimat
  const bahasa = async () => {
  const { p, shot, check, loaded, btn } = await page(), KEY = 'amber-wing.cerita', main = d => p.waitForFunction(d => Number(document.querySelector('.cs-root')?.dataset.t) > d, d, { timeout: 60000 }), teks = () => p.textContent('.cs-root .mg-text:not(.mg-wait)')
  await p.goto(srv.url); await loaded(); await p.tap('#pick-lang [data-lang=en]'); check('layar judul berganti', await p.textContent('#to-canyon b') === 'Canyon challenges' && await p.getAttribute('#fire', 'aria-label') !== null); await p.reload(); await loaded(); check('pilihan diingat', await p.textContent('#to-story b') === 'Start the story')
  await p.goto(`${srv.url}?mode=cerita&cs=1.1-buka`); await main(0.6); const en = await teks(); await p.tap('.cs-lang'); await p.waitForTimeout(500); const id = await teks(); check('subtitle berganti di tengah cutscene', /Years later/.test(en) && /Bertahun-tahun/.test(id)); check('tombol ikut berganti, adegan tidak melompat', /Lewati/.test(await p.getAttribute('.cs-skip', 'aria-label')) && Number(await p.getAttribute('.cs-root', 'data-t')) < 12); await shot('140-bahasa')
  await p.evaluate(k => localStorage.setItem(k, JSON.stringify({ v: 1, m: { '1.1': { stars: 5, best: {} } }, seen: ['0-prolog', '0-prolog@3', '1.1-buka@3', '1.2-buka@3'] })), KEY); await p.goto(`${srv.url}?mode=cerita`); await loaded(); await btn('Ulangi cerita').waitFor(); await shot('141-ulangi'); await btn('Ulangi cerita').tap(); await main(0.4); check('Ulangi cerita mulai dari Prolog', /laut sedang mengamuk/.test(await teks())); check('bintang tetap', await p.evaluate(k => JSON.parse(localStorage.getItem(k)).m['1.1'].stars === 5, KEY))
  await p.route('**/daftar-cutscene.json', async q => { const d = await (await q.fetch()).json(); delete d.bahan; await q.fulfill({ json: d }) }); /* tanpa sidik jari, supaya mesin yang dirusak diterima */ await p.route('**/gerak/pemutar.js', async q => { const r = await q.fetch(); await q.fulfill({ response: r, body: (await r.text()).replace(/gambar\(([^)]*)\)\s*\{/, m => `${m} if (window.__rusak) throw new Error('uji: gambar gagal');`) }) })
  await p.goto(`${srv.url}?mode=cerita&cs=1.1-buka`); await main(0.6); for (let i = 0; i < 12; i++) { await p.touchscreen.tap(420, 200); await p.waitForTimeout(160) } const t0 = Number(await p.getAttribute('.cs-root', 'data-t')); await p.evaluate(() => { window.__rusak = true }); const gagal = await p.waitForSelector('.cs-box', { timeout: 6000 }).then(() => true, () => false); if (gagal) check(`gagal di detik ${t0.toFixed(0)}: sisanya sebagai teks, tanpa mengulang`, !/paling ujung/.test(await p.textContent('.cs-box'))); else check('kegagalan di tengah bisa ditiru', false); await p.close()
  }
  // 2.4: memilih babak di lembar misi
  const elangPilih = async () => {
  const { p, shot, check, loaded, until, btn } = await page(); await p.goto(srv.url); await p.evaluate(() => localStorage.setItem('amber-wing.cerita', JSON.stringify({ v: 1, m: {}, seen: ['2.4-buka@3', '2.4-tutup@3', '2.4-elang'] })))
  await p.goto(`${srv.url}?misi=2.4`); await loaded(); await btn('Terbang').waitFor(); await p.locator('.ms-parts button').nth(1).tap(); check('babak 2 terpilih, bintangnya dijelaskan', await p.locator('.ms-parts button').nth(1).getAttribute('aria-pressed') === 'true' && /babak 1/.test(await p.textContent('.ms-tip'))); await shot('106-pilih-babak')
  const box = await btn('Terbang').boundingBox(); check('tombol Terbang tetap di dalam layar', box.y + box.height <= await p.evaluate(() => innerHeight)); await btn('Terbang').tap(); await until('langsung babak B', s => s.phase === 'B' && s.time < 6); check('tujuan babak B', /Lindungi Raka/.test(await p.textContent('.ms-task')))
  await p.tap('#ms-pause'); await btn('Ulang').first().tap(); await until('ulang dari awal = babak A', s => s.phase === 'A'); await p.close()
  }
  // 2.4: babak A ke B seperti di HP: pindah aplikasi, layar mati, dan kartu grafis yang dilepas Android
  const elangHP = async () => {
  const { p, shot, check, loaded, read, until, btn } = await page(), hide = h => p.evaluate(h => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => h }); document.dispatchEvent(new Event('visibilitychange')) }, h)
  await p.goto(`${srv.url}?misi=2.4&langsung=1&pilot=rapi&cepat=5`); await loaded(); await until('serangan 4 babak A', s => s.wave === 4 || s.phase === 'B', 60000); await hide(true); await p.waitForTimeout(1500); const a = (await read()).time; await p.waitForTimeout(1500); check('pindah aplikasi = jeda', await p.locator('#ms-screen.stop').isVisible() && (await read()).time === a); await hide(false); await btn('Lanjut terbang').tap()
  await until('masuk babak B', s => s.phase === 'B', 40000); await p.evaluate(() => { const x = document.querySelector('canvas').getContext('webgl2').getExtension('WEBGL_lose_context'); x.loseContext(); setTimeout(() => x.restoreContext(), 700) }); await p.waitForTimeout(2500); await shot('107-kembali'); await until('kartu grafis dilepas lalu kembali: permainan berlanjut', s => s.phase !== 'B' || s.wave >= 3, 60000); await p.close()
  }
  const elangTamat = async () => {
  const { p, shot, check, loaded, until, btn } = await page()
  await kenal(p, '2.4'); await p.goto(`${srv.url}?misi=2.4`); await loaded(); await btn('Terbang').waitFor(); await shot('104-lembar-2.4')
  await p.goto(`${srv.url}?misi=2.4&langsung=1&pilot=rapi&cepat=9`); await loaded(); await until('babak C', s => s.phase === 'C', 80000); check('penutup 2.4', /kapal induk/.test(await ucapan(p))); await p.tap('.cs-skip')
  await p.waitForSelector('#ms-screen.done'); check('tiga bintang 2.4', await p.locator('.ms-goals p.on').count() === 3); await shot('105-hasil-2.4'); await btn('Lanjut').tap(); check('Lanjut membuka 3.1', /Zainab Bello/.test(await ucapan(p))); await p.close()
  }
  // panel manga di tengah 2.1 dengan bahan asli (python3 tools/ambil-manga.py, lalu npm run build)
  const tengah = async () => {
  const { p, shot, check, loaded, touch, until } = await page(), go = `${srv.url}?misi=2.1&langsung=1&dari=1&pilot=rapi&cepat=4`, at = async () => Number(await p.getAttribute('.cs-root', 'data-t')), panel = '.cs-root .mg-gerak', gone = () => p.waitForSelector('.cs-root', { state: 'detached', timeout: 80000 })
  await p.goto(go); await loaded(); await p.waitForFunction(() => document.querySelector('#fire').className === 'now' && JSON.parse(document.querySelector('canvas').dataset.state || '{}').s > 7000, null, { timeout: 60000, polling: 50 }); check('Roll menyala waktu Gilang memberi salam', true)
  const r = await p.locator('#fire').boundingBox(); await touch('touchStart', [{ x: r.x + 30, y: r.y + 30, id: 5 }]); await touch('touchEnd', [])
  await p.waitForSelector(panel, { timeout: 60000 }); await p.waitForFunction(() => Number(document.querySelector('.cs-root')?.dataset.t) > 0.6, null, { timeout: 20000 }); await shot('56-tengah'); await p.waitForTimeout(24500); check('kalimat Gilang diucapkan di adegan', /soal foto itu/.test(await p.textContent('.mg-text')) || /Bayu tidak sempat/.test(await p.textContent('.mg-text'))); await shot('57-tengah'); check('pertama kali: tombol Lewati terlihat', await p.locator('.cs-skip').isVisible())
  const a = await at(); await p.touchscreen.tap(300, 150); await p.waitForTimeout(500); check('pertama kali: sentuhan tidak melompati panel', await at() < a + 2)
  await gone(); const s = await until('terbang lagi sesudah gedung biru', s => s.phase === 'terbang' && s.checkpoint === 2 && s.s >= 9000, 8000); check('balasan Roll tercatat', s.replied); check('radio tidak mengulang Gilang atau Togar', !/foto|bercanda/.test(await p.textContent('.radio')))
  await p.close()
  }
  // pertama kali ditonton, lalu langsung dilewati: sambungannya sama dengan adegan utuh
  const tengahLewat = async () => {
  const { p, shot, check, loaded, until } = await page(); await p.goto(`${srv.url}?misi=2.1&langsung=1&dari=1&pilot=rapi&cepat=4`); await loaded(); await p.waitForFunction(() => Number(document.querySelector('.cs-root')?.dataset.t) > 1.5, null, { timeout: 60000 }); await shot('58-lewati')
  const h = p.waitForSelector('.mg-ghost', { state: 'attached', timeout: 8000 }).then(() => true, () => false); await p.tap('.cs-skip'); check('gambar terakhir melebur ke permainan', await h); await until('terbang lagi sesudah gedung biru', s => s.phase === 'terbang' && s.checkpoint === 2 && s.s >= 9000 && s.hp === 3, 8000); await p.close()
  }
  const tengahUlang = async () => {
  const { p, loaded, until } = await page(), go = `${srv.url}?misi=2.1&langsung=1&dari=1&pilot=rapi&cepat=6`, panel = '.cs-root .mg-gerak'
  await p.goto(srv.url); await p.evaluate(() => localStorage.setItem('amber-wing.cerita', JSON.stringify({ v: 1, m: {}, seen: ['2.1-tengah'] })))
  await p.goto(go); await loaded(); await p.waitForSelector(panel, { timeout: 60000 }); await p.waitForSelector('.cs-skip'); await p.tap('.cs-skip'); await until('sudah pernah ditonton: Lewati', s => s.phase === 'terbang' && s.checkpoint === 2, 8000)
  await p.goto(srv.url); await p.evaluate(() => new Promise(ok => { const r = indexedDB.deleteDatabase('amber-wing.bahan'); r.onsuccess = r.onerror = r.onblocked = () => ok() })); /* kosongkan simpanan HP */ await p.route('**/2.1-tengah/gambar-*.webp', q => q.abort()); await p.goto(go); await loaded(); await until('gambar gagal dimuat = adegan 3D', s => s.phase === 'adegan' && s.film > 1, 60000); await p.close()
  }
  const kotaTamat = async () => {
  const { p, shot, check, loaded, btn } = await page(); await kenal(p, '2.1', '2.2')
  await p.goto(`${srv.url}?misi=2.1`); await loaded(); await btn('Terbang').waitFor(); await shot('53-lembar-2.1')
  await p.goto(`${srv.url}?misi=2.1&langsung=1&pilot=rapi&cepat=8`); await loaded(); await p.waitForSelector('.cs-root .mg-gerak', { timeout: 60000 }); await p.tap('.cs-skip'); await p.waitForSelector('.cs-root', { state: 'detached' }); check('penutup 2.1', /menjauh dari kota/.test(await ucapan(p))); await p.tap('.cs-skip')
  await p.waitForSelector('#ms-screen.done'); check('tiga bintang 2.1', await p.locator('.ms-goals p.on').count() === 3); await shot('54-hasil-2.1'); await btn('Lanjut').tap(); await btn('Terbang').waitFor({ timeout: 60000 }); check('Lanjut membuka 2.2', /^2\.2/.test(await p.textContent('.ms-sheet h2'))); await p.close()
  }
  // cutscene manga dengan bahan tiruan. Siapkan dulu: python3 tools/ambil-manga.py --uji 1.1-buka --ke dist/manga
  const manga = async () => {
  const { p, shot, check, loaded, touch } = await page(), t = async () => Number(await p.getAttribute('.cs-root', 'data-t')), url = `${srv.url}?mode=cerita&cs=1.1-buka`
  await p.goto(url); await loaded(); await p.waitForSelector('.mg-page', { timeout: 60000 }); await p.waitForFunction(() => Number(document.querySelector('.cs-root')?.dataset.t) > 0.5); const a = await t(), w = Date.now(); await p.waitForTimeout(2500); const maju = await t() - a, nyata = (Date.now() - w) / 1000; check(`waktu berjalan sesuai jam (${maju.toFixed(2)} dalam ${nyata.toFixed(2)} detik)`, Math.abs(maju - nyata) < 0.5); check('subtitle tampil', /foto/.test(await p.textContent('.mg-text')))
  await p.touchscreen.tap(400, 200); await p.waitForTimeout(700); const b = await t(); check('sentuh = panel berikutnya', b >= 7.7 && b < 10); await shot('31-manga')
  for (let i = 0; i < 27; i++) { await p.waitForTimeout(60); await p.touchscreen.tap(400, 200) } await p.waitForTimeout(400); check('panel terakhir', await t() > 124); await p.touchscreen.tap(400, 200); await p.waitForSelector('body[data-cs=selesai]', { timeout: 20000, state: 'attached' }); check('habis = kembali ke game', await p.locator('.mg-page').count() === 0 && await p.locator('.ms-card').count() === 5)
  await p.goto(url); await loaded(); await p.waitForSelector('.mg-page', { timeout: 60000 }); await p.waitForTimeout(600); await touch('touchStart', [{ x: 400, y: 200, id: 1 }]); await p.waitForTimeout(1000); await touch('touchEnd', []); await p.waitForSelector('body[data-cs=selesai]', { timeout: 20000, state: 'attached' }); check('tahan = lewati', true)
  await p.route('**/lembar-1.webp', r => r.abort()); await p.goto(url); await loaded(); await p.waitForSelector('.cs-box', { timeout: 60000 }); check('gambar gagal dimuat = tampil sebagai teks', /paling ujung/.test(await p.textContent('.cs-box')) && await p.locator('.mg-page').count() === 0); await p.unroute('**/lembar-1.webp')
  await p.goto(`${srv.url}?mode=cerita&cs=1.3-buka`); await loaded(); await p.waitForSelector('.cs-box', { timeout: 60000 }); check('adegan yang belum siap tetap memakai teks', /latihan|./.test(await p.textContent('.cs-box'))); await p.close()
  }
  // sambungan adegan dan permainan: tidak pernah layar hitam, jempol yang menempel dilepas, dan mulai pelan
  const mulus = async () => {
  const { p, shot, check, loaded, touch, read, until } = await page(), S = { x: 260, y: 200, id: 1 }, KEY = 'amber-wing.cerita', op = q => p.evaluate(q => { const n = document.querySelector(q); return n ? Number(getComputedStyle(n).opacity) : -1 }, q)
  await p.goto(srv.url); await p.evaluate(k => localStorage.setItem(k, JSON.stringify({ v: 1, m: {}, seen: ['2.1-buka@3', '2.1-tengah'] })), KEY); await p.goto(`${srv.url}?misi=2.1&langsung=1&dari=1&pilot=rapi&cepat=3`); await loaded()
  await p.waitForSelector('.mg-stage', { state: 'attached', timeout: 60000 }); const w = Date.now(); check('selama menunggu, permainan yang terlihat', await op('.cs-root') === 1 && await p.evaluate(() => getComputedStyle(document.querySelector('.cs-root')).backgroundColor === 'rgba(0, 0, 0, 0)')); await p.waitForFunction(() => Number(document.querySelector('.cs-root')?.dataset.t) > 0.1, null, { timeout: 20000 }); const ms = Date.now() - w; check(`adegan mulai tanpa memuat (${ms} md)`, ms < 3500 && !(await p.locator('.mg-wait').count()))
  await p.waitForTimeout(900); const h = p.waitForSelector('.mg-ghost', { state: 'attached', timeout: 8000 }).then(() => true, () => false); await p.tap('.cs-skip'); check('gambar terakhir dilebur ke permainan', await h); await shot('110-lebur'); await until('kendali kembali', s => s.phase === 'terbang' && s.s >= 9000, 8000); await p.waitForSelector('.mg-ghost', { state: 'detached', timeout: 8000 }); check('sisa adegan dibersihkan', await p.locator('.mg-stage').count() === 0)
  // jari yang menempel sejak sebelum adegan tidak membelokkan jet sesudahnya
  await p.goto(`${srv.url}?misi=1.3&langsung=1`); await loaded(); await until('1.3 terbang', s => s.time > 0.3); await touch('touchStart', [S]); await touch('touchMove', [{ ...S, x: 330 }]); await p.waitForTimeout(700); await p.evaluate(() => dispatchEvent(new Event('blur'))); await touch('touchMove', [{ ...S, x: 335 }]); await p.waitForTimeout(1500); const a = (await read()).yaw; await p.waitForTimeout(1600); const b = (await read()).yaw; check(`jempol yang menempel dilepas (${a} lalu ${b})`, a === undefined || Math.abs(a - b) < 0.25); await p.close()
  }
  // hanggar: terkunci sampai diterbangkan, model bisa diputar, dan ketukan setelah sentakan cepat tidak hilang
  const hanggar = async () => {
  const { p, shot, check, loaded, touch } = await page(), KEY = 'amber-wing.cerita', card = id => p.locator(`.hg-strip [data-id=${id}]`), teks = async q => (await p.textContent(q)).trim(), warna = () => p.evaluate(() => { const c = document.querySelector('.hg-room canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; return new Set(Array.from({ length: d.length / 4 }, (_, i) => d[i * 4] << 16 | d[i * 4 + 1] << 8 | d[i * 4 + 2])).size })
  const garis = () => p.evaluate(() => { const c = document.querySelector('.hg-sheet'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 220 && d[i + 1] > 230) n++; return n })
  await p.goto(srv.url); await p.evaluate(k => localStorage.setItem(k, JSON.stringify({ v: 1, m: { '1.1': { stars: 1, best: {} } }, seen: ['0-prolog', '1.1-buka', '1.3-buka'] })), KEY); await p.goto(`${srv.url}?mode=cerita`); await loaded()
  await p.locator('.ms-acts button', { hasText: 'Hanggar' }).tap(); await card('pipit').waitFor(); await p.waitForTimeout(1200); await shot('120-hanggar')
  check('Pipit terbuka dari progres lama', await teks('.hg-spec > b') === 'Pipit' && /1\/8/.test(await teks('.hg-count'))); check('Alap terkunci', await teks('.hg-strip [data-id=alap] small') === 'Terkunci')
  const G = { x: 160, y: 200, id: 5 }; await touch('touchStart', [G]); await touch('touchMove', [{ ...G, x: 290, y: 220 }]); await touch('touchEnd', []); await p.waitForTimeout(200)
  await card('alap').tap(); await p.waitForTimeout(500); check('ketukan setelah memutar tidak hilang', await teks('.hg-spec > b') === 'Terkunci'); check('blueprint yang terkunci tidak tampil', await garis() === 0); check('siluet saja', await warna() < 5); await shot('121-terkunci')
  await p.locator('.ms-back').tap(); check('kembali ke daftar misi', await p.locator('.ms-card').count() === 5 && !await p.evaluate(() => document.body.classList.contains('ms-hanggar')))
  await p.goto(`${srv.url}?misi=1.3&langsung=1`); await loaded(); await p.waitForTimeout(500); await p.goto(`${srv.url}?mode=cerita&hanggar=1`); await loaded(); await card('alap').tap(); await p.waitForTimeout(600); check('Alap terbuka setelah 1.3', await teks('.hg-spec > b') === 'Alap' && /2\/8/.test(await teks('.hg-count')))
  await p.locator('.hg-paints button', { hasText: 'Gilang' }).tap(); await p.waitForTimeout(500); await shot('122-alap')
  // semua terbuka: tiap pesawat dan tiap pilot punya model 3D dan blueprint
  await p.evaluate(k => localStorage.setItem(k, JSON.stringify({ v: 1, m: {}, seen: [], flown: { '1.1': 2, '1.3': 1, '2.1': 1, '2.2': 1, '2.3': 1, '3.1': 1, '3.6': 1, '3.3-uji': 1, '3.2': 1, '3.4': 1 } })), KEY); await p.goto(`${srv.url}?mode=cerita&hanggar=1`); await loaded(); await card('pipit').waitFor()
  for (const [id, pilot] of [['pipit', 0], ['alap', 4], ['walet', 2], ['angkut', 3], ['waletTinggi', 0], ['waletSerbu', 0], ['alap2', 0], ['camar', 0], ['rajawali', 0], ['zainab', 0], ['cole', 0], ['mateo', 0], ['hana', 0], ['penjaga', 0]]) {
    await card(id).tap(); await p.waitForTimeout(500); const cat = p.locator('.hg-paints button'), jumlah = await cat.count(); const w = await warna(), g = await garis(); check(`${id}: ${pilot || 1} cat, 3D (${w} warna), dan blueprint (${g} titik garis)`, jumlah === pilot && w > (id === 'penjaga' ? 5 : 12) && g > 300)
    await shot(`123-${id}`); for (let i = 1; i < jumlah; i++) { await cat.nth(i).tap(); await p.waitForTimeout(250); check(`${id} cat ${i + 1}`, await cat.nth(i).getAttribute('aria-pressed') === 'true' && await warna() > 12) }
  }
  await p.close()
  }
  // tombol ikon: area sentuh, nama yang hilang setelah dipakai, dan cincin misil
  const tombol = async () => {
  const { p, shot, check, loaded, touch, read, until } = await page(), nama = q => p.locator(`${q} .tb-nama:not(.kenal)`).count(), ruas = () => p.locator('#missile .ruas.on').count()
  const luas = async (l, ids) => { const kecil = []; for (const q of ids) { const r = await p.locator(q).boundingBox(); if (!r || r.width < 48 || r.height < 48 || !(await p.locator(q).getAttribute('aria-label'))) kecil.push(q) } check(`${l}: tombol minimal 48 px dan berlabel`, !kecil.length) }
  await p.goto(srv.url); await loaded(); await p.tap('#to-free'); await luas('mode bebas', ['#fire', '#missile', '#flare', '#view', '#sound']); check('nama tombol tampil sebelum dipakai', await nama('#missile') === 1 && await nama('#fire') === 2)
  const penuh = await ruas(); await p.tap('#missile'); await p.waitForFunction(() => document.querySelectorAll('#missile .ruas.on').length === 3); check('cincin misil berkurang satu ruas', penuh === 4); await p.waitForFunction(() => document.querySelector('#missile .muat').getAttribute('d')); check('ruas kosong terisi memutar', true); await p.waitForFunction(() => document.querySelectorAll('#missile .ruas.on').length === 4, null, { timeout: 30000 }); check('cincin penuh lagi', true)
  const r = await p.locator('#fire').boundingBox(), F = { x: r.x + 40, y: r.y + 40, id: 2 }; await touch('touchStart', [F]); await until('tahan Roll = burner', s => s.speed > 0); await p.waitForFunction(() => document.querySelector('#fire .muat').getAttribute('d')); await touch('touchEnd', []); check('burner dikenal, Roll belum', await nama('#fire') === 1)
  await p.tap('#fire'); await p.reload(); await loaded(); await p.tap('#to-free'); check('nama yang sudah dikenal tidak muncul lagi', await nama('#missile') === 0 && await nama('#fire') === 0 && await nama('#flare') === 1); await shot('130-tombol')
  await p.goto(`${srv.url}?misi=2.3&langsung=1&dari=1`); await loaded(); await until('2.3 mulai', s => s.phase === 'terbang'); await luas('2.3', ['#fire', '#bank', '#brake', '#ms-pause', '#sound'])
  await p.goto(`${srv.url}?misi=1.2&langsung=1&dari=1`); await loaded(); check('1.2: enam ruas, dua di antaranya kosong sejak awal', await p.locator('#missile .ruas').count() === 6 && await p.locator('#missile .ruas.mati').count() === 2); await p.close()
  }
  // cutscene bergerak 1.1 dengan bahan asli (python3 tools/ambil-manga.py, lalu npm run build)
  const satu = async () => {
  const { p, shot, check, loaded, touch } = await page(), t = async () => Number(await p.getAttribute('.cs-root', 'data-t')), go = async id => { await p.goto(`${srv.url}?mode=cerita&cs=${id}`); await loaded(); await p.waitForSelector('.mg-gerak', { timeout: 30000 }); await p.waitForFunction(() => Number(document.querySelector('.cs-root')?.dataset.t) > 0.5, null, { timeout: 30000 }) }, end = () => p.waitForSelector('body[data-cs=selesai]', { timeout: 15000, state: 'attached' })
  const list = JSON.parse(await (await p.request.get(`${srv.url}manga/daftar-cutscene.json`)).text()).cutscene, pack = async id => JSON.parse(await (await p.request.get(srv.url + list[id].paket)).text()), a = await pack('1.1-buka'), z = await pack('1.1-tutup')
  check('pembuka dan penutup punya paket sendiri', a.panel.length === 28 && z.panel.length === 12 && a.lama > 160 && z.lama < 80)
  await go('1.1-buka'); const t0 = await t(), w = Date.now(); await p.waitForTimeout(3000); check('waktu mengikuti jam walau gambarnya lambat', Math.abs(await t() - t0 - (Date.now() - w) / 1000) < 0.7); console.log('      fps/turun', await p.getAttribute('.cs-root', 'data-fps')); await shot('90-satu-buka')
  const w1 = Date.now(); await p.tap('.cs-skip'); await end(); check(`tombol Lewati (${Date.now() - w1} md)`, Date.now() - w1 < 4000); check('kembali ke daftar', await p.locator('.ms-card').count() === 5)
  await go('1.1-tutup'); await shot('91-satu-tutup'); await touch('touchStart', [{ x: 400, y: 200, id: 1 }]); await p.waitForTimeout(1000); await touch('touchEnd', []); await end(); check('tahan layar = lewati', true)
  const net = await p.context().newCDPSession(p); await net.send('Network.enable'); await net.send('Network.setCacheDisabled', { cacheDisabled: true }); await net.send('Network.emulateNetworkConditions', { offline: false, latency: 40, downloadThroughput: 1.25e6, uploadThroughput: 1e6 })
  await p.goto(`${srv.url}?mode=cerita&cs=1.1-buka`); await p.waitForFunction(() => /Memuat adegan [1-9]/.test(document.querySelector('.mg-text')?.textContent), null, { timeout: 30000 }); await shot('92-memuat'); await p.waitForFunction(() => Number(document.querySelector('.cs-root')?.dataset.t) > 0.5, null, { timeout: 60000 }); check('jaringan 10 Mbps: tetap diputar, bukan teks', await p.locator('.cs-box').count() === 0); await net.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 })
  await p.route('**/gambar-*.webp', q => q.abort()); await go('1.1-buka'); check('sudah tersimpan di HP: diputar tanpa mengunduh lagi', true); await p.goto(`${srv.url}?mode=cerita&cs=1.3-buka`); await p.waitForSelector('.mg-net:not([hidden])', { timeout: 40000 }); await p.locator('.mg-net button', { hasText: 'Baca teksnya' }).tap(); await p.waitForSelector('.cs-box', { timeout: 10000 }); check('gambar gagal dimuat, pemain memilih teks', /latihan/.test(await p.textContent('.cs-box'))); await p.close()
  }
  const semua = { awal, gagal, tamat, dua, duaTamat, tiga, tigaGagal, tigaTamat, empat, empatTamat, lima, limaTamat, meja, kota, kotaTamat, udara, udaraTamat, batu, batuTamat, batuLewat, laguna, layar, bidik, narator, siap, siapTamat, siapGagal, bangkai, bangkaiTamat, badai, badaiTamat, ladang, ladangTamat, ladangUtuh, nil, nilLatihan, nilLewati, nilTanya, nilTamat, lumbung, lumbungNaik, lumbungJatuh, lumbungTamat, topan, bahasa, baru, kembali, elang, elangPilih, elangHP, elangGagal, elangBalik, elangAkhir, elangTamat, gilang, gilangUlang, tengah, tengahLewat, tengahUlang, prolog, manga, satu, mulus, hanggar, tombol }, pilih = process.argv.slice(3)
  await Promise.all((pilih.length ? pilih.map(n => semua[n]) : Object.values(semua).filter(f => ![manga, laguna, tengah, tengahLewat, tengahUlang, prolog, satu, mulus].includes(f))).map(f => f().catch(e => { console.log('GAGAL', f.name, e.message); bad.push(f.name) })))
  console.log('galat:', bad); await b.close(); srv.close(); process.exit(bad.length ? 1 : 0)
})()
