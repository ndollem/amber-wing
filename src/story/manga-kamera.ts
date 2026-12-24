// Kamera dan waktu cutscene manga, tanpa DOM supaya bisa diperiksa di Node. Format datanya milik sesi manga: manga/README.md, "Daftar cutscene untuk game".
export type Titik = [x: number, y: number]
export interface Panel {
  kode: string; mulai: number; selesai: number; masuk: 'reveal' | 'geser' | 'potong' | 'banting' | 'zoom-cepat'; gerak: string[]
  subtitle: { mulai: number; id: string; en: string }[]
  /** nomor lembar, sudut panel, dan bingkai (x, y, lebar, tinggi), semuanya dalam persen gambar. Kosong untuk layar_hitam */
  gambar?: number; bentuk?: Titik[]; kotak?: [number, number, number, number]; layar_hitam?: string
}
export interface Rekaman { berkas: string; ada: boolean; mulai: number }
export interface Adegan { siap: boolean; lama: number; gambar: { berkas: string; ada: boolean }[]; audio: Rekaman[]; panel: Panel[]; /** ditambahkan tools/ambil-manga.py: adegan ini berupa panel bergerak (manga-gerak.ts), bukan lembar */ paket?: string; /** jalur gerak.json: adegan ini hanya bisa diputar lewat paket */ gerak?: string }
export interface Daftar { versi: number; cutscene: Record<string, Adegan> }

/** lama gerak masuk (detik) */
export const MASUK = { reveal: 0.75, geser: 0.7, potong: 0, banting: 0.4, 'zoom-cepat': 0.38 } as const
/** zoom terbesar terhadap bingkai panel; lebih dari ini pixelnya tampak kasar */
export const ZOOM = 1.3
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x)), lerp = (a: number, b: number, t: number) => a + (b - a) * t, ease = (t: number) => t * t * (3 - 2 * t)

/** nomor panel yang tayang pada detik t */
export function panelAt(a: Adegan, t: number) { let i = 0; while (i + 1 < a.panel.length && a.panel[i + 1].mulai <= t) i++; return i }
export const subtitleAt = (p: Panel, t: number) => { let s = p.subtitle[0]; for (const x of p.subtitle) if (x.mulai <= t) s = x; return s }

/** pandangan: pusat dan skala, dalam pixel gambar per pixel layar */
export interface View { x: number; y: number; k: number }
/** bingkai diam satu panel di layar W x H; panel selalu utuh, disisakan ruang untuk subtitle di bawah */
export function rest(p: Panel, iw: number, ih: number, W: number, H: number): View {
  const [x, y, w, h] = p.kotak!, pw = (w / 100) * iw, ph = (h / 100) * ih, k = Math.min((W * 0.97) / pw, (H * 0.97) / ph)
  return { x: ((x + w / 2) / 100) * iw, y: ((y + h / 2) / 100) * ih, k }
}
/** gerak selama panel: u = 0..1 sepanjang panel, t = detik */
function move(v: View, p: Panel, u: number, t: number, W: number, H: number): View {
  const o = { ...v }
  for (const g of p.gerak) {
    // geser hanya sejauh ruang yang ada: diperbesar sedikit dulu, supaya tepi panel tidak meninggalkan layar kosong
    if (g === 'zoom-pelan') o.k *= lerp(1, 1.12, ease(u) * 0.35 + u * 0.65)
    else if (g === 'geser-kanan' || g === 'geser-kiri') { o.k *= 1.1; o.x += ((g === 'geser-kanan' ? 1 : -1) * lerp(-1, 1, u) * W * 0.045) / o.k }
    else if (g === 'turun-pelan' || g === 'naik-pelan') { o.k *= 1.1; o.y += ((g === 'turun-pelan' ? 1 : -1) * lerp(-1, 1, u) * H * 0.045) / o.k }
    else if (g === 'goyang-halus') { o.k *= 1.03; o.x += (Math.sin(t * 2.1) * 0.0045 * W) / o.k; o.y += (Math.sin(t * 2.9 + 1) * 0.006 * H) / o.k }
    else if (g === 'goyang-kuat') { o.k *= 1.05; o.x += (Math.sin(t * 17) * 0.007 * W + Math.sin(t * 5.3) * 0.006 * W) / o.k; o.y += (Math.sin(t * 21 + 1) * 0.011 * H) / o.k }
  }
  return o
}
export interface Shot { panel: number; view: View | null; /** 0..1 terbukanya panel ini */ open: number; /** 0..1 menuju hitam */ black: number }
/** semua yang perlu digambar pada detik t */
export function shotAt(a: Adegan, t: number, size: (g: number) => [number, number], W: number, H: number): Shot {
  const i = panelAt(a, t), p = a.panel[i], q = a.panel[i - 1], dt = Math.max(0, t - p.mulai), long = Math.max(0.1, p.selesai - p.mulai), u = clamp(dt / long, 0, 1)
  let black = p.gerak.includes('hitam') && !p.layar_hitam ? clamp((t - (p.selesai - 1.1)) / 1, 0, 1) : 0
  if (p.layar_hitam || p.gambar === undefined || !p.kotak) return { panel: i, view: null, open: 1, black: 0 }
  const [iw, ih] = size(p.gambar), v = move(rest(p, iw, ih, W, H), p, u, t, W, H), same = !!q && q.gambar === p.gambar && !!q.kotak
  const T = MASUK[p.masuk] ?? 0, e = T ? clamp(dt / T, 0, 1) : 1
  let open = 1
  if (!same && p.masuk !== 'potong' && p.masuk !== 'banting') black = Math.max(black, i ? 1 - clamp(dt / 0.3, 0, 1) : 1 - clamp(dt / 0.7, 0, 1)) // lembar baru: jangan meluncur melewati panel yang belum terjadi
  if (p.masuk === 'reveal') { open = ease(e); if (same) from(a, i, v, ease(clamp(e * 1.5, 0, 1)), size, W, H) }
  else if (p.masuk === 'geser') { if (same) { from(a, i, v, ease(e), size, W, H); open = clamp((e - 0.45) / 0.4, 0, 1) } }
  else if (p.masuk === 'banting') { v.k *= lerp(1.24, 1, 1 - (1 - e) ** 3); const s = (1 - e) * 0.02; v.x += (Math.sin(dt * 70) * s * W) / v.k; v.y += (Math.sin(dt * 83 + 1) * s * H * 1.6) / v.k }
  else if (p.masuk === 'zoom-cepat') v.k *= lerp(0.72, 1, 1 - (1 - e) ** 3)
  v.k = Math.min(v.k, rest(p, iw, ih, W, H).k * ZOOM)
  return { panel: i, view: v, open, black }
}
/** mulai dari letak akhir panel sebelumnya */
function from(a: Adegan, i: number, v: View, e: number, size: (g: number) => [number, number], W: number, H: number) {
  const q = a.panel[i - 1], [iw, ih] = size(q.gambar!), w = move(rest(q, iw, ih, W, H), q, 1, q.selesai, W, H)
  v.x = lerp(w.x, v.x, e); v.y = lerp(w.y, v.y, e); v.k = Math.exp(lerp(Math.log(w.k), Math.log(v.k), e))
}
/** panel lain di lembar yang sama, dari cutscene mana pun: `now` = yang sudah tayang di adegan ini, sisanya harus tertutup */
export function covers(d: Daftar, id: string, sheet: string, upTo: number) {
  const seen: Panel[] = [], hidden: Panel[] = []
  for (const [k, a] of Object.entries(d.cutscene)) a.panel.forEach((p, i) => { if (p.gambar === undefined || !p.bentuk || a.gambar[p.gambar].berkas !== sheet) return; (k === id && i <= upTo ? seen : hidden).push(p) })
  return { seen, hidden }
}
