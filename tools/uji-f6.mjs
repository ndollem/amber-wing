// Terbangkan pilot uji di misi Fase 6, tanpa browser: node tools/uji-f6.mjs
import { rolldown } from 'rolldown'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
const dir = mkdtempSync(join(tmpdir(), 'uji6-')), file = join(dir, 'uji.mjs')
const b = await rolldown({ input: new URL('../src/story/f6/uji.ts', import.meta.url).pathname, platform: 'node', transform: { define: { 'import.meta.env.VITE_HALAMAN': '"fase6"', 'import.meta.env.VITE_SEBERANG': '""' } } })
await b.write({ file, format: 'esm' }); await b.close()
try { await import(file) } finally { rmSync(dir, { recursive: true }) }
