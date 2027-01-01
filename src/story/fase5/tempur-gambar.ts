// Gambar pertempuran 5.2: kapal mereka dan sulurnya, misil, pecahan, kunci bidik, dan penanda musuh. Aturannya di tempur.ts.
import { searah } from '../searah'
import * as THREE from 'three'
import { t } from '../../i18n'
import { soloOutline } from '../../jet'
import type { Rancangan } from '../../pesawat/fase3/alat'
import { ALAP2_POLOS } from '../../pesawat/fase3/alap2'
import { WALET_SERBU } from '../../pesawat/fase3/walet3'
import { ALAP_DAMAR } from '../../pesawat/fase4/alap'
import { beep, boom, buzz, flyby, hurtSound, launch } from '../../sound'
import { $ } from '../../stage'
import { cincin } from '../../tombol'
import { heightAt } from '../../world'
import { hullMat, seed } from '../m21/view'
import type { Rig } from '../rig'
import { markSeen, seen, tambahJatuh } from '../save'
import { strand, toon } from '../toon'
import { el, type Alat } from './alat'
import type { Foe, Pesawat, Tempur } from './tempur'

/** rancangan yang sudah ada dan disetujui; tidak ada bentuk baru di sini */
export const BADAN: Record<Pesawat, { r: Rancangan; besar: number }> = { alap: { r: ALAP2_POLOS, besar: 1.7 }, walet: { r: WALET_SERBU, besar: 1.6 }, damar: { r: ALAP_DAMAR, besar: 1.7 } }
export function makeTempur(rig: Rig, alat: Alat, run: Tempur) {
  const { scene, uniforms, fx, jet, msg } = rig, badan = seed(), kulit = hullMat(uniforms, false), tepi = soloOutline(uniforms, true), v = new THREE.Vector3(), p = new THREE.Vector3()
  const kapal = Array.from({ length: 12 }, () => { const g = new THREE.Group(), a = new THREE.Mesh(badan, kulit), b = new THREE.Mesh(badan, tepi); for (const m of [a, b]) { m.frustumCulled = false; m.renderOrder = 2 } g.add(a, b); g.rotation.order = 'YXZ'; g.scale.setScalar(9.5); g.visible = false; scene.add(g); return g })
  const sulur = Array.from({ length: 8 }, () => { const m = toon(scene, uniforms, [{ g: strand([0, 0, 0], [0, -60, 0], 1.6, 3), glow: 1, grow: true }, { g: strand([5, 0, 2], [-4, -58, 3], 1.1, 5), glow: 1, grow: true }, { g: strand([-5, 0, -3], [6, -62, -4], 1.1, 4), glow: 1, grow: true }]); m.visible = false; return m })
  const pool = Array.from({ length: 8 }, () => { const m = jet.buildMissile(); m.scale.setScalar(2.3); m.visible = false; scene.add(m); return { m, puff: 0 } })
  const penanda = Array.from({ length: 12 }, () => el('span', 'ms-foe')), kunci = el('span', 'ms-lock'), isi = cincin('missile', run.misilMax); kunci.append(document.createElement('b')); alat.tambah(...penanda, kunci); alat.kelas('b-misil', true)
  const garis = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 6, 1, true).rotateX(Math.PI / 2).translate(0, 0, 0.5), new THREE.MeshBasicMaterial({ toneMapped: false, side: THREE.DoubleSide })), awas = el('span', 'ms-big hot'); garis.frustumCulled = false; garis.renderOrder = 7; garis.visible = false; scene.add(garis); awas.hidden = true; alat.tambah(awas)
  let amberT = 0, kunciT = 0; const cahaya = alat.cincin(rig, () => run.ring, () => run.level)
  run.onT = {
    tanda: () => { beep(196, run.angka.tanda * 0.9, 0.05, 784); if (!seen('5.2-terjang')) { markSeen('5.2-terjang'); msg(t('m52.terjang'), false, 2) } }, lesat: () => { flyby(); rig.shake = Math.max(rig.shake, 0.4) },
    launch: () => launch(), luka: e => { fx.kill(e.pos); boom('air', [e.pos.x, e.pos.y, e.pos.z]); buzz(30) },
    down: (e, oleh) => { fx.air(e.pos.x, e.pos.y, e.pos.z); if (e.tugas !== 'diam') { tambahJatuh(); for (let k = 0; k < 6; k++) fx.damaged(p.copy(e.pos).add(v.set(Math.random() * 12 - 6, Math.random() * 8 - 4, Math.random() * 12 - 6)), true) } else fx.kill(e.pos); if (oleh === 'aku' && e.tugas !== 'diam') { msg(t('m22.down'), true, 1); buzz(40) } },
    fire: () => cahaya.mulai(), dodge: () => cahaya.lolos(), hit: () => { hurtSound(); amberT = 1; rig.shake = 0.9; buzz([120, 50, 160]); msg(t('m36.kena'), false, 1.3) },
  }
  return {
    cahaya, /** cahaya amber di kaca, 0..1 */ get amber() { return amberT },
    step(dt: number, ke: (e: Foe) => THREE.Vector3 | null) {
      const u = (jet.u as unknown as Record<string, { value: number } | undefined>).uSayap; if (u) u.value += (Math.min(1, Math.max(0, (run.f.speed - 126) / 70)) - u.value) * Math.min(1, dt * 4)
      const ada = run.foes.filter(e => e.tugas !== 'diam'); kapal.forEach((g, i) => { const e = ada[i]; g.visible = !!e; if (!e) return; g.position.copy(e.pos); g.rotation.set(e.state === 'jatuh' ? -0.5 : 0, e.yaw, e.bank); if (e.state !== 'jatuh') searah(g, dt); if (e.state === 'jatuh' && e.t < 3 && Math.random() < 0.5) fx.burning(e.pos) })
      const kerja = ada.filter(e => e.tugas === 'bungkus' && e.state === 'kerja'); sulur.forEach((m, i) => { const e = kerja[i], q = e && ke(e); m.visible = !!q; if (!q || !e) return; m.position.copy(e.pos); const d = e.pos.distanceTo(q); m.quaternion.setFromUnitVectors(v.set(0, -1, 0), p.copy(q).sub(e.pos).normalize()); m.scale.set(1, d / 60, 1); m.grow.value = Math.min(1, e.t / 3) })
      pool.forEach((o, i) => { const m = run.rockets[i]; o.m.visible = !!m; if (m) { o.m.position.copy(m.pos); o.m.lookAt(p.copy(m.pos).sub(m.dir)); if ((o.puff += dt) > 0.018) { o.puff = 0; fx.trail(m.pos) } } })
      const T = run.terjang; garis.visible = !!T; if (T) { const k = T.lesat ? 1 : T.t / run.angka.tanda, w = 0.6 + 2.8 * k * k; garis.position.copy(T.dari); garis.lookAt(p.copy(T.dari).add(T.arah)); garis.scale.set(w, w, T.jauh * 1.5); (garis.material as THREE.MeshBasicMaterial).color.setRGB(1, k > 0.75 || Math.sin(rig.time * 26) > 0 ? 0.82 : 0.4, 0.3, THREE.LinearSRGBColorSpace) }
      cahaya.step(dt, run.cahaya); if (run.lock >= 1 && kunciT < 1) beep(1320, 0.05, 0.03); kunciT = run.lock; amberT = Math.max(0, amberT - dt / 2.2); jet.u.uGround.value.y = Math.max(0, heightAt(run.f.pos.x, run.f.pos.z))
    },
    /** penanda dan tombol. live = pemain sedang mengemudi */
    draw(live: boolean, inset: [number, number] = [190, 120]) {
      const ada = live ? run.aktif.filter(e => e !== run.prey && e.tugas !== 'diam') : []; penanda.forEach((n, i) => { const e = ada[i]; if (!e) { n.hidden = true; return } rig.pin(n, p.copy(e.pos).setY(e.pos.y + 10), true, inset); n.classList.toggle('kerja', e.tugas === 'bungkus') })
      awas.hidden = !live || !run.terjang; if (!awas.hidden) { if (awas.textContent !== t('m52.awas')) awas.textContent = t('m52.awas'); rig.pin(awas, p.copy(run.terjang!.e.pos).setY(run.terjang!.e.pos.y + 16), true, inset) }
      const q = live ? run.prey : null; kunci.hidden = !q; if (q) { rig.pin(kunci, p.copy(q.pos), false); kunci.classList.toggle('on', run.lock >= 1); kunci.style.setProperty('--k', `${Math.round(run.lock * 100)}%`) }
      isi(run.ammo, run.reload); $('missile').className = !live || !run.ammo ? 'wait' : q && run.lock >= 1 ? 'now' : ''; alat.hati(run.hp, run.hpMax)
    },
    lewat: flyby,
  }
}
export type TempurGambar = ReturnType<typeof makeTempur>
