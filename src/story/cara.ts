// Gambar kecil "Cara main" di lembar misi, tiga baris tiap misi. Titik per titik, tanpa berkas gambar.
import { CARA as CARA35 } from './m35/gambar'
import { CARA41 } from './m41/gambar'
import { CARA6 } from './f6/ikon'
import type { MissionId } from './missions'

export const svg = (isi: string) => `<svg viewBox="0 0 34 18" shape-rendering="crispEdges">${isi}</svg>`
const jet = (x: number, y: number, w = '#f3b27a') => `<path fill="${w}" d="M${x} ${y + 3}h3v-2h1v-1h1v1h1v2h3v1h-3v1h1v1h-4v-1h1v-1h-3z"/>`, kapal = (x: number, y: number) => `<path fill="#4fb3a6" d="M${x} ${y + 1}h2v-1h4v1h2v2h-2v1h-4v-1h-2z"/><path fill="#ffc04a" d="M${x + 3} ${y + 1}h2v1h-2z"/>`, kotak = (x: number, y: number, w = '#ff6a4a') => `<path fill="${w}" d="M${x} ${y}h4v1h-3v3h-1zM${x + 8} ${y}h4v4h-1v-3h-3zM${x} ${y + 6}h1v3h3v1h-4zM${x + 11} ${y + 6}h1v4h-4v-1h3z"/>`
const balon = (x: number, y: number) => `<path fill="#c9463c" d="M${x + 2} ${y}h4v1h1v1h1v4h-1v1h-1v1h-1v1h-2v-1h-1v-1h-1v-1h-1v-4h1v-1h1z"/><path fill="#f2c46a" d="M${x + 3} ${y}h2v9h-2z"/><path fill="#8a5a4a" d="M${x + 3} ${y + 10}h2v2h-2z"/>`
const cincin = (x: number, y: number) => `<path fill="#ffb03a" d="M${x + 4} ${y}h6v1h2v1h1v2h1v6h-1v2h-1v1h-2v1h-6v-1h-2v-1h-1v-2h-1v-6h1v-2h1v-1h2zM${x + 4} ${y + 1}h-1v1h-1v2h-1v6h1v2h1v1h1h6h1v-1h1v-2h1v-6h-1v-2h-1v-1h-1z" fill-rule="evenodd"/>`
export const CARA: Partial<Record<MissionId, string[]>> = {
  ...CARA6, '3.5': CARA35, '4.1': CARA41,
  '4.6': [svg(`<path fill="#cbb9a4" d="M8 13h18v3H8z"/><path fill="#5dffa0" d="M14 11h6v1h-6z"/><path fill="#ff4326" d="M2 2h4v1H2zM27 4h4v1h-4z"/>` + jet(12, 1, '#e2d6bd')), svg(`<path fill="#cbb9a4" d="M8 14h18v2H8z"/><path fill="#ffb03a" d="M11 8h2v5h-2zM21 8h2v5h-2z"/><path fill="#8f4e35" d="M7 4h20v3H7zM15 2h4v7h-4z"/>`), svg(`<path fill="#f3e8da" d="M11 2h12v14H11z"/><path fill="#1c1e39" d="M13 4h8v10h-8z"/><path fill="#ff6a4a" d="M16 5h2v4h3v2h-5z"/>`)],
  '4.5': [svg(jet(4, 6, '#e2d6bd') + `<path fill="#ff4326" d="M20 6h11v6h-11z"/><path fill="#fff" d="M22 8h7v2h-7z"/>`), svg(jet(14, 3, '#e2d6bd') + `<path fill="#cfa585" d="M2 12h3v-2h4v-1h4v2h8v2h6v1h4v2H2z"/>`), svg(`<path fill="#a8503c" d="M3 1h9v16H3zM22 1h9v16h-9z"/>` + jet(12, 6, '#e2d6bd'))],
  '4.4': [svg(balon(1, 1) + balon(25, 4) + jet(13, 7)), svg(jet(6, 9, '#c9a0d8') + jet(16, 4) + `<path fill="#fff3cc" d="M29 3h3v3h-3z"/><path fill="#ffb03a" d="M27 5h2v1h-2zM25 6h2v1h-2z"/>`), svg(cincin(10, 2) + jet(12, 6))],
  '4.3': [svg(jet(3, 6, '#ff9a5a') + `<path fill="#f3e8da" d="M14 8h4v2h-4z"/>` + kapal(21, 6)), svg(jet(5, 6, '#ff9a5a') + `<path fill="#f3e8da" d="M16 3h1v12h-1z"/>` + kapal(20, 6)), svg(cincin(10, 2) + jet(12, 6))],
  '4.2': [svg(kotak(18, 4) + kapal(20, 7) + `<path fill="#f3e8da" d="M3 8h8v2h-8zM11 7h1v4h-1z"/>`), svg(jet(20, 7, '#ff9a5a') + kapal(4, 3) + kapal(3, 11) + `<path fill="#ff4326" d="M20 3h10v2h-10z"/>`), svg(cincin(10, 2) + jet(12, 6))],
}
