// Bantuan bersama: radio.ts yang asli tanpa layar, catatan baris yang tampil, rata-rata, dan bilah tingkat.
globalThis.document ??= { createElement: () => ({ classList: { toggle() {}, add() {}, remove() {} }, style: { setProperty() {} }, append() {}, setAttribute() {} }), documentElement: { lang: 'id' }, addEventListener() {}, body: { classList: { toggle() {}, add() {}, remove() {} } } }
globalThis.localStorage ??= { getItem: () => null, setItem() {} }; Object.defineProperty(globalThis, 'navigator', { value: { language: 'id' }, configurable: true }); globalThis.addEventListener ??= () => {}; globalThis.window ??= globalThis; globalThis.location ??= { search: '' }; globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} })
export const TINGKAT = (process.env.TINGKAT ?? 'kadet,pilot,ace').split(','), N = Number(process.env.N ?? 6), avg = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0
export async function pasangRadio(R) {
  const { makeRadio, read, readTime } = await import(R + '/src/story/radio.ts')
  return (sabar = true) => { const kt = { hidup: false, replaceChildren(...n) { this.teks = n[n.length - 1] }, classList: { toggle(_, x) { kt.hidup = x }, add() {}, remove() {} }, style: { setProperty() {} } }, r = makeRadio(kt); r.patient = sabar; const said = new Set(), log = new Map(), jejak = []; let t = 0, dulu = ''
    const kini = () => kt.hidup ? [...said].find(c => read(c).parts.includes(kt.teks.textContent)) ?? null : null
    return { r, kini, say(c, s = false) { const f = c.filter(x => !said.has(x)); if (!f.length) return; f.forEach(x => { said.add(x); log.set(x, 0) }); r.say(f, s) }, step(dt) { t += dt; r.step(dt); const q = kini(); if (q) log.set(q, (log.get(q) ?? 0) + dt); const tx = kt.hidup ? kt.teks.textContent : ''; if (tx !== dulu) { dulu = tx; if (tx) jejak.push([+t.toFixed(1), q, tx]) } }, jejak,
      hasil: () => [...log].map(([k, x]) => { const penuh = read(k).parts.reduce((a, p) => a + readTime(p), 0); return `${k.slice(4)}:${x < 0.05 ? 'HILANG' : x < penuh * 0.9 ? `TERPOTONG ${x.toFixed(1)}/${penuh.toFixed(1)}` : 'ok'}` }).join(' ') } }
}
/** menunda perintah sekian detik */
export const penunda = d => { const q = []; return { f: k => d ? q.push([d, k]) : k(), step(dt) { for (const a of [...q]) if ((a[0] -= dt) <= 0) { q.splice(q.indexOf(a), 1); a[1]() } } } }
