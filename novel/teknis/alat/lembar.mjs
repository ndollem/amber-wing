// Lembar cetak: mengumpulkan gambar, teks, dan penunjuk, lalu menulis SVG dan daftar untuk PDF.
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
const akar = join(dirname(fileURLToPath(import.meta.url)), '..')
export const HURUF = JSON.parse(readFileSync(join(akar, 'huruf/ukuran.json'))), PT = 25.4 / 72
export const lebarTeks = (s, pt, f = 'biasa', rapat = 0) => [...s].reduce((a, c) => a + (HURUF[f].lebar[c] ?? HURUF[f].lebar['n']) + rapat, 0) * pt * PT
export class Lembar {
  /** lebar dan tinggi jadi (mm) sesudah dipotong; luber = lebihan potong */
  constructor(lebar, tinggi, { luber = 3, kertas = '#f7f0de', tinta = '#1c2233' } = {}) { Object.assign(this, { lebar, tinggi, luber, tinta, isi: [], teksKotak: [], masalah: [] }); this.kotak(-luber, -luber, lebar + 2 * luber, tinggi + 2 * luber, { isi: kertas }) }
  taruh(daftar, x = 0, y = 0) { const f = p => [p[0] + x, p[1] + y]; for (const o of daftar) this.isi.push(o.t === 'isi' ? { ...o, d: o.d.map(l => l.map(f)) } : o.t === 'garis' ? { ...o, p: o.p.map(f) } : { ...o, x: o.x + x, y: o.y + y }); return this }
  garis(p, w = 0.15, o = {}) { this.isi.push({ t: 'garis', p, w, warna: o.warna ?? this.tinta, putus: o.putus }); return this }
  poligon(p, warna, { op, tepi = 0, garis, w = 0.15 } = {}) { if (warna) this.isi.push({ t: 'isi', d: [[...p, p[0]]], warna, op, tepi }); if (garis) this.garis([...p, p[0]], w, { warna: garis === true ? undefined : garis }); return this }
  kotak(x, y, w, h, { isi, garis, tebal = 0.15 } = {}) { return this.poligon([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], isi, { garis, w: tebal }) }
  lingkar(x, y, r, { isi, garis, w = 0.15, a0 = 0, a1 = 360, n = 48 } = {}) { const p = Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [x + Math.cos(a) * r, y + Math.sin(a) * r] }); if (isi) this.isi.push({ t: 'isi', d: [p], warna: isi, tepi: 0 }); if (garis) this.garis(p, w, { warna: garis === true ? undefined : garis }); return this }
  /** teks; y = garis dasar. rata: kiri, tengah, kanan */
  teks(s, x, y, pt = 7, { f = 'biasa', rata = 'kiri', warna, putar = 0, rapat = 0, bebas } = {}) {
    if (!s) return 0; if (pt < 6.5) this.masalah.push(`teks ${pt} pt: ${s}`); const w = lebarTeks(s, pt, f, rapat), x0 = rata === 'kiri' ? x : rata === 'tengah' ? x - w / 2 : x - w
    this.isi.push({ t: 'teks', s, x, y, pt, f, rata, warna: warna ?? this.tinta, putar, rapat, w }); const h = pt * PT, k = putar ? null : [x0, y - h * 0.72, x0 + w, y + h * 0.2]; if (k && !bebas) { for (const q of this.teksKotak) if (k[0] < q[2] && k[2] > q[0] && k[1] < q[3] && k[3] > q[1]) this.masalah.push(`teks bertumpuk: "${s}" dan "${q[4]}"`); this.teksKotak.push([...k, s]); const lip = this.lipat; if (lip && k[0] < lip + 10 && k[2] > lip - 10) this.masalah.push(`teks di lipatan: ${s}`); if (k[0] < 6 || k[2] > this.lebar - 6 || k[1] < 5 || k[3] > this.tinggi - 5) this.masalah.push(`teks terlalu dekat tepi: ${s}`) } return w
  }
  /** teks yang dipatahkan menurut lebar; mengembalikan y sesudahnya */
  alinea(s, x, y, lebar, pt = 7, { f = 'biasa', jarak = 1.18, warna, rata, bebas, gantung = 0 } = {}) { let baris = '', n = 0; const keluar = () => { this.teks(baris, x + (n ? gantung : 0), y, pt, { f, warna, rata, bebas }); y += pt * PT * jarak; n++; baris = '' }; for (const k of s.split(' ')) { const c = baris ? baris + ' ' + k : k; if (lebarTeks(c, pt, f) > lebar - (n ? gantung : 0) && baris) { keluar(); baris = k } else baris = c } if (baris) keluar(); return y }
  simpan(nama) {
    const r = v => +v.toFixed(3), L = this.luber, W = this.lebar + 2 * L, H = this.tinggi + 2 * L, d = l => l.map((p, i) => `${i ? 'L' : 'M'}${r(p[0])} ${r(p[1])}`).join(''), pakai = [...new Set(this.isi.filter(o => o.t === 'teks').map(o => o.f))], esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
    const gaya = pakai.map(f => `@font-face{font-family:${f};src:url(data:font/ttf;base64,${readFileSync(join(akar, `huruf/${f}.ttf`)).toString('base64')})}`).join('')
    const isi = this.isi.map(o => o.t === 'isi' ? `<path d="${o.d.map(l => d(l) + 'Z').join('')}" fill="${o.warna}" fill-rule="evenodd"${o.op ? ` fill-opacity="${o.op}"` : ''}${o.tepi ? ` stroke="${o.warna}" stroke-width="${o.tepi}"` : ''}/>` : o.t === 'garis' ? `<path d="${d(o.p)}" fill="none" stroke="${o.warna}" stroke-width="${r(o.w)}" stroke-linecap="round" stroke-linejoin="round"${o.putus ? ` stroke-dasharray="${o.putus.join(' ')}"` : ''}/>` : `<text x="${r(o.x)}" y="${r(o.y)}" font-family="${o.f}" font-size="${r(o.pt * PT)}" fill="${o.warna}"${o.rata === 'kiri' ? '' : ` text-anchor="${o.rata === 'tengah' ? 'middle' : 'end'}"`}${o.rapat ? ` letter-spacing="${r(o.rapat * o.pt * PT)}"` : ''}${o.putar ? ` transform="rotate(${o.putar} ${r(o.x)} ${r(o.y)})"` : ''}>${esc(o.s)}</text>`).join('\n')
    writeFileSync(join(akar, `hasil/${nama}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" width="${W}mm" height="${H}mm" viewBox="${-L} ${-L} ${W} ${H}"><title>${esc(this.judul ?? nama)}</title><style>${gaya}</style>\n${isi}\n</svg>\n`)
    writeFileSync(join('/tmp', `${nama}.daftar.json`), JSON.stringify({ lebar: this.lebar, tinggi: this.tinggi, luber: L, judul: this.judul ?? nama, lipat: this.lipat, isi: this.isi }, (k, v) => typeof v === 'number' ? r(v) : v))
    for (const m of this.masalah) console.log('PERIKSA:', m); console.log(nama, this.isi.length, 'unsur,', this.isi.filter(o => o.t === 'garis').length, 'garis')
  }
}
