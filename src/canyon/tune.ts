// Semua angka yang memengaruhi rasa mode ngarai. Jarak dalam meter, waktu dalam detik, sudut dalam radian.
// Bentang sayap jet 23 m. Radius belok = kecepatan / laju belok.

export const SPEED = {
  cruise: 118,
  /** tombol Rem ditahan */
  brake: 76,
  /** afterburner: untuk bagian lurus */
  burner: 188,
  /** seberapa cepat kecepatan mengejar targetnya (makin besar makin sigap) */
  toCruise: 1.5, toBrake: 2.6, toBurner: 1.7,
}

export const TURN = {
  /** laju belok pada kecepatan rem / jelajah / burner. Radius: 48 / 107 / 235 m (sandbox: 180 m) */
  brake: 1.6, cruise: 1.1, burner: 0.8,
  /** jet mengikuti jempol: stick dihaluskan, lalu badan jet menyusul */
  stick: 14, body: 7.5,
  /** kemiringan badan saat belok penuh */
  bank: 1.1,
}

/** tikungan dengan radius di bawah ini memunculkan peringatan "Rem" */
export const BRAKE_RADIUS = 98

export const CLIMB = {
  /** sudut naik/turun saat stick penuh */
  max: 0.48, response: 5.5,
  /** langit-langit: di atas ini jet didorong turun. Bibir ngarai 250 m, jadi terbang di atasnya bukan jalan pintas */
  ceiling: 125, ceilingSoft: 45,
  /** tinggi awal dan tinggi setelah mulai lagi */
  start: 55,
}

/** Bantuan dinding: "peraba" ke depan dan ke samping mengukur ruang kosong, lalu jet didorong ke sisi yang lebih lapang.
 *  Kekuatannya per tingkat kesulitan ada di src/difficulty.ts. */
export const FEEL = {
  /** peraba depan: sudut dan jangkauan (detik ke depan); peraba samping: sudut dan jangkauan (m) */
  frontAngle: 0.3, frontTime: 1.35, sideAngle: 1.25, sideRange: 46,
}

/** Terbang miring (tombol Miring ditahan): sayap tegak, jadi jet muat di celah yang lebih sempit dari sayapnya. */
export const BANK = {
  /** laju masuk dan keluar miring (1/detik), sudutnya */
  in: 6.5, out: 5, angle: Math.PI / 2,
  /** sisa kekuatan belok saat miring penuh */
  steer: 0.35,
  /** turun perlahan selama miring (m/detik), setelah sekian detik */
  sink: 13, grace: 0.45,
}

/** Barrel roll (tap Roll): satu putaran penuh untuk menghindari tembakan. Sama dengan sandbox. */
export const ROLL = { time: 0.9, wait: 2,
  /** bagian putaran yang kebal peluru */
  from: 0.02, to: 0.9 }

export const HIT = {
  hp: 4,
  /** sudut datang ke dinding di atas ini = tabrakan frontal = jatuh */
  frontal: 0.72,
  /** menukik lebih curam dari ini ke dasar = jatuh; kurang dari itu cuma memantul */
  dive: 0.34,
  /** pantulan: berapa banyak arah dibelokkan menjauhi dinding (1 = sejajar dinding), dan lemparan samping (m/detik) */
  bounce: 1.25, kick: 26,
  /** kecepatan yang tersisa setelah menyenggol */
  slow: 0.86,
  /** kebal sesaat setelah menyenggol, supaya satu gesekan dihitung sekali */
  safe: 0.8,
  /** satu HP pulih setelah sekian detik tanpa senggolan */
  regen: 9,
  /** jeda jatuh sampai terbang lagi dari gerbang terakhir */
  respawn: 1.3,
}

export const CAMERA = {
  fov: 62, back: 43, burnerBack: 8, up: 13,
  /** kamera menyusul arah jet */
  follow: 6,
  /** melihat ke tikungan: ikut stick, dan ikut arah ngarai sekian detik di depan */
  leadTurn: 0.2, leadRoute: 0.35, leadTime: 1.1, leadMax: 0.34,
  /** jarak kamera dari batu */
  clear: 6,
}

/** Bentuk ngarai */
export const SHAPE = {
  rim: 250, floor: 9, river: -9,
  /** tebing bawah curam, lalu undakan, lalu tebing atas */
  cliff: 135, cliffRun: 17, ledge: 15, topRun: 20,
}

/** Titik-titik jalur [x, z, setengah lebar dasar]; kurva tertutup melewati semuanya, arah terbang = urutan ini. Petak dunia 6144 m. */
export const MAP = 6144
/** jarak kabut penuh, dan terang sisi teduh (0..1): keduanya supaya bentuk tikungan terbaca */
export const HAZE_AT = 1700, SHADE = 0.42
export const POINTS: [number, number, number][] = [
  // pemanasan: lebar, menuju matahari
  [4720, 4500, 74], [4780, 4000, 74], [4640, 3480, 68], [4700, 2950, 60],
  // tikungan panjang ke kiri
  [4560, 2380, 54], [4140, 2040, 48],
  // tikungan S
  [3740, 2150, 39], [3400, 1890, 36], [3040, 2070, 36], [2700, 1800, 38], [2320, 1620, 44],
  // belok ke selatan, menyempit
  [1930, 1780, 46], [1770, 2200, 38], [1880, 2640, 31], [1740, 3080, 28], [1700, 3400, 27], [1700, 3700, 30], [1650, 4110, 42],
  // putar balik tajam: butuh rem
  [1662, 4330, 44], [1705, 4412, 46], [1785, 4442, 46], [1858, 4398, 46], [1886, 4300, 44], [1950, 4070, 40], [2230, 3890, 42], [2650, 3950, 42], [2830, 4220, 46], [3080, 4580, 52],
  // kembali ke lurus
  [3560, 4850, 60], [4130, 4960, 70], [4540, 4850, 74],
]
/** jarak antar gerbang */
export const GATE_GAP = 560

/** Celah wajib miring: dua lempeng batu dengan sela tegak. s = jarak di jalur, extra = tambahan lebar (celah latihan), length = tebal.
 *  Ngarai menyempit dulu di sekitarnya (half, taper). Lebar sela dan celah mana yang dipasang ada di src/difficulty.ts. */
export const SLOTS = [
  { s: 1650, extra: 1.5, length: 14 }, // latihan: di jalan lurus yang lebar
  { s: 6960, extra: 0, length: 24 },
  { s: 7170, extra: 0, length: 24 }, // pasangan beruntun, hanya Ace
  { s: 10500, extra: 0, length: 24 },
]
export const SLOT = { half: 20, flat: 20, taper: 100, top: 185, /** gerbang merah putih sekian meter sebelum celah */ gate: 230 }

/** Batu runtuh: s = jarak di jalur, side = sisi yang runtuh (-1 kiri, 1 kanan). */
export const ROCKS = [
  { s: 850, side: 1 }, { s: 2300, side: -1 }, { s: 2520, side: 1 }, { s: 4400, side: 1 },
  { s: 5080, side: -1 }, { s: 6450, side: 1 }, { s: 8750, side: -1 }, { s: 9650, side: 1 },
]
export const ROCK = {
  /** detik dari lepas (di undakan tebing) sampai dasar, dan radius bongkah */
  fall: 2.6, size: [6.5, 11] as const,
  /** bentuk jatuhnya (2 = jatuh bebas). Dibuat lebih rata supaya batunya sudah terlihat turun sebelum jet tiba */
  curve: 1.3,
  /** sebaran waktu dan letak antar bongkah, dan batas daerah jatuh dari garis tengah (m, negatif = melewati tengah) */
  spread: 0.32, along: 80, edge: -8,
  /** lebar sisi aman paling sedikit (m) */
  free: 50,
}
/** Longsor: s = awal, length = panjang, side = sisi yang runtuh. */
export const SLIDES = [
  { s: 5420, length: 240, side: 1 }, { s: 7480, length: 220, side: -1 }, { s: 9880, length: 240, side: 1 }, { s: 11150, length: 300, side: -1 },
]
export const SLIDE = {
  /** lama satu irisan runtuh sampai penuh, tinggi timbunan di sisi dinding dan di bibirnya */
  time: 1.3, top: 98, lip: 70,
}

export const CHASE = {
  /** pengejar menempuh jejak pemain sekian detik di belakang, jadi tidak mungkin menembus dinding */
  delay: 0.95,
  /** lama rentetan, dan jarak terjauh untuk menembak (burner membuatnya tertinggal) */
  burst: 0.5, range: 165,
  /** detik terakhir garis bidik menyala penuh: saat yang tepat untuk tap Roll (tombolnya hijau) */
  cue: 0.35,
  /** tidak menembak kalau jalan berbelok lebih tajam dari ini atau ada celah dalam sekian detik */
  bend: 1 / 240, quiet: 3.2,
  /** muncul lagi setelah pemain jatuh */
  back: 3.5,
}

/** Tantangan = campuran bahaya. Misi cerita bisa memakai campuran lain. */
export interface Rules { rocks?: boolean; slides?: boolean; chase?: boolean; clock?: boolean; /** berputar terus, tidak berhenti di garis finis */ endless?: boolean }
export const CHALLENGES = {
  latihan: { endless: true }, longsor: { rocks: true, slides: true }, dikejar: { chase: true }, waktu: { clock: true },
} satisfies Record<string, Rules>
export type Challenge = keyof typeof CHALLENGES
export const CHALLENGE_LIST = Object.keys(CHALLENGES) as Challenge[]
