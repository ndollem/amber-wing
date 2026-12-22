// Render suara game ke WAV tanpa speaker, untuk diukur: node tools/audio.mjs keluar.wav
import { createRequire } from 'node:module'
import { writeFileSync } from 'node:fs'
import { createServer } from 'vite'
const { chromium } = createRequire(import.meta.url)('playwright')
const srv = await createServer({ server: { port: 5199 }, logLevel: 'error' }); await srv.listen()
const b = await chromium.launch(), p = await b.newPage()
await p.route('**/kosong', r => r.fulfill({ contentType: 'text/html', body: '<title>x</title>' }))
await p.goto('http://localhost:5199/kosong')
const pcm = await p.evaluate(async () => {
  const s = await import('/src/sound.ts'), sr = 24000, ctx = new OfflineAudioContext(2, sr * 20, sr)
  s.setup(ctx)
  s.engine(0, 0, 0, 0, false, 0); s.engine(1, 0, 0, 0, false, 2); s.engine(0, 0, 0, 0, false, 4); s.engine(0, 0, 1, 0, false, 14.5); s.engine(0, 0, 0, 0, false, 16)
  s.launch(5); s.boom('land', [0, 0, -250], 7); s.boom('water', [0, 0, -250], 9.5); s.boom('kill', [0, 0, -400], 12)
  for (let i = 0; i < 6; i++) s.beep(880, 0.05, 0.035, 880, 16.5 + i * 0.12)
  for (let i = 0; i < 8; i++) s.beep(1760, 0.055, 0.06, 1760, 17.5 + i * 0.075)
  for (const k of ['land', 'kill', 'water']) s.boom(k, [0, 0, -30], 18.6); s.launch(18.6) // kasus terburuk: bertumpuk
  const r = await ctx.startRendering(), a = r.getChannelData(0), c = r.getChannelData(1)
  return Array.from(a, (v, i) => Math.round(Math.max(-1, Math.min(1, (v + c[i]) / 2)) * 32767))
})
const d = Buffer.alloc(44 + pcm.length * 2); d.write('RIFF', 0); d.writeUInt32LE(36 + pcm.length * 2, 4); d.write('WAVEfmt ', 8); d.writeUInt32LE(16, 16); d.writeUInt16LE(1, 20); d.writeUInt16LE(1, 22)
d.writeUInt32LE(24000, 24); d.writeUInt32LE(48000, 28); d.writeUInt16LE(2, 32); d.writeUInt16LE(16, 34); d.write('data', 36); d.writeUInt32LE(pcm.length * 2, 40); pcm.forEach((v, i) => d.writeInt16LE(v, 44 + i * 2))
writeFileSync(process.argv[2], d); await b.close(); await srv.close(); process.exit(0)
