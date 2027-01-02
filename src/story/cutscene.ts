// TITIK MASUK CUTSCENE. Mode cerita memanggil playCutscene('1.1-buka', ...) di awal dan akhir tiap misi.
// Pemutar halaman manga dipasang lewat setCutscenePlayer(). Selama halaman sebuah adegan belum ada, dialog naskahnya ditampilkan sebagai teks,
// jadi cerita tetap utuh dan game bisa dimainkan dari awal sampai akhir.
import { currentLang, onLang, setLang, t } from '../i18n'
import { tombolKecil } from '../tombol'
import { beep } from '../sound'
import { LINES, SCENES, type Code } from './naskah.gen'
import { spokenIn } from './ucapan'
import { read } from './radio'

/** nama adegan = nama folder di manga/: '0-prolog', '1.1-buka', '1.1-tutup', dan seterusnya */
export type CutsceneId = string
export interface CutsceneHost {
  id: CutsceneId
  /** wadah kosong selayar penuh, di atas permainan. Isi sesukanya; dibersihkan sendiri setelah selesai */
  root: HTMLElement
  /** putus saat pemain melewati adegan atau keluar: hentikan suara dan animasi. Janji boleh selesai atau dibiarkan */
  signal: AbortSignal
  /** false = adegan ini belum boleh dilewati atau dipercepat */
  free: boolean
  /** true = adegan lain langsung menyusul: gambar terakhirnya ditahan sampai adegan itu mulai */
  stay?: boolean
  /** adegan ini punya pengganti sendiri di permainan: kalau bahannya gagal, langsung ditolak */
  strict?: boolean
  /** sama dengan tombol Lewati */
  skip: () => void
}
/** kembalikan janji yang selesai saat adegan habis, atau null kalau adegan ini belum punya halaman. Janji yang ditolak = adegan diulang sebagai teks */
export type CutscenePlayer = (host: CutsceneHost) => Promise<void> | null
/** adegan yang digambar langsung oleh game, tanpa halaman manga; diisi dekat.ts */
export const ADEGAN: Record<CutsceneId, (host: CutsceneHost) => Promise<void>> = {}
let player: CutscenePlayer = () => null, ready: (id: CutsceneId) => boolean = () => false
export const setCutscenePlayer = (p: CutscenePlayer, has: (id: CutsceneId) => boolean) => { player = p; ready = has }
/** halaman adegan ini sudah ada. Dipakai adegan di tengah misi, yang punya penggantinya sendiri */
/** halaman manganya ada, bukan pengganti yang digambar game */
export const mangaReady = (id: CutsceneId) => ready(id)
export const cutsceneReady = (id: CutsceneId) => !!ADEGAN[id] || ready(id)
/** ada yang bisa diputar: halamannya, atau paling tidak teksnya */
export const adaAdegan = (id: CutsceneId) => cutsceneReady(id) || !!SCENES[id]

/** tempat dan waktu, hanya untuk pengganti sementara. Prolog sengaja tanpa keterangan */
/** kunci berupa nama adegan, atau kode baris kalau tempatnya berpindah di tengah adegan */
const PLACE: Record<string, [id: string, en: string]> = {
  '1.1-buka': ['Akademi Udara Wirasakti, pagi', 'Wirasakti Air Academy, morning'], '1.1-tutup': ['Apron akademi, sore', 'Academy apron, late afternoon'],
  '1.2-buka': ['Hanggar senjata, tengah malam', 'Weapons hangar, midnight'], '1.2-tutup': ['Depan papan nilai, senja', 'By the grade board, dusk'], '1.3-buka': ['Di atas selat, senja', 'Above the strait, dusk'], '1.3-tutup': ['Ruang periksa, malam', 'Examination room, night'],
  '1.4-buka': ['Landasan, malam tanpa bulan', 'The runway, a moonless night'], '1.4-tutup': ['Bengkel, pagi', 'The workshop, morning'],
  '1.5-buka': ['Ruang ganti perwira, pagi', "Officers' changing room, morning"], '1.5-04': ['Hanggar, beberapa menit kemudian', 'The hangar, a few minutes later'], '1.5-tutup': ['Landasan, hujan deras', 'The runway, heavy rain'], '1.5-27': ['Lapangan upacara, keesokan harinya', 'The parade ground, the next day'],
  '2.1-buka': ['Lapangan upacara, beberapa detik kemudian', 'The parade ground, seconds later'], '2.1-tutup': ['Di atas laut, malam', 'Over the sea, night'],
  '2.2-buka': ['Landasan darurat di kaki gunung, sebelum fajar', 'An emergency airstrip at the foot of the mountain, before dawn'], '2.2-tutup': ['Lapangan rumput di pesisir, siang', 'A grass field by the coast, midday'],
  '2.3-buka': ['Dermaga kayu, pagi', 'A wooden pier, morning'], '2.3-tutup': ['Pantai kecil, malam', 'A small beach, night'],
  '2.4-buka': ['Dermaga akademi, senja', 'The academy pier, dusk'], '2.4-tutup': ['Geladak kapal induk, malam', 'The deck of an aircraft carrier, night'],
  '5.4-tutup': ['Geladak Meridian, siang', "Meridian's deck, midday"], '1.2-13': ['Ruang loker, malam', 'Locker room, night'],
}
/** adegan malam atau tanpa tempat: latar gelap, bukan dunia game */
const DARK = ['0-prolog', '1.2-buka', '1.3-tutup', '1.4-tutup', '2.1-tutup', '2.3-tutup', '2.4-tutup']

const HOLD = 700
/** selesai saat adegan habis atau dilewati (tombol Lewati, atau tahan layar). Hasilnya false kalau pemutarnya gagal dan `strict`; tanpa strict adegannya diulang sebagai teks */
export function playCutscene(id: CutsceneId, layer: HTMLElement, life: AbortSignal, { free = true, /** tombol Lewati tampil, walaupun sentuhan di layar belum boleh melompati apa pun */ skippable = free, strict = false, stay = false, /** tombol keluar dari cerita ke daftar misi */ leave }: { free?: boolean; skippable?: boolean; strict?: boolean; stay?: boolean; leave?: () => void } = {}): Promise<boolean> {
  return new Promise(done => {
    const stop = new AbortController(), root = document.createElement('div'), skip = document.createElement('button'), { signal } = stop
    let timer = 0, good = true
    const end = () => { if (signal.aborted) return; stop.abort(); clearTimeout(timer); layer.classList.remove('on'); layer.replaceChildren(); life.removeEventListener('abort', end); done(good) }
    life.addEventListener('abort', end)
    root.className = 'cs-root'; root.dataset.adegan = id; skip.className = 'cs-skip'; skip.type = 'button'; tombolKecil(skip, 'lewati', 'story.skip'); skip.addEventListener('click', e => { e.stopPropagation(); end() })
    // ganti bahasa di tengah adegan: subtitle langsung ikut. Sentuhannya tidak boleh dianggap melompati panel
    const lang = document.createElement('button'); lang.className = 'cs-lang'; lang.type = 'button'; onLang(() => { lang.textContent = currentLang().toUpperCase(); lang.setAttribute('aria-label', t('panel.lang')) }, signal)
    lang.addEventListener('pointerdown', e => e.stopPropagation(), { signal }); lang.addEventListener('click', e => { e.stopPropagation(); setLang(currentLang() === 'id' ? 'en' : 'id'); lang.blur() })
    layer.replaceChildren(root, lang); layer.classList.add('on')
    if (skippable) layer.append(skip)
    if (leave) { const b = document.createElement('button'); b.className = 'cs-back'; b.type = 'button'; tombolKecil(b, 'menu', 'story.list'); b.addEventListener('pointerdown', e => e.stopPropagation(), { signal }); b.addEventListener('click', e => { e.stopPropagation(); leave() }); layer.append(b) }
    if (free) {
      layer.addEventListener('pointerdown', () => { clearTimeout(timer); timer = window.setTimeout(end, HOLD) }, { signal })
      for (const e of ['pointerup', 'pointercancel']) layer.addEventListener(e, () => clearTimeout(timer), { signal })
    }
    const host = { id, root, signal, free, stay, strict, skip: end }, inner = new AbortController(); signal.addEventListener('abort', () => inner.abort())
    // pemutar yang gagal (berkas tidak termuat) tidak boleh menghilangkan adegannya
    ;(((ready(id) ? null : ADEGAN[id]) ?? player)({ ...host, signal: inner.signal })?.catch((e: { heard?: string[] }) => { if (signal.aborted) return; inner.abort(); const cadangan = id in ADEGAN ? ADEGAN[id] : null; if (strict && !cadangan) { good = false; return } root.replaceChildren(); root.className = 'cs-root'; return cadangan && !e?.heard?.length ? cadangan(host) : standIn(host, e?.heard) }) ?? standIn(host)).then(end, end)
  })
}

/** satu bagian naskah yang diputar sebagai dua adegan: baris ini diucapkan di adegan lanjutannya, bukan di pembukanya */
const LANJUTAN: Record<CutsceneId, { dari: CutsceneId; baris: Code[] }> = { '3.1-tenda': { dari: '3.1-buka', baris: ['3.1-05', '3.1-06'] }, '5.4-kredit': { dari: '5.4-tutup', baris: ['5.4-15'] } }
const barisDari = (id: CutsceneId): Code[] => LANJUTAN[id]?.baris ?? (SCENES[id] ?? []).filter(code => !Object.values(LANJUTAN).some(l => l.dari === id && l.baris.includes(code)))
/** pengganti sementara: dialog naskah satu per satu, sentuh untuk lanjut */
/** heard = kalimat yang sudah terdengar sebelum adegannya gagal di tengah jalan; tidak diulang */
function standIn({ id, root, signal }: CutsceneHost, heard: string[] = []): Promise<void> {
  const pages = barisDari(id).filter(code => !heard.length || !spokenIn(LINES[code][1], heard)).flatMap(code => read(code).parts.map((_, part) => ({ code, part })))
  if (!pages.length) return Promise.resolve()
  return new Promise(done => {
    const el = (tag: string, cls: string) => { const n = document.createElement(tag); n.className = cls; root.appendChild(n); return n }
    root.classList.toggle('cs-dark', DARK.includes(id))
    const place = el('p', 'cs-place'), box = el('div', 'cs-box'), name = document.createElement('b'), text = document.createElement('p'), more = el('p', 'cs-more')
    box.append(name, text)
    let at = -1, shown = 0, spot = id; const where = (k: string) => { if (PLACE[k]) { spot = k; place.textContent = PLACE[k][currentLang() === 'id' ? 0 : 1] } }
    const write = () => { more.textContent = t('story.tap'); where(spot); if (!pages[at]) return; const l = read(pages[at].code); name.textContent = l.name; name.style.color = l.color; text.textContent = l.parts[pages[at].part] ?? '' }; onLang(write, signal)
    const next = () => {
      if (++at >= pages.length) return done()
      const { code, part } = pages[at]; shown = performance.now(); if (!part) where(code)
      write(); box.style.animation = 'none'; void box.offsetWidth; box.style.animation = ''
    }
    // sentuhan singkat = lanjut; jeda kecil supaya sentuhan ganda tidak melompati baris
    root.addEventListener('click', () => { if (performance.now() - shown > 180) { beep(900, 0.03, 0.02); next() } }, { signal })
    addEventListener('keydown', e => { if (['Space', 'Enter'].includes(e.code) && !e.repeat) { e.preventDefault(); next() } if (e.code === 'Escape') done() }, { signal })
    next()
  })
}
