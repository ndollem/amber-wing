// Alat gambar konsep: bentuk organik dari titik-titik halus, dua nada warna, garis tepi yang menyatu.
const C = { ink: '#3b2434', skin: '#e0a070', skinS: '#b8705a', blush: '#d88a64', hair: '#3a2a3c', hairS: '#271b2e', hairL: '#5d4456', white: '#fbf1e4', whiteS: '#cbb3b8', iris: '#33191f', irisL: '#7d4634', suit: '#7b7894', suitS: '#55526f', suitL: '#9a97b0', red: '#d9402b', redS: '#96283a', gold: '#f0b94a', boot: '#4a3340', bootS: '#30212f', glove: '#a9744f', gloveS: '#7b4c42' }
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
const line = (p, w = 3, s = C.ink, k = 0.5) => `<path d="${curve(p, false, k)}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
/** bentuk dua nada: dasar, bayangan yang terpotong di dalamnya, lalu garis tepi */
function form(d, base, shades = [], w = 3, extra = '') { const id = 'c' + ++uid; return `<clipPath id="${id}"><path d="${d}"/></clipPath>${path(d, base)}<g clip-path="url(#${id})">${shades.map(([q, c]) => path(q, c)).join('')}${extra}</g>${w ? path(d, 'none', { s: C.ink, w }) : ''}` }
/** gabungan beberapa bentuk: satu garis tepi luar saja */
function union(ds, base, w = 3) { return ds.map(d => path(d, C.ink, { s: C.ink, w: w * 2 })).join('') + ds.map(d => path(d, base)).join('') }
const g = (s, x = 0, y = 0, k = 1, r = 0, fx = 1) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${r}) scale(${k * fx} ${k})">${s}</g>`

/** mata: iris besar menyentuh kedua kelopak, bulu mata atas tebal, satu titik cahaya */
function eye(x, y, w, h, o = {}) {
  const { open = 1, low = 1, tilt = 0, gx = 0, gy = 0, out = 1, r = 0.36, closed = 0 } = o, T = -h * 0.56 * open, B = h * 0.44 * low
  const L = -w / 2, R = w / 2
  if (closed) return g(line([[L, closed * 3], [0, -closed * h * 0.3], [R, closed * 3]], h * 0.13), x, y, 1, tilt * out)
  const top = [[L * out, h * 0.1], [L * 0.62 * out, T * 0.72], [0, T], [R * 0.66 * out, T * 0.78], [R * out, 0]], bot = [[R * 0.62 * out, B * 0.8], [0, B], [L * 0.6 * out, B * 0.82]]
  const shape = curve([[...top[0], 1], ...top.slice(1, 4), [...top[4], 1], ...bot], true, 0.52), id = 'e' + ++uid, ir = h * r * 1.06, ix = w * r
  const lash = curve([[L * out * 1.0, h * 0.13, 1], [L * 0.64 * out, T * 0.72 - h * 0.09], [0, T - h * 0.15], [R * 0.68 * out, T * 0.8 - h * 0.17], [R * 1.17 * out, -h * 0.05, 1], [R * 0.9 * out, -h * 0.02], [R * 0.6 * out, T * 0.72 + h * 0.03], [0, T + h * 0.02], [L * 0.6 * out, T * 0.66 + h * 0.03]], true, 0.5)
  return g(`<clipPath id="${id}"><path d="${shape}"/></clipPath>${path(shape, C.white)}<g clip-path="url(#${id})"><path d="${shape}" fill="${C.whiteS}" transform="translate(0 ${f(-h * (0.66 + 0.1 * open))})"/><ellipse cx="${f(gx)}" cy="${f(gy - h * 0.05)}" rx="${f(ix)}" ry="${f(ir * 1.22)}" fill="${C.iris}"/><ellipse cx="${f(gx)}" cy="${f(gy + ir * 0.5)}" rx="${f(ix * 0.66)}" ry="${f(ir * 0.5)}" fill="${C.irisL}"/><ellipse cx="${f(gx)}" cy="${f(gy - h * 0.02)}" rx="${f(ix * 0.42)}" ry="${f(ir * 0.52)}" fill="#1d0f16"/></g><ellipse cx="${f(gx - ix * 0.36)}" cy="${f(gy - ir * 0.42)}" rx="${f(ix * 0.3)}" ry="${f(ir * 0.33)}" fill="#fff8ec"/>${path(lash, C.ink)}${line([[R * 0.62 * out, B * 0.86], [0, B + 0.5], [L * 0.35 * out, B * 0.94]], h * 0.045, C.skinS)}`, x, y, 1, tilt * out)
}
const brow = (x, y, w, th, a, arch, out) => { const p = [[-w / 2 * out, 0], [-w * 0.12 * out, -arch * 0.8], [w * 0.2 * out, -arch], [w / 2 * out, arch * 0.1, 1], [w * 0.18 * out, -arch + th * 0.75], [-w * 0.14 * out, -arch * 0.75 + th], [-w * 0.46 * out, th * 0.9]]; return g(path(curve(p), C.hairS), x, y, 1, a * out) }
module.exports = { C, curve, lock, path, line, form, union, g, eye, brow, f }
