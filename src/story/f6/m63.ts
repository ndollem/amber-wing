// Misi 6.3 Suara Dunia: gambar dan alurnya. Aturannya di siaran.ts.
import * as THREE from 'three'
import { level } from '../../difficulty'
import { t } from '../../i18n'
import { rakit } from '../../pesawat/fase3/alat'
import { JET_BEKU } from '../../pesawat/fase4/amazon'
import { MISIL_DINGIN } from '../../pesawat/fase4/kapadokia'
import { DRON, MARKAS, MENARA_SIARAN, RUMAH_ALPEN } from '../../pesawat/fase6/alpen'
import { PENGEJAR } from '../../pesawat/fase6/laut'
import { beep, boom, buzz, flyby, hurtSound, hush, launch, water } from '../../sound'
import { heightAt } from '../../world'
import type { MissionHost } from '../missions'
import { kawan, type Kawan } from '../skuadron'
import { bingkai, el, isiPin, sebar, tulis } from './bingkai'
import { DANAU, KEBIASAAN, LEMBAH, MARKAS_DI, MENARA, Siaran, alpen, pilot63, temu, type Lawan6 } from './siaran'

const acak = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5; return s - Math.floor(s) }
/** jawaban dari seluruh dunia, dalam bahasanya sendiri. Yang menjawab tidak terdengar sama jelasnya */
const JAWAB: [string, boolean?][] = [['Siap.'], ['Listo.'], ['A shirye.'], ['Klar.'], ['Hazırım.'], ['準備できた。'], ['Ready.'], ['Tidak.', true], ['Prêt.'], ['Arí.'], ['Pronta.'], ['No.', true], ['Gotowa.'], ['Siap, Karam.'], ['준비됐어.'], ['Nei.', true], ['Tayari.'], ['Готов.'], ['مستعد.'], ['तैयार।'], ['Bereit.'], ['Aku ingin tetap bangun.', true], ['Sẵn sàng.'], ['Listos los tres.']]
type G = Record<string, { value: number }>
export function load(host: MissionHost) {
  const run = new Siaran(level())
  return bingkai(host, run, { id: '6.3', kelas: 'f6-siaran', lepas: 2, sisa: 0.56, flare: true, rig: { shape: alpen, bare: (x, z) => Math.hypot(x - MENARA.x, z - MENARA.z) < 330 || Math.hypot(x - MARKAS_DI.x, z - MARKAS_DI.z) < 420, snow: 165, putih: 0.3 }, bot: n => pilot63(run, n in KEBIASAAN ? n as 'biasa' : 'biasa'),
    rakit(b) {
      const { rig } = b, { scene, uniforms, fx } = rig, U = uniforms as never, v = new THREE.Vector3(), eul = new THREE.Euler(0, 0, 0, 'YXZ'), menara = rakit(U, MENARA_SIARAN), markas = rakit(U, MARKAS); run.reset(level()); menara.position.copy(MENARA); menara.position.y -= 4; markas.position.set(MARKAS_DI.x, MARKAS_DI.y + 4, MARKAS_DI.z); markas.rotation.y = Math.PI - 0.32; scene.add(menara, markas); const M = menara.userData.gerak as G
      const rumah = LEMBAH.map((a, i) => sebar(uniforms, RUMAH_ALPEN, Array.from({ length: 13 }, (_, k) => { const R = 1180 + acak(k + i * 20) * 620, s = (acak(k * 3 + i) - 0.5) * 0.5, x = MENARA.x + Math.cos(a + s) * R, z = MENARA.z + Math.sin(a + s) * R; return { x, y: Math.max(2, heightAt(x, z)), z, yaw: acak(k + 7) * 6.28, s: 1.7 } }))); scene.add(...rumah)
      const kolam = <T,>(n: number, f: () => T) => Array.from({ length: n }, f), buat = (r: typeof DRON, s: number) => { const m = rakit(U, r); m.scale.setScalar(s); m.rotation.order = 'YXZ'; m.visible = false; scene.add(m); return m }, rudal = kolam(6, () => buat(MISIL_DINGIN, 4.2)), dron = kolam(12, () => buat(DRON, 2.4)), jets = kolam(5, () => buat(PENGEJAR, 1.7)), beku = kolam(3, () => buat(JET_BEKU, 1.7)), team = (['zainab', 'hana', 'cole'] as Kawan[]).map(k => kawan(scene, uniforms, k))
      const bola = kolam(8, () => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(9, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color().setStyle('#ffb93c', THREE.LinearSRGBColorSpace), wireframe: true, toneMapped: false })); m.visible = false; scene.add(m); return m })
      const pins = kolam(7, () => b.pin()), bidik = kolam(5, () => { const n = el('i', 'f6-bidik'); n.hidden = true; b.dunia.append(n); return n }), bar = el('div', 'f6-bar'), kata = el('span', ''), isi = el('u', ''), mic = b.titik('m63.menara', 'biru'), tombol = el('button', 'f6-siap') as HTMLButtonElement; bar.append(kata, isi); b.dunia.append(bar); tombol.type = 'button'; tombol.hidden = true; document.body.append(tombol); host.signal.addEventListener('abort', () => tombol.remove())
      let asap = 0, hening = 0, kataKe = 0, kataT = 0, lampuT = 0, warnaRusak = 0; tombol.addEventListener('pointerdown', e => { e.stopPropagation(); if (run.bertanya()) { tombol.hidden = true; beep(523, 0.6, 0.05); buzz(40); b.say(['6.3-09'], true) } }, { signal: host.signal })
      const NAMA: Record<string, Parameters<typeof b.pesan>[0]> = { rudal: 'm63.rudal', rendah: 'm63.rendah', drone: 'm63.dron', penyerang: 'm63.penyerang' }; const kenal = new Set<string>()
      run.on = { ...run.on, datang: l => { if (!kenal.has(l.jenis)) { kenal.add(l.jenis); b.pesan(NAMA[l.jenis], false, 4.2) } beep(l.jenis === 'penyerang' ? 330 : 440, 0.22, 0.035, 260) }, bungkus: (l, n) => { b.mekar.di(l.pos, l.jenis === 'drone' ? 70 : 34, true); beep(523, 0.4, 0.05, 784); buzz(25); if (n > 2) b.pesan('m63.semua', true, 1.4, { n }) },
        kenaMenara: l => { fx.kill(l.pos); boom('kill', [l.pos.x, l.pos.y, l.pos.z]); hurtSound(); rig.shake = 1; buzz([140, 50, 200]); b.pesan('m63.kena', false, 2) }, mundur: () => { flyby(); b.pesan('m63.mundur', true, 1.6); beep(700, 0.2, 0.04, 1000) }, tembak: () => { b.pesan('m61.elak', false, 2) },
        tanda: () => { b.pesan('m61.badai', false, 2.2); beep(3200, 2.2, 0.02, 5200) }, kilat: () => { b.kilat = 1.2; beep(120, 0.8, 0.05, 40) }, mati: () => b.pesan('m63.mati', false, 3), hilang: l => { boom('water', [l.pos.x, 0, l.pos.z]); fx.kill(l.pos); b.pesan('m61.hilang', false, 2, { n: 0 }) },
        tolong: (l, siapa) => { b.mekar.di(l.pos, 42, true); if (siapa) { b.diselamatkan(run.diselamatkan); beep(523, 0.5, 0.05, 784); beep(659, 0.6, 0.035, 988) } else launch() }, raka: () => { b.say(['6.3-05'], true); b.pesan('m63.berhenti', true, 3.4) },
        jawab: () => { hush(true); host.radio.clear(); b.say(['6.3-06', '6.3-07', '6.3-08'], true); hening = 0 }, tanya: () => { tombol.hidden = false }, gagal: s => { if (s === 'menara') { boom('kill', [MENARA.x, MENARA.y + 60, MENARA.z]); fx.kill(v.set(MENARA.x, MENARA.y + 60, MENARA.z)) } b.kalah(1.8, s === 'menara' ? 'm63.gMenara' : 'm61.gJet', run.checkpoint ? 'm63.ulang' : undefined) } }
      const lampu = (n: number) => { rumah.forEach((r, i) => { (r.userData.gerak as G).uJendela.value = i < n ? 1 : 0 }) }
      return {
        mulai(_, dari) { b.diselamatkan(run.diselamatkan); tombol.hidden = true; hening = kataKe = kataT = 0; lampu(0); if (!dari) { b.pesan('m63.awal', true, 4.5); b.say(['6.3-03']) } }, latar() { tombol.hidden = true; lampu(4) },
        step(dt, T) {
          M.uSiaran.value = run.phase === 'siap' ? 0 : 1; warnaRusak += ((1 - run.menara / run.tune.menara) * 0.75 - warnaRusak) * Math.min(1, dt * 2); M.uRusak.value = warnaRusak; if (warnaRusak > 0.3 && Math.random() < dt * 6) fx.damaged(v.set(MENARA.x + (Math.random() - 0.5) * 12, MENARA.y + 60 + Math.random() * 30, MENARA.z), false)
          let a = 0, d = 0, j = 0, k = 0, o = 0; const pasang = (m: THREE.Object3D | undefined, l: Lawan6) => { if (!m) return; m.visible = true; m.position.copy(l.pos); m.rotation.copy(eul.set(l.pitch, l.yaw, l.bank)) }; for (const m of [...rudal, ...dron, ...jets, ...beku, ...bola]) m.visible = false
          for (const l of run.list) { if (l.s === 'selamat') pasang(beku[k++], l); else if (l.jenis === 'penyerang') { pasang(jets[j++], l); if (l.s === 'mati' && (asap -= dt) < 0) { asap = 0.05; fx.damaged(l.pos, true) } } else { pasang(l.jenis === 'drone' ? dron[d++] : rudal[a++], l); if (l.s === 'aman' && l.id % 3 === 0) { const m = bola[o++]; if (m) { m.visible = true; m.position.copy(l.pos); m.rotation.y = T * 0.4 } } } }
          team.forEach((q, i) => { const w = T * 0.21 * (i % 2 ? -1 : 1) + i * 2.1, R = 330 + i * 90, g = q.group, x = MENARA.x + Math.cos(w) * R, z = MENARA.z + Math.sin(w) * R; g.position.set(x, MENARA.y + 95 + i * 26 + Math.sin(T * 0.6 + i) * 12, z); g.rotation.copy(eul.set(0, i % 2 ? -w : Math.PI - w, i % 2 ? 0.45 : -0.45)); q.u.uBurn.value = 0.4; q.trailStep(dt) })
          if (run.phase === 'tempur') { if (run.persen > 12) b.say(['6.3-04']); if (Math.random() < 0.002) launch() } water(run.f.pos.y < 45 && Math.hypot(run.f.pos.x - DANAU.x, run.f.pos.z - DANAU.z) < DANAU.r ? 0.1 : 0)
          if (run.phase === 'jawab' && run.t > 2 && !host.radio.busy) run.siapTanya()
          if (run.phase === 'menjawab' && !host.radio.busy) { hening += dt; if (hening > 2.6) b.say(['6.3-10']); if (hening > 5.6 && kataKe < JAWAB.length && (kataT -= dt) < 0) { kataT = kataKe < 3 ? 0.9 : 0.3; const [w, tidak] = JAWAB[kataKe], n = el('span', `f6-jawab${tidak ? ' tidak' : ''}`, w); n.style.left = `${12 + acak(kataKe * 7 + 1) * 62}%`; n.style.top = `${30 + acak(kataKe * 5 + 2) * 42}%`; n.style.fontSize = `${15 + acak(kataKe) * 13}px`; b.dunia.append(n); setTimeout(() => n.remove(), 3500); beep(500 + 90 * (kataKe % 7), 0.18, 0.02, 620 + 90 * (kataKe % 7)); kataKe++; lampu(Math.ceil((kataKe / JAWAB.length) * 4)) } if (hening > 14.5) { run.selesai(); hush(false); host.scene.warm('6.3-tutup', true); b.menang(0.8, () => ({ time: run.time, stars: [true, run.tergores === 0, run.mesinMati > 0 && run.tertolong >= run.mesinMati] })) } } void lampuT
        },
        draw(live) {
          const siar = run.phase === 'tempur' || run.phase === 'siap'; bar.hidden = !live || !siar; document.body.classList.toggle('f6-ada-bar', !bar.hidden); if (!bar.hidden) { tulis(kata, t('m63.siaran', { n: Math.floor(run.persen) })); isi.style.setProperty('--k', `${run.persen.toFixed(1)}%`) } mic(run.menara, run.tune.menara, live && siar); if (run.phase !== 'tanya') tombol.hidden = true; else tulis(tombol, t('f6.siap'))
          const S = run.list.filter(l => (l.jenis === 'drone' ? l.id === Math.min(...run.list.filter(x => x.jenis === 'drone' && x.lembah === l.lembah && x.s === 'datang').map(x => x.id)) : true) && (l.s === 'datang' || l.s === 'serang' || l.s === 'mati')).sort((x, y) => x.pos.distanceTo(MENARA) - y.pos.distanceTo(MENARA))
          pins.forEach((n, i) => { const l = S[i]; n.hidden = !live || !l; if (!l || n.hidden) return; const D = l.pos.distanceTo(MENARA), s = l.s === 'mati' ? l.sisa : l.jenis === 'penyerang' ? -1 : D / l.laju; isiPin(n, s, l.s === 'mati' ? l.sisa / 18 : Math.min(1, D / 2400), false, l.s === 'mati' ? '' : l.jenis === 'penyerang' ? t('m63.halangi') : l.jenis === 'rendah' ? t('m63.nRendah') : l.jenis === 'drone' ? t('m63.nDron') : ''); n.style.setProperty('--w', l.jenis === 'penyerang' && l.s !== 'mati' ? '#7fdcd6' : ''); b.taruh(n, l.pos) })
          // tanpa kunci misil: kotak putus-putus menunjukkan ke mana misil harus dibidik. Di tingkat Ace tidak ada
          bidik.forEach((n, i) => { const l = S.filter(x => x.jenis !== 'penyerang' || x.s === 'mati')[i]; n.hidden = !live || !l || run.level === 'ace' || l.pos.distanceTo(run.f.pos) > 1100; if (l && !n.hidden) { rig.pin(n, temu(run.f, l, 640, v), false) } })
        }, state: () => ({ persen: Math.round(run.persen), menara: run.menara, lawan: run.list.map(l => `${l.jenis[0]}:${l.s}`).join(' '), tertolong: run.tertolong }),
      }
    } }) 
}
