// Gambar kecil misi 3.5: dua tempat yang dijaga, dan tiga cara mainnya di lembar misi. Titik per titik, tanpa berkas gambar.
import type { Pos } from './delta'
const svg = (w: number, h: number, isi: string) => `<svg viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">${isi}</svg>`
/** bendungan dan pompa, dipakai di papan, penanda, dan tombol kawan */
export const GAMBAR: Record<Pos, string> = { hulu: svg(16, 16, '<path fill="#f3e8da" d="M1 4h14v2H1zM2 6h2v7H2zM6 6h1v7H6zM9 6h1v7H9zM12 6h2v7h-2z"/><path fill="#7cc4ff" d="M4 8h2v5H4zM7 8h2v5H7zM10 8h2v5h-2zM1 13h14v2H1z"/>'), hilir: svg(16, 16, '<path fill="#f3e8da" d="M5 2h6v2h1v3H4V4h1zM6 7h4v3H6zM3 10h10v2H3z"/><path fill="#7cc4ff" d="M12 5h2v1h1v3h-2V7h-1zM13 10h2v3h-2zM1 13h14v2H1z"/>') }
const kapal = (x: number, y: number) => `<path fill="#4fa39c" d="M${x} ${y + 2}h2v-1h4v1h2v2h-2v1h-4v-1h-2z"/><path fill="#ffd77a" d="M${x + 3} ${y + 2}h2v1h-2z"/>`, jet = (x: number, y: number, w: string) => `<path fill="${w}" d="M${x} ${y + 3}h3v-2h1v-1h1v1h1v2h3v1h-3v1h1v1h-4v-1h1v-1h-3z"/>`
export const CARA = [
  svg(34, 18, `<path fill="#f3e8da" d="M2 3h9v2h2v9H0V5h2z"/><path fill="#1c1e39" d="M3 6h7v1H3zM3 9h7v1H3z"/><path fill="#5dffa0" d="M15 8h7V6h2v1h1v1h1v2h-1v1h-1v1h-2v-2h-7z"/><path fill="#f3e8da" d="M27 6h7v2h-7zM28 8h1v5h-1zM30 8h1v5h-1zM32 8h1v5h-1z"/><path fill="#7cc4ff" d="M27 13h7v2h-7z"/>`),
  svg(34, 18, kapal(0, 7) + `<path fill="#ffd766" d="M9 9h2v1H9zM12 9h2v1h-2z"/>` + jet(14, 6, '#f3b27a') + `<path fill="#5dffa0" d="M24 9h2v1h-2z"/>` + jet(25, 6, '#6fb0dc')),
  svg(34, 18, jet(12, 0, '#f3b27a') + `<path fill="#ffb03a" d="M16 8h2v3h-2z"/><path fill="#4fa39c" d="M8 13h5v-1h8v1h5v2h-5v1h-8v-1H8z"/><path fill="#5dffa0" d="M4 10h3v1H5v2H4zM27 10h3v3h-1v-2h-2zM4 16h1v1h2v1H4zM29 16h1v2h-3v-1h2z"/>`),
]
