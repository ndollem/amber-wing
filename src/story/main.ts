// Alur mode cerita: daftar misi -> cutscene pembuka -> lembar misi -> terbang -> cutscene penutup -> hasil.
// Isi tiap misi ada di foldernya sendiri dan didaftarkan di missions.ts.
import { LEVELS, level, setLevel } from '../difficulty'
import { onLang, t, type Key } from '../i18n'
import { beep } from '../sound'
import { $, wirePanel } from '../stage'
import { adaAdegan, cutsceneReady, mangaReady, playCutscene } from './cutscene'
import { dropManga, fetchManga, holding, loadManga, melt, saidInManga, warmManga } from './manga'
import './dekat'
import { DI_FASE6, DI_KHUSUS, SITUS, faseDiSini, rumah } from '../halaman'
import { bawa } from './pindah'
import './f6/adegan'
import { AFTER, BEFORE, FASE, MISSIONS, OPEN_ALL, UJI, diSini, nextMission, phaseOf, type Mission, type MissionStage, type Outcome, type Sektor34 } from './missions'
import { emblem, loading, logo } from '../logo'
import { onBack } from '../kembali'
import { makeHangar } from './hanggar'
import { makeRadio } from './radio'
import { akhir, dibiarkan34, forget, markFlown, pilih, pilihan, selamat52, markPart, reached, markSeen, progress, saveResult, seen } from './save'
import './story.css'
import { CARA } from './cara'
import { CARA5 } from './fase5/gambar'

const clock = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`

/** how: dari layar judul. lanjut = langsung ke misi berikutnya, daftar = daftar misi */
export function startStory(signal: AbortSignal, leave: () => void, how?: 'lanjut' | 'daftar') {
  const q = new URLSearchParams(location.search), screen = $('ms-screen'), layer = $('ms-cut'), radio = makeRadio($('ms-radio')), pauseBtn = $('ms-pause')
  const panel = wirePanel(signal)
  let mission: Mission = (how ? nextMission() : [...MISSIONS, ...UJI].find(m => m.id === q.get('misi') && m.load)) ?? MISSIONS.find(m => diSini(m.id))!, stage: MissionStage | null = null
  /** yang menggambar layar sekarang, dipanggil lagi saat bahasa diganti */
  let paint: (() => void) | null = null, flying = false

  // --- perkakas layar
  const el = (tag: string, cls = '', text = '') => { const n = document.createElement(tag); n.className = cls; n.textContent = text; return n }
  const button = (text: string, f: () => void, cls = '') => { const b = el('button', cls, text) as HTMLButtonElement; b.type = 'button'; b.addEventListener('click', () => { beep(700, 0.06); f() }); return b }
  const row = (cls: string, ...kids: Node[]) => { const n = el('div', cls); n.append(...kids); return n }
  function show(cls: string, build: (() => Node[]) | null) {
    if (cls !== 'cut') melt() // tidak ada adegan yang menyusul: lepaskan gambar yang ditahan
    paint = build && (() => { screen.className = `on ${cls}`; screen.replaceChildren(...build()) })
    if (paint) paint(); else { screen.className = ''; screen.replaceChildren() }
    flying = !build; document.body.classList.toggle('ms-fly', flying); (document.activeElement as HTMLElement | null)?.blur()
  }
  const levels = () => { const r = row('ms-levels', ...LEVELS.map(l => { const b = button(t(`level.${l}`), () => { setLevel(l); paint?.() }); b.setAttribute('aria-pressed', String(l === level())); return b })); r.setAttribute('role', 'group'); r.setAttribute('aria-label', t('level')); return r }
  const stars = (mask: number) => { const n = el('span', 'ms-stars'); for (let i = 0; i < 3; i++) n.append(el('i', mask & (1 << i) ? 'on' : '', '★')); return n }
  /** pembuka dan penutup yang sudah diganti versi bergerak dihitung sebagai adegan baru, walaupun versi lamanya pernah ditonton. Naikkan angkanya kalau semuanya diganti lagi */
  const REMADE = /^(0-|6\.[0-4]-|\d\.\d-(buka|tutup|kredit))/, key = (id: string) => (REMADE.test(id) && cutsceneReady(id) ? `${id}@${id[0] === '6' && mangaReady(id) ? 4 : 3}` : id), watched = (id: string) => seen(key(id))
  /** penutup misi ini. 5.2 punya dua, mengikuti front yang dibela */
  const tutupnya = (m: Mission) => { if (m.id !== '5.2') return `${m.id}-tutup`; const id = `5.2-tutup-${pilihan()['5.2']?.front === 'airterjun' ? 'terjun' : 'tembok'}`; return mangaReady(id) ? id : '5.2-tutup' }
  /** lepaskan jempol yang masih menempel, supaya jet tidak langsung berbelok saat kendali kembali */
  const letGo = () => dispatchEvent(new Event('blur'))
  const scene = async (id: string, stay = false) => { show('cut', () => []); letGo(); if (!cutsceneReady(id)) melt(); 
    // keluar di tengah adegan: kembali ke daftar misi, dan adegannya belum dihitung ditonton
    const cut = new AbortController(), stop = () => cut.abort(); let gone = false; signal.addEventListener('abort', stop); quit = () => { gone = true; stop() }
    await playCutscene(id, layer, cut.signal, { stay, leave: quit }); quit = null; signal.removeEventListener('abort', stop); letGo()
    if (signal.aborted) return false; if (gone) { board(); return false } markSeen(key(id)); return true }
  /** yang diputar sebelum pembuka misi ini, kalau halaman ini memilikinya */
  const sebelum = () => { const id = BEFORE[mission.id]; return id && adaAdegan(id) ? id : null }
  /** pembuka misi, dengan yang mendahului dan menyusulnya, tanpa jeda di antaranya: gambar terakhir tiap adegan ditahan sampai yang berikutnya tampil. false = pemain keluar */
  async function pembuka(dari: string | null, tamat = true) {
    const semua = [...(dari ? [dari] : []), ...(tamat ? [`${mission.id}-buka`, ...(AFTER[mission.id] ?? [])] : [])]; setTimeout(async () => { for (const id of semua.slice(1)) await warmManga(id) }, 6000) // bahan berikutnya diambil selama yang pertama diputar
    for (const id of semua) if (!(await scene(id, id !== semua[semua.length - 1]))) return false
    return true
  }
  /** adegan yang sedang diputar bisa ditinggalkan lewat ini */
  let quit: (() => void) | null = null
  /** satu langkah mundur, untuk tombol kembali HP */
  function back() {
    if (!panel.hidden) { panel.hidden = true; return true }
    if (quit) { quit(); return true }
    if (layer.classList.contains('on')) { layer.querySelector<HTMLElement>('.cs-skip')?.click(); return true } // adegan di tengah misi: lanjut terbang
    if (flying) { pause(); return true }
    const at = screen.classList; if (at.contains('cut')) return true; if (at.contains('board')) leave(); else if (at.contains('paused')) { stage?.pause(false); show('', null) } else board()
    return true
  }
  onBack(back, signal)

  /** adegan di tengah misi: tombol Lewati selalu ada. Sentuhan di layar baru melompati panel kalau sudah pernah ditonton, karena jempol pemain masih di layar saat adegannya mulai */
  async function middle(id: string) {
    const own = life.signal; stage?.pause(true); show('cut', () => []); letGo(); const ok = await playCutscene(id, layer, signal, { free: seen(id), skippable: true, strict: true })
    if (signal.aborted || own.aborted) return false
    if (ok) markSeen(id); letGo(); stage?.pause(false); show('', null); return ok
  }

  // --- layar
  function board() {
    dropManga(); stage?.idle(); const phase = phaseOf(mission.id)
    show('board', () => [
      row('ms-head', button(t('story.home'), leave, 'ms-back'), el('h2', '', t(`story.phase${phase}`)), levels()),
      row('ms-cards', ...MISSIONS.map((m, i) => {
        if (phaseOf(m.id) !== phase) return null
        const p = progress(m.id), ready = !!m.load, before = OPEN_ALL || i === 0 || !!progress(MISSIONS[i - 1].id), b = button('', () => { mission = m; void enter() }, 'ms-card') as HTMLButtonElement
        b.disabled = !ready || !before
        b.append(el('small', 'ms-no', m.id), el('b', '', t(`m${m.id}` as Key)), ready && before && !m.polos ? stars(p?.stars ?? 0) : el('span', 'ms-stars'), el('small', '', !ready ? t('story.soon') : !before ? t('story.locked') : p ? (p.best[level()] ? t('story.best', { t: clock(p.best[level()]!) }) : t('story.finished')) : t('story.new')))
        return b
      }).filter(b => !!b), ...(OPEN_ALL ? UJI.filter(m => phaseOf(m.id) === phase).map(m => { const b = button('', () => { mission = m; void enter() }, 'ms-card uji'), p = progress(m.id); b.append(el('small', 'ms-no', t('uji.label')), el('b', '', t(`m${m.id}` as Key)), stars(p?.stars ?? 0), el('small', '', p?.best[level()] ? t('story.best', { t: clock(p.best[level()]!) }) : t('uji.coba'))); return b }) : [])),
      ...(DI_FASE6 ? [dulu()] : []),
      row('ms-acts',
        ...FASE.filter(faseDiSini).map(n => { const b = button(t('story.tab', { n }), () => { if (n === phase) return; mission = MISSIONS.find(m => phaseOf(m.id) === n)!; board() }); b.setAttribute('aria-pressed', String(n === phase)); return b }),
        ...(SITUS ? seberang('', t('story.keSitus'), SITUS) : DI_KHUSUS ? (['1', '3', '4'] as const).filter(n => !faseDiSini(n)).flatMap(n => seberang(n, n === '1' ? t('story.keUtama') : `${t('story.tab', { n })} ↗`)) : seberang(phase, t('story.keFase3'))),
        button(t('story.hangar'), hangar),
        ...(MISSIONS.some(m => phaseOf(m.id) === phase && watched(`${m.id}-buka`)) ? [button(t('story.replay'), () => { forget(phase === '1' ? /^(0-|1\.)/ : new RegExp(`^${phase}\\.`)); mission = MISSIONS.find(m => phaseOf(m.id) === phase)!; void enter() })] : []),
        ...(phase === '1' && (seen('0-prolog') || watched('0-prolog')) ? [button(t('story.prolog'), async () => { if (await scene('0-prolog')) board() })] : [])),
    ])
  }
  /** tautan ke halaman yang memuat fase itu, membawa progres. Kosong kalau fase itu memang di sini atau halamannya belum ada. Tautan biasa, karena halaman claude.ai tidak boleh membuka jendela sendiri */
  function seberang(fase: string, teks: string, ke = rumah(fase)) { if (!ke) return []; const a = el('a', 'ms-seberang', teks) as HTMLAnchorElement; a.href = bawa(ke); a.target = '_blank'; a.rel = 'noopener'; return [a] }
  /** halaman Fase 6 berdiri sendiri: keputusan di 3.4 dan 5.2 dipilih di sini, karena progres halaman lain tidak terbaca */
  function dulu() { const pil = (teks: Key, on: boolean, f: () => void) => { const b = button(t(teks), () => { f(); board() }); b.setAttribute('aria-pressed', String(on)); return b }, ada = dibiarkan34().length > 0, s = selamat52()
    return row('f6-dulu', el('span', '', t('m6.dulu34')), pil('m6.dulu34a', !ada, () => pilih('3.4', { dibiarkan: [] })), pil('m6.dulu34b', ada, () => pilih('3.4', { dibiarkan: [1, 2, 5] })), el('span', '', t('m6.dulu52')), ...(['togar', 'laras'] as const).map(k => pil(`m6.dulu52${k}`, s === k, () => pilih('5.2', { front: k === 'togar' ? 'tembok' : 'airterjun', utuh: true })))) }
  /** koleksi pesawat: model 3D dan blueprint */
  function hangar() { let close = () => {}; show('hanggar', () => { close(); const h = makeHangar(button, () => { close(); board() }, signal); close = h.close; return h.nodes }) }
  /** pilih misi: cutscene diputar sendiri pertama kali, sesudahnya lewat tombol di lembar misi */
  async function enter() {
    if (mission.uji) { if (await open()) briefing(); return }
    await loadManga() // jaringannya mungkin baru kembali
    const opening = `${mission.id}-buka`, b = sebelum(), first = b && !watched(b) ? b : null, baru = !watched(opening); if (first || baru) warmManga(first ?? opening, true) // selagi dunianya dimuat
    if (!(await open())) return
    if (first || baru) { if (!(await pembuka(first, baru))) return; if (baru && mission.seamless) { fly(false); return aim() } }
    briefing()
  }
  /** lembar misinya dilewati di alur pertama, jadi tujuannya ditulis sebentar di sudut layar saat mulai terbang. Selalu bisa dibaca lagi di layar jeda */
  function aim() {
    const n = el('div', 'ms-card-aim'), k = (s: string) => t(`m${mission.id}.${s}` as Key), write = () => n.replaceChildren(el('small', '', `${mission.id} ${t(`m${mission.id}` as Key)}`), el('b', '', k('goal')), el('p', '', k('tip'))); onLang(write, life.signal)
    document.body.append(n); let left = 11, last = performance.now(); const own = life.signal
    requestAnimationFrame(function tick(now) { const dt = Math.min(0.1, (now - last) / 1000); last = now; if (flying) left -= dt; n.classList.toggle('off', left < 0.6); if (left > 0 && !own.aborted && !signal.aborted && !/board|done|bad/.test(screen.className)) requestAnimationFrame(tick); else n.remove() })
  }
  /** kedua akhir 6.5: yang sudah ditemukan bisa ditonton lagi, dari lembar misinya dan dari layar tamat */
  const akhirnya = (lalu: () => void) => (['siap', 'penjaga'] as const).filter(akhir).map(a => button(t(`m65.${a}`), async () => { if (await scene(`6.5-${a}`)) lalu() }))
  /** babak yang dipilih di lembar misi */
  let part = 0
  const parts = () => { const r = row('ms-levels ms-parts', el('span', '', t('story.from')), ...Array.from({ length: mission.parts ?? 0 }, (_, i) => { const b = button(String(i + 1), () => { part = i; paint?.() }) as HTMLButtonElement; b.disabled = !OPEN_ALL && i > reached(mission.id); b.setAttribute('aria-pressed', String(i === part)); b.setAttribute('aria-label', t('story.part', { n: i + 1 })); return b })); r.setAttribute('role', 'group'); r.setAttribute('aria-label', t('story.from')); return r }
  /** cara main tiga baris dengan gambarnya, di sisi kanan lembar misi */
  const caraMain = () => { const r = row('ms-cara', el('b', '', t('story.cara'))); for (const i of [0, 1, 2]) { const p = el('p', ''), g = el('i', ''); g.innerHTML = (CARA5[mission.id] ?? CARA[mission.id]!)[i]; p.append(g, el('span', '', t(`m${mission.id}.cara${i}` as Key))); r.append(p) } return r }
  function briefing() {
    stage?.idle(); part = 0
    const k = (s: string) => t(`m${mission.id}.${s}` as Key), p = progress(mission.id)
    show('brief', () => [
      row('ms-sheet',
        el('h2', '', `${mission.uji ? t('uji.label') : mission.id}  ${t(`m${mission.id}` as Key)}`), el('p', 'ms-where', k('where')), el('p', 'ms-goal', k('goal')),
        ...(mission.polos ? [] : [row('ms-goals', ...[0, 1, 2].map(i => { const n = el('p', (p?.stars ?? 0) & (1 << i) ? 'on' : ''); n.append(el('i', '', '★'), el('span', '', mission.secret && !p ? '?' : k(`star${i}`))); return n }))]),
        mission.latihan || mission.cara ? caraMain() : el('p', 'ms-tip', part ? t('story.partNote') : k('tip')), mission.parts ? row('ms-picks', levels(), parts()) : levels(),
        row('ms-acts', button(t('story.back'), board), ...(mission.uji?.adegan ?? []).map(a => button(t(a.nama), async () => { if (await scene(a.id)) briefing() })), ...(mission.uji ? [] : [button(t('story.watch'), async () => { if (await pembuka(mission.id === '1.1' ? null : sebelum())) briefing() }), ...(p || watched(tutupnya(mission)) ? [button(t('story.watchEnd'), async () => { if (await scene(tutupnya(mission)) && (!cutsceneReady(`${mission.id}-kredit`) || await scene(`${mission.id}-kredit`))) briefing() })] : [])]), ...(mission.id === '6.5' ? akhirnya(briefing) : []), ...(mission.latihan ? [button(t('story.latihan'), () => fly(false, -1))] : []), button(t('story.fly'), () => fly(false, part), 'go'))),
    ])
  }
  /** selama terbang: siapkan adegan tengah dan penutup misi ini, lalu unduh pembuka misi berikutnya. Bergiliran, jadi yang lebih dulu diputar juga lebih dulu selesai */
  async function ahead() { if (mission.uji) return; const id = mission.id, next = MISSIONS[MISSIONS.indexOf(mission) + 1]; await warmManga(`${id}-tengah`); for (const x of id === '5.2' ? ['5.2-tutup-tembok', '5.2-tutup-terjun'] : id === '5.4' ? ['5.4-tutup', '5.4-kredit'] : [`${id}-tutup`]) if (!watched(x)) await (id === '5.2' ? fetchManga(x) : warmManga(x)); if (mission.id === id && next?.load && !watched(`${next.id}-buka`)) await fetchManga(`${next.id}-buka`) }
  function fly(quick: boolean, from = 0) { void ahead(); if (!quick) markFlown(mission.id); stage?.start(level(), quick, from); show('', null) }
  function pause() {
    if (!flying || !$('ms-hud').classList.contains('on')) return // sesudah finis tidak ada jeda, supaya hasilnya pasti tersimpan
    stage?.pause(true)
    show('stop paused', () => [emblem(), el('h2', '', t('story.pause')), el('p', 'ms-aim', `${t('story.goal')}: ${t(`m${mission.id}.goal` as Key)}`), row('ms-col', button(t('story.resume'), () => { stage?.pause(false); show('', null) }, 'go')), row('ms-acts', button(t('story.restart'), () => fly(true)), button(t('story.list'), board), button(t('story.home'), leave))])
  }
  function failed(checkpoint: number, reason: Key = 'story.fail', again?: Key) {
    show(reason === 'm15.passed' ? 'stop pass' : 'stop bad', () => [el('h2', '', t(reason)), row('ms-col', button(again ? t(again) : checkpoint ? t('story.gate', { n: checkpoint }) : t('story.restart'), () => { stage?.retry(); show('', null) }, 'go'), ...(checkpoint || again ? [button(t('story.restart'), () => fly(true))] : []), button(t('story.quit'), board))])
  }
  /** pita hasil di atas pergantian adegan */
  function peta(list: Sektor34[]) { // peta hasil 3.4: warnanya keadaan sebenarnya, angkanya yang dilaporkan
    const n = el('div', 'ms-peta'), X = list.map(s => s.x), Z = list.map(s => s.z), x0 = Math.min(...X), z0 = Math.min(...Z), w = Math.max(...X) - x0, h = Math.max(...Z) - z0
    for (const s of list) { const k = el('span', s.gosong ? 'gosong' : 'emas'); k.style.left = `${10 + ((s.x - x0) / w) * 62}%`; k.style.top = `${8 + ((s.z - z0) / h) * 66}%`; k.append(el('i'), el('b', '', `${s.n} ${s.siapa}`), el('small', '', s.lapor ? t('m34.bersih', { n: s.lapor }) : '0%')); n.append(k) }
    return n }
  function ribbon(id: string, got: boolean[] | null) { const n = el('div', 'ms-ribbon', t('story.over', { n: id })); n.setAttribute('role', 'status'); if (got) n.append(stars(got.reduce((m, s, i) => m | (s ? 1 << i : 0), 0))); document.body.append(n)
    let left = 4.5, last = performance.now(); requestAnimationFrame(function tick(now) { left -= Math.min(0.1, (now - last) / 1000); last = now; if (left > 0 && n.isConnected) requestAnimationFrame(tick); else n.remove() }) } // selama dunia berikutnya dimuat, waktunya tidak berjalan
  /** gambar kredit 5.4 saat cincin di matahari mulai mengecil (detik) */ const CINCIN_MENGECIL = 42.4
  const gelap = () => new Promise<void>(ok => { const n = el('div', 'ms-gelap'); document.body.append(n); setTimeout(() => { ok(); setTimeout(() => n.remove(), 700) }, 2600) })
  async function won(o: Outcome) {
    const close = tutupnya(mission), record = saveResult(mission.id, o.stars, o.time)
    // penutup bergerak menyambung dari gambar terakhir misinya; latar menu baru dipasang di baliknya
    const moving = !watched(close) && cutsceneReady(close); if (moving) stage?.pause(true); else stage?.idle()
    const after = mission.uji ? undefined : MISSIONS[MISSIONS.indexOf(mission) + 1]; if (after?.load && !watched(`${after.id}-buka`)) setTimeout(async () => { const b = BEFORE[after.id]; if (b && !watched(b)) await warmManga(b); void warmManga(`${after.id}-buka`) }, 4000)
    // pertama kali: penutup langsung disambung pembuka misi berikutnya. Hasilnya cukup pita kecil, dan lengkapnya ada di daftar misi
    const next = after, chain = !o.peta /* peta hasil 3.4 harus selalu terlihat */ && !watched(close) && !!next?.load && !!next.seamless && phaseOf(next.id) === phaseOf(mission.id) /* akhir fase tetap punya layarnya sendiri */ && !watched(`${next.id}-buka`)
    if (!watched(close) && !(await scene(close, chain && cutsceneReady(`${next!.id}-buka`)))) return
    // kredit di ujung 5.4: tanpa layar hasil. Ditonton sampai cincinnya mengecil = layar hitam sebentar, lalu layar judul. Dilewati = kejadian cincinnya berlangsung di layar judul (m54/judul.ts)
    const kredit = `${mission.id}-kredit`; if (mission.id === '5.4' && cutsceneReady(kredit) && !watched(kredit)) { // kredit 6.5 sudah diputar misinya sendiri
      let detik = 0; const intip = setInterval(() => { detik = Math.max(detik, Number(layer.querySelector<HTMLElement>('.cs-root')?.dataset.g) || 0) }, 150), ok = await scene(kredit); clearInterval(intip); if (!ok) return
      if (detik > CINCIN_MENGECIL) { markSeen('5.4-cincin'); await gelap() } return leave()
    }
    if (chain) { ribbon(mission.id, mission.polos ? null : o.stars); mission = next!; return void enter() }
    if (moving) stage?.idle()
    const phase = mission.id === '1.5' ? 'story.phaseEnd' : mission.id === '2.4' ? 'story.phaseEnd2' : mission.id === '3.6' ? 'story.phaseEnd3' : mission.id === '4.6' ? 'story.phaseEnd4' : null
    if (mission.id === '6.5') { const tamat = () => show('done', () => [logo(), el('h2', '', t('story.phaseEnd6')), row('ms-goals', ...(['siap', 'penjaga'] as const).map(a => el('p', akhir(a) ? 'on' : '', akhir(a) ? t(`m65.${a}`) : t('m65.belum')))), el('p', 'ms-time', t('m65.plus')), row('ms-acts', button(t('story.list'), board), ...akhirnya(tamat), button(t('m65.ulang'), () => fly(true, 2)), button(t('story.home'), leave, 'go'))]); return tamat() }
    show('done', () => [
      ...(phase ? [logo()] : []), el('h2', '', t(phase ?? 'story.done')), el('p', '', `${mission.uji ? t('uji.label') : mission.id}  ${t(`m${mission.id}` as Key)}, ${t(`level.${level()}`)}`),
      ...(o.peta ? [peta(o.peta)] : [row('ms-goals', ...o.stars.map((s, i) => { const n = el('p', s ? 'on' : ''); n.style.animationDelay = `${i * 0.18}s`; n.append(el('i', '', '★'), el('span', '', t(`m${mission.id}.star${i}` as Key))); return n }))]),
      el('p', 'ms-time', `${o.time === undefined ? '' : t('story.time', { t: clock(o.time) })}${o.rank ? `, ${t('story.rank', { n: o.rank })}` : ''}${record ? `. ${t('story.record')}!` : ''}`),
      row('ms-acts', button(t('story.list'), board), button(t('story.again'), () => fly(true)), ...(next?.load && !diSini(next.id) && rumah(phaseOf(next.id)) ? seberang(phaseOf(next.id), `${t('story.tab', { n: phaseOf(next.id) })} ↗`) : [button(t('story.next'), () => { if (next?.load && diSini(next.id)) { mission = next; void enter() } else board() }, 'go')])),
    ])
  }

  /** muat dunia misi yang dipilih; dunia misi sebelumnya dilepas dulu supaya memori HP tidak dobel */
  let loaded: Mission | null = null, life = new AbortController()
  async function open() {
    if (loaded === mission) return true
    life.abort(); life = new AbortController(); loaded = mission; stage = null
    if (!holding()) loading(t(`m${mission.id}` as Key)); show('cut', () => []) // gambar terakhir penutup menutupi pergantian dunianya
    await new Promise(ok => requestAnimationFrame(() => setTimeout(ok, 30))) // beri kesempatan judulnya tampil
    if (signal.aborted) return false
    stage = mission.load!({ signal: life.signal, radio, scene: { ready: cutsceneReady, manga: mangaReady, warm: warmManga, says: saidInManga, play: middle }, win: o => void won(o), fail: failed, part: n => markPart(mission.id, n) })
    if (stage) document.getElementById('load')?.remove()
    return !!stage
  }

  signal.addEventListener('abort', () => { dropManga(); document.querySelectorAll('.mg-ghost, .ms-ribbon').forEach(n => n.remove()); life.abort(); radio.clear(); show('', null); document.body.classList.remove('ms-fly'); layer.replaceChildren(); layer.className = ''; $('ms-world').replaceChildren(); $('ms-hud').className = '' })
  pauseBtn.addEventListener('click', pause, { signal })
  addEventListener('keydown', e => { if (e.code === 'Escape' && !e.repeat) pause() }, { signal })
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause() }, { signal }) // telepon masuk atau pindah aplikasi
  onLang(() => { paint?.(); radio.redraw() }, signal)
  void Promise.all([open(), loadManga()]).then(([ok]) => {
    if (!ok) return
    if (how) { const next = nextMission(); if (how === 'daftar' || !next) return board(); mission = next; return void enter() }
    if (q.has('cs')) void scene(q.get('cs')!).then(ok => { document.body.dataset.cs = 'selesai'; if (ok) board() }) // ?cs=1.1-buka : langsung satu cutscene, untuk uji. &detik=20 membekukannya
    else if (q.has('sim')) { show('', null); $('ms-hud').className = 'on' }
    else if (q.has('hanggar')) hangar(); else if (q.has('langsung')) fly(false); else if (q.has('misi')) void enter(); else board() // ?misi=1.1&langsung=1 : langsung terbang, untuk uji
  })
}
