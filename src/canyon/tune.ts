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

/** Bantuan dinding: "peraba" ke depan dan ke samping mengukur ruang kosong, lalu jet didorong ke sisi yang lebih lapang. */
export const ASSIST = {
  /** yaw = kekuatan belok otomatis (1 = stick penuh), max = batasnya, slide = geser samping (m/detik), floor = jarak aman dari dasar */
  kuat: { yaw: 0.8, max: 0.32, slide: 9, floor: 24 },
  sedang: { yaw: 0.45, max: 0.2, slide: 5, floor: 16 },
  mati: { yaw: 0, max: 0, slide: 0, floor: 0 },
  /** peraba depan: sudut dan jangkauan (detik ke depan); peraba samping: sudut dan jangkauan (m) */
  frontAngle: 0.3, frontTime: 1.35, sideAngle: 1.25, sideRange: 46,
}
export type AssistLevel = 'kuat' | 'sedang' | 'mati'
export const LEVELS: AssistLevel[] = ['kuat', 'sedang', 'mati']

/** Miring (tap Roll): sayap tegak lurus tanah, jadi jet muat di celah yang lebih sempit dari sayapnya. */
export const ROLL = { in: 0.2, hold: 1.2, out: 0.28, wait: 0.3, angle: Math.PI / 2,
  /** selama miring, belokan diredam supaya jet tenang di celah */
  steady: 0.5 }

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
/** Celah tersempit: titik tengah (urutan POINTS, boleh pecahan), setengah lebar, panjang bagian sempit, panjang corong masuk */
export const SLOT = { at: 14.9, half: 8, length: 24, taper: 100 }
/** jarak antar gerbang */
export const GATE_GAP = 560
