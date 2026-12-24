// SEMUA angka tokoh. Kode lain cukup menyebut namanya, tidak mengatur bentuk atau warna sendiri. Acuan: docs/CHARACTERS.md
// Satuan bentuk: U = tinggi badan / 6 (kira-kira satu kepala).
export type Ramp = [gelap: string, teduh: string, terang: string, kilau: string]
/** nomor bahan di shader; urutannya sama dengan `ramps` di body.ts */
export const enum M { Suit, Trim, Skin, Hair, Boot, Glove, Accent, Metal, Helmet, White }

export interface Look {
  /** tinggi (m), lebar bahu dan ketebalan badan (1 = biasa), membungkuk (radian) */
  height: number; shoulder: number; bulk: number; stoop: number
  head: { kind: 'wajah'; /** lebar rahang, tinggi jambul */ jaw: number; quiff: number; /** besar kepala, 1 = tepat satu U */ big: number } | { kind: 'helm'; /** jari-jari helm (U) */ size: number }
  accent: Ramp; /** warna aksen gelap untuk latar potret */ dark: string
  skin: Ramp; hair: Ramp; helmet?: Ramp; suit?: Ramp
  scarf?: boolean; /** lencana sayap elang di dada kiri */ badge?: boolean; /** foto lama yang mengintip dari saku dada kiri */ photo?: boolean
  /** pose bawaan */ rest: string
}

const SUIT: Ramp = ['#2b2a44', '#47455f', '#6f6d88', '#a5a1b5']
export const SHARED = {
  trim: ['#1d1b31', '#2f2d47', '#4b4964', '#7a7790'] as Ramp, boot: ['#15132a', '#211f38', '#38354f', '#7d7893'] as Ramp,
  glove: ['#3d2d3f', '#6d5054', '#a98470', '#dcb98f'] as Ramp, metal: ['#6b3c44', '#b9782f', '#f3c54f', '#fff0b0'] as Ramp, white: ['#8e8aa3', '#c3bcc9', '#ece4e2', '#fffaf4'] as Ramp,
}
const SKIN: Ramp = ['#6a3a46', '#a5655a', '#d5966e', '#f4c896'], HAIR: Ramp = ['#17142a', '#262038', '#423552', '#7d6073']

export const CAST = {
  raka: {
    height: 1.86, shoulder: 1.14, bulk: 1.03, stoop: -0.04, head: { kind: 'wajah', jaw: 1.04, quiff: 1, big: 1.13 },
    accent: ['#5c1f3c', '#8f2540', '#e0341f', '#ff6a3c'], dark: '#4a1c33', skin: SKIN, hair: HAIR, scarf: true, badge: true, rest: 'belakang',
  },
  bayu: {
    height: 1.6, shoulder: 0.86, bulk: 0.9, stoop: 0.1, head: { kind: 'helm', size: 0.72 },
    accent: ['#8a4a2f', '#c9772c', '#ffb03a', '#ffe07a'], dark: '#51301f', skin: SKIN, hair: HAIR, helmet: ['#54455a', '#8a7478', '#bfa994', '#e6d3b4'], photo: true, rest: 'saku',
  },
  /** figuran: rangka yang sama, tanpa aksen dan tanpa benda khas */
  figuran: {
    height: 1.76, shoulder: 1, bulk: 1, stoop: 0, head: { kind: 'wajah', jaw: 0.95, quiff: 0.3, big: 1.1 },
    accent: SUIT, dark: '#2b2a44', skin: SKIN, hair: HAIR, rest: 'tegap',
  },
} satisfies Record<string, Look>
export type Name = keyof typeof CAST
export const suitOf = (l: Look) => l.suit ?? SUIT

/** Ekspresi: hanya alis, kelopak, dan garis mulut. Satuan tinggi kepala. */
export interface Face { /** alis: naik di pangkal, naik di ujung */ brow: [number, number]; /** bukaan kelopak atas dan bawah (1 = biasa) */ lid: [number, number]; /** arah pandang */ gaze: [number, number]; /** mulut: lengkung (positif = senyum), lebar, bukaan */ mouth: [number, number, number] }
export const FACES = {
  netral: { brow: [0, 0], lid: [1, 1], gaze: [0, 0], mouth: [0, 1, 0] },
  tegang: { brow: [-0.02, 0.022], lid: [0.72, 0.6], gaze: [0.35, 0], mouth: [-0.12, 0.72, 0] },
  marah: { brow: [-0.062, 0.05], lid: [0.62, 0.55], gaze: [0, 0], mouth: [-0.5, 1.12, 0] },
  sedih: { brow: [0.06, -0.035], lid: [0.52, 0.95], gaze: [0, -0.75], mouth: [-0.42, 0.8, 0] },
  terkejut: { brow: [0.075, 0.07], lid: [1.55, 1.35], gaze: [0, 0.1], mouth: [0, 0.42, 1] },
  senyum: { brow: [0.012, 0.03], lid: [0.82, 0.4], gaze: [0.1, 0], mouth: [0.5, 1.05, 0] },
} satisfies Record<string, Face>
export type Mood = keyof typeof FACES
export const MOODS = Object.keys(FACES) as Mood[]
