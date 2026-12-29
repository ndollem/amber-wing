// Misi 6.2 Harmattan: gambar dan alurnya. Aturannya di harmattan.ts.
import * as THREE from 'three'
import { level } from '../../difficulty'
import { RERUNTUHAN } from '../../pesawat/fase6/kano'
import { beep, boom, buzz, flyby, guns, hurtSound, hush } from '../../sound'
import { heightAt } from '../../world'
import { makePuffs, type Puff } from '../clouds'
import { inMirror, makeMirror } from '../mirror'
import type { MissionHost } from '../missions'
import { TANAH, kano } from '../m34/kano'
import { kawan } from '../skuadron'
import { bingkai, el, sebar, tulis } from './bingkai'
import { ARENA, Harmattan, KEBIASAAN, TIANG, TIANG_R, pilot62 } from './harmattan'
import { t } from '../../i18n'

const acak = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5; return s - Math.floor(s) }
export function load(host: MissionHost) {
  const run = new Harmattan(level())
  return bingkai(host, run, { id: '6.2', kelas: 'f6-duel', lepas: 1, sisa: 0.78, flare: true, rig: { shape: kano, bare: () => true, putih: 0.55, abu: 0.82, dune: { h: 400, x: ARENA.x, z: ARENA.z, r: 9000 } }, bot: n => pilot62(run, n in KEBIASAAN ? n as 'biasa' : 'biasa'),
    rakit(b) {
      const { rig } = b, { scene, uniforms, fx, jet } = rig, v = new THREE.Vector3(), eul = new THREE.Euler(0, 0, 0, 'YXZ'), z = kawan(scene, uniforms, 'zainab'), h = kawan(scene, uniforms, 'hana'), mirror = makeMirror(scene, uniforms, [scene.children[0]]); inMirror(z.group); h.group.visible = false
      // kota yang hangus: empat macam petak disebar rapat, lebih jarang ke tepi
      const di: { x: number; y: number; z: number; yaw: number; s: number }[][] = [[], [], [], []]; for (let i = 0; i < 74; i++) { const a = i * 2.399, r = 95 * Math.sqrt(i) + 40 * acak(i), x = ARENA.x + Math.cos(a) * r, w = ARENA.z + Math.sin(a) * r; di[i % 7 === 3 ? 2 : i % 9 === 4 ? 1 : i % 5 === 2 ? 3 : 0].push({ x, y: heightAt(x, w) - 0.5, z: w, yaw: acak(i + 9) * 6.28, s: 1.9 + acak(i + 3) * 0.9 }) } RERUNTUHAN.forEach((r, i) => { const m = sebar(uniforms, r, di[i]); scene.add(m) })
      // tiang jelaga
      const N = 9, puff: Puff[] = TIANG.flatMap(([x, y], i) => Array.from({ length: N }, (_, k) => ({ x: x + (acak(i * 31 + k) - 0.5) * TIANG_R * 1.1, y: TANAH + 10, z: y + (acak(i * 17 + k + 5) - 0.5) * TIANG_R * 1.1, s: 66, ember: k < 2 ? 0.5 : 0, rise: 26 + acak(k + i) * 16, span: 330 }))), isiJelaga = makePuffs(scene, uniforms, puff.length); isiJelaga(puff)
      const batang = new THREE.BoxGeometry(0.7, 0.7, 13), api = new THREE.MeshBasicMaterial({ color: new THREE.Color().setStyle('#ffe07a', THREE.LinearSRGBColorSpace), toneMapped: false }), peluru = Array.from({ length: 26 }, () => { const m = new THREE.Mesh(batang, api); m.visible = false; m.frustumCulled = false; scene.add(m); return m })
      const bar = el('div', 'f6-bar'), kata = el('span', ''), isi = el('u', ''), datang = el('i', 'f6-datang'), tugas = el('span', ''); bar.append(kata, isi); datang.hidden = true; b.dunia.append(bar, datang); b.atas.append(tugas); let nadaT = 0, pekatT = 0, sepi = false, gema = 0
      run.on = { putaran: n => { b.say(n === 0 ? ['6.2-04'] : n === 1 ? ['6.2-05'] : []); b.pesan(n === 0 ? 'm62.p1' : n === 1 ? 'm62.p2' : 'm62.p3', false, 4.5); beep(392, 0.4, 0.05, 311) }, tiang: () => { if (run.phase === 'duel') { rig.shake = Math.max(rig.shake, 0.25); beep(200, 0.3, 0.025, 120) } }, luput: () => { b.pesan('m62.luput', true, 1.6); flyby() },
        tembak: () => { beep(520, 0.3, 0.05, 980) }, bidik: () => { b.pesan('m62.depan', false, 1.8); beep(880, 0.12, 0.05); beep(660, 0.2, 0.05) }, semprot: () => guns(14), sapu: () => { hurtSound(); rig.shake = 1; fx.damaged(run.f.pos, true); buzz([60, 30, 90]); b.pesan('m62.peluru', false, 1.3) }, tolak: () => b.pesan('m62.tolak', false, 2),
        terkunci: () => { b.pesan('m62.kunci', false, 3); host.radio.clear(); b.say(['6.2-06']); hush(true) }, usai: () => { hush(false); sepi = true; host.scene.warm('6.2-tutup', true); b.menang(4.2, () => ({ time: run.time, stars: [true, run.tembakan === 0, run.kena + run.bahaya.kena <= 1] })) }, gagal: () => { boom('air', [run.f.pos.x, run.f.pos.y, run.f.pos.z]); fx.kill(run.f.pos); b.kalah(2.4, 'm62.gagal', run.checkpoint ? 'm62.ulang' : undefined) } }
      return {
        mulai(_, dari) { b.diselamatkan(10); sepi = false; h.group.visible = false; gema = 0; if (!dari) b.pesan('m62.awal', false, 4) }, latar() { z.group.visible = true; h.group.visible = false },
        step(dt, T) {
          const Z = run.z; z.group.position.copy(Z.pos); z.group.rotation.copy(eul.set(Z.pitch, Z.yaw, Z.bank)); z.u.uBurn.value = run.phase === 'duel' ? 0.8 : 0.35; z.u.uGround.value.y = Math.max(0, heightAt(Z.pos.x, Z.pos.z)); z.trailStep(dt); z.trail.visible = run.serang === 'lewat'
          if ((pekatT -= dt) < 0) { pekatT = 0.1; puff.forEach((q, i) => { q.s = 66 * run.jelaga * (0.25 + 0.75 * run.pekat[(i / N) | 0]) }); isiJelaga(puff) }
          peluru.forEach((m, i) => { const q = run.peluru[i]; m.visible = !!q; if (q) { m.position.copy(q.pos); m.lookAt(v.copy(q.pos).add(q.vel)) } })
          if (run.phase === 'terkunci') { if ((nadaT -= dt) < 0) { nadaT = 0.42; beep(1244, 0.46, 0.05) } if (run.nadaT > 10) { h.group.visible = true; const k = Math.min(1, run.hana / 7), s = 260 * (1 - k) + 44, f = run.f; h.group.position.set(f.pos.x - Math.cos(f.yaw) * s, f.pos.y + 6 + 60 * (1 - k), f.pos.z + Math.sin(f.yaw) * s); h.group.rotation.copy(eul.set(0, f.yaw - 0.25 * (1 - k), -0.5 * (1 - k))); h.trail.visible = false; b.say(['6.2-07', '6.2-08']); if (run.hana > 4 && !host.radio.busy) { gema += dt; if (gema > 0.5) run.selesai() } } }
          else if (run.phase === 'usai') { const f = run.f; h.group.position.set(f.pos.x - Math.cos(f.yaw) * 44, f.pos.y + 7 + Math.sin(T) * 2, f.pos.z + Math.sin(f.yaw) * 44); h.group.rotation.set(0, f.yaw, 0) } void jet
        },
        draw(live) {
          const kunci = run.phase === 'terkunci'; bar.hidden = !live || run.phase === 'siap' || (run.putaran === 1 && !kunci); document.body.classList.toggle('f6-ada-bar', !bar.hidden); if (!bar.hidden) { tulis(kata, t(kunci ? 'm62.terkunci' : run.buta > 0 ? 'm62.hilang' : run.diTiang ? 'm62.dalam' : 'm62.mengincar')); isi.style.setProperty('--k', `${Math.round(run.k * 100)}%`); isi.style.setProperty('--w', run.k > 0.66 ? '#ff5a32' : run.buta > 0 ? '#5dffa0' : '#ffd766') }
          tugas.hidden = !live || run.phase !== 'duel'; if (!tugas.hidden) tulis(tugas, t('m62.bertahan', { n: run.putaran + 1 }))
          datang.hidden = !live || (run.serang !== 'bidik' && run.serang !== 'semprot') || run.putaran !== 1 || run.phase !== 'duel'; if (!datang.hidden) { rig.pin(datang, run.z.pos, true, [180, 200]); datang.style.transform += ' rotate(45deg)'; datang.classList.toggle('api', run.serang === 'semprot') }
        }, sesudah(live) {
          mirror(rig.renderer, run.f, live && run.putaran !== 1, run.k > 0.6 ? 'aim' : '', [{ pos: run.z.pos, away: 0 }]); void sepi
        }, state: () => ({ putaran: run.putaran, k: +run.k.toFixed(2), serang: run.serang, tiang: run.diTiang, buta: +run.buta.toFixed(1), tembakan: run.tembakan }),
      }
    } })
}
