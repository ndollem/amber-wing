// Coba APK di HP atau emulator yang tersambung lewat adb: node tools/uji-apk.mjs <apk> <folder gambar> [apk lama]. Game dibaca lewat WebView-nya, tombolnya ditekan lewat Android.
import { execFile, execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import sharp from 'sharp'
const [, , apk, out, lama] = process.argv, P = 'io.github.ndollem.amberwing', salah = []; mkdirSync(out, { recursive: true })
/** adegan yang diperiksa di APK: [misi yang dibuka, adegan yang harus muncul berurutan] */
const ADEGAN = [['6.3', ['6.3-buka']], ['6.4', ['6.3-persimpangan', '6.4-buka']]]
const MENUNGGU = [['6.0-cermin', 'Buka kokpit'], ['6.5-pamit', 'Siap?'], ['6.5-penjaga', 'Siap?']]
const adb = (...a) => execFileSync('adb', a, { encoding: 'utf8', maxBuffer: 1 << 28 }), sh = c => { try { return adb('shell', c).trim() } catch (e) { return String(e.stdout ?? '').trim() } }, tunggu = ms => new Promise(r => setTimeout(r, ms))
const harus = (apa, ya, ket = '') => { console.log(`${ya ? 'OK   ' : 'SALAH'} ${apa}${ket !== '' ? `  [${ket}]` : ''}`); if (!ya) salah.push(apa) }
/** simpan gambarnya, dan tulis ukurannya: layar yang hitam atau kosong punya ragam warna kecil. Kiri, tengah, kanan */
const foto = async n => {
  const b = execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 1 << 28 }); writeFileSync(`${out}/${n}.png`, b); const m = await sharp(b).metadata(), ragam = []
  for (const k of [0, 1, 2]) { const s = await sharp(await sharp(b).extract({ left: Math.floor(k * m.width / 3), top: 0, width: Math.floor(m.width / 3), height: m.height }).toBuffer()).stats(); ragam.push(Math.round(Math.max(...s.channels.slice(0, 3).map(c => c.stdev)))) }
  console.log(`      gambar ${n}: ${m.width}x${m.height}, ragam warna ${ragam.join(' ')}`); return { w: m.width, h: m.height, ragam }
}
/** tombol dan tulisan yang tertindih lubang kamera, di kedua arah mendatar. Lubangnya dibaca dari Android, dalam piksel layar tegak */
async function kamera(n) {
  const bawah = ([...sh('dumpsys display').matchAll(/boundingRect=\{?Bounds=\[([^\]]*Rect\([^\]]*)\]/g)][0]?.[1] ?? '').match(/Rect\((\d+), (\d+) - (\d+), (\d+)\)/g)?.map(x => x.match(/\d+/g).map(Number)).find(r => r[2] > r[0] && r[3] > r[1]); console.log(`      kamera ${n}: lubang ${JSON.stringify(bawah)}`); if (!bawah) return
  console.log('        tertindih:', JSON.stringify(await js(`(() => { const r = devicePixelRatio, [a, b, c, d] = ${JSON.stringify(bawah)}.map(v => v / r), W = innerWidth, H = innerHeight, lubang = { kiri: [b, H - c, d, H - a], kanan: [W - d, a, W - b, c] }, hasil = { kiri: [], kanan: [] }
    for (const e of document.querySelectorAll('button,#hp,#ms-hud,#ms-radio,#lapbox,.ms-where')) { if (!e.checkVisibility()) continue; const q = e.getBoundingClientRect(); if (!q.width) continue; for (const k in lubang) { const [x0, y0, x1, y1] = lubang[k]; if (q.left < x1 && q.right > x0 && q.top < y1 && q.bottom > y0) hasil[k].push((e.id || e.className) + ' ' + e.textContent.trim().slice(0, 20)) } } return hasil })()`)))
}
const mulai = () => sh(`am start -W -n ${P}/.MainActivity`), pid = () => sh(`pidof ${P}`), diDepan = () => sh('dumpsys activity activities | grep -m1 -E "topResumedActivity|mResumedActivity"').includes(P)
let ws, n = 0; const janji = new Map()
async function sambung() {
  for (let i = 0; i < 60; i++) {
    try {
      const id = pid(); if (!id) throw 0; adb('forward', 'tcp:9333', `localabstract:webview_devtools_remote_${id}`)
      const t = (await (await fetch('http://127.0.0.1:9333/json')).json()).find(x => x.type === 'page'); if (!t) throw 0
      ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no })
      ws.onmessage = e => { const d = JSON.parse(e.data); if (d.id) { janji.get(d.id)?.(d); janji.delete(d.id) } else if (d.method === 'Runtime.exceptionThrown') { const x = d.params.exceptionDetails; console.log('galat halaman:', x.exception?.description ?? x.text); salah.push('galat halaman') } }
      await kirim('Runtime.enable'); return
    } catch { let hidup = true; try { hidup = adb('get-state').trim() === 'device' } catch { hidup = false } if (!hidup) throw new Error('HP tiruannya mati'); await tunggu(1000) }
  }
  throw new Error('WebView tidak terjangkau')
}
const kirim = (method, params = {}) => new Promise(ok => { const id = ++n; janji.set(id, ok); ws.send(JSON.stringify({ id, method, params })); setTimeout(() => { if (janji.delete(id)) ok({}) }, 60000) })
const js = async x => { const r = await kirim('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true, userGesture: true }); return r.result?.exceptionDetails ? `GALAT ${r.result.exceptionDetails.exception?.description}` : r.result?.result?.value }
const sampai = async (x, s = 60) => { for (let i = 0; i < s * 2; i++) { if (await js(x) === true) return true; await tunggu(500) } return false }
const ada = q => `(() => { const e = document.querySelector(${JSON.stringify(q)}); return !!e && e.checkVisibility() && e.getBoundingClientRect().width > 0 })()`
/** ketukan sungguhan lewat Android, di tengah tombolnya */
const ketuk = async q => { const r = await js(`(() => { const e = document.querySelector(${JSON.stringify(q)})?.getBoundingClientRect(); return e ? [(e.x + e.width / 2) * devicePixelRatio, (e.y + e.height / 2) * devicePixelRatio] : null })()`); if (r) sh(`input tap ${r.map(Math.round).join(' ')}`); return !!r }
const kembali = async () => { sh('input keyevent 4'); await tunggu(900) }, suara = () => (sh('dumpsys audio').match(new RegExp(`AudioPlaybackConfiguration[^\\n]*u/pid:\\d+/${pid()}[^\\n]*state:started`, 'g')) ?? []).length

sh('settings put secure immersive_mode_confirmations confirmed'); sh('svc power stayon true'); 
const versiApk = () => sh(`dumpsys package ${P}`).match(/versionCode=(\d+)/)?.[1]
const PROGRES = JSON.stringify({ v: 1, m: { '1.1': { stars: 7, best: { kadet: 81.5 } }, '1.2': { stars: 3, best: {} } }, seen: ['0-prolog@3'] })
if (lama) { // pemain sudah punya versi lama dengan progres di dalamnya
  adb('install', '-r', lama); mulai(); await sambung(); await sampai(`${ada('#to-story')} && !${ada('#load')}`, 120); await js(`localStorage.setItem("uji-lama", "1"); localStorage.setItem("amber-wing.cerita", ${JSON.stringify(PROGRES)})`); await tunggu(6000); ws.close(); sh(`am force-stop ${P}`); console.log('      versi lama terpasang:', versiApk())
}
let menimpa = ''; try { menimpa = adb('install', '-r', apk) } catch (e) { menimpa = String(e.stderr ?? e) } harus('APK terpasang' + (lama ? ', menimpa versi lama' : ''), /Success/.test(menimpa), `versi ${versiApk()}`)
// foto beruntun selama dibuka, dari dalam HP, supaya terlihat perpindahan layar pembuka Android ke layar pembuka game
sh('logcat -c'); const beruntun = new Promise(ok => execFile('adb', ['shell', 'cd /data/local/tmp; for i in $(seq 10 35); do screencap s$i.raw; done'], () => ok())); await tunggu(300); mulai(); await beruntun
for (let i = 10; i < 36; i++) { const r = execFileSync('adb', ['exec-out', 'cat', `/data/local/tmp/s${i}.raw`], { maxBuffer: 1 << 28 }), w = r.readUInt32LE(0), h = r.readUInt32LE(4), g = sharp(r.subarray(r.length - w * h * 4), { raw: { width: w, height: h, channels: 4 } }).removeAlpha(), k = (await g.clone().resize(240).png().toBuffer()), d = (await sharp(k).raw().toBuffer({ resolveWithObject: true })).data; let putih = 0, malam = 0, emas = 0; const n = d.length / 3
  for (let j = 0; j < d.length; j += 3) { const [R, G, B] = [d[j], d[j + 1], d[j + 2]]; if (R > 240 && G > 240 && B > 240) putih++; if (Math.abs(R - 28) + Math.abs(G - 30) + Math.abs(B - 57) < 12) malam++; if (R > 220 && G > 150 && B < 80) emas++ }
  await g.png().toFile(`${out}/buka-${i}.png`); console.log(`      buka ${i}: ${w}x${h} putih ${(100 * putih / n).toFixed(1)}% malam ${(100 * malam / n).toFixed(1)}% emas ${(100 * emas / n).toFixed(1)}%`) }
console.log('     ', sh('logcat -d -s AmberWing:I *:S | grep dilepas')); await sambung()
if (lama) {
  const p = await js('localStorage.getItem("amber-wing.cerita")'); harus('progres dari versi lama tetap ada', await js('localStorage.getItem("uji-lama")') === '1' && p === PROGRES)
  await sampai(`${ada('#to-story')} && !${ada('#load')}`, 120); harus('layar judul melanjutkan dari 1.3', /1\.3/.test(await js('document.querySelector("#to-story").textContent')), await js('document.querySelector("#to-story").textContent'))
  await js('localStorage.removeItem("amber-wing.cerita"); void location.reload()'); await tunggu(4000); ws.close(); await sambung() // sisanya diuji sebagai pemain baru
}
console.log('WebView:', await js('navigator.userAgent')); console.log('GPU:', await js('(() => { const g = document.createElement("canvas").getContext("webgl2"); return g ? g.getParameter(g.RENDERER) + " | " + (g.getExtension("WEBGL_debug_renderer_info") ? g.getParameter(0x9246) : "") : "tanpa webgl2" })()'))
harus('layar judul tampil', await sampai(`${ada('#to-story')} && !${ada('#load')}`, 120)); await tunggu(3000); const f1 = await foto('01-judul'); harus('layar judul benar-benar tergambar', f1.w > f1.h && f1.ragam.every(x => x > 20)); harus('bilah Android tersembunyi', !/type=(statusBars|navigationBars)[^\n]*visible=true/.test(sh('dumpsys window | grep -A40 mInsetsSourceProviders; dumpsys window windows | grep "InsetsSource "'))); await kamera('judul')
const L = await js('({ w: innerWidth, h: innerHeight, r: devicePixelRatio, asal: location.origin, aman: isSecureContext, penuh: document.fullscreenEnabled, putar: !document.querySelector("#putar").hidden, tombolPenuh: document.body.classList.contains("bisa-penuh") })'), [pa, pb] = sh('wm size').match(/(\d+)x(\d+)/).slice(1).map(Number)
harus('mendatar dan memenuhi seluruh layar', Math.abs(L.w * L.r - Math.max(pa, pb)) < 4 && Math.abs(L.h * L.r - Math.min(pa, pb)) < 4, JSON.stringify(L) + ` layar ${pa}x${pb}`)
harus('tanpa tombol layar penuh dan ajakan memutar HP', !L.putar && !L.tombolPenuh)
harus('layar dijaga tetap menyala', /KEEP_SCREEN_ON/.test(sh(`dumpsys window windows | grep -A25 "${P}/"`)))
// potongan layar untuk kamera depan: seberapa jauh tombol dari tepi
await js('localStorage.setItem("uji-apk", "1")')

// --- cutscene dari situsnya
const S = JSON.parse((await import('node:fs')).readFileSync(new URL('../docs/bahan/halaman.json', import.meta.url))).situs.url
console.log('ambil dari situs:', JSON.stringify(await js(`(async () => { const r = await fetch('${S}manga/daftar-cutscene.json'), d = await r.json(), f = Object.keys(d.bahan).find(x => x.endsWith('.webp')); const q = await fetch('${S}' + f, { headers: { Range: 'bytes=1000-' }, cache: 'no-store' }).then(async q => [q.status, (await q.arrayBuffer()).byteLength], e => String(e)); const m = [...new Uint8Array(await crypto.subtle.digest('SHA-256', await (await fetch('manga/gerak/pemutar.js')).arrayBuffer()))].map(x => x.toString(16).padStart(2, '0')).join(''); return { daftar: r.status, adegan: Object.keys(d.cutscene).length, berkas: f, ukuran: d.bahan[f][1], lanjutan: q, mesinSama: m === d.bahan['manga/gerak/pemutar.js'][0] } })()`)))
// HP tiruan hanya 2 sampai 4 gambar per detik, dan Android membatalkan ketukan yang terlalu lama tidak dijawab. Jadi diulang sampai diterima
const ceritaDibuka = async () => { for (let i = 0; i < 8; i++) { await ketuk('#to-story'); if (await sampai('document.body.classList.contains("mode-cerita")', 5)) return i + 1 } return 0 }
console.log('      ketukan sampai cerita terbuka:', await ceritaDibuka()); const main = await sampai('Number(document.querySelector("#ms-cut.on .cs-root")?.dataset.t ?? 0) > 3', 150)
harus('cutscene prolog terunduh dari situs dan berjalan', main, JSON.stringify(await js('({ ...document.querySelector("#ms-cut.on .cs-root")?.dataset })'))); await foto('02-cutscene'); harus('ada suara saat cutscene', suara() > 0, suara())
// pindah aplikasi
sh('input keyevent 3'); await tunggu(2500); harus('di latar: halaman tersembunyi', await js('document.hidden') === true); harus('di latar: suara berhenti', suara() === 0, suara())
mulai(); await tunggu(2500); harus('kembali ke game, adegannya masih ada', await js(ada('#ms-cut.on .cs-root')) === true); await foto('03-kembali-dari-latar')
// tombol kembali
await kembali(); harus('Kembali di cutscene tidak menutup aplikasi', diDepan()); await foto('04-sesudah-kembali')
for (let i = 0; i < 6 && !(await js(ada('#to-story'))); i++) { await kembali(); await tunggu(2500) }
harus('Kembali berkali-kali sampai di layar judul', await sampai(`${ada('#to-story')} && !${ada('#load')}`, 60) && diDepan())
await tunggu(3000); await kembali(); harus('satu kali di layar judul: belum keluar', diDepan()); await foto('05-peringatan-keluar'); await tunggu(3000); sh('input keyevent 4 4'); for (let i = 0; i < 16 && diDepan(); i++) await tunggu(500); harus('dua kali: ke layar utama HP', !diDepan())

// --- terbang
mulai(); await tunggu(1500); await js("void (location.href = '/index.html?misi=1.1&bot=0')"); await tunggu(4000); ws.close(); await sambung()
for (let i = 0; i < 80 && !(await js('document.body.classList.contains("ms-fly")')); i++) { if (await js(ada('#ms-cut.on .cs-skip'))) await ketuk('#ms-cut.on .cs-skip'); else if (await js(ada('#ms-screen .go'))) await ketuk('#ms-screen .go'); await tunggu(1500) }
harus('misi 1.1 terbang', await js('document.body.classList.contains("ms-fly")')); await tunggu(6000); const f6 = await foto('06-terbang'); harus('terbangnya tergambar', f6.ragam.every(x => x > 15)); await kamera('terbang'); console.log('      fps:', await js('document.querySelector("#fps").textContent'))
await kembali(); harus('Kembali saat terbang: jeda', await sampai(ada('#ms-screen.paused'), 15) && diDepan(), JSON.stringify(await js('({ layar: document.querySelector("#ms-screen").className, badan: document.body.className })'))); await foto('07-jeda')
// --- cutscene yang baru dipasang: tiap adegan harus terunduh dari situs dan berjalan bergerak, menurut urutan
async function rangkai(misi, harap) {
  await js(`void (location.href = '/index.html?misi=${misi}')`); await tunggu(4000); ws.close(); await sambung(); const urut = []; let n = 0
  for (const batas = Date.now() + 150000; Date.now() < batas && urut.length < harap.length; await tunggu(700)) {
    const a = await js('(() => { const r = document.querySelector("#ms-cut.on .cs-root"); return r ? { id: r.dataset.adegan, t: Number(r.dataset.t ?? 0), teks: !!r.querySelector(".cs-box") } : null })()')
    if (a?.teks) { urut.push(`${a.id} (teks)`); break }
    if (a && a.t > 2 && urut.at(-1) !== a.id) { urut.push(a.id); await foto(`adegan-${misi}-${++n}`); if (urut.length < harap.length) { await js('document.querySelector("#ms-cut.on .cs-skip")?.click()'); await tunggu(1500) } }
  }
  harus(`adegan ${harap.join(', lalu ')} berjalan`, urut.join() === harap.join(), urut.join(', '))
}
for (const [misi, harap] of ADEGAN) await rangkai(misi, harap)
// dunia misi Fase 6 tergambar
for (const misi of ['6.3', '6.4', '6.5']) { await js(`void (location.href = '/index.html?misi=${misi}&langsung=1')`); await tunggu(4000); ws.close(); await sambung(); const terbang = await sampai('document.body.classList.contains("ms-fly")', 60); await tunggu(8000); const f = await foto(`dunia-${misi}`); harus(`dunia ${misi} tergambar`, terbang && f.ragam.some(x => x > 12), f.ragam.join(' ')) }
// adegan yang berhenti menunggu pemain: dimajukan panel demi panel sampai tombolnya muncul, lalu tombolnya ditekan lewat Android
for (const [id, tulisan] of MENUNGGU) {
  await js(`void (location.href = '/index.html?mode=cerita&cs=${id}')`); await tunggu(4000); ws.close(); await sambung(); await sampai('Number(document.querySelector(".cs-root")?.dataset.t ?? 0) > 0.5', 90)
  const muncul = await js(`new Promise(ok => { const mulai = Date.now(), i = setInterval(() => { const b = document.querySelector('.mg-tanya'); if (b || Date.now() - mulai > 55000) { clearInterval(i); ok(b?.textContent ?? '') } else dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowRight' })) }, 250) })`)
  const t0 = await js('Number(document.querySelector(".cs-root")?.dataset.t)'); await foto(`tombol-${id}`); await tunggu(1500); const diam = await js('Number(document.querySelector(".cs-root")?.dataset.t)') === t0
  for (let i = 0; i < 6 && (await js(ada('.mg-tanya'))); i++) { await ketuk('.mg-tanya'); await tunggu(2500) }
  harus(`${id}: tombol "${tulisan}" muncul, menunggu, dan bisa ditekan`, muncul.trim() === tulisan && diam && !(await js(ada('.mg-tanya'))), `"${muncul}" di detik ${t0}`)
}
// dimatikan paksa, lalu dibuka lagi di HP yang kameranya di sudut. Emulasinya dipasang selagi aplikasi mati, karena menggantinya membuat Android memulai ulang tampilan
ws.close(); sh(`am force-stop ${P}`); sh('cmd overlay enable com.android.internal.display.cutout.emulation.hole'); await tunggu(3000); mulai(); await sambung(); harus('sesudah ditutup paksa, simpanan masih ada', await js('localStorage.getItem("uji-apk")') === '1')
const judul = () => sampai(`${ada('#to-story')} && !${ada('#load')}`, 90); await judul(); await tunggu(2000); const sudut = await js('innerWidth * devicePixelRatio'); harus('kamera di sudut: gambarnya tetap memenuhi layar', Math.abs(sudut - Math.max(pa, pb)) < 4, sudut); await foto('08-kamera-sudut'); await kamera('sudut, judul')
// tanpa jaringan: prolog yang sudah diunduh tetap jalan
ws.close(); sh(`am force-stop ${P}`); sh('cmd connectivity airplane-mode enable'); await tunggu(3000); mulai(); await sambung(); await judul(); harus('jaringan benar-benar mati', await js(`fetch('${S}manga/daftar-cutscene.json?' + Date.now(), { cache: 'no-store' }).then(() => false, () => true)`) === true)
await js("for (const k of Object.keys(localStorage)) if (k.startsWith('amber-wing')) localStorage.removeItem(k); void location.reload()"); await tunggu(4000); ws.close(); await sambung(); await judul(); await ceritaDibuka()
console.log('tanpa jaringan, dari awal cerita:', JSON.stringify(await js('({ simpanan: Object.keys(localStorage), badan: document.body.className, adegan: document.querySelector("#ms-cut .cs-root")?.dataset.adegan, teks: document.querySelector("#ms-cut").innerText.slice(0, 80) })')))
harus('tanpa jaringan, adegan yang sudah diunduh tetap berjalan', await sampai('Number(document.querySelector("#ms-cut.on .cs-root")?.dataset.t ?? 0) > 2', 60)); await foto('09-tanpa-jaringan'); await kamera('sudut, cutscene')
sh('cmd connectivity airplane-mode disable')
writeFileSync(`${out}/logcat.txt`, sh('logcat -d -v brief *:W | tail -600')); harus('aplikasi tidak pernah jatuh', !/FATAL EXCEPTION/.test(sh('logcat -d -b crash')))
sh('logcat -d -s chromium:E *:S | tail -15').split('\n').forEach(l => console.log('log:', l.slice(0, 300))); console.log('salah:', salah); process.exit(salah.length ? 1 : 0)
