// Menentukan letak bangunan di peta: desa di pesisir landai, kota, mercusuar di tanjung, kincir di bukit, radar di puncak, kapal di teluk.
// Murni data dan selalu sama tiap kali dimuat; bentuknya ada di gambar.ts.
export const KINDS = ['rumah', 'gedung', 'gudang', 'tangki', 'mercusuar', 'radar', 'kincir', 'kapal', 'hanggar', 'menara'] as const
export type Kind = (typeof KINDS)[number]
export interface Place { x: number; y: number; z: number; yaw: number; size: number; seed: number }
export type Places = Record<Kind, Place[]>

/** radius lahan yang dibersihkan dari pohon (satuan dunia) */
const CLEAR: Record<Kind, number> = { rumah: 26, gedung: 34, gudang: 34, tangki: 18, mercusuar: 30, radar: 42, kincir: 24, kapal: 0, hanggar: 0, menara: 0 }

/** ok = boleh membangun di sini. tetap = bangunan yang letaknya sudah ditentukan */
export interface Aturan { /** kampung pertama dicari di sini dulu */ utama?: { n: number; di: (x: number, z: number) => boolean }; ok?: (x: number, z: number, kind: Kind) => boolean; tetap?: (Omit<Place, 'y' | 'size'> & { kind: Kind; y: number })[] }
export function makePlaces(height: (x: number, z: number) => number, rnd: () => number, world: number, { ok: free = () => true, tetap = [], utama }: Aturan = {}) {
  const out = Object.fromEntries(KINDS.map(k => [k, []])) as unknown as Places
  const solid: { x: number; z: number; r: number }[] = []
  const gap = (a: number, b: number) => { const d = Math.abs(a - b) % world; return Math.min(d, world - d) }
  const dist = (a: { x: number; z: number }, x: number, z: number) => Math.hypot(gap(a.x, x), gap(a.z, z))
  /** tinggi terendah dan tertinggi di sekeliling titik */
  const range = (x: number, z: number, r: number) => {
    let lo = height(x, z), hi = lo
    for (let i = 0; i < 8; i++) { const h = height(x + Math.cos(i * 0.785) * r, z + Math.sin(i * 0.785) * r); lo = Math.min(lo, h); hi = Math.max(hi, h) }
    return { lo, hi }
  }
  /** bagian lingkaran yang berupa laut, 0..1 */
  const water = (x: number, z: number, r: number) => { let n = 0; for (let i = 0; i < 16; i++) if (height(x + Math.cos(i * 0.393) * r, z + Math.sin(i * 0.393) * r) < 0) n++; return n / 16 }
  const put = (kind: Kind, x: number, z: number, yaw: number, r: number, steep: number, min = 6) => {
    x = ((x % world) + world) % world; z = ((z % world) + world) % world
    if (!free(x, z, kind)) return false
    const { lo, hi } = range(x, z, r)
    if (lo < min || hi - lo > steep || solid.some(s => dist(s, x, z) < s.r + r)) return false
    solid.push({ x, z, r }); out[kind].push({ x, y: lo + (hi - lo) * 0.35, z, yaw, size: 0.9 + rnd() * 0.25, seed: rnd() })
    return true
  }
  const spot = () => [rnd() * world, rnd() * world] as const

  // permukiman: jalan utama sejajar pantai, rumah berderet di kedua sisinya
  const towns: { x: number; z: number }[] = []
  for (let i = 0; i < 24000 && towns.length < 34; i++) {
    const [x, z] = spot(), first = !!utama && towns.length < utama.n && i < 15000; if (first && !utama!.di(x, z)) continue
    const { lo, hi } = range(x, z, 90)
    if (lo < 7 || hi > 75 || hi - lo > 30 || !water(x, z, 330) || towns.some(t => dist(t, x, z) < (first ? 700 : 1000))) continue
    const city = towns.length % 3 === 0, e = 40
    const yaw = Math.atan2(height(x + e, z) - height(x - e, z), height(x, z + e) - height(x, z - e)) // menghadap searah lereng
    const c = Math.cos(yaw), s = Math.sin(yaw), at = (u: number, v: number) => [x + c * u + s * v, z - s * u + c * v] as const
    towns.push({ x, z })
    if (city) for (let v = -1; v <= 1; v++) for (let u = -2; u <= 2; u++) if (rnd() < 0.72) put('gedung', ...at(u * 52 + rnd() * 8, v * 50 + rnd() * 8), yaw + (rnd() < 0.5 ? 0 : Math.PI / 2), 21, 11)
    put('gudang', ...at(-150, 40), yaw, 26, 11); if (city) put('gudang', ...at(-150, -30), yaw, 26, 11)
    put('tangki', ...at(120, 95), yaw, 11, 9)
    for (let v = -4; v <= 4; v++) for (let u = -6; u <= 6; u++) {
      const far = Math.hypot(u / 6.5, v / 4.5)
      if (rnd() > (city ? 0.62 : 0.74) * (1.25 - far)) continue
      put('rumah', ...at(u * 31 + (rnd() - 0.5) * 9, v * 36 + (v % 2 ? 6 : -6) + (rnd() - 0.5) * 6), yaw + (v % 2 ? Math.PI : 0) + (rnd() - 0.5) * 0.25, 12, 9)
    }
  }
  /** cari `count` titik yang memenuhi syarat dan berjauhan */
  const scatter = (kind: Kind, count: number, apart: number, ok: (x: number, z: number) => boolean, place: (x: number, z: number) => void) => {
    const from: { x: number; z: number }[] = []
    for (let i = 0; i < 40000 && from.length < count; i++) {
      const [x, z] = spot(); if (from.some(p => dist(p, x, z) < apart) || !ok(x, z)) continue
      const n = out[kind].length; place(x, z); if (out[kind].length > n) from.push({ x, z })
    }
  }
  scatter('mercusuar', 16, 900, (x, z) => { const h = height(x, z); return h > 7 && h < 40 && water(x, z, 150) >= 0.6 }, (x, z) => { put('mercusuar', x, z, rnd() * 6.28, 13, 13, 5) })
  scatter('radar', 9, 1500, (x, z) => { const h = height(x, z); if (h < 210) return false; for (let i = 0; i < 8; i++) if (height(x + Math.cos(i * 0.785) * 130, z + Math.sin(i * 0.785) * 130) > h) return false; return true }, (x, z) => { put('radar', x, z, rnd() * 6.28, 18, 26) })
  scatter('kincir', 12, 1100, (x, z) => { const h = height(x, z); return h > 85 && h < 210 }, (x, z) => {
    // satu baris menyusuri garis tinggi, semua menghadap angin yang sama
    const e = 40, a = Math.atan2(height(x + e, z) - height(x - e, z), height(x, z + e) - height(x, z - e)), ux = Math.cos(a), uz = -Math.sin(a)
    for (let i = -2; i <= 2; i++) put('kincir', x + ux * i * 95, z + uz * i * 95, 0.5, 10, 13, 70)
  })
  for (let i = 0; i < 9000 && out.kapal.length < 90; i++) {
    const [x, z] = spot(), near = water(x, z, 260)
    if (height(x, z) > -14 || range(x, z, 40).hi > -6 || near === 1 || !free(x, z, 'kapal') || out.kapal.some(p => dist(p, x, z) < 110)) continue
    out.kapal.push({ x, y: 0, z, yaw: rnd() * 6.28, size: 0.85 + rnd() * 0.6, seed: rnd() })
  }
  for (const { kind, ...p } of tetap) out[kind].push({ ...p, size: 1 })
  return out
}

/** pohon dilarang tumbuh di dekat bangunan. Dicatat per petak supaya pertanyaannya murah */
export function clearing(places: Places, world: number) {
  const CELLS = 128, size = world / CELLS, grid = new Map<number, [number, number, number][]>(), key = (a: number, b: number) => ((b + CELLS) % CELLS) * CELLS + ((a + CELLS) % CELLS)
  for (const k of KINDS) for (const p of places[k]) { const r = CLEAR[k] * p.size + 6; if (CLEAR[k]) for (let a = Math.floor((p.x - r) / size); a <= Math.floor((p.x + r) / size); a++) for (let b = Math.floor((p.z - r) / size); b <= Math.floor((p.z + r) / size); b++) { const q = key(a, b); if (!grid.has(q)) grid.set(q, []); grid.get(q)!.push([p.x, p.z, r]) } }
  const gap = (a: number, b: number) => { const d = Math.abs(a - b) % world; return Math.min(d, world - d) }
  return (x: number, z: number) => !!grid.get(key(Math.floor(x / size), Math.floor(z / size)))?.some(([a, b, r]) => Math.hypot(gap(a, x), gap(b, z)) < r)
}
