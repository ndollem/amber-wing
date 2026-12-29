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
  '5.2': [
    svg(jet(2, 6) + p('#ffd766', 'M14 8h4v1h-4zM20 8h3v1h-3z') + p('#ff4326', 'M24 4h2v1h-1v1h-1zM31 4h2v2h-1V5h-1zM24 11h1v1h1v1h-2zM32 11h1v2h-2v-1h1z') + p('#4fa39c', 'M26 8h1V7h4v1h1v1h-1v1h-4V9h-1z')),
    svg(p('#b8a898', 'M0 12h34v6H0zM2 10h3v2H2zM8 10h3v2H8zM14 10h3v2h-3zM20 10h3v2h-3zM28 6h5v6h-5z') + p('#ffb03a', 'M30 3h1v3h-1z') + jet(4, 4) + p('#ffd766', 'M17 6h2v1h-2zM21 5h2v1h-2zM25 5h2v1h-2z')),
    svg(p('#dfe6e0', 'M0 8h9v6H0zM25 8h9v6h-9zM2 6h5v2H2zM27 6h5v2h-5z') + p('#b9c08a', 'M4 10h7v2H4zM5 9h1v1H5z') + panah(14, 8)),
  ],
  '5.3': [
    svg(p('#ffe9a8', 'M7 0h2v5H7zM5 5h3v2H5zM5 7h2v5H5zM7 12h2v6H7z') + panah(13, 7) + jet(22, 6)),
    svg(jet(1, 9) + jet(23, 8, '#6fb0dc') + p('#4fa39c', 'M22 2h2V1h4v1h2v2h-2v1h-4V4h-2z') + p('#ff4326', 'M19 0h2v1h-1v1h-1zM31 0h2v2h-1V1h-1zM19 5h1v1h1v1h-2zM32 5h1v2h-2V6h1z') + p('#ffd766', 'M12 8h2v1h-2zM15 6h2v1h-2z')),
    svg(p('#ffc04a', 'M0 2h34v2H0z') + p('#14152b', 'M12 2h10v2H12z') + p('#5dffa0', 'M12 7h10v1H12zM11 8h1v2h-1zM22 8h1v2h-1zM10 10h1v3h-1zM23 10h1v3h-1zM11 13h1v2h-1zM22 13h1v2h-1zM12 15h10v1H12z') + jet(11, 9)),
  ],
  '5.4': [
    svg(p('#c9781f', 'M0 0h34v3H0zM0 15h34v3H0z') + p('#ffc95e', 'M3 1h2v1H3zM11 1h2v1h-2zM19 1h2v1h-2zM27 1h2v1h-2zM7 16h2v1H7zM15 16h2v1h-2zM23 16h2v1h-2z') + jet(4, 6) + panah(16, 7) + p('#ffb93c', 'M27 6h4v5h-4zM26 7h6v3h-6z')),
    svg(jet(3, 6) + p('#5fe39a', 'M4 2h7v1H4zM4 15h7v1H4zM1 5h1v8H1zM13 5h1v8h-1zM2 3h2v2H2zM11 3h2v2h-2zM2 13h2v2H2zM11 13h2v2h-2z') + p('#ffb03a', 'M18 8h2v2h-2z') + p('#4fa39c', 'M26 8h1V7h4v1h2v1h-2v1h-4V9h-1z')),
    svg(jet(2, 6) + p('#ffd766', 'M14 8h4v1h-4zM20 8h2v1h-2z') + p('#4fa39c', 'M26 9h1V8h4v1h2v1h-2v1h-4v-1h-1z') + p('#5dffa0', 'M28 2h2v2h1v1h-1v1h-2V5h-1V4h1z')),
  ],
}
