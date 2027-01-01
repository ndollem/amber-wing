// Penunjuk bernomor: garis ditarik dari bagian yang dimaksud ke angka di luar gambar, dan tiap ujungnya diperiksa.
export function penunjuk(lembar, G, [ox, oy], daftar, { kertas = lembar.warnaKertas ?? '#f7f0de', pt = 7.5, huruf = 'tebal', jarak = 3.4 } = {}) {
  const ada = [], keluar = []
  for (const q of daftar) {
    const a = G.pandangan.ke(q.di), A = [a[0] + ox, a[1] + oy], s = G.siapa(q.di); const mau = [].concat(q.id)
    if (!s || !s.some(x => mau.includes(x))) lembar.masalah.push(`penunjuk ${q.no} (${mau}) jatuh di ${s}`)
    const B = q.ke; for (const b of ada) if (Math.hypot(b[0] - B[0], b[1] - B[1]) < jarak) lembar.masalah.push(`angka ${q.no} dan ${b[2]} berdekatan`); ada.push([...B, q.no]); keluar.push([A, B, q])
  }
  const silangan = (p, q) => { const f = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); return f(p[0], p[1], q[0]) * f(p[0], p[1], q[1]) < 0 && f(q[0], q[1], p[0]) * f(q[0], q[1], p[1]) < 0 }
  keluar.forEach((p, i) => keluar.slice(i + 1).forEach(q => { if (silangan(p, q)) lembar.masalah.push(`garis ${p[2].no} dan ${q[2].no} bersilangan`) }))
  for (const [A, B] of keluar) { const l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, e = [B[0] - (B[0] - A[0]) / l * 2.1, B[1] - (B[1] - A[1]) / l * 2.1]; lembar.garis([A, e], 0.5, { warna: kertas }); lembar.garis([A, e], 0.16); lembar.lingkar(...A, 0.52, { isi: kertas }); lembar.lingkar(...A, 0.34, { isi: lembar.tinta }) }
  for (const [, B, q] of keluar) { lembar.lingkar(...B, 1.95, { isi: kertas }); lembar.teks(String(q.no), B[0], B[1] + pt * 0.3528 * 0.35, pt, { f: huruf, rata: 'tengah' }) }
}
