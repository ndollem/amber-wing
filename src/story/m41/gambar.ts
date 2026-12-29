// Gambar kecil cara main 4.1 di lembar misi, titik per titik.
const svg = (isi: string) => `<svg viewBox="0 0 34 18" shape-rendering="crispEdges">${isi}</svg>`, jet = (x: number, y: number) => `<path fill="#f3b27a" d="M${x} ${y + 3}h3v-2h1v-1h1v1h1v2h3v1h-3v1h1v1h-4v-1h1v-1h-3z"/>`
export const CARA41 = [
  svg(`<path fill="#1c1e39" d="M2 2h14v14H2z"/><path fill="#ffb03a" d="M5 5h8v8H5z"/><path fill="#fff3cc" d="M8 4h2v4h2v2h-2v3H8v-3H6V8h2z"/><path fill="#f3e8da" d="M21 5h11v2H21zM21 11h11v2H21z"/><path fill="#ffb03a" d="M21 5h8v2h-8zM21 11h5v2h-5z"/>`),
  svg(jet(12, 5) + `<path fill="#ff6a4a" d="M24 8h5V6h2v1h1v1h1v2h-1v1h-1v1h-2v-2h-5z"/><path fill="#5dffa0" d="M13 14h8v2h-8zM21 13h1v4h-1zM22 14h1v2h-1z"/>`),
  svg(`<path fill="#f3e8da" d="M6 16V7h1V4h2V2h3V1h10v1h3v2h2v3h1v9h-3V8h-1V6h-2V4h-3V3h-6v1h-3v2h-2v2H9v8z"/><path fill="#ffc04a" d="M10 9h1V7h2V5h3V4h2v1h3v2h2v2h1v1h-2V8h-2V6h-3V5h-2v1h-3v2h-2v2h-2z"/>` + jet(12, 9)),
]
