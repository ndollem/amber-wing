// Ambil dialog dua bahasa dari docs/naskah/fase-N.md ke src/story/naskah.gen.ts: node tools/naskah.mjs [fase ...]   (bawaan: 1)
// Naskah tetap satu-satunya sumber. Jangan mengedit hasilnya. Hanya fase yang sudah dibuat misinya yang ikut, supaya spoiler tidak masuk ke game.
import { readFileSync, writeFileSync } from 'node:fs'
const phases = process.argv.slice(2).length ? process.argv.slice(2) : ['1'], lines = {}, scenes = {}, bad = []
/** kalimat lama yang masih dipakai game: naskahnya sudah berubah, tetapi cutscene yang mengucapkan kalimat barunya belum dipasang. Hapus barisnya saat cutscene itu masuk */
const TUNDA = { '2.1-13': [ // menunggu cutscene 2.1-tengah
  'Aku cuma mau lewat depan jendelanya, Ka. Biar Ibu tahu aku di sini. // Karam... soal foto itu. Maaf, ya. Fotonya bagus, kok.',
  "I'm just going to fly past her window, Raka. So she knows I'm here. // Karam... about that photo. I'm sorry, okay? It's a nice photo."] }
for (const p of phases) {
  let mission = '', part = ''
  const src = readFileSync(new URL(`../docs/naskah/fase-${p}.md`, import.meta.url), 'utf8').split('\n')
  for (let i = 0; i < src.length; i++) {
    const s = src[i], h2 = /^## (Prolog|\d\.\d)/.exec(s), h3 = /^### (.*)/.exec(s), say = /^\*\*([^*]+)\*\* `([\w.]+-\d+[a-z]?)`(?: \*\*\[([^\]]+)\]\*\*)?/.exec(s)
    if (s.startsWith('## ')) { mission = h2 ? (h2[1] === 'Prolog' ? '0-prolog' : h2[1]) : ''; part = mission === '0-prolog' ? '' : 'buka' }
    // "Terbang" dan "Babak" dimainkan; bagian lain mengikuti Buka atau Tutup sebelumnya
    if (h3 && mission && mission !== '0-prolog') { if (/^Buka/.test(h3[1])) part = 'buka'; else if (/^(Terbang|Babak)/.test(h3[1])) part = 'terbang'; else if (/^Tutup/.test(h3[1])) part = 'tutup' }
    if (!say) continue
    const quote = []; let j = i + 1
    while (j < src.length && src[j].startsWith('>')) { quote.push(src[j].replace(/^>\s?/, '').trim()); j++ }
    const cut = quote.indexOf(''), id = quote.slice(0, cut).join(' '), en = quote.slice(cut + 1).join(' ').replace(/^\*|\*$/g, ''), split = t => t.split('//').map(x => x.trim())
    if (cut < 0 || !id || !en) { bad.push(`${say[2]}: teks tidak lengkap`); continue }
    if (split(id).length !== split(en).length) bad.push(`${say[2]}: jumlah subtitle Indonesia dan Inggris berbeda`)
    for (const t of [...split(id), ...split(en)]) if (t.length > 100) bad.push(`${say[2]}: ${t.length} huruf, batasnya 100`)
    lines[say[2]] = [say[1], ...(TUNDA[say[2]] ?? [id, en])]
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
