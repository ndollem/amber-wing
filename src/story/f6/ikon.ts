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
