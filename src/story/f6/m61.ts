// Misi 6.1 KM Teratai: gambar dan alurnya. Aturannya di teratai.ts, dasar lautnya di laut.ts.
import * as THREE from 'three'
import { level } from '../../difficulty'
import { t } from '../../i18n'
import { rakit } from '../../pesawat/fase3/alat'
import { JET_BEKU } from '../../pesawat/fase4/amazon'
import { BOM_LAUT, PENGEJAR } from '../../pesawat/fase6/laut'
import { beep, boom, buzz, hush, water } from '../../sound'
import type { MissionHost } from '../missions'
import { bingkai, isiPin } from './bingkai'
import { makeDasar } from './laut'
import { PUSAT, Teratai, banda, pilot61, KEBIASAAN, type Bom, type Jet6 } from './teratai'

export function load(host: MissionHost) {
  const run = new Teratai(level())
  return bingkai(host, run, { id: '6.1', kelas: 'f6-teratai', lepas: 0, sisa: 1, flare: true, rig: { shape: banda, putih: 0 }, bot: n => pilot61(run, n in KEBIASAAN ? n as 'biasa' : 'biasa'),
    rakit(b) {
      const { rig } = b, { scene, uniforms, fx } = rig, v = new THREE.Vector3(), eul = new THREE.Euler(0, 0, 0, 'YXZ'), dasar = makeDasar(uniforms)
      const jets = Array.from({ length: 4 }, () => { const a = rakit(uniforms as never, PENGEJAR), c = rakit(uniforms as never, JET_BEKU); for (const m of [a, c]) { m.scale.setScalar(1.7); m.rotation.order = 'YXZ'; m.visible = false; scene.add(m) } return { a, c } }), bom = Array.from({ length: 6 }, () => { const m = rakit(uniforms as never, BOM_LAUT); m.scale.setScalar(3); m.visible = false; scene.add(m); return m })
      const bola = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(7, 2), new THREE.MeshBasicMaterial({ color: new THREE.Color().setStyle('#ffb93c', THREE.LinearSRGBColorSpace), wireframe: true, toneMapped: false })); m.visible = false; scene.add(m); return m })
      const pins = Array.from({ length: 6 }, () => b.pin()), sekar = b.pin(), selam = b.titik('m61.selam', 'biru'), lepas = b.titik('m61.lepas', 'merah'), benih = b.titik('f6.benih')
      let filmT = 0, asap = 0, sunyi = false, tutup = 0
      run.on = { ...run.on,
        gelombang: n => { if (n === 0) b.say(['6.1-02']); if (n === 1) b.pesan('m61.bom', false, 4); else if (n === 2) b.pesan('m61.misil', false, 4); else if (n > 2) b.pesan('m61.lagi', false, 2.6) },
        tanda: () => { b.pesan('m61.badai', false, 2.4); beep(3200, 2.3, 0.02, 5200); buzz([30, 60, 30, 60, 30]) }, kilat: () => { b.kilat = 1.25; rig.shake = Math.max(rig.shake, 0.5); beep(120, 0.8, 0.05, 40); hush(true); setTimeout(() => { if (!sunyi) hush(false) }, 1100) },
        mati: j => { if (run.gelombang === 0) b.say(['6.1-03', '6.1-04', '6.1-05'], true); else b.pesan('m61.jatuh', false, 1.8); beep(300, 0.5, 0.04, 90); fx.damaged(j.pos, true) }, jawab: () => { beep(980, 0.09, 0.04, 1300); if (run.gelombang === 0) b.pesan('m61.bidik', true, 5) },
        tangkap: (s, orang) => { b.mekar.di(s.pos, orang ? 42 : 26, true); beep(523, 0.5, 0.05, 784); beep(659, 0.6, 0.035, 988); buzz([20, 30, 60]); if (orang) { b.diselamatkan(run.diselamatkan); if (run.diselamatkan === 1) b.say(['6.1-06'], true) } },
        hilang: j => { boom('water', [j.pos.x, 0, j.pos.z]); fx.water(j.pos.x, j.pos.z); b.pesan('m61.hilang', false, 2.6, { n: 3 - run.hilang }); buzz([200]) }, bom: () => { beep(420, 0.7, 0.03, 180) }, bomKena: x => { boom('water', [x.pos.x, 0, x.pos.z]); fx.water(x.pos.x, x.pos.z); rig.shake = 1; buzz([160, 60, 200]); b.pesan('m61.selamKena', false, 2.4) },
        tembak: () => { b.pesan('m61.elak', false, 2.6) }, film: () => { filmT = 0; b.film = true; b.lewati = lewat; b.gelap = 1; hush(true); rig.clear(); b.rig.say(run.film === 'temu' ? ['6.1-07'] : run.film === 'manifes' ? ['6.1-08', '6.1-09'] : ['6.1-13'], true) },
        usai: () => { host.scene.warm('6.1-tutup', true); b.menang(0.4, () => ({ time: run.time, stars: [true, run.diselamatkan >= 10, run.selamKena === 0] })) }, gagal: s => b.kalah(s === 'jet' ? 2.2 : 1.4, s === 'selam' ? 'm61.gSelam' : s === 'jatuh' ? 'm61.gJatuh' : 'm61.gJet', run.checkpoint ? 'm61.ulang' : undefined) }
      function lewat() { if (!b.film) return; host.radio.clear(); selesai() }
      function selesai() { const akhir = run.film; b.lewati = null; b.film = akhir === 'ibu'; run.lanjut(); hush(false); b.gelap = 1; rig.snap(); if (akhir === 'manifes') { sunyi = true; hush(true); host.radio.clear(); b.say(['6.1-10', '6.1-11', '6.1-12'], true) } }
      const taruh = (m: THREE.Object3D, j: Jet6, T: number) => { m.position.copy(j.pos); m.rotation.copy(eul.set(j.pitch, j.yaw, j.bank)); if (j.s === 'selamat' && j.pos.y < 6) m.position.y += Math.sin(T * 1.1 + j.id) * 0.8 }
      return {
        mulai(quick, dari) { b.gelap = 0; sunyi = false; tutup = 0; b.diselamatkan(run.diselamatkan); if (!quick) b.say(['6.1-01']); if (!dari) b.pesan('m61.awal', true, 4.5) }, latar() { sunyi = false },
        step(dt, T) {
          b.gelap = Math.max(b.film && filmT < 0.05 ? 1 : 0, b.gelap - dt * 1.4)
          if (b.film && run.phase === 'film') { filmT += dt; const lama = { temu: 8.5, manifes: 13, ibu: 9.5 }[run.film!]; if (filmT > lama && !host.radio.busy) { tutup += dt * 1.6; b.gelap = Math.min(1, tutup); if (tutup >= 1) { tutup = 0; selesai() } } return }
          if (sunyi && run.phase !== 'sunyi') { sunyi = false; hush(false) }
          run.jet.forEach((j, i) => { const m = jets[i]; if (!m) return; const beku = j.s === 'selamat'; m.a.visible = !beku && j.s !== 'hilang' && !(j.s === 'pulang' && j.t > 9); m.c.visible = beku; if (j.s === 'pulang') { j.pos.addScaledVector(j.vel, dt); j.t += dt } taruh(beku ? m.c : m.a, j, T); if (j.s === 'mati' && (asap -= dt) < 0) { asap = 0.05; fx.damaged(v.copy(j.pos).addScaledVector(j.vel, -0.12), true) } }); for (let i = run.jet.length; i < 4; i++) jets[i].a.visible = jets[i].c.visible = false
          bom.forEach((m, i) => { const x: Bom | undefined = run.bom[i]; m.visible = !!x && x.s !== 'meledak'; bola[i].visible = !!x && x.s === 'aman'; if (x) { m.position.copy(x.pos); m.rotation.z = 0.12 * Math.sin(T * 1.6 + i); bola[i].position.copy(x.pos); bola[i].rotation.y = T * 0.3 } })
          // gelembung di atas kapal selam
          if (Math.random() < dt * 5) fx.water(PUSAT.x + (Math.random() - 0.5) * 14, PUSAT.z + (Math.random() - 0.5) * 14); water(run.f.pos.y < 40 ? 0.12 : 0)
        },
        ganti() { if (!(b.film && (run.phase === 'film' || run.phase === 'usai'))) return false; dasar.atur(run.film ?? 'ibu', run.phase === 'usai' ? filmT + 20 : filmT, rig.time); dasar.gambar(rig.renderer, rig.camera.aspect); return true },
        draw(live) {
          selam(run.selam, Math.max(run.selam, run.tune.selam)); lepas(3 - run.hilang, 3); benih(0, 5, false)
          const S = [...run.jet.filter(j => j.s === 'mati').map(j => ({ p: j.pos, d: j.sisa, k: j.sisa / run.tune.jatuh, nama: j.jawab ? '' : t('m61.tanya'), s: j, tunggu: !j.jawab })), ...run.bom.filter(x => x.s === 'turun').map(x => ({ p: x.pos, d: x.pos.y / -x.vel.y, k: x.pos.y / 330, nama: t('m61.namaBom'), s: x, tunggu: false }))]
          pins.forEach((n, i) => { const s = S[i]; n.hidden = !live || !s; if (n.hidden) return; isiPin(n, s.d, s.k, run.kunci.ke === s.s && run.kunci.siap, s.nama); n.classList.toggle('tunggu', s.tunggu); b.taruh(n, s.p) })
          sekar.hidden = !live || S.length > 0 || run.phase === 'sunyi'; if (!sekar.hidden) { isiPin(sekar, -1, 1, false, 'Sekar'); b.taruh(sekar, v.copy(PUSAT).setY(6)) }
        }, state: () => ({ gelombang: run.gelombang, selamat: run.diselamatkan, hilang: run.hilang, selam: run.selam, film: run.film, jet: run.jet.map(j => j.s), bom: run.bom.map(x => x.s), kunci: +run.kunci.k.toFixed(2) }),
      }
    } })
}
