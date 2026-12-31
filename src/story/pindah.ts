// Membawa progres ke halaman lain lewat tautannya: #bawa-<tingkat>-<bahasa>-<misi>... Hanya huruf, angka, dan tanda hubung, karena claude.ai hanya meneruskan nama seperti itu.
// Isinya bintang, waktu terbaik, dan pilihan 3.4. Digabung dengan yang sudah ada di sana: bintang ditambahkan, waktu yang lebih cepat dipakai, dan tidak ada yang dihapus.
import { LEVELS, level, levelSaved, setLevel } from '../difficulty'
import { currentLang, langSaved, setLang } from '../i18n'
import type { MissionId } from './missions'
import { isiProgres, gabung } from './save'

export function bawa(alamat: string) {
  const d = isiProgres(), misi = Object.entries(d.m).filter(([id]) => /^\d\.\d$/.test(id)).map(([id, e]) => `${id.replace('.', '')}s${e.stars}${LEVELS.map((l, i) => (e.best[l] === undefined ? '' : `${'kpa'[i]}${Math.round(e.best[l]! * 100)}`)).join('')}`)
  const p = d.pilihan?.['3.4']; return `${alamat}#${['bawa', level(), currentLang(), ...misi, ...(p ? [`d${p.dibiarkan.join('')}`] : [])].join('-')}`
}
export function terima(hash: string) {
  const [awal, tingkat, bahasa, ...isi] = hash.replace(/^#/, '').split('-'); if (awal !== 'bawa') return
  const l = LEVELS.find(x => x === tingkat); if (l && !levelSaved()) setLevel(l); if ((bahasa === 'id' || bahasa === 'en') && !langSaved()) setLang(bahasa)
  for (const x of isi) {
    const m = /^(\d)(\d)s([0-7])((?:[kpa]\d{1,7})*)$/.exec(x), d = /^d([1-6]*)$/.exec(x)
    if (m) gabung(`${m[1]}.${m[2]}` as MissionId, Number(m[3]), Object.fromEntries([...m[4].matchAll(/([kpa])(\d+)/g)].map(b => [LEVELS['kpa'.indexOf(b[1])], Number(b[2]) / 100])))
    else if (d) gabung(null, 0, {}, [...d[1]].map(Number))
  }
}
