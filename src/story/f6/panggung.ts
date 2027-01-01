// Panggung bersama misi terbang Fase 6: dunia berlangit biru, HUD "Diselamatkan" dengan lima komponen yang padam satu per satu, radar, lampu misil manusia (tanpa cincin), dan alur menang, gagal, serta ulang.
import { searahMisil } from '../searah'
import * as THREE from 'three'
import { level as savedLevel } from '../../difficulty'
import type { Flight, Input } from '../../flight'
import type { Theme } from '../../glsl'
import { onLang, t, type Key } from '../../i18n'
import { LANGIT, type Siang } from '../../langit'
import type { Rancangan } from '../../pesawat/fase3/alat'
import { beep, buzz, danger, flyby, hush, startMusic, water } from '../../sound'
import { $ } from '../../stage'
import { cincin } from '../../tombol'
import { heightAt, type Bare, type Shape } from '../../world'
import type { MissionHost, MissionId, MissionStage } from '../missions'
import { PipitEngine } from '../pipit'
import { makeRig, type RigSetup } from '../rig'
import { catatSelamat, selamatSebelum } from '../save'
import { AMBER_WING_RUPA, UKURAN, amberWing } from './rupa'
import { deret } from './ikon'
import type { Ancaman } from './rudal'
import { makeSelubung } from './selubung'
import './f6.css'

export interface Titik { x: number; z: number; warna: string; besar?: number }
export interface Atur6 {
  id: MissionId; /** kelas body tambahan */ kelas: string; shape: Shape; bare?: Bare; langit?: Siang; theme?: Theme; skin?: Rancangan | 'pipit'; size?: number; lain?: Partial<RigSetup>
  /** komponen yang sudah dilepas sebelum misi ini */ lepas: number; /** tombol misil dipakai */ misil: boolean
  flight(): Flight; hp(): [now: number, max: number]; terbang(): boolean; ancam?: Ancaman; rolled?(): void; missile?(): void; selamat?(): number; selubung?: number
}
export interface Isi6 {
  mulai(quick: boolean, from: number): void; /** dunia kembali ke keadaan awal, untuk latar menu */ latar(): void
  /** satu langkah: aturan lebih dulu, lalu rig.pose dan rig.tick dipanggil panggung, lalu `sesudah` */ langkah(dt: number, inp: Input): void; sesudah(dt: number, main: boolean): void
  gambar(live: boolean): void; status(): object; bot(name: string | null): (dt: number) => Input; checkpoint(): number; waktu(): number
  /** sesudah gambar utama selesai, misalnya kaca spion */ sesudahGambar?(): void
  /** kamera khusus; false = kamera kejar biasa */ kamera?(): boolean; /** pembekuan gambar untuk uji: nama kunci alamat -> syarat */ beku?: Record<string, (v: number) => boolean>
}

export function panggung6(host: MissionHost, set: Atur6) {
  const { signal, radio } = host, q = new URLSearchParams(location.search), num = (k: string, d: number) => Number(q.get(k) ?? d)
  let mode: 'latar' | 'main' = 'latar', out = 0, isi!: Isi6, gagalKarena: Key = 'm6.jatuh', gagalUlang: Key | undefined, bintang: [boolean, boolean, boolean] = [true, false, false], maks = 9, beepT = 0, nyala = 0, inside = false, alarm = false, kilas = 0, tampil = -1, diam = false, film: { sisa: number; lambat: number; kamera: (k: number, dt: number) => void; total: number } | null = null
  const cold = new PipitEngine(), T = set.lain ?? {}
  const rig = makeRig(host, { shape: set.shape, bare: set.bare, theme: set.theme ?? 'siang', langit: set.langit ?? LANGIT.banda, skin: set.skin ?? AMBER_WING_RUPA, size: set.size ?? UKURAN, flight: set.flight, canRoll: () => mode === 'main' && set.terbang(), rolled: () => { set.ancam?.rolled(); set.rolled?.() }, urgent: () => (set.ancam?.near?.tti ?? 9) < 2.4, missile: () => { if (mode === 'main' && !rig!.paused && set.terbang()) set.missile?.() }, ...T })
  if (!rig) return null
  const { scene, uniforms, jet, fx, msg } = rig, cls = document.body.classList; cls.add('ms-f6', set.kelas); if (set.misil) cls.add('ms-hold')
  radio.patient = true
  signal.addEventListener('abort', () => { cls.remove('ms-f6', 'ms-hold', 'ms-film', set.kelas); danger(false); water(0); if (diam) hush(false); radio.patient = false })

  // --- HUD
  const el = <K extends keyof HTMLElementTagNameMap>(tag: K, kelas = '') => { const n = document.createElement(tag); n.className = kelas; return n }, tulis = (n: Element, w: string) => { if (n.textContent !== w) n.textContent = w }
  const kiri = el('div', 'f6-kiri'), hitung = el('div', 'f6-hitung'), hitungT = el('span'), hitungN = el('b'), baris = el('div', 'f6-baris'), perisai = el('div', 'f6-perisai'), tugas = el('div', 'f6-tugas'), judul = el('b'), catatan = el('small'), lampu = el('span', 'ms-lamp'), putih = el('span', 'f6-putih'), peta = el('canvas', 'f6-radar')
  hitung.append(hitungT, hitungN); baris.append(perisai, deret(set.lepas)); tugas.append(judul, catatan); kiri.append(hitung, baris, tugas); if (!set.lepas) kiri.append(peta); peta.width = peta.height = 39
  const bars: { n: HTMLElement; s: HTMLElement }[] = [], dunia = $('ms-world'); dunia.replaceChildren(putih, kiri, lampu); lampu.hidden = true; onLang(() => tulis(hitungT, t('m6.selamat')), signal)
  const hud = $('ms-hud'), misilIsi = set.misil ? cincin('missile', 1) : null; let hearts: HTMLElement[] = []
  // --- misil manusia: badan dan asapnya
  const pool = Array.from({ length: 4 }, () => { const m = jet.buildMissile(); m.scale.setScalar(2.4); m.visible = false; scene.add(m); return { m, id: -1, puff: 0 } }), v = new THREE.Vector3(), selubung = makeSelubung(scene, uniforms, set.selubung ?? 0)
  uniforms.uClear.value = 1; const sayap = amberWing(jet.group, set.lepas)

  const P = {
    rig, sayap, el, tulis, dunia, selubung, kiri, get main() { return mode === 'main' }, get live() { return mode === 'main' && set.terbang() }, q, num,
    /** kotak tujuan: judul, catatan, dan meter */
    tugas(j: string, c: string, meter: { k: number; teks: string; warna?: string; hot?: boolean }[] = []) {
      tulis(judul, j); tulis(catatan, c); catatan.hidden = !c
      while (bars.length < meter.length) { const n = el('div', 'f6-bar'), s = el('span'); n.append(s); tugas.append(n); bars.push({ n, s }) }
      bars.forEach((b, i) => { const m = meter[i]; b.n.hidden = !m; if (!m) return; b.n.style.setProperty('--k', `${Math.round(m.k * 100)}%`); b.n.style.setProperty('--warna', m.warna ?? '#d9822a'); b.n.classList.toggle('hot', !!m.hot); tulis(b.s, m.teks) })
    },
    /** angka di HUD bertambah: seluruh yang diselamatkan sejak Fase 6 mulai */
    hitung(n: number) { const s = selamatSebelum(set.id) + n; if (s === tampil) return; if (tampil >= 0 && s > tampil) { hitung.classList.remove('naik'); void hitung.offsetWidth; hitung.classList.add('naik') } tampil = s; tulis(hitungN, String(s)) },
    radar(list: Titik[]) {
      if (set.lepas) return; const c = peta.getContext('2d')!, f = set.flight(), s = Math.sin(f.yaw), k = Math.cos(f.yaw); c.clearRect(0, 0, 39, 39); c.fillStyle = '#0d1c22d8'; c.beginPath(); c.arc(19.5, 19.5, 19, 0, 7); c.fill(); c.strokeStyle = '#5fe39a'; c.stroke(); c.fillStyle = '#5fe39a50'; c.fillRect(19, 2, 1, 35); c.fillRect(2, 19, 35, 1)
      for (const p of list) { let x = (p.x - f.pos.x) * k - (p.z - f.pos.z) * s, y = (p.x - f.pos.x) * s + (p.z - f.pos.z) * k; const d = Math.hypot(x, y), m = Math.min(17, (d / 1500) * 17) / (d || 1); x = Math.round(19 + x * m); y = Math.round(19 + y * m); const b = p.besar ?? 2; c.fillStyle = p.warna; c.fillRect(x - (b >> 1), y - (b >> 1), b, b) } c.fillStyle = '#fff'; c.fillRect(19, 18, 1, 3)
    },
    kilat(k = 1) { kilas = Math.max(kilas, k) },
    diam(on: boolean) { if (on !== diam) hush((diam = on)) },
    /** misi tamat: menunggu radio, paling lama `lama` detik */
    menang(b: [boolean, boolean, boolean], lama = 3.2) { if (out > 0) return; bintang = b; maks = lama; out = 0.01; host.scene.warm(`${set.id}-tutup`, true); if (set.selamat) catatSelamat(set.id, set.selamat()) },
    gagal(karena: Key, ulang?: Key, tunda = 2.4) { gagalKarena = karena; gagalUlang = ulang; radio.clear(); out = -tunda; beep(262, 1.6, 0.05, 131) },
    pasang(o: Isi6): MissionStage {
      isi = o
      function step(dt: number, inp: Input) {
        kilas = Math.max(0, kilas - dt * 1.5); if (mode === 'latar') { rig!.orbit(dt, set.flight().pos.y - 6); rig!.pose(dt); jet.trail.visible = false; isi.sesudah(dt, false); fx.step(dt); return }
        if (film) { if ((film.sisa -= dt) <= 0) { film = null; rig!.snap() } else { dt *= film.lambat; inp = { ...inp, x: 0, y: 0, burner: false } } }
        isi.langkah(dt, inp); rig!.pose(dt); jet.trail.visible = true; rig!.tick(dt); sayap?.langkah(set.flight().burn, dt); isi.sesudah(dt, true); if (set.ancam) peringatan(dt, set.ancam)
        if (out < 0 && (out += dt) >= 0) { out = 0; radio.clear(); hud.classList.remove('on'); host.fail(0, gagalKarena, gagalUlang) }
        else if (out > 0 && ((out += dt) > maks || (out > 1.4 && !radio.busy))) { out = 0; hud.classList.remove('on'); P.diam(false); host.win({ time: isi.waktu(), stars: bintang }) }
      }
      /** lampu dan nada: makin rapat = makin dekat, lalu hijau saat waktunya Roll. Tidak pernah ada cincin */
      function peringatan(dt: number, a: Ancaman) {
        for (const m of pool) if (!a.shots.some(s => s.id === m.id)) { m.id = -1; m.m.visible = false }
        for (const s of a.shots) { let m = pool.find(m => m.id === s.id); if (!m) { m = pool.find(m => m.id < 0); if (!m) continue; m.id = s.id; m.m.visible = true } m.m.position.copy(s.pos); m.m.lookAt(v.copy(s.pos).sub(s.dir)); searahMisil(m.m, dt); if ((m.puff += dt) > 0.022) { m.puff = 0; fx.trail(s.pos) } }
        const n = a.near; nyala = Math.max(0, nyala - dt); if (!!n !== alarm) danger((alarm = !!n)); if (!n) { inside = false; return }
        if ((beepT -= dt) < 0) { beepT = a.now ? 0.075 : Math.min(0.62, Math.max(0.11, n.tti * 0.18)); nyala = beepT * 0.55; if (a.now) beep(1760, 0.055, 0.06); else beep(880, 0.05, 0.04) } if (a.now && !inside) { inside = true; buzz(60) }
      }
      function draw() {
        const on = mode === 'main', live = on && set.terbang(), [hp, max] = set.hp(), a = set.ancam, n = live ? a?.near : null
        cls.toggle('ms-film', on && !!film); if (on && film) { film.kamera(1 - film.sisa / film.total, 1 / 60); rig!.lens(); rig!.reticle(false) } else if (on && !isi.kamera?.()) { rig!.chase(); rig!.reticle(live) }
        if (hearts.length !== max) { hearts = Array.from({ length: max }, () => document.createElement('i')); perisai.replaceChildren(...hearts) } hearts.forEach((h, i) => { h.className = i < hp ? 'on' : '' }); perisai.hidden = set.lepas > 2
        kiri.hidden = !on || cls.contains('ms-film'); if (set.selamat) { P.hitung(set.selamat()); hitung.hidden = !tampil && set.id !== '6.1' } /* di 6.1 angkanya memang mulai dari nol, menyambung 6.0 */ putih.style.opacity = kilas ? (kilas * kilas * 0.85).toFixed(3) : '0'
        lampu.hidden = !n; if (n) { const k = a!.shots.filter(s => s.live).length, cue = a!.now && a!.jendela().cue; lampu.className = `ms-lamp${nyala > 0 ? ' lit' : ''}${cue ? ' now' : ''}`; tulis(lampu, cue ? t('m6.sekarang') : k > 1 ? t('m6.misil2', { n: k }) : t('m6.misil')) }
        isi.gambar(live); rig!.draw(cold); isi.sesudahGambar?.(); const f = set.flight(); if (live && a?.now && a.jendela().cue && !f.rollWait) $('fire').className = 'now'; else if (live && f.rollWait > 0) $('fire').className = 'wait'
      }
      function begin(quick: boolean, from: number) { mode = 'main'; rig!.paused = false; out = 0; nyala = kilas = 0; tampil = -1; film = null; rig!.input.top = false; rig!.input.used = false; jet.group.visible = true; P.diam(false); rig!.clear(); if (!quick) rig!.forget(); isi.mulai(quick, from); rig!.snap(); hud.classList.add('on'); startMusic(); buzz(20) }
      const api: MissionStage = {
        idle() { mode = 'latar'; water(0); P.diam(false); rig!.paused = false; hud.classList.remove('on'); rig!.clear(); out = 0; kilas = 0; film = null; cls.remove('ms-film'); if (alarm) danger((alarm = false)); for (const m of pool) { m.id = -1; m.m.visible = false } jet.group.visible = true; isi.latar(); rig!.snap(); rig!.orbit(0, set.flight().pos.y - 6) },
        start: (_, quick) => begin(quick, num('dari', 0)), retry: () => begin(true, isi.checkpoint()), pause(on) { rig!.paused = on; if (on) water(0) },
      }
      // ?misi=6.1&langsung=1&dari=1&detik=20&pilot=rapi : bekukan gambar pada detik ke-20. Kunci lain ada di `beku` tiap misi; &lagi=0.5 = sekian detik sesudahnya
      const kunci = ['detik', ...Object.keys(isi.beku ?? {})].find(k => q.has(k))
      if (kunci) { P.beku = true
        cls.add('ms-fly'); begin(false, num('dari', 0)); const pilot = isi.bot(q.get('pilot') ?? 'rapi'); host.fail = () => {}; host.win = () => {}; const syarat = kunci === 'detik' ? (x: number) => isi.waktu() >= x : isi.beku![kunci], maju = () => { rig!.time = uniforms.uTime.value += 1 / 60; step(1 / 60, pilot(1 / 60)) }; let sejak = -1
        for (let i = 0; i < 60 * 600; i++) { maju(); if (i % 5 === 0) rig!.chase(); if (sejak < 0 && syarat(num(kunci, 0))) sejak = 0; if (sejak >= 0 && (sejak += 1 / 60) >= num('lagi', 0)) break }
        addEventListener('uji-maju', () => { for (let i = 0; i < 3; i++) maju(); draw() }); draw(); if (q.has('lihat')) { const [x, y, z, a, b, c] = q.get('lihat')!.split(',').map(Number); rig!.camera.position.set(x, y, z); rig!.camera.lookAt(a, b, c); rig!.camera.fov = 50; rig!.lens(); rig!.draw(cold) }
        document.body.dataset.ready = JSON.stringify({ ...isi.status(), tris: rig!.renderer.info.render.triangles, calls: rig!.renderer.info.render.calls }); return { idle() {}, start() {}, retry() {}, pause() {} }
      }
      let auto = q.has('pilot') ? isi.bot(q.get('pilot')) : null; api.idle()
      rig!.run({ speed: num('cepat', 1), step: dt => step(dt, auto && mode === 'main' ? auto(dt) : rig!.input), frame: draw, playing: () => mode === 'main', quiet: () => mode === 'latar', burn: () => set.flight().burn, state: () => ({ misi: set.id, mode, ...isi.status() }) })
      return api
    },
    /** tempel tulisan ke benda, dengan panah kiri atau kanan kalau di luar layar */
    tandai(n: HTMLElement, p: THREE.Vector3, tepi = true) { rig!.pin(n, p, tepi, [184, 100]); if (tepi && n.classList.contains('edge')) { const f = set.flight(); n.dataset.side = Math.sin(Math.atan2(-(p.x - f.pos.x), -(p.z - f.pos.z)) - f.yaw) > 0 ? 'kiri' : 'kanan' } },
    /** letak penanda di layar sesudah `tandai` */
    letak(n: HTMLElement): [number, number] { const m = /translate\(([-\d.]+)px, ?([-\d.]+)px\)/.exec(n.style.transform); return m ? [Number(m[1]), Number(m[2])] : [-999, -999] },
    /** cincin tombol misil */
    misil(sisa: number, siap: boolean) { misilIsi?.(sisa <= 0 ? 1 : 0, sisa > 0 ? 1 - Math.min(1, sisa) : 0); $('missile').className = sisa > 0 ? 'wait' : siap ? 'now' : '' },
    /** momen besar: kamera lepas dari jet selama `detik`, waktunya melambat, dan kendali dipegang sendiri. kamera(0..1) mengatur letaknya */
    film(detik: number, lambat: number, kamera: (k: number, dt: number) => void) { film = { sisa: detik, total: detik, lambat, kamera } }, /** gambar dibekukan untuk uji */ beku: false, get dalamFilm() { return !!film },
    /** kelopak cahaya damar di sebuah titik */
    letusan(p: THREE.Vector3) { for (let i = 0; i < 10; i++) fx.flare(v.set(p.x + (Math.random() - 0.5) * 60, p.y + (Math.random() - 0.5) * 30, p.z + (Math.random() - 0.5) * 60)) },
    lolos() { msg(t('say.dodged'), true, 1); flyby(); beep(880, 0.16, 0.05, 1760); buzz(30) },
    tanah: (x: number, z: number) => Math.max(0, heightAt(x, z)), savedLevel,
  }
  return P
}
export type Panggung = NonNullable<ReturnType<typeof panggung6>>
