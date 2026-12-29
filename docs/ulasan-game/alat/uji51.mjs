// Uji 5.1: pilot bawaan, ditambah pilot yang mengakali. REPO=<repo> TINGKAT=ace node --experimental-transform-types --import ./pasang.mjs uji51.mjs
const R = process.env.REPO ?? '/home/user/f5', LV = (process.env.TINGKAT ?? 'kadet,pilot,ace').split(',')
const { buildWorld } = await import(R + '/src/world.ts'), { retakan } = await import(R + '/src/story/m51/retakan.ts'), { Es, HABITS, makePilot, NYAWA } = await import(R + '/src/story/m51/es.ts')
buildWorld(retakan, () => true)
const avg = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0, b = HABITS.biasa, nol = i => ({ ...i, x: 0, y: 0, burner: false })
const P = { ...Object.fromEntries(Object.entries(HABITS).map(([n, h]) => [n, { h }])),
  'biasa tanpa suar': { h: { ...b, suar: 0 } }, 'biasa burner terus': { h: b, ubah: (e, i) => ({ ...i, burner: true }) },
  'Miring ditahan terus': { h: b, sesudah: e => { e.hold = true } }, 'lepas tangan di atas inti': { h: b, ubah: (e, i) => e.phase === 'angkat' ? nol(i) : i },
  'lepas tangan waktu keluar': { h: b, ubah: (e, i) => e.phase === 'keluar' ? nol(i) : i }, 'lepas tangan keluar + burner': { h: b, ubah: (e, i) => e.phase === 'keluar' ? { ...nol(i), burner: true } : i }, 'lepas tangan keluar + burner + Miring': { h: b, ubah: (e, i) => e.phase === 'keluar' ? { ...nol(i), burner: true } : i, sesudah: e => { if (e.phase === 'keluar') e.hold = true } },
  'lepas tangan waktu turun': { h: b, ubah: (e, i) => e.phase === 'turun' ? nol(i) : i }, 'terbang 90 m terus': { h: b, ubah: (e, i) => ({ ...i, y: Math.max(-1, Math.min(1, (e.rel - 90) / 26)) }) },
}
for (const level of LV) for (const [n, q] of Object.entries(P)) {
  const N = Number(process.env.N ?? 6), runs = Array.from({ length: N }, (_, k) => { const e = new Es(level); let fails = 0, ok = false; const why = {}, at = {}, p = makePilot(e, q.h, k + 1)
    e.on.selesai = () => ok = true; e.on.crash = () => { const w = `${e.phase === 'jatuh' ? '' : e.phase}jatuh${Math.round((e.arah > 0 ? e.s : e.out) / 500) * 500}${e.arah > 0 ? 't' : 'k'}`; why[w] = (why[w] ?? 0) + 1 }; e.on.habis = () => { why.habis = (why.habis ?? 0) + 1 }; let mati = 0; const lama = e.on.crash; e.on.crash = () => { mati++; lama() }
    for (let i = 0; i < 60 * 700 && !ok && fails < 5; i++) { const inp = p(1 / 60); q.sesudah?.(e); e.step(1 / 60, q.ubah ? q.ubah(e, inp) : inp); at[e.phase] ??= e.time; if ((e.phase === 'habis' && e.t > 1) || (e.phase === 'jatuh' && e.jatuh >= NYAWA && e.t > 1)) { fails++; e.reset(level, e.checkpoint) } }
    return { ok, fails, why, at, mati, jam: e.jam, time: e.time, suar: e.suar.filter(Boolean).length, b1: ok && e.jam > 15, b2: ok && e.suar.every(Boolean) && e.jatuh === 0 } })
  const W = {}; runs.forEach(r => Object.entries(r.why).forEach(([k, v]) => W[k] = (W[k] ?? 0) + v)); const a = runs[0].at
  console.log(level.padEnd(6), n.padEnd(38), `tamat ${runs.filter(r => r.ok).length}/${N} gagal ${avg(runs.map(r => r.fails)).toFixed(1)} jatuh ${avg(runs.map(r => r.mati)).toFixed(1)} lama ${avg(runs.map(r => r.time)).toFixed(0)} angkat@${a.angkat?.toFixed(0)} keluar@${a.keluar?.toFixed(0)} sisa ${avg(runs.filter(r => r.ok).map(r => r.jam)).toFixed(0)} suar ${avg(runs.map(r => r.suar)).toFixed(1)} bintang2 ${runs.filter(r => r.b1).length} bintang3 ${runs.filter(r => r.b2).length} (jatuh dulu tapi bintang3: ${runs.filter(r => r.b2 && r.mati).length})`, Object.entries(W).sort((x, y) => y[1] - x[1]).slice(0, 5).map(x => x.join('x')).join(' '))
}
