// Cari kalimat yang terdengar atau terbaca dua kali di alur cerita: node tools/ulang.mjs [daftar-cutscene.json]
// Membandingkan radio tiap misi, lembar misi, dan layar hasil dengan subtitle cutscene, dalam dua bahasa. SAMA = kalimat yang persis sama, MIRIP = banyak kata yang sama (dinilai manusia).
import { readFileSync } from 'node:fs'
const root = new URL('..', import.meta.url).pathname, read = f => readFileSync(root + f, 'utf8'), daftar = JSON.parse(readFileSync(process.argv[2] ?? root + 'public/manga/daftar-cutscene.json', 'utf8')).cutscene
const gen = read('src/story/naskah.gen.ts'), LINES = Object.fromEntries([...gen.matchAll(/^ {2}"([P\d][\w.-]*)": (\[.*\]),?$/gm)].map(m => [m[1], JSON.parse(m[2])]))
const SCENES = Object.fromEntries([...gen.slice(gen.indexOf('SCENES')).matchAll(/^ {2}"([\w.-]+)": (\[.*\]),?$/gm)].map(m => [m[1], JSON.parse(m[2])]))
const plain = s => s.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim(), split = s => s.split(/[.!?]+|\/\//).map(plain).filter(x => x.split(' ').length >= 3)
const STOP = new Set('yang di ke dari itu ini dan ya saja aku kamu kami kalian saya tidak nggak ada juga sudah mau bisa waktu the a an to of in on and it i you we he his is was that this my your not no for with at'.split(' '))
const words = s => new Set(plain(s).split(' ').filter(w => w.length > 2 && !STOP.has(w))), sheet = [...read('src/i18n.ts').matchAll(/'(m[12]\.\d\.(?:goal|tip|star\d|where))': \[('(?:[^'\\]|\\.)*'|"[^"]*"), ('(?:[^'\\]|\\.)*'|"[^"]*")\]/g)].map(m => [m[1], m[2].slice(1, -1), m[3].slice(1, -1)])
const MISI = ['1.1', '1.2', '1.3', '1.4', '1.5', '2.1', '2.2', '2.3', '2.4'], ORDER = ['0-prolog', ...MISI.flatMap(n => [`${n}-buka`, ...(n === '2.1' ? ['2.1-tengah'] : []), `${n}-tutup`])]; let same = 0
const subs = (id, k) => { const a = daftar[id]; const all = a ? a.panel.flatMap(p => p.subtitle.map(s => s[k])) : (SCENES[id] ?? []).map(c => LINES[c][k === 'id' ? 1 : 2]); return all.filter((s, i) => s !== all[i - 1]) } // kalimat yang bertahan melewati pergantian panel bukan pengulangan
for (const [k, n] of [['id', 1], ['en', 2]]) {
  const said = ORDER.flatMap(id => subs(id, k).map(s => ({ id, s })))
  const compare = (name, text) => { for (const part of split(text)) for (const o of said) if (` ${plain(o.s)} `.includes(` ${part} `)) { same++; console.log('SAMA ', k, name, '=', o.id, '|', part) }
    const w = words(text); for (const o of said) { const v = words(o.s), both = [...w].filter(x => v.has(x)); if (both.length >= 3 || (both.length >= 2 && both.length / Math.min(w.size, v.size) >= 0.6)) console.log('MIRIP', k, name, '~', o.id, '|', text.slice(0, 90), '|', o.s.slice(0, 90)) } }
  for (const m of MISI) for (const c of new Set(read(`src/story/m${m.replace('.', '')}/main.ts`).match(/1\.\d-\d+[a-z]?\b(?=')/g) ?? [])) compare(`radio ${c}`, LINES[c][n])
  for (const s of sheet) compare(`lembar ${s[0]}`, s[n])
  said.forEach((a, i) => { for (const b of said.slice(i + 1)) for (const p of split(a.s)) if (split(b.s).includes(p)) { same++; console.log('SAMA ', k, 'cutscene', a.id, '=', b.id, '|', p) } })
}
const odd = Object.entries(LINES).filter(([, l]) => l[1] && l[2] && l[1].split('//').length !== l[2].split('//').length).map(x => x[0]); console.log('baris yang jumlah potongannya beda antara dua bahasa:', odd.join(' ') || 'tidak ada'); console.log('SAMA persis:', same)
