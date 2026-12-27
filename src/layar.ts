// Ukuran layar HP: layar penuh, arah mendatar, dan ajakan memutar HP. Berlaku untuk semua mode.
// Di halaman claude.ai layar penuh diizinkan, tetapi pengunci arah ditolak bingkainya; semua penolakan ditangani diam-diam dan tombolnya tetap ada.
import { onLang, t } from './i18n'
import { tombolKecil } from './tombol'

type Doc = Document & { webkitFullscreenEnabled?: boolean; webkitFullscreenElement?: Element | null }
type El = HTMLElement & { webkitRequestFullscreen?: () => void }
const KUNCI = 'amber-wing.layar', jari = () => matchMedia('(pointer: coarse)').matches, tegak = () => innerHeight > innerWidth
const d = document as Doc, akar = document.documentElement as El, bisa = () => !!(d.fullscreenEnabled || d.webkitFullscreenEnabled), penuh = () => !!(d.fullscreenElement || d.webkitFullscreenElement)
/** pilihan pemain selama halaman terbuka: tetap main tegak, dan sudah keluar sendiri dari layar penuh */
const ingat = (() => { try { return JSON.parse(sessionStorage.getItem(KUNCI) ?? '{}') as { tegak?: boolean; keluar?: boolean } } catch { return {} } })()
const simpan = () => { try { sessionStorage.setItem(KUNCI, JSON.stringify(ingat)) } catch { /* tidak tersimpan */ } }

let ajakan: HTMLElement | null = null
/** true = permainan dan cutscene menunggu, karena ajakan memutar HP sedang menutupi layar */
export const tertahan = () => !!ajakan && !ajakan.hidden

/** hanya boleh dipanggil dari sentuhan pemain. false = browser menolak */
async function masuk() {
  try { if (akar.requestFullscreen) await akar.requestFullscreen({ navigationUI: 'hide' }); else akar.webkitRequestFullscreen?.() } catch { return false }
  // di luar layar penuh pengunci arah selalu ditolak, jadi dicoba sesudahnya
  try { await (screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> }).lock?.('landscape') } catch { /* HP tetap mengikuti putar otomatis */ }
  return true
}

export function pasangLayar() {
  const tombol = document.createElement('button'), n = document.createElement('div'), hp = document.createElement('i'), h = document.createElement('b'), p = document.createElement('p'), a = document.createElement('button'), b = document.createElement('button')
  tombol.id = 'penuh'; tombol.type = a.type = b.type = 'button'; tombolKecil(tombol, 'penuh', 'layar.ikon'); n.id = 'putar'; n.hidden = true; n.setAttribute('role', 'dialog'); a.className = 'go'; n.append(hp, h, p, a, b); document.body.append(tombol, n); ajakan = n
  const tulis = () => { h.textContent = t('layar.putar'); p.textContent = t(penuh() ? 'layar.otomatis' : 'layar.mendatar'); a.textContent = t('layar.penuh'); b.textContent = t('layar.tegak') }
  let sebelumnya = tertahan(), penuhTadi = penuh()
  const lihat = () => {
    document.body.classList.toggle('bisa-penuh', bisa() && !penuh()); a.hidden = !bisa() || penuh(); n.hidden = !(jari() && tegak() && !ingat.tegak); tulis()
    if (penuhTadi && !penuh()) { ingat.keluar = true; simpan() } penuhTadi = penuh()
    if (tertahan() !== sebelumnya) { sebelumnya = tertahan(); document.dispatchEvent(new Event('amber-tahan')) }
  }
  /** beberapa HP baru memberi ukuran akhirnya sesaat sesudah bilahnya hilang */
  const ukur = () => { lihat(); for (const ms of [120, 450]) setTimeout(() => dispatchEvent(new Event('resize')), ms) }
  addEventListener('resize', lihat); for (const e of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(e, ukur); try { screen.orientation?.addEventListener('change', ukur) } catch { /* tidak ada */ }
  const minta = async () => { if (await masuk()) { ingat.keluar = false; simpan() } else { document.body.classList.add('tolak-penuh'); tombol.querySelector('.tb-nama')!.textContent = t('layar.tolak') } }
  tombol.addEventListener('click', () => void minta()); a.addEventListener('click', () => void minta()); b.addEventListener('click', () => { ingat.tegak = true; simpan(); lihat() })
  // sentuhan pertama di HP langsung masuk layar penuh. Sekali saja: kalau pemain keluar sendiri, ia masuk lagi lewat tombol
  const pertama = (e: PointerEvent) => { if (e.pointerType !== 'touch') return; removeEventListener('pointerup', pertama, true); if (jari() && bisa() && !penuh() && !ingat.keluar && !(e.target as Element).closest?.('#penuh,#putar')) void masuk() }
  addEventListener('pointerup', pertama, true); onLang(tulis, new AbortController().signal); lihat()
}
