// Halaman semua desain Fase 1 sampai 6: daftar gambar kecil, dan satu penampil 3D yang hanya memuat benda yang sedang dibuka. npm run semua
import { JUDUL, katalog, type Benda } from './katalog'
import { jari, penampil } from './penampil'

const $ = <T extends HTMLElement>(q: string) => document.querySelector(q) as T, K = katalog(), FASE = ['', 'Amber', 'Langit Jatuh', 'Sayap Gabungan', 'Damar', 'Langit Biru', 'Siap?']
const el = (tag: string, teks = '', kelas = '') => { const n = document.createElement(tag); n.textContent = teks; if (kelas) n.className = kelas; return n }, tombol = (teks: string, f: () => void) => { const n = el('button', teks) as HTMLButtonElement; n.type = 'button'; n.addEventListener('click', f); return n }
const diam = matchMedia('(prefers-reduced-motion: reduce)').matches

// --- penilaian, tersimpan di HP ini saja
type Nilai = 'setuju' | 'ubah'; const KUNCI = 'amber-desain-nilai'; let nilai: Record<string, Nilai> = {}; try { nilai = JSON.parse(localStorage.getItem(KUNCI) ?? '{}') } catch { /* tanpa penyimpanan pun halaman tetap jalan */ }
const perlu = K.filter(b => b.status === 'nilai'), baru = K.filter(b => b.betul), lencana = new Map<string, HTMLElement>()
function tulisNilai() { for (const b of perlu) { const n = lencana.get(b.id)!, v = nilai[b.id]; n.className = v ?? ''; n.textContent = v === 'setuju' ? 'Setuju' : v === 'ubah' ? 'Ubah' : 'Belum dinilai' } const n = perlu.filter(b => nilai[b.id]).length, h = $('#hasil'); h.hidden = !n; h.firstElementChild!.textContent = `${n} dari ${perlu.length} dinilai` }
$('#hasil button').addEventListener('click', async e => { const t = (v?: Nilai) => perlu.filter(b => nilai[b.id] === v).map(b => `${b.misi} ${b.nama}`).join(', ') || 'tidak ada', n = e.currentTarget as HTMLElement, isi = `Penilaian desain Fase 5 dan 6.\nSetuju: ${t('setuju')}.\nPerlu diubah: ${t('ubah')}.\nBelum dinilai: ${t()}.`; try { await navigator.clipboard.writeText(isi); n.textContent = 'Tersalin' } catch { const a = el('textarea') as HTMLTextAreaElement; a.value = isi; n.replaceWith(a); a.select() } setTimeout(() => { n.textContent = 'Salin penilaian' }, 2500) })

// --- daftar
$('#ringkas').textContent = `${K.length} pesawat, tempat, dan benda. Sentuh sebuah gambar untuk memutarnya dengan jari. ${baru.length} baru dibetulkan, dan ${perlu.length} dari Fase 5 dan 6 menunggu penilaianmu.`
{ const a = el('a', `Baru dibetulkan`) as HTMLAnchorElement; a.href = '#baru'; $('#fase').append(a) }
const kartu = (b: Benda, catat: boolean) => { const a = el('a') as HTMLAnchorElement, g = document.createElement('img'); a.href = `#${b.id}`; g.loading = 'lazy'; g.decoding = 'async'; g.alt = ''; g.width = 224; g.height = 154; g.src = `gambar/${b.id}.webp`; a.append(g, el('span', b.nama)); if (b.betul) a.append(el('b', 'Dibetulkan')); if (catat && b.status === 'nilai') { const i = el('i'); lencana.set(b.id, i); a.append(i) } return a }
{ const s = el('section'), p = el('div', '', 'petak'); s.id = 'baru'; s.append(el('h2', 'Baru dibetulkan'), el('p', 'Sesuai temuan terakhir. Belum disetujui.')); p.style.marginTop = '14px'; p.append(...baru.map(b => kartu(b, false))); s.append(p); $('#daftar').append(s) }
for (let f = 1; f <= 6; f++) { const s = el('section'), isi = K.filter(b => b.fase === f), a = el('a', `Fase ${f}`) as HTMLAnchorElement; s.id = `fase-${f}`; a.href = `#fase-${f}`; $('#fase').append(a); s.append(el('h2', `Fase ${f}: ${FASE[f]}`), el('p', f > 4 ? 'Menunggu penilaianmu.' : 'Sudah disetujui atau sudah dipakai di game.')); for (const m of [...new Set(isi.map(b => b.misi))].sort()) { const p = el('div', '', 'petak'); p.append(...isi.filter(b => b.misi === m).map(b => kartu(b, true))); s.append(el('h3', `Misi ${m}${JUDUL[m] ? `: ${JUDUL[m]}` : ''}`), p) } $('#daftar').append(s) }
tulisNilai()

// --- penampil
const wadah = $('#lihat'), tunggu = $('.tunggu'); let P: ReturnType<typeof penampil> | null = null, D: ReturnType<typeof jari> | null = null, kini: Benda | null = null, tab = 0, lalu = 0, putaran = 0, balik = ''
const siapkan = () => { if (P) return P; const c = $<HTMLCanvasElement>('.stage canvas'); P = penampil(c); D = jari(c, P); new ResizeObserver(() => P!.kotori()).observe(c); c.addEventListener('pointerdown', () => { $('.petunjuk').hidden = true }, { once: true }); return P }
function pilih(k: number) { if (!kini) return; tab = k; const p = siapkan(); tunggu.hidden = false; const b = kini; requestAnimationFrame(() => setTimeout(() => { if (kini !== b || tab !== k) return; p.s.geser = b.geser.map((_, j) => (p.s.contoh ? 0 : b.pose?.[j] ?? 0)); penggeser.forEach((g, j) => { g.value = String(p.s.geser[j] * 100) }); p.pasang(b, k); p.maju(0, diam); tunggu.hidden = true; document.body.dataset.terbuka = `${b.id}:${k}` }, 20)) }
function isiPanel(b: Benda) {
  const n = $('.isi'); n.replaceChildren(); n.scrollTop = 0; const p = siapkan(); p.s.contoh = !diam
  if (b.tampak.length > 1) { const t = el('div', '', 'tab'); b.tampak.forEach((q, k) => { const x = tombol(q.nama, () => { pilih(k); [...t.children].forEach((y, j) => y.setAttribute('aria-pressed', String(j === k))); x.scrollIntoView({ block: 'nearest', inline: 'center' }) }); x.setAttribute('aria-pressed', String(!k)); t.append(x) }); n.append(t) }
  if (b.betul) n.append(el('p', `Dibetulkan: ${b.betul}`, 'betul'))
  const geser: HTMLInputElement[] = [], c = tombol('Gerak contoh', () => { p.s.contoh = !p.s.contoh; tulis() }), r = tombol('Berputar sendiri', () => { p.s.putar = !p.s.putar; tulis() }), tulis = () => { c.setAttribute('aria-pressed', String(p.s.contoh)); r.setAttribute('aria-pressed', String(p.s.putar)) }
  b.geser.forEach((nama, j) => { const l = el('label', nama), i = document.createElement('input'); i.type = 'range'; i.min = '0'; i.max = '100'; i.value = '0'; i.addEventListener('input', () => { p.s.contoh = false; p.s.geser[j] = +i.value / 100; p.kotori(); tulis() }); geser.push(i); l.append(i); n.append(l) }); penggeser = geser
  const baris = el('div', '', 'baris'); if (b.geser.length) baris.append(c); baris.append(r); tulis(); n.append(baris, el('p', `Fase ${b.fase}, misi ${b.misi}. ${b.tempat}.`), el('p', b.cerita)); if (b.ciri.length) { const u = el('ul'); u.append(...b.ciri.map(x => el('li', x))); n.append(u) }
  if (b.status === 'nilai') { const w = el('div', '', 'baris nilai'), t = (v: Nilai, teks: string) => { const x = tombol(teks, () => { if (nilai[b.id] === v) delete nilai[b.id]; else nilai[b.id] = v; try { localStorage.setItem(KUNCI, JSON.stringify(nilai)) } catch { /* abaikan */ } tulisNilai(); warna() }); x.dataset.v = v; return x }, warna = () => [...w.children].forEach(x => x.setAttribute('aria-pressed', String((x as HTMLElement).dataset.v === nilai[b.id]))); w.append(t('setuju', 'Setuju'), t('ubah', 'Perlu diubah')); warna(); n.append(w) } else n.append(el('p', b.status === 'ulang' ? 'Memakai ulang desain yang sudah ada.' : 'Sudah disetujui atau dipakai di game.'))
}
let penggeser: HTMLInputElement[] = []
function jalan(now: number) {
  putaran = requestAnimationFrame(jalan); const dt = Math.min(0.1, (now - lalu) / 1000); if (dt < 1 / 33) return; lalu = now; const p = P!
  if (p.s.contoh) penggeser.forEach((g, j) => { const v = 0.5 - 0.5 * Math.cos(p.waktu * (0.8 - j * 0.17)); p.s.geser[j] = v; g.value = String(Math.round(v * 100)) }); p.maju(dt, diam)
}
function rute() {
  const id = location.hash.slice(1), b = K.find(x => x.id === id) ?? null
  if (b) { if (!kini) balik = document.activeElement?.getAttribute('href') ?? ''; kini = b; $('#judul').textContent = b.nama; wadah.hidden = false; document.body.classList.add('buka'); isiPanel(b); pilih(0); cancelAnimationFrame(putaran); lalu = performance.now(); putaran = requestAnimationFrame(jalan); if (!wadah.contains(document.activeElement)) $('#tutup').focus() }
  else { if (!kini) return; const dulu = kini; kini = null; cancelAnimationFrame(putaran); P?.tutup(); wadah.hidden = true; document.body.classList.remove('buka'); if (!id || id === 'daftar') document.querySelector<HTMLElement>(`#fase-${dulu.fase} a[href="#${dulu.id}"]`)?.scrollIntoView({ block: 'center' }); (document.querySelector(`a[href="${balik}"]`) as HTMLElement | null)?.focus({ preventScroll: true }) }
}
const langkah = (n: number) => { if (kini) location.replace(`#${K[(K.indexOf(kini) + n + K.length) % K.length].id}`) }
$('#tutup').addEventListener('click', () => { location.hash = 'daftar' }); $('#mundur').addEventListener('click', () => langkah(-1)); $('#maju').addEventListener('click', () => langkah(1)); $('#dekat').addEventListener('click', () => D?.dekat(1.35)); $('#jauh').addEventListener('click', () => D?.dekat(1 / 1.35)); $('#ulang').addEventListener('click', () => P?.ulang())
addEventListener('hashchange', rute); addEventListener('keydown', e => { if (!kini) return; if (e.key === 'Escape') $('#tutup').click(); if ((e.target as Element).matches('input')) return; if (e.key === 'ArrowRight') langkah(1); if (e.key === 'ArrowLeft') langkah(-1) })
document.addEventListener('visibilitychange', () => { if (!kini) return; cancelAnimationFrame(putaran); if (!document.hidden) { lalu = performance.now(); putaran = requestAnimationFrame(jalan) } }); rute()

/** untuk alat uji dan gambar kecil: tools/semua.cjs */
Object.assign(window, { daftarDesain: () => K.map(b => ({ id: b.id, fase: b.fase, betul: !!b.betul, tampak: b.tampak.length })), potret(id: string, k: number, a: Partial<ReturnType<typeof penampil>['s']> = {}, detik = 1.2) { const p = siapkan(), b = K.find(x => x.id === id)!; cancelAnimationFrame(putaran); p.pasang(b, k); p.s.geser = b.geser.map((_, j) => (a.geser ?? b.pose ?? [0.55, 0.3])[j] ?? 0); p.s.contoh = false; Object.assign(p.s, { putar: false }, a); for (let t = 0; t < detik; t += 1 / 30) p.maju(1 / 30, true); p.gambar(true); return { url: $<HTMLCanvasElement>('.stage canvas').toDataURL('image/png'), segitiga: p.segitiga(), memori: { ...p.memori() } } } })
document.body.dataset.ready = '1'
