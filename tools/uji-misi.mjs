// Terbangkan pilot uji di semua misi cerita, tanpa browser: node tools/uji-misi.mjs [--tanpa-bangunan]
if (process.argv.includes('--tanpa-bangunan')) globalThis.TANPA_BANGUNAN = true // pulau tanpa kampung, untuk membandingkan kesulitan
import { rolldown } from 'rolldown'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
const dir = mkdtempSync(join(tmpdir(), 'uji-')), file = join(dir, 'uji.mjs')
const b = await rolldown({ input: new URL('../src/story/uji.ts', import.meta.url).pathname, platform: 'node', transform: { define: { 'import.meta.env.VITE_HALAMAN': '""', 'import.meta.env.VITE_SEBERANG': '""' } } })
await b.write({ file, format: 'esm' }); await b.close()
try { await import(file) } finally { rmSync(dir, { recursive: true }) }
