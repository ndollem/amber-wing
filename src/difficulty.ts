import type { Pola } from './story/m32/fjord'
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
  /** akademi (misi 2.4): a = serangan ke kapal [pembungkus, pengejar Bayu], b = giliran saling menutupi ['r' = pengejar Raka atau 'p' = pengejar Bayu, jumlah]; tough = misil untuk menjatuhkan pembungkus, crawl = lajunya, harm = kapal terbungkus per detik tiap pembungkus, mend = pulihnya per detik kalau tidak ada yang membungkus, cover = detik dikejar sampai Raka tertangkap, help = jeda bantuan Raka */
  hold: { hp: number; a: [number, number][]; b: ['r' | 'p', number][]; tough: number; crawl: number; harm: number; mend: number; cover: number; help: number; early: number; late: number; eta: number; rest: number; cone: number; lock: number; reload: number; wag: number; cue: boolean }
  /** celah salju (misi 3.1): hp = senggolan sampai obatnya rusak, wait = detik menunggu sebelum ada bunyi di radio, free = lebar jalan yang tersisa di samping longsor (m) */
  pass: { hp: number; wait: number; free: number; /** hidung lurus ke jalur saat jari dilepas, dan dorongan halus menjauhi dinding (m/detik), seperti di 2.3 */ guide: number; guard: number; /** 0..1 es jatuh mengincar letak jet, dan tebalnya debu salju */ aim: number; dust: number }
  /** membawa bangkai (misi 3.2): hp = benturan sampai kabelnya putus, heal = detik sampai pulih satu, pull = kuatnya belokan mengayun beban, damp = redaman ayunan, pola = urutan tembakan, early, late, eta, rest = cincin seperti di 2.3 */
  tow: { hp: number; heal: number; pull: number; damp: number; pola: Pola[]; /** kuatnya angin pada bangkai (m/detik²) */ gust: number; early: number; late: number; eta: number; rest: number; cue: boolean }
  /** topan (misi 3.3 dan tempat ujinya): gust = dorongan angin (m/detik), guide = laju hidung lurus kembali, gate = setengah lebar gerbang (m), shots = tembakan, sisanya cincin seperti di 2.3 */
  /** misi 3.5: gelombang = [detik, tempat, kapal kecil, kapal besar], harm = kerusakan tiap detik per kapal, sigap = pengali jeda tembak kawan, umpan = jarak kapal kecil tergoda (m), ikut = paling banyak yang tergoda sekaligus, tahan = bom untuk satu kapal besar, ledak = jari-jari bom, isi = detik per bom, pusing = lama oleng sesudah kena */
  delta: { gelombang: [number, 'hulu' | 'hilir', number, number][]; harm: number; sigap: number; umpan: number; ikut: number; tahan: number; ledak: number; isi: number; pusing: number; beruntun: number; rest: number }
  /** misi 4.6: laju = jam cerita berjalan berapa kali lebih cepat, lingkar = jarak dari tengah lapangan yang masih sah saat menyentuh tanah (m), angin = dorongan angin di perjalanan kedua (m/detik), tembak = detik antar tembakan penjaga (tiap kali kena, 30 detik jam cerita hilang; Roll menghindarinya), jitu = seberapa tepat mereka membidik ke depan, tuntun = bantuan arah, keluar = detik untuk keluar dari lembah */
  ungsi: { laju: number; lingkar: number; angin: number; tembak: number; jitu: number; tuntun: number; keluar: number; /** paling cepat bergeser saat menyentuh tanah (m/detik) */ pelan: number; /** sejauh apa harus keluar (m di jalur) */ luar: number }
  /** misi 4.5: hp = kena berapa kali tiap babak, waktu = detik dari misil lepas sampai tiba, antar = detik antar misil, debu dan celah = berapa kali supaya Cole dan Mateo menyerah, rendah = setinggi apa masih mengangkat debu (m), kuras = bahan bakar Zainab yang hilang tiap misilnya meleset, sisa = paling banyak yang boleh tersisa di pantai, panas = detik burner Pipit tua, tuntun dan guard = bantuan jalur dan dinding, goyang = miringnya salam sayap */
  lari: { hp: number; waktu: number; antar: number; debu: number; celah: number; rendah: number; kuras: number; sisa: number; panas: number; tuntun: number; guard: number; goyang: number }
  /** misi 4.4: hp = tembakan yang ditahan pesawat Leyla, jumlah = tembakan di babak B, tiba = detik sampai titik cahayanya datang, jeda = detik antar tembakan, lebar = jarak ke tempat menghalangi yang masih dihitung (m), longgar = tambahan jari-jari balon (minus = lebih mudah), tuntun = bantuan mengikuti jalan Leyla */
  balon: { hp: number; jumlah: number; tiba: number; jeda: number; lebar: number; longgar: number; tuntun: number }
  /** misi 4.3: lambat = cincin Cermin berapa kali lebih lambat, petunjuk = detik di babak meniru sebelum tiap petunjuk muncul, goyang = seberapa dalam jempol harus miring untuk membalas salam */
  duel2: { lambat: number; petunjuk: number[]; goyang: number }
  /** misi 4.2: pos = misil untuk satu pos, balut = detik sampai kawan yang dikejar terbungkus, serang = tiap serangan: [kawan ke-, jumlah pengejarnya][], lalu yang mengejar pemain; cermin: cincinnya berapa kali lebih lambat dari biasa, dan detik antar cincin */
  tepui: { pos: number; balut: number; serang: [[number, number][], number][]; cermin: { lambat: number; jeda: number } }
  /** misi 4.1: lama = detik burner sampai liar, zona = letak jempol yang membujuk, bujuk = detik sampai tenang, sabar = detik sebelum mulai goyah, biar dan lawan = goyah tiap detik kalau dibiarkan atau dilawan, reda = pulihnya, tarik = kuatnya (rad/detik), jeda = detik antar tarikan saat jinak dan liar, kena = goyah sekali bentur, perlu = bagian gerbang yang harus terbaca, sisa = seberapa besar bagian burner yang dituntut lampunya, longgar = meter di luar lubang yang masih dihitung */
  liar: { lama: number; zona: [number, number]; bujuk: number; sabar: number; biar: number; lawan: number; reda: number; tarik: number; jeda: [number, number]; kena: number; perlu: number; sisa: number; longgar: number; /** tarikan hanya mulai kalau gerbang berikutnya masih sejauh ini (m) */ ruang: number; /** Kendali yang hilang kalau burner dilepas saat ditarik */ lepas: number }
  /** misi 3.6: hp = benturan sampai jatuh, celah = lebar celah wajib miring (m), bantu = jet miring sendiri kalau lupa, lihat = detik di dalam sorotan sampai ketahuan, sinar = jari-jari sorotan, sapu = lajunya, batas = ketinggian yang terlihat, bebas = lebar jalan di samping longsor, batu = letak batu yang jatuh, incar = seberapa jauh mengikuti jet, naik dan geser = laju di babak C, kerucut dan kunci = bidikan, tahan = misil per penopang, jeda = detik antar cahaya */
  lumbung: { hp: number; celah: number; bantu: boolean; lihat: number; sinar: number; sapu: number; batas: number; bebas: number; batu: number[]; incar: number; naik: number; geser: number; kerucut: number; kunci: number; tahan: number; jeda: number; /** penopang kedua: pelindungnya terbuka dan tertutup sekian detik. Penopang terakhir: laju lampunya (rad/detik), dan detik antar puing */ buka: number; tutup: number; lari: number; puing: number }
  /** misi 3.4: hp = kena sampai jatuh, angin = geseran bom (m/detik), tahu = bagian angin yang sudah dihitung bidikan, ledak = jari-jari bom (m), lama = detik di atas satu ladang, isi = detik per bom, bantu = bantuan kemudi, debu = tebal pasir, kapal = pengejar per serangan, mateo = detik sampai Mateo menjatuhkan satu, beruntun = peluang tembakan ganda */
  ladang: { hp: number; angin: number; tahu: number; ledak: number; lama: number; isi: number; bantu: number; debu: number; kapal: number[]; mateo: number; beruntun: number; rest: number }
  /** misi 3.3, di atas nilai haul dan topan: hp = kena sampai terbungkus, serangan di pelabuhan dan di kereta sebagai [pembungkus, pengejar], harm = bagian yang terbungkus tiap detik per kapal, petir = jeda sambaran (detik), meleset = penyebarannya (rad), hana = detik antar bantuan Hana */
  badai: { hp: number; wavesH: [number, number][]; wavesT: [number, number][]; harm: number; petir: number; meleset: number; hana: number; /** detik sampai satu misil kembali */ reload: number; rest: number }
  topan: { gust: number; guide: number; gate: number; shots: number; early: number; late: number; eta: number; cue: boolean }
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
    hold: { hp: 5, a: [[1, 0], [1, 1], [2, 0], [2, 1]], b: [['r', 1], ['p', 2], ['r', 2], ['p', 2], ['r', 2]], tough: 2, crawl: 58, harm: 0.014, mend: 0.04, cover: 38, help: 30, early: 0.95, late: 0.14, eta: 2.9, rest: 5, cone: 0.32, lock: 0.5, reload: 3, wag: 0.5, cue: true },
    pass: { hp: 6, wait: 34, free: 72, guide: 0.8, guard: 24, aim: 0.35, dust: 0.45 },
    tow: { hp: 6, heal: 9, pull: 0.3, damp: 0.42, pola: ['depan', 'samping', 'dua'], gust: 8, early: 0.95, late: 0.24, eta: 2.9, rest: 4, cue: true },
    delta: { gelombang: [[9, 'hulu', 2, 0], [22, 'hilir', 6, 0], [42, 'hilir', 2, 1], [56, 'hulu', 6, 0], [77, 'hulu', 4, 0], [98, 'hilir', 6, 0], [110, 'hulu', 1, 1], [129, 'hulu', 5, 0], [143, 'hilir', 5, 1], [168, 'hilir', 4, 0]], harm: 0.0068, sigap: 0.85, umpan: 360, ikut: 2, tahan: 1, ledak: 78, isi: 2.2, pusing: 2.4, beruntun: 0.1, rest: 5.2 },
    ungsi: { laju: 8.2, lingkar: 17, angin: 22, tembak: 2.8, jitu: 0.55, tuntun: 0.6, keluar: 36, pelan: 16, luar: 6150 },
    lari: { hp: 4, waktu: 3.1, antar: 5.2, debu: 3, celah: 2, rendah: 36, kuras: 0.2, sisa: 0.3, panas: 5, tuntun: 0.7, guard: 46, goyang: 0.26 },
    balon: { hp: 5, jumlah: 7, tiba: 5.6, jeda: 1.6, lebar: 27, longgar: -4, tuntun: 0.5 },
    duel2: { lambat: 2.2, petunjuk: [5, 13, 32], goyang: 0.3 },
    tepui: { pos: 1, balut: 42, serang: [[[[2, 2]], 0], [[[3, 1], [1, 2]], 0], [[[0, 2], [2, 1]], 1]], cermin: { lambat: 2, jeda: 6.5 } },
    liar: { lama: 13, zona: [0.12, 0.85], bujuk: 0.75, sabar: 1.5, biar: 0.24, lawan: 0.5, reda: 0.16, tarik: 0.23, jeda: [4.6, 3], kena: 0.24, perlu: 0.6, sisa: 0.5, longgar: 10, ruang: 420, lepas: 0.2 },
    lumbung: { hp: 5, celah: 17, bantu: true, lihat: 2.6, sinar: 34, sapu: 0.8, batas: 150, bebas: 66, batu: [0], incar: 0.9, naik: 78, geser: 135, kerucut: 0.16, kunci: 0.42, tahan: 2, jeda: 1.6, buka: 2.8, tutup: 1.5, lari: 0.72, puing: 1.6 },
    ladang: { hp: 6, angin: 12, tahu: 1, ledak: 72, lama: 46, isi: 1.5, bantu: 0.9, debu: 0.4, kapal: [1, 2, 2], mateo: 13, beruntun: 0.15, rest: 5 },
    badai: { hp: 5, wavesH: [[1, 0], [1, 1], [2, 0], [2, 1], [2, 1]], wavesT: [[1, 0], [1, 1], [2, 0], [1, 1], [2, 1]], harm: 0.013, petir: 4, meleset: 0.24, hana: 11, reload: 3.2, rest: 5.2 },
    topan: { gust: 34, guide: 0.5, gate: 46, shots: 2, early: 0.95, late: 0.14, eta: 2.9, cue: true },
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
    hold: { hp: 4, a: [[1, 1], [2, 1], [2, 1], [3, 1]], b: [['r', 2], ['p', 2], ['r', 2], ['p', 3], ['r', 3]], tough: 2, crawl: 70, harm: 0.018, mend: 0.03, cover: 28, help: 24, early: 0.82, late: 0.18, eta: 2.5, rest: 4, cone: 0.27, lock: 0.6, reload: 3.6, wag: 0.55, cue: true },
    pass: { hp: 5, wait: 34, free: 68, guide: 0.4, guard: 12, aim: 0.7, dust: 0.65 },
    tow: { hp: 4, heal: 12, pull: 0.38, damp: 0.3, pola: ['depan', 'samping', 'dua', 'samping'], gust: 12, early: 0.82, late: 0.26, eta: 2.5, rest: 3.2, cue: true },
    delta: { gelombang: [[8, 'hulu', 3, 0], [18, 'hilir', 6, 0], [38, 'hilir', 2, 1], [50, 'hulu', 6, 0], [77, 'hulu', 5, 0], [94, 'hilir', 6, 0], [110, 'hulu', 2, 1], [129, 'hulu', 6, 0], [142, 'hilir', 6, 1], [167, 'hilir', 4, 1]], harm: 0.0068, sigap: 0.9, umpan: 330, ikut: 2, tahan: 2, ledak: 68, isi: 1.9, pusing: 3, beruntun: 0.3, rest: 4.2 },
    ungsi: { laju: 10.6, lingkar: 11, angin: 32, tembak: 2.5, jitu: 0.8, tuntun: 0.3, keluar: 35, pelan: 12, luar: 6750 },
    lari: { hp: 3, waktu: 2.5, antar: 4.2, debu: 4, celah: 3, rendah: 30, kuras: 0.15, sisa: 0.25, panas: 4, tuntun: 0.35, guard: 26, goyang: 0.32 },
    balon: { hp: 4, jumlah: 9, tiba: 4.5, jeda: 1.1, lebar: 22, longgar: -1, tuntun: 0.2 },
    duel2: { lambat: 1.8, petunjuk: [8, 26, 48], goyang: 0.36 },
    tepui: { pos: 2, balut: 29, serang: [[[[2, 2]], 1], [[[3, 1], [1, 2]], 1], [[[0, 2], [2, 2]], 1]], cermin: { lambat: 1.7, jeda: 5.2 } },
    liar: { lama: 9, zona: [0.15, 0.72], bujuk: 0.85, sabar: 1.1, biar: 0.36, lawan: 0.7, reda: 0.12, tarik: 0.27, jeda: [3.8, 2.2], kena: 0.32, perlu: 0.66, sisa: 0.62, longgar: 6, ruang: 390, lepas: 0.44 },
    lumbung: { hp: 4, celah: 15, bantu: false, lihat: 1.7, sinar: 38, sapu: 1, batas: 135, bebas: 62, batu: [-20, 22], incar: 0.8, naik: 84, geser: 135, kerucut: 0.12, kunci: 0.6, tahan: 2, jeda: 1.2, buka: 2.2, tutup: 1.8, lari: 0.8, puing: 1.3 },
    ladang: { hp: 5, angin: 20, tahu: 0.55, ledak: 56, lama: 44, isi: 1.8, bantu: 0.5, debu: 0.6, kapal: [2, 2, 3], mateo: 15, beruntun: 0.35, rest: 4.2 },
    badai: { hp: 5, wavesH: [[1, 1], [2, 1], [2, 1], [3, 1], [3, 1]], wavesT: [[1, 1], [2, 0], [2, 1], [2, 1], [2, 1]], harm: 0.0125, petir: 2.7, meleset: 0.18, hana: 12, reload: 3.4, rest: 4.6 },
    topan: { gust: 48, guide: 0.15, gate: 38, shots: 3, early: 0.82, late: 0.18, eta: 2.5, cue: true },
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
    hold: { hp: 4, a: [[2, 1], [2, 1], [3, 1], [3, 2]], b: [['r', 2], ['p', 3], ['r', 3], ['p', 3], ['r', 3]], tough: 2, crawl: 80, harm: 0.022, mend: 0.02, cover: 20, help: 28, early: 0.68, late: 0.2, eta: 2.1, rest: 3.3, cone: 0.23, lock: 0.7, reload: 4, wag: 0.6, cue: false },
    pass: { hp: 4, wait: 34, free: 68, guide: 0.2, guard: 9, aim: 0.9, dust: 0.75 },
    tow: { hp: 3, heal: 16, pull: 0.45, damp: 0.22, pola: ['depan', 'dua', 'samping', 'tiga', 'samping'], gust: 15, early: 0.72, late: 0.28, eta: 2.1, rest: 2.6, cue: false },
    delta: { gelombang: [[7, 'hulu', 4, 0], [17, 'hilir', 7, 0], [36, 'hilir', 2, 1], [47, 'hulu', 8, 0], [77, 'hulu', 6, 0], [92, 'hilir', 7, 0], [108, 'hulu', 3, 1], [129, 'hulu', 7, 0], [141, 'hilir', 7, 1], [160, 'hilir', 6, 1]], harm: 0.0072, sigap: 0.92, umpan: 300, ikut: 1, tahan: 2, ledak: 58, isi: 1.9, pusing: 3.6, beruntun: 0.45, rest: 3.6 },
    ungsi: { laju: 12, lingkar: 9, angin: 40, tembak: 2.25, jitu: 0.95, tuntun: 0.1, keluar: 34, pelan: 10, luar: 6750 },
    lari: { hp: 2, waktu: 2.1, antar: 3.4, debu: 5, celah: 3, rendah: 26, kuras: 0.13, sisa: 0.2, panas: 3.5, tuntun: 0.15, guard: 14, goyang: 0.36 },
    balon: { hp: 3, jumlah: 10, tiba: 3.7, jeda: 0.8, lebar: 19, longgar: 1, tuntun: 0 },
    duel2: { lambat: 1.5, petunjuk: [12, 45], goyang: 0.4 },
    tepui: { pos: 2, balut: 27, serang: [[[[2, 2], [1, 1]], 1], [[[3, 2], [1, 2]], 1], [[[0, 3], [2, 2]], 2]], cermin: { lambat: 1.45, jeda: 4.4 } },
    liar: { lama: 7, zona: [0.2, 0.6], bujuk: 0.9, sabar: 0.8, biar: 0.48, lawan: 0.9, reda: 0.09, tarik: 0.28, jeda: [3.2, 1.9], kena: 0.4, perlu: 0.66, sisa: 0.7, longgar: 6, ruang: 390, lepas: 0.52 },
    lumbung: { hp: 3, celah: 13.5, bantu: false, lihat: 1.1, sinar: 42, sapu: 1.2, batas: 120, bebas: 58, batu: [-34, 0, 24], incar: 1, naik: 88, geser: 140, kerucut: 0.095, kunci: 0.55, tahan: 3, jeda: 1, buka: 1.9, tutup: 1.9, lari: 0.95, puing: 0.95 },
    ladang: { hp: 4, angin: 28, tahu: 0, ledak: 46, lama: 42, isi: 2.1, bantu: 0.25, debu: 0.75, kapal: [2, 3, 3], mateo: 17, beruntun: 0.5, rest: 3.8 },
    badai: { hp: 5, wavesH: [[2, 1], [2, 1], [2, 1], [3, 1], [3, 1]], wavesT: [[2, 1], [2, 1], [2, 1], [3, 1], [3, 1]], harm: 0.0115, petir: 2.1, meleset: 0.13, hana: 13, reload: 3.4, rest: 5.2 },
    topan: { gust: 62, guide: 0, gate: 32, shots: 4, early: 0.68, late: 0.2, eta: 2.1, cue: false },
    range: { magnet: 0, splash: 18, chain: 0, fog: 120, lead: false },
  },
}

const KEY = 'amber-wing.tingkat'
let current: Level = 'kadet'
try { const v = localStorage.getItem(KEY) as Level; if (LEVELS.includes(v)) current = v } catch { /* pakai bawaan */ }
export const level = () => current
/** pemain sudah pernah memilih tingkatnya di halaman ini */
export const levelSaved = () => { try { return localStorage.getItem(KEY) !== null } catch { return false } }
export function setLevel(v: Level) { current = v; try { localStorage.setItem(KEY, v) } catch { /* tidak apa-apa */ } }
