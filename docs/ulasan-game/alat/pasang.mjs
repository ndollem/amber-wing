import { registerHooks } from 'node:module'; import { existsSync } from 'node:fs'; import { fileURLToPath } from 'node:url'
const tiga = new URL('./tiga.mjs', import.meta.url).href
registerHooks({ resolve(s, c, n) { if (s === 'three') return { url: tiga, shortCircuit: true }
  if (s.startsWith('.') && c.parentURL?.includes('/src/') && !/\.(ts|js|mjs|css|json)$/.test(s)) for (const e of ['.ts', '/index.ts']) { const u = new URL(s + e, c.parentURL); if (existsSync(fileURLToPath(u))) return { url: u.href, shortCircuit: true, format: 'module-typescript' } }
  return n(s, c) } })
