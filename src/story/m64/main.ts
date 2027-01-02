// Misi 6.4 Longhorn: mengawal Cole naik ke orbit di bawah aurora. Satu kali kena berarti gagal, dan titik ulangnya dekat. Aturannya di longhorn.ts, gambarnya di langit.ts.
import * as THREE from 'three'
import { level as savedLevel } from '../../difficulty'
import { t, type Key } from '../../i18n'
import { makeJet } from '../../jet'
import { EKOR } from '../../pesawat/bentuk'
import { LANGIT } from '../../langit'
import { ANGKUT_LARAS } from '../../pesawat/fase5/front'
import { COLE_ORBIT } from '../../pesawat/fase6/orbit'
import { beep, boom, buzz, flyby, launch } from '../../sound'
import { smooth } from '../../world'
import { panggung6 } from '../f6/panggung'
import { benda } from '../f6/rupa'
import type { MissionHost, MissionStage } from '../missions'
import { selamat52 } from '../save'
import { toon } from '../toon'
import { makeLangit } from './langit'
import { HABITS, Longhorn, MULAI, RUAS, makePilot, setengahBumi } from './longhorn'

export function load(host: MissionHost): MissionStage | null {
  const { radio } = host, q0 = new URLSearchParams(location.search).get('siapa'), siapa = q0 === 'laras' || q0 === 'togar' ? q0 : selamat52(), run = new Longhorn(savedLevel(), siapa)
  const P = panggung6(host, { id: '6.4', kelas: 'ms-longhorn', shape: setengahBumi, bare: () => true, theme: 'malam', langit: LANGIT.aurora, lepas: 3, selamat: () => 0, misil: true, flight: () => run.f, hp: () => [1, 1], terbang: () => run.flying, missile: () => { if (!run.lepas()) beep(220, 0.1, 0.04) } })
  if (!P) return null
  const { rig, el, tulis, dunia } = P, { scene, uniforms, jet, fx, msg, say } = rig, langit = makeLangit(scene, uniforms, fx, run), cole = makeJet(scene, uniforms, COLE_ORBIT); cole.group.scale.setScalar(1.55); cole.reticle.visible = false
  // Togar memakai Alap yang sama dengan warna birunya; Laras memakai pesawat angkutnya, dengan selang di ekor
  const togar = siapa === 'togar' ? makeJet(scene, uniforms, 'senior', EKOR.togar) : null, laras = siapa === 'laras' ? benda(scene, uniforms, ANGKUT_LARAS, 1.75).g : null; if (togar) { togar.group.scale.setScalar(1.9); togar.reticle.visible = false }
  const selang = toon(scene, uniforms, [{ g: new THREE.CylinderGeometry(0.7, 0.7, 1, 6).rotateX(Math.PI / 2).translate(0, 0, 0.5), color: '#3a3950' }]), corong = toon(scene, uniforms, [{ g: new THREE.CylinderGeometry(1.4, 4.6, 6, 12, 1, true).rotateX(-Math.PI / 2), color: '#f3c54f' }, { g: new THREE.TorusGeometry(4.6, 0.5, 6, 18), color: '#ffd766', glow: 2, at: [0, 0, 3] }]); selang.visible = corong.visible = false
  // --- HUD
  const tagC = el('span', 'f6-jatuh f6-kawan'), arah = el('span', 'f6-lingkar'), lubang = el('span', 'f6-lingkar lubang'), tagB = el('span', 'ms-tag'), gelap = el('span', 'ms-black'); tagB.style.setProperty('--who', siapa === 'togar' ? '#5fb4d8' : '#f3b27a'); dunia.append(gelap, arah, lubang, tagC, tagB)
  const p = new THREE.Vector3(), q = new THREE.Vector3(); let hitam = 0
  run.on = {
    tanda: () => { beep(1046, 0.08, 0.045, 700) }, lewat: () => { boom('land', [run.f.pos.x, run.f.pos.y - 200, run.f.pos.z]); rig.shake = Math.max(rig.shake, 0.3) }, rapat: () => { flyby(); buzz([30, 20, 50]) },
    latih: (n, ok) => { if (!ok) { rig.shake = 0.8; buzz(120); msg(t('m64.latihKena'), false, 2.4) } else { flyby(); msg(t(n < 2 ? 'm64.latih2' : 'm6.latihanSelesai'), true, 2.2) } },
    ruas: n => { msg(t(n === 2 ? `m64.r2${siapa}` as Key : `m64.r${n}` as Key), n === 4, 4); beep(392, 0.3, 0.05, 523); if (n === 2) say([siapa === 'togar' ? '6.4-06' : '6.4-07'], true); if (n === 3) say(['6.4-08', '6.4-09']) },
    buka: d => { launch(); setTimeout(() => { if (host.signal.aborted) return; fx.kill(p.set(MULAI.x + d.lat, d.y, MULAI.z - d.s)); rig.shake = Math.max(rig.shake, 0.4) }, 160) }, dinding: () => { /* angin lubangnya */ if (!rig.shake) { flyby(); rig.shake = 0.3 } },
    isi: k => beep(440 + 330 * k, 0.12, 0.04), penuh: () => { msg(t('m64.penuh'), true, 2.6); beep(784, 0.3, 0.05, 1175) }, siap: () => { msg(t('m64.lontar'), true, 6); beep(1320, 0.12, 0.05) },
    lontar: () => { launch(); P.kilat(0.4); msg('', false, 0); if (!host.scene.manga('6.4-tutup')) say(['6.4-10'], true); P.diam(true) }, selesai: () => P.menang([true, run.time <= run.tune.waktu, run.ulang === 0], host.scene.manga('6.4-tutup') ? 7 : 10.5),
    gagal: () => { fx.kill(run.f.pos); rig.shake = 1; buzz([150, 50, 220]); msg('', false, 0); P.gagal('m64.kena', run.checkpoint ? (`m64.a${run.checkpoint}` as Key) : undefined, 1.5) },
  }
  return P.pasang({
    mulai(_, from) { const ulang = run.ulang; run.reset(savedLevel(), from); run.ulang = ulang; hitam = from ? 0.8 : 0; langit.payung.g.visible = langit.inti.visible = langit.titik.visible = false; P.sayap?.lepaskan(3, 1); if (!from) msg(t('m64.latih'), false, 6); else msg(t(from === 3 ? (`m64.r2${siapa}` as Key) : (`m64.r${from - 1}` as Key)), from === 5, 3) },
    latar() { run.reset(savedLevel()); langit.payung.g.visible = langit.inti.visible = langit.titik.visible = false },
    langkah: (dt, inp) => run.step(dt, inp),
    sesudah(dt, main) {
      const T = rig.time, { cole: c, bantu: b, f } = run; langit.step(dt, T); hitam = Math.max(0, hitam - dt * 1.4); cole.group.visible = true; cole.group.position.copy(c.pos); cole.group.rotation.set(c.pitch, c.yaw, c.bank); cole.u.uBurn.value = run.phase === 'selesai' ? 1 : 0.5; cole.trail.visible = main; cole.trailStep(dt); cole.u.uGround.value.y = 0
      const ada = main && b.ada; if (togar) { togar.group.visible = togar.trail.visible = ada; if (ada) { togar.group.position.copy(b.pos); togar.group.rotation.set(0, 0, b.bank); togar.trailStep(dt); togar.u.uBurn.value = 0.6 } else togar.trailReset() } if (laras) { laras.visible = ada; if (ada) { laras.position.copy(b.pos); laras.rotation.set(0, 0, b.bank * 0.6) } }
      selang.visible = corong.visible = !!laras && ada && run.phase === 'bantuan'; if (selang.visible) { run.sasaran(p); q.copy(b.pos).add(new THREE.Vector3(0, 0, 26)); selang.position.copy(q); selang.lookAt(p); selang.scale.set(1, 1, q.distanceTo(p)); corong.position.copy(p) }
      // mesin yang dilontarkan melesat ke kait Cole, lalu titik di puncak langit menyala dan ketiga benang menemukannya
      const l = run.lontar; if (l >= 0) { P.sayap?.lepaskan(3, 0); const k = smooth(0, 1.3, l); langit.inti.visible = l < 1.5; langit.inti.position.lerpVectors(p.copy(f.pos), q.copy(c.pos).add(new THREE.Vector3(8, -2, 2)), k); if (l < 1.5) fx.flare(langit.inti.position); if (l > 1.4 && l < 1.45) { beep(988, 0.4, 0.05, 1480); buzz(40) } langit.titik.visible = l > 5; langit.titik.position.set(f.pos.x, f.pos.y + 2100, f.pos.z - 3300); langit.titik.scale.setScalar(46 + 12 * Math.sin(T * 3)); const g = langit.payung; g.g.visible = l > 5; g.g.position.set(f.pos.x, f.pos.y - 500, f.pos.z - 3300); g.u.uJumlah.value = 3; g.u.uTumbuh.value = smooth(5, 9.4, l); if (l > 9.4 && l < 9.45) { P.kilat(0.4); beep(784, 1.2, 0.04, 1568) } }
      cole.group.scale.setScalar(main && l > 0 ? 1.55 + 2.4 * smooth(0.6, 2.6, l) : 1.55); if (main && run.phase === 'selesai') cole.group.visible = l < 7
      if (main && !radio.busy && run.phase === 'bantuan' && run.t > 9 && siapa === 'togar') void 0
    },
    kamera() {
      if (run.phase !== 'selesai') return false; const { f, cole: c } = run, l = run.lontar, k = rig.camera, b = smooth(4.2, 5.8, l); k.position.set(f.pos.x - 30, f.pos.y + 4 - 10 * b, f.pos.z + 74 + 16 * b); const a = smooth(1.3, 2.4, l) * (1 - b); p.copy(f.pos).lerp(q.copy(c.pos), 0.5 + 0.5 * a); p.lerp(q.set(f.pos.x, k.position.y + 40, f.pos.z), b); k.lookAt(p); k.fov = 54 - 24 * a + 12 * b; rig.lens(); rig.reticle(false); return true
    },
    gambar(live) {
      const { cole: c } = run, n = run.ruas, T = run.tune, sisa = T.waktu - run.time; document.body.classList.toggle('ms-tegang', run.phase === 'selesai'); gelap.style.opacity = hitam.toFixed(2)
      const bar = [{ k: Math.max(0, sisa / T.waktu), teks: sisa > 0 ? t('m64.waktu', { n: `${Math.floor(sisa / 60)}:${String(Math.floor(sisa % 60)).padStart(2, '0')}` }) : t('m64.lewat'), warna: sisa > 0 ? '#5f86c8' : '#5d5b74' }]; if (run.phase === 'bantuan' && siapa === 'laras') bar.push({ k: run.isi, teks: t('m64.tangki'), warna: '#2fae6a' }); if (run.phase === 'serah') bar.push({ k: run.kait, teks: t('m64.sejajar'), warna: '#2fae6a' })
      P.tugas(t('m64.kawal'), run.phase === 'latihan' ? t('m64.latihan', { n: Math.min(2, run.latih + 1) }) : t('m64.ruas', { n: Math.max(1, n + 1), of: RUAS.length }), run.phase === 'latihan' ? [] : bar)
      tagC.hidden = !live; if (live) { tulis(tagC, 'Cole'); P.tandai(tagC, p.copy(c.pos).setY(c.pos.y + 10)) }
      const isi = live && ((run.phase === 'bantuan' && siapa === 'laras' && !run.penuh) || run.phase === 'serah'); arah.hidden = !isi; if (isi) { run.sasaran(p); rig.pin(arah, p, true); const r = run.phase === 'serah' ? T.kait[0] : T.selang[0], d = Math.max(20, p.distanceTo(rig.camera.position)), px = Math.max(34, Math.min(innerHeight * 0.58, 420, (r / d / Math.tan((rig.camera.fov * Math.PI) / 360)) * innerHeight)); arah.style.width = arah.style.height = `${px.toFixed(0)}px`; arah.classList.toggle('pas', run.dalam) }
      const d = live && run.phase !== 'serah' ? run.dinding.find(w => w.buka && w.s > run.s && w.s - run.s < 900) : undefined; lubang.hidden = !d; if (d) { p.set(MULAI.x + d.lat, d.y, MULAI.z - d.s); rig.pin(lubang, p, true); const px = Math.max(30, (d.r / Math.max(40, p.distanceTo(rig.camera.position)) / Math.tan((rig.camera.fov * Math.PI) / 360)) * innerHeight); lubang.style.width = lubang.style.height = `${Math.min(innerHeight * 0.58, 420, px).toFixed(0)}px` }
      tagB.hidden = !live || !run.bantu.ada; if (!tagB.hidden) { tulis(tagB, siapa === 'togar' ? 'Togar' : 'Laras'); rig.pin(tagB, p.copy(run.bantu.pos).setY(run.bantu.pos.y + 16), false) }
      P.misil(0, run.phase === 'serah' && run.kait >= 1); if (live && run.phase !== 'serah') document.getElementById('missile')!.className = 'wait'; void jet
    },
    status: () => ({ phase: run.phase, siapa, time: +run.time.toFixed(1), t: +run.t.toFixed(1), s: Math.round(run.s), lat: Math.round(run.lat), y: Math.round(run.f.pos.y), ulang: run.ulang, checkpoint: run.checkpoint, isi: +run.isi.toFixed(2), kait: +run.kait.toFixed(2), jatuhan: run.jatuhan.length }),
    bot: nama => makePilot(run, HABITS[nama ?? 'biasa'] ?? HABITS.biasa, { lepas: () => { run.lepas() } }), checkpoint: () => run.checkpoint, waktu: () => run.time,
    beku: { ruas: v => run.ruas >= 0 && run.t >= v, jarak: v => run.s >= v, lontar: v => run.lontar >= v, isi: v => run.isi >= v, dinding: v => run.dinding.some(d => d.buka && d.s > run.s && d.s - run.s < v), kait: v => run.kait >= v },
  })
}
