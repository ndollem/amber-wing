// Ukur kesulitan misi untuk jempol yang bereaksi terlambat: node tools/uji-jempol.mjs
import { rolldown } from 'rolldown'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
const dir = mkdtempSync(join(tmpdir(), 'uji-')), file = join(dir, 'uji.mjs')
const b = await rolldown({ input: new URL('../src/story/uji-jempol.ts', import.meta.url).pathname, platform: 'node' })
await b.write({ file, format: 'esm' }); await b.close()
try { await import(file) } finally { rmSync(dir, { recursive: true }) }
