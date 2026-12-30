// Terbangkan pilot uji di misi Fase 5 saja: node tools/uji-fase5.mjs [5.1 5.2a 5.2b 5.3 5.4]
globalThis.MISI = process.argv.slice(2)
import { rolldown } from 'rolldown'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
const dir = mkdtempSync(join(tmpdir(), 'uji5-')), file = join(dir, 'uji.mjs'), b = await rolldown({ input: new URL('../src/story/uji5.ts', import.meta.url).pathname, platform: 'node' })
await b.write({ file, format: 'esm' }); await b.close()
try { await import(file) } finally { rmSync(dir, { recursive: true }) }
