// Satu-satunya sumber nama dan logo game. Gambarnya disiapkan tools/logo.py dari logo resmi; tempat dan ukurannya di docs/LOGO.md
import mendatar from './logo/mendatar.webp?inline'
import lambang from './logo/lambang.webp?inline'
export const NAME = 'Amber Wing'
function gambar(src: string, w: number, h: number, kind: string) {
  const i = new Image(w, h); i.decoding = 'sync'; i.src = src; i.alt = NAME; i.className = `logo ${kind}`; i.draggable = false
  return i
}
/** logo mendatar. Besarnya diatur CSS tiap tempat lewat tinggi; lebarnya mengikuti */
export const logo = () => gambar(mendatar, 1815, 530, 'logo-datar')
/** lambang saja, untuk tempat yang lebih sempit dari 160 px */
export const emblem = () => gambar(lambang, 640, 227, 'logo-lambang')
/** layar pembuka (src/pembuka/pembuka.ts) ditulis langsung di index.html, supaya tampil sebelum kode game dibaca. Disimpan di sini untuk dipakai lagi tiap kali kembali ke layar judul */
const pembuka = typeof document === 'undefined' ? null : document.querySelector<HTMLElement>('#load.pembuka')
/** layar muat: logo di atas satu baris teks. senja = pemandangan pembuka, hanya untuk menuju layar judul; 'awal' = hanya saat game baru dibuka, untuk pemain yang layar judulnya sudah berlangit biru */
export function loading(text: string, senja: boolean | 'awal' = false) {
  let e = document.getElementById('load')
  if (pembuka && (senja === 'awal' ? e === pembuka : senja)) {
    if (e !== pembuka) { e?.remove(); pembuka.classList.remove('lepas'); pembuka.classList.add('ulang'); document.body.appendChild(pembuka) } // kedua kalinya dan seterusnya tanpa pertunjukan
    pembuka.querySelector('p')!.textContent = text; return
  }
  if (!e || e === pembuka) { e?.remove(); e = document.createElement('div'); e.id = 'load'; document.body.appendChild(e) }
  const p = document.createElement('p'); p.textContent = text
  e.replaceChildren(e.querySelector('.logo') ?? logo(), p)
}
