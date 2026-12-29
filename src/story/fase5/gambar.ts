// Gambar kecil "cara main" di lembar misi Fase 5: tiga baris per misi, titik per titik, tanpa berkas gambar.
const svg = (isi: string) => `<svg viewBox="0 0 34 18" shape-rendering="crispEdges">${isi}</svg>`, p = (w: string, d: string) => `<path fill="${w}" d="${d}"/>`
const jet = (x: number, y: number, w = '#f3b27a') => p(w, `M${x} ${y + 3}h3v-2h1v-1h1v1h1v2h3v1h-3v1h1v1h-4v-1h1v-1h-3z`), es = (x: number, h: number) => p('#7fb0b8', `M${x} ${18 - h}h2v${h}h-2zM${x - 1} ${20 - h}h1v${h - 2}h-1zM${x + 2} ${21 - h}h1v${h - 3}h-1z`), panah = (x: number, y: number, w = '#5dffa0') => p(w, `M${x} ${y + 2}h4v-2h1v1h1v1h1v1h-1v1h-1v1h-1v-2h-4z`)
const suar = (x: number, y: number) => p('#ff7a3c', `M${x + 2} ${y}h1v5h-1zM${x} ${y + 2}h5v1h-5z`) + p('#ffe9a8', `M${x + 2} ${y + 2}h1v1h-1z`)
export const CARA5: Record<string, string[]> = {
  '5.1': [
    svg(es(2, 10) + jet(8, 7) + panah(18, 7) + suar(27, 5) + p('#c8562f', 'M29 10h1v6h-1z')),
    svg(jet(12, 1) + p('#3a3950', 'M16 6h1v5h-1z') + p('#ffb03a', 'M14 11h5v4h-5z') + p('#fff2c4', 'M16 12h1v2h-1z') + p('#5dffa0', 'M9 16h15v1H9zM8 15h1v1H8zM24 15h1v1h-1z')),
    svg(p('#7fb0b8', 'M0 0h11v18H0zM23 0h11v18H23z') + p('#cfe3dd', 'M10 0h1v18h-1zM23 0h1v18h-1z') + p('#f3b27a', 'M16 2h2v5h1v4h-1v5h-2v-5h-1V7h1z')),
  ],
}
