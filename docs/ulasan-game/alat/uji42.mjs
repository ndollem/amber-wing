const R = process.env.REPO ?? '/home/user/f4', LV = (process.env.TINGKAT ?? 'kadet,pilot,ace').split(',')
const { buildWorld } = await import(R + '/src/world.ts'), { tepui } = await import(R + '/src/story/m42/tepui.ts'), { Sergap, HABITS, makePilot } = await import(R + '/src/story/m42/sergap.ts')
buildWorld(tepui, () => true)
const avg = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0, biasa = HABITS.biasa
// [kebiasaan, ubahan: (g, input) => input, boleh roll, boleh tembak]
const P = { ...Object.fromEntries(Object.entries(HABITS).map(([n, h]) => [n, { h }])),
  'lepas-tangan di Cermin': { h: biasa, ubah: (g, i) => g.phase === 'cermin' ? { ...i, x: 0, y: 0, burner: false } : i, roll: g => g.phase !== 'cermin' },
  'tak pernah roll': { h: biasa, roll: () => false }, 'tembak asal, tanpa membantu yang jauh': { h: { ...HABITS.goyah }, ubah: (g, i) => g.phase === 'sergap' ? { ...i, burner: false } : i },
  'lambat di celah': { h: HABITS.kikuk, ubah: (g, i) => ({ ...i, burner: false }) } }
for (const level of LV) for (const [n, q] of Object.entries(P)) {
  const runs = Array.from({ length: 6 }, (_, k) => { const g = new Sergap(level); let fails = 0, ok = false, cincin = 0, coba = 0, sunyi = 0, sep = 0; const at = {}, W = []
    const p = makePilot(g, q.h, { roll: () => { if ((q.roll?.(g) ?? true) && g.f.roll()) g.T.rolled() }, fire: () => { if (g.T.fire() && g.phase === 'cermin') coba++ } }, k + 1)
    g.reset(level); g.pasang({ tembak: () => { if (g.phase === 'cermin') { cincin++; W.push(g.lawan) } } }); g.on.out = () => ok = true
    for (let i = 0; i < 60 * 900 && fails < 5 && !ok; i++) { const inp = p(1 / 60); g.step(1 / 60, q.ubah ? q.ubah(g, inp) : inp); at[g.phase] ??= g.time; if (g.phase === 'gagal' && g.t > 1) { fails++; g.reset(level, g.checkpoint) } }
    for (const [i, t] of [...W, 90].entries()) sunyi = Math.max(sunyi, t - (W[i - 1] ?? 0)); return { ok, fails, at, cincin, coba, sunyi, time: g.time, kena: g.kena, hilang: g.hilang, buruk: g.terburuk, keluar: g.time - (at.celah ?? g.time), fase: g.phase } }), a = runs[0].at
  console.log(level.padEnd(6), n.padEnd(38), `tamat ${runs.filter(r => r.ok).length}/6 gagal ${avg(runs.map(r => r.fails)).toFixed(1)} lama ${avg(runs.map(r => r.time)).toFixed(0)} | jebakan ${a.jebakan?.toFixed(0)} sergap ${a.sergap?.toFixed(0)} cermin ${a.cermin?.toFixed(0)} celah ${a.celah?.toFixed(0)} | cincin ${avg(runs.map(r => r.cincin)).toFixed(1)} jeda terpanjang ${avg(runs.map(r => r.sunyi)).toFixed(0)} dt, kena ${avg(runs.map(r => r.kena)).toFixed(1)}, misil ke Cermin ${avg(runs.map(r => r.coba)).toFixed(0)} | balutan terburuk ${avg(runs.map(r => r.buruk)).toFixed(2)} terbungkus ${avg(runs.map(r => r.hilang)).toFixed(1)} | keluar ${avg(runs.map(r => r.keluar)).toFixed(0)} dt ${runs[0].ok ? '' : runs[0].fase}`)
}
