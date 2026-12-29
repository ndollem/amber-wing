// Misi 6.2 Harmattan: Zainab memburu Bayu di atas Kano. Bertahan sampai suara ketiga masuk ke radio. Aturannya di harmattan.ts, bendanya di benda.ts.
import * as THREE from 'three'
import { level as savedLevel } from '../../difficulty'
import { t, type Key } from '../../i18n'
import { LANGIT } from '../../langit'
import { beep, buzz, flyby, guns, hurtSound, launch } from '../../sound'
import { panggung6 } from '../f6/panggung'
import { inMirror, makeMirror } from '../mirror'
import type { MissionHost, MissionStage } from '../missions'
import type { Code } from '../naskah.gen'
import { dibiarkan34 } from '../save'
import { kawan } from '../skuadron'
import { gundul, kano } from '../m34/kano'
import { makeHangus } from './benda'
import { HABITS, Harmattan, PASAR, PUTARAN, jelagaDekat, makePilot } from './harmattan'

export function load(host: MissionHost): MissionStage | null {
  const { radio } = host, run = new Harmattan(savedLevel()), utuh = dibiarkan34()
  const P = panggung6(host, { id: '6.2', kelas: 'ms-harmattan', shape: kano, bare: () => true, langit: LANGIT.kano, lepas: 1, misil: true, lain: { dune: { h: 90, x: 5600, z: 6200, r: 9000 } }, flight: () => run.f, hp: () => [run.hp, run.tune.hp], terbang: () => run.flying && run.phase !== 'terkunci' && run.phase !== 'hana', ancam: run.ancam, selamat: () => 0, missile: () => { if (!run.lepas()) beep(220, 0.1, 0.04) } })
  if (!P) return null; void gundul
  const { rig, el, tulis, dunia } = P, { scene, uniforms, jet, fx, msg, say } = rig, view = makeHangus(scene, uniforms, fx, utuh), zainab = kawan(scene, uniforms, 'zainab'), hana = kawan(scene, uniforms, 'hana'), mirror = makeMirror(scene, uniforms, [scene.children[0]]); inMirror(zainab.group)
  const damar = Array.from({ length: 3 }, () => { const m = jet.buildMissile(); m.scale.setScalar(2); m.visible = false; scene.add(m); return m })
  document.body.classList.add('ms-hunted'); host.signal.addEventListener('abort', () => document.body.classList.remove('ms-hunted'))
  // --- HUD
  const tag = el('span', 'f6-jatuh f6-musuh'), tagH = el('span', 'ms-tag'), tanya = el('span', 'f6-tanya tidak'), kata = el('b'), kolom = Array.from({ length: 3 }, () => el('span', 'f6-jatuh f6-kawan')), kunci = el('span', 'f6-kunci'), kabut = el('span', 'f6-jelaga'); tanya.append(kata, el('u')); tagH.style.setProperty('--who', '#f6e7d8'); dunia.append(kabut, ...kolom, tag, tagH, tanya, kunci)
  const p = new THREE.Vector3(); let nada = 0, hitam = 0, giliran = 0
  const BARIS: Code[] = utuh.length ? ['6.2-07', '6.2-08', '6.2-08b' as Code] : ['6.2-07', '6.2-08']

  run.on = {
    tembak: pertama => { launch(); beep(520, 0.28, 0.05, 260); if (pertama) msg(t('m62.latih'), false, 5) }, lolos: () => { P.lolos(); if (run.phase === 'latihan') say(['6.2-04'], true) }, salah: s => msg(t(s === 'early' ? 'say.early' : 'say.late'), false, 1),
    kena: () => { hurtSound(); fx.kill(run.f.pos); rig.shake = 1; buzz([120, 50, 160]); if (run.phase !== 'gagal') msg(t(run.phase === 'latihan' ? 'm62.latihLagi' : 'm6.kena'), false, 1.6) },
    putaran: n => { msg(t(`m62.p${n}` as Key), false, 5); beep(392, 0.3, 0.05, 523); if (n === 1) say(['6.2-04']); if (n === 2) say(['6.2-05']) },
    garis: () => { beep(1046, 0.09, 0.05); beep(1046, 0.09, 0.05, 880) }, senapan: () => { guns(12); rig.shake = Math.max(rig.shake, 0.25) }, hindar: () => { flyby(); buzz(20) },
    naik: () => { beep(740, 0.2, 0.05, 990); if (!rig.talking) msg(t('m62.cari'), false, 2) }, sembunyi: () => { hitam = 1 }, lepas: () => { msg(t('m62.lepas'), true, 1.6); beep(880, 0.2, 0.05, 440) }, kunci: () => { launch(); beep(1320, 0.5, 0.06) }, tinggi: () => msg(t('m62.tinggi'), false, 1.8),
    misil: () => launch(), tolak: () => { msg(t('m62.tolak'), false, 2.4); beep(330, 0.3, 0.04, 220) },
    terkunci: () => { msg('', false, 0); P.diam(true); say(['6.2-06'], true); giliran = 0 }, hana: () => { say(BARIS, true); flyby() }, diam: () => { beep(440, 0.6, 0.04, 220); P.kilat(0.3); P.film(5.5, 0.9, k => { const c = rig.camera, a = PASAR.arah + 0.7 + k * 0.5; c.position.set(PASAR.x + Math.sin(a) * (330 - 110 * k), 150 - 60 * k, PASAR.z + Math.cos(a) * (330 - 110 * k)); c.lookAt(PASAR.x, 14 + 40 * (1 - k), PASAR.z); c.fov = 46 }) },
    selesai: () => P.menang([true, run.nembak === 0, run.hits === 0], 5.6), gagal: () => { fx.kill(run.f.pos); P.gagal('m6.jatuh', run.checkpoint ? (`m62.a${run.checkpoint}` as Key) : undefined) },
  }
  return P.pasang({
    mulai(_, from) { run.reset(savedLevel(), from); nada = 0; hitam = 0; giliran = 0; if (from) run.on.putaran?.(from) },
    latar() { run.reset(savedLevel()); view.step(run, 0) },
    langkah: (dt, inp) => run.step(dt, inp),
    sesudah(dt, main) {
      const { z, h } = run; view.step(run, dt); const g = zainab.group; g.visible = main; g.position.copy(z.pos); g.rotation.set(z.pitch, z.yaw, z.bank); zainab.trail.visible = main && z.depan > 0.5; zainab.trailStep(dt); zainab.u.uBurn.value = z.burn; zainab.u.uGround.value.y = P.tanah(z.pos.x, z.pos.z)
      hana.group.visible = main && h.ada; hana.trail.visible = false; if (h.ada) { hana.group.position.copy(h.pos); hana.group.rotation.set(0, h.yaw, h.bank); hana.u.uBurn.value = 0.3; hana.trailStep(dt) }
      damar.forEach((m, i) => { const d = main ? run.misil[i] : undefined; m.visible = !!d; if (d) { m.position.copy(d.pos); m.lookAt(p.copy(d.pos).sub(d.vel)); fx.flare(d.pos) } }); hitam += ((main && run.sembunyi ? 1 : 0) - hitam) * Math.min(1, dt * 5)
      if (!main) return
      // nada kunci: makin penuh makin rapat, lalu satu nada panjang
      const k = run.kunci; if (run.phase === 'kunci' && k > 0.25 && !run.sembunyi) { if ((nada -= dt) < 0) { nada = 0.7 - 0.58 * k; beep(660 + 440 * k, 0.06, 0.04) } } else if ((run.phase === 'terkunci' && k >= 1) || run.phase === 'hana') { if ((nada -= dt) < 0) { nada = 0.24; beep(1320, 0.27, 0.022) } }
      if (run.phase === 'terkunci' && run.t > 4 && !radio.busy) run.hanaDatang(); if (run.phase === 'hana') { if (radio.kini === BARIS[0]) giliran = Math.max(giliran, 1); if (run.t > 5 && !radio.busy) run.reda() }
    },
    kamera() {
      if (run.phase !== 'terkunci' && run.phase !== 'hana') return false
      // Zainab di belakang, garis lurus, jarinya di pelatuk; lalu Hana masuk ke bingkai
      const { f, z, h } = run, c = rig.camera, T = run.phase === 'hana' ? run.t : 0, s = Math.sin(f.yaw), k = Math.cos(f.yaw); if (run.phase === 'terkunci') { const q = Math.min(1, run.t / 9); c.position.set(z.pos.x + s * (46 - 8 * q) + k * 15, z.pos.y + 13 - 4 * q, z.pos.z + k * (46 - 8 * q) - s * 15); c.lookAt(p.copy(f.pos).lerp(z.pos, 0.25)); c.fov = 50 - 14 * q } else { const q = Math.min(1, T / 10); c.position.set(f.pos.x + s * (120 + 20 * q) - k * (46 - 60 * q), f.pos.y + 20 + 8 * q, f.pos.z + k * (120 + 20 * q) + s * (46 - 60 * q)); c.lookAt(p.copy(h.pos).lerp(f.pos, 0.45)); c.fov = 50 }
      rig.lens(); rig.reticle(false); return true
    },
    gambar(live) {
      const { f, z } = run, n = run.putaran, film = run.phase === 'terkunci' || run.phase === 'hana', b = run.garis; document.body.classList.toggle('ms-tegang', film)
      P.tugas(n >= 0 ? t(`m62.b${n + 1}` as Key) : t('m62.bertahan'), n >= 0 ? t('m62.putaran', { n: n + 1 }) : run.phase === 'latihan' ? t('m62.latihan') : '', [...(n >= 0 ? [{ k: run.maju, teks: t('m62.bertahan'), warna: '#2fae6a' }] : []), ...(run.phase === 'kunci' ? [{ k: run.kunci, teks: t(run.sembunyi ? 'm62.tersembunyi' : 'm62.terkunci'), warna: run.sembunyi ? '#5d5b74' : '#e0341f', hot: run.kunci > 0.6 }] : [])])
      tag.hidden = !live || run.phase === 'selesai'; if (!tag.hidden) { tulis(tag, 'Zainab'); P.tandai(tag, p.copy(z.pos).setY(z.pos.y + 10)); tag.classList.toggle('gawat', !!b || run.kunci > 0.6) }
      const dekat = live && run.phase === 'kunci' ? jelagaDekat(f.pos.x, f.pos.z, 1500).filter(j => !run.buyar.has(`${j.i},${j.j}`)).slice(0, 3) : []; kolom.forEach((m, i) => { const j = dekat[i]; m.hidden = !j || run.sembunyi; if (m.hidden) return; tulis(m, `${t('m62.jelaga')} ${Math.round(Math.hypot(j.x - f.pos.x, j.z - f.pos.z) / 10) * 10} m`); P.tandai(m, p.set(j.x + 16, 170, j.z), false); const [x, y] = P.letak(m); if (x < 240 && y > 128 && y < 236) m.hidden = true /* jangan menimpa kaca spion */ })
      tagH.hidden = true; tanya.hidden = !live || !run.bidik || run.phase === 'latihan'; if (!tanya.hidden) { tulis(kata, t('m61.tidak')); rig.pin(tanya, p.copy(z.pos), false) }
      kunci.hidden = !film || run.kunci < 1; if (!kunci.hidden) tulis(kunci, t('m62.penuh')); kabut.style.opacity = (hitam * 0.55).toFixed(2); P.misil(run.reload / 1.4, false); void PUTARAN
    },
    sesudahGambar() { const a = Math.sin(run.f.yaw) * (run.z.pos.x - run.f.pos.x) + Math.cos(run.f.yaw) * (run.z.pos.z - run.f.pos.z) > 60; mirror(rig.renderer, run.f, P.live && a, run.garis ? 'fire' : run.ancam.near ? 'aim' : '', [], run.z.pos) },
    status: () => ({ phase: run.phase, time: +run.time.toFixed(1), t: +run.t.toFixed(1), hp: run.hp, hits: run.hits, nembak: run.nembak, kunci: +run.kunci.toFixed(2), sembunyi: run.sembunyi, garis: run.garis ? +run.garis.t.toFixed(1) : -1, checkpoint: run.checkpoint, y: Math.round(run.f.pos.y), tti: +(run.ancam.near?.tti ?? 9).toFixed(2), utuh: utuh.join('') }),
    bot: nama => makePilot(run, HABITS[nama ?? 'biasa'] ?? HABITS.biasa, { roll: () => { if (run.f.roll()) run.rolled() }, lepas: () => { run.lepas() } }), checkpoint: () => Math.max(run.checkpoint, run.phase === 'latihan' ? 0 : 1), waktu: () => run.time,
    beku: { garis: v => !!run.garis && run.garis.t >= v, tembak: v => (run.ancam.near?.tti ?? 9) < v, kunci: v => run.phase === 'kunci' && run.kunci >= v, sembunyi: v => run.sembunyi && run.t > v, rasa: v => run.phase === 'kunci' && run.t >= v, terkunci: v => run.phase === 'terkunci' && run.t >= v, hana: v => run.phase === 'hana' && run.t >= v, selesai: v => run.phase === 'selesai' && run.t >= v, bidik: v => run.bidik && run.t > v },
  })
}
