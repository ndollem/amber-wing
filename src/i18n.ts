// Semua teks yang tampil di layar, dua bahasa. Aturannya di docs/LOKALISASI.md.
// Di HTML: data-t="kode" (isi) atau data-t-label="kode" (aria-label). Di kode: t('kode', { angka: 3 }).
const TEXT = {
  // bersama
  'load.islands': ['Menyusun kepulauan…', 'Raising the islands…'],
  'load.canyon': ['Mengukir ngarai…', 'Carving the canyon…'],
  'load.webgl': ['Perangkat ini tidak mendukung WebGL 2.', 'This device does not support WebGL 2.'],
  'title.touch': ['Sentuh dan geser untuk terbang', 'Touch and drag to fly'],
  'title.canyon': ['Tantangan ngarai', 'Canyon challenges'],
  'btn.roll': ['Roll', 'Roll'], 'btn.burner': ['tahan: burner', 'hold: burner'],
  'btn.missile': ['Misil', 'Missile'], 'btn.flare': ['Flare', 'Flare'], 'btn.view': ['Kamera', 'Camera'], 'btn.sound': ['Suara', 'Sound'],
  'btn.brake': ['Rem', 'Brake'], 'btn.bank': ['Miring', 'Bank'], 'btn.hold': ['tahan', 'hold'], 'btn.menu': ['Menu', 'Menu'],
  'hud.hp': ['Kondisi jet', 'Jet condition'], 'hud.downs': ['Musuh jatuh {n}', 'Downed {n}'], 'hud.lite': ['ringan {n}', 'light {n}'],
  'panel.title': ['Pengaturan suara dan bahasa', 'Sound and language settings'],
  'panel.music': ['Musik: {v}', 'Music: {v}'], 'panel.sfx': ['Efek: {v}', 'Effects: {v}'], 'panel.on': ['nyala', 'on'], 'panel.off': ['mati', 'off'],
  'panel.musicVol': ['Volume musik', 'Music volume'], 'panel.sfxVol': ['Volume efek', 'Effects volume'],
  'panel.prev': ['Lagu sebelumnya', 'Previous track'], 'panel.next': ['Lagu berikutnya', 'Next track'],
  'panel.lang': ['Bahasa: Indonesia', 'Language: English'], 'panel.close': ['Lanjut terbang', 'Back to flying'],
  // mode bebas
  'say.missile': ['Misil!', 'Missile!'], 'say.crash': ['Jatuh!', 'Crashed!'], 'say.dodged': ['Lolos!', 'Dodged!'], 'say.early': ['Terlalu cepat!', 'Too early!'],
  'say.late': ['Terlambat!', 'Too late!'], 'say.decoyed': ['Misil terkecoh', 'Missile decoyed'], 'say.roll': ['ROLL!', 'ROLL!'],
  'say.terrain': ['Misil menabrak medan', 'Missile hit the terrain'], 'say.again': ['Terbang lagi', 'Flying again'],
  // tingkat kesulitan (seluruh game)
  'level': ['Tingkat kesulitan', 'Difficulty'],
  'level.kadet': ['Kadet', 'Cadet'], 'level.pilot': ['Pilot', 'Pilot'], 'level.ace': ['Ace', 'Ace'],
  'level.kadet.d': ['Dibantu menjauhi dinding. Tanda bahaya panjang.', 'Steers you off the walls. Long warnings.'],
  'level.pilot.d': ['Sedikit bantuan. Bahaya lebih rapat.', 'Light assist. Hazards come closer together.'],
  'level.ace.d': ['Tanpa bantuan dinding. Celah sempit, tanda pendek.', 'No wall assist. Tight gaps, short warnings.'],
  // menu tantangan
  'menu.title': ['Tantangan ngarai', 'Canyon challenges'], 'menu.exit': ['Keluar', 'Exit'], 'menu.best': ['Rekor {t}', 'Best {t}'], 'menu.none': ['Belum ada rekor', 'No record yet'],
  'ch.latihan': ['Latihan', 'Practice'], 'ch.latihan.d': ['Tanpa bahaya. Kenali jalur dan celahnya.', 'No hazards. Learn the route and the gaps.'],
  'ch.longsor': ['Longsor', 'Landslide'], 'ch.longsor.d': ['Lihat debu di tebing, lalu pindah ke sisi lain.', 'Watch for dust on the cliff, then switch sides.'],
  'ch.dikejar': ['Dikejar', 'Pursuit'], 'ch.dikejar.d': ['Keluar dari garis merah, atau Roll saat ditembak.', 'Leave the red line, or roll as the guns open up.'],
  'ch.waktu': ['Lawan Waktu', 'Time Attack'], 'ch.waktu.d': ['Tiap gerbang menambah waktu.', 'Every gate adds time.'],
  // hud ngarai
  'hud.count': ['Gerbang {a}/{b}\nSenggolan {c}  Jatuh {d}', 'Gate {a}/{b}\nScrapes {c}  Crashes {d}'],
  'hud.rear': ['BELAKANG', 'REAR'],
  'say.low': ['Terlalu rendah!', 'Too low!'], 'say.wrong': ['Berbalik arah!', 'Wrong way!'],
  'say.slot': ['Celah! Tahan Miring', 'Gap! Hold Bank'], 'say.wing': ['Sayap tersangkut!', 'Wing caught!'],
  'say.left': ['Tajam ke kiri: Rem', 'Sharp left: Brake'], 'say.right': ['Tajam ke kanan: Rem', 'Sharp right: Brake'],
  'say.rocks.l': ['<< Batu! Ke kiri', '<< Rocks! Go left'], 'say.rocks.r': ['Batu! Ke kanan >>', 'Rocks! Go right >>'],
  'say.slide.l': ['<< Longsor! Ke kiri', '<< Landslide! Go left'], 'say.slide.r': ['Longsor! Ke kanan >>', 'Landslide! Go right >>'],
  'say.rock': ['Kena batu!', 'Hit by a rock!'], 'say.shot': ['Tertembak!', 'Hit!'], 'say.chase': ['Ada yang mengejar!', 'Someone is on your tail!'],
  'say.plus': ['+{t} detik', '+{t} sec'],
  'end.done': ['Selesai {t}', 'Finished {t}'], 'end.record': ['Rekor baru! {t}', 'New record! {t}'], 'end.time': ['Waktu habis', 'Time is up'],
  'end.stats': ['Senggolan {c}, jatuh {d}', 'Scrapes {c}, crashes {d}'], 'end.gates': ['Sampai gerbang {a} dari {b}', 'Reached gate {a} of {b}'],
  'end.again': ['Ulangi', 'Retry'], 'end.menu': ['Pilih tantangan', 'Challenges'],
} satisfies Record<string, [id: string, en: string]>
export type Key = keyof typeof TEXT
export type Lang = 'id' | 'en'

const KEY = 'amber-wing.bahasa'
let lang: Lang = typeof navigator !== 'undefined' && /^(id|in)\b/i.test(navigator.language) ? 'id' : 'en'
try { const v = localStorage.getItem(KEY); if (v === 'id' || v === 'en') lang = v } catch { /* ikut setelan HP */ }
if (typeof location !== 'undefined') { const v = new URLSearchParams(location.search).get('bahasa'); if (v === 'id' || v === 'en') lang = v }

export const t = (key: Key, vars: Record<string, string | number> = {}) => TEXT[key][lang === 'id' ? 0 : 1].replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''))
export const currentLang = () => lang

const listeners = new Set<() => void>()
/** dipanggil setiap bahasa diganti (dan sekali sekarang) */
export function onLang(f: () => void, signal?: AbortSignal) { listeners.add(f); f(); signal?.addEventListener('abort', () => listeners.delete(f)) }
export function setLang(v: Lang) { lang = v; try { localStorage.setItem(KEY, v) } catch { /* tidak apa-apa */ } translate(); for (const f of [...listeners]) f() }
/** isi semua elemen bertanda data-t */
export function translate() {
  document.documentElement.lang = lang
  for (const n of document.querySelectorAll<HTMLElement>('[data-t]')) n.textContent = t(n.dataset.t as Key)
  for (const n of document.querySelectorAll<HTMLElement>('[data-t-label]')) n.setAttribute('aria-label', t(n.dataset.tLabel as Key))
}
