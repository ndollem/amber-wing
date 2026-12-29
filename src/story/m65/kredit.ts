// Kredit sesudah kedua akhir: logo, orang-orang yang diselamatkan, sumber suara, lalu selesai. Sumber suaranya dari public/audio/KREDIT.md; semuanya CC0.
import { currentLang, onLang, t } from '../../i18n'
import { logo } from '../../logo'
import { beep, hush } from '../../sound'
import { ADEGAN, type CutsceneHost } from '../cutscene'
import { dibiarkan34, selamatSebelum } from '../save'

type Baris = [kelas: 'besar' | 'kecil' | 'judul', id: string, en: string]
const isi = (): Baris[] => {
  const n = selamatSebelum('6.5'), kano = 1 + dibiarkan34().length
  return [
    ...(n ? [['besar', `Diselamatkan: ${n}`, `Saved: ${n}`] as Baris] : []), ['kecil', `Sektor Kano yang masih emas: ${kano}`, `Kano sectors still golden: ${kano}`],
    ['judul', 'Musik', 'Music'], ['kecil', 'HoliznaCC0', 'HoliznaCC0'], ['kecil', '50 Over The Speed Limit, Dear Mr Super Computer, Back In The 80s, Red Skies, Rising Hero', '50 Over The Speed Limit, Dear Mr Super Computer, Back In The 80s, Red Skies, Rising Hero'],
    ['judul', 'Suara', 'Sound'], ['kecil', 'Team Forbidden (Warfork), Kenney, Ben Burnes, Fugue State Audio', 'Team Forbidden (Warfork), Kenney, Ben Burnes, Fugue State Audio'],
    ['judul', 'Dibuat dengan', 'Made with'], ['kecil', 'Three.js, dan sebuah pesawat tua bernama Pipit', 'Three.js, and an old plane called the Pipit'],
    ['besar', 'Untuk semua yang masih berjaga', 'For everyone still keeping watch'],
  ]
}
function kredit({ root, signal }: CutsceneHost): Promise<void> {
  return new Promise(selesai => {
    const w = document.createElement('div'), gulung = document.createElement('div'), lanjut = document.createElement('p'); w.className = 'f6-adegan f6-kredit'; gulung.className = 'gulung'; lanjut.className = 'lanjut'; w.append(gulung, lanjut); root.append(w)
    const tulis = () => { const L = currentLang() === 'id' ? 1 : 2; gulung.replaceChildren(logo(), ...isi().map(b => { const p = document.createElement('p'); p.className = b[0]; p.textContent = b[L]; return p })); lanjut.textContent = t('m65.lewati') }; onLang(tulis, signal)
    hush(false); const uji = new URLSearchParams(location.search).has('pilot'); let y = innerHeight, dulu = performance.now(), cepat = false
    // sentuh dan tahan mempercepat; kreditnya sendiri tidak terputus
    w.addEventListener('pointerdown', e => { e.stopPropagation(); cepat = true; beep(900, 0.03, 0.02) }, { signal }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { cepat = false }, { signal }); addEventListener('keydown', e => { if (['Space', 'Enter'].includes(e.code)) cepat = true }, { signal }); addEventListener('keyup', () => { cepat = false }, { signal })
    requestAnimationFrame(function maju(now) { if (signal.aborted) return; const dt = Math.min(0.1, (now - dulu) / 1000); dulu = now; const tinggi = gulung.offsetHeight, akhir = (innerHeight - (gulung.lastElementChild as HTMLElement).offsetHeight) / 2 - tinggi + (gulung.lastElementChild as HTMLElement).offsetHeight; y -= dt * innerHeight * (uji ? 4 : cepat ? 0.7 : 0.13); if (y < akhir) { y = akhir; if (!w.dataset.usai) { w.dataset.usai = '1'; setTimeout(() => { if (!signal.aborted) selesai() }, uji ? 200 : 3200) } } gulung.style.transform = `translate(-50%, ${y.toFixed(1)}px)`; requestAnimationFrame(maju) })
  })
}
ADEGAN['6.5-kredit'] = kredit
