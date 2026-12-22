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
  const s = await import('/src/sound.ts'), sr = 24000, ctx = new OfflineAudioContext(2, sr * 21, sr)
  const rig = s.setup(ctx); await s.loadClips(ctx, '/audio/')
  const m = ctx.createBufferSource(); m.buffer = await ctx.decodeAudioData(await (await fetch('/audio/50-over-the-speed-limit.mp3')).arrayBuffer()); m.connect(rig.duckLp)
  m.start(8, 20) // 0-8 dtk tanpa musik, sesudahnya dengan musik
  s.engine(0, 0, 0, 0, false, 0)
  s.launch(1); s.boom('land', [0, 0, -250], 3); s.boom('water', [0, 0, -250], 5.5)
  const alarm = t => { for (let i = 0; i < 5; i++) s.beep(880, 0.05, 0.035, 880, t + i * 0.2); for (let i = 0; i < 10; i++) s.beep(1760, 0.055, 0.06, 1760, t + 1 + i * 0.075) }
  alarm(10) // tanpa peredupan
  s.danger(true, 12.5); alarm(13); s.danger(false, 15)
  s.danger(true, 16); s.boom('kill', [0, 0, -300], 17); alarm(16.2) // alert di tengah ledakan
  for (const k of ['land', 'kill', 'water']) s.boom(k, [0, 0, -30], 19); s.launch(19)
  const r = await ctx.startRendering(), a = r.getChannelData(0), c = r.getChannelData(1)
  return Array.from(a, (v, i) => Math.round(Math.max(-1, Math.min(1, (v + c[i]) / 2)) * 32767))
})
const d = Buffer.alloc(44 + pcm.length * 2); d.write('RIFF', 0); d.writeUInt32LE(36 + pcm.length * 2, 4); d.write('WAVEfmt ', 8); d.writeUInt32LE(16, 16); d.writeUInt16LE(1, 20); d.writeUInt16LE(1, 22)
d.writeUInt32LE(24000, 24); d.writeUInt32LE(48000, 28); d.writeUInt16LE(2, 32); d.writeUInt16LE(16, 34); d.write('data', 36); d.writeUInt32LE(pcm.length * 2, 40); pcm.forEach((v, i) => d.writeInt16LE(v, 44 + i * 2))
writeFileSync(process.argv[2], d); await b.close(); await srv.close(); process.exit(0)
