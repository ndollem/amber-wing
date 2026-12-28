// Rekam deru mesin close-up 3.1 tanpa speaker: node tools/deru.mjs <folder> [alap]. Hasilnya skuadron.wav (27 detik, tepat dengan gambarnya) dan satu mp3 per jet. Perlu ffmpeg
import { createRequire } from 'node:module'
import { writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { createServer } from 'vite'
const { chromium } = createRequire(import.meta.url)('playwright'), out = process.argv[2], alap = process.argv[3] === 'alap', ADEGAN = alap ? '3.3-alap' : '3.1-jet', LAMA = alap ? 10.6 : 27.2, sr = 44100
const srv = await createServer({ server: { port: 5197 }, logLevel: 'error' }); await srv.listen(); const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.log('galat', e.message))
await p.route('**/kosong', r => r.fulfill({ contentType: 'text/html', body: '<title>x</title><div id=app></div>' })); await p.goto('http://localhost:5197/kosong')
const b64 = await p.evaluate(async ([sr, L, id]) => {
  const s = await import('/src/sound.ts'), d = await import('/src/story/dekat.ts'), m = await import('/src/story/mesin.ts'), ctx = new OfflineAudioContext(2, sr * L, sr); s.setup(ctx); const v = m.deru(), T = []
  // tiap bingkai dijadwalkan pada waktunya, sama seperti saat dimainkan
  for (let t = 0; t < L; t += 1 / 20) { const at = Math.ceil((t * sr) / 128) * 128 / sr; if (at < L) T.push(ctx.suspend(at).then(() => { const x = d.dengar(id, t); v.ikuti(x.mesin, x.telinga, x.keras); void ctx.resume() })) }
  const r = await ctx.startRendering(), a = r.getChannelData(0), c = r.getChannelData(1), i16 = new Int16Array(a.length * 2); for (let i = 0; i < a.length; i++) { i16[i * 2] = Math.max(-1, Math.min(1, a[i])) * 32767; i16[i * 2 + 1] = Math.max(-1, Math.min(1, c[i])) * 32767 }
  const u = new Uint8Array(i16.buffer); let q = ''; for (let i = 0; i < u.length; i += 32768) q += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(q)
}, [sr, LAMA, ADEGAN])
writeFileSync(`${out}/deru.pcm`, Buffer.from(b64, 'base64')); const ff = (...a) => spawnSync('ffmpeg', ['-y', '-hide_banner', ...a], { encoding: 'utf8' }), raw = ['-f', 's16le', '-ar', String(sr), '-ac', '2']; ff(...raw, '-i', `${out}/deru.pcm`, `${out}/${alap ? 'alap' : 'skuadron'}.wav`)
for (const [i, n] of (alap ? ['alap'] : ['zainab', 'cole', 'mateo', 'hana']).entries()) { ff('-ss', String(alap ? 3.4 : i * 6.8), '-t', '6.8', '-i', `${out}/${alap ? 'alap' : 'skuadron'}.wav`, '-b:a', '160k', `${out}/${n}.mp3`)
  const ukur = f => (ff('-i', `${out}/${n}.mp3`, '-af', `${f}ebur128`, '-f', 'null', '-').stderr.match(/I:\s+(-?[\d.]+) LUFS/g) ?? ['?']).at(-1); console.log(n.padEnd(7), 'penuh', ukur(''), ' di speaker HP (di atas 300 Hz)', ukur('highpass=f=300,highpass=f=300,'), ' puncak', ff('-i', `${out}/${n}.mp3`, '-af', 'volumedetect', '-f', 'null', '-').stderr.match(/max_volume: (.*)/)?.[1]) }
await b.close(); await srv.close(); process.exit(0)
