// Pilot uji Fase 6, tanpa browser: node tools/uji-fase6.mjs [6.1 6.2 ...]. Kosong = semua
import { rolldown } from 'rolldown'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
globalThis.MISI = process.argv.slice(2)
const dir = mkdtempSync(join(tmpdir(), 'uji-')), file = join(dir, 'uji.mjs')
const b = await rolldown({ input: new URL('../src/story/uji6.ts', import.meta.url).pathname, platform: 'node' })
await b.write({ file, format: 'esm' }); await b.close()
try { await import(file) } finally { rmSync(dir, { recursive: true }) }
