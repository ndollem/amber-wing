// Dari angka game ke permukaan halus. Semua ukuran luar berasal dari model/*.json.
import { lengkung, campur, deret } from './lukis.mjs'
export const DEG = Math.PI / 180
/** cincin penampang game -> pusat, setengah lebar, setengah tinggi, pangkat (kotak atau bulat) */
export function bacaCincin(r, pangkat = 1) { const n = r.length, xs = r.map(p => p[0]), ys = r.map(p => p[1]), x = (Math.max(...xs) + Math.min(...xs)) / 2, y = (Math.max(...ys) + Math.min(...ys)) / 2, a = Math.min(...deret(n, i => Math.abs(Math.sin((i + 0.5) / n * 2 * Math.PI)))), b = Math.max(...deret(n, i => Math.abs(Math.sin((i + 0.5) / n * 2 * Math.PI)))); return { z: r[0][2], x, y, w: (Math.max(...xs) - Math.min(...xs)) / 2 / Math.sqrt(1 - a * a) ** pangkat, h: (Math.max(...ys) - Math.min(...ys)) / 2 / b ** pangkat } }
/** penampang halus di sembarang z, melewati semua cincin asli */
export function profil(cincin, pangkat = 1) {
  const q = cincin.map(c => bacaCincin(c, pangkat)), rapat = lengkung(q.map(c => [c.z, c.x, c.y, c.w, c.h]), 40), z0 = q[0].z, z1 = q.at(-1).z
  const di = z => { z = Math.max(z0, Math.min(z1, z)); let a = 0, b = rapat.length - 1; while (b - a > 1) { const m = (a + b) >> 1; rapat[m][0] <= z ? a = m : b = m } const A = rapat[a], B = rapat[b], t = B[0] === A[0] ? 0 : (z - A[0]) / (B[0] - A[0]); return { z, x: campur(A[1], B[1], t), y: campur(A[2], B[2], t), w: campur(A[3], B[3], t), h: campur(A[4], B[4], t) } }
  const pk = v => Math.sign(v) * Math.abs(v) ** pangkat
  /** titik di kulit: sudut derajat (0 = kanan, 90 = atas, 180 = kiri), z, dan seberapa dalam dari kulit */
  const titik = (sudut, z, dalam = 0) => { const c = di(z), a = sudut * DEG; return [c.x + pk(Math.cos(a)) * (c.w - dalam), c.y + pk(Math.sin(a)) * (c.h - dalam), z] }
  const sudut = p => { const c = di(p[2]); let a = Math.atan2((p[1] - c.y) / c.h, (p[0] - c.x) / c.w) / DEG; return a < 0 ? a + 360 : a }
  /** < 1 = di dalam */
  const jauh = p => { const c = di(p[2]), e = 2 / pangkat; return Math.abs((p[0] - c.x) / c.w) ** e + Math.abs((p[1] - c.y) / c.h) ** e }
  return { di, titik, sudut, jauh, z0, z1, asli: q, cek: () => Math.max(...cincin.flat().map(p => Math.abs(jauh(p) - 1))) }
}
export const diPoligon = (p, [x, y]) => { let d = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) d = !d; return d }
/** rapatkan sisi poligon supaya mengikuti lengkung kulit */
export const rapatkan = (p, n = 14) => [...p.flatMap((a, i) => { const b = p[(i + 1) % p.length]; return deret(n, j => [campur(a[0], b[0], j / n), campur(a[1], b[1], j / n)]) }), p[0]]
