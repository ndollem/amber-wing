// Kredit palsu 5.4: gambar-gambar bahagia dan musik, lalu geladak yang sepi, musik yang putus, dan cincin yang ternyata mengelilingi matahari. Tidak ada tulisan akhir fase.
import { currentLang, onLang } from '../../i18n'
import { logo } from '../../logo'
import { tertahan } from '../../layar'
import { beep, buzz, diamkan, lagu } from '../../sound'
import { ADEGAN, type CutsceneHost } from '../cutscene'
import { read } from '../radio'
import type { Front } from '../save'
import { hum, LAGU } from './bunyi'
import { GAMBAR } from './langit-biru'
import './kredit.css'

/** detik tiap bagian */ export const JUDUL = 3.6, LAMA_GAMBAR = 7, SEPI = JUDUL + GAMBAR.length * LAMA_GAMBAR
/** di dalam geladak yang sepi, dihitung sejak gambarnya mulai */ export const W = { putus: 8.3, henti: 12, cincin: 13.6, bangun: 15.2, kata: 16.4, toleh: 20.6, naik: 26.8, ciut: 31, hitam: 33.9, habis: 37 }
export const TAMAT = SEPI + W.habis
type Baris = [jabatan: [string, string], ...nama: string[]] | string[]
const nama = (front: Front): Baris[] => [
  [['Sayap Gabungan', 'The Joint Wing'], 'Bayu Karam', 'Zainab Bello', 'Cole Whitaker', 'Hana Kurose', 'Mateo Quispe'], [['Akademi Wirasakti', 'Wirasakti Academy'], 'Mayor Wulan', 'Sekar', front === 'tembok' ? 'Togar' : 'Kapten Laras', 'Gilang'],
  front === 'tembok' ? [['Di Tembok Besar', 'At the Great Wall'], 'Regu menara', 'satu sampai lima'] : [['Di Air Terjun Victoria', 'At Victoria Falls'], '203 penumpang'], [['Musik', 'Music'], 'HoliznaCC0'], [['Efek suara', 'Sound effects'], 'Team Forbidden', 'Kenney', 'Ben Burnes', 'Fugue State Audio'], [['Dapur', 'Kitchen'], 'Mamá Rosa'],
  [['Terima kasih kepada', 'With thanks to'], 'dua belas sopir truk', 'pilot ambulans', 'dua delegasi di tepi Nil', 'anak perempuan dengan toples ikan'], [['Untuk mengenang', 'In memory of'], 'Raka', 'Amina', 'dan semua yang menengadah lebih dulu'], [['Amber Wing', 'Amber Wing'], 'Terima kasih sudah terbang', 'sampai ke sini'], [['Penata langit', 'Sky'], 'biru, akhirnya'], [['Juru mesin', 'Ground crew'], 'semua yang begadang'],
]
const EN: Record<string, string> = { 'Mayor Wulan': 'Major Wulan', 'Kapten Laras': 'Captain Laras', 'Regu menara': 'Tower crews', 'satu sampai lima': 'one to five', '203 penumpang': '203 passengers', 'dua belas sopir truk': 'twelve truck drivers', 'pilot ambulans': 'the ambulance pilot', 'dua delegasi di tepi Nil': 'two delegations by the Nile', 'anak perempuan dengan toples ikan': 'the girl with the fish jar', 'dan semua yang menengadah lebih dulu': 'and everyone who looked up first', 'Terima kasih sudah terbang': 'Thank you for flying', 'sampai ke sini': 'this far with us', 'biru, akhirnya': 'blue, at last', 'semua yang begadang': 'everyone who stayed up late' }
const kapital = (s: string) => s

/** jalan = dipanggil tiap bingkai dengan detik sekarang, selama kreditnya diputar; tutup = selesai atau dilewati. penuh = ditonton sampai hitam */
export function pasangKredit(signal: AbortSignal, front: Front, jalan: (t: number) => void, tutup: (penuh: boolean) => void) {
  const id = '5.4-kredit'; ADEGAN[id] = host => putar(host, front, jalan, tutup); signal.addEventListener('abort', () => { delete ADEGAN[id] })
}
export function lapisan(root: HTMLElement, signal: AbortSignal, front: Front) {
  root.classList.add('kd'); const el = (cls: string) => { const n = document.createElement('div'); n.className = cls; root.append(n); return n }, naskah = el('kd-nama'), judul = el('kd-judul'), kata = el('kd-kata'), hitam = el('kd-hitam'); judul.append(logo()); kata.hidden = true
  onLang(() => { const en = currentLang() === 'en'; naskah.replaceChildren(...nama(front).flatMap(([j, ...n]) => { const s = document.createElement('small'); s.textContent = (j as [string, string])[en ? 1 : 0]; return [s, ...(n as string[]).map(w => { const b = document.createElement('b'); b.textContent = kapital(en ? (EN[w] ?? w) : w); return b })] })); const l = read('5.4-15'), b = document.createElement('b'); b.textContent = l.name; kata.replaceChildren(b, l.parts.join(' ')) }, signal)
  return (t: number) => {
    const s = t - SEPI, naik = Math.max(0, Math.min(t, SEPI + W.henti) - JUDUL + 0.6), lama = SEPI + W.henti - JUDUL + 0.6, h = innerHeight * 0.72 + naskah.offsetHeight; naskah.style.transform = `translateY(${(-(naik / lama) * h).toFixed(1)}px)`; naskah.style.opacity = s > W.cincin - 0.4 ? '0' : '1'
    judul.style.opacity = t < JUDUL - 0.8 ? '1' : '0'; kata.hidden = !(s > W.kata && s < W.toleh - 0.2); hitam.style.opacity = s > W.hitam ? '1' : '0'; root.classList.toggle('kd-tutup', s > W.cincin)
  }
}
function putar({ root, signal }: CutsceneHost, front: Front, jalan: (t: number) => void, tutup: (penuh: boolean) => void): Promise<void> {
  return new Promise(done => {
    const gambar = lapisan(root, signal, front); let t = 0, last = performance.now(), ketuk = -1, diam = false, cincin = false, hitam = false, bip = 0; const cepat = Number(new URLSearchParams(location.search).get('cepat') ?? 1); lagu('back-in-the-80s')
    signal.addEventListener('abort', () => tutup(t >= SEPI + W.hitam)); requestAnimationFrame(function tick(now) {
      if (signal.aborted) return; const dt = tertahan() || document.hidden ? 0 : Math.min(0.05, Math.max(0, now - last) / 1000) * cepat; last = now; t += dt; const s = t - SEPI
      // Bayu bersenandung mengikuti musiknya, lalu berhenti di kata yang selalu putus
      if (s > 1.2 && s < W.putus) { const k = Math.floor((s - 1.2) / 0.5); if (k !== ketuk) { ketuk = k; const n = LAGU[k % LAGU.length]; if (n) hum(n / 2) } } if (s > W.putus && !diam) { diam = true; diamkan() }
      if (s > W.cincin && !cincin) { cincin = true; beep(392, 0.4, 0.05, 523); buzz([120, 60, 120]) } if (s > W.ciut && !hitam && (bip -= dt) < 0) { bip = 0.42 - 0.1 * Math.min(3, s - W.ciut); beep(880, 0.05, 0.035) } if (s > W.hitam && !hitam) { hitam = true; buzz(60) }
      jalan(t); gambar(t); if (t >= TAMAT) return done(); requestAnimationFrame(tick)
    })
  })
}
