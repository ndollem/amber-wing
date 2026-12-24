// Alat gambar konsep: bentuk organik dari titik-titik halus, dua nada warna, garis tepi yang menyatu.
const C = { ink: '#3b2434', skin: '#e0a070', skinS: '#b8705a', blush: '#d88a64', hair: '#4a3648', hairS: '#33243a', hairL: '#66505f', white: '#fbf1e4', whiteS: '#cbb3b8', iris: '#33191f', irisL: '#7d4634', suit: '#7b7894', suitS: '#55526f', suitL: '#9a97b0', red: '#d9402b', redS: '#96283a', gold: '#f0b94a', boot: '#4a3340', bootS: '#30212f', glove: '#a9744f', gloveS: '#7b4c42' }
// garis tepi mengikuti warna bidangnya: cokelat hangat di kulit, ungu tua di baju
const INK = { [C.skin]: '#8f4f3e', [C.suit]: '#403b5e', [C.red]: '#701d2e', [C.gold]: '#8a5427', [C.boot]: '#25182a', [C.glove]: '#5f3832', [C.hair]: '#231829', '#ecd9b6': '#7d5f58', '#8a5440': '#472729', '#a4653f': '#4f2c2a', '#f2a93c': '#8a4a22', '#b0855c': '#5b3d36' }
const f = n => Math.round(n * 100) / 100
/** kurva halus melewati titik; titik ke-3 = 1 berarti sudut tajam */
function curve(p, closed = true, k = 0.5) {
  const n = p.length, at = i => closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]
  let d = `M${f(p[0][0])} ${f(p[0][1])}`
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2), t = k / 1.5, L = Math.hypot(c[0] - b[0], c[1] - b[1])
    const tan = (u, v, w) => { const x = w[0] - u[0], y = w[1] - u[1], l = Math.hypot(x, y) || 1; return [x / l * L * t, y / l * L * t] }
    const s = b[2] ? [0, 0] : tan(a, b, c), q = c[2] ? [0, 0] : tan(b, c, e)
    d += `C${f(b[0] + s[0])} ${f(b[1] + s[1])} ${f(c[0] - q[0])} ${f(c[1] - q[1])} ${f(c[0])} ${f(c[1])}`
  }
  return d + (closed ? 'Z' : '')
}
/** gumpal rambut: pangkal bulat, badan penuh, ujung lancip yang melengkung */
function lock(x0, y0, x1, y1, w, bend = 0) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, A = [], B = [], N = 7
  for (let i = 0; i < N; i++) { const t = i / N, b = Math.sin(t * Math.PI) * bend * (1 - 0.25 * t), x = x0 + dx * t + nx * b, y = y0 + dy * t + ny * b, r = w / 2 * (1 - t) ** 0.62 * (0.8 + 0.55 * t); A.push([x + nx * r, y + ny * r]); B.unshift([x - nx * r, y - ny * r]) }
  return curve([...A, [x1, y1, 1], ...B], true, 0.5)
}
let uid = 0
const path = (d, fill, o = {}) => `<path d="${d}" fill="${fill}"${o.s ? ` stroke="${o.s}" stroke-width="${o.w ?? 3}" stroke-linejoin="round" stroke-linecap="round"` : ''}${o.x ?? ''}/>`
const line = (p, w = 1.8, s = C.ink, k = 0.5) => `<path d="${curve(p, false, k)}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
/** bentuk dua nada: dasar, bayangan yang terpotong di dalamnya, lalu garis tepi */
function form(d, base, shades = [], w = 1.8, extra = '') { const id = 'c' + ++uid; return `<clipPath id="${id}"><path d="${d}"/></clipPath>${path(d, base)}<g clip-path="url(#${id})">${shades.map(([q, c]) => path(q, c)).join('')}${extra}</g>${w ? path(d, 'none', { s: INK[base] ?? C.ink, w }) : ''}` }
/** gabungan beberapa bentuk: satu garis tepi luar saja */
function union(ds, base, w = 1.8) { return ds.map(d => path(d, INK[base] ?? C.ink, { s: INK[base] ?? C.ink, w: w * 2 })).join('') + ds.map(d => path(d, base)).join('') }
const g = (s, x = 0, y = 0, k = 1, r = 0, fx = 1) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${r}) scale(${k * fx} ${k})">${s}</g>`

/** gumpal rambut utuh: lancip di belahan, penuh di tengah, lancip di ujung, dengan sisi teduh sendiri */
function leaf(x0, y0, x1, y1, w, bend = 0) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, A = [], B = [], N = 8
  for (let i = 0; i < N; i++) { const t = i / N, b = Math.sin(t * Math.PI) * bend, x = x0 + dx * t + nx * b, y = y0 + dy * t + ny * b, r = w / 2 * (0.3 * (1 - t) + Math.sin(Math.PI * Math.min(1, 0.06 + 0.94 * t) ** 0.85) ** 0.85); A.push([x + nx * r, y + ny * r]); B.unshift([x - nx * r, y - ny * r]) }
  return curve([...A, [x1, y1, 1], ...B], true, 0.5)
}
const chunk = (x0, y0, x1, y1, w, bend = 0, sx = 0.3, sy = 0.16) => form(leaf(x0, y0, x1, y1, w, bend), C.hair, [[leaf(x0 + w * sx, y0 + w * sy, x1 + w * sx, y1 + w * sy, w, bend), C.hairS]], 1.7)
/** lipatan kain: goresan bayangan yang meruncing */
const crease = (x0, y0, x1, y1, w = 9, bend = 0, col = '#696682') => path(leaf(x0, y0, x1, y1, w * 0.85, bend), col)
/** mata sederhana: iris gelap hampir satu warna, satu titik cahaya kecil, garis atas saja */
function eye(x, y, w, h, o = {}) {
  const { open = 1, low = 1, tilt = 0, gx = 0, gy = 0, out = 1, r = 0.33 } = o, T = -h * 0.54 * open, B = h * 0.44 * low, L = -w / 2, R = w / 2, id = 'e' + ++uid
  const top = [[L * out, h * 0.06], [L * 0.6 * out, T * 0.76], [0, T], [R * 0.62 * out, T * 0.8], [R * out, h * 0.02]], shape = curve([...top, [R * 0.62 * out, B * 0.82], [0, B], [L * 0.62 * out, B * 0.82]], true, 0.5), ry = h * 0.42, rx = w * r
  const lid = curve([[L * out, h * 0.1], [L * 0.6 * out, T * 0.76 - h * 0.05], [0, T - h * 0.09], [R * 0.62 * out, T * 0.8 - h * 0.09], [R * 1.03 * out, h * 0.04], [R * 0.6 * out, T * 0.78 + h * 0.05], [0, T + h * 0.04], [L * 0.6 * out, T * 0.74 + h * 0.03]], true, 0.5)
  return g(`<clipPath id="${id}"><path d="${shape}"/></clipPath>${path(shape, C.white)}<g clip-path="url(#${id})"><ellipse cx="${f(gx)}" cy="${f(gy - h * 0.03)}" rx="${f(rx)}" ry="${f(ry)}" fill="#3b2329"/><ellipse cx="${f(gx)}" cy="${f(gy + h * 0.16)}" rx="${f(rx * 0.62)}" ry="${f(ry * 0.36)}" fill="#54322f"/></g><circle cx="${f(gx - rx * 0.34)}" cy="${f(gy - h * 0.17)}" r="${f(h * 0.065)}" fill="#fff8ec"/>${path(lid, '#35202b')}${line([[R * 0.5 * out, B * 0.92], [0, B + 1], [L * 0.35 * out, B * 0.96]], 1.4, C.skinS)}`, x, y, 1, tilt * out)
}
const brow = (x, y, w, th, a, arch, out) => { const p = [[-w / 2 * out, 0], [-w * 0.12 * out, -arch * 0.8], [w * 0.2 * out, -arch], [w / 2 * out, arch * 0.1, 1], [w * 0.18 * out, -arch + th * 0.75], [-w * 0.14 * out, -arch * 0.75 + th], [-w * 0.46 * out, th * 0.9]]; return g(path(curve(p), C.hairS), x, y, 1, a * out) }
module.exports = { C, curve, lock, path, line, form, union, leaf, chunk, crease, INK, g, eye, brow, f }
