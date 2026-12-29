// Gambar kecil HUD Fase 6: lima komponen damar yang dilepas satu per satu. Titik per titik, tanpa berkas gambar.
const svg = (isi: string) => `<svg viewBox="0 0 11 11" shape-rendering="crispEdges">${isi}</svg>`
export const KOMPONEN = [
  svg('<path d="M3 0h5v1h2v2h1v5h-1v2h-2v1h-5v-1h-2v-2h-1v-5h1v-2h2zM3 2v1h-1v5h1v1h5v-1h1v-5h-1v-1z" fill-rule="evenodd"/><path d="M5 2h1v4h3v1h-4z"/>'), // radar
  svg('<path d="M0 0h4v1h-3v3h-1zM7 0h4v4h-1v-3h-3zM0 7h1v3h3v1h-4zM10 7h1v4h-4v-1h3zM5 3h1v2h2v1h-2v2h-1v-2h-2v-1h2z"/>'), // kunci misil
  svg('<path d="M5 0h1v1h4v5h-1v2h-1v1h-1v1h-1v1h-1v-1h-1v-1h-1v-1h-1v-2h-1v-5h4z"/>'), // perisai
  svg('<path d="M5 0h1v2h1v2h1v1h1v4h-1v1h-1v1h-3v-1h-1v-1h-1v-4h1v-1h1v1h1v-3h1z"/>'), // mesin
  svg('<path d="M5 0h1v1h1v1h1v1h1v1h1v3h-1v1h-1v1h-1v1h-1v1h-1v-1h-1v-1h-1v-1h-1v-1h-1v-3h1v-1h1v-1h1v-1h1z"/>'), // inti
]
export const TUNAS = svg('<path d="M5 4h1v7h-1zM1 1h3v1h1v3h-2v-1h-1v-1h-1zM10 1h-3v1h-1v3h2v-1h1v-1h1z"/>')
/** deretan lima komponen. lepas = jumlah yang sudah dilepas */
export function deret(lepas: number) { const n = document.createElement('div'); n.className = 'f6-deret'; for (let i = 0; i < 5; i++) { const k = document.createElement('i'); k.innerHTML = i < lepas ? TUNAS : KOMPONEN[i]; k.className = i < lepas ? 'tanam' : ''; n.append(k) } return n }

// --- "Cara main" di lembar misi, tiga baris tiap misi
const g = (isi: string) => `<svg viewBox="0 0 34 18" shape-rendering="crispEdges">${isi}</svg>`, jet = (x: number, y: number, w = '#f2eef2') => `<path fill="${w}" d="M${x} ${y + 3}h3v-2h1v-1h1v1h1v2h3v1h-3v1h1v1h-4v-1h1v-1h-3z"/>`, kotak = (x: number, y: number, w: string) => `<path fill="${w}" d="M${x} ${y}h4v1h-3v3h-1zM${x + 9} ${y}h4v4h-1v-3h-3zM${x} ${y + 7}h1v3h3v1h-4zM${x + 12} ${y + 7}h1v4h-4v-1h3z"/>`, lampu = (x: number, y: number, w: string) => `<path fill="${w}" d="M${x} ${y}h11v5h-11z"/>`, damar = (x: number, y: number) => `<path fill="#c8762a" d="M${x + 2} ${y}h9v1h2v1h1v5h-1v1h-2v1h-9v-1h-1v-1h-1v-5h1v-1h1z"/><path fill="#ffc95e" d="M${x + 3} ${y + 1}h6v1h-6z"/>`, bom = (x: number, y: number) => `<path fill="#ff6a4a" d="M${x} ${y}h2v3h-2z"/>`
export const CARA6 = {
  '6.1': [g(kotak(2, 3, '#5fe39a') + jet(4, 6, '#b9b8c8') + `<path fill="#ffd766" d="M17 8h3v-2h1v1h1v1h1v1h-1v1h-1v1h-1v-2h-3z"/>` + damar(20, 4) + jet(23, 5, '#fff0b8')), g(lampu(3, 6, '#2fae6a') + `<path fill="#fff" d="M6 8h5v1h-5z"/>` + jet(20, 7) + `<path fill="#ffd766" d="M21 3h6v1h1v2h-1v-1h-6v1h-1v-2h1z"/>`), g(jet(3, 5, '#ff8a5c') + bom(7, 11) + `<path fill="#ffd766" d="M14 7h4v1h-4zM20 7h3v1h-3z"/>` + jet(24, 6) + `<path fill="#f2c230" d="M3 15h8v2h-8z"/>`)],
  '6.3': [g(`<path fill="#ff6a4a" d="M2 7h9v3h-9zM11 8h2v1h-2z"/><path fill="#6ff0dc" d="M18 5h2v1h-2zM23 5h2v1h-2zM17 7h1v3h-1zM25 7h1v3h-1zM18 11h2v1h-2zM23 11h2v1h-2z"/><path fill="#fff" d="M21 8h1v1h-1z"/>`), g(`<path fill="#f2eef2" d="M6 1h1v5h1v3h1v8h-5v-8h1v-3h1z"/><path fill="#5fe39a" d="M14 4h14v3h-14z"/><path fill="#ffb03a" d="M14 10h9v3h-9z"/><path fill="#5d5b74" d="M23 10h5v3h-5z"/>`), g(jet(4, 6, '#b9b8c8') + `<path fill="#5b4b60" d="M15 2h3v3h-3zM17 5h2v2h-2z"/>` + damar(20, 5))],
  '6.2': [g(lampu(3, 6, '#2fae6a') + `<path fill="#fff" d="M6 8h5v1h-5z"/>` + jet(20, 7) + `<path fill="#ffd766" d="M21 3h6v1h1v2h-1v-1h-6v1h-1v-2h1z"/>`), g(`<path fill="#ff3a22" d="M1 4h4v1h-4zM7 5h4v1h-4zM13 6h4v1h-4zM19 7h4v1h-4zM25 8h4v1h-4z"/>` + jet(12, 11) + `<path fill="#5dffa0" d="M23 14h5v-1h1v1h1v1h-1v1h-1v-1h-5z"/>`), g(`<path fill="#5b4b60" d="M18 1h9v3h2v4h-2v4h1v5h-10v-5h-1v-4h1v-4h-1z"/>` + jet(3, 8) + `<path fill="#8ff5bb" d="M13 11h3v1h-3z"/>`)],
}
