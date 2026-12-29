// Cutscene teks Fase 6: narasi pendek dan dialog naskah di atas latar yang digambar titik per titik. Dipakai selama halaman manganya belum ada; begitu ada, pemutar manga didahulukan (cutscene.ts).
// Isi tiap adegan ada di halaman.ts.
import { currentLang, onLang, t } from '../../i18n'
import { tertahan } from '../../layar'
import { beep, buzz, hush } from '../../sound'
import { ADEGAN, type CutsceneHost } from '../cutscene'
import type { Code } from '../naskah.gen'
import { read } from '../radio'
import { musuhJatuh } from '../save'
import { deret } from './ikon'
import { HALAMAN } from './halaman'
import { H, LUKISAN, W, type Keadaan } from './lukis'
import './f6.css'

export type Dwi = [id: string, en: string]
export interface Halaman {
  /** latar baru; kosong = tetap */ l?: string; /** angka latar yang diatur mulai halaman ini */ s?: Keadaan; /** angka latar yang naik 0..1 selama sekian detik */ a?: Keadaan
  /** narasi */ n?: Dwi; /** baris naskah */ c?: Code; /** tanpa teks, lanjut sendiri sesudah sekian detik */ jeda?: number; /** harus ditekan pemain sendiri */ tombol?: Dwi; /** tombolnya sebuah pertanyaan */ siap?: boolean
  /** hitung = "Musuh jatuh" tampil; getar, rontok, muncul = "Diselamatkan: 0"; benih = komponen ke-n dilepas; lampu = mati nyala tiga kali; ketuk = tiga ketukan; hening = musik diredam sampai adegan habis; retak, siul, kembang = bunyi */
  efek?: ('hitung' | 'getar' | 'rontok' | 'muncul' | 'lampu' | 'ketuk' | 'hening' | 'retak' | 'siul' | 'kembang' | 'tiga' | 'lagu' | 'paduan' | `benih${1 | 2 | 3 | 4 | 5}`)[]
}

export function putar(host: CutsceneHost, isi: Halaman[]): Promise<void> {
  const { root, signal } = host
  return new Promise(selesai => {
    const el = <K extends keyof HTMLElementTagNameMap>(tag: K, kelas: string, ke: HTMLElement) => { const n = document.createElement(tag); n.className = kelas; ke.append(n); return n }
    const wadah = el('div', 'f6-adegan', root), kanvas = el('canvas', '', wadah), sudut = el('div', 'sudut', wadah), kata = el('div', 'kata', wadah), nama = el('b', '', kata), teks = el('p', '', kata), lanjut = el('p', 'lanjut', wadah); kanvas.width = W; kanvas.height = H; const g = kanvas.getContext('2d')!; let tekan: HTMLButtonElement | null = null
    // satu halaman per subtitle
    const lembar = isi.flatMap(h => (h.c ? read(h.c).parts.map((_, part) => ({ h: part ? { c: h.c } as Halaman : h, part })) : [{ h, part: 0 }]))
    const s: Keadaan = {}, naik: { k: string; lama: number; t: number }[] = []; let at = -1, latar = 'gelap', tL = 0, tH = 0, lampuT = -1, hening = false, tampil = 0; const jam: number[] = [], nanti = (ms: number, f: () => void) => { jam.push(window.setTimeout(() => { if (!signal.aborted) f() }, ms)) }
    const berhenti = () => { for (const j of jam) clearTimeout(j); if (hening) hush(false) }; signal.addEventListener('abort', berhenti)
    const tulis = () => { const q = lembar[at]; if (!q) return; const lang = currentLang(), { h, part } = q, baris = h.c ? read(h.c) : null; nama.textContent = baris?.name ?? ''; nama.style.color = baris?.color ?? ''; nama.hidden = !baris; teks.textContent = baris ? baris.parts[part] ?? '' : h.n ? h.n[lang === 'id' ? 0 : 1] : ''; kata.className = `kata${baris ? '' : ' narasi'}`; kata.hidden = !teks.textContent; lanjut.textContent = h.jeda || h.tombol ? '' : t('story.tap'); if (tekan && h.tombol) tekan.textContent = h.tombol[lang === 'id' ? 0 : 1] }
    onLang(tulis, signal)
    /** tulisan di sudut layar, huruf demi huruf */
    const huruf = (w: string, muncul = false) => { sudut.replaceChildren(...[...w].map((ch, i) => { const n = document.createElement('span'); n.textContent = ch; n.style.setProperty('--p', `${(i % 2 ? 1 : -1) * (20 + ((i * 37) % 60))}deg`); if (muncul) { n.style.opacity = '0'; nanti(i * 110, () => { n.style.opacity = '1'; beep(900 + i * 20, 0.02, 0.012) }) } return n })); sudut.style.display = 'block' }
    const jatuhkan = (n: Dwi) => `${n[currentLang() === 'id' ? 0 : 1]} ${musuhJatuh()}`
    function efek(e: string) {
      if (e === 'hitung') huruf(jatuhkan(['Musuh jatuh', 'Downed'])); else if (e === 'getar') for (const n of sudut.children) n.classList.add('getar')
      else if (e === 'rontok') [...sudut.children].forEach((n, i) => { nanti(((i * 7) % sudut.children.length) * 130, () => { n.className = 'rontok'; beep(420 - i * 12, 0.05, 0.02, 120) }) })
      else if (e === 'muncul') huruf(currentLang() === 'id' ? 'Diselamatkan: 0' : 'Saved: 0', true); else if (e === 'lampu') lampuT = 0
      else if (e === 'ketuk' || e === 'tiga') for (let i = 0; i < 3; i++) nanti(250 + i * 420, () => { beep(e === 'tiga' ? 660 : 150, 0.07, e === 'tiga' ? 0.03 : 0.09, e === 'tiga' ? 660 : 90); buzz(25) })
      else if (e === 'hening') { if (!hening) hush((hening = true)) } else if (e === 'retak') { for (let i = 0; i < 6; i++) nanti(i * i * 90, () => beep(2600 - i * 210, 0.05, 0.035, 900)); buzz([20, 80, 30]) }
      else if (e === 'lagu') [[523, 0], [587, 0.5], [659, 1], [784, 1.6], [659, 2.4], [587, 2.9], [523, 3.5]].forEach(([f, t0]) => nanti(t0 * 900, () => beep(f, 0.6, 0.028, f * 1.004))); else if (e === 'siul') { beep(1318, 0.42, 0.035, 1330); nanti(520, () => beep(1760, 0.7, 0.035, 1740)) } else if (e === 'kembang') nanti(200, () => { beep(240, 0.5, 0.05, 60); beep(1900, 0.3, 0.015, 900) })
      else if (e === 'paduan') { const JAWAB = ['Siap.', 'Listo.', 'A shirye.', 'Klar.', 'Hazırım.', '準備できた。', 'Ready.', 'Arí.', 'Prêt.', 'Tayari.', 'Bereit.', 'Handa na.', 'Gotowy.', 'Tidak.', 'No.', 'Pronto.']; JAWAB.forEach((w, i) => nanti(300 + i * 170, () => { const n = el('span', 'jawab', wadah); n.textContent = w; n.style.left = `${6 + ((i * 37) % 80)}%`; n.style.top = `${10 + ((i * 23) % 52)}%`; beep([523, 587, 659, 784, 880][i % 5], 0.25, 0.02) })) }
      else if (e.startsWith('benih')) { const n = Number(e[5]), d = deret(n); (d.children[n - 1] as HTMLElement).classList.add('baru'); const b = document.createElement('b'); b.textContent = t('m6.benih', { n }); sudut.style.display = 'grid'; sudut.replaceChildren(d, b); beep(523, 0.3, 0.04, 262); nanti(900, () => beep(392, 0.8, 0.035, 784)) }
    }
    const buka = () => {
      if (++at >= lembar.length) { berhenti(); return selesai() }
      const { h } = lembar[at]; if (h.l) { latar = h.l; tL = 0; naik.length = 0; for (const k in s) delete s[k] } Object.assign(s, h.s); for (const k in h.a) { s[k] = 0; naik.push({ k, lama: h.a[k], t: 0 }) } tH = 0; tampil = performance.now(); h.efek?.forEach(efek); tekan?.remove(); tekan = null
      if (h.tombol) { tekan = el('button', `besar${h.siap ? ' siap' : ''}`, wadah); tekan.type = 'button'; const b = tekan; b.addEventListener('click', e => { e.stopPropagation(); if (performance.now() - tampil < 450) return; beep(700, 0.06); buzz(30); buka() }); b.addEventListener('pointerdown', e => e.stopPropagation()) }
      tulis(); kata.style.animation = 'none'; void kata.offsetWidth; kata.style.animation = ''; if (h.tombol) kata.style.bottom = '112px'; else kata.style.bottom = ''
    }
    const maju = () => { const h = lembar[at]?.h; if (!h || h.tombol || h.jeda || performance.now() - tampil < 200) return; beep(900, 0.03, 0.02); buka() }
    root.addEventListener('click', maju, { signal }); addEventListener('keydown', e => { if (['Space', 'Enter'].includes(e.code) && !e.repeat) { e.preventDefault(); if (tekan) tekan.click(); else maju() } }, { signal })
    let dulu = performance.now(), gambar = 0
    requestAnimationFrame(function bingkai(now) {
      if (signal.aborted) return; const dt = tertahan() ? 0 : Math.min(0.1, (now - dulu) / 1000); dulu = now; tL += dt; tH += dt; for (const n of naik) { n.t += dt; s[n.k] = Math.min(1, n.t / n.lama) } if (lampuT >= 0) { lampuT += dt; const k = Math.floor(lampuT / 0.62); const v = k > 5 ? 1 : k % 2; if (v !== s.lampu) beep(v ? 980 : 620, 0.025, 0.04); s.lampu = v; if (k > 6) lampuT = -1 }
      if (now - gambar > 48) { gambar = now; g.setTransform(1, 0, 0, 1, 0, 0); (LUKISAN[latar] ?? LUKISAN.gelap)(g, tL, s) } // sekitar 20 gambar per detik sudah cukup, dan hemat baterai
      const h = lembar[at]?.h; if (h?.jeda && tH > h.jeda) buka(); if (at < lembar.length) requestAnimationFrame(bingkai)
    })
    // ?misi=6.1&cs=6.0-cermin&hal=12 : langsung ke halaman ke-12, untuk memeriksa gambarnya
    const q = new URLSearchParams(location.search), mulai = Number(q.get('hal') ?? 0); if (mulai) { for (const { h } of lembar.slice(0, mulai)) { if (h.l) { latar = h.l; for (const k in s) delete s[k] } Object.assign(s, h.s); for (const k in h.a) s[k] = 1 } at = mulai - 1; setTimeout(() => { document.body.dataset.ready = JSON.stringify({ hal: at, dari: lembar.length }) }, 900) }
    buka()
  })
}
for (const [id, isi] of Object.entries(HALAMAN)) ADEGAN[id] = host => putar(host, isi)
