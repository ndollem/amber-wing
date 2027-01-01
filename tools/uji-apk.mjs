// Coba APK di HP atau emulator yang tersambung lewat adb: node tools/uji-apk.mjs <apk> <folder gambar>. Game dibaca lewat WebView-nya, tombolnya ditekan lewat Android.
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
const [, , apk, out] = process.argv, P = 'io.github.ndollem.amberwing', salah = []; mkdirSync(out, { recursive: true })
const adb = (...a) => execFileSync('adb', a, { encoding: 'utf8', maxBuffer: 1 << 28 }), sh = c => { try { return adb('shell', c).trim() } catch (e) { return String(e.stdout ?? '').trim() } }, tunggu = ms => new Promise(r => setTimeout(r, ms))
const harus = (apa, ya, ket = '') => { console.log(`${ya ? 'OK   ' : 'SALAH'} ${apa}${ket !== '' ? `  [${ket}]` : ''}`); if (!ya) salah.push(apa) }
const foto = n => writeFileSync(`${out}/${n}.png`, execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 1 << 28 }))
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
    } catch { await tunggu(1000) }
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

sh('settings put secure immersive_mode_confirmations confirmed'); sh('svc power stayon true'); adb('install', '-r', apk); mulai(); await sambung()
console.log('WebView:', await js('navigator.userAgent'))
harus('layar judul tampil', await sampai(`${ada('#to-story')} && !${ada('#load')}`, 120)); await tunggu(3000); foto('01-judul')
const L = await js('({ w: innerWidth, h: innerHeight, r: devicePixelRatio, asal: location.origin, aman: isSecureContext, penuh: document.fullscreenEnabled, putar: !document.querySelector("#putar").hidden, tombolPenuh: document.body.classList.contains("bisa-penuh") })'), [pa, pb] = sh('wm size').match(/(\d+)x(\d+)/).slice(1).map(Number)
harus('mendatar dan memenuhi seluruh layar', Math.abs(L.w * L.r - Math.max(pa, pb)) < 4 && Math.abs(L.h * L.r - Math.min(pa, pb)) < 4, JSON.stringify(L) + ` layar ${pa}x${pb}`)
harus('tanpa tombol layar penuh dan ajakan memutar HP', !L.putar && !L.tombolPenuh)
harus('layar dijaga tetap menyala', /KEEP_SCREEN_ON/.test(sh(`dumpsys window windows | grep -A25 "${P}/"`)))
// potongan layar untuk kamera depan: seberapa jauh tombol dari tepi
await js('localStorage.setItem("uji-apk", "1")')

// --- cutscene dari situsnya
const S = JSON.parse((await import('node:fs')).readFileSync(new URL('../docs/bahan/halaman.json', import.meta.url))).situs.url
console.log('ambil dari situs:', JSON.stringify(await js(`(async () => { const r = await fetch('${S}manga/daftar-cutscene.json'), d = await r.json(), f = Object.keys(d.bahan).find(x => x.endsWith('.webp')); const q = await fetch('${S}' + f, { headers: { Range: 'bytes=1000-' }, cache: 'no-store' }).then(async q => [q.status, (await q.arrayBuffer()).byteLength], e => String(e)); const m = [...new Uint8Array(await crypto.subtle.digest('SHA-256', await (await fetch('manga/gerak/pemutar.js')).arrayBuffer()))].map(x => x.toString(16).padStart(2, '0')).join(''); return { daftar: r.status, adegan: Object.keys(d.cutscene).length, berkas: f, ukuran: d.bahan[f][1], lanjutan: q, mesinSama: m === d.bahan['manga/gerak/pemutar.js'][0] } })()`)))
await ketuk('#to-story'); const main = await sampai('Number(document.querySelector("#ms-cut.on .cs-root")?.dataset.t ?? 0) > 3', 150)
harus('cutscene prolog terunduh dari situs dan berjalan', main, JSON.stringify(await js('({ ...document.querySelector("#ms-cut.on .cs-root")?.dataset })'))); foto('02-cutscene'); harus('ada suara saat cutscene', suara() > 0, suara())
// pindah aplikasi
sh('input keyevent 3'); await tunggu(2500); harus('di latar: halaman tersembunyi', await js('document.hidden') === true); harus('di latar: suara berhenti', suara() === 0, suara())
mulai(); await tunggu(2500); harus('kembali ke game, adegannya masih ada', await js(ada('#ms-cut.on .cs-root')) === true); foto('03-kembali-dari-latar')
// tombol kembali
await kembali(); harus('Kembali di cutscene tidak menutup aplikasi', diDepan()); foto('04-sesudah-kembali')
for (let i = 0; i < 6 && !(await js(ada('#to-story'))); i++) { await kembali(); await tunggu(2500) }
harus('Kembali berkali-kali sampai di layar judul', await sampai(`${ada('#to-story')} && !${ada('#load')}`, 60) && diDepan())
await tunggu(3000); await kembali(); harus('satu kali di layar judul: belum keluar', diDepan()); foto('05-peringatan-keluar'); sh('input keyevent 4'); await tunggu(1500); harus('dua kali: ke layar utama HP', !diDepan())

// --- terbang
mulai(); await tunggu(1500); await js("void (location.href = '/index.html?misi=1.1&bot=0')"); await tunggu(4000); ws.close(); await sambung()
for (let i = 0; i < 80 && !(await js('document.body.classList.contains("ms-fly")')); i++) { if (await js(ada('#ms-cut.on .cs-skip'))) await ketuk('#ms-cut.on .cs-skip'); else if (await js(ada('#ms-screen .go'))) await ketuk('#ms-screen .go'); await tunggu(1500) }
harus('misi 1.1 terbang', await js('document.body.classList.contains("ms-fly")')); await tunggu(6000); foto('06-terbang')
await kembali(); harus('Kembali saat terbang: jeda', await js(ada('#ms-screen.paused')) && diDepan()); foto('07-jeda')
// dua arah mendatar dan kamera depan
sh('cmd overlay enable com.android.internal.display.cutout.emulation.hole'); await tunggu(3000); foto('08-lubang-kamera'); console.log('area aman dengan lubang kamera:', await js('(() => { const d = document.createElement("div"); d.style.cssText = "position:fixed;padding-left:env(safe-area-inset-left,0px);padding-right:env(safe-area-inset-right,0px)"; document.body.append(d); const c = getComputedStyle(d), r = [c.paddingLeft, c.paddingRight, innerWidth]; d.remove(); return r.join(" ") })()'))
// dimatikan paksa, dibuka lagi
ws.close(); sh(`am force-stop ${P}`); await tunggu(1000); mulai(); await sambung(); harus('sesudah ditutup paksa, simpanan masih ada', await js('localStorage.getItem("uji-apk")') === '1'); await sampai(`${ada('#to-story')} && !${ada('#load')}`, 90); await tunggu(2000); foto('09-buka-lagi')
// tanpa jaringan: adegan yang sudah diunduh tetap jalan
ws.close(); sh(`am force-stop ${P}`); sh('cmd connectivity airplane-mode enable'); await tunggu(3000); mulai(); await sambung(); await sampai(`${ada('#to-story')} && !${ada('#load')}`, 90); await tunggu(8000); await ketuk('#to-story'); await tunggu(15000); foto('10-tanpa-jaringan'); console.log('tanpa jaringan:', JSON.stringify(await js('({ layar: document.querySelector("#ms-screen").className, ...document.querySelector("#ms-cut.on .cs-root")?.dataset })')))
sh('cmd connectivity airplane-mode disable')
writeFileSync(`${out}/logcat.txt`, sh('logcat -d -v brief *:W | tail -600')); harus('aplikasi tidak pernah jatuh', !/FATAL EXCEPTION/.test(sh('logcat -d -b crash')))
console.log('salah:', salah); process.exit(salah.length ? 1 : 0)
