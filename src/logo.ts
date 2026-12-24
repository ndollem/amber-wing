// Satu-satunya sumber nama dan logo game. Kalau logo resminya sudah dipilih, ganti isi `logo()` di sini; semua tempat ikut berubah.
// Tempat yang memakainya: docs/LOGO.md
export const NAME = 'Amber Wing'
/** isi sebuah elemen dengan logo. Ukurannya mengikuti font-size elemen itu, jadi tiap tempat mengatur besarnya sendiri */
export function logo(el: HTMLElement) {
  if (el.dataset.logo) return
  el.dataset.logo = '1'; el.classList.add('logo'); el.setAttribute('aria-label', NAME); el.textContent = NAME.toUpperCase()
}
