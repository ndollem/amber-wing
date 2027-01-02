// Tulisan yang digambar game di atas panel, karena narator sengaja tidak membacakannya.
// 6.3 tengah bagian 7 (docs/naskah/vo/6.3.md): kata "siap" dalam banyak bahasa, lalu yang menjawab tidak.
// Dua hitungan di sudut layar selama 6.0 (docs/naskah/vo/6.0.md bagian 13 dan 21): "Musuh jatuh" bergetar lalu hurufnya rontok, dan di akhir muncul "Diselamatkan: 0".
// Angkanya milik pemain, jadi digambar game di atas panelnya. Semuanya dihitung dari jam gambar: melompat, menjeda, dan mengulang tetap benar. Narator tidak membacakannya.
import { currentLang } from '../i18n'
import { musuhJatuh } from './save'

const DARI = '"Lumbung itu. Yang di ngarai. Di dalamnya ada apa?"', GETAR = '"Empat puluh satu ribu orang."', RONTOK = 'Topi rajut Mateo jatuh dari tangan Cole.', NOL = 'Ia menghitung orang yang bisa diselamatkan.'
interface Panel { mulai: number; selesai: number; subtitle: { mulai: number; id: string }[] }
/** gambar(t) dipanggil tiap bingkai. null = adegan ini tidak punya hitungan */
export function hitungan(id: string, panel: Panel[], root: HTMLElement): ((t: number) => void) | null {
  const baris = panel.flatMap(p => p.subtitle); if (id === '6.3-tengah') return jawaban(baris, root); if (id !== '6.0-cermin') return null
  const cari = (s: string) => baris.find(b => b.id === s)?.mulai, [a, g, r, z] = [DARI, GETAR, RONTOK, NOL].map(cari); if (a === undefined || g === undefined || r === undefined || z === undefined) return null
  const n = document.createElement('div'); n.className = 'mg-hitungan'; n.setAttribute('aria-hidden', 'true'); root.append(n); let isi = ''
  return t => {
    const id = currentLang() === 'id', jatuh = t >= a && t < r + 5, teks = jatuh ? `${id ? 'Musuh jatuh' : 'Downed'} ${musuhJatuh()}` : t >= z ? (id ? 'Diselamatkan: 0' : 'Saved: 0') : ''
    if (teks !== isi) { isi = teks; n.replaceChildren(...[...teks].map(c => { const s = document.createElement('span'); s.textContent = c; return s })) }
    if (!teks) return
    const jml = n.children.length; [...n.children].forEach((c, i) => {
      const s = (c as HTMLElement).style; if (!jatuh) { s.opacity = String(Math.min(1, Math.max(0, (t - z - i * 0.11) * 5))); return }
      const u = Math.max(0, t - r - (((i * 7) % jml) * 2.6) / jml), guncang = t >= g && !u ? Math.sin(t * 46 + i * 2) * 1.6 : 0
      s.transform = `translate(${guncang}px, ${guncang * 0.6 + 210 * u * u}px) rotate(${(i % 2 ? 1 : -1) * u * 70}deg)`; s.opacity = String(Math.min(1, (t - a) * 2) * Math.max(0, 1 - u / 1.5))
    })
  }
}

/** daftar yang sama dengan versi teks lama. Masih perlu diperiksa penutur asli */
const SIAP = ['Siap.', 'Listo.', 'A shirye.', 'Klar.', 'Hazırım.', '準備できた。', 'Ready.', 'Arí.', 'Prêt.', 'Tayari.', 'Bereit.', 'Handa na.', 'Gotowy.', 'Pronto.'], TIDAK = ['Tidak.', 'No.']
function jawaban(baris: { mulai: number; id: string }[], root: HTMLElement) {
  const a = baris.find(b => b.id.startsWith('Lalu satu lagi. Lalu sepuluh.'))?.mulai, z = baris.find(b => b.id.startsWith('Ada juga yang menjawab tidak.'))?.mulai; if (a === undefined || z === undefined) return null
  // satu, lalu sepuluh, lalu semuanya sekaligus
  const kata = [...SIAP.map((w, i) => ({ w, t: a + (i ? 1.6 + i * 0.28 : 0.3), lama: 3.4 })), ...TIDAK.map((w, i) => ({ w, t: z + 0.4 + i * 1.1, lama: 3.2 }))].map((k, i) => { const n = document.createElement('span'); n.className = 'mg-jawab'; n.textContent = k.w; const k2 = (i * 7) % 16 /* kotak 4 x 4, tiap kata satu kotak */; n.style.left = `${[7, 29, 52, 74][k2 % 4] + (k2 >> 2) * 1.5}%`; n.style.top = `${19 + (k2 >> 2) * 14 + (k2 % 2) * 5}%`; n.style.opacity = '0'; n.setAttribute('aria-hidden', 'true'); root.append(n); return { ...k, n } })
  return (t: number) => { for (const { n, t: m, lama } of kata) { const u = (t - m) / lama; n.style.opacity = String(u <= 0 || u >= 1 ? 0 : Math.min(1, u * 8, (1 - u) * 4)); n.style.transform = `translateY(${-14 * u}px)` } }
}
