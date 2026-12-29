// Uji 6.1: pilot bawaan dan pilot yang mengakali, plus kapan tiap baris radio tampil. REPO=<repo> TINGKAT=ace node ... uji61.mjs
const R = process.env.REPO ?? '/home/user/f6', LV = (process.env.TINGKAT ?? 'kadet,pilot,ace').split(',')
const { buildWorld } = await import(R + '/src/world.ts'), { banda, Teratai, HABITS, makePilot } = await import(R + '/src/story/m61/teratai.ts')
buildWorld(banda, () => true)
const avg = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0, b = HABITS.biasa, nol = i => ({ ...i, x: 0, y: 0, burner: false })
const P = { ...Object.fromEntries(Object.entries(HABITS).map(([n, h]) => [n, { h }])),
  'tak pernah roll': { h: { ...b, roll: 0 } }, 'pembom tidak dipancing': { h: b, buta: true }, 'tak menembak misil': { h: b, lepas: () => false }, 'tembak asal terus': { h: b, asal: true },
  'burner tak pernah': { h: b, ubah: (e, i) => ({ ...i, burner: false }) }, 'lambat menembak 0,7 dtk': { h: b, tunda: 0.7 }, 'lambat menembak 1,5 dtk': { h: b, tunda: 1.5 } }
for (const level of LV) for (const [n, q] of Object.entries(P).filter(([n]) => !process.env.HANYA || n.includes(process.env.HANYA))) {
  const N = Number(process.env.N ?? 6), runs = Array.from({ length: N }, (_, k) => { const e = new Teratai(level); let fails = 0, ok = false, bomK = 0, siap = 0, pancing = 0, hil = 0, sel = 0; const why = {}, at = {}
    const lp = () => { if (q.lepas) return; if (q.tunda && siap < q.tunda) return; e.lepas() }, p = makePilot(e, q.h, { roll: () => { if (e.f.roll()) e.rolled() }, lepas: lp }, k + 1)
    e.on.selesai = () => ok = true; e.on.gagal = a => { why[a + e.gelombang + e.checkpoint] = (why[a + e.gelombang + e.checkpoint] ?? 0) + 1 }; e.on.pancing = () => pancing++; e.on.hilang = () => hil++; e.on.selam = () => sel++
    for (let i = 0; i < 60 * 900 && !ok && fails < 5; i++) { siap = e.tanya >= 1 ? siap + 1 / 60 : 0; let simpan; if (q.buta) { simpan = e.lawan; const bm = e.lawan.filter(l => l.state === 'bom'); bm.forEach(l => l.state = 'x'); var inp = p(1 / 60); bm.forEach(l => l.state = 'bom') } else var inp = p(1 / 60); if (q.asal) e.lepas(); e.step(1 / 60, q.ubah ? q.ubah(e, inp) : inp); const f = e.phase + (e.phase === 'jaga' ? e.gelombang + 1 : ''); at[f] ??= e.time; if (e.phase === 'gagal' && e.t > 1) { fails++; e.reset(level, e.checkpoint) } }
    return { ok, fails, why, at, time: e.time, pancing, hil, sel, hits: e.hits, b1: ok && !e.hilang, b2: ok && !e.bocor, jatuh: e.komando?.jatuh ?? 0 } })
  const W = {}; runs.forEach(r => Object.entries(r.why).forEach(([k, v]) => W[k] = (W[k] ?? 0) + v)); const a = runs[0].at
  console.log(level.padEnd(6), n.padEnd(26), `tamat ${runs.filter(r => r.ok).length}/${N} gagal ${avg(runs.map(r => r.fails)).toFixed(1)} lama ${avg(runs.map(r => r.time)).toFixed(0)} | jaga1@${a.jaga1?.toFixed(0)} jaga2@${a.jaga2?.toFixed(0)} tenang@${a.tenang?.toFixed(0)} besar@${a.besar?.toFixed(0)} selesai@${a.selesai?.toFixed(0)} | kena ${avg(runs.map(r => r.hits)).toFixed(1)} bom kena ${avg(runs.map(r => r.sel)).toFixed(1)} hilang ${avg(runs.map(r => r.hil)).toFixed(1)} pancing ${avg(runs.map(r => r.pancing)).toFixed(1)} komando ${avg(runs.filter(r=>r.ok).map(r => r.jatuh)).toFixed(2)} | b2 ${runs.filter(r => r.b1).length} b3 ${runs.filter(r => r.b2).length}`, JSON.stringify(W))
}
