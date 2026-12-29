const R = process.env.REPO ?? '/home/user/f4'
const { buildWorld } = await import(R + '/src/world.ts'), { islandia, GERBANG, S2, S3, S4 } = await import(R + '/src/story/m41/es.ts'), { Uji, HABITS, makePilot } = await import(R + '/src/story/m41/damar.ts')
buildWorld(islandia, () => true)
const avg = a => a.reduce((s, x) => s + x, 0) / a.length
// pilot tambahan: tidak pernah membujuk, cuma melepas burner sebentar tiap tarikan datang
const lepas = (e, h, k) => { const p = makePilot(e, { ...h, bujuk: -1 }, k); let off = 0; return dt => { const i = p(dt); if (e.tarik && !e.tarik.selesai && e.tarik.t > 0.3) off = 0.5; if (off > 0) { off -= dt; i.burner = false } return i } }
// pilot yang hanya menahan burner di dekat gerbang
const ketuk = (e, h, k) => { const p = makePilot(e, h, k); return dt => { const i = p(dt); i.burner = e.ruang < 330 || e.latih > 0; return i } }
const daftar = { ...Object.fromEntries(Object.entries(HABITS).map(([n, h]) => [n, (e, k) => makePilot(e, h, k)])), 'LEPAS-biasa': (e, k) => lepas(e, HABITS.biasa, k), 'LEPAS-jempol': (e, k) => lepas(e, HABITS.jempol, k), 'KETUK': (e, k) => ketuk(e, HABITS.biasa, k) }
for (const level of ['kadet', 'pilot', 'ace']) for (const [n, mk] of Object.entries(daftar)) {
  const runs = Array.from({ length: 8 }, (_, k) => { const e = new Uji(level), p = mk(e, k + 1); let fails = 0, ok = false, bujuk = 0, tarik = 0, ymax = 0, hana = -1, dt = 1 / 60, liarT = 0; e.on.out = () => ok = true; e.on.tenang = () => bujuk++; e.on.tarik = () => tarik++; const di = []
    e.reset(level, 0, false); for (let i = 0; i < 60 * 600 && fails < 6 && !ok; i++) { e.step(dt, p(dt)); if (hana < 0 && e.titik >= 12) hana = e.time; if (e.phase === 'gagal' && e.t > 1) { fails++; di.push(e.babak + (e.kurang ? 'g' : 'k')); e.reset(level, e.checkpoint) } }
    return { ok, fails, di, bujuk, tarik, time: e.time, titik: e.titik, setia: e.setia, b2: !e.pernahLepas, hana, baca: e.dibaca.filter(Boolean).length } })
  console.log(level.padEnd(6), n.padEnd(13), `tamat ${runs.filter(r => r.ok).length}/8 gagal ${avg(runs.map(r => r.fails)).toFixed(1)} [${runs[0].di}] lama ${avg(runs.map(r => r.time)).toFixed(0)} tarikan ${avg(runs.map(r => r.tarik)).toFixed(0)} dibujuk ${avg(runs.map(r => r.bujuk)).toFixed(0)} terbaca ${avg(runs.map(r => r.baca)).toFixed(0)}/26 bintang2 ${runs.filter(r => r.b2).length} bintang3 ${runs.filter(r => r.setia).length} titik ${avg(runs.map(r => r.titik)).toFixed(0)} Hana ${runs.filter(r => r.hana > 0).length}/8 di ${avg(runs.map(r => r.hana)).toFixed(0)}`)
}
