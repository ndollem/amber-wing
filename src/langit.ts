// Langit sesudah perisai runtuh (Fase 6). Palet asli digambar untuk senja amber; di sini tiap warna langit, awan, kabut, dan laut punya pasangan siangnya.
// Dipakai glsl.ts lewat c(). Tanpa three.js, supaya bisa dibaca di Node.
export interface Siang {
  /** 0 = biru yang menyengat, 1 = hampir putih */ putih: number
  /** jari-jari cincin di sekeliling matahari, dalam jari-jari matahari. 0 = tidak tampak */ cincin: number
  /** tinggi matahari di langit (sumbu y sebelum dinormalkan; senja 0,108) */ tinggi: number
  /** warna yang memutihkan langit: jelaga di Kano, salju di Alpen */ kabut?: string
  /** tanah berpasir menjadi abu bekas kebakaran */ abu?: boolean
  /** malam yang diterangi aurora: lebih terang dari malam biasa */ aurora?: boolean
  /** pohon hijau, hanya di akhir "Siap" */ hijau?: boolean
}
/** langit, matahari, awan, kabut, dan laut: [senja, siang] */
const PASANGAN: Record<string, string> = {
  '#c79aa6': '#a9d6ee', '#f8cd72': '#f4fbf4', '#9d7fae': '#74b8e6', '#f3bd86': '#c4e6f4', '#7a68a2': '#4793d8', '#a583b2': '#82c2ec', '#4d4886': '#2467ba', '#75689f': '#4590d6', '#86738f': '#a6cce2',
  '#fcdc92': '#fffdf0', '#fdf4dd': '#ffffff', '#fce3a6': '#ffffff', '#f9d080': '#fffbe0',
  '#d79aa8': '#e2f0f6', '#fbd9a4': '#ffffff', '#a985b3': '#bcdcee', '#eab99b': '#e6f3f6', '#c998ad': '#d2e6f0', '#e9b99a': '#f2f8f6', '#a68bb4': '#bed8e8', '#8b80ac': '#a8c8de', '#9c8bb0': '#b4d0e2',
  '#5f5d90': '#7d9cc6', '#756da0': '#93b2d4', '#8f7fae': '#b2cce2', '#b995b4': '#d4e4ee', '#e8b5a0': '#eef5f6', '#fbd9a8': '#ffffff',
  '#6fb5b2': '#86e4da', '#3f8fa3': '#36b8cc', '#2f6f94': '#1d8cc4', '#2a4f80': '#1868aa', '#233a6a': '#164f90', '#1a2752': '#123e78', '#d6ebe2': '#f4fffc', '#fdeec4': '#ffffff', '#dfeaf0': '#f4fcff',
}
/** daun merah menjadi hijau: 412 tahun kemudian */
const DAUN: Record<string, string> = {
  '#542a45': '#1f4a3c', '#93303f': '#2f7044', '#c93f3a': '#4c9a48', '#ee6a45': '#86c25a', '#5a3247': '#234f3a', '#a4452f': '#377a42', '#dd6630': '#5aa64a', '#f79048': '#98cc60',
  '#6b3c44': '#2c5a3c', '#b9602f': '#468644', '#ee8c38': '#70b24e', '#fdb655': '#b0d86a', '#6f4a42': '#38663e', '#b9782f': '#5c9446', '#e9a93b': '#8abe54', '#ffd766': '#cbe47c',
  '#454d68': '#2f5a58', '#667059': '#4c8450', '#a3a352': '#7cb456', '#d2c56c': '#b4d674', '#3b3f5c': '#284a44', '#4f5a5b': '#3a6a48', '#7d6b4c': '#5a8648', '#a98a4e': '#88a854',
}
const ABU: Record<string, string> = { '#463f5c': '#363239', '#6a5d74': '#57535a', '#9a8488': '#7d7878', '#cfae97': '#a8a29c', '#3b3f5c': '#333037', '#4f5a5b': '#4a474c', '#7d6b4c': '#66625f', '#a98a4e': '#8c8680', '#5a5168': '#3c383f', '#83758a': '#5c585c', '#b59d9c': '#827d7c', '#e6c7a6': '#aba59e', '#7a6276': '#4a464c', '#a97d7c': '#6c686a', '#e2b883': '#98928c', '#f6dca2': '#bab3a9', '#454d68': '#3a383e', '#667059': '#565356', '#a3a352': '#7c7774', '#d2c56c': '#a39d95', '#7d5a68': '#4a464c', '#a97f78': '#6c686a', '#cfa585': '#8f8a86', '#ecca9c': '#b0aaa2' }
const angka = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))
/** warna siang untuk sebuah warna palet; yang tidak punya pasangan tetap */
export function siang(hex: string, s: Siang) {
  const biru = PASANGAN[hex]
  if (biru) { const a = angka(biru), k = angka(s.kabut ?? '#f6f8f4'); return '#' + a.map((v, i) => Math.round(v + (k[i] - v) * s.putih * 0.8).toString(16).padStart(2, '0')).join('') }
  return (s.hijau && DAUN[hex]) || (s.abu && ABU[hex]) || hex
}
/** langit tiap misi. Cincinnya mengecil sedikit di tiap misi */
export const LANGIT = {
  banda: { putih: 0.08, cincin: 2.7, tinggi: 0.3 },
  kano: { putih: 0.72, cincin: 2.3, tinggi: 0.34, kabut: '#efe6d8', abu: true },
  alpen: { putih: 0.3, cincin: 1.95, tinggi: 0.27 },
  aurora: { putih: 0, cincin: 0, tinggi: 0.108, aurora: true },
  fajar: { putih: 0.55, cincin: 1.22, tinggi: 0.1 },
  hijau: { putih: 0.12, cincin: 0, tinggi: 0.4, hijau: true },
} satisfies Record<string, Siang>
