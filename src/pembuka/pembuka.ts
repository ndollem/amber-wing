// Layar pembuka: langit senja dan hutan dari layar judul, Pipit melintas, kilau emas menyapu logo, lalu pemandangannya menyatu dengan dunia yang sama di layar judul.
// Isinya di index.html (#load.pembuka), gambarnya dibuat tools/pembuka.cjs, geraknya di pembuka.css. Semua geraknya hanya transform dan opacity, jadi tetap jalan selama dunia dihitung.

/** lama pertunjukannya sejak pertama tampil, dalam milidetik. HP yang memuat lebih lama tidak menunggu apa-apa lagi sesudah siap */
const TAYANG = 2300
/** penutup layar judul sampai dunianya siap. siap() dipanggil tiap bingkai; hasilnya true begitu layarnya mulai dibuka */
export function tirai(signal: AbortSignal) {
  const e = document.querySelector<HTMLElement>('#load.pembuka')
  if (!e) { document.getElementById('load')?.remove(); return () => true }
  let bingkai = 0, lewati = e.classList.contains('ulang') || matchMedia('(prefers-reduced-motion:reduce)').matches
  e.addEventListener('pointerdown', () => { lewati = true }, { signal }); addEventListener('keydown', () => { lewati = true }, { signal, once: true })
  /** dihitung dari geraknya sendiri, bukan dari jam halaman: yang penting pertunjukannya yang sudah selesai */
  const jalan = () => { const g = e.querySelector('.pb-malam')?.getAnimations?.()[0], kini = document.timeline?.currentTime; return !g || kini == null ? Infinity : g.startTime == null ? 0 : Number(kini) - Number(g.startTime) }
  return () => {
    // dua bingkai pertama menyusun shader, sering tersendat; baru sesudah itu dunianya boleh terlihat
    if (++bingkai < 3 || (!lewati && jalan() < TAYANG)) return false
    e.classList.add('lepas'); const buang = () => { if (e.classList.contains('lepas')) e.remove() }; setTimeout(buang, 620); signal.addEventListener('abort', buang); return true
  }
}
