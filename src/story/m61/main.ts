// Misi 6.1 KM Teratai: menjaga kapal selam Sekar, dan menangkap siapa pun yang mesinnya mati. Aturannya di teratai.ts, bendanya di benda.ts.
import { searah } from '../searah'
import * as THREE from 'three'
import { level as savedLevel } from '../../difficulty'
import { t, type Key } from '../../i18n'
import { makeJet } from '../../jet'
import { beep, boom, buzz, hurtSound, launch } from '../../sound'
import { $ } from '../../stage'
import { heightAt } from '../../world'
import { BOM_LAUT, PENGEJAR } from '../../pesawat/fase6/laut'
import { JET_BEKU } from '../../pesawat/fase4/amazon'
import { benda } from '../f6/rupa'
import { panggung6, type Titik } from '../f6/panggung'
import type { MissionHost, MissionStage } from '../missions'
import { hauler } from '../m22/view'
import { makeKamera, type Bidikan } from '../f6/kamera'
import { makeLaut } from './benda'
import { HABITS, LAMA_TENANG, SEKAR, Teratai, banda, makePilot, type Lawan } from './teratai'

const MAKS = 6
export function load(host: MissionHost): MissionStage | null {
  const { radio } = host, run = new Teratai(savedLevel())
  const P = panggung6(host, { id: '6.1', kelas: 'ms-teratai', shape: banda, lepas: 0, misil: true, selubung: 9, flight: () => run.f, hp: () => [run.hp, run.tune.hp], terbang: () => run.flying, ancam: run.ancam, selamat: () => run.selamat, missile: () => { if (!run.lepas()) beep(220, 0.1, 0.04) } })
  if (!P) return null
  const { rig, el, tulis, dunia } = P, { scene, uniforms, jet, fx, msg, say } = rig, laut = makeLaut(scene, uniforms, fx)
  // pesawat komando PAKAI ULANG pesawat angkut 2.2
  const jets = Array.from({ length: MAKS }, () => { const j = makeJet(scene, uniforms, PENGEJAR); j.group.visible = j.trail.visible = j.reticle.visible = false; return j }), beku = jets.map(() => { const b = benda(scene, uniforms, JET_BEKU, 1.9); b.g.visible = false; return b.g }), komando = hauler(scene, uniforms, '#7d8aa8'); komando.root.scale.setScalar(4.6); komando.root.visible = false
  const damar = Array.from({ length: 4 }, () => { const m = jet.buildMissile(); m.scale.setScalar(2); m.visible = false; scene.add(m); return m }), bola = new THREE.IcosahedronGeometry(1, 1), nyala = new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(1, 0.7, 0.22, THREE.LinearSRGBColorSpace), toneMapped: false }), kepala = damar.map(m => { const b = new THREE.Mesh(bola, nyala); b.scale.setScalar(1.3); m.add(b); return b }); void kepala
  const bom = Array.from({ length: 3 }, () => { const { g } = benda(scene, uniforms, BOM_LAUT, 5); g.visible = false; return g })

  // --- HUD
  const tanya = el('span', 'f6-tanya'), kata = el('b'), garis = el('u'), jatuh = Array.from({ length: MAKS }, () => el('span', 'f6-jatuh')), titik = [0, 1, 2].map(() => el('span', 'f6-jatuh')), sekar = el('span', 'ms-tag'), kamera = el('div', 'f6-kamera'), kanvas = el('canvas'), namaK = el('span'); tanya.append(kata, garis); kanvas.width = 104; kanvas.height = 62; kamera.append(kanvas, namaK); kamera.hidden = true; sekar.style.setProperty('--who', '#7fdc9a'); dunia.append(...jatuh, ...titik, sekar, tanya, kamera); const lihat = makeKamera(kanvas.getContext('2d')!)
  const p = new THREE.Vector3(); let selam = 0, ada = 0, bidikan: Bidikan | null = null, gema = 0, sudahRoll = false, ditanya = false, dasar = 0
  const GAMBAR: Record<string, Bidikan> = { '6.1-07': 'jendela', '6.1-08': 'daftar', '6.1-09': 'tanggal', '6.1-10': 'tanggal', '6.1-11': 'daftar', '6.1-12': 'foto', '6.1-13': 'ibu' }
  const pecik = (l: Lawan) => { fx.water(l.pos.x, l.pos.z); boom('water', [l.pos.x, 0, l.pos.z]) }

  /** kamera di sekeliling pesawat komando */
  const sudut = (a: number, r: number, y: number) => { const k = run.komando!.pos, c = rig.camera; c.position.set(k.x + Math.sin(a) * r, Math.max(8, k.y + y), k.z + Math.cos(a) * r); c.lookAt(k.x, k.y + 4, k.z); c.fov = 46 }
  run.on = {
    datang: () => say(['6.1-02'], true), kilat: () => { P.kilat(1); if (run.phase === 'besar') { msg(t('m61.komando2'), false, 5); P.film(3, 0.5, k => sudut(0.75 + k * 0.5, 175 - 40 * k, 14 + 26 * k)) } beep(1400, 0.5, 0.04, 90); rig.shake = 0.5; buzz([40, 30, 90]) },
    mati: (_, n) => { beep(300, 0.7, 0.045, 80); if (run.phase === 'latihan') { say(['6.1-03'], true); msg(t('m61.latih1'), false, 5) } else if (n === 1) msg(t('m61.mati'), false, 2.6) },
    ya: () => { beep(660, 0.1, 0.05); beep(990, 0.18, 0.05); if (run.phase === 'latihan') { say(['6.1-05'], true); msg(t('m61.latih2'), true, 6) } },
    lepas: () => { launch(); buzz(20) }, tolak: () => { msg(t('m61.tolak'), false, 2.2); beep(330, 0.3, 0.04, 220) },
    selamat: l => { P.kilat(0.25); beep(784, 0.16, 0.05, 1175); beep(1175, 0.4, 0.04, 1568); buzz([30, 30, 60]); if (l) for (let i = 0; i < 7; i++) fx.flare(p.copy(l.pos).add(new THREE.Vector3((Math.random() - 0.5) * 26, (Math.random() - 0.5) * 18, (Math.random() - 0.5) * 26))); if (run.phase === 'latihan') { msg(t('m61.pertama'), true, 2.4); say(['6.1-06']) } else if (l) msg(t('m61.selamat'), true, 1.4) },
    hilang: l => { pecik(l); msg(t('m61.hilang'), false, 2); beep(220, 0.8, 0.05, 110) }, ulangLatihan: () => msg(t('m61.latih1'), false, 4),
    pembom: () => msg(t('m61.pembom'), false, 5), pancing: () => { msg(t('m61.pancing'), true, 1.6); beep(520, 0.2, 0.045, 780) },
    bom: () => beep(640, 1.2, 0.03, 210), selam: n => { fx.water(SEKAR.x, SEKAR.z); boom('water', [SEKAR.x, 0, SEKAR.z]); rig.shake = 0.7; buzz([120, 50, 160]); if (n > 0) msg(t('m61.bom'), false, 2) },
    tembak: pertama => { launch(); beep(520, 0.28, 0.05, 260); if (pertama) msg(t('m61.roll'), false, 4) }, lolos: () => { P.lolos(); sudahRoll = true }, salah: s => msg(t(s === 'early' ? 'say.early' : 'say.late'), false, 1), kena: () => { hurtSound(); fx.kill(run.f.pos); rig.shake = 1; buzz([120, 50, 160]); msg(t('m6.kena'), false, 1.4) },
    gelombang: n => { if (n === 2 && !host.scene.manga('6.1-tengah')) say(['6.1-07', '6.1-08']); beep(392, 0.25, 0.05, 523) },
    tenang: () => { P.diam(true); if (P.beku) say(['6.1-09', '6.1-10', '6.1-11', '6.1-12', '6.1-13']); else dasar = 1.6 },
    komando: () => { P.diam(false); msg(t('m61.komando'), false, 4); beep(196, 0.9, 0.06, 262) }, titik: n => { rig.shake = 0.4; if (n < 3) msg(t('m61.titik', { n }), true, 1.6); P.letusan(run.komando!.pos) },
    besar: () => { msg(t('m61.besar'), true, 3.4); P.kilat(0.5); P.film(5, 1, k => sudut(2.3 + k * 0.7, 190 + 60 * k, 22 + 34 * k)) }, selesai: () => P.menang([true, run.hilang === 0, run.bocor === 0], 4.2),
    gagal: a => { const n = run.checkpoint; msg('', false, 0); if (a === 'jatuh') fx.kill(run.f.pos); if (a === 'besar') { fx.water(run.komando!.pos.x, run.komando!.pos.z); rig.shake = 1 } P.gagal(({ jatuh: 'm6.jatuh', selam: 'm61.gagalSelam', hilang: 'm61.gagalHilang', besar: 'm61.gagalBesar' } as Record<string, Key>)[a], n ? (`m61.a${n}` as Key) : undefined) },
  }

  return P.pasang({
    mulai(quick, from) { run.reset(savedLevel(), from); selam = from ? 1 : 0; ada = 0; bidikan = null; sudahRoll = quick; ditanya = false; dasar = 0; if (!from) say(['6.1-01']) },
    latar() { run.reset(savedLevel()); selam = 0; ada = 0; bidikan = null; kamera.hidden = true },
    langkah: (dt, inp) => run.step(dt, inp),
    sesudah(dt, main) {
      const T = rig.time; if (main && run.checkpoint === 0 && run.t > 4) selam = Math.min(1, selam + dt / 5); if (main && run.checkpoint > 0) selam = 1; ada = main && (run.gelombang > 0 || run.phase === 'tenang' || run.phase === 'besar' || run.phase === 'selesai') ? 1 : 0; laut.step(dt, T, selam, ada)
      let s = 0; jets.forEach((j, i) => { const l = main ? run.lawan[i] : undefined, damar = l?.state === 'damar', on = !!l && !damar && l.state !== 'hilang', besar = l?.pembom ? 2.5 : 1.9; j.group.visible = on; j.trail.visible = on && ['kejar', 'datang'].includes(l!.state); beku[i].visible = damar
        if (damar) { beku[i].position.copy(l!.pos); beku[i].rotation.set(l!.pitch, l!.yaw, l!.bank); beku[i].scale.setScalar(besar); if (l!.t < 0.9 && s < P.selubung.max) P.selubung.taruh(s++, l!.pos, l!.yaw, l!.t / 0.35, [22 + 26 * l!.t, 12 + 14 * l!.t, 22 + 26 * l!.t]) }
        if (!on) { j.trailReset(); return } j.group.position.copy(l!.pos); j.group.rotation.set(l!.pitch, l!.yaw, l!.bank); if (l!.state !== 'mati') searah(j.group, dt); j.group.scale.setScalar(besar); j.u.uBurn.value = l!.state === 'mati' ? 0 : 0.4; j.u.uGround.value.y = Math.max(0, heightAt(l!.pos.x, l!.pos.z)); j.trailStep(dt); if (l!.state === 'mati' && Math.random() < 0.5) fx.damaged(l!.pos, false) })
      const k = main ? run.komando : null; komando.root.visible = !!k; if (k) { komando.root.position.copy(k.pos); komando.root.rotation.set(k.pitch, k.yaw, k.bank); komando.props.forEach(b => { b.rotation.z += dt * (k.state === 'datang' ? 22 : k.state === 'mati' ? Math.max(0.4, 7 - k.t * 3) : 0) }); if (k.state === 'mati') TITIK_ASAP.forEach((_, i) => { if (!k.titik[i] && Math.random() < 0.4) fx.damaged(run.letak(i, p), true) }); if (k.state === 'damar') P.selubung.taruh(s++, p.copy(k.pos), k.yaw, k.t / 1.1, [100, 30, 74]); else for (let i = 0; i < 3; i++) if (k.titik[i]) P.selubung.taruh(s++, run.letak(i, p), k.yaw, 1, [22, 13, 22]) }
      for (; s < P.selubung.max; s++) P.selubung.taruh(s, null)
      damar.forEach((m, i) => { const d = main ? run.misil[i] : undefined; m.visible = !!d; if (d) { m.position.copy(d.pos); m.lookAt(p.copy(d.pos).sub(d.vel)); fx.flare(d.pos) } }); bom.forEach((m, i) => { const b = main ? run.bom[i] : undefined; m.visible = !!b; if (b) m.position.copy(b.pos) })
      if (!main) return; if (run.tanya > 0 && run.phase === 'latihan') say(['6.1-04']); if (run.phase === 'latihan') { const tanya = radio.kini === '6.1-04'; if (tanya) ditanya = true; run.tahan = !ditanya || tanya }
      // dasar laut: adegan penuh, lalu dua detik hening sebelum pesawat komando datang
      if (dasar > 0 && (dasar -= dt) <= 0 && !radio.busy) { dasar = 0; void host.scene.play('6.1-tengah').then(() => { run.t = Math.max(run.t, LAMA_TENANG - 2.2) }) } else if (dasar < 0) dasar = 0.3
      const kode = radio.kini; if (kode && GAMBAR[kode]) { bidikan = kode === '6.1-07' && run.t < 3.2 ? 'lambung' : GAMBAR[kode]; gema = 1.2 } else if (run.phase === 'jaga' && run.gelombang === 1 && run.t < 1) bidikan = 'pasir'; else if ((gema -= dt) < 0) bidikan = null
    },
    gambar(live) {
      const { f } = run, k = run.komando, W = rig.camera; void W
      const bar = run.phase === 'besar' ? [{ k: k ? 1 - k.jatuh : 1, teks: t('m61.titik', { n: k ? k.titik.filter(Boolean).length : 0 }), warna: '#ffb03a', hot: !!k && k.jatuh > 0.6 }] : []
      P.tugas(t('m61.jaga'), run.phase === 'jaga' ? `${t('m61.gelombang', { n: run.gelombang + 1, of: run.banyak })}  ${run.lolos ? t('m61.lepasDari', { n: run.lolos }) : ''}` : '', [{ k: run.selam / run.tune.selam, teks: t('m61.selam'), warna: '#2fae6a', hot: run.lawan.some(l => l.state === 'bom' && Math.hypot(l.pos.x - SEKAR.x, l.pos.z - SEKAR.z) < 700) }, ...(run.badai < 9 ? [{ k: 1 - run.badai / 9, teks: t('m61.badai'), warna: '#fff0c8' }] : []), ...bar])
      const dots: Titik[] = [{ x: SEKAR.x, z: SEKAR.z, warna: '#7fdc9a', besar: 3 }]; for (const l of run.lawan) if (!['hilang', 'pulang'].includes(l.state)) dots.push({ x: l.pos.x, z: l.pos.z, warna: l.state === 'damar' ? '#a8641e' : l.state === 'mati' ? '#ffd766' : '#ff4a32', besar: l.state === 'mati' ? 4 : 2 }); if (k) dots.push({ x: k.pos.x, z: k.pos.z, warna: k.state === 'datang' ? '#ff4a32' : '#ffd766', besar: 5 }); P.radar(dots)
      jatuh.forEach((n, i) => { const l = live ? run.lawan[i] : undefined, mati = l?.state === 'mati', b = l?.state === 'bom'; n.hidden = !(mati || b) || (l === run.incar && run.tanya > 0); if (n.hidden) return; const sisa = Math.max(0, l!.lama - l!.t), d = Math.round(Math.hypot(l!.pos.x - SEKAR.x, l!.pos.z - SEKAR.z) / 10) * 10; tulis(n, mati ? t('m61.tagJatuh', { n: Math.ceil(sisa) }) : t('m61.tagBom', { n: d })); n.className = `f6-jatuh${mati ? (sisa < 5 ? ' gawat' : '') : d < 650 ? ' gawat' : ' f6-musuh'}`; P.tandai(n, p.copy(l!.pos)) })
      titik.forEach((n, i) => { n.hidden = !live || !k || k.state !== 'mati' || k.titik[i] || run.titik === i; if (n.hidden) return; tulis(n, '◆'); n.className = 'f6-jatuh gawat'; P.tandai(n, run.letak(i, p)); if (n.classList.contains('edge')) { if (k!.titik.indexOf(false) !== i) n.hidden = true; else tulis(n, '◆ 24') } })
      sekar.hidden = !live; if (live) { tulis(sekar, t('m61.sekar')); P.tandai(sekar, p.set(SEKAR.x, 48, SEKAR.z)) }
      const tolak = run.tidak && !run.incar && run.titik < 0; tanya.hidden = !live || !(run.incar || run.titik >= 0 || tolak); if (!tanya.hidden) { const ya = run.tanya >= 1; tanya.className = `f6-tanya${tolak ? ' tidak' : ya ? ' ya' : ''}`; tulis(kata, t(tolak ? 'm61.tidak' : ya ? 'm61.ya' : 'm61.boleh')); tanya.style.setProperty('--k', `${Math.round(run.tanya * 100)}%`); rig.pin(tanya, tolak ? p.copy(run.tidak!.pos) : run.incar ? p.copy(run.incar.pos) : run.letak(run.titik, p), false) }
      kamera.hidden = !live || !bidikan; if (!kamera.hidden) { tulis(namaK, t('m61.kamera')); lihat(bidikan!, rig.time) }
      P.misil(run.reload / run.tune.isi, run.tanya >= 1); void f; void $; void sudahRoll
    },
    status: () => ({ phase: run.phase, time: +run.time.toFixed(1), t: +run.t.toFixed(1), hp: run.hp, selamat: run.selamat, hilang: run.hilang, selam: run.selam, gel: run.gelombang, lawan: run.lawan.map(l => l.state).join(','), tanya: +run.tanya.toFixed(2), checkpoint: run.checkpoint, jatuh: +(run.komando?.jatuh ?? 0).toFixed(2), yaw: +run.f.yaw.toFixed(2), y: Math.round(run.f.pos.y), tti: +(run.ancam.near?.tti ?? 9).toFixed(2), alasan: run.phase === 'gagal' ? run.alasan : '' }),
    bot: nama => makePilot(run, HABITS[nama ?? 'biasa'] ?? HABITS.biasa, { roll: () => { if (run.f.roll()) run.rolled() }, lepas: () => { run.lepas() } }), checkpoint: () => run.checkpoint, waktu: () => run.time,
    beku: { tanya: v => run.tanya >= v, tembak: v => (run.ancam.near?.tti ?? 9) < v, tenang: v => run.phase === 'tenang' && run.t >= v, besar: v => run.phase === 'besar' && run.t >= v, mati: v => run.komando?.state === 'mati' && run.komando.t >= v, selesai: v => run.phase === 'selesai' && run.t >= v, gel: v => run.phase === 'jaga' && run.t >= v },
  })
}
const TITIK_ASAP = [0, 1, 2]
