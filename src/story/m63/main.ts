// Misi 6.3 Suara Dunia: menjaga menara siaran di Alpen dengan misil yang dibidik tangan. Aturannya di siaran.ts.
import { searah } from '../searah'
import * as THREE from 'three'
import { level as savedLevel } from '../../difficulty'
import { t, type Key } from '../../i18n'
import { makeJet } from '../../jet'
import { LANGIT } from '../../langit'
import { JET_BEKU } from '../../pesawat/fase4/amazon'
import { MISIL_DINGIN } from '../../pesawat/fase4/kapadokia'
import { MARKAS, MENARA_SIARAN, RUMAH_ALPEN } from '../../pesawat/fase6/alpen'
import { PENGEJAR } from '../../pesawat/fase6/laut'
import { beep, boom, buzz, hurtSound, launch } from '../../sound'
import { heightAt, rng } from '../../world'
import { panggung6 } from '../f6/panggung'
import { benda } from '../f6/rupa'
import { sebar } from '../f6/tempel'
import type { MissionHost, MissionStage } from '../missions'
import { kawan } from '../skuadron'
import { DANAU, HABITS, LEMBAH, MARKAS_DI, MENARA, Siaran, alpen, makePilot } from './siaran'

const TAG = 5
export function load(host: MissionHost): MissionStage | null {
  const run = new Siaran(savedLevel())
  const P = panggung6(host, { id: '6.3', kelas: 'ms-siaran', shape: alpen, bare: (x, z) => Math.hypot(x - MENARA.x, z - MENARA.z) < 120 || Math.hypot(x - MARKAS_DI.x, z - MARKAS_DI.z) < 130, langit: LANGIT.alpen, lepas: 2, misil: true, selubung: 2, lain: { snow: 60 }, flight: () => run.f, hp: () => [run.hp, run.tune.hp], terbang: () => run.flying, ancam: run.ancam, selamat: () => run.selamat, missile: () => { if (!run.lepas()) beep(220, 0.1, 0.04) } })
  if (!P) return null
  const { rig, el, tulis, dunia } = P, { scene, uniforms, jet, fx, msg, say } = rig
  const menara = benda(scene, uniforms, MENARA_SIARAN, 1.35), markas = benda(scene, uniforms, MARKAS, 1.15); menara.g.position.set(MENARA.x, heightAt(MENARA.x, MENARA.z), MENARA.z); markas.g.position.set(MARKAS_DI.x, heightAt(MARKAS_DI.x, MARKAS_DI.z) + 8, MARKAS_DI.z); markas.g.rotation.y = 2.6
  { const r = rng(63), l = []; for (let i = 0; i < 260 && l.length < 60; i++) { const a = r() * 6.28, d = 1.12 + r() * 0.5, x = DANAU.x + Math.cos(a) * DANAU.rx * d, z = DANAU.z + Math.sin(a) * DANAU.rz * d, y = heightAt(x, z); if (y > 8 && y < 90) l.push({ x, y: y - 0.5, z, yaw: a + r(), besar: 1.7 + r() * 0.7 }) } sebar(scene, uniforms, { ...RUMAH_ALPEN, gerak: undefined, cat: { ...(RUMAH_ALPEN.cat as object), fungsi: 'const float uJendela = 1.0;' } as never }, l, false) }
  const tim = run.kawan.map(k => kawan(scene, uniforms, k.who)), jets = Array.from({ length: 4 }, () => { const j = makeJet(scene, uniforms, PENGEJAR); j.group.scale.setScalar(1.9); j.reticle.visible = false; return j }), beku = benda(scene, uniforms, JET_BEKU, 1.9).g; beku.visible = false
  const rudal = Array.from({ length: 12 }, () => { const { g } = benda(scene, uniforms, MISIL_DINGIN, 4.2, 3); g.visible = false; return g }), peluru = Array.from({ length: 5 }, () => { const m = jet.buildMissile(); m.scale.setScalar(2); m.visible = false; scene.add(m); return m })
  // --- HUD
  const tag = Array.from({ length: TAG }, () => el('span', 'f6-jatuh')), depan = el('span', 'f6-depan'), jatuh = el('span', 'f6-jatuh'), namaM = el('span', 'ms-tag'), teman = Array.from({ length: 4 }, () => el('span', 'ms-tag')), tanya = el('span', 'f6-tanya tidak'), kata = el('b'); tanya.append(kata, el('u')); namaM.style.setProperty('--who', '#ffd766'); for (const n of teman) n.style.setProperty('--who', '#5fe39a'); dunia.append(...teman, namaM, ...tag, jatuh, depan, tanya)
  const p = new THREE.Vector3(), q = new THREE.Vector3(); let akhir = 0, getar = 0

  run.on = {
    latih: n => { if (n === 1) msg(t('m63.latih1'), true, 2.4); else msg(t('m6.latihanSelesai'), true, 2) }, lepas: () => launch(), tolak: () => { msg(t('m63.tolak'), false, 2.2); beep(330, 0.3, 0.04, 220) },
    babak: n => { msg(t(`m63.b${n}` as Key), false, 3.6); beep(392, 0.3, 0.05, 523); if (n === 1) say(['6.3-03', '6.3-04']); if (n === 2) say(['6.3-05']) },
    ledak: (r, oleh) => { fx.air(r.pos.x, r.pos.y, r.pos.z); boom(r.jenis === 'besar' ? 'kill' : 'air', [r.pos.x, r.pos.y, r.pos.z]); if (oleh === 'aku') { buzz(30); if (r.jenis !== 'latihan' && r.jenis !== 'besar') beep(880, 0.1, 0.04, 1320) } if (r.jenis === 'besar') { fx.kill(r.pos); P.kilat(0.6); rig.shake = 1; const c0 = r.pos.clone(); P.film(3.2, 0.55, k => { const c = rig.camera, a = 0.6 + k * 0.5; c.position.set(MENARA.x + Math.sin(a) * 300, MENARA.y + 70 + 30 * k, MENARA.z + Math.cos(a) * 300); c.lookAt(p.set(MENARA.x, MENARA.y + 90, MENARA.z).lerp(c0, 0.3 * (1 - k))); c.fov = 52 }) } },
    menara: (n, besar) => { boom('kill', [MENARA.x, MENARA.y + 80, MENARA.z]); fx.kill(p.set(MENARA.x, MENARA.y + 85, MENARA.z)); if (besar) { fx.kill(p.set(MENARA.x, MENARA.y + 40, MENARA.z)); rig.shake = 1 } getar = 1; rig.shake = Math.max(rig.shake, 0.4); buzz([80, 40, 120]); if (n > 0) msg(t('m63.kena'), false, 1.8) },
    tembak: pertama => { launch(); beep(520, 0.28, 0.05, 260); if (pertama) msg(t('m61.roll'), false, 3) }, lolos: () => P.lolos(), salah: s => msg(t(s === 'early' ? 'say.early' : 'say.late'), false, 1), kena: () => { hurtSound(); fx.kill(run.f.pos); rig.shake = 1; buzz([120, 50, 160]); msg(t('m6.kena'), false, 1.4) },
    berhenti: () => { if (run.phase !== 'gagal') { msg(t('m63.berhenti'), true, 2.6); beep(440, 0.4, 0.04, 220) } }, kilat: () => { P.kilat(1); beep(1400, 0.5, 0.04, 90) }, mati: () => { msg(t('m63.mati'), false, 3.4) },
    selamat: () => { P.kilat(0.25); beep(784, 0.16, 0.05, 1175); beep(1175, 0.4, 0.04, 1568); msg(t('m61.selamat'), true, 1.6) }, hilang: j => { fx.dust(j.pos.x, j.pos.y, j.pos.z, 0, 0, 20); msg(t('m61.hilang'), false, 2) },
    besar: () => { msg(t('m63.besar', { n: run.tune.besar }), false, 5); beep(196, 1.2, 0.06, 262); host.scene.warm('6.3-tengah', true) }, retak: n => { rig.shake = 0.3; msg(t('m63.retak', { n }), true, 1.4); beep(330, 0.2, 0.05, 660) },
    tanya: () => { P.diam(true); akhir = 2.6 }, gagal: a => { msg('', false, 0); if (a === 'jatuh') fx.kill(run.f.pos); P.gagal(a === 'menara' ? 'm63.gagal' : 'm6.jatuh', run.checkpoint ? (`m63.a${run.checkpoint}` as Key) : undefined) },
  }
  return P.pasang({
    mulai(_, from) { run.reset(savedLevel(), from); akhir = 0; getar = 0; if (!from) msg(t('m63.latih'), false, 7) },
    latar() { run.reset(savedLevel()); akhir = 0 },
    langkah: (dt, inp) => run.step(dt, inp),
    sesudah(dt, main) {
      const T = rig.time; getar = Math.max(0, getar - dt); menara.u.uSiaran.value = main && run.phase !== 'latihan' ? 1 : 0; menara.u.uRusak.value = 1 - run.menara / 100; menara.g.rotation.z = getar * 0.02 * Math.sin(T * 40)
      if (run.menara < 60 && Math.random() < 0.2) fx.damaged(p.set(MENARA.x + (Math.random() - 0.5) * 12, MENARA.y + 60 + Math.random() * 40, MENARA.z), run.menara < 35)
      tim.forEach((j, i) => { const k = run.kawan[i]; j.group.visible = main; j.group.position.copy(k.pos); j.group.rotation.set(0, k.yaw, k.bank); searah(j.group, dt); j.trail.visible = main && !!k.ke; j.trailStep(dt); j.u.uBurn.value = k.ke ? 1 : 0.35; j.u.uGround.value.y = P.tanah(k.pos.x, k.pos.z) })
      let b = false; jets.forEach((j, i) => { const k = main ? run.jets[i] : undefined, on = !!k && k.state !== 'damar' && k.state !== 'hilang'; j.group.visible = on; j.trail.visible = false; if (k?.state === 'damar') { b = true; beku.position.copy(k.pos); beku.rotation.set(k.pitch, k.yaw, k.bank); P.selubung.taruh(0, k.t < 0.9 ? k.pos : null, k.yaw, k.t / 0.35, [22 + 26 * k.t, 12 + 14 * k.t, 22 + 26 * k.t]) } if (!on) return; j.group.position.copy(k!.pos); j.group.rotation.set(k!.pitch, k!.yaw, k!.bank); j.trailStep(dt); j.u.uBurn.value = k!.state === 'mati' ? 0 : 0.4; if (k!.state === 'mati' && Math.random() < 0.5) fx.damaged(k!.pos, false) }); beku.visible = b; if (!b) P.selubung.taruh(0, null)
      rudal.forEach((m, i) => { const r = main ? run.rudal[i] : undefined; m.visible = !!r; if (!r) return; m.position.copy(r.pos); m.lookAt(q.copy(r.pos).sub(r.vel)); m.scale.setScalar(r.jenis === 'besar' ? 11 : 4.4); if (Math.random() < 0.6) fx.trail(p.copy(r.pos).addScaledVector(r.vel, -0.13)) })
      peluru.forEach((m, i) => { const r = main ? run.peluru[i] : undefined; m.visible = !!r; if (r) { m.position.copy(r.pos); m.lookAt(q.copy(r.pos).sub(r.vel)); fx.flare(r.pos) } })
      // siarannya selesai: Solheim masuk, lalu seluruh dunia ditanya
      if (main && run.phase === 'besar' && run.puncak && Math.floor(run.t / 14) !== Math.floor((run.t - dt) / 14)) msg(t('m63.besar', { n: run.puncak.hp }), false, 4) // diingatkan lagi kalau lama
      if (akhir > 0 && (akhir -= dt) <= 0) { const menang = () => P.menang([true, run.menara >= 80, run.hilang === 0], 1.6); if (P.beku) menang(); else void host.scene.play('6.3-tengah').then(menang) }
    },
    gambar(live) {
      const { f } = run, n = run.babak, besar = run.puncak; P.tugas(t('m63.jaga'), run.phase === 'latihan' ? t('m63.latihan', { n: Math.min(2, run.rudal.length ? Math.max(1, run.kena + 1) : 1) }) : n >= 0 ? t('m63.lapis', { n: n + 1 }) : t('m63.terakhir'), run.phase === 'latihan' ? [] : [{ k: run.menara / 100, teks: `${t('m63.menara')} ${Math.ceil(run.menara)}%`, warna: '#2fae6a', hot: run.menara < 40 }, { k: run.siaran, teks: `${t('m63.siaran')} ${Math.round(run.siaran * 100)}%`, warna: '#d9822a' }])
      const PM = p.set(MENARA.x, MENARA.y + 85, MENARA.z), l = live ? run.rudal.map(r => ({ r, d: r.pos.distanceTo(PM) })).sort((a, b) => a.d - b.d) : []
      tag.forEach((m, i) => { const o = l[i]; m.hidden = !o; if (!o) return; tulis(m, o.r.jenis === 'latihan' ? '◆' : o.r.jenis === 'besar' ? '◆'.repeat(o.r.hp) : t('m63.tag', { n: Math.round(o.d / 10) * 10 })); m.className = `f6-jatuh${o.r.jenis !== 'latihan' && o.d < 800 ? ' gawat' : ' f6-musuh'}`; P.tandai(m, q.copy(o.r.pos).setY(o.r.pos.y + 6)); if (o.r.jenis === 'latihan' || o.r.jenis === 'besar') return
        // angkanya diganti tanda kecil kalau menimpa angka yang lebih dekat atau nama menara
        const [x, y] = P.letak(m); if ([namaM, ...tag.slice(0, i)].some(k => { if (k.hidden) return false; const [a, b] = P.letak(k); return Math.abs(a - x) < 76 && Math.abs(b - y) < 24 })) tulis(m, '◆') })
      const mati = live ? run.lelah() : null; jatuh.hidden = !mati; if (mati) { tulis(jatuh, t('m61.tagJatuh', { n: Math.ceil(Math.max(0, run.tune.jatuh - mati.t)) })); P.tandai(jatuh, q.copy(mati.pos)) }
      // lingkaran bidik: sasaran terdekat ke arah pandang
      let s: { pos: THREE.Vector3; vel: THREE.Vector3 } | null = null, sudut = 0.8; const arah = run.arah(new THREE.Vector3()); if (live) for (const o of [...run.rudal, ...(mati ? [mati] : [])]) { q.copy(o.pos).sub(f.pos); const d = q.length(), a = q.dot(arah) / d; if (d < 1300 && a > sudut) { sudut = a; s = o } } const tampil = !!s && (run.tune.bantu || run.phase === 'latihan'); depan.hidden = !tampil; if (s && tampil) { run.depan(s.pos, s.vel, q); rig.pin(depan, q, false); const d = q.distanceTo(f.pos); depan.classList.toggle('pas', q.sub(f.pos).normalize().dot(arah) > Math.cos(Math.max(0.02, (run.tune.sulut * 0.9) / d))) }
      teman.forEach((m, i) => { const j = live ? run.jets[i] : undefined; m.hidden = !j || !['kawan', 'serang'].includes(j.state); if (m.hidden) return; tulis(m, j!.state === 'kawan' ? t('m63.teman') : 'Direktorat'); m.style.setProperty('--who', j!.state === 'kawan' ? '#5fe39a' : '#ff8a5c'); rig.pin(m, q.copy(j!.pos).setY(j!.pos.y + 16), false) })
      namaM.hidden = !live; if (live) { tulis(namaM, t('m63.menara')); P.tandai(namaM, q.set(MENARA.x, MENARA.y + 182, MENARA.z)) } tanya.hidden = !live || !run.tidak; if (!tanya.hidden) { tulis(kata, t('m61.tidak')); rig.pin(tanya, q.copy(run.tidak!.pos), false) } P.misil(run.reload / 0.5, depan.classList.contains('pas') && !depan.hidden); void besar; void LEMBAH
    },
    status: () => ({ phase: run.phase, time: +run.time.toFixed(1), t: +run.t.toFixed(1), hp: run.hp, menara: Math.round(run.menara), siaran: +run.siaran.toFixed(2), rudal: run.rudal.map(r => r.jenis[0]).join(''), jets: run.jets.map(j => j.state).join(','), kena: run.kena, tembak: run.tembak, checkpoint: run.checkpoint, y: Math.round(run.f.pos.y), tti: +(run.ancam.near?.tti ?? 9).toFixed(2) }),
    bot: nama => makePilot(run, HABITS[nama ?? 'biasa'] ?? HABITS.biasa, { roll: () => { if (run.f.roll()) run.rolled() }, lepas: () => { run.lepas() } }), checkpoint: () => run.checkpoint, waktu: () => run.time,
    beku: { babak: v => run.babak >= 0 && run.t >= v, mati: v => !!run.lelah() && run.lelah()!.t >= v, besar: v => run.phase === 'besar' && run.t >= v, tanya: v => run.phase === 'tanya' && run.t >= v, rudal: v => run.rudal.some(r => r.pos.distanceTo(run.f.pos) < v) },
  })
}
