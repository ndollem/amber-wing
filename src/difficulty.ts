// Tingkat kesulitan untuk SELURUH game: Kadet / Pilot / Ace. Dipilih di menu, diingat di perangkat.
// Semua angka yang berbeda per tingkat ada di tabel ini. Mode lain cukup menambah kolomnya di sini, lalu membaca `level()`.
export type Level = 'kadet' | 'pilot' | 'ace'
export const LEVELS: Level[] = ['kadet', 'pilot', 'ace']

export interface Tuning {
  /** bantuan dinding: kekuatan belok otomatis (1 = stick penuh), batasnya, geser samping (m/detik), jarak aman dari dasar (m) */
  assist: { yaw: number; max: number; slide: number; floor: number }
  /** celah wajib miring: lebar (m, bentang sayap 22, tebal jet 7), tarikan ke tengah 0..1, celah yang dipasang (nomor di SLOTS) */
  slot: { gap: number; pull: number; use: number[] }
  /** batu runtuh: detik tanda sebelum batu lepas, jumlah bongkah, letak (nomor di ROCKS), petunjuk sisi aman di layar */
  rocks: { warn: number; count: number; use: number[]; hint: boolean }
  /** longsor: detik tanda, lebar jalan yang tersisa (m), letak (nomor di SLIDES) */
  slide: { warn: number; free: number; use: number[] }
  /** pengejar: jeda antar tembakan (detik), lama garis bidik sebelum peluru, setengah lebar berkas (m) */
  chase: { wait: number; warn: number; beam: number }
  /** batas waktu: modal awal (detik) dan tambahan tiap gerbang, dikali waktu tempuh pada kecepatan jelajah */
  clock: { start: number; gain: number }
  /** balapan (misi 1.1): waktu per ruas dikali waktu jelajah, denda gerbang terlewat (detik), kelonggaran gerbang (m), pengali laju lawan, detik burner sampai mesin batuk, bantuan di selat 0..1 */
  race: { time: number; /** sisa waktu paling banyak yang boleh dibawa ke ruas berikutnya (detik) */ carry: number; miss: number; slack: number; rival: number; heat: number; strait: number }
  /** lapangan tembak (misi 1.2): bidikan ditarik ke sasaran dalam jarak ini, sasaran roboh oleh ledakan di sebelahnya, dan jarak ledakan yang ikut menyulut gudang (m) */
  /** menuntun Raka (misi 1.5): laju layangnya saat datar (m/detik), jarak yang dianggap hilang (m), laju turun yang terlalu curam (m/detik), jeda antar batu pijar (detik), dan kuatnya angin yang mengubah lajunya (m/detik). hp = kondisi jet pemain, gap = setengah lebar celah tiang basal (m), sway = geseran kolom abu (m), lava = jumlah semburan, bolts = jeda antar petir (detik) */
  lead: { hp: number; gap: number; sway: number; lava: number; bolts: number; wind: number; glide: number; far: number; steep: number; rocks: number }
  /** malam (misi 1.4): bahan bakar tiap ruas dikali waktu jelajah, jarak sampai ke mercusuar (m), bantuan menjauhi karang (m/detik), catatan jumlah kedip di layar */
  night: { fuel: number; reach: number; nudge: number; note: boolean }
  /** duel (misi 1.3): jendela roll misil latihan (detik sisa), tombol Roll menyala saat waktunya, jatah dan isi ulang flare (detik), pengali lama misil, dan kunci ke Raka: detik, sudut (rad), lincahnya Raka */
  duel: { early: number; late: number; cue: boolean; flares: number; reload: number; eta: number; lock: number; cone: number; weave: number }
  /** kota jatuh (misi 2.1): hp = kali menabrak, touch = detik tersentuh damar sampai terbungkus, mote = bagian yang terbungkus tiap kena titik cahaya, motes = jarak antar titik (m), slits = celah yang dipakai (nomor di SLITS), gap = setengah lebar celah akhir (m), early dan late = jendela roll cincin (detik sisa), eta = detik misil sampai, rest = jeda setelah dijawab (detik), cue = tombol Roll menyala setelah pernah gagal */
  city: { hp: number; touch: number; mote: number; motes: number; slits: number[]; gap: number; early: number; late: number; eta: number; rest: number; cue: boolean; /** semburan: jarak saat mulai mendidih (m). Sulur: detik sekali naik turun, dan bagian yang terbungkus kalau tersentuh */ warn: number; vine: number; vineHit: number }
  /** jembatan udara (misi 2.2): hp = kali kena, waves = jumlah musuh tiap gelombang, harm = bagian pesawat angkut yang terbungkus per detik tiap musuh di dekatnya, stray = kena tembakan nyasar, early, late, eta, rest = cincin seperti di kota, cone dan lock = sudut (rad) dan detik mengunci, reload = detik isi ulang satu misil, steam = detik uap kawah menyembur dan reda */
  haul: { hp: number; waves: number[]; harm: number; stray: number; early: number; late: number; eta: number; rest: number; cone: number; lock: number; reload: number; steam: { on: number; off: number }; cue: boolean }
  /** labirin batu (misi 2.3): radar = batas tinggi (m), beam = pengali laju terlihat di lampu sorot, calm = laju pulihnya, sweep = pengali laju lampu sorot, rope dan ropeT = detik terlihat karena menyentuh sulur dan detik sekali naik turun, pull = bantuan lurus di celah (m/detik), wag = belokan yang dihitung sebagai ayunan salam */
  /** cruise = laju biasa, wing = pengali lebar sayap untuk tabrakan, guard = dorongan halus menjauhi tebing (m/detik), ease = 0..1 melambat sendiri sebelum bagian sempit, guide = laju hidung lurus ke jalur saat stik dilepas, lampu = pengali lebar lampu sorot, gap = kerusakan karena tidak miring di celah */
  sneak: { cruise: number; wing: number; guard: number; ease: number; guide: number; lampu: number; gap: number; hp: number; /** detik terbang bersih sampai kondisi jet pulih satu */ heal: number; radar: number; beam: number; calm: number; sweep: number; rope: number; ropeT: number; pull: number; wag: number; early: number; late: number; eta: number; rest: number; cue: boolean }
  /** akademi (misi 2.4): a dan b = kedatangan tiap babak [detik, pembungkus, pengejar, pengejar Raka]; tough = misil untuk menjatuhkan pembungkus, crawl = lajunya, harm = kapal terbungkus per detik, cover = detik sampai Raka kena, help dan call = jeda bantuan dan ajakannya */
  hold: { hp: number; a: [number, number, number, number][]; b: [number, number, number, number][]; tough: number; crawl: number; harm: number; cover: number; help: number; call: number; early: number; late: number; eta: number; rest: number; cone: number; lock: number; reload: number; wag: number; cue: boolean }
  range: { magnet: number; splash: number; chain: number; /** setengah lebar gumpalan kabut (m), dan apakah titik bidik di depan sasaran bergerak ditunjukkan */ fog: number; lead: boolean }
}

export const TUNING: Record<Level, Tuning> = {
  kadet: {
    assist: { yaw: 0.8, max: 0.32, slide: 9, floor: 24 },
    slot: { gap: 17, pull: 1, use: [0, 1] },
    rocks: { warn: 2.1, count: 6, use: [0, 3, 6], hint: true },
    slide: { warn: 2.1, free: 62, use: [0, 3] },
    chase: { wait: 6, warn: 1.7, beam: 9 },
    clock: { start: 14, gain: 1.25 },
    race: { time: 1.45, carry: 9, miss: 2, slack: 24, rival: 0.95, heat: 5.5, strait: 1 },
    lead: { hp: 5, gap: 52, sway: 26, lava: 4, bolts: 2.9, wind: 6, glide: 110, far: 260, steep: 34, rocks: 4.4 },
    night: { fuel: 2.3, reach: 300, nudge: 18, note: true },
    duel: { early: 1.25, late: 0.1, cue: true, flares: 3, reload: 14, eta: 1.15, lock: 1.5, cone: 0.2, weave: 0.8 },
    city: { hp: 3, touch: 1.7, mote: 0.34, motes: 64, slits: [0, 1, 2, 4], gap: 27, early: 0.95, late: 0.14, eta: 2.9, rest: 4.4, cue: true, warn: 460, vine: 6.2, vineHit: 0.5 },
    haul: { hp: 4, waves: [3, 4, 6, 7], harm: 0.017, stray: 0.2, early: 0.95, late: 0.14, eta: 2.9, rest: 5.2, cone: 0.29, lock: 0.6, reload: 5, steam: { on: 7, off: 6 }, cue: true },
    sneak: { cruise: 106, wing: 0.65, guard: 34, ease: 0.6, guide: 0.9, lampu: 0.8, gap: 1, hp: 4, heal: 8, radar: 82, beam: 1, calm: 0.9, sweep: 0.55, rope: 0.6, ropeT: 9, pull: 22, wag: 0.55, early: 0.95, late: 0.14, eta: 2.8, rest: 3.2, cue: true },
    hold: { hp: 4, a: [[3, 1, 2, 0], [22, 2, 2, 0], [46, 2, 2, 0], [68, 2, 2, 0]], b: [[4, 0, 0, 2], [16, 2, 2, 0], [40, 2, 2, 0], [56, 0, 0, 2], [70, 3, 2, 0], [112, 1, 2, 0], [128, 1, 1, 0]], tough: 2, crawl: 76, harm: 0.023, cover: 13, help: 20, call: 20, early: 0.95, late: 0.14, eta: 2.8, rest: 3.8, cone: 0.29, lock: 0.55, reload: 4, wag: 0.5, cue: true },
    range: { magnet: 26, splash: 32, chain: 62, fog: 85, lead: true },
  },
  pilot: {
    assist: { yaw: 0.45, max: 0.2, slide: 5, floor: 16 },
    slot: { gap: 15, pull: 0.5, use: [0, 1, 3] },
    rocks: { warn: 1.5, count: 9, use: [0, 1, 3, 6, 7], hint: true },
    slide: { warn: 1.5, free: 54, use: [0, 1, 3] },
    chase: { wait: 4, warn: 1.3, beam: 10 },
    clock: { start: 10, gain: 1.08 },
    race: { time: 1.24, carry: 6, miss: 4, slack: 12, rival: 1.02, heat: 4.5, strait: 0.55 },
    lead: { hp: 4, gap: 42, sway: 42, lava: 5, bolts: 2.1, wind: 10, glide: 108, far: 220, steep: 28, rocks: 3.2 },
    night: { fuel: 1.7, reach: 240, nudge: 9, note: true },
    duel: { early: 1.05, late: 0.12, cue: true, flares: 2, reload: 16, eta: 1, lock: 2, cone: 0.15, weave: 1.05 },
    city: { hp: 3, touch: 1.2, mote: 0.4, motes: 52, slits: [0, 1, 2, 3, 4], gap: 22, early: 0.82, late: 0.18, eta: 2.5, rest: 3.4, cue: true, warn: 415, vine: 5.2, vineHit: 0.6 },
    haul: { hp: 3, waves: [3, 5, 7, 8], harm: 0.023, stray: 0.27, early: 0.82, late: 0.18, eta: 2.5, rest: 4, cone: 0.25, lock: 0.7, reload: 6.5, steam: { on: 5.5, off: 7.5 }, cue: true },
    sneak: { cruise: 122, wing: 1, guard: 0, ease: 0, guide: 0, lampu: 1, gap: 2, hp: 3, heal: 10, radar: 54, beam: 2.1, calm: 0.32, sweep: 1, rope: 1.5, ropeT: 5.8, pull: 6, wag: 0.6, early: 0.82, late: 0.18, eta: 2.5, rest: 3.3, cue: true },
    hold: { hp: 4, a: [[3, 2, 2, 0], [24, 2, 2, 0], [48, 3, 2, 0], [70, 2, 2, 0]], b: [[4, 0, 0, 2], [18, 2, 2, 0], [42, 3, 2, 0], [58, 0, 0, 2], [74, 3, 2, 0], [114, 1, 2, 0], [130, 1, 2, 0]], tough: 2, crawl: 82, harm: 0.024, cover: 13, help: 18, call: 22, early: 0.82, late: 0.18, eta: 2.5, rest: 3.8, cone: 0.26, lock: 0.6, reload: 3.6, wag: 0.55, cue: true },
    range: { magnet: 15, splash: 25, chain: 62, fog: 105, lead: true },
  },
  ace: {
    assist: { yaw: 0, max: 0, slide: 0, floor: 0 },
    slot: { gap: 13.5, pull: 0.3, use: [0, 1, 2, 3] },
    rocks: { warn: 1.05, count: 12, use: [0, 1, 2, 3, 4, 5, 6, 7], hint: false },
    slide: { warn: 1.05, free: 48, use: [0, 1, 2, 3] },
    chase: { wait: 2.4, warn: 1, beam: 11 },
    clock: { start: 7, gain: 0.92 },
    race: { time: 1.1, carry: 4, miss: 5, slack: 8, rival: 1.055, heat: 4, strait: 0.2 },
    lead: { hp: 3, gap: 34, sway: 58, lava: 6, bolts: 1.5, wind: 14, glide: 106, far: 190, steep: 23, rocks: 2.3 },
    night: { fuel: 1.35, reach: 190, nudge: 0, note: false },
    duel: { early: 0.9, late: 0.15, cue: false, flares: 2, reload: 18, eta: 0.85, lock: 2.6, cone: 0.12, weave: 1.3 },
    city: { hp: 3, touch: 0.9, mote: 0.4, motes: 46, slits: [0, 1, 2, 3, 4], gap: 18, early: 0.68, late: 0.2, eta: 2.1, rest: 3.2, cue: false, warn: 380, vine: 4.5, vineHit: 0.7 },
    haul: { hp: 3, waves: [4, 5, 7, 8], harm: 0.026, stray: 0.3, early: 0.68, late: 0.2, eta: 2.1, rest: 3.2, cone: 0.21, lock: 0.75, reload: 8, steam: { on: 4.5, off: 8.5 }, cue: false },
    sneak: { cruise: 122, wing: 1, guard: 0, ease: 0, guide: 0, lampu: 1, gap: 2, hp: 3, heal: 14, radar: 47, beam: 2.6, calm: 0.22, sweep: 1.2, rope: 2, ropeT: 4.8, pull: 0, wag: 0.65, early: 0.68, late: 0.2, eta: 2.1, rest: 2.6, cue: false },
    hold: { hp: 4, a: [[3, 2, 2, 0], [24, 3, 2, 0], [48, 3, 2, 0], [70, 3, 2, 0]], b: [[4, 0, 0, 2], [18, 3, 2, 0], [42, 3, 2, 0], [58, 0, 0, 3], [74, 3, 2, 0], [114, 2, 2, 0], [130, 1, 2, 0]], tough: 2, crawl: 86, harm: 0.024, cover: 12, help: 18, call: 24, early: 0.68, late: 0.2, eta: 2.1, rest: 3.4, cone: 0.23, lock: 0.65, reload: 3.6, wag: 0.6, cue: false },
    range: { magnet: 0, splash: 18, chain: 0, fog: 120, lead: false },
  },
}

const KEY = 'amber-wing.tingkat'
let current: Level = 'kadet'
try { const v = localStorage.getItem(KEY) as Level; if (LEVELS.includes(v)) current = v } catch { /* pakai bawaan */ }
export const level = () => current
export function setLevel(v: Level) { current = v; try { localStorage.setItem(KEY, v) } catch { /* tidak apa-apa */ } }
