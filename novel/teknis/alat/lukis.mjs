// Juru gambar: benda 3D -> garis dan bidang vektor dalam milimeter kertas.
// Yang tertutup dicari lewat peta kedalaman, jadi semua garis dan bidang yang keluar tetap vektor.
export const tambah = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], kurang = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], kali = (a, k) => [a[0] * k, a[1] * k, a[2] * k]
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], silang = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
export const satuan = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }, campur = (a, b, t) => a + (b - a) * t, campur3 = (a, b, t) => [campur(a[0], b[0], t), campur(a[1], b[1], t), campur(a[2], b[2], t)]
export const deret = (n, f) => Array.from({ length: n }, (_, i) => f(i, n > 1 ? i / (n - 1) : 0))
const TAU = Math.PI * 2

/** satu bagian bernama: bidang segitiga dengan normal halus, dan garis-garis di atasnya */
export class Bagian {
  constructor(id, warna, pilihan = {}) { Object.assign(this, { id, warna, pos: [], nrm: [], garis: [], siluet: 0.24 }, pilihan) }
  tiga(a, b, c, na, nb, nc) { this.pos.push(...a, ...b, ...c); this.nrm.push(...na, ...nb, ...nc) }
  /** permukaan dari fungsi s(u, v) -> titik. luar(p) = titik di sisi dalam, supaya normal menghadap keluar */
  kulit(s, [u0, u1, nu], [v0, v1, nv], dalam) {
    const e = 1e-4, T = [], N = []
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const u = campur(u0, u1, i / nu), v = campur(v0, v1, j / nv), p = s(u, v), du = (u1 - u0) * e, dv = (v1 - v0) * e
      const U = u + du > Math.max(u0, u1) ? kurang(p, s(u - du, v)) : kurang(s(u + du, v), p), V = j === nv ? kurang(p, s(u, v - dv)) : kurang(s(u, v + dv), p)
      let n = satuan(silang(U, V)); if (dalam && dot(n, kurang(p, dalam(p, u, v))) < 0) n = kali(n, -1); T.push(p); N.push(n)
    }
    const w = nu + 1; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * w + i, b = a + 1, c = a + w, d = c + 1; this.tiga(T[a], T[b], T[d], N[a], N[b], N[d]); this.tiga(T[a], T[d], T[c], N[a], N[d], N[c]) }
    return this
  }
  /** bidang datar cembung */
  bidang(q, n) { n ??= satuan(silang(kurang(q[1], q[0]), kurang(q[2], q[0]))); for (let i = 1; i < q.length - 1; i++) this.tiga(q[0], q[i], q[i + 1], n, n, n); return this }
  /** garis di permukaan. w = tebal mm */
  g(p, w = 0.13, o = {}) { if (p.length > 1) this.garis.push({ p, w, ...o }); return this }
  /** balok: dua poligon bertitik sama banyak */
  balok(A, B, w = 0.13) {
    const c = kali([...A, ...B].reduce(tambah), 1 / (2 * A.length)), muka = [[...A], [...B], ...A.map((_, i) => [A[i], A[(i + 1) % A.length], B[(i + 1) % A.length], B[i]])]
    for (const q of muka) { let n = satuan(silang(kurang(q[1], q[0]), kurang(q.at(-1), q[0]))); const m = kali(q.reduce(tambah), 1 / q.length); if (dot(n, kurang(m, c)) < 0) n = kali(n, -1); this.bidang(q, n) }
    if (w) { this.g([...A, A[0]], w); this.g([...B, B[0]], w); A.forEach((a, i) => this.g([a, B[i]], w)) } return this
  }
  kotak([x, y, z], [w, h, d], t = 0.13, putar = 0) {
    const k = Math.cos(putar), s = Math.sin(putar), q = Y => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + a * w / 2, y + (Y * h / 2) * k - (b * d / 2) * s, z + (Y * h / 2) * s + (b * d / 2) * k]); return this.balok(q(-1), q(1), t)
  }
  /** benda putar sepanjang sumbu. profil = [jarak di sumbu, jari-jari] */
  putar(asal, arah, profil, { n = 40, w = 0.16, cincin = [], tutup = true, a0 = 0, a1 = TAU, halus = false } = {}) {
    const d = satuan(arah), s = satuan(Math.abs(d[1]) > 0.9 ? silang(d, [1, 0, 0]) : silang(d, [0, 1, 0])), t = silang(s, d), P = (a, [l, r]) => tambah(tambah(asal, kali(d, l)), tambah(kali(s, Math.cos(a) * r), kali(t, Math.sin(a) * r)))
    for (let i = 0; i < profil.length - 1; i++) this.kulit((a, v) => P(a, [campur(profil[i][0], profil[i + 1][0], v), campur(profil[i][1], profil[i + 1][1], v)]), [a0, a1, n], [0, 1, 1], p => tambah(asal, kali(d, dot(kurang(p, asal), d))))
    const lingkar = q => deret(n + 1, (_, k) => P(campur(a0, a1, k), q))
    profil.forEach((q, i) => { if (q[1] > 1e-3 && (!halus || i === 0 || i === profil.length - 1)) this.g(lingkar(q), w) }); for (const q of cincin) this.g(lingkar(q), q[2] ?? 0.1)
    if (tutup && a1 - a0 > 6.28) for (const [i, arahN] of [[0, -1], [profil.length - 1, 1]]) if (profil[i][1] > 1e-3) this.bidang(lingkar(profil[i]).slice(0, -1), kali(d, arahN))
    this.P = P; return this
  }
  /** pipa mengikuti titik-titik */
  pipa(titik, r, { n = 10, w = 0, halus = 6 } = {}) {
    const p = halus > 1 ? lengkung(titik, halus) : titik, R = typeof r === 'function' ? r : () => r; let s0 = null
    const bingkai = p.map((q, i) => { const d = satuan(kurang(p[Math.min(p.length - 1, i + 1)], p[Math.max(0, i - 1)])); let s = s0 ? kurang(s0, kali(d, dot(s0, d))) : silang(d, Math.abs(d[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0]); s = s0 = satuan(s); return [q, s, silang(d, s), R(i / (p.length - 1))] })
    const T = bingkai.map(([q, s, t, k]) => deret(n + 1, (_, a) => { const g = tambah(kali(s, Math.cos(a * TAU)), kali(t, Math.sin(a * TAU))); return [tambah(q, kali(g, k)), g] }))
    for (let j = 0; j < T.length - 1; j++) for (let i = 0; i < n; i++) { const [a, b, c, d] = [T[j][i], T[j][i + 1], T[j + 1][i], T[j + 1][i + 1]]; this.tiga(a[0], b[0], d[0], a[1], b[1], d[1]); this.tiga(a[0], d[0], c[0], a[1], d[1], c[1]) }
    if (w) for (const c of [T[0], T.at(-1)]) this.g(c.map(q => q[0]), w)
    for (const [c, q] of [[T[0], p[0]], [T.at(-1), p.at(-1)]]) this.bidang(c.slice(0, -1).map(k => k[0]), satuan(kurang(q, c === T[0] ? p[1] : p.at(-2)))); return this
  }
}
/** kurva halus melalui semua titik (Catmull-Rom) */
export function lengkung(t, k = 8, tutup = false) {
  const n = t.length, at = i => tutup ? t[(i + n) % n] : t[Math.max(0, Math.min(n - 1, i))], o = []; if (n < 3) return t
  for (let i = 0; i < (tutup ? n : n - 1); i++) { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; for (let j = 0; j < k; j++) { const s = j / k; o.push(b.map((_, q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * s + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * s * s + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * s ** 3))) } } o.push(at(tutup ? 0 : n - 1)); return o
}
/** sudut pandang sejajar. maju = derajat ke arah depan dari samping persis; sisi -1 = dari kiri pesawat */
export function pandang({ maju = 0, atas = 0, sisi = -1, skala = 10, arah, atasan } = {}) {
  const a = maju * Math.PI / 180, p = atas * Math.PI / 180, C = arah ? satuan(arah) : [sisi * Math.cos(p) * Math.cos(a), Math.sin(p), -Math.cos(p) * Math.sin(a)], F = kali(C, -1), R = satuan(silang(F, atasan ?? [0, 1, 0])), U = silang(R, F)
  return { C, F, R, U, skala, ke: q => [dot(q, R) * skala, -dot(q, U) * skala], dalam: q => dot(q, F) }
}
/* garis paling tipis 0,088 mm = 0,25 pt, supaya tidak hilang di mesin cetak */
const PX = 16 // titik peta kedalaman per mm
export const TINGKAT = [0.66, 0.47, 0.29]
/** gambar semua bagian. Hasilnya daftar bidang dan garis dalam mm, dengan titik nol dunia di [0, 0] */
export function gambar(bagian, pandangan, { cahaya = [-0.42, 0.66, 0.62], isi = true, gelapkan = 1, px = PX, potong, tinta = '#1c2233', nada, tipis = 1, arsir = true, batas } = {}) {
  const Cs = [pandangan.C[0] + 1.3e-3, pandangan.C[1] + 0.9e-3, pandangan.C[2] + 1.7e-3] // digeser sedikit supaya siluet tidak hilang pada pandangan yang persis lurus
  const { R, U, C, skala } = pandangan, L = satuan(cahaya), k = skala * px; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9
  for (const b of bagian) for (let i = 0; i < b.pos.length; i += 3) { const q = [b.pos[i], b.pos[i + 1], b.pos[i + 2]], X = dot(q, R) * k, Y = -dot(q, U) * k; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y }
  x0 = Math.floor(x0) - 6; y0 = Math.floor(y0) - 6; const W = Math.ceil(x1) - x0 + 7, H = Math.ceil(y1) - y0 + 7
  const peta = () => ({ z: new Float32Array(W * H).fill(1e9), id: new Int16Array(W * H).fill(-1), s: new Float32Array(W * H).fill(1), a: new Float32Array(W * H), b: new Float32Array(W * H) }), padat = peta(), kaca = peta()
  bagian.forEach((b, no) => {
    const m = b.kaca ? kaca : padat, P = b.pos, N = b.nrm, jepit = b.jepit || potong ? p => (b.jepit?.(p) ?? false) || (!b.utuh && (potong?.(p) ?? false)) : null
    for (let i = 0; i < P.length; i += 9) {
      const X = [], Y = [], D = [], s = []; let muka = 0
      for (let j = 0; j < 9; j += 3) { const q = [P[i + j], P[i + j + 1], P[i + j + 2]], n = [N[i + j], N[i + j + 1], N[i + j + 2]]; X.push(dot(q, R) * k - x0); Y.push(-dot(q, U) * k - y0); D.push(-dot(q, C)); muka += dot(n, C); s.push([dot(n, R), dot(n, U), dot(n, C)]) }
      const blk = muka < 0 ? 1 : 0, luas = (X[1] - X[0]) * (Y[2] - Y[0]) - (X[2] - X[0]) * (Y[1] - Y[0]); if (Math.abs(luas) < 1e-6) continue
      const ax = Math.max(0, Math.floor(Math.min(...X))), bx = Math.min(W - 1, Math.ceil(Math.max(...X))), ay = Math.max(0, Math.floor(Math.min(...Y))), by = Math.min(H - 1, Math.ceil(Math.max(...Y)))
      for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
        const px_ = x + 0.5, py = y + 0.5, w1 = ((px_ - X[0]) * (Y[2] - Y[0]) - (X[2] - X[0]) * (py - Y[0])) / luas, w2 = ((X[1] - X[0]) * (py - Y[0]) - (px_ - X[0]) * (Y[1] - Y[0])) / luas, w0 = 1 - w1 - w2; if (w0 < -1e-4 || w1 < -1e-4 || w2 < -1e-4) continue
        const d = w0 * D[0] + w1 * D[1] + w2 * D[2], o = y * W + x; if (d >= m.z[o]) continue
        if (jepit && jepit([w0 * P[i] + w1 * P[i + 3] + w2 * P[i + 6], w0 * P[i + 1] + w1 * P[i + 4] + w2 * P[i + 7], w0 * P[i + 2] + w1 * P[i + 5] + w2 * P[i + 8]])) continue
        let n = [0, 1, 2].map(j => w0 * s[0][j] + w1 * s[1][j] + w2 * s[2][j]); const l = Math.hypot(...n) || 1, t = (n[0] * L[0] + n[1] * L[1] + n[2] * L[2]) / l * (n[2] < 0 ? -1 : 1)
        m.z[o] = d; { const c = Math.max(0.12, Math.abs(n[2] / l)) * Math.sign(n[2] || 1) * k; m.a[o] = n[0] / l / c; m.b[o] = -n[1] / l / c } m.id[o] = no * 2 + blk; m.s[o] = 0.5 + 0.5 * t
      }
    }
  })
  // bayangan sentuh: seberapa banyak tetangga yang lebih dekat ke mata
  const S = padat.s; if (isi) { const arahan = []; for (const r of [0.35, 0.8, 1.5]) for (let a = 0; a < 8; a++) arahan.push([Math.round(Math.cos(a * TAU / 8 + r) * r * px), Math.round(Math.sin(a * TAU / 8 + r) * r * px)])
    const S2 = new Float32Array(S); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const o = y * W + x; if (padat.id[o] < 0) continue; let t = 0; for (const [dx, dy] of arahan) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const d = padat.z[o] + padat.a[o] * dx + padat.b[o] * dy - padat.z[Y * W + X]; if (d > 0.06 && d < 4) t += Math.min(1, d / 0.35) } S2[o] = S[o] - gelapkan * 0.62 * t / arahan.length * 1.5 }
    // haluskan nada di dalam bagian yang sama
    const T = new Float32Array(S2); for (const [dx, dy] of [[1, 0], [0, 1]]) { T.set(S2); for (let y = 3; y < H - 3; y++) for (let x = 3; x < W - 3; x++) { const o = y * W + x, id = padat.id[o]; if (id < 0) continue; let a = 0, b = 0; for (let j = -3; j <= 3; j++) { const q = o + j * (dx + dy * W); if (padat.id[q] === id) { a += T[q]; b++ } } S2[o] = a / b } } S.set(S2) }
  const keluar = [], mm = p => [(p[0] + x0) / px, (p[1] + y0) / px]
  // bidang: dasar tiap bagian, lalu bidang yang makin gelap di atasnya
  const isiPeta = (m, pilih, op) => { const kotak = new Map(); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const o = y * W + x, id = m.id[o]; if (id < 0 || (m === kaca && m.z[o] > padat.z[o])) continue; let q = kotak.get(id); if (!q) kotak.set(id, q = [x, y, x, y]); if (x < q[0]) q[0] = x; if (x > q[2]) q[2] = x; if (y > q[3]) q[3] = y }
    for (const [id, q] of [...kotak].sort((a, b) => a[0] - b[0])) { const b = bagian[id >> 1]; if (b.tanpaIsi) continue; const w = nada ? nada(b) : b.warna, dlm = id & 1 && !b.duaMuka, dasar = dlm ? redup(w, 0.78) : w
      keluar.push({ t: 'isi', d: lingkaran(m, W, H, q, o => m.id[o] === id && (m !== kaca || m.z[o] <= padat.z[o]), 1, px).map(l => l.map(mm)), warna: dasar, op, tepi: op ? 0 : 0.1 })
      if (pilih && !b.rata) TINGKAT.forEach((batas, i) => { const d = lingkaran(m, W, H, q, o => m.id[o] === id && m.s[o] + (b.terang ?? 0) < batas - (dlm ? -0.06 : 0), 4, px); if (d.length) keluar.push({ t: 'isi', d: d.map(l => l.map(mm)), warna: redup(dasar, [0.87, 0.72, 0.55][i]) }) }) } }
  if (isi) { isiPeta(padat, true); isiPeta(kaca, false, 0.28) }
  for (const b of bagian) if (b.huruf && isi !== null) { const at = b.huruf.flat(2)[0]; if (at && b.sisiX * C[0] > 0) for (const h of b.huruf) keluar.push({ t: 'isi', d: h.map(l => l.map(pandangan.ke)), warna: nada ? tinta : b.warna }) }
  // garis: siluet permukaan halus, lalu garis yang ditentukan
  const garis = [], lihat = (q, kc, o) => { const X = dot(q, R) * k - x0, Y = -dot(q, U) * k - y0, d = -dot(q, C), xi = Math.floor(X), yi = Math.floor(Y); if (xi < 1 || yi < 1 || xi >= W - 1 || yi >= H - 1) return true; let jauh = -1e9; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const z = padat.z[(yi + j) * W + xi + i]; if (z > jauh) jauh = z } if (d > jauh + 0.035) return false; return !o.gelap || S[yi * W + xi] < o.gelap }
  bagian.forEach((b, no) => {
    const daftar = [...b.garis]; if (b.siluet) { const P = b.pos, N = b.nrm, seg = []
      for (let i = 0; i < P.length; i += 9) { const f = [0, 3, 6].map(j => N[i + j] * Cs[0] + N[i + j + 1] * Cs[1] + N[i + j + 2] * Cs[2]); if (Math.max(...f) - Math.min(...f) < 1e-5 || Math.max(...f) < 0 || Math.min(...f) > 0) continue
        const t = []; for (const [a, c] of [[0, 1], [1, 2], [2, 0]]) if ((f[a] < 0) !== (f[c] < 0)) { const r = f[a] / (f[a] - f[c]), A = i + a * 3, B = i + c * 3; t.push([0, 1, 2].map(j => campur(P[A + j], P[B + j], r))) } if (t.length === 2) seg.push(t) }
      for (const p of rangkai(seg, 1e-4)) daftar.push({ p, w: b.siluet, siluet: true }) }
    const jepit = b.jepit || potong ? p => (b.jepit?.(p) ?? false) || (!b.utuh && (potong?.(p) ?? false)) : null
    for (const o of daftar) { if (o.gelap && !arsir) continue; let kini = [], tutup = []; const habis = () => { if (kini.length > 1) garis.push({ t: 'garis', p: kini, w: Math.max(0.088, o.w * tipis), warna: o.warna ?? b.tinta ?? tinta, putus: o.putus }); kini = [] }, habisT = () => { if (tutup.length > 1) garis.push({ t: 'garis', p: tutup, w: o.tembus * tipis, warna: o.warna ?? tinta, putus: [0.9, 0.5] }); tutup = [] }
      let lalu = null; for (let i = 0; i < o.p.length - 1; i++) { const a = o.p[i], c = o.p[i + 1], A = pandangan.ke(a), B = pandangan.ke(c), n = Math.max(1, Math.ceil(Math.hypot(A[0] - B[0], A[1] - B[1]) * px / 1.3))
        for (let j = i ? 1 : 0; j <= n; j++) { const q = campur3(a, c, j / n), ada = !(jepit && !o.utuh && jepit(q)), ya = ada && lihat(q, b.kaca, o), m = pandangan.ke(q); if (ya) { kini.push(m); habisT() } else { habis(); if (o.tembus && ada) tutup.push(m) } } } habis(); habisT() }
  })
  for (const g of garis) { g.p = ringkas(g.p, 0.012); if (panjang(g.p) > 0.12) keluar.push(g) }
  if (batas) keluar.push(...garisBatas(padat, W, H, bagian, { ...batas, px, skala, tinta, tipis }).map(g => ({ ...g, p: g.p.map(mm) })))
  /** nama bagian yang terlihat di titik dunia q */
  const siapa = q => { const X = Math.floor(dot(q, R) * k - x0), Y = Math.floor(-dot(q, U) * k - y0), o = Y * W + X; if (X < 0 || Y < 0 || X >= W || Y >= H) return null; if (kaca.id[o] >= 0 && kaca.z[o] < padat.z[o]) { const a = bagian[kaca.id[o] >> 1].id, c = padat.id[o] < 0 ? null : bagian[padat.id[o] >> 1].id; return [a, c] } return padat.id[o] < 0 ? null : [bagian[padat.id[o] >> 1].id] }
  const cari = (ids, q, hindar) => { const mau = new Uint8Array(bagian.length); bagian.forEach((b, i) => { if (ids.includes(b.id)) mau[i] = 1 }); const Q = q && pandangan.ke(q).map((v, i) => v * px - (i ? y0 : x0)), L0 = Math.round(px * 0.7); let t = -1e9, di = null
    const ya = o => padat.id[o] >= 0 && mau[padat.id[o] >> 1] || kaca.id[o] >= 0 && kaca.z[o] < padat.z[o] && mau[kaca.id[o] >> 1], lompat = Math.max(1, Math.round(px / 6))
    for (let y = 2; y < H - 2; y += lompat) for (let x = 2; x < W - 2; x += lompat) { if (!ya(y * W + x)) continue; let r = 0; for (const k of [0.15, 0.3, 0.6, 1]) { const d = Math.max(1, Math.round(L0 * k)); if ([[d, 0], [-d, 0], [0, d], [0, -d]].every(([i, j]) => x + i >= 0 && x + i < W && y + j >= 0 && y + j < H && ya((y + j) * W + x + i))) r = k; else break } const n = r * 3 - (Q ? Math.hypot(x - Q[0], y - Q[1]) / px * 0.9 : 0) - (hindar && Math.abs((x + x0) / px - hindar) < 5 ? 2 + 1.6 * (5 - Math.abs((x + x0) / px - hindar)) : 0); if (n > t) { t = n; di = [(x + x0) / px, (y + y0) / px] } } return di }
  const isiDi = (a, b) => { const X = Math.round(a * px - x0), Y = Math.round(b * px - y0); return X >= 0 && Y >= 0 && X < W && Y < H && (padat.id[Y * W + X] >= 0 || kaca.id[Y * W + X] >= 0) }
  return { isi: keluar, siapa, cari, isiDi, kotak: [x0 / px, y0 / px, (x0 + W) / px, (y0 + H) / px], pandangan }
}
const panjang = p => p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0)
/** warna ke arah tinta ungu tua */
export const redup = (hex, k) => { const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)), g = [34, 30, 58]; return '#' + c.map((v, i) => Math.round(g[i] + (v - g[i]) * k).toString(16).padStart(2, '0')).join('') }
export const pudar = (hex, k, ke = [250, 245, 232]) => '#' + [1, 3, 5].map((i, j) => Math.round(campur(parseInt(hex.slice(i, i + 2), 16), ke[j], k)).toString(16).padStart(2, '0')).join('')
function rangkai(seg, teliti) {
  const kunci = p => p.map(v => Math.round(v / teliti)).join(), ujung = new Map(); seg.forEach((s, i) => s.forEach((p, j) => { const q = kunci(p); (ujung.get(q) ?? ujung.set(q, []).get(q)).push([i, j]) })); const pakai = new Uint8Array(seg.length), hasil = []
  seg.forEach((s, i) => { if (pakai[i]) return; pakai[i] = 1; const jalur = [...s]; for (const balik of [0, 1]) { if (balik) jalur.reverse(); for (;;) { const t = (ujung.get(kunci(jalur.at(-1))) ?? []).find(([a]) => !pakai[a]); if (!t) break; pakai[t[0]] = 1; jalur.push(seg[t[0]][1 - t[1]]) } } hasil.push(jalur) }); return hasil
}
/** sederhanakan garis (Douglas-Peucker) */
export function ringkas(p, e) {
  if (p.length < 3) return p; const simpan = new Uint8Array(p.length); simpan[0] = simpan[p.length - 1] = 1; const tumpuk = [[0, p.length - 1]]
  while (tumpuk.length) { const [a, b] = tumpuk.pop(), A = p[a], B = p[b], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy); let m = 0, k = -1; for (let i = a + 1; i < b; i++) { const d = l < 1e-9 ? Math.hypot(p[i][0] - A[0], p[i][1] - A[1]) : Math.abs((p[i][0] - A[0]) * dy - (p[i][1] - A[1]) * dx) / l; if (d > m) { m = d; k = i } } if (m > e) { simpan[k] = 1; tumpuk.push([a, k], [k, b]) } }
  return p.filter((_, i) => simpan[i])
}
/** batas daerah di peta titik menjadi lingkaran tertutup */
function lingkaran(m, W, H, [ax, ay, bx, by], ya, halus, px) {
  const w = bx - ax + 3, h = by - ay + 3, isi = new Uint8Array(w * h); let ada = 0; for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) if (ya(y * W + x)) { isi[(y - ay + 1) * w + x - ax + 1] = 1; ada++ } if (ada < 6) return []
  // tepi berarah: daerah selalu di kanan
  const lanjut = new Map(), taruh = (a, b) => { const q = lanjut.get(a); q ? q.push(b) : lanjut.set(a, [b]) }, W1 = w + 1
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (!isi[y * w + x]) continue; const o = y * W1 + x; if (!isi[(y - 1) * w + x]) taruh(o, o + 1); if (!isi[y * w + x + 1]) taruh(o + 1, o + W1 + 1); if (!isi[(y + 1) * w + x]) taruh(o + W1 + 1, o + W1); if (!isi[y * w + x - 1]) taruh(o + W1, o) }
  const hasil = []; for (const [awal] of lanjut) { let q = lanjut.get(awal); while (q.length) { const jalur = [awal]; let kini = q.pop(); while (kini !== awal) { jalur.push(kini); const n = lanjut.get(kini); if (!n?.length) break; kini = n.pop() } let t = jalur.map(o => [(o % W1) + ax - 1, Math.floor(o / W1) + ay - 1]), luas = 0; t.forEach((a, i) => { const b = t[(i + 1) % t.length]; luas += a[0] * b[1] - b[0] * a[1] }); if (Math.abs(luas) / 2 < 0.035 * px * px * (halus > 1 ? 1.6 : 0.3)) continue
    for (let s = 0; s < halus; s++) t = t.map((b, i) => { const a = t[(i + t.length - 1) % t.length], c = t[(i + 1) % t.length]; return [(a[0] + 2 * b[0] + c[0]) / 4, (a[1] + 2 * b[1] + c[1]) / 4] }); t.push(t[0]); t = ringkas(t, 0.45); if (t.length > 3) hasil.push(t) } } return hasil
}

/** garis di semua batas yang terlihat: antarbagian, dan lompatan jarak di dalam satu bagian. Dihitung dari peta kedalaman, jadi pertemuan dua benda selalu bergaris */
function garisBatas(m, W, H, bagian, { px, skala, tinta, tipis, w = 0.15, ws = 0.26, lompat = 0.55 }) {
  const V = W + 1, tetangga = new Map(), kelas = new Map(), ambang = lompat / skala, tambahSisi = (a, b, k) => { for (const [p, q] of [[a, b], [b, a]]) { const t = tetangga.get(p); t ? t.push(q) : tetangga.set(p, [q]) } kelas.set(a < b ? a * 4 + (b - a === 1 ? 0 : 1) : b * 4 + (a - b === 1 ? 0 : 1), k) }, kunci = (a, b) => { const c = Math.min(a, b); return c * 4 + (Math.abs(a - b) === 1 ? 0 : 1) }
  const beda = (o, q, mendatar) => { const a = m.id[o], b = m.id[q]; if (a < 0 && b < 0) return 0; if (a < 0 || b < 0) return 2; const g = mendatar ? [m.a[o], -m.a[q]] : [m.b[o], -m.b[q]], d = m.z[q] - m.z[o], h = d > 0 ? d - Math.min(Math.abs(g[0]), 6 / skala / px) * 2.2 : -d - Math.min(Math.abs(g[1]), 6 / skala / px) * 2.2; if (h > ambang) return h > ambang * 3 ? 2 : 1; if (a === b) return 0; const A = bagian[a >> 1], B = bagian[b >> 1]; if (A === B || A.satu && A.satu === B.satu) return 0; return A.tepiHalus || B.tepiHalus ? 3 : 1 }
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const o = y * W + x; let k = beda(o, o + 1, true); if (k) tambahSisi(y * V + x + 1, (y + 1) * V + x + 1, k); k = beda(o, o + W, false); if (k) tambahSisi((y + 1) * V + x, (y + 1) * V + x + 1, k) }
  const pakai = new Set(), hasil = [], telusur = (a, b) => { const k0 = kelas.get(kunci(a, b)), j = [a, b]; pakai.add(kunci(a, b)); for (;;) { const t = tetangga.get(j.at(-1)); if (t.length !== 2) break; const n = t[0] === j.at(-2) ? t[1] : t[0], k = kunci(j.at(-1), n); if (pakai.has(k) || kelas.get(k) !== k0) break; pakai.add(k); j.push(n) } return [j, k0] }
  const jadi = ([j, k]) => { let p = j.map(v => [v % V, Math.floor(v / V)]); const tutup = j[0] === j.at(-1) && j.length > 3; if (p.length < px * 0.28) return; for (let s = 0; s < 6; s++) p = p.map((b, i) => { if (!tutup && (i === 0 || i === p.length - 1)) return b; const a = p[i ? i - 1 : p.length - 2], c = p[i < p.length - 1 ? i + 1 : 1]; return [(a[0] + 2 * b[0] + c[0]) / 4, (a[1] + 2 * b[1] + c[1]) / 4] }); hasil.push({ t: 'garis', p: ringkas(p, 0.5), w: Math.max(0.088, (k === 2 ? ws : k === 3 ? 0.1 : w) * tipis), warna: tinta }) }
  for (const [a, t] of tetangga) if (t.length !== 2 || kelas.get(kunci(a, t[0])) !== kelas.get(kunci(a, t[1]))) for (const b of t) if (!pakai.has(kunci(a, b))) jadi(telusur(a, b))
  for (const [a, t] of tetangga) for (const b of t) if (!pakai.has(kunci(a, b))) jadi(telusur(a, b)); return hasil
}
