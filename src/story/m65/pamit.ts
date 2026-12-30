// Babak A 6.5: lapangan akademi di malam terakhir. Pemain menyentuh seseorang, Bayu berjalan ke sana, lalu pemain sendiri yang bertanya "Siap?". Urutannya bebas, kecuali Sekar yang selalu terakhir.
// Kalimat narator dari docs/naskah/vo/6.5.md; dialognya dari naskah. Togar atau Laras tidak punya dialog di naskah, jadi hanya mengangguk.
import { currentLang, onLang, t } from '../../i18n'
import { tertahan } from '../../layar'
import { beep, buzz, hush } from '../../sound'
import { ADEGAN, type CutsceneHost } from '../cutscene'
import type { Dwi } from '../f6/adegan'
import { H, TOKOH, W, bintang, bukit, bulat, damar, garis, kotak, langit, orang, pendar, pipit, type Orang } from '../f6/lukis'
import type { Code } from '../naskah.gen'
import { read } from '../radio'
import { selamat52 } from '../save'

type Kata = Dwi | Code
interface Tamu { id: string; nama: Dwi; /** letak kaki di lukisan, dan titik berhenti Bayu */ x: number; y: number; ke: number; /** sebelum ditanya */ buka: Kata[]; /** jawabannya */ jawab: Kata[]; nada: number }
const tamu = (): Tamu[] => {
  const s = selamat52(), nama = s === 'togar' ? 'Togar' : 'Laras'
  return [
    { id: 'zainab', nama: ['Zainab, lewat radio', 'Zainab, by radio'], x: 30, y: 84, ke: 44, nada: 523, buka: [['Zainab sudah di Kano, di bawah pohon mangganya. Suaranya masuk lewat radio.', 'Zainab was already in Kano, beneath her mango tree. Her voice came over the radio.']], jawab: ['6.5-02'] },
    { id: 'hana', nama: ['Hana', 'Hana'], x: 64, y: 90, ke: 77, nada: 587, buka: [['Hana menyerahkan jam sakunya. Sekarang jam itu berdetak lagi.', 'Hana handed him her pocket watch. It was ticking again.']], jawab: ['6.5-03'] },
    { id: 'wulan', nama: ['Mayor Wulan', 'Major Wulan'], x: 98, y: 83, ke: 111, nada: 659, buka: [['Mayor Wulan mencoret nama terakhir di daftarnya. Namanya sendiri.', 'Major Wulan crossed out the last name on her list. Her own.']], jawab: ['6.5-04'] },
    { id: 'kawan', nama: [nama, nama], x: 132, y: 91, ke: 119, nada: 698, buka: [[`${nama} membagikan minuman hangat. Gelas yang terakhir untuk Bayu.`, `${nama} was handing out warm drinks. The last cup was for Bayu.`]], jawab: [[`${nama} mengangguk.`, `${nama} nodded.`]] },
    { id: 'marsekal', nama: ['Marsekal', 'The Marshal'], x: 166, y: 86, ke: 152, nada: 784, buka: [['Marsekal menyalakan lampu teras di sampingnya. Kali ini, ia membiarkannya menyala.', 'The Marshal switched on the porch lamp beside him. This time, he left it on.']], jawab: ['6.5-05'] },
    { id: 'sekar', nama: ['Sekar', 'Sekar'], x: 204, y: 92, ke: 191, nada: 880, buka: [['Tinggal Sekar. Ia mengencangkan satu baut yang sudah kencang. Lalu mengencangkannya lagi.', 'Only Sekar was left. She tightened a bolt that was already tight. Then she tightened it again.'], '6.5-06', ['Bayu mengambil kunci pas itu dari tangannya.', 'Bayu took the wrench from her hand.'], '6.5-07', ['Sekar tertawa. Lalu tawanya berubah, dan ia memeluk Bayu, keras sekali. Ia mundur, menghapus kacamatanya, dan berdiri tegak.', 'Sekar laughed. Then the laugh changed, and she hugged Bayu, very hard. She stepped back, wiped her glasses, and stood up straight.']], jawab: ['6.5-08'] },
  ]
}
const PENUTUP: Dwi[] = [['Sekar tersenyum di dalam cahaya itu. Satu tangannya masih terangkat, seperti mau membetulkan kacamata.', 'Sekar was smiling inside the light. One hand was still raised, as if to fix her glasses.'], ['Sekarang benar-benar sunyi.', 'Now it was truly quiet.'], ['Bayu naik ke Pipit. Sendirian.', 'Bayu climbed into the Pipit. Alone.']]

export function pamit(host: CutsceneHost): Promise<void> {
  const { root, signal } = host, daftar = tamu(), cahaya: Record<string, number> = {}, tidur = new Set<string>(), uji = new URLSearchParams(location.search).has('pilot')
  return new Promise(selesai => {
    const el = <K extends keyof HTMLElementTagNameMap>(tag: K, kelas: string, ke: HTMLElement) => { const n = document.createElement(tag); n.className = kelas; ke.append(n); return n }
    const wadah = el('div', 'f6-adegan f6-pamit', root), kanvas = el('canvas', '', wadah), kata = el('div', 'kata', wadah), nama = el('b', '', kata), teks = el('p', '', kata), lanjut = el('p', 'lanjut', wadah); kanvas.width = W; kanvas.height = H; const g = kanvas.getContext('2d')!
    let T = 0, bayu = 124, tujuan = 124, sampai: (() => void) | null = null, siapa: Tamu | null = null, baris: { k: Kata; part: number }[] = [], habis: () => void = () => {}, tampil = 0, tanya: HTMLButtonElement | null = null, lampu = 0, pergi = 0, usai = false
    hush(true); const berhenti = () => hush(false); signal.addEventListener('abort', berhenti)
    // --- tombol di atas tiap orang: cukup besar untuk jempol, dan namanya terbaca
    const pilih = daftar.map(o => { const b = el('button', 'f6-tamu', wadah); b.type = 'button'; b.style.left = `${(o.x / W) * 100}%`; b.style.top = `${((o.y - 11) / H) * 100 - 13}%`; el('span', '', b); b.addEventListener('pointerdown', e => e.stopPropagation()); b.addEventListener('click', e => { e.stopPropagation(); hampiri(o) }); return { o, b } })
    const boleh = (o: Tamu) => !tidur.has(o.id) && (o.id !== 'sekar' || tidur.size === daftar.length - 1)
    const bebas = () => !siapa && !usai
    function tulis() {
      const L = currentLang() === 'id' ? 0 : 1, q = baris[0]; for (const { o, b } of pilih) { b.hidden = !bebas() || !boleh(o); b.firstElementChild!.textContent = o.nama[L] }
      const dialog = typeof q?.k === 'string' ? read(q.k) : null; nama.hidden = !dialog; nama.textContent = dialog?.name ?? ''; nama.style.color = dialog?.color ?? ''; teks.textContent = q ? (dialog ? dialog.parts[q.part] : (q.k as Dwi)[L]) : bebas() ? t(tidur.size === daftar.length - 1 ? 'm65.sekar' : 'm65.hampiri') : ''
      kata.className = `kata${dialog ? '' : ' narasi'}${bebas() ? ' ajak' : ''}`; kata.hidden = !teks.textContent || !!tanya; lanjut.textContent = q && !tanya ? t('story.tap') : ''; if (tanya) tanya.textContent = t('m6.5')
    }
    onLang(tulis, signal)
    const urai = (k: Kata[]) => k.flatMap<{ k: Kata; part: number }>(k => (typeof k === 'string' ? read(k).parts.map((_, part) => ({ k, part })) : [{ k, part: 0 }]))
    const bicara = (k: Kata[], lalu: () => void) => { baris = urai(k); habis = lalu; tampil = performance.now(); tulis() }
    function hampiri(o: Tamu) { if (!bebas() || !boleh(o)) return; beep(700, 0.05, 0.03); siapa = o; tujuan = o.ke; tulis(); sampai = () => { if (o.id === 'marsekal') { lampu = 0.01; beep(980, 0.03, 0.04) } bicara(o.buka, () => tanyakan(o)) } }
    /** satu tekanan yang disengaja: jeda pendek supaya sentuhan dari kalimat sebelumnya tidak ikut menekan, dan sekali tekan tombolnya hilang */
    function tanyakan(o: Tamu) {
      const b = (tanya = el('button', 'besar siap', wadah)), sejak = performance.now(); b.type = 'button'; b.addEventListener('pointerdown', e => e.stopPropagation())
      b.addEventListener('click', e => { e.stopPropagation(); if (tanya !== b || performance.now() - sejak < 450) return; tanya = null; b.remove(); buzz(30); beep(o.nada / 2, 0.4, 0.03); bicara(o.jawab, () => { tidur.add(o.id); cahaya[o.id] = 0.001; beep(o.nada, 1.6, 0.03, o.nada * 1.002); setTimeout(() => { if (signal.aborted) return; siapa = null; if (o.id === 'sekar') { usai = true; tujuan = 222; bicara(PENUTUP, () => { berhenti(); selesai() }) } tulis() }, uji ? 200 : 1700) }) }); tulis()
    }
    const maju = () => { if (!baris.length || tanya || performance.now() - tampil < 250) return; beep(900, 0.03, 0.02); baris.shift(); tampil = performance.now(); const h = habis; if (!baris.length) { tulis(); h() } else tulis() }
    root.addEventListener('click', maju, { signal }); addEventListener('keydown', e => { if (!['Space', 'Enter'].includes(e.code) || e.repeat) return; e.preventDefault(); if (tanya) tanya.click(); else if (bebas()) { const o = daftar.find(boleh); if (o) hampiri(o) } else maju() }, { signal })
    if (uji) { const j = setInterval(() => { if (signal.aborted) return clearInterval(j); if (tanya) tanya.click(); else if (bebas()) { const o = daftar.find(boleh); if (o) hampiri(o) } else maju() }, 260) }

    const sosok = (o: Tamu): Orang => TOKOH[o.id === 'kawan' ? selamat52() : o.id]
    function gambar() {
      langit(g, ['#0a0c22', '#121838', '#232a5a'], 0, 66); bintang(g, 60, 52, T); bukit(g, 68, 16, '#2c2430', 1.3); bukit(g, 72, 9, '#20202e', 2.1)
      // akademi yang tidur di dalam damar: tepinya berhenti rapi di pinggir rumput
      for (let i = 0; i < 9; i++) { const x = 14 + i * 27, h = 9 + ((i * 7) % 11); kotak(g, x, 66 - h, 18, h + 6, '#3a2a2c'); bulat(g, x + 9, 66 - h * 0.4, 15, '#a8641c', 0.5, h * 0.9); if (Math.sin(T * 1.4 + i * 1.7) > 0.2) bulat(g, x + 9, 66 - h * 0.4, 6, '#ffc95e', 0.35, 4) }
      kotak(g, 0, 70, W, H - 70, '#22382e'); for (let i = 0; i < 90; i++) kotak(g, (i * 53) % W, 71 + ((i * 29) % 40), 2, 1, i % 2 ? '#2f4c3a' : '#1b2c28')
      // lampu kecil di rumput, selimut, dan bantal
      for (let i = 0; i < 13; i++) { const x = 9 + i * 18.5, y = 76 + ((i * 13) % 27); pendar(g, x, y, 5, '#ffd98a', 0.5); kotak(g, x, y - 1, 1, 3, '#ffe9a8') } for (const [x, y, k] of [[50, 97, '#a04a58'], [84, 99, '#4f6f9a'], [146, 98, '#b98a4e']] as const) { kotak(g, x, y, 17, 5, k); kotak(g, x + 1, y - 1, 5, 3, '#f0e4d8') }
      // Pipit, gundukan bersyal merah, kursi, dan lampu teras
      pipit(g, 219, 86); bulat(g, 184, 86, 9, '#4a3a30', 1, 4); garis(g, 178, 83, 189, 82, '#d8362a', 2); kotak(g, 188, 82, 2, 5, '#d8362a'); if (lampu) { pendar(g, 176, 70, 22 * Math.min(1, lampu), '#ffe0a0', 0.8) } kotak(g, 176, 71, 1, 16, '#5d5b74'); kotak(g, 174, 67, 5, 5, lampu ? '#fff6d8' : '#3a3950')
      const urut = [...daftar.map(o => ({ y: o.y, f: () => tokoh(o) })), { y: 93, f: () => { if (!usai || bayu < 214) orang(g, bayu, 95 + (Math.abs(bayu - tujuan) > 1 ? (Math.floor(T * 7) % 2 ? 0 : -1) : 0), { ...TOKOH.bayu, balik: tujuan < bayu - 0.5 || (!!siapa && siapa.x < siapa.ke && Math.abs(bayu - tujuan) < 1) }, 'berdiri', T) } }].sort((a, b) => a.y - b.y); for (const u of urut) u.f()
      if (pergi) { g.fillStyle = `rgba(10,8,20,${Math.min(1, pergi)})`; g.fillRect(0, 0, W, H) }
    }
    function tokoh(o: Tamu) {
      const { x, y } = o; if (o.id === 'zainab') { kotak(g, x - 5, y - 8, 10, 2, '#7a5a42'); kotak(g, x - 4, y - 6, 1, 6, '#5a4234'); kotak(g, x + 3, y - 6, 1, 6, '#5a4234'); kotak(g, x - 5, y - 15, 1, 8, '#7a5a42'); kotak(g, x - 3, y - 13, 8, 5, '#c8762e'); kotak(g, x - 2, y - 12, 3, 3, '#2a1c22'); kotak(g, x + 4, y - 19, 1, 7, '#b9b8c8'); if (siapa === o && Math.floor(T * 6) % 2) kotak(g, x + 2, y - 12, 2, 1, '#8ff5bb') }
      else if (o.id === 'marsekal') { kotak(g, x - 5, y - 4, 9, 2, '#7a5a42'); kotak(g, x - 5, y - 13, 1, 10, '#7a5a42'); orang(g, x, y, sosok(o), 'duduk', T) } else orang(g, x, y, { ...sosok(o), balik: o.ke < o.x, tangan: siapa === o || tidur.has('sekar') && o.id === 'sekar' ? (o.id === 'sekar' ? 'atas' : 'depan') : undefined }, 'berdiri', T)
      const k = cahaya[o.id]; if (k) { const q = Math.min(1, k); damar(g, x, y - 9, 4 + 9 * q, 4 + 10 * q, T, 0.25 + 0.3 * q); if (k < 1.3) pendar(g, x, y - 9, 30 * Math.sin(Math.min(1, k / 1.3) * Math.PI), '#fff0b8', 0.7) }
    }
    let dulu = performance.now(), lukis = 0
    requestAnimationFrame(function bingkai(now) {
      if (signal.aborted) return; const dt = tertahan() ? 0 : Math.min(0.1, (now - dulu) / 1000); dulu = now; T += dt; for (const k in cahaya) cahaya[k] += dt * 0.7; if (lampu) lampu += dt * 2; if (usai && baris.length <= 1 && bayu > 213) pergi += dt * 0.5
      const s = Math.sign(tujuan - bayu) * dt * (uji ? 400 : 52); if (Math.abs(tujuan - bayu) <= Math.abs(s) || !s) { bayu = tujuan; const f = sampai; sampai = null; if (dt) f?.(); else sampai = f } else bayu += s
      if (now - lukis > 48) { lukis = now; g.setTransform(1, 0, 0, 1, 0, 0); gambar(); root.dataset.pamit = JSON.stringify({ tidur: [...tidur], siapa: siapa?.id ?? null, tanya: !!tanya, usai }) } requestAnimationFrame(bingkai)
    })
    tulis()
  })
}
ADEGAN['6.5-pamit'] = pamit
