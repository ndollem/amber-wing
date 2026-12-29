// Radio saat terbang: antrean dialog dari naskah, dua bahasa, tidak menutupi permainan. Belum bersuara (belum diputuskan), hanya bunyi klik radio.
import { currentLang } from '../i18n'
import { beep } from '../sound'
import { LINES as NASKAH, type Code } from './naskah.gen'
import { USULAN_BARIS } from './f6/usulan'

/** nama di layar dan warna tiap tokoh. Lencana huruf dipakai sampai potret tokoh disetujui */
export const WHO: Record<string, { id: string; en: string; color: string }> = {
  RAKA: { id: 'Raka', en: 'Raka', color: '#e0523a' }, GILANG: { id: 'Gilang', en: 'Gilang', color: '#ffd04a' }, TOGAR: { id: 'Togar', en: 'Togar', color: '#5fb4d8' },
  SEKAR: { id: 'Sekar', en: 'Sekar', color: '#7fdc9a' }, BAYU: { id: 'Bayu', en: 'Bayu', color: '#f3b27a' }, WULAN: { id: 'Mayor Wulan', en: 'Major Wulan', color: '#d9a7e8' },
  SEMUA: { id: 'Semua', en: 'All', color: '#efe2c4' }, MARSEKAL: { id: 'Marsekal', en: 'Marshal', color: '#b9b8c8' }, DOKTER: { id: 'Dokter', en: 'Doctor', color: '#b9b8c8' }, MENARA: { id: 'Menara', en: 'Tower', color: '#b9b8c8' },
  PENYIAR: { id: 'Penyiar', en: 'Newscaster', color: '#b9b8c8' },
  LARAS: { id: 'Kapten Laras', en: 'Captain Laras', color: '#f3b27a' },
  ZAINAB: { id: 'Zainab', en: 'Zainab', color: '#ffd766' }, COLE: { id: 'Cole', en: 'Cole', color: '#6fb0dc' }, MATEO: { id: 'Mateo', en: 'Mateo', color: '#ff9a55' }, HANA: { id: 'Hana', en: 'Hana', color: '#f6e7d8' },
  LEYLA: { id: 'Dr. Leyla', en: 'Dr. Leyla', color: '#c9a0d8' }, ROSA: { id: 'Mamá Rosa', en: 'Mamá Rosa', color: '#e8a08a' },
  SOLHEIM: { id: 'Direktur Solheim', en: 'Director Solheim', color: '#b9b8c8' },
  PENGEJAR: { id: 'Pengejar', en: 'Pursuer', color: '#ff8a5c' },
  IBU: { id: 'Ibu', en: 'Mother', color: '#f3b27a' }, ANAK: { id: 'Anak', en: 'Child', color: '#ffd766' }, LAGU: { id: 'Lagu di radio', en: 'Song on the radio', color: '#c9b8d8' },
}
const LINES: Record<string, readonly [who: string, id: string, en: string]> = { ...USULAN_BARIS, ...NASKAH } // begitu barisnya masuk naskah, yang di naskah yang dipakai
/** satu baris naskah dalam bahasa sekarang, sudah dipecah per subtitle */
/** ucapan yang juga ditampilkan dalam bahasa aslinya, di atas terjemahan alat penerjemah. 4.4-05: terjemahannya keliru, dan itu disengaja */
const ASLI: Partial<Record<Code, string[]>> = { '4.4-05': ['O halkaları sen de görüyorsun, değil mi?', 'Onlar silah değil. Dinle beni... bu bir soru. Bu bir soru!'] }
export function read(code: Code) {
  const [who, id, en] = LINES[code], lang = currentLang(), w = WHO[who] ?? { id: who, en: who, color: '#efe2c4' }
  return { name: w[lang], color: w.color, parts: (lang === 'id' ? id : en).split('//').map(s => s.replace(/\*/g, '').trim()) }
}
/** lama satu subtitle di layar, cukup untuk dibaca sambil terbang */
export const readTime = (text: string) => Math.max(1.9, 1 + text.length * 0.052)

const GAP = 0.35, STALE = 13

export function makeRadio(box: HTMLElement) {
  const tag = document.createElement('i'), name = document.createElement('b'), text = document.createElement('span'), asli = document.createElement('em')
  box.replaceChildren(tag, name, asli, text); box.className = 'radio'
  let queue: { code: Code; age: number }[] = [], now: { code: Code; part: number; left: number; /** disela: sisa kalimatnya tidak diteruskan */ cut?: boolean } | null = null, wait = 0
  const draw = () => {
    box.classList.toggle('on', !!now); if (!now) return
    const l = read(now.code); tag.textContent = l.name.replace(/^\w+ (?=\w)/, '')[0]; name.textContent = l.name; text.textContent = l.parts[now.part]; asli.textContent = ASLI[now.code]?.[now.part] ?? ''; asli.hidden = !asli.textContent; box.style.setProperty('--who', l.color)
  }
  const open = (code: Code, part: number) => { now = { code, part, left: readTime(read(code).parts[part]) + (ASLI[code]?.[part] ? 1.6 : 0) }; draw() }
  return {
    /** true = pemain sedang dalam bahaya: baris berikutnya menunggu */
    hold: false,
    /** true = tidak ada baris yang dibuang karena menunggu terlalu lama */
    patient: false,
    /** baris yang sedang tampil */
    get kini() { return now?.code ?? null },
    get busy() { return !!now || queue.length > 0 },
    /** soon: penting sekarang juga, buang yang sedang antre */
    say(codes: Code[], soon = false) { if (soon) { queue = []; if (now) { now.left = Math.min(now.left, 0.25); now.cut = true } wait = 0 } queue.push(...codes.map(code => ({ code, age: 0 }))) },
    clear() { queue = []; now = null; wait = 0; draw() },
    /** bahasa diganti di tengah kalimat */
    redraw: draw,
    step(dt: number) {
      for (const q of queue) q.age += dt
      if (now) {
        if ((now.left -= dt) > 0) return
        const parts = read(now.code).parts.length
        if (now.part + 1 < parts && !now.cut) open(now.code, now.part + 1)
        else { now = null; wait = GAP; draw() }
        return
      }
      if ((wait -= dt) > 0 || this.hold) return
      queue = queue.filter((q, i) => this.patient || q.age < STALE || i === queue.length - 1) // komentar yang sudah basi tidak usah diucapkan
      const q = queue.shift(); if (q) { beep(1500, 0.03, 0.02, 900); open(q.code, 0) }
    },
  }
}
export type Radio = ReturnType<typeof makeRadio>
