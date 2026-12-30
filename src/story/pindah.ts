// Membawa progres ke halaman lain lewat tautannya: #bawa-<tingkat>-<bahasa>-<misi>... Hanya huruf, angka, dan tanda hubung, karena claude.ai hanya meneruskan nama seperti itu.
// Isinya bintang, waktu terbaik, pilihan 3.4, 5.2, dan 5.4, jumlah musuh jatuh, dan akhir cerita yang sudah ditemukan. Digabung dengan yang sudah ada di sana: bintang ditambahkan, waktu yang lebih cepat dipakai, dan tidak ada yang dihapus.
import { LEVELS, level, levelSaved, setLevel } from '../difficulty'
import { currentLang, langSaved, setLang } from '../i18n'
import type { MissionId } from './missions'
import { gabung, gabungLain, isiProgres } from './save'

export function bawa(alamat: string) {
  const d = isiProgres(), misi = Object.entries(d.m).filter(([id]) => /^\d\.\d$/.test(id)).map(([id, e]) => `${id.replace('.', '')}s${e.stars}${LEVELS.map((l, i) => (e.best[l] === undefined ? '' : `${'kpa'[i]}${Math.round(e.best[l]! * 100)}`)).join('')}`)
  const p = d.pilihan?.['3.4'], f = d.pilihan?.['5.2'], b = d.pilihan?.['5.4'], lain = () => [...(f ? [`f${f.front === 'tembok' ? 't' : 'a'}${f.utuh ? 1 : 0}`] : []), ...(b ? [`b${b.lembut ? 1 : 0}`] : []), ...(d.jatuh ? [`j${d.jatuh}`] : []), ...(d.akhir ?? []).map(a => `z${a}`)]; return `${alamat}#${['bawa', level(), currentLang(), ...misi, ...(p ? [`d${p.dibiarkan.join('')}`] : []), ...lain()].join('-')}`
}
export function terima(hash: string) {
  const [awal, tingkat, bahasa, ...isi] = hash.replace(/^#/, '').split('-'); if (awal !== 'bawa') return
  const l = LEVELS.find(x => x === tingkat); if (l && !levelSaved()) setLevel(l); if ((bahasa === 'id' || bahasa === 'en') && !langSaved()) setLang(bahasa)
  for (const x of isi) {
    const m = /^(\d)(\d)s([0-7])((?:[kpa]\d{1,7})*)$/.exec(x), d = /^d([1-6]*)$/.exec(x)
    if (m) gabung(`${m[1]}.${m[2]}` as MissionId, Number(m[3]), Object.fromEntries([...m[4].matchAll(/([kpa])(\d+)/g)].map(b => [LEVELS['kpa'.indexOf(b[1])], Number(b[2]) / 100])))
    else if (/^(f[ta][01]|b[01]|j\d{1,6}|z(siap|penjaga))$/.test(x)) gabungLain(x[0] === 'f' ? { front: { front: x[1] === 't' ? 'tembok' : 'airterjun', utuh: x[2] === '1' } } : x[0] === 'b' ? { biru: { biru: true, lembut: x[1] === '1' } } : x[0] === 'j' ? { jatuh: Number(x.slice(1)) } : { akhir: x.slice(1) as 'siap' | 'penjaga' })
    else if (d) gabung(null, 0, {}, [...d[1]].map(Number))
  }
}
