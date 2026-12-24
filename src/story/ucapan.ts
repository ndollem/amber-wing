// Apakah sebuah baris naskah sudah diucapkan di dalam cutscene. Tanpa DOM supaya bisa diperiksa di Node.
const plain = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N} ]+/gu, ' ').replace(/\s+/g, ' ').trim()
/** true kalau salah satu kalimat utuh di `line` (tiga kata atau lebih) terdengar di `spoken`. Tanda baca dan huruf besar diabaikan */
export function spokenIn(line: string, spoken: string[]) {
  const all = ` ${plain(spoken.join(' '))} `
  return line.split(/[.!?]+|\/\//).map(plain).some(s => s.split(' ').length >= 3 && all.includes(` ${s} `))
}
