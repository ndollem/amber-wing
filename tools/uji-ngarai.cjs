// Pilot uji mode ngarai, bagian-bagiannya dijalankan paralel: node tools/uji-ngarai.cjs [bagian ...]   (perlu npm run build dulu)
// Bagian: celah, batu, <pilot>:<tantangan>. Pilot: rapi, tenang, goyah, lalai (tidak menghindar), diam. Tantangan: latihan, longsor, dikejar, waktu
const { chromium } = require('playwright'), CH = ['latihan', 'longsor', 'dikejar', 'waktu']
const parts = process.argv.length > 2 ? process.argv.slice(2) : ['celah', 'batu', ...CH.map(c => 'rapi:' + c), ...CH.map(c => 'tenang:' + c), ...CH.map(c => 'goyah:' + c), 'lalai:longsor', 'lalai:dikejar', 'diam:latihan']
const one = r => `${r.hasil[0]}${r.waktu} senggol ${r.scrapes} jatuh ${r.crashes} kena ${r.hits}${r.sisaTersedikit != null ? ` sisa ${r.sisaTersedikit}` : ''}${r.ditembak != null ? ` (${r.kena}/${r.ditembak} rentetan)` : ''}`
const sum = a => { const g = f => (a.reduce((s, r) => s + f(r), 0) / a.length).toFixed(1), won = a.filter(r => r.hasil === 'selesai'); return `selesai ${won.length}/${a.length}, waktu ${won.length ? (won.reduce((s, r) => s + r.waktu, 0) / won.length).toFixed(1) : '-'}, senggol ${g(r => r.scrapes)}, jatuh ${g(r => r.crashes)}, kena ${g(r => r.hits)}` }
;(async () => {
  const srv = await require('./serve.cjs')(), b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), out = {}, queue = [...parts]
  await Promise.all([0, 1, 2, 3].map(async () => { while (queue.length) {
    const part = queue.shift(), p = await b.newPage(); p.on('pageerror', e => console.log(part, 'GALAT', e.message))
    await p.goto(`${srv.url}?mode=ngarai&uji=${part}`); await p.waitForSelector('body[data-ready]', { timeout: 170000, state: 'attached' })
    out[part] = JSON.parse(await p.getAttribute('body', 'data-ready')); await p.close()
  } }))
  for (const part of parts) { console.log(`\n${part}`); for (const [k, v] of Object.entries(out[part])) console.log(`  ${k}:`, Array.isArray(v) ? sum(v) : v?.hasil ? `${one(v)} ${JSON.stringify(v.sebab)}` : JSON.stringify(v)) }
  await b.close(); srv.close()
})()
