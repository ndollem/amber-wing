// Tombol kembali HP (dan geser dari tepi layar). Satu mode mendaftarkan satu fungsi; hasilnya true = masih di dalam game, false = sudah di layar paling depan.
let now: (() => boolean) | null = null
export function onBack(f: () => boolean, signal: AbortSignal) { now = f; signal.addEventListener('abort', () => { if (now === f) now = null }) }
/** satu langkah cadangan di riwayat halaman, supaya tombol kembali tidak langsung menutup game. Browser hanya menerimanya sesudah layar disentuh */
const arm = () => { try { if (!history.state?.amber) history.pushState({ amber: 1 }, '') } catch { /* halaman yang membungkus game melarangnya: tombol di layar tetap ada */ } }
if (typeof window !== 'undefined') { addEventListener('click', arm, true); addEventListener('pointerup', arm, true); addEventListener('popstate', () => { if (now?.()) arm() }) }
/** dipanggil bungkus Android (android/, MainActivity.java), yang menerima tombol kembali langsung dari HP dan tidak memakai riwayat halaman. false = layar paling depan */
if (typeof window !== 'undefined') (window as Window & { amberKembali?: () => boolean }).amberKembali = () => now?.() ?? false
