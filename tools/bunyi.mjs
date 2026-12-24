// Rekam contoh bunyi mesin Pipit, jet lain, air, dan burung ke satu WAV tanpa speaker: node tools/bunyi.mjs keluar.wav
// Tiap bagian 3 detik: jet, Pipit, Pipit burner, Pipit batuk, air, kicau, siulan, burung besar
import { createRequire } from 'node:module'
import { writeFileSync } from 'node:fs'
import { createServer } from 'vite'
const { chromium } = createRequire(import.meta.url)('playwright')
const srv = await createServer({ server: { port: 5198 }, logLevel: 'error' }); await srv.listen(); const b = await chromium.launch(), pcm = []
for (const what of ['jet', 'pipit', 'burner', 'batuk', 'air', 'burung0', 'burung1', 'burung2']) { // halaman baru tiap bagian, karena penyusun suaranya dibuat sekali
  const p = await b.newPage(); await p.route('**/kosong', r => r.fulfill({ contentType: 'text/html', body: '<title>x</title>' })); await p.goto('http://localhost:5198/kosong')
  pcm.push(...await p.evaluate(async what => {
    const s = await import('/src/sound.ts'), sr = 24000, ctx = new OfflineAudioContext(2, sr * 3, sr); s.setup(ctx)
    if (['jet', 'pipit', 'burner', 'batuk'].includes(what)) { s.setVoice(what === 'jet' ? 'jet' : 'pipit'); for (let t = 0; t < 3; t += 1 / 30) s.engine(what === 'burner' ? 1 : 0, 0, 0, 0, false, t, what === 'batuk') }
    else if (what === 'air') s.water(0.2); else { s.engine(0, 0, 0, 0, true, 0); s.bird(Number(what[6]), [0, 0, -200], 0.4) }
    const r = await ctx.startRendering(), a = r.getChannelData(0), c = r.getChannelData(1); return Array.from(a, (v, i) => Math.round(Math.max(-1, Math.min(1, (v + c[i]) / 2)) * 32767))
  }, what)); await p.close()
}
const d = Buffer.alloc(44 + pcm.length * 2); d.write('RIFF', 0); d.writeUInt32LE(36 + pcm.length * 2, 4); d.write('WAVEfmt ', 8); d.writeUInt32LE(16, 16); d.writeUInt16LE(1, 20); d.writeUInt16LE(1, 22)
d.writeUInt32LE(24000, 24); d.writeUInt32LE(48000, 28); d.writeUInt16LE(2, 32); d.writeUInt16LE(16, 34); d.write('data', 36); d.writeUInt32LE(pcm.length * 2, 40); pcm.forEach((v, i) => d.writeInt16LE(v, 44 + i * 2))
writeFileSync(process.argv[2], d); await b.close(); await srv.close(); process.exit(0)
