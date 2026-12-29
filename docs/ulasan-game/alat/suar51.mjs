// 5.1: berapa suar yang wajib supaya jalan keluar masih bisa ditamatkan sesudah mengulang, dan bintang sesudah gagal
const R = process.env.REPO ?? '/home/user/f5'
const { buildWorld } = await import(R + '/src/world.ts'), { retakan } = await import(R + '/src/story/m51/retakan.ts'), { Es, HABITS, makePilot, NYAWA } = await import(R + '/src/story/m51/es.ts')
buildWorld(retakan, () => true)
for (const level of ['kadet', 'pilot', 'ace']) for (const h of ['biasa', 'rapi']) for (const n of [0, 1, 2, 3, 5]) { const hasil = []
  for (let k = 1; k <= 4; k++) { const e = new Es(level), p = makePilot(e, { ...HABITS[h], suar: 0 }, k); let ok = false, fails = 0; e.on.selesai = () => ok = true; e.time = 1; e.reset(level, 2); e.suar = e.suar.map((_, i) => i < n); for (let i = 0; i < 60 * 900 && !ok && fails < 8; i++) { e.step(1 / 60, p(1 / 60)); if ((e.phase === 'habis' && e.t > 1) || (e.phase === 'jatuh' && e.jatuh >= NYAWA && e.t > 1)) { fails++; e.reset(level, e.checkpoint) } } hasil.push(ok ? `ok sesudah ${fails}` : 'BUNTU') }
  console.log(level, h === 'rapi' ? 'dengan burner' : 'tanpa burner', `suar ${n}:`, hasil.join(', ')) }
{ const e = new Es('kadet'); e.time = 1; e.suar = e.suar.map(() => true); e.reset('kadet', 2); let n = 0; const mati = { x: -1, y: 0, burner: true }; e.on.crash = () => n++; let ok = false; e.on.selesai = () => ok = true
  for (let i = 0; i < 36000 && !(e.phase === 'jatuh' && e.jatuh >= NYAWA && e.t > 1); i++) e.step(1 / 60, mati); const s = e.suar.filter(Boolean).length; e.reset('kadet', e.checkpoint); const p = makePilot(e, HABITS.rapi, 1); for (let i = 0; i < 36000 && !ok; i++) e.step(1 / 60, p(1 / 60)); console.log(`jatuh ${n} kali, ulang, tamat=${ok}, bintang 3 = ${e.suar.every(Boolean) && e.jatuh === 0} (suar ${s})`) }
