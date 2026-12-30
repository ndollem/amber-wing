// Ambil dialog dua bahasa dari docs/naskah/fase-N.md ke src/story/naskah.gen.ts: node tools/naskah.mjs [fase atau misi ...]   (bawaan: 1). `3.1` = hanya misi itu
// Naskah tetap satu-satunya sumber. Jangan mengedit hasilnya. Hanya fase yang sudah dibuat misinya yang ikut, supaya spoiler tidak masuk ke game.
import { readFileSync, writeFileSync } from 'node:fs'
const phases = process.argv.slice(2).length ? process.argv.slice(2) : ['1'], lines = {}, scenes = {}, bad = []
const only = Object.groupBy(phases, p => p[0])
for (const [p, asked] of Object.entries(only)) {
  const want = m => asked.includes(p) || asked.includes(m)
  let mission = '', part = ''
  const src = readFileSync(new URL(`../docs/naskah/fase-${p}.md`, import.meta.url), 'utf8').split('\n')
  for (let i = 0; i < src.length; i++) {
    const s = src[i], h2 = /^## (Prolog|\d\.\d|Pembuka(?=: Cermin)|Akhir "(?:Siap|Penjaga)")/.exec(s), h3 = /^### (.*)/.exec(s), say = /^\*\*([^*]+)\*\* `([\w.]+-\d+[a-z]?)`(?: \*\*\[([^\]]+)\]\*\*)?/.exec(s)
    if (s.startsWith('## ')) { mission = h2 ? ({ Prolog: '0-prolog', Pembuka: '6.0', 'Akhir "Siap"': '6.5', 'Akhir "Penjaga"': '6.5' }[h2[1]] ?? h2[1]) : ''; part = mission === '0-prolog' ? '' : 'buka'; if (h2?.[1] === 'Pembuka') part = 'cermin'; if (h2?.[1].startsWith('Akhir')) part = h2[1].includes('Siap') ? 'siap' : 'penjaga' } // Fase 6 punya pembuka sendiri dan dua akhir
    // "Terbang" dan "Babak" dimainkan; bagian lain mengikuti Buka atau Tutup sebelumnya
    if (h3 && mission && mission !== '0-prolog') { if (/^Buka/.test(h3[1])) part = 'buka'; else if (/^(Terbang|Babak)/.test(h3[1])) part = 'terbang'; else if (/^Tutup/.test(h3[1])) part = 'tutup' }
    if (!say || !want(mission === '0-prolog' ? '0' : mission)) continue
    const quote = []; let j = i + 1
    while (j < src.length && src[j].startsWith('>')) { quote.push(src[j].replace(/^>\s?/, '').trim()); j++ }
    if (/^\*\*[^*]+:\*\*/.test(quote[0])) quote.splice(0, quote.indexOf('') + 1) // Fase 3 ke atas: lapis pertama ucapan asli, tidak ditampilkan
    const cut = quote.indexOf(''), id = quote.slice(0, cut).join(' '), en = quote.slice(cut + 1).join(' ').replace(/^\*|\*$/g, ''), split = t => t.split('//').map(x => x.trim())
    if (cut < 0 || !id || !en) { bad.push(`${say[2]}: teks tidak lengkap`); continue }
    if (split(id).length !== split(en).length) bad.push(`${say[2]}: jumlah subtitle Indonesia dan Inggris berbeda`)
    for (const t of [...split(id), ...split(en)]) if (t.length > 100) bad.push(`${say[2]}: ${t.length} huruf, batasnya 100`)
    lines[say[2]] = [say[1], id, en]
    if (part !== 'terbang') (scenes[part ? `${mission}-${part}` : mission] ??= []).push(say[2])
  }
}
if (bad.length) { console.error(bad.join('\n')); process.exitCode = 1 }
writeFileSync(new URL('../src/story/naskah.gen.ts', import.meta.url), `// DIBUAT OTOMATIS dari docs/naskah oleh tools/naskah.mjs. Jangan diedit di sini.
/** kode: [tokoh, Indonesia, Inggris]; "//" = ganti ke subtitle berikutnya */
export const LINES = {
${Object.entries(lines).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`).join('\n')}
} satisfies Record<string, [who: string, id: string, en: string]>
export type Code = keyof typeof LINES
/** baris dialog tiap cutscene, menurut urutan naskah */
export const SCENES: Record<string, Code[]> = {
${Object.entries(scenes).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`).join('\n')}
}
`)
console.log(`${Object.keys(lines).length} baris, cutscene: ${Object.keys(scenes).join(', ')}`)
