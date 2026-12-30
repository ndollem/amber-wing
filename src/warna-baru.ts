// Pasangan warna untuk dua tema yang berganti selagi bermain. Kiri = warna palet biasa, kanan = penggantinya.
// ATURAN CERITA: birunya hanya boleh tampil sesudah Jantung hancur di 5.4 (docs/naskah/fase-5.md). Sebelumnya tidak di mana pun, termasuk di menu.
/** langit, laut, dan awan sesudah perisai robek. Bayangannya tidak lagi lembayung (lihat jadiBiru) */
const BIRU: Record<string, string> = {
  '#c79aa6': '#c2e2ee', '#f8cd72': '#f4f8ee', '#9d7fae': '#8ecaec', '#f3bd86': '#c2e6f4', '#7a68a2': '#58a4e2', '#a583b2': '#7cc0ee', '#4d4886': '#2e74c9', '#75689f': '#4892dc', '#86738f': '#a9cadd',
  '#fcdc92': '#fffbe4', '#fdf4dd': '#ffffff', '#fce3a6': '#fffef2', '#f9d080': '#fff8d2', '#d79aa8': '#ffffff', '#fbd9a4': '#ffffff', '#a985b3': '#dcecf6', '#eab99b': '#f4fafc',
  '#c998ad': '#f0f7fb', '#e9b99a': '#ffffff', '#a68bb4': '#d5e6f1', '#8b80ac': '#b7d0e3', '#9c8bb0': '#cadeec',
  '#5f5d90': '#b4cde3', '#756da0': '#cbdeed', '#8f7fae': '#e2edf5', '#b995b4': '#f4f9fc', '#e8b5a0': '#ffffff', '#fbd9a8': '#ffffff',
  '#6fb5b2': '#82e2da', '#3f8fa3': '#3ab8d0', '#2f6f94': '#2090ca', '#2a4f80': '#1b76ba', '#233a6a': '#165c9e', '#1a2752': '#134c88', '#d6ebe2': '#ffffff', '#fdeec4': '#ffffff', '#dfeaf0': '#ffffff', '#18204a': '#0f3f78',
}
/** langit di batas udara: hitam di atas, garis emas tipis di cakrawala */
const ANGKASA: Record<string, string> = {
  '#c79aa6': '#c07a44', '#f8cd72': '#ffd98a', '#9d7fae': '#5c3f5e', '#f3bd86': '#a5703f', '#7a68a2': '#1f1a3c', '#a583b2': '#2a2040', '#4d4886': '#0a0919', '#75689f': '#0d0b1e', '#86738f': '#2a2342',
  '#d79aa8': '#3a2d4a', '#fbd9a4': '#5a4048', '#a985b3': '#1d1834', '#eab99b': '#3a2a3c', '#c998ad': '#8a5a48', '#e9b99a': '#c98a50', '#a68bb4': '#4a3654', '#8b80ac': '#2c2442', '#9c8bb0': '#2c2442',
}
const angka = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), teks = (v: number[]) => `#${v.map(x => Math.round(Math.min(255, Math.max(0, x))).toString(16).padStart(2, '0')).join('')}`
/** warna yang tidak ada di tabel: ungunya dibuang dari bayangan, dan cahayanya sedikit lebih putih */
export function jadiBiru(hex: string) { const k = BIRU[hex.toLowerCase()]; if (k) return k; const [r, g, b] = angka(hex), m = Math.min(r, b), G = g < m ? g + (m - g) * 0.8 : g; return teks([r * 1.03, G * 1.05, b * 1.03]) }
export const jadiAngkasa = (hex: string) => ANGKASA[hex.toLowerCase()] ?? hex
